import { lookOf } from './palSkins.js'
import { MOVE_DIVISOR, SPECIES, defenseOf, hitEvery, maxHpOf, moveWait, movesOf, palStats, typeMult } from './balance.js'
import { MOVES } from './moves.js'
import { skyBoost } from './sky.js'

// A luta entre jogadores, do PvP e da Invasão. O servidor roda esta conta e decide quem venceu (backend/idle/arena.js); a tela roda a
// mesma, com a mesma semente, só para mostrar. Por isso aqui dentro não entram Math.random nem funções cujo resultado mude de um
// navegador para outro, como potências.
export const STEP = 0.1
const VIGOR = 12 // a vida vale mais que na caçada, para a posição ter tempo de contar
const CAST_RANGE = 5 // de onde um golpe alcança
const REACH = 1.1 // e o ataque comum
const WALK = 1.7 // casas por segundo, na velocidade média das espécies
const SPACE = 0.7 // distância entre dois do mesmo lado

// Poder de combate de um Pal: quanto aguenta vezes quanto bate. caught: as capturas da espécie, pelas medalhas.
export function powerOf(pal, caught = 0) {
  const { power } = palStats(pal, caught)
  const hits = 1 / hitEvery(pal) + movesOf(pal).reduce((sum, id) => sum + MOVES[id].power / MOVE_DIVISOR / moveWait(pal, id), 0)
  return Math.round(Math.sqrt(maxHpOf(pal) * defenseOf(pal) * power * hits))
}

// Só números e ids: é o que vai do servidor para a tela. sky: o clima do dia (sky.js), que já entra no ataque e na defesa.
export function fighterOf(pal, caught = 0, sky) {
  const boost = skyBoost(sky, pal.species)
  return {
    species: pal.species, ...(lookOf(pal) && { kind: lookOf(pal) }), level: pal.level,
    hp: Math.round(maxHpOf(pal) * VIGOR), atk: Math.round(palStats(pal, caught).power * boost * 100) / 100, def: Math.round(defenseOf(pal) * boost * 100) / 100, moves: movesOf(pal),
  }
}
export const vigor = (hp) => Math.round(hp * VIGOR)

// Sorteio com semente, só com inteiros: dá a mesma sequência em qualquer lugar.
function seeded(seed) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let n = Math.imul(state ^ (state >>> 15), 1 | state)
    n = (n + Math.imul(n ^ (n >>> 7), 61 | n)) ^ n
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296
  }
}

// setup: { seed, limit, holds, units }. side 0 é quem ataca; holds: o lado que vence se o tempo acabar (sem ele, o que tiver mais vida).
// Cada unidade: { side, x, y, hp, atk, def, species, moves } de fighterOf e, se for o caso, still (não sai do lugar), far (acerta
// de qualquer distância), dealt e taken (vezes o dano que causa e recebe), cast (vezes o dano dos golpes), pace (vezes a velocidade)
// e wall (o muro: não ataca, e weak é o elemento que o fere mais).
export function createDuel({ seed, limit, holds, units: list }) {
  const random = seeded(seed)
  const units = list.map((unit, id) => {
    const of = SPECIES[unit.species]
    return {
      ...unit, id, maxHp: unit.maxHp ?? unit.hp, el: of?.el ?? [], speed: of?.speed ?? 0, every: of ? hitEvery(unit) : 0, dir: unit.side === 0 ? 1 : -1,
      ready: of ? 0.3 + (list.filter((one, n) => n < id && one.side === unit.side).length) * 0.07 : 0, casts: unit.moves.map((move) => ({ move, at: 1 + MOVES[move].cooldown * 0.25 })), nextCast: 0, moving: false, target: null,
    }
  })
  const share = (side) => units.reduce((sum, unit) => (unit.side === side ? [sum[0] + Math.max(0, unit.hp), sum[1] + unit.maxHp] : sum), [0, 0])
  const duel = { units, time: 0, left: limit, winner: null, hits: [] }
  const gap = (a, b) => (a.wall || b.wall ? Math.abs(a.x - b.x) : Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)))

  function strike(unit, foe, power, elements, move) {
    const type = foe.wall ? (elements.includes(foe.weak) ? 1.5 : 1) : typeMult(elements, foe.el)
    const damage = Math.max(1, Math.round((power / foe.def) * type * (0.85 + random() * 0.3) * (unit.dealt ?? 1) * (foe.taken ?? 1)))
    foe.hp = Math.max(0, foe.hp - damage)
    duel.hits.push({ from: unit.id, to: foe.id, damage, el: elements[0], move })
    if (foe.hp === 0) foe.down = duel.time
  }

  function act(unit) {
    unit.moving = false
    let foe = null
    let near = Infinity
    for (const other of units) {
      if (other.side === unit.side || other.hp <= 0) continue
      const d = gap(unit, other)
      if (d < near) [foe, near] = [other, d]
    }
    unit.target = foe?.id ?? null
    if (!foe) return
    unit.dir = foe.x >= unit.x ? 1 : -1
    unit.up = foe.y < unit.y
    const cast = near <= (unit.far ? Infinity : CAST_RANGE) && duel.time >= unit.nextCast && unit.casts.find(({ at }) => at <= duel.time)
    if (cast) {
      const { el, power } = MOVES[cast.move]
      cast.at = duel.time + moveWait(unit, cast.move)
      unit.nextCast = duel.time + 0.8
      strike(unit, foe, ((unit.atk * power) / MOVE_DIVISOR) * (unit.cast ?? 1), [el], cast.move)
      if (foe.hp <= 0) return
    }
    if (unit.far || near <= REACH) {
      if (duel.time < unit.ready) return
      unit.ready = duel.time + unit.every
      strike(unit, foe, unit.atk, unit.el)
      return
    }
    if (unit.still) return
    unit.moving = true
    const go = Math.min(near, (unit.speed / 44) * WALK * (unit.pace ?? 1) * STEP) / near
    unit.x += (foe.x - unit.x) * go
    if (!foe.wall) unit.y += (foe.y - unit.y) * go
    for (const other of units) {
      if (other === unit || other.side !== unit.side || other.hp <= 0 || other.wall) continue
      const d = gap(unit, other)
      if (d >= SPACE) continue
      unit.y += (unit.y > other.y || (unit.y === other.y && unit.id > other.id) ? 1 : -1) * (SPACE - d) * 0.3
    }
  }

  // Um passo de STEP segundos. duel.hits traz os golpes dele.
  duel.step = () => {
    if (duel.winner !== null) return
    duel.hits = []
    duel.time += STEP
    duel.left = Math.max(0, limit - duel.time)
    const turn = Math.round(duel.time / STEP) // os dois lados se alternam em agir primeiro
    for (let n = 0; n < units.length; n++) {
      const unit = units[turn % 2 ? n : units.length - 1 - n]
      if (unit.hp > 0 && !unit.wall) act(unit)
    }
    const standing = [0, 1].map((side) => units.some((unit) => unit.side === side && unit.hp > 0))
    if (!standing[0] || !standing[1]) duel.winner = standing[0] ? 0 : 1
    else if (duel.left <= 0) {
      const [mine, theirs] = [share(0), share(1)]
      duel.winner = holds ?? (mine[0] * theirs[1] > theirs[0] * mine[1] ? 0 : 1)
    }
  }
  return duel
}

export function runDuel(setup) {
  const duel = createDuel(setup)
  while (duel.winner === null) duel.step()
  const downs = [0, 1].map((side) => duel.units.filter((unit) => unit.side === side && !unit.wall && unit.hp <= 0).length) // os caídos de cada lado
  return { winner: duel.winner, time: Math.round(duel.time), downs }
}

// Os Pals de uma formação { lugar: id do Pal }: [[lugar, pal]]. O que já não está com a pessoa, ou se repete, fica de fora.
export function placed(save, places, formation) {
  const all = new Map([...(save.team ?? []), ...(save.box ?? [])].filter((pal) => Object.hasOwn(SPECIES, pal.species)).map((pal) => [pal.id, pal]))
  const used = new Set()
  return places.map((place) => [place, all.get(formation?.[place])]).filter(([, pal]) => pal && !used.has(pal.id) && used.add(pal.id))
}
export const totalPower = (save, pals) => pals.reduce((sum, pal) => sum + powerOf(pal, save.caught?.[pal.species]), 0)
// Do mais forte ao mais fraco.
export const byPower = (save) => [...save.team, ...save.box].map((pal) => ({ pal, power: powerOf(pal, save.caught[pal.species]) })).sort((a, b) => b.power - a.power || a.pal.id - b.pal.id)

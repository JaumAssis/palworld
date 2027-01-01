import { HUNTS, HUNT_IDS, huntOf, LAST_HUNT, MOVE_DIVISOR, SPECIES, coinsOf, defenseOf, hitEvery, moveWait, movesOf, rareShare, rarityBonus, typeMult, wildAttack, wildHp, xpOf } from './balance.js'
import { climateOf } from './climate.js'
import { MOVES } from './moves.js'
import { pairAt } from './peopleRules.js'
import { skyBoost, skyOf } from './sky.js'

// Previsão da caçada: quantos selvagens por segundo o Pal em campo derruba em cada área, e quanta XP isso dá. É o que o
// painel do mapa mostra e o que a Caçada automática usa para escolher. A luta de verdade está em engine.js, com os mesmos números.
export const SPAWN_EVERY = 2.4 // segundos entre um selvagem e outro: por mais forte que seja o Pal, não passa disto
export const FOE_HIT = 0.8 // segundos entre os ataques de um selvagem
export const MOVE_GAP = 1 // segundos entre um golpe e outro, para não saírem todos juntos
const NEXT_FOE = 1.8 // segundos até alcançar o próximo, quando já há outros esperando
const TICK = 0.05 // o passo do motor
const SAMPLE = 8 // lutas simuladas com cada espécie, para as recargas dos golpes entrarem na conta
const LONG = 60 // segundos: uma luta mais longa que isto é só vida dividida por dano

export const HUNT_CHECK = 30 // segundos entre uma conferida e outra da Caçada automática
export const BETTER = 1.05 // só troca de área se a outra render mais que isto vezes a de agora, para não ficar indo e voltando
export const ENDURE = 20 // lutas seguidas que o Pal tem de aguentar, sem poção, para a área não ser perigosa
export const ENDURE_POTION = 5 // e com a automação de poção ligada, se elas gastarem até POTION_SHARE das moedas que a área dá
export const POTION_SHARE = 0.5
export const RETURN_SECONDS = 5 // na base, depois que o time todo desmaia, até a automação voltar para a caçada
export const RATE_WINDOW = 60 // segundos que o ritmo medido olha para trás
export const RATE_FROM = 15 // antes disto ainda não há ritmo para mostrar

// Os níveis que aparecem em uma área: acompanham o do jogador, até 2 acima dele, dentro da faixa dela.
export function wildLevels(hunt, level) {
  const [lo, hi] = HUNTS[hunt].levels
  if (hunt !== LAST_HUNT) return [lo, Math.min(hi, Math.max(lo + 1, level + 2))]
  const top = Math.max(lo + 1, level + 2) // na última só os 25 de cima, para o jogador forte não caçar iniciante
  return [Math.max(lo, top - 25), top]
}

// Segundos, em média, para derrubar um selvagem de hp pontos de vida, lutando um atrás do outro. moves: { damage, wait }, do mais forte ao mais fraco.
function fightTime(hp, basic, every, moves) {
  const perSecond = basic / every + moves.reduce((sum, { damage, wait }) => sum + damage / wait, 0)
  if (hp / perSecond > LONG) return hp / perSecond
  const ready = moves.map(() => 0)
  let time = 0
  let nextHit = 0
  let nextMove = 0
  let fought = 0
  for (let n = 0; n < SAMPLE; n++) {
    const start = time
    let left = hp
    nextHit = Math.max(nextHit, time)
    while (left > 0) {
      const at = moves.length > 0 ? Math.max(time, nextMove, Math.min(...ready)) : Infinity
      time = Math.min(nextHit, at)
      if (nextHit <= time) {
        left -= basic
        nextHit = time + every
        if (left <= 0) break
      }
      const cast = time >= nextMove ? ready.findIndex((when) => when <= time) : -1
      if (cast < 0) continue
      left -= moves[cast].damage
      ready[cast] = time + moves[cast].wait
      nextMove = time + MOVE_GAP
    }
    fought += time - start
    time = Math.max(time + NEXT_FOE, start + SPAWN_EVERY)
  }
  return fought / SAMPLE + TICK
}

const best = (by, elements) => Math.max(0, ...elements.map((el) => by[el] ?? 0))

// fighter: { pal, power, life }, com power já somando medalhas e bônus, mas sem a temperatura nem o clima do dia; level é o do jogador; now, a hora, que diz quem está na área; bonus, o total dele em %.
// potion: { heal, cost } da que a automação está usando, ou null. Devolve, por segundo, kills e xp; endure, quantas lutas seguidas o Pal
// aguenta sem poção; e safe, se dá para ficar lá sem o time cair.
export function forecast({ pal, power, life }, hunt, { level, minutes, now, bonus, potion = null }) {
  const { tier, map } = HUNTS[hunt]
  const pair = pairAt(hunt, now)
  const [lo, top] = wildLevels(hunt, level)
  const sky = skyOf(now)
  const mine = skyBoost(sky, pal.species)
  const attack = power * (1 - climateOf(map, minutes, bonus).loss / 100) * mine
  const every = Math.max(TICK, hitEvery(pal))
  const own = SPECIES[pal.species].el
  const rare = rareShare(pair[1])
  let cycle = 0
  let xp = 0
  let coins = 0
  let hurt = 0
  pair.forEach((species, n) => {
    const share = n === 1 ? rare : 1 - rare
    const foe = { species, level: (lo + top) / 2, hpTimes: tier, atkTimes: tier }
    const theirs = skyBoost(sky, species)
    const hit = (strength, elements) => Math.max(1, (strength * (1 + best(bonus.el, elements) / 100) * typeMult(elements, SPECIES[species].el)) / (defenseOf(foe) * theirs))
    const moves = movesOf(pal).map((id) => ({ damage: hit((attack * MOVES[id].power) / MOVE_DIVISOR, [MOVES[id].el]), wait: moveWait(pal, id) }))
    const time = fightTime(wildHp(foe), hit(attack, own), every, moves)
    const { el } = SPECIES[species]
    const blow = Math.max(1, (wildAttack(foe) * theirs * (1 - best(bonus.res, el) / 100) * typeMult(el, own)) / (1 + bonus.def / 100) / (defenseOf(pal) * mine))
    cycle += share * (time + NEXT_FOE)
    hurt += share * Math.floor(time / FOE_HIT) * blow
    const spread = ((top - lo) * (top - lo + 2)) / 12 // a XP cresce com o quadrado do nível: a média dela é maior que a do nível médio
    xp += share * (xpOf(foe.level) + 0.4 * spread) * tier * rarityBonus(species)
    coins += share * coinsOf(foe.level) * tier * rarityBonus(species)
  })
  const kills = 1 / Math.max(SPAWN_EVERY + TICK / 2, cycle)
  const endure = hurt > 0 ? life / hurt : Infinity
  const pays = potion && potion.cost / (potion.heal * endure) <= coins * (1 + bonus.coins / 100) * POTION_SHARE
  return { kills, xp: kills * xp * (1 + bonus.xp / 100), endure, safe: endure >= ENDURE || Boolean(pays && endure >= ENDURE_POTION) }
}

// As áreas abertas, da melhor para a pior: as que o Pal aguenta, pela XP por segundo; depois as perigosas, pelo quanto ele aguenta.
export function rankHunts(fighter, about) {
  const open = HUNT_IDS.filter((id) => HUNTS[id].minLevel <= about.level).map((id) => ({ id, ...forecast(fighter, id, about) }))
  return open.sort((a, b) => b.safe - a.safe || (a.safe ? b.xp - a.xp : b.endure - a.endure))
}

// Para onde a Caçada automática leva quem está em here, ou null se já está bem ali.
export function nextHunt(ranked, here) {
  const [top] = ranked
  const now = ranked.find(({ id }) => id === here)
  if (!top || top === now) return null
  if (!now || (top.safe && !now.safe)) return top.id
  return (top.safe ? top.xp > now.xp * BETTER : top.endure > now.endure * BETTER) ? top.id : null
}

// O que já aconteceu em cada área: { defeated, seen, captured }.
export const TALLIES = ['defeated', 'captured', 'seen']
export function loadAreas(raw) {
  const areas = {}
  const known = Object.fromEntries(Object.entries(raw ?? {}).map(([id, tally]) => [huntOf(id), tally]))
  for (const id of HUNT_IDS) {
    const tally = Object.fromEntries(TALLIES.map((key) => [key, Number.isInteger(known[id]?.[key]) ? Math.min(1e9, Math.max(0, known[id][key])) : 0]))
    if (TALLIES.some((key) => tally[key] > 0)) areas[id] = tally
  }
  return areas
}

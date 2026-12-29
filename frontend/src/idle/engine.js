// Motor do Palidle: sem React e sem DOM. Quem chama passa o tempo decorrido em tick().
// O progresso vai para o `storage` recebido: no jogo, a conta da pessoa (saveStore.js).

import { ORIGINAL, cleanLook, cleanNick } from './look.js'

export const WORLD = { w: 2400, h: 1680 }
// Onde os Pals circulam; a faixa de fora é a mata que fecha o mapa.
export const FIELD = { x: 100, y: 120, w: WORLD.w - 200, h: WORLD.h - 190 }
// A base: mapa próprio, sem selvagens, onde é o jogador quem anda. Iguais em scripts/palidle_base.py.
export const BASE = { w: 1200, h: 800, yard: { x: 250, y: 190, w: 640, h: 440 }, bench: { x: 640, y: 330 }, chest: { x: 490, y: 315 }, start: { x: 560, y: 450 } }
export const SPECIES = {
  lamball: { hp: 1.15, atk: 0.9, speed: 38, catchRate: 0.5 },
  cattiva: { hp: 0.95, atk: 1.2, speed: 48, catchRate: 0.35 },
  chikipi: { hp: 0.85, atk: 1.0, speed: 44, catchRate: 0.6 },
}
export const SPECIES_IDS = Object.keys(SPECIES)
// minLevel é o nível do jogador, não o do Pal em campo.
export const HUNTS = {
  meadow: { minLevel: 1, levels: [1, 3], species: ['chikipi', 'lamball'] },
  woods: { minLevel: 5, levels: [5, 8], species: ['lamball', 'cattiva'] },
  hills: { minLevel: 10, levels: [10, 14], species: ['chikipi', 'lamball', 'cattiva'] },
}
// strength divide a chance de o Pal escapar: 2 = escapa metade das vezes.
export const SPHERES = {
  pal: { cost: 15, strength: 1 },
  mega: { cost: 40, strength: 1.25 },
  giga: { cost: 90, strength: 1.6 },
  hyper: { cost: 180, strength: 2.1 },
  ultra: { cost: 350, strength: 2.8 },
  legendary: { cost: 700, strength: 4 },
  ultimate: { cost: 1300, strength: 6 },
  exotic: { cost: 2200, strength: 10 },
}
export const SPHERE_IDS = Object.keys(SPHERES)
export const SPHERE_PACK = 5
export const RESTOCK_MAX = 999 // maior quantidade de uma reposição
export const TRAINERS = ['jogador', 'jogadora']
// heal é a parte da vida máxima que volta para o Pal em campo. Não levanta quem desmaiou.
export const POTIONS = {
  small: { cost: 30, heal: 0.25 },
  medium: { cost: 80, heal: 0.5 },
  large: { cost: 150, heal: 0.75 },
  full: { cost: 250, heal: 1 },
}
export const POTION_AT = { min: 10, max: 90, step: 10 } // % de vida em que a automação usa a poção
export const POTION_IDS = Object.keys(POTIONS)
// Cada boost à venda soma BOOST_SECONDS a um ou mais efeitos. O tempo só corre com o jogo rodando.
export const BOOST_SECONDS = 30 * 60
export const BOOST_MAX = 10 * 60 * 60 // quanto dá para acumular de cada efeito
export const XP_BOOST = 0.5 // +50% de XP
export const CAPTURE_BOOST = 2 // divide a chance de escapar, como a força da esfera
export const BOOST_EFFECTS = ['playerXp', 'palXp', 'capture']
export const BOOSTS = {
  playerXp: { cost: 2000, gives: ['playerXp'] },
  palXp: { cost: 2000, gives: ['palXp'] },
  bothXp: { cost: 3500, gives: ['playerXp', 'palXp'] },
  capture: { cost: 2500, gives: ['capture'] },
}
export const boostFits = (boosts, id) => BOOSTS[id].gives.every((effect) => boosts[effect] + BOOST_SECONDS <= BOOST_MAX)
export const BODY_SECONDS = 30
export const TEAM_MAX = 5 // contando o que está em campo
export const BOX_MAX = 480

export const CAPTURE_EVENTS = ['captured', 'stored', 'released', 'escaped']
export const AUTOMATIONS = ['auto', 'restock', 'autoPotion', 'restockPotion']

const SAVE_KEY = 'palidle.save.v1'
const STEP = 0.05
const MAX_CATCHUP = 90 // aba em segundo plano pode acordar só 1x por minuto
const MAX_WILDS = 9
const LOG_SIZE = 60
const SPAWN_EVERY = 2.4
const RUN = 1.7 // de longe, o selvagem vem correndo
const RUN_FROM = 320
const SPAWN_FAR = 800 // distância mínima do Pal em campo até onde um selvagem aparece
// Quem não é o alvo desacelera em SLOW_FROM e para em QUEUE, para o Pal sempre andar até o próximo.
const SLOW_FROM = 290
const SLOW = 0.3
const QUEUE = 150
const APART = 36
const REACH = 26
const HIT_EVERY = 0.8
const FAINT_SECONDS = 1.6 // caído antes de o próximo da equipe entrar
const BASE_LOCK = 2 // segundos sem poder ir para a base depois de começar uma luta
const TRAINER_SPEED = 130 // andando na base
const STATION_HALF = { x: 48, y: 20 } // metade do espaço que a bancada e o baú ocupam no chão
export const SWAP_SECONDS = 0.8 // um Pal volta para o jogador e o outro entra

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
export const xpToNext = (level) => Math.round(20 * level ** 1.5)

const maxHpOf = ({ species, level }) => Math.round((40 + 10 * level) * SPECIES[species].hp)
// Os números de um Pal na luta. Cada captura repetida da espécie vale +2% de ataque (até +100%).
export function palStats(pal, caught) {
  const { atk, speed } = SPECIES[pal.species]
  return { maxHp: maxHpOf(pal), power: (6 + 2 * pal.level) * atk * (1 + Math.min(1, 0.02 * (caught - 1))), speed }
}

const bySlot = (team) => [...team].sort((a, b) => a.slot - b.slot)
const freeSlot = (team) => Array.from({ length: TEAM_MAX }, (_, n) => n).find((n) => !team.some((p) => p.slot === n))

// Cada Pal é um só, mesmo repetido: { id, species, level, xp, hp }. A vida só volta com poção ou na
// base; com 0 ele está desmaiado. Os da equipe têm também slot, a vaga
// em que estão (0 a 4); a lista fica sempre nessa ordem e pode haver vaga livre no meio. active é o id do que está em campo,
// sempre um da equipe; caught conta as capturas por espécie, para a Paldeck e o bônus de ataque.
function newSave() {
  return { active: null, hunt: 'meadow', coins: 0, doge: 0, trainer: TRAINERS[0], nick: '', look: ORIGINAL, tour: false, level: 1, xp: 0, sphere: 'pal', spheres: { pal: 10 }, potions: {}, boosts: { playerXp: 0, palXp: 0, capture: 0 }, defeated: 0, auto: false, restock: false, restockAmount: 5, base: false, at: null, restockPotion: false, potionAmount: 5, autoPotion: false, potion: 'small', potionAt: 50, team: [], box: [], caught: {} }
}

// Antes havia um registro por espécie, com a conta de capturas. Vira um Pal com aquele nível e os
// repetidos no nível 1, com quem estava em campo na frente.
function fromSpecies(raw) {
  const owned = SPECIES_IDS.filter((id) => raw.pals[id]).sort((a, b) => (b === raw.active) - (a === raw.active))
  const count = (id) => (Number.isFinite(raw.pals[id].caught) ? clamp(Math.floor(raw.pals[id].caught), 1, 1e6) : 1)
  const mains = owned.map((species) => ({ ...raw.pals[species], species, id: species }))
  const copies = owned.flatMap((species) => Array.from({ length: Math.min(BOX_MAX, count(species) - 1) }, () => ({ species, level: 1 })))
  const all = [...mains, ...copies]
  return { ...raw, team: all.slice(0, TEAM_MAX), box: all.slice(TEAM_MAX), caught: Object.fromEntries(owned.map((id) => [id, count(id)])) }
}

// Tudo que vem do progresso salvo é validado. Campo novo precisa entrar também em backend/idle/routes.js.
function loadSave(storage) {
  const save = newSave()
  let raw
  try {
    raw = JSON.parse(storage.getItem(SAVE_KEY))
  } catch {
    return save
  }
  if (!raw || typeof raw !== 'object') return save
  if (!raw.team && raw.pals && typeof raw.pals === 'object') raw = fromSpecies(raw)
  const int = (v, lo, hi, fallback) => (Number.isFinite(v) ? clamp(Math.floor(v), lo, hi) : fallback)
  // Os ids são refeitos a cada abertura, em sequência.
  let nextPal = 1
  const pals = (list, max) => (Array.isArray(list) ? list : []).filter((p) => SPECIES_IDS.includes(p?.species)).slice(0, max).map((p) => {
    const level = int(p.level, 1, 999, 1)
    const pal = { id: nextPal++, species: p.species, level, xp: int(p.xp, 0, xpToNext(level) - 1, 0) }
    pal.hp = int(p.hp, 0, maxHpOf(pal), maxHpOf(pal))
    if (p.id !== undefined && p.id === raw.active) save.active = pal.id
    return pal
  })
  const slots = (Array.isArray(raw.team) ? raw.team : []).filter((p) => SPECIES_IDS.includes(p?.species)).map((p) => p.slot)
  const team = []
  pals(raw.team, TEAM_MAX).forEach((p, n) => {
    const taken = !Number.isInteger(slots[n]) || slots[n] < 0 || slots[n] >= TEAM_MAX || team.some((other) => other.slot === slots[n])
    team.push({ ...p, slot: taken ? freeSlot(team) : slots[n] })
  })
  save.team = bySlot(team)
  save.active ??= save.team[0]?.id ?? null
  save.box = pals(raw.box, BOX_MAX)
  for (const id of SPECIES_IDS) {
    const owned = [...save.team, ...save.box].filter((p) => p.species === id).length
    const caught = int(raw.caught?.[id], owned, 1e6, owned)
    if (caught > 0) save.caught[id] = caught
  }
  // Progresso de antes de o jogador ter nível: começa no do Pal mais forte, para manter as áreas.
  save.level = int(raw.level, 1, 999, Math.max(1, ...save.team.map((p) => p.level)))
  save.xp = int(raw.xp, 0, xpToNext(save.level) - 1, 0)
  save.coins = int(raw.coins, 0, 1e12, 0)
  save.doge = int(raw.doge, 0, 1e12, 0)
  // Antes havia um tipo só de esfera, guardado como número.
  const bag = typeof raw.spheres === 'number' ? { pal: raw.spheres } : raw.spheres
  for (const id of SPHERE_IDS) save.spheres[id] = int(bag?.[id], 0, 1e6, 0)
  for (const id of POTION_IDS) save.potions[id] = int(raw.potions?.[id], 0, 1e6, 0)
  save.sphere = SPHERE_IDS.find((id) => id === raw.sphere) ?? 'pal'
  save.trainer = TRAINERS.find((id) => id === raw.trainer) ?? TRAINERS[0]
  save.nick = cleanNick(raw.nick)
  save.look = cleanLook(raw.look)
  for (const id of BOOST_EFFECTS) save.boosts[id] = int(raw.boosts?.[id], 0, BOOST_MAX, 0)
  save.defeated = int(raw.defeated, 0, 1e9, 0)
  for (const key of AUTOMATIONS) save[key] = raw[key] === true
  save.potion = POTION_IDS.find((id) => id === raw.potion) ?? save.potion
  save.potionAt = int(Math.round(raw.potionAt / POTION_AT.step) * POTION_AT.step, POTION_AT.min, POTION_AT.max, save.potionAt)
  save.restockAmount = int(raw.restockAmount, 1, RESTOCK_MAX, save.restockAmount)
  save.potionAmount = int(raw.potionAmount, 1, RESTOCK_MAX, save.potionAmount)
  save.base = raw.base === true && save.active !== null
  const land = raw.base === true ? BASE.yard : FIELD
  if (Number.isFinite(raw.at?.x) && Number.isFinite(raw.at?.y)) {
    save.at = { x: int(raw.at.x, land.x, land.x + land.w), y: int(raw.at.y, land.y, land.y + land.h) }
  }
  // tour: já viu a apresentação. Quem jogava antes de ela existir não precisa ver.
  save.tour = raw.tour === true || (raw.tour === undefined && save.active !== null)
  if (save.active && Object.hasOwn(HUNTS, raw.hunt) && save.level >= HUNTS[raw.hunt].minLevel) {
    save.hunt = raw.hunt
  }
  return save
}

// endless: a demonstração da página inicial nunca vai para a base; com todos desmaiados, segue dali.
export function createEngine({ storage, random = Math.random, endless = false }) {
  const save = loadSave(storage)
  const pal = () => save.team.find((p) => p.id === save.active)
  const hero = {
    x: WORLD.w / 2, y: WORLD.h / 2, dir: 'front', moving: false, cooldown: 0, lunge: 0, fainted: 0, swap: 0, out: null,
    // A vida é de cada Pal: o que está em campo leva a dele quando sai.
    get hp() { return pal()?.hp ?? 0 },
    set hp(hp) { pal().hp = hp },
  }
  const trainer = { x: hero.x - 40, y: hero.y, dir: 'right', moving: false }
  let wilds = []
  let throws = []
  let floats = []
  let nextId = save.team.length + save.box.length + 1 // Pals, selvagens e avisos
  let spawnIn = 0
  let side = null // lado da borda de onde vem a maioria, de 0 a 1
  let target = null // selvagem que o Pal em campo está indo enfrentar
  let fighting = null // com quem a luta atual começou
  let baseLock = 0
  let steer = null // para onde as setas da base apontam: { x, y }, de -1 a 1
  let rescued = false // foi parar na base porque todos desmaiaram
  let pending = 0
  let saveIn = 5
  let log = [] // mais recente no fim; só em memória
  let notices = { captures: 0, combat: 0 } // avisos desde que abriu; derrotas ficam de fora porque são constantes
  let snapshot = null
  const listeners = new Set()

  const maxHp = () => maxHpOf(pal())
  const heroSpeed = () => SPECIES[pal().species].speed
  const attackPower = () => palStats(pal(), save.caught[pal().species]).power

  function publish() {
    snapshot = {
      ...save,
      // box vai sem cópia: a lista é trocada a cada mudança, e a tela do depósito só redesenha nessa hora.
      team: save.team.map((p) => ({ ...p, maxHp: maxHpOf(p) })),
      caught: { ...save.caught },
      spheres: { ...save.spheres },
      potions: { ...save.potions },
      boosts: { ...save.boosts },
      sphereCount: SPHERE_IDS.reduce((sum, id) => sum + (save.spheres[id] ?? 0), 0),
      hp: hero.hp,
      maxHp: save.active ? maxHp() : 0,
      power: save.active ? Math.round(attackPower()) : 0,
      fainted: hero.fainted > 0,
      baseLock: Math.ceil(baseLock),
      rescued,
      bodies: freeBodies().map(({ id, species, dead }) => ({ id, species, left: dead })),
      log,
      notices,
    }
    listeners.forEach((fn) => fn())
  }

  function persist() {
    if (save.active) save.at = { x: Math.round(trainer.x), y: Math.round(trainer.y) } // para voltar ao mesmo lugar
    try {
      storage.setItem(SAVE_KEY, JSON.stringify(save))
    } catch {
      // Armazenamento cheio ou bloqueado: o jogo segue sem salvar.
    }
  }

  function commit() {
    persist()
    publish()
  }

  const say = (key, species, value) => {
    log = [...log, { id: nextId++, at: Date.now(), key, species, value }].slice(-LOG_SIZE)
    if (key === 'defeated') return
    const kind = CAPTURE_EVENTS.includes(key) ? 'captures' : 'combat'
    notices = { ...notices, [kind]: notices[kind] + 1 }
  }
  const float = (at, text, color) => floats.push({ x: at.x, y: at.y - 44, text, color, life: 0.9 })

  // at: onde o jogador fica. Sem ele, no meio da área.
  function resetScene(at = { x: WORLD.w / 2 - 40, y: WORLD.h / 2 }) {
    wilds = []
    throws = []
    floats = []
    spawnIn = 0
    target = null
    side = null
    fighting = null
    baseLock = 0
    rescued = false
    Object.assign(hero, { x: at.x + 40, y: at.y, cooldown: 0, lunge: 0, fainted: 0, moving: false, swap: 0, out: null })
    Object.assign(trainer, { x: at.x, y: at.y, dir: 'right', moving: false })
    // Ao entrar na área já há alguns a caminho, para não começar com o mapa vazio.
    for (let i = 0; i < 4; i++) spawn()
  }

  function enterBase({ x, y } = BASE.start) {
    throws.forEach(resolveThrow) // esfera no ar não se perde
    throws = []
    wilds = []
    floats = []
    target = null
    steer = null
    save.base = true
    Object.assign(hero, { x: x - 50, y, dir: 'front', cooldown: 0, lunge: 0, fainted: 0, moving: false, swap: 0, out: null })
    Object.assign(trainer, { x, y, dir: 'front', moving: false })
  }

  const healTeam = () => save.team.forEach((p) => { p.hp = maxHpOf(p) })
  // O próximo da equipe, na ordem das vagas, que ainda está de pé.
  function nextStanding() {
    const at = save.team.indexOf(pal())
    return [...save.team.slice(at + 1), ...save.team.slice(0, at)].find((p) => p.hp > 0)
  }

  // Troca no mesmo lugar, sem mexer na caçada. Quem entra vem com a vida que tinha.
  function field(id) {
    const out = { species: pal().species, lying: hero.hp <= 0, down: hero.down }
    save.active = id
    Object.assign(hero, { fainted: 0, lunge: 0, moving: false, swap: SWAP_SECONDS, out })
  }

  // O Pal em campo desmaiou: entra o próximo ou, sem ninguém de pé, todos acordam curados na base.
  function relay() {
    const next = nextStanding()
    if (next) {
      field(next.id)
      return
    }
    healTeam()
    if (endless) return
    enterBase()
    rescued = true
    say('teamDown', save.trainer)
    persist()
  }

  // Ponto da borda do campo, de onde os selvagens saem da mata. at vai de 0 a 1 em volta dela.
  function edgeAt(at) {
    const { x, y, w, h } = FIELD
    const along = ((at + 1) % 1) * 2 * (w + h)
    if (along < w) return { x: x + along, y }
    if (along < w + h) return { x: x + w, y: y + along - w }
    if (along < 2 * w + h) return { x: x + 2 * w + h - along, y: y + h }
    return { x, y: y + 2 * (w + h) - along }
  }

  // A maioria vem de um lado por vez. Quando o Pal chega perto dele, o lado muda: assim a caçada
  // atravessa o mapa em vez de ficar cercada no meio.
  function edgePoint() {
    const near = (at) => dist(hero, edgeAt(at)) < SPAWN_FAR
    while (side === null || near(side)) side = random()
    let at = random() < 0.75 ? side + (random() - 0.5) * 0.16 : random()
    while (near(at)) at = random()
    return edgeAt(at)
  }

  function spawn() {
    const hunt = HUNTS[save.hunt]
    const species = hunt.species[Math.floor(random() * hunt.species.length)]
    const [lo, hi] = hunt.levels
    // A última área acompanha o nível do jogador, para não ficar sem desafio.
    const top = save.hunt === 'hills' ? Math.max(hi, pal().level) : hi
    const level = lo + Math.floor(random() * (top - lo + 1))
    const hp = Math.round((18 + 8 * level) * SPECIES[species].hp)
    wilds.push({ id: nextId++, species, level, hp, maxHp: hp, ...edgePoint(), dir: 'front', moving: false, cooldown: HIT_EVERY, lunge: 0, dead: 0, targeted: false })
  }

  function walk(who, goal, speed, dt) {
    const d = dist(who, goal)
    who.moving = d > 1
    if (!who.moving) return
    const k = Math.min(1, (speed * dt) / d)
    const dx = goal.x - who.x
    const dy = goal.y - who.y
    who.x += dx * k
    who.y += dy * k
    face(who, goal)
  }

  function face(who, at) {
    const dx = at.x - who.x
    const dy = at.y - who.y
    if (Math.abs(dx) >= Math.abs(dy)) who.dir = dx >= 0 ? 'right' : 'left'
    else who.dir = dy >= 0 ? 'front' : 'back'
  }

  function gainXp(who, xp, onLevel) {
    who.xp += xp
    while (who.xp >= xpToNext(who.level)) {
      who.xp -= xpToNext(who.level)
      who.level += 1
      onLevel(who.level)
    }
  }

  function defeat(wild) {
    wild.hp = 0
    wild.dead = BODY_SECONDS
    wild.down = 0
    wild.moving = false
    const coins = 2 + wild.level * 2
    save.coins += coins
    save.defeated += 1
    say('defeated', wild.species, coins)
    float(wild, `+${coins}`, '#ffd84a')
    // O Pal e o jogador ganham a mesma experiência, cada um no seu nível e com o seu boost.
    const xpFor = (boost) => Math.round((6 + 4 * wild.level) * (save.boosts[boost] > 0 ? 1 + XP_BOOST : 1))
    gainXp(pal(), xpFor('palXp'), (level) => {
      hero.hp += maxHp() - maxHpOf({ ...pal(), level: level - 1 }) // só o que a vida máxima cresceu
      say('levelUp', pal().species, level)
    })
    gainXp(save, xpFor('playerXp'), (level) => say('levelUp', save.trainer, level))
  }

  function heroStep(dt) {
    hero.cooldown -= dt
    hero.lunge = Math.max(0, hero.lunge - dt)
    if (hero.swap > 0) {
      hero.swap = Math.max(0, hero.swap - dt)
      return
    }
    if (hero.fainted > 0) {
      hero.fainted -= dt
      hero.down += dt
      hero.moving = false
      if (hero.fainted <= 0) {
        hero.fainted = 0
        relay()
      }
      return
    }
    const alive = wilds.filter((w) => !w.dead)
    if (alive.length === 0) {
      hero.moving = false
      return
    }
    // Vai até o mais próximo e só muda de ideia se outro estiver bem mais perto.
    const nearest = alive.reduce((a, b) => (dist(hero, b) < dist(hero, a) ? b : a))
    if (!alive.includes(target) || dist(hero, nearest) < dist(hero, target) * 0.6) target = nearest
    // Para ao lado do alvo, e não em cima, para os dois sprites aparecerem.
    if (dist(hero, target) > REACH) {
      walk(hero, target, heroSpeed(), dt)
      return
    }
    if (fighting !== target) {
      fighting = target
      baseLock = BASE_LOCK
    }
    hero.moving = false
    target.moving = false
    face(hero, target)
    face(target, hero)
    if (hero.cooldown <= 0) {
      const damage = Math.max(1, Math.round(attackPower() * (0.85 + random() * 0.3)))
      hero.cooldown = HIT_EVERY
      hero.lunge = 0.2
      target.hp -= damage
      float(target, `-${damage}`, '#ffffff')
      if (target.hp <= 0) {
        defeat(target)
        return
      }
    }
    target.cooldown -= dt
    if (target.cooldown <= 0) {
      const damage = Math.max(1, Math.round((2 + 1.2 * target.level) * SPECIES[target.species].atk))
      target.cooldown = HIT_EVERY
      target.lunge = 0.2
      hero.hp -= damage
      float(hero, `-${damage}`, '#ff7a6b')
      if (hero.hp <= 0) {
        hero.hp = 0
        hero.fainted = FAINT_SECONDS
        hero.down = 0
        say('fainted', pal().species)
      }
    }
  }

  // O jogador acompanha o Pal no mesmo ritmo, uns 46 pixels atrás, e para quando ele para.
  function trainerStep(dt) {
    const away = dist(trainer, hero)
    if (away > (trainer.moving ? 38 : 56)) walk(trainer, hero, heroSpeed() * (away / 46), dt)
    else {
      trainer.moving = false
      face(trainer, hero)
    }
  }

  function wildStep(w, dt) {
    w.lunge = Math.max(0, w.lunge - dt)
    if (w.dead) {
      w.down += dt // segue contando com a esfera a caminho, para a queda não congelar
      if (!w.targeted) w.dead = Math.max(0, w.dead - dt)
      if (w.dead === 0) w.gone = true
      return
    }
    // Todos vêm até o Pal: o alvo chega ao corpo a corpo e os outros esperam a vez em volta.
    const away = dist(w, hero)
    const isTarget = w === target && !hero.fainted
    const stop = isTarget ? REACH : QUEUE
    if (away <= stop + (w.moving ? 0 : 6)) {
      w.moving = false
      face(w, hero)
      return
    }
    let pace = 1
    if (away > RUN_FROM) pace = RUN
    else if (!isTarget && away < SLOW_FROM) pace = SLOW
    walk(w, hero, SPECIES[w.species].speed * pace, dt)
  }

  // Afasta quem ficou em cima do outro.
  function spread() {
    const alive = wilds.filter((w) => !w.dead)
    alive.forEach((a, i) => alive.slice(i + 1).forEach((b) => {
      const d = dist(a, b) || 1
      if (d >= APART) return
      const push = Math.min(1, (APART - d) / 2) / d
      const dx = (a.x - b.x || 1) * push
      const dy = (a.y - b.y) * push
      if (a !== target) { a.x += dx; a.y += dy }
      if (b !== target) { b.x -= dx; b.y -= dy }
    }))
  }

  function resolveThrow(t) {
    const w = t.target
    w.gone = true // cada Pal só recebe uma esfera: se ela falha, ele foge
    if (random() < (1 - SPECIES[w.species].catchRate) / (SPHERES[t.sphere].strength * (save.boosts.capture > 0 ? CAPTURE_BOOST : 1))) {
      say('escaped', w.species)
      return
    }
    save.caught[w.species] = (save.caught[w.species] ?? 0) + 1
    const caught = { id: nextId++, species: w.species, level: w.level, xp: 0, hp: maxHpOf(w) }
    if (save.team.length < TEAM_MAX) {
      save.team = bySlot([...save.team, { ...caught, slot: freeSlot(save.team) }])
      say('captured', w.species)
    } else if (save.box.length < BOX_MAX) {
      save.box = [...save.box, caught]
      say('stored', w.species)
    } else say('released', w.species) // depósito cheio: vale para a Paldeck e o bônus, mas o Pal não fica
  }

  function launch(target) {
    const { sphere } = save // só a ativa: sem ela, não joga outra no lugar
    if (!target || !save.spheres[sphere]) return false
    save.spheres[sphere] -= 1
    face(trainer, target)
    target.targeted = true
    throws.push({ target, sphere, from: { x: trainer.x, y: trainer.y - 40 }, t: 0 })
    return true
  }

  function buySpheres(id) {
    if (!Object.hasOwn(SPHERES, id)) return false
    const cost = SPHERES[id].cost * SPHERE_PACK
    if (save.coins < cost) return false
    save.coins -= cost
    save.spheres[id] = (save.spheres[id] ?? 0) + SPHERE_PACK
    return true
  }

  // Só entra quando a esfera ativa acaba. Compra a quantidade pedida, ou o que o dinheiro der.
  function restock() {
    const { cost } = SPHERES[save.sphere]
    const amount = Math.min(save.restockAmount, Math.floor(save.coins / cost))
    save.coins -= amount * cost
    save.spheres[save.sphere] = amount
  }

  // A mesma regra, para a poção escolhida na automação de usar poção.
  function restockPotion() {
    const { cost } = POTIONS[save.potion]
    const amount = Math.min(save.potionAmount, Math.floor(save.coins / cost))
    save.coins -= amount * cost
    save.potions[save.potion] = amount
  }

  function drink(id) {
    if (!Object.hasOwn(POTIONS, id) || !save.potions[id] || !save.active || hero.hp <= 0 || hero.hp >= maxHp()) return false
    const before = hero.hp
    hero.hp = Math.min(maxHp(), before + Math.round(maxHp() * POTIONS[id].heal))
    save.potions[id] -= 1
    float(hero, `+${hero.hp - before}`, '#7ee89a')
    return true
  }

  function buyBoost(id) {
    if (!Object.hasOwn(BOOSTS, id) || save.coins < BOOSTS[id].cost || !boostFits(save.boosts, id)) return false
    save.coins -= BOOSTS[id].cost
    for (const effect of BOOSTS[id].gives) save.boosts[effect] += BOOST_SECONDS
    return true
  }

  const freeBodies = () => wilds.filter((w) => w.dead && !w.targeted)

  // Um eixo por vez, para deslizar ao encostar na cerca, na bancada ou no baú.
  function trainerMove(axis, by) {
    const { yard, bench, chest } = BASE
    const to = { x: trainer.x, y: trainer.y }
    to[axis] = clamp(to[axis] + by, yard[axis], yard[axis] + (axis === 'x' ? yard.w : yard.h))
    if ([bench, chest].some((at) => Math.abs(to.x - at.x) < STATION_HALF.x && Math.abs(to.y - at.y) < STATION_HALF.y)) return
    trainer[axis] = to[axis]
  }

  // Na base o jogador anda pelas setas e o Pal em campo vai atrás.
  function baseStep(dt) {
    hero.swap = Math.max(0, hero.swap - dt)
    const length = steer ? Math.hypot(steer.x, steer.y) : 0
    trainer.moving = length > 0
    if (trainer.moving) {
      trainerMove('x', (steer.x / length) * TRAINER_SPEED * dt)
      trainerMove('y', (steer.y / length) * TRAINER_SPEED * dt)
      face(trainer, { x: trainer.x + steer.x, y: trainer.y + steer.y })
    }
    const away = dist(hero, trainer)
    if (away > (hero.moving ? 42 : 60)) walk(hero, trainer, TRAINER_SPEED * (away / 50), dt)
    else hero.moving = false
  }

  function fadeFloats(dt) {
    floats.forEach((f) => { f.life -= dt; f.y -= 18 * dt })
    floats = floats.filter((f) => f.life > 0)
  }

  // Na base a caçada fica parada, e o tempo dos boosts também.
  function step(dt) {
    if (save.base) {
      baseStep(dt)
      fadeFloats(dt)
      return
    }
    baseLock = Math.max(0, baseLock - dt)
    for (const id of BOOST_EFFECTS) save.boosts[id] = Math.max(0, save.boosts[id] - dt)
    spawnIn -= dt
    if (spawnIn <= 0 && wilds.filter((w) => !w.dead).length < MAX_WILDS) {
      spawn()
      spawnIn = SPAWN_EVERY
    }
    heroStep(dt)
    if (save.base) return
    if (save.autoPotion && hero.hp <= maxHp() * (save.potionAt / 100)) drink(save.potion)
    trainerStep(dt)
    wilds.forEach((w) => wildStep(w, dt))
    spread()
    if (save.auto && throws.length === 0) launch(freeBodies()[0])
    if (save.restock && !save.spheres[save.sphere]) restock()
    if (save.restockPotion && !save.potions[save.potion]) restockPotion()
    throws.forEach((t) => {
      t.t += dt / 0.5
      if (t.t >= 1) resolveThrow(t)
    })
    throws = throws.filter((t) => t.t < 1)
    wilds = wilds.filter((w) => !w.gone)
    fadeFloats(dt)
  }

  if (save.active) {
    // Fechou com o Pal em campo caído: segue o próximo, ou a base.
    if (hero.hp <= 0) {
      const next = nextStanding()
      if (next) save.active = next.id
      else {
        healTeam()
        save.base = true
        save.at = null
      }
    }
    if (save.base) enterBase(save.at ?? undefined)
    else resetScene(save.at ?? undefined)
  }
  publish()

  return {
    subscribe(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    getSnapshot: () => snapshot,
    getScene: () => ({ hero, trainer, avatar: save.trainer, look: save.look, wilds, throws, floats, active: pal()?.species, hunt: save.base ? 'base' : save.hunt, maxHp: save.active ? maxHp() : 1 }),
    persist,
    tick(seconds) {
      if (!save.active) return
      pending = Math.min(MAX_CATCHUP, pending + seconds)
      if (pending < STEP) return
      while (pending >= STEP) {
        step(STEP)
        pending -= STEP
      }
      saveIn -= seconds
      if (saveIn <= 0) {
        persist()
        saveIn = 5
      }
      publish()
    },
    // Fim da criação do personagem: { trainer, nick, look } e o primeiro Pal.
    chooseStarter(id, { trainer: avatar, nick, look } = {}) {
      if (save.active || !Object.hasOwn(SPECIES, id)) return
      if (TRAINERS.includes(avatar)) save.trainer = avatar
      save.nick = cleanNick(nick)
      save.look = cleanLook(look)
      save.active = nextId++
      save.team = [{ id: save.active, species: id, level: 1, xp: 0, slot: 0, hp: maxHpOf({ species: id, level: 1 }) }]
      save.caught = { [id]: 1 }
      resetScene()
      commit()
    },
    finishTour() {
      save.tour = true
      commit()
    },
    setActive(id) {
      if (id === save.active || !save.team.some((p) => p.id === id && p.hp > 0)) return
      field(id)
      commit()
    },
    goBase() {
      if (!save.active || save.base || baseLock > 0) return
      if (hero.hp <= 0) relay()
      if (!save.base) enterBase()
      commit()
    },
    // Setas da base: { x, y } enquanto estiverem apertadas e null ao soltar.
    walk(way) {
      steer = way
      if (!way && save.base) persist()
    },
    // Botão da bancada: vale de qualquer lugar da base.
    healAtBench() {
      if (!save.base) return
      healTeam()
      float({ x: BASE.bench.x, y: BASE.bench.y - 20 }, '+HP', '#7ee89a')
      commit()
    },
    // Leva o Pal para outra vaga. Se ela estiver ocupada, os dois trocam de lugar.
    moveInTeam(id, slot) {
      const moved = save.team.find((p) => p.id === id)
      if (!moved || moved.slot === slot || !Number.isInteger(slot) || slot < 0 || slot >= TEAM_MAX) return
      const other = save.team.find((p) => p.slot === slot)
      if (other) other.slot = moved.slot
      moved.slot = slot
      save.team = bySlot(save.team)
      commit()
    },
    // Da equipe para o depósito. Quem está em campo não sai.
    store(id) {
      const found = save.team.find((p) => p.id === id)
      if (!found || id === save.active || save.box.length >= BOX_MAX) return
      save.team = save.team.filter((p) => p !== found)
      save.box = [...save.box, { ...found, slot: undefined }]
      commit()
    },
    // Do depósito para a equipe, se houver vaga.
    recruit(id) {
      const found = save.box.find((p) => p.id === id)
      if (!found || save.team.length >= TEAM_MAX) return
      save.box = save.box.filter((p) => p !== found)
      save.team = bySlot([...save.team, { ...found, slot: freeSlot(save.team) }])
      commit()
    },
    // Vai para a área, ou volta da base para ela.
    setHunt(id) {
      if (!save.active || !Object.hasOwn(HUNTS, id) || (id === save.hunt && !save.base) || save.level < HUNTS[id].minLevel) return
      save.hunt = id
      save.base = false
      resetScene()
      commit()
    },
    // Mira no corpo clicado no mapa.
    throwSphere(point) {
      const target = freeBodies()
        .filter((w) => Math.hypot(w.x - point.x, w.y - 20 - point.y) < 30)
        .sort((a, b) => dist(a, point) - dist(b, point))[0]
      if (launch(target)) commit()
    },
    throwAt(id) {
      if (launch(freeBodies().find((w) => w.id === id))) commit()
    },
    buySpheres(id) {
      if (buySpheres(id)) commit()
    },
    useSphere(id) {
      if (!Object.hasOwn(SPHERES, id)) return
      save.sphere = id
      commit()
    },
    buyPotion(id) {
      if (!Object.hasOwn(POTIONS, id) || save.coins < POTIONS[id].cost) return
      save.coins -= POTIONS[id].cost
      save.potions[id] = (save.potions[id] ?? 0) + 1
      commit()
    },
    usePotion(id) {
      if (drink(id)) commit()
    },
    // A poção que a automação usa, e com quantos % de vida.
    setAutoPotion({ potion = save.potion, at = save.potionAt }) {
      if (!Object.hasOwn(POTIONS, potion) || at < POTION_AT.min || at > POTION_AT.max || at % POTION_AT.step !== 0) return
      Object.assign(save, { potion, potionAt: at })
      commit()
    },
    buyBoost(id) {
      if (buyBoost(id)) commit()
    },
    // Quantas esferas a reposição compra de cada vez.
    setRestockAmount(n) {
      if (!Number.isInteger(n) || n < 1 || n > RESTOCK_MAX) return
      save.restockAmount = n
      commit()
    },
    // O mesmo para as poções.
    setPotionAmount(n) {
      if (!Number.isInteger(n) || n < 1 || n > RESTOCK_MAX) return
      save.potionAmount = n
      commit()
    },
    toggle(key) {
      if (!AUTOMATIONS.includes(key)) return
      save[key] = !save[key]
      commit()
    },
  }
}

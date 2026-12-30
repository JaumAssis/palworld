// Motor do Palidle: sem React e sem DOM. Quem chama passa o tempo decorrido em tick().
// O progresso vai para o `storage` recebido: no jogo, a conta da pessoa (saveStore.js).

import {
  BOSSES, CATCH_MAX, FIRST_CLEAR, FLOORS, HUNTS, HUNT_IDS, LAST_HUNT, LEVEL_MAX, LUCKY, NEWCOMER, PREDATOR, SPECIES, SPECIES_IDS, STARTERS, arenaOf, catchRate, coinsOf,
  defenseOf, gameClock, maxHpOf, palStats, rareShare, rarityBonus, talentsOf, typeMult, underLevel, wildAttack, wildHp, xpOf, xpToNext,
} from './balance.js'
import { ORIGINAL, cleanLook, cleanNick } from './look.js'
import { MISSION_IDS, dayOf, hatch, missionsOn, rewardOf, timeLeft, weekOf } from './missionRules.js'

export const WORLD = { w: 2400, h: 1680 }
// Onde os Pals circulam; a faixa de fora é a mata que fecha o mapa.
export const FIELD = { x: 100, y: 120, w: WORLD.w - 200, h: WORLD.h - 190 }
// A base: mapa próprio, sem selvagens, onde é o jogador quem anda. Iguais em scripts/palidle_base.py.
export const BASE = { w: 1200, h: 800, yard: { x: 250, y: 190, w: 640, h: 440 }, bench: { x: 640, y: 330 }, chest: { x: 490, y: 315 }, cabinet: { x: 790, y: 315 }, start: { x: 560, y: 450 } }
// strength multiplica a chance de captura da espécie.
export const SPHERES = {
  pal: { cost: 15, strength: 1 },
  mega: { cost: 40, strength: 1.3 },
  giga: { cost: 90, strength: 1.7 },
  hyper: { cost: 180, strength: 2.3 },
  ultra: { cost: 350, strength: 3.2 },
  legendary: { cost: 700, strength: 4.5 },
  ultimate: { cost: 1300, strength: 6.5 },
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
export const CAPTURE_BOOST = 2 // multiplica a chance de captura
export const BOOST_EFFECTS = ['playerXp', 'palXp', 'capture']
export const BOOSTS = {
  playerXp: { cost: 5000, gives: ['playerXp'] },
  palXp: { cost: 5000, gives: ['palXp'] },
  bothXp: { cost: 9000, gives: ['playerXp', 'palXp'] },
  capture: { cost: 8000, gives: ['capture'] },
}
export const boostFits = (boosts, id) => BOOSTS[id].gives.every((effect) => boosts[effect] + BOOST_SECONDS <= BOOST_MAX)
export const BODY_SECONDS = 30
export const TEAM_MAX = 5 // contando o que está em campo
export const BOX_MAX = 480
export const TOKEN_MAX = 999

export const CAPTURE_EVENTS = ['captured', 'stored', 'released', 'escaped', 'gifted']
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
const BOSS_REACH = 70 // o chefe é desenhado no dobro do tamanho
const HIT_EVERY = 0.8
const FAINT_SECONDS = 1.6 // caído antes de o próximo da equipe entrar
const BASE_LOCK = 2 // segundos sem poder ir para a base depois de começar uma luta
const TRAINER_SPEED = 130 // andando na base
const STATION_HALF = { x: 48, y: 20 } // metade do espaço que a bancada, o baú e o armário ocupam no chão
export const SWAP_SECONDS = 0.8 // um Pal volta para o jogador e o outro entra

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const bySlot = (team) => [...team].sort((a, b) => a.slot - b.slot)
const freeSlot = (team) => Array.from({ length: TEAM_MAX }, (_, n) => n).find((n) => !team.some((p) => p.slot === n))

// Cada Pal é um só, mesmo repetido: { id, species, level, xp, hp }. A vida só volta com poção ou na
// base; com 0 ele está desmaiado. Os da equipe têm também slot, a vaga
// em que estão (0 a 4); a lista fica sempre nessa ordem e pode haver vaga livre no meio. active é o id do que está em campo,
// sempre um da equipe; caught conta as capturas por espécie, para a Palpédia e o bônus de ataque;
// seen, quantos de cada espécie o jogador já viu de perto.
// tower é quantos andares já venceu; bossAt, quando cada chefe volta a aceitar luta (em ms).
// giftId é o último presente do admin que já entrou no progresso: ao vê-lo, o servidor tira da fila.
// tokens são as fichas de entrada do Boss. missions guarda o dia e a semana em andamento, quanto já foi feito de cada
// missão (count) e as que já deram o prêmio (done).
// iv são os talentos do Pal e kind é 'lucky' ou não existe (balance.js).
// No depósito (box), kept separa a coleção da caixa. A equipe sempre conta como coleção.
const SEEN_RANGE = 360 // distância em que o selvagem já aparece na tela, mesmo em celular
function newSave() {
  return { active: null, hunt: HUNT_IDS[0], coins: 0, doge: 0, trainer: TRAINERS[0], nick: '', look: ORIGINAL, tour: false, level: 1, xp: 0, sphere: 'pal', spheres: { pal: 10 }, potions: {}, boosts: { playerXp: 0, palXp: 0, capture: 0 }, defeated: 0, auto: false, restock: false, restockAmount: 5, base: false, at: null, restockPotion: false, potionAmount: 5, autoPotion: false, potion: 'small', potionAt: 50, team: [], box: [], caught: {}, seen: {}, tower: 0, bossAt: {}, giftId: 0, tokens: 0, missions: { day: 0, week: 0, count: {}, done: {} } }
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
function loadSave(storage, now) {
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
    const level = int(p.level, 1, LEVEL_MAX, 1)
    const pal = { id: nextPal++, species: p.species, level, xp: int(p.xp, 0, xpToNext(level) - 1, 0), iv: talentsOf({}).map((old, n) => int(p.iv?.[n], 0, 100, old)) }
    if (p.kind === 'lucky') pal.kind = 'lucky'
    if (p.kept === true) pal.kept = true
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
    const seen = int(raw.seen?.[id], caught, 1e6, caught) // quem foi capturado também foi visto
    if (seen > 0) save.seen[id] = seen
  }
  // Progresso de antes de o jogador ter nível: começa no do Pal mais forte, para manter as áreas.
  save.level = int(raw.level, 1, LEVEL_MAX, Math.max(1, ...save.team.map((p) => p.level)))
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
  save.giftId = int(raw.giftId, 0, 1e12, 0)
  save.tower = int(raw.tower, 0, FLOORS.length, 0)
  save.tokens = int(raw.tokens, 0, TOKEN_MAX, 0)
  save.missions.day = int(raw.missions?.day, 0, 1e6, 0)
  save.missions.week = int(raw.missions?.week, 0, 1e6, 0)
  for (const id of MISSION_IDS) {
    save.missions.count[id] = int(raw.missions?.count?.[id], 0, 1e6, 0)
    save.missions.done[id] = int(raw.missions?.done?.[id], 0, 1, 0)
  }
  for (const { key, wait } of [...BOSSES, ...FLOORS]) {
    // Nunca além de uma espera inteira: se o relógio do aparelho estava adiantado, o chefe não fica preso.
    const at = int(raw.bossAt?.[key], 0, now + wait, 0)
    if (at > now) save.bossAt[key] = at
  }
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
  // Se a área agora pede mais nível do que a pessoa tem, vai para a melhor que já abriu.
  if (save.active && Object.hasOwn(HUNTS, raw.hunt)) {
    save.hunt = save.level >= HUNTS[raw.hunt].minLevel ? raw.hunt : HUNT_IDS.findLast((id) => HUNTS[id].minLevel <= save.level)
  }
  return save
}

// endless: a demonstração da página inicial nunca vai para a base; com todos desmaiados, segue dali.
export function createEngine({ storage, random = Math.random, now = Date.now, endless = false }) {
  const save = loadSave(storage, now())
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
  let battle = null // luta contra um chefe: { foe, left, won }; não fica salva
  let steer = null // para onde as setas da base apontam: { x, y }, de -1 a 1
  let rescued = false // foi parar na base porque todos desmaiaram
  let pending = 0
  let saveIn = 5
  let log = [] // mais recente no fim; só em memória
  let notices = { captures: 0, combat: 0 } // avisos desde que abriu; derrotas ficam de fora porque são constantes
  let inbox = [] // presentes recebidos que a pessoa ainda não viu; só em memória
  let snapshot = null
  const listeners = new Set()

  const captures = () => Object.values(save.caught).reduce((a, b) => a + b, 0)
  const place = () => (save.base ? 'base' : battle ? arenaOf(battle.foe.species) : HUNTS[save.hunt].biome)
  const maxHp = () => maxHpOf(pal())
  const heroSpeed = () => SPECIES[pal().species].speed
  const attackPower = () => palStats(pal(), save.caught[pal().species]).power

  // Progresso das missões. A lista muda na virada do dia; as semanais, na da semana.
  let missions = missionsOn(save.missions.day)

  function track(kind) {
    const { count } = save.missions
    for (const { id, goal } of missions.filter((mission) => mission.kind === kind)) count[id] = Math.min(goal, (count[id] ?? 0) + 1)
  }

  // Entrega um item do prêmio e devolve o que a pessoa recebeu: o ovo vira o Pal que nasceu.
  function giveReward(item) {
    if (item.kind !== 'egg') {
      receiveItem(item)
      return item
    }
    const born = hatch(item.rare, random)
    keep({ ...born, gift: true })
    return { kind: 'pal', species: born.species, level: born.level }
  }

  // Devolve o que entregou, ou null se não havia prêmio.
  function pay(mission) {
    const { count, done } = save.missions
    if (done[mission.id] || !(count[mission.id] >= mission.goal)) return null
    done[mission.id] = 1
    const reward = rewardOf(mission, save.level).map(giveReward)
    if (mission.group === 'daily') track('daily')
    return reward
  }

  // Na virada, o que estava completo e não foi resgatado é entregue, e as missões recomeçam.
  function renewMissions() {
    const day = dayOf(now())
    if (day === save.missions.day || !save.active) return
    const week = weekOf(day)
    const newWeek = week !== save.missions.week
    const over = missions.filter(({ group }) => group === 'daily' || newWeek) // as do dia vêm antes: contam para a semanal
    const items = over.flatMap((mission) => pay(mission) ?? [])
    if (items.length > 0) inbox = [...inbox, { id: `missions${save.missions.day}`, items, noteKey: 'missionsLeft' }]
    missions = missionsOn(day)
    save.missions = { day, week, count: { ...save.missions.count }, done: { ...save.missions.done } }
    for (const { id } of [...missions, ...over]) {
      if (!newWeek && id.startsWith('w_')) continue
      save.missions.count[id] = 0
      save.missions.done[id] = 0
    }
  }

  function questList() {
    const { count, done } = save.missions
    const list = missions.map((mission) => ({ ...mission, count: count[mission.id] ?? 0, claimed: Boolean(done[mission.id]), reward: rewardOf(mission, save.level) }))
    return { list, left: timeLeft(now()), full: !roomFor(1), ready: list.filter((mission) => mission.count >= mission.goal && !mission.claimed).length }
  }

  function publish() {
    snapshot = {
      ...save,
      // box vai sem cópia: a lista é trocada a cada mudança, e a tela do depósito só redesenha nessa hora.
      team: save.team.map((p) => ({ ...p, maxHp: maxHpOf(p) })),
      place: place(),
      clock: gameClock(now()),
      battle: battle && { ...battle, left: Math.ceil(battle.left), hp: wilds[0]?.hp ?? 0, maxHp: wilds[0]?.maxHp ?? 1 },
      waits: Object.fromEntries(Object.entries(save.bossAt).map(([key, at]) => [key, Math.max(0, Math.ceil((at - now()) / 60000))])), // minutos
      newcomer: captures() < NEWCOMER.until,
      caught: { ...save.caught },
      seen: { ...save.seen },
      spheres: { ...save.spheres },
      potions: { ...save.potions },
      boosts: { ...save.boosts },
      quests: questList(),
      sphereCount: SPHERE_IDS.reduce((sum, id) => sum + (save.spheres[id] ?? 0), 0),
      hp: hero.hp,
      maxHp: save.active ? maxHp() : 0,
      power: save.active ? Math.round(attackPower()) : 0,
      fainted: hero.fainted > 0,
      baseLock: Math.ceil(baseLock),
      rescued,
      bodies: freeBodies().map(({ id, species, kind, dead }) => ({ id, species, kind, left: dead })),
      log,
      notices,
      inbox,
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
    log = [...log, { id: nextId++, at: now(), key, species, value }].slice(-LOG_SIZE)
    if (key === 'defeated') return
    const kind = CAPTURE_EVENTS.includes(key) ? 'captures' : 'combat'
    notices = { ...notices, [kind]: notices[kind] + 1 }
  }
  const float = (at, text, color) => floats.push({ x: at.x, y: at.y - 44, text, color, life: 0.9 })

  // at: onde o jogador fica. Sem ele, no meio da área.
  function resetScene(at) {
    clearScene(at)
    // Ao entrar na área já há alguns a caminho, para não começar com o mapa vazio.
    for (let i = 0; i < 4; i++) spawn()
  }

  function clearScene(at = { x: WORLD.w / 2 - 40, y: WORLD.h / 2 }) {
    battle = null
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
  }

  function enterBase({ x, y } = BASE.start) {
    throws.forEach(resolveThrow) // esfera no ar não se perde
    throws = []
    wilds = []
    floats = []
    target = null
    steer = null
    battle = null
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
    const out = { species: pal().species, kind: pal().kind, lying: hero.hp <= 0, down: hero.down }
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
    if (battle) say('bossLost', battle.foe.species)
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

  // hpTimes e atkTimes: quanto ele é mais forte que um selvagem comum daquele nível. reward multiplica moedas e XP.
  function makeWild({ species, level, kind, hpTimes = 1, atkTimes = 1, reward = 1 }) {
    const low = kind === 'lucky' ? LUCKY.talent : 0
    const wild = { id: nextId++, species, level, kind, iv: [0, 0, 0].map(() => low + Math.floor(random() * (101 - low))), hpTimes, atkTimes, reward, dir: 'front', moving: false, cooldown: HIT_EVERY, lunge: 0, dead: 0, targeted: false }
    wild.hp = wildHp(wild)
    wild.maxHp = wild.hp
    return wild
  }

  function spawn() {
    const { levels: [lo, hi], tier, [gameClock(now()).night ? 'night' : 'day']: ids } = HUNTS[save.hunt]
    // Dentro da faixa da área, os selvagens acompanham o nível do jogador, até 2 acima dele.
    const top = save.hunt === LAST_HUNT ? Math.max(lo + 1, save.level + 2) : clamp(save.level + 2, lo + 1, hi)
    const hunted = { hpTimes: tier, atkTimes: tier, reward: tier }
    const angry = random() < PREDATOR.chance ? ids.filter((id) => SPECIES[id].floor[3]) : []
    if (angry.length > 0) {
      wilds.push({ ...makeWild({ species: angry[Math.floor(random() * angry.length)], level: top, kind: 'predator', hpTimes: tier * PREDATOR.hp, atkTimes: tier * PREDATOR.atk, reward: tier * PREDATOR.reward }), ...edgePoint() })
      say('predatorSeen', wilds.at(-1).species)
      return
    }
    const species = ids[random() < rareShare(ids[1]) ? 1 : 0]
    // Na última área só os 25 níveis de cima, para o jogador forte não caçar iniciante.
    const from = save.hunt === LAST_HUNT ? Math.max(lo, top - 25) : lo
    const level = from + Math.floor(random() * (top - from + 1))
    const lucky = SPECIES[species].floor[2] > 0 && random() < LUCKY.chance
    wilds.push({ ...makeWild({ species, level, ...hunted, ...(lucky && { kind: 'lucky', reward: tier * LUCKY.reward }) }), ...edgePoint() })
    if (lucky) say('luckySeen', species)
  }

  // Quando o chefe aceita luta de novo, em ms. 0 = agora.
  const waitOf = (foe) => Math.max(0, (save.bossAt[foe.key] ?? 0) - now())

  function startBattle(foe) {
    throws.forEach(resolveThrow) // esfera no ar não se perde
    save.base = false
    clearScene()
    battle = { foe, left: foe.seconds, won: false }
    wilds = [{ ...makeWild({ species: foe.species, level: foe.level, hpTimes: foe.hpTimes, atkTimes: foe.atkTimes, reward: foe.reward }), boss: true, x: hero.x + 260, y: hero.y }]
  }

  function beatBoss(wild) {
    const { foe } = battle
    battle.won = true
    save.bossAt[foe.key] = now() + foe.wait
    if (foe.floor) track('tower')
    if (foe.floor > save.tower) {
      save.tower = foe.floor
      wild.reward *= FIRST_CLEAR
    }
    // O de raid some logo e pode deixar um filhote.
    if (!foe.catch) {
      wild.dead = 4
      if (random() < foe.egg) keep({ species: foe.species, level: 1, iv: wild.iv })
    }
  }

  // Tempo da luta e a volta para a caçada quando o corpo some.
  function battleStep(dt) {
    if (battle.won) {
      if (wilds.length === 0) resetScene()
      return
    }
    battle.left -= dt
    if (battle.left > 0) return
    say('bossTime', battle.foe.species)
    enterBase()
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
    while (who.level < LEVEL_MAX && who.xp >= xpToNext(who.level)) {
      who.xp -= xpToNext(who.level)
      who.level += 1
      onLevel(who.level)
    }
  }

  function countKill({ species }) {
    const { day, night } = HUNTS[save.hunt]
    track('defeat')
    track(gameClock(now()).night ? 'night' : 'day')
    if (species === day[1] || species === night[1]) track('rare')
    if (save.hunt === HUNT_IDS.findLast((id) => HUNTS[id].minLevel <= save.level)) track('best')
  }

  function defeat(wild) {
    wild.hp = 0
    wild.dead = BODY_SECONDS
    wild.down = 0
    wild.moving = false
    if (wild.boss) beatBoss(wild)
    else countKill(wild)
    if (wild.kind === 'predator') wild.dead = 4 // não se captura
    const bonus = wild.reward * rarityBonus(wild.species)
    const coins = Math.round(coinsOf(wild.level) * bonus)
    save.coins += coins
    save.defeated += 1
    say(wild.boss ? 'bossWon' : wild.kind === 'predator' ? 'predatorWon' : 'defeated', wild.species, coins)
    float(wild, `+${coins}`, '#ffd84a')
    // O Pal e o jogador ganham a mesma experiência, cada um no seu nível e com o seu boost.
    const xpFor = (boost) => Math.round(xpOf(wild.level) * bonus * (save.boosts[boost] > 0 ? 1 + XP_BOOST : 1))
    gainXp(pal(), xpFor('palXp'), (level) => {
      hero.hp += maxHp() - maxHpOf({ ...pal(), level: level - 1 }) // só o que a vida máxima cresceu
      say('levelUp', pal().species, level)
    })
    gainXp(save, xpFor('playerXp'), (level) => say('levelUp', save.trainer, level))
  }

  const hit = (power, from, to) => Math.max(1, Math.round((power / defenseOf(to)) * typeMult(SPECIES[from.species].el, SPECIES[to.species].el) * (0.85 + random() * 0.3)))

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
    if (dist(hero, target) > (target.boss ? BOSS_REACH : REACH)) {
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
      const damage = hit(attackPower(), pal(), target)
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
      const damage = hit(wildAttack(target) * (target.boss ? underLevel(target, pal()) : 1), target, pal())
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
    const stop = !isTarget ? QUEUE : w.boss ? BOSS_REACH : REACH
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

  // Cada selvagem conta uma vez, quando chega perto.
  function notice(w) {
    if (w.seen || dist(hero, w) > SEEN_RANGE) return
    w.seen = true
    save.seen[w.species] = (save.seen[w.species] ?? 0) + 1
  }

  function resolveThrow(t) {
    const w = t.target
    w.gone = true // cada Pal só recebe uma esfera: se ela falha, ele foge
    if (random() >= captureChance(w.species, t.sphere, w.boss && battle?.foe.catch)) {
      say('escaped', w.species)
      return
    }
    keep(w)
  }

  // Chance de uma esfera capturar. base é a de um chefe; sem ela, vale a da raridade da espécie.
  function captureChance(species, sphere, base) {
    const start = !base && captures() < NEWCOMER.until ? NEWCOMER.times : 1
    return Math.min(CATCH_MAX, (base || catchRate(species)) * start * SPHERES[sphere].strength * (save.boosts.capture > 0 ? CAPTURE_BOOST : 1))
  }

  // Um item de presente: { kind, ... } (backend/idle/admin.js). O que o jogo não conhece é ignorado.
  function receiveItem({ kind, id, amount, species, level, lucky }) {
    if (kind === 'coins' || kind === 'doge') save[kind] = Math.min(1e12, save[kind] + amount)
    else if (kind === 'token') save.tokens = Math.min(TOKEN_MAX, save.tokens + amount)
    else if (kind === 'sphere' && Object.hasOwn(SPHERES, id)) save.spheres[id] = Math.min(1e6, (save.spheres[id] ?? 0) + amount)
    else if (kind === 'potion' && Object.hasOwn(POTIONS, id)) save.potions[id] = Math.min(1e6, (save.potions[id] ?? 0) + amount)
    else if (kind === 'boost' && BOOST_EFFECTS.includes(id)) save.boosts[id] = Math.min(BOOST_MAX, save.boosts[id] + amount * 60)
    else if (kind === 'pal' && Object.hasOwn(SPECIES, species)) {
      const { iv, kind: look } = makeWild({ species, level, kind: lucky && SPECIES[species].floor[2] > 0 ? 'lucky' : undefined })
      keep({ species, level, iv, kind: look, gift: true })
    }
  }

  // Lugares que dá para abrir: vagas livres e os comuns da caixa, que saem para dar lugar a um presente ou Lucky.
  const roomFor = (n) => TEAM_MAX - save.team.length + BOX_MAX - save.box.length + save.box.filter((p) => !p.kind && !p.kept).length >= n

  // O Pal passa a ser do jogador. gift: veio do admin, então vai para a coleção e não se perde.
  function keep({ species, level, iv, kind, gift }) {
    save.caught[species] = (save.caught[species] ?? 0) + 1
    save.seen[species] = Math.max(save.seen[species] ?? 0, 1)
    const caught = { id: nextId++, species, level, xp: 0, iv, ...(kind === 'lucky' && { kind }), ...(gift && { kept: true }) }
    caught.hp = maxHpOf(caught)
    if (save.team.length < TEAM_MAX) {
      save.team = bySlot([...save.team, { ...caught, slot: freeSlot(save.team) }])
      say(gift ? 'gifted' : 'captured', species)
    } else if (save.box.length < BOX_MAX) {
      save.box = [...save.box, caught]
      say(gift ? 'gifted' : 'stored', species)
    } else if ((gift || kind === 'lucky') && save.box.some((p) => !p.kind && !p.kept)) {
      // Um Lucky ou um presente não se perde por falta de espaço: sai da caixa o comum de nível mais baixo.
      const out = save.box.filter((p) => !p.kind && !p.kept).reduce((a, b) => (b.level < a.level ? b : a))
      save.box = [...save.box.filter((p) => p !== out), caught]
      say(gift ? 'gifted' : 'stored', species)
    } else say('released', species) // depósito cheio: vale para a Palpédia e o bônus, mas o Pal não fica
  }

  function launch(target) {
    const { sphere } = save // só a ativa: sem ela, não joga outra no lugar
    if (!target || !save.spheres[sphere]) return false
    save.spheres[sphere] -= 1
    track('throw')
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
    track('potion')
    float(hero, `+${hero.hp - before}`, '#7ee89a')
    return true
  }

  function buyBoost(id) {
    if (!Object.hasOwn(BOOSTS, id) || save.coins < BOOSTS[id].cost || !boostFits(save.boosts, id)) return false
    save.coins -= BOOSTS[id].cost
    for (const effect of BOOSTS[id].gives) save.boosts[effect] += BOOST_SECONDS
    return true
  }

  const freeBodies = () => wilds.filter((w) => w.dead && !w.targeted && w.kind !== 'predator' && !(w.boss && !battle?.foe.catch))

  // Um eixo por vez, para deslizar ao encostar na cerca, na bancada, no baú ou no armário.
  function trainerMove(axis, by) {
    const { yard, bench, chest, cabinet } = BASE
    const blocked = (p) => [bench, chest, cabinet].some((at) => Math.abs(p.x - at.x) < STATION_HALF.x && Math.abs(p.y - at.y) < STATION_HALF.y)
    const to = { x: trainer.x, y: trainer.y }
    to[axis] = clamp(to[axis] + by, yard[axis], yard[axis] + (axis === 'x' ? yard.w : yard.h))
    if (blocked(to) && !blocked(trainer)) return // quem salvou parado onde hoje há um móvel consegue sair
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
    if (battle) battleStep(dt)
    if (save.base) return
    if (!battle && spawnIn <= 0 && wilds.filter((w) => !w.dead).length < MAX_WILDS) {
      spawn()
      spawnIn = SPAWN_EVERY
    }
    heroStep(dt)
    if (save.base) return
    if (save.autoPotion && hero.hp <= maxHp() * (save.potionAt / 100)) drink(save.potion)
    trainerStep(dt)
    wilds.forEach((w) => wildStep(w, dt))
    wilds.forEach(notice)
    spread()
    // Contra um chefe a esfera é escolha do jogador: a captura automática fica parada.
    if (save.auto && !battle && throws.length === 0) launch(freeBodies()[0])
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
    renewMissions()
  }
  publish()

  return {
    subscribe(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    getSnapshot: () => snapshot,
    getScene: () => ({ hero, trainer, avatar: save.trainer, look: save.look, wilds, throws, floats, active: pal()?.species, kind: pal()?.kind, hunt: place(), maxHp: save.active ? maxHp() : 1 }),
    persist,
    tick(seconds) {
      if (!save.active) return
      pending = Math.min(MAX_CATCHUP, pending + seconds)
      if (pending < STEP) return
      renewMissions()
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
      if (save.active || !STARTERS.includes(id)) return
      if (TRAINERS.includes(avatar)) save.trainer = avatar
      save.nick = cleanNick(nick)
      save.look = cleanLook(look)
      save.active = nextId++
      save.team = [{ id: save.active, species: id, level: 1, xp: 0, iv: talentsOf({}), slot: 0, hp: maxHpOf({ species: id, level: 1 }) }]
      save.caught = { [id]: 1 }
      save.seen = { [id]: 1 }
      renewMissions()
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
    // which é 'boss' ou 'tower'; n, a posição na lista.
    fight(which, n) {
      const foe = (which === 'tower' ? FLOORS : BOSSES)[n]
      if (!foe || !save.active || battle || hero.hp <= 0 || waitOf(foe) > 0 || foe.floor > save.tower + 1 || (!foe.floor && (save.level < foe.level || save.tokens < 1))) return false
      if (!foe.floor) save.tokens -= 1 // a ficha é da entrada: vale ganhando ou perdendo
      startBattle(foe)
      commit()
      return true
    },
    chanceOf: captureChance,
    // Resgata o prêmio de uma missão completa.
    claim(id) {
      const mission = missions.find((one) => one.id === id)
      if (!mission || !roomFor(mission.items.filter((item) => item.kind === 'egg').length)) return
      const got = pay(mission)
      if (!got) return
      const born = got.filter((item) => item.kind === 'pal')
      if (born.length > 0) inbox = [...inbox, { id: `egg${nextId++}`, items: born, noteKey: 'eggHatched' }]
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
    // Presentes na ordem em que foram dados. Os que já entraram são pulados; se faltar lugar, esperam.
    receive(gifts) {
      if (!save.active) return
      const before = save.giftId
      for (const { id, items, note } of gifts) {
        if (id <= save.giftId) continue
        if (!roomFor(items.filter((item) => item.kind === 'pal').length)) break
        items.forEach(receiveItem)
        save.giftId = id
        inbox = [...inbox, { id, items, note }]
      }
      if (save.giftId !== before) commit()
    },
    clearInbox() {
      inbox = []
      publish()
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
    // Da equipe para a coleção do depósito, só na base. Quem está em campo não sai.
    store(id) {
      if (!save.base) return
      const found = save.team.find((p) => p.id === id)
      if (!found || id === save.active || save.box.length >= BOX_MAX) return
      save.team = save.team.filter((p) => p !== found)
      save.box = [...save.box, { ...found, slot: undefined, kept: true }]
      commit()
    },
    // Do depósito para a equipe, também só na base. Sem slot, vai para uma vaga livre; com slot ocupado, os dois
    // trocam: quem estava lá vai para a coleção.
    recruit(id, slot = freeSlot(save.team)) {
      if (!save.base) return
      const found = save.box.find((p) => p.id === id)
      if (!found || !Number.isInteger(slot) || slot < 0 || slot >= TEAM_MAX) return
      const out = save.team.find((p) => p.slot === slot)
      if (out?.id === save.active) {
        if (found.hp <= 0) return
        field(found.id)
      }
      save.box = save.box.filter((p) => p !== found)
      if (out) save.box = [...save.box, { ...out, slot: undefined, kept: true }]
      save.team = bySlot([...save.team.filter((p) => p !== out), { ...found, slot }])
      commit()
    },
    // No depósito, passa o Pal da caixa para a coleção (kept) ou de volta.
    collect(id, kept) {
      if (!save.box.some((p) => p.id === id)) return
      save.box = save.box.map((p) => (p.id === id ? { ...p, kept: kept ? true : undefined } : p))
      commit()
    },
    // Vai para a área, ou volta da base para ela.
    setHunt(id) {
      if (!save.active || !Object.hasOwn(HUNTS, id) || (id === save.hunt && !save.base && !battle) || save.level < HUNTS[id].minLevel) return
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

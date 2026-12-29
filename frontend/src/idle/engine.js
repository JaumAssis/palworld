// Motor do Palidle: sem React e sem DOM. Quem chama passa o tempo decorrido em tick().
// O progresso vai para o `storage` recebido: no jogo, a conta da pessoa (saveStore.js).

import { ORIGINAL, cleanLook, cleanNick } from './look.js'

export const WORLD = { w: 2400, h: 1680 }
// Onde os Pals circulam; a faixa de fora é a mata que fecha o mapa.
export const FIELD = { x: 100, y: 120, w: WORLD.w - 200, h: WORLD.h - 190 }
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
export const TRAINERS = ['jogador', 'jogadora']
export const UPGRADE_MAX = { attack: 50, speed: 10 }
export const BODY_SECONDS = 30
export const TEAM_MAX = 5 // contando o que está em campo
export const BOX_MAX = 480

export const CAPTURE_EVENTS = ['captured', 'stored', 'released', 'escaped']
export const AUTOMATIONS = ['auto', 'restock', 'autoUpgrade']

const SAVE_KEY = 'palidle.save.v1'
const STEP = 0.05
const MAX_CATCHUP = 90 // aba em segundo plano pode acordar só 1x por minuto
const MAX_WILDS = 9
const LOG_SIZE = 60
const RESTOCK_BELOW = 5
const SPAWN_EVERY = 2.4
const RUN = 1.7 // de longe, o selvagem vem correndo
const RUN_FROM = 320
const SIDE_NEAR = 480
// Quem não é o alvo desacelera em SLOW_FROM e para em QUEUE, para o Pal sempre andar até o próximo.
const SLOW_FROM = 290
const SLOW = 0.3
const QUEUE = 150
const APART = 36
const REACH = 26
const HIT_EVERY = 0.8
const FAINT_SECONDS = 4

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
export const xpToNext = (level) => Math.round(20 * level ** 1.5)
export const upgradeCost = (kind, n) => Math.round((kind === 'attack' ? 50 : 40) * 1.6 ** n)

// Cada Pal é um só, mesmo repetido: { id, species, level, xp }. active é o id do que está em campo,
// sempre um da equipe; caught conta as capturas por espécie, para a Paldeck e o bônus de ataque.
function newSave() {
  return { active: null, hunt: 'meadow', coins: 0, doge: 0, trainer: TRAINERS[0], nick: '', look: ORIGINAL, tour: false, level: 1, xp: 0, sphere: 'pal', spheres: { pal: 10 }, attack: 0, speed: 0, defeated: 0, auto: false, restock: false, autoUpgrade: false, team: [], box: [], caught: {} }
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
    if (p.id !== undefined && p.id === raw.active) save.active = pal.id
    return pal
  })
  save.team = pals(raw.team, TEAM_MAX)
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
  save.sphere = SPHERE_IDS.find((id) => id === raw.sphere) ?? 'pal'
  save.trainer = TRAINERS.find((id) => id === raw.trainer) ?? TRAINERS[0]
  save.nick = cleanNick(raw.nick)
  save.look = cleanLook(raw.look)
  save.attack = int(raw.attack, 0, UPGRADE_MAX.attack, 0)
  save.speed = int(raw.speed, 0, UPGRADE_MAX.speed, 0)
  save.defeated = int(raw.defeated, 0, 1e9, 0)
  for (const key of AUTOMATIONS) save[key] = raw[key] === true
  // tour: já viu a apresentação. Quem jogava antes de ela existir não precisa ver.
  save.tour = raw.tour === true || (raw.tour === undefined && save.active !== null)
  if (save.active && Object.hasOwn(HUNTS, raw.hunt) && save.level >= HUNTS[raw.hunt].minLevel) {
    save.hunt = raw.hunt
  }
  return save
}

export function createEngine({ storage, random = Math.random }) {
  const save = loadSave(storage)
  const hero = { x: WORLD.w / 2, y: WORLD.h / 2, dir: 'front', moving: false, hp: 1, cooldown: 0, lunge: 0, fainted: 0 }
  const trainer = { x: hero.x - 40, y: hero.y, dir: 'right', moving: false }
  let wilds = []
  let throws = []
  let floats = []
  let nextId = save.team.length + save.box.length + 1 // Pals, selvagens e avisos
  let spawnIn = 0
  let side = null // lado da borda de onde vem a maioria, de 0 a 1
  let target = null // selvagem que o Pal em campo está indo enfrentar
  let pending = 0
  let saveIn = 5
  let log = [] // mais recente no fim; só em memória
  let notices = { captures: 0, combat: 0 } // avisos desde que abriu; derrotas ficam de fora porque são constantes
  let snapshot = null
  const listeners = new Set()

  const pal = () => save.team.find((p) => p.id === save.active)
  const maxHp = () => Math.round((40 + 10 * pal().level) * SPECIES[pal().species].hp)
  const heroSpeed = () => SPECIES[pal().species].speed * (1 + 0.08 * save.speed)
  // Cada captura repetida da mesma espécie vale +2% de ataque (até +100%).
  const attackPower = () => {
    const { species, level } = pal()
    return (6 + 2 * level) * SPECIES[species].atk * (1 + 0.1 * save.attack) * (1 + Math.min(1, 0.02 * (save.caught[species] - 1)))
  }

  function publish() {
    snapshot = {
      ...save,
      // box vai sem cópia: a lista é trocada a cada mudança, e a tela do depósito só redesenha nessa hora.
      team: save.team.map((p) => ({ ...p })),
      caught: { ...save.caught },
      spheres: { ...save.spheres },
      sphereCount: SPHERE_IDS.reduce((sum, id) => sum + (save.spheres[id] ?? 0), 0),
      hp: save.active ? Math.ceil(hero.hp) : 0,
      maxHp: save.active ? maxHp() : 0,
      power: save.active ? Math.round(attackPower()) : 0,
      fainted: hero.fainted > 0,
      bodies: freeBodies().map(({ id, species, dead }) => ({ id, species, left: dead })),
      log,
      notices,
    }
    listeners.forEach((fn) => fn())
  }

  function persist() {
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

  function resetScene() {
    wilds = []
    throws = []
    floats = []
    spawnIn = 0
    target = null
    side = null
    Object.assign(hero, { x: WORLD.w / 2, y: WORLD.h / 2, hp: maxHp(), cooldown: 0, lunge: 0, fainted: 0, moving: false })
    Object.assign(trainer, { x: hero.x - 40, y: hero.y, dir: 'right', moving: false })
    // Ao entrar na área já há alguns a caminho, para não começar com o mapa vazio.
    for (let i = 0; i < 4; i++) spawn(0.35 + i * 0.1)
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
    while (side === null || dist(hero, edgeAt(side)) < SIDE_NEAR) side = random()
    return edgeAt(random() < 0.75 ? side + (random() - 0.5) * 0.16 : random())
  }

  // ahead: quanto do caminho até o Pal já foi andado (0 = na borda).
  function spawn(ahead = 0) {
    const hunt = HUNTS[save.hunt]
    const species = hunt.species[Math.floor(random() * hunt.species.length)]
    const [lo, hi] = hunt.levels
    // A última área acompanha o nível do jogador, para não ficar sem desafio.
    const top = save.hunt === 'hills' ? Math.max(hi, pal().level) : hi
    const level = lo + Math.floor(random() * (top - lo + 1))
    const hp = Math.round((18 + 8 * level) * SPECIES[species].hp)
    const edge = edgePoint()
    const at = { x: edge.x + (hero.x - edge.x) * ahead, y: edge.y + (hero.y - edge.y) * ahead }
    wilds.push({ id: nextId++, species, level, hp, maxHp: hp, ...at, dir: 'front', moving: false, cooldown: HIT_EVERY, lunge: 0, dead: 0, targeted: false })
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
    // O Pal e o jogador ganham a mesma experiência, cada um no seu nível.
    const xp = 6 + 4 * wild.level
    gainXp(pal(), xp, (level) => {
      hero.hp = maxHp()
      say('levelUp', pal().species, level)
    })
    gainXp(save, xp, (level) => say('levelUp', save.trainer, level))
  }

  function heroStep(dt) {
    hero.cooldown -= dt
    hero.lunge = Math.max(0, hero.lunge - dt)
    if (hero.fainted > 0) {
      hero.fainted -= dt
      hero.down += dt
      hero.moving = false
      if (hero.fainted <= 0) {
        hero.fainted = 0
        hero.hp = maxHp()
      }
      return
    }
    const alive = wilds.filter((w) => !w.dead)
    if (alive.length === 0) {
      hero.moving = false
      hero.hp = Math.min(maxHp(), hero.hp + maxHp() * 0.04 * dt)
      return
    }
    // Vai até o mais próximo e só muda de ideia se outro estiver bem mais perto.
    const nearest = alive.reduce((a, b) => (dist(hero, b) < dist(hero, a) ? b : a))
    if (!alive.includes(target) || dist(hero, nearest) < dist(hero, target) * 0.6) target = nearest
    // Para ao lado do alvo, e não em cima, para os dois sprites aparecerem.
    if (dist(hero, target) > REACH) {
      walk(hero, target, heroSpeed(), dt)
      hero.hp = Math.min(maxHp(), hero.hp + maxHp() * 0.04 * dt)
      return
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
    w.targeted = false
    if (random() < (1 - SPECIES[w.species].catchRate) / SPHERES[t.sphere].strength) {
      say('escaped', w.species)
      return
    }
    w.gone = true
    save.caught[w.species] = (save.caught[w.species] ?? 0) + 1
    const caught = { id: nextId++, species: w.species, level: w.level, xp: 0 }
    if (save.team.length < TEAM_MAX) {
      save.team.push(caught)
      say('captured', w.species)
    } else if (save.box.length < BOX_MAX) {
      save.box = [...save.box, caught]
      say('stored', w.species)
    } else say('released', w.species) // depósito cheio: vale para a Paldeck e o bônus, mas o Pal não fica
  }

  function launch(target) {
    const owned = (id) => save.spheres[id] > 0
    const sphere = owned(save.sphere) ? save.sphere : SPHERE_IDS.find(owned)
    if (!target || !sphere) return false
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

  function buyUpgrade(kind) {
    if (!Object.hasOwn(UPGRADE_MAX, kind)) return false
    const cost = upgradeCost(kind, save[kind])
    if (save[kind] >= UPGRADE_MAX[kind] || save.coins < cost) return false
    save.coins -= cost
    save[kind] += 1
    return true
  }

  // A melhoria mais barata que ainda não chegou ao máximo.
  const nextUpgrade = () => Object.keys(UPGRADE_MAX)
    .filter((kind) => save[kind] < UPGRADE_MAX[kind])
    .sort((a, b) => upgradeCost(a, save[a]) - upgradeCost(b, save[b]))[0]

  const freeBodies = () => wilds.filter((w) => w.dead && !w.targeted)

  function step(dt) {
    spawnIn -= dt
    if (spawnIn <= 0 && wilds.filter((w) => !w.dead).length < MAX_WILDS) {
      spawn()
      spawnIn = SPAWN_EVERY
    }
    heroStep(dt)
    trainerStep(dt)
    wilds.forEach((w) => wildStep(w, dt))
    spread()
    if (save.auto && throws.length === 0) launch(freeBodies()[0])
    if (save.restock && !(save.spheres[save.sphere] >= RESTOCK_BELOW)) buySpheres(save.sphere)
    if (save.autoUpgrade) {
      // Com a reposição ligada, guarda o dinheiro das próximas esferas.
      const reserve = save.restock ? SPHERES[save.sphere].cost * SPHERE_PACK : 0
      const next = nextUpgrade()
      if (next && save.coins - reserve >= upgradeCost(next, save[next])) buyUpgrade(next)
    }
    throws.forEach((t) => {
      t.t += dt / 0.5
      if (t.t >= 1) resolveThrow(t)
    })
    throws = throws.filter((t) => t.t < 1)
    wilds = wilds.filter((w) => !w.gone)
    floats.forEach((f) => { f.life -= dt; f.y -= 18 * dt })
    floats = floats.filter((f) => f.life > 0)
  }

  if (save.active) resetScene()
  publish()

  return {
    subscribe(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    getSnapshot: () => snapshot,
    getScene: () => ({ hero, trainer, avatar: save.trainer, look: save.look, wilds, throws, floats, active: pal()?.species, hunt: save.hunt, maxHp: save.active ? maxHp() : 1 }),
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
      save.team = [{ id: save.active, species: id, level: 1, xp: 0 }]
      save.caught = { [id]: 1 }
      resetScene()
      commit()
    },
    finishTour() {
      save.tour = true
      commit()
    },
    setActive(id) {
      if (id === save.active || !save.team.some((p) => p.id === id)) return
      save.active = id
      resetScene()
      commit()
    },
    // Da equipe para o depósito. Quem está em campo não sai.
    store(id) {
      const found = save.team.find((p) => p.id === id)
      if (!found || id === save.active || save.box.length >= BOX_MAX) return
      save.team = save.team.filter((p) => p !== found)
      save.box = [...save.box, found]
      commit()
    },
    // Do depósito para a equipe, se houver vaga.
    recruit(id) {
      const found = save.box.find((p) => p.id === id)
      if (!found || save.team.length >= TEAM_MAX) return
      save.box = save.box.filter((p) => p !== found)
      save.team = [...save.team, found]
      commit()
    },
    setHunt(id) {
      if (!save.active || !Object.hasOwn(HUNTS, id) || id === save.hunt || save.level < HUNTS[id].minLevel) return
      save.hunt = id
      resetScene()
      commit()
    },
    // Sem ponto: mira no corpo mais perto de sumir. Com ponto: no corpo clicado.
    throwSphere(point) {
      const bodies = freeBodies()
      const target = point
        ? bodies.filter((w) => Math.hypot(w.x - point.x, w.y - 20 - point.y) < 30)
          .sort((a, b) => dist(a, point) - dist(b, point))[0]
        : bodies.sort((a, b) => a.dead - b.dead)[0]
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
    buyUpgrade(kind) {
      if (buyUpgrade(kind)) commit()
    },
    toggle(key) {
      if (!AUTOMATIONS.includes(key)) return
      save[key] = !save[key]
      commit()
    },
  }
}

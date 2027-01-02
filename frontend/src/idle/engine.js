// Motor do Palidle: sem React e sem DOM. Quem chama passa o tempo decorrido em tick().
// O progresso vai para o `storage` recebido: no jogo, a conta da pessoa (saveStore.js).

import {
  ALL_IDS, BOSSES, CATCH_MAX, FIRST_CLEAR, FLOORS, HUNTS, HUNT_IDS, huntOf, LEVEL_MAX, LUCKY, NEWCOMER, loadPlus, PREDATOR, SPECIES, SPECIES_IDS, STARTERS, STARTER_COINS, STARTER_LEVEL, STARTER_SPHERES, arenaOf, catchRate, coinsOf, isHuman,
  BOSS_MOVE, MOVE_DIVISOR, SHARED_XP, MOVE_SLOTS, defenseOf, gameClock, hasOldTalents, hitEvery, learnedMoves, maxHpOf, moveWait, movesOf, palStats, rareShare, rarityBonus, rollTalents, talentsOf, typeMult, toggleMove, underLevel, wildAttack, wildHp, xpOf, xpToNext,
} from './balance.js'
import { climateOf } from './climate.js'
import { skyBoost, skyLeft, skyOf } from './sky.js'
import { canCraft, recipeOf, timesFor } from './craftRules.js'
import { BOX_TOP, SPACE, SPACES, canExpand, spaceCost, spaceLevel, spaceOf, spaceTop } from './storageRules.js'
import { MADE } from './gear/recipes.js'
import { MOVES } from './moves.js'
import { ORIGINAL, cleanLook, cleanNick } from './look.js'
import { LOOT_BOOST, LUCKY_BOOST, ORB_GOODS, ORB_SPHERE, SURE, VIP_AUTOMATIONS, VIP_MAX, VIP_XP, isVip, loadOrders, supplyWeek, vipAfter } from './orbRules.js'
import { PAL_SKINS, isPalSkin, loadPalWorn, lookOf, withSkins } from './palSkins.js'
import { SKIN_PRICES, closetOf, isSkin, loadSkins, mayWear } from './skins.js'
import { againCost, CHEST_KILLS, GOALS, chestOf, costOf, dungeonOn, foeOn, isBossFloor, loadDungeon, needOn, newDungeon } from './dungeonRules.js'
import { GUEST_CATCH, LEADERS, LEADER_FOES, ORDER, loadGuests, loadLeaders, lockOf } from './leaderRules.js'
import { createGuests, stepGuests } from './guests.js'
import { earnedTitles, isSpecial } from './titleRules.js'
import { ARENA_TEAM, AUTO_CELLS, CELLS, boardOf } from './arenaRules.js'
import { byPower } from './duelRules.js'
import { isOn, placeOfFoe, sumOf, withServer } from './serverBonus.js'
import { FORT, FORT_MAX, POSTS, RAID_LEVEL, canUpgrade, fortCost, fortLevel, needsGuard, thiefEnd, thiefLoss } from './raidRules.js'
import { foeOf, partyForce } from './partyRules.js'
import { DEFENDERS_MAX, nightOf, pairAt, raidedAt } from './peopleRules.js'
import { GROW_SECONDS, beatenOn, bountyBonus, bountyLeft, loadWanted, newWanted, periodOf, isHelp, prizesFor, wonWanted } from './wantedRules.js'
import { CAMPS_AT_ONCE, CAMP_MS, SQUAD, awayPals, campChance, campOf, campPrize, loadCamps } from './campRules.js'
import { autoSells, keepsPal, loadKeep, newKeep } from './keepRules.js'
import { FOE_HIT, HUNT_CHECK, MOVE_GAP, RATE_FROM, RATE_WINDOW, RETURN_SECONDS, SPAWN_EVERY, TALLIES, forecast, loadAreas, nextHunt, rankHunts, wildLevels } from './huntRules.js'
import { COUNT_MAX, MATERIAL_MAX, SLOTS, bossGear, canWear, chestGear, dressOf, extraOf, lifeOf, pieceOf, priceOf, spareOf, totalOf, wildGear, wildMaterials } from './gearRules.js'
import { MATERIALS } from './gear/gear.js'
import { EGG_KEYS, EGG_MAX, NEST_COSTS, drawEgg, hatch, hatchTime, loadEggs, loadNests, wildEgg } from './eggRules.js'
import { coinBonus } from './guildRules.js'
import { BANK_XP, perksAt } from './guildWarRules.js'
import { bornOf, valueOf } from './marketRules.js'
import { HEADS_MAX, HEADS_MIN, canOffer, frightLoss, loadRitual, newRitual, ritualBonus, ritualLeft, spinWheel, struck } from './sacrificeRules.js'
import { BLESS_MS, blessBonus, costNow, drawBless, loadBless, newBless } from './blessRules.js'
import { EFFIGY_IDS, MIMOG_AT, loadEffigies, loadStatue, offerOf, statueBonuses, wildEffigies } from './statueRules.js'
import { GIFT_DAYS, MISSION_IDS, claimDayOf, dayOf, giftReady, missionsOn, newGift, nextGift, rewardOf, timeLeft, weekOf } from './missionRules.js'

export const WORLD = { w: 2400, h: 1680 }
// Onde os Pals circulam; a faixa de fora é a mata que fecha o mapa.
export const FIELD = { x: 100, y: 120, w: WORLD.w - 200, h: WORLD.h - 190 }
// A base: mapa próprio, sem selvagens, onde é o jogador quem anda. Iguais em scripts/palidle_base.py.
export const BASE = { w: 1200, h: 800, yard: { x: 250, y: 190, w: 640, h: 440 }, bench: { x: 640, y: 330 }, chest: { x: 490, y: 315 }, cabinet: { x: 790, y: 315 }, crafter: { x: 578, y: 505, half: { x: 56, y: 26 } }, incubator: { x: 338, y: 258, half: { x: 60, y: 28 } }, start: { x: 560, y: 405 } }
// strength multiplica a chance de captura da espécie.
export const SPHERES = {
  pal: { cost: 15, strength: 1 },
  mega: { cost: 40, strength: 1.3 },
  giga: { cost: 90, strength: 1.7 },
  hyper: { cost: 180, strength: 2.3 },
  ultra: { cost: 350, strength: 3.2 },
  legendary: { cost: 700, strength: 4.5 },
  ultimate: { cost: 1300, strength: 6.5 },
  exotic: { strength: 10 }, // sem preço em moedas: só com Orbes (orbRules.js) ou como prêmio
}
export const SPHERE_IDS = Object.keys(SPHERES)
export const COIN_SPHERES = SPHERE_IDS.filter((id) => SPHERES[id].cost)
export const SPHERE_PACK = 5
export const RESTOCK_MAX = 999 // maior quantidade de uma reposição
export const TRAINERS = ['jogador', 'jogadora']
// heal é a parte da vida máxima que volta para o Pal em campo. Não levanta quem desmaiou.
export const POTIONS = {
  small: { cost: 70, heal: 0.25 },
  medium: { cost: 100, heal: 0.5 },
  large: { cost: 250, heal: 0.75 },
  full: { cost: 500, heal: 1 },
}
export const POTION_AT = { min: 10, max: 90, step: 10 } // % de vida em que a automação usa a poção
export const POTION_IDS = Object.keys(POTIONS)
// A Poção dos pecados não cura: tira um debuff de tempo, sorteado. Por isso fica fora de POTIONS, que a automação de cura usa.
export const SIN_POTION = 'sin'
export const POTION_COSTS = { ...Object.fromEntries(Object.entries(POTIONS).map(([id, { cost }]) => [id, cost])), [SIN_POTION]: 50000 }
// Os boosts são vendidos por Orbes (orbRules.js) ou vêm de prêmio. O tempo só corre durante a caçada.
export const XP_BOOST = 0.5 // +50% de XP
export const CAPTURE_BOOST = 2 // multiplica a chance de captura
export const BOOST_EFFECTS = ['playerXp', 'palXp', 'loot', 'capture', 'lucky', 'champion']
// O boost de quem vence a semana da Arena (colosseumRules.js), que não se compra: XP soma com o boost da loja; captura vale o maior dos dois.
export const CHAMPION = { xp: 0.6, coins: 20, capture: 2 }
export const BODY_SECONDS = 30
export const TEAM_MAX = 5 // contando o que está em campo
export const BOX_MAX = SPACE.box[0] // antes de qualquer melhoria
export const TOKEN_MAX = 999

export const CAPTURE_EVENTS = ['captured', 'stored', 'autoKept', 'autoSold', 'released', 'escaped', 'gifted', 'hatched', 'bought', 'guestJoined', 'guestFled']
export const AUTOMATIONS = ['auto', 'restock', 'autoPotion', 'restockPotion', 'autoTravel', 'autoReturn', 'autoKeep', 'autoSell']

const SAVE_KEY = 'palidle.save.v1'
const STEP = 0.05
const MAX_CATCHUP = 90 // aba em segundo plano pode acordar só 1x por minuto
const MAX_WILDS = 9
const LOG_SIZE = 60
const DUNGEON_SPAWN = 0.7 // nas Masmorras eles vêm em bando
const RARITY_COLORS = ['#ffffff', '#8cf08a', '#7cc4ff', '#d49cff', '#ffc04a']
const PARTY_WAIT = 2.5 // segundos que o grupo espera, com o tempo esgotado, pelo dano dos outros que ainda está chegando
const PARTY_LAST = 5 // e, com todos fora, por uma vitória que ainda está chegando
const SPIN_SECONDS = 1.3 // a esfera gira no chão antes de o resultado sair
const BURST_SECONDS = 0.9 // as estrelinhas da captura, ou a esfera quebrando
const SHORT_BODY = 4 // segundos no chão de quem não se captura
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
const BLAST_SECONDS = 0.4 // quanto dura o desenho de um golpe
const PET_GAP = 46 // distância do companheiro para quem vai na frente dele
const FAINT_SECONDS = 1.6 // caído antes de o próximo da equipe entrar
export const BASE_LOCK = 3 // segundos, desde o começo da luta, sem poder ir para a base; se ela durar mais, até o fim dela
const TRAINER_SPEED = 130 // andando na base
const STATION_HALF = { x: 48, y: 20 } // metade do espaço que a bancada, o baú e o armário ocupam no chão
const FURNITURE = [BASE.bench, BASE.chest, BASE.cabinet, BASE.crafter, BASE.incubator].map(({ x, y, half = STATION_HALF }) => ({ x, y, half }))
export const SWAP_SECONDS = 0.8 // um Pal volta para o jogador e o outro entra

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const bySlot = (team) => [...team].sort((a, b) => a.slot - b.slot)
const freeSlot = (team) => Array.from({ length: TEAM_MAX }, (_, n) => n).find((n) => !team.some((p) => p.slot === n))

// Cada Pal é um só, mesmo repetido: { id, species, level, xp, hp }. A vida só volta com poção ou na
// base; com 0 ele está desmaiado. Os da equipe têm também slot, a vaga
// em que estão (0 a 4); a lista fica sempre nessa ordem e pode haver vaga livre no meio. active é o id do que está em campo,
// sempre um da equipe; caught conta as capturas por espécie, para a Palpédia e o bônus de ataque;
// humanos (peopleRules.js) ficam na mesma lista, mas nunca em campo;
// lucky, quantos Lucky; predators, quantos Predadores a pessoa venceu, também por espécie.
// seen, quantos de cada espécie o jogador já viu de perto.
// tower é quantos andares já venceu; bossAt, quando cada chefe volta a aceitar luta (em ms).
// giftId é o último presente do admin que já entrou no progresso: ao vê-lo, o servidor tira da fila.
// tokens são as fichas de entrada do Boss. missions guarda o dia e a semana em andamento, quanto já foi feito de cada
// missão (count) e as que já deram o prêmio (done).
// iv são os talentos do Pal, born, o nível em que foi capturado (é o que vale na venda, marketRules.js), e kind é 'lucky' ou não existe (balance.js).
// gear é a mochila de equipamento, { peça_raridade: quantas }; worn, o que está vestido em cada vaga; mats, os materiais;
// eggs são os ovos guardados e nests, as vagas abertas da incubadora (eggRules.js);
// effigies são as efígies ainda não entregues e statue, o nível de cada uma (statueRules.js); bless, a bênção (blessRules.js);
// ritual, até quando valem os efeitos do Sacrifício (sacrificeRules.js);
// leaders, quantas dificuldades de cada líder já venceu (leaderRules.js); guests, os líderes capturados;
// arena e guard, em que casa do PvP e em que posto da base está cada Pal, pelo id (arenaRules.js e raidRules.js); fort, os níveis das
// melhorias da base; space, o do depósito (storageRules.js); thief, até quando vale o debuff Ladrão, e thiefTimes, quantas vezes ele somou;
// skins, as que a pessoa ganhou (skins.js), e a em uso é look.costume; palWorn, a skin em uso de cada espécie de Pal (palSkins.js); pet, o id do Pal do depósito que é o companheiro, só para ver; title, o título em uso (titleRules.js); keep, as regras da Auto Coleção (keepRules.js); sold, quantos a Auto Venda já vendeu e por quanto;
// wanted, o que já se venceu dos Procurados e até quando vale a recompensa (wantedRules.js); camps, os Acampamentos (campRules.js);
// areas, quantos já foram derrotados, capturados e vistos em cada área (huntRules.js);
// orders, quantas vezes cada item da loja de Orbes foi comprado, supply, a última semana do pacote semanal, e vip, até quando ele vale (orbRules.js);
// sure, a garantia do boost de Lucky: há quantos segundos dele nenhum aparece (time) e quantas vezes ela já pagou (n).
// No depósito (box), kept separa a coleção da caixa. A equipe sempre conta como coleção.
const SEEN_RANGE = 360 // distância em que o selvagem já aparece na tela, mesmo em celular
function newSave() {
  return { active: null, hunt: HUNT_IDS[0], coins: STARTER_COINS, doge: 0, orbs: 0, orders: {}, supply: 0, vip: 0, trainer: TRAINERS[0], nick: '', look: ORIGINAL, tour: false, level: 1, xp: 0, sphere: 'pal', spheres: { pal: STARTER_SPHERES }, potions: {}, boosts: Object.fromEntries(BOOST_EFFECTS.map((id) => [id, 0])), sure: { time: 0, n: 0 }, defeated: 0, autoKeep: false, autoSell: false, autoTravel: false, autoReturn: false, areas: {}, keep: newKeep(), sold: { n: 0, coins: 0 }, auto: false, restock: false, restockAmount: 5, base: false, at: null, restockPotion: false, potionAmount: 5, autoPotion: false, potion: 'small', potionAt: 50, team: [], box: [], caught: {}, seen: {}, lucky: {}, predators: {}, tower: 0, bossAt: {}, giftId: 0, tokens: 0, eggs: {}, nests: [null], effigies: {}, statue: {}, bless: newBless(), ritual: newRitual(), missions: { day: 0, week: 0, count: {}, done: {} }, gift: newGift(), dungeon: newDungeon(), leaders: {}, guests: {}, arena: {}, guard: {}, fort: {}, raidTold: false, space: {}, thief: 0, thiefTimes: 0, gear: {}, newGear: [], worn: {}, mats: {}, skins: [], palWorn: {}, pet: null, title: '', wanted: newWanted(), camps: {} }
}

// Antes havia um registro por espécie, com a conta de capturas. Vira um Pal com aquele nível e os
// repetidos no nível 1, com quem estava em campo na frente.
function fromSpecies(raw) {
  const owned = SPECIES_IDS.filter((id) => raw.pals[id]).sort((a, b) => (b === raw.active) - (a === raw.active))
  const count = (id) => (Number.isFinite(raw.pals[id].caught) ? clamp(Math.floor(raw.pals[id].caught), 1, 1e6) : 1)
  const mains = owned.map((species) => ({ ...raw.pals[species], species, id: species }))
  const copies = owned.flatMap((species) => Array.from({ length: Math.min(BOX_TOP, count(species) - 1) }, () => ({ species, level: 1 })))
  const all = [...mains, ...copies]
  return { ...raw, team: all.slice(0, TEAM_MAX), box: all.slice(TEAM_MAX), caught: Object.fromEntries(owned.map((id) => [id, count(id)])) }
}

const NEW_GEAR_MAX = 200 // peças com o aviso de "Novo", contando as mais recentes

// Tudo que vem do progresso salvo é validado. Campo novo precisa entrar também em backend/idle/routes.js.
function loadSave(storage, now, random) {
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
  save.dungeon = loadDungeon(raw.dungeon, now)
  // O equipamento vem antes dos Pals: a vida máxima deles depende dele. Vestido sem ter a peça, ou o nível, não vale.
  for (const [key, count] of Object.entries(raw.gear ?? {})) if (pieceOf(key) && int(count, 0, COUNT_MAX, 0) > 0) save.gear[key] = int(count, 0, COUNT_MAX, 0)
  if (Array.isArray(raw.newGear)) save.newGear = [...new Set(raw.newGear)].filter((key) => typeof key === 'string' && Object.hasOwn(save.gear, key)).slice(-NEW_GEAR_MAX)
  for (const slot of SLOTS) if (canWear({ ...save, level: int(raw.level, 1, LEVEL_MAX, 1) }, slot, raw.worn?.[slot])) save.worn[slot] = raw.worn[slot]
  for (const id of Object.keys(MATERIALS)) if (int(raw.mats?.[id], 0, MATERIAL_MAX, 0) > 0) save.mats[id] = int(raw.mats[id], 0, MATERIAL_MAX, 0)
  save.leaders = loadLeaders(raw.leaders)
  save.guests = loadGuests(raw.guests, save.leaders)
  save.title = earnedTitles(save.dungeon.record, save.leaders).find(({ id }) => id === raw.title)?.id ?? (isSpecial(raw.title) ? raw.title : '')
  save.statue = loadStatue(raw.statue)
  save.effigies = loadEffigies(raw.effigies)
  save.bless = loadBless(raw.bless, now)
  save.ritual = loadRitual(raw.ritual, now)
  save.wanted = loadWanted(raw.wanted, now)
  const total = bonusOf(save, now)
  // Os ids são refeitos a cada abertura, em sequência.
  let nextPal = 1
  const pals = (list, max) => (Array.isArray(list) ? list : []).filter((p) => ALL_IDS.includes(p?.species)).slice(0, max).map((p) => {
    const level = int(p.level, 1, LEVEL_MAX, 1)
    const pal = { id: nextPal++, species: p.species, level, xp: int(p.xp, 0, xpToNext(level) - 1, 0), iv: hasOldTalents(p) ? rollTalents(random, p.kind === 'lucky' ? LUCKY.talent : 0) : talentsOf({}).map((old, n) => int(p.iv[n], 0, 100, old)) }
    pal.born = int(p.born, 1, level, bornOf({ species: p.species, level }))
    if (loadPlus(p.plus)) pal.plus = loadPlus(p.plus)
    if (p.kind === 'lucky') pal.kind = 'lucky'
    if (p.kept === true) pal.kept = true
    const moves = learnedMoves(pal).filter((id) => Array.isArray(p.moves) && p.moves.includes(id)).slice(0, MOVE_SLOTS)
    if (moves.length > 0) pal.moves = moves
    pal.hp = int(p.hp, 0, lifeOf(pal, total), lifeOf(pal, total))
    if (p.id !== undefined && p.id === raw.active && !isHuman(p.species)) save.active = pal.id
    if (p.id !== undefined && !newIds.has(p.id)) newIds.set(p.id, pal.id)
    return pal
  })
  const newIds = new Map() // os ids são refeitos: as formações acompanham
  const slots = (Array.isArray(raw.team) ? raw.team : []).filter((p) => ALL_IDS.includes(p?.species)).map((p) => p.slot)
  const team = []
  pals(raw.team, TEAM_MAX).forEach((p, n) => {
    const taken = !Number.isInteger(slots[n]) || slots[n] < 0 || slots[n] >= TEAM_MAX || team.some((other) => other.slot === slots[n])
    team.push({ ...p, slot: taken ? freeSlot(team) : slots[n] })
  })
  save.team = bySlot(team)
  save.active ??= save.team.find((p) => !isHuman(p.species))?.id ?? null
  save.box = pals(raw.box, BOX_TOP) // mais do que cabe não se perde: só não entra outro
  for (const [key, places] of [['arena', CELLS], ['guard', POSTS]]) for (const place of places) if (newIds.has(raw[key]?.[place])) save[key][place] = newIds.get(raw[key][place])
  save.pet = newIds.get(raw.pet) ?? null
  save.camps = loadCamps(raw.camps, now, (id) => newIds.get(id))
  for (const id of FORT) save.fort[id] = int(raw.fort?.[id], 0, FORT_MAX, 0)
  for (const id of SPACES) save.space[id] = int(raw.space?.[id], 0, spaceTop(id), 0)
  save.thief = int(raw.thief, 0, thiefEnd(now), 0)
  save.thiefTimes = int(raw.thiefTimes, 0, 100, 0)
  for (const id of ALL_IDS) {
    const owned = [...save.team, ...save.box].filter((p) => p.species === id).length
    const caught = int(raw.caught?.[id], owned, 1e6, owned)
    if (caught > 0) save.caught[id] = caught
    const seen = int(raw.seen?.[id], caught, 1e6, caught) // quem foi capturado também foi visto
    if (seen > 0) save.seen[id] = seen
    const luckies = [...save.team, ...save.box].filter((p) => p.species === id && p.kind === 'lucky').length
    const lucky = int(raw.lucky?.[id], luckies, 1e6, luckies)
    if (lucky > 0) save.lucky[id] = lucky
    const beaten = int(raw.predators?.[id], 0, 1e6, 0)
    if (beaten > 0) save.predators[id] = beaten
  }
  // Progresso de antes de o jogador ter nível: começa no do Pal mais forte, para manter as áreas.
  save.level = int(raw.level, 1, LEVEL_MAX, Math.max(1, ...save.team.map((p) => p.level)))
  save.xp = int(raw.xp, 0, xpToNext(save.level) - 1, 0)
  save.coins = int(raw.coins, 0, 1e12, 0)
  save.doge = int(raw.doge, 0, 1e12, 0)
  save.orbs = int(raw.orbs, 0, 1e9, 0) // Orbes de Dragão Valiosos; só chegam por presente do servidor, e quem confere o gasto é guard.js
  // Antes havia um tipo só de esfera, guardado como número.
  const bag = typeof raw.spheres === 'number' ? { pal: raw.spheres } : raw.spheres
  for (const id of SPHERE_IDS) save.spheres[id] = int(bag?.[id], 0, 1e6, 0)
  for (const id of Object.keys(POTION_COSTS)) save.potions[id] = int(raw.potions?.[id], 0, 1e6, 0)
  save.sphere = SPHERE_IDS.find((id) => id === raw.sphere) ?? 'pal'
  save.trainer = TRAINERS.find((id) => id === raw.trainer) ?? TRAINERS[0]
  save.nick = cleanNick(raw.nick)
  save.skins = loadSkins(raw.skins)
  save.palWorn = loadPalWorn(raw.palWorn, save.skins)
  save.orders = loadOrders(raw.orders)
  save.supply = int(raw.supply, 0, 1e6, 0)
  save.vip = int(raw.vip, 0, now + VIP_MAX, 0)
  save.sure = { time: int(raw.sure?.time, 0, SURE.seconds, 0), n: int(raw.sure?.n, 0, 1e6, 0) }
  save.look = cleanLook(raw.look)
  if (!mayWear(save, now, save.look.costume)) delete save.look.costume
  for (const id of BOOST_EFFECTS) save.boosts[id] = int(raw.boosts?.[id], 0, 1e12, 0) // sem limite: comprar mais só soma tempo
  save.defeated = int(raw.defeated, 0, 1e9, 0)
  for (const key of AUTOMATIONS) save[key] = raw[key] === true
  save.keep = loadKeep(raw.keep)
  save.areas = loadAreas(raw.areas)
  save.sold = { n: int(raw.sold?.n, 0, 1e9, 0), coins: int(raw.sold?.coins, 0, 1e15, 0) }
  save.giftId = int(raw.giftId, 0, 1e12, 0)
  save.tower = int(raw.tower, 0, FLOORS.length, 0)
  save.tokens = int(raw.tokens, 0, TOKEN_MAX, 0)
  save.eggs = loadEggs(raw.eggs)
  save.nests = loadNests(raw.nests, now)
  save.gift = { day: int(raw.gift?.day, 0, 1e6, 0), step: int(raw.gift?.step, 0, GIFT_DAYS.length, 0) }
  save.missions.day = int(raw.missions?.day, 0, 1e6, 0)
  save.missions.week = int(raw.missions?.week, 0, 1e6, 0)
  for (const id of MISSION_IDS) {
    save.missions.count[id] = int(raw.missions?.count?.[id], 0, 1e6, 0)
    save.missions.done[id] = int(raw.missions?.done?.[id], 0, 1, 0)
  }
  for (const { key, wait } of [...BOSSES, ...FLOORS, ...LEADER_FOES.flat()]) {
    // Nunca além de uma espera inteira: se o relógio do aparelho estava adiantado, o chefe não fica preso.
    const at = int(raw.bossAt?.[key], 0, now + wait, 0)
    if (at > now) save.bossAt[key] = at
  }
  save.potion = POTION_IDS.find((id) => id === raw.potion) ?? save.potion
  save.potionAt = int(Math.round(raw.potionAt / POTION_AT.step) * POTION_AT.step, POTION_AT.min, POTION_AT.max, save.potionAt)
  save.restockAmount = int(raw.restockAmount, 1, RESTOCK_MAX, save.restockAmount)
  save.potionAmount = int(raw.potionAmount, 1, RESTOCK_MAX, save.potionAmount)
  save.base = raw.base === true && save.active !== null
  if (save.base || save.active === null) save.dungeon.run = null
  const land = raw.base === true ? BASE.yard : FIELD
  if (Number.isFinite(raw.at?.x) && Number.isFinite(raw.at?.y)) {
    save.at = { x: int(raw.at.x, land.x, land.x + land.w), y: int(raw.at.y, land.y, land.y + land.h) }
  }
  // tour: já viu a apresentação. Quem jogava antes de ela existir não precisa ver.
  save.tour = raw.tour === true || (raw.tour === undefined && save.active !== null)
  // Se a área agora pede mais nível do que a pessoa tem, vai para a melhor que já abriu.
  const hunt = huntOf(raw.hunt)
  if (save.active && hunt) {
    save.hunt = save.level >= HUNTS[hunt].minLevel ? hunt : HUNT_IDS.findLast((id) => HUNTS[id].minLevel <= save.level)
  }
  // Quem já defendia a base antes de o aviso existir não precisa dele.
  save.raidTold = raw.raidTold === true || (raw.raidTold === undefined && save.level >= RAID_LEVEL && !needsGuard(save))
  return save
}

// Tudo o que soma nos Pals: as peças vestidas, a estátua de Anubis, a bênção, o Açougueiro e a recompensa dos Procurados que estiverem valendo.
const bonusOf = (save, now, ritual = save.ritual) => totalOf(save.worn, [...statueBonuses(save.statue), blessBonus(save.bless, now), ritualBonus(ritual, now), bountyBonus(save.wanted, now)])

const PLACES = { arena: CELLS, guard: POSTS }
const AUTO = { arena: AUTO_CELLS, guard: ['wall1', 'tower1', 'wall2', 'tower2', 'patrol'] }

// endless: a demonstração da página inicial nunca vai para a base; com todos desmaiados, segue dali.
export function createEngine({ storage, random = Math.random, now = Date.now, endless = false }) {
  const save = loadSave(storage, now(), random)
  const pal = () => save.team.find((p) => p.id === save.active)
  const hero = {
    x: WORLD.w / 2, y: WORLD.h / 2, dir: 'front', moving: false, cooldown: 0, lunge: 0, fainted: 0, swap: 0, out: null,
    // A vida é de cada Pal: o que está em campo leva a dele quando sai.
    get hp() { return pal()?.hp ?? 0 },
    set hp(hp) { pal().hp = hp },
  }
  const trainer = { x: hero.x - 40, y: hero.y, dir: 'right', moving: false }
  const petAt = { x: trainer.x - PET_GAP, y: trainer.y, dir: 'right', moving: false, lunge: 0 }
  let wilds = []
  let throws = [] // { target, sphere, from, t, spin }: t vai de 0 a 1 no ar; depois, spin são os segundos girando no chão
  let bursts = [] // o fim de cada esfera: { x, y, sphere, caught, species, kind, boss, dir, t }, de 0 a 1
  let floats = []
  let blasts = [] // golpes sendo desenhados: { from, target, el, t }, de 0 a 1
  let clockTime = 0 // segundos de caçada, para as recargas
  let nextMove = 0
  const readyAt = new Map() // 'pal:golpe' -> quando recarrega; é de cada Pal, mesmo fora de campo
  let nextId = save.team.length + save.box.length + 1 // Pals, selvagens e avisos
  let spawnIn = 0
  let side = null // lado da borda de onde vem a maioria, de 0 a 1
  let target = null // selvagem que o Pal em campo está indo enfrentar
  let fighting = null // com quem a luta atual começou
  let baseLock = 0
  let recent = [] // quando caiu cada um dos últimos derrotados nesta área, em clockTime
  let arrived = 0 // quando a caçada nesta área começou, em clockTime
  let checkIn = 0 // segundos até a Caçada automática olhar as áreas de novo
  let leaving = null // para onde pediu para ir no meio de uma luta, 'base' ou uma área: vai quando ela acabar
  // Luta contra um chefe: { foe, left, won, spoils }, spoils com o que a vitória deu, para mostrar no fim; não fica salva. Contra um líder, também leader, onde ele está, order, o golpe que ele
  // mandou usar ({ id, left, dodged } ou null), e orderIn, os segundos até a próxima ordem.
  let battle = null
  // O grupo da luta: { size, day, out, mine, others }. mine é o que esta pessoa já fez, { chave: total }: dano em cada chefe e quantos Pals
  // comuns de cada andar. others são os outros, com os totais deles. out: a equipe toda desmaiou, e ela torce pelos outros.
  let party = null
  let lastReport = null // o último relato de um grupo que acabou, para party.js ainda enviar
  let guests = [] // os líderes capturados, passeando na base (guests.js)
  let warned = '' // a última área e noite em que o aviso dos humanos saiu
  let steer = null // para onde as setas da base apontam: { x, y }, de -1 a 1
  let rescued = false // foi parar na base porque todos desmaiaram
  let returnIn = 0 // e segundos até voltar sozinho para a caçada; 0, não volta
  let pending = 0
  let saveIn = 0 // grava já no começo: os talentos que loadSave sorteou não podem mudar na próxima abertura
  let log = [] // mais recente no fim; só em memória
  let notices = { captures: 0, combat: 0 } // avisos desde que abriu; derrotas ficam de fora porque são constantes
  const session = { seconds: 0, xp: 0, coins: 0, defeated: 0, captured: 0, luckySeen: 0, luckyCaught: 0 } // desde que abriu, sem contar o tempo na base
  let loot = [] // o que os baús desta descida já deram, para mostrar no fim
  let victory = null // a última vitória contra um chefe, até a pessoa fechar a janela; só em memória
  let inbox = [] // presentes recebidos que a pessoa ainda não viu; só em memória
  let omen = null // o que a roleta do Sacrifício deu, para avisar só quando ela parar: { at, key, value, before }
  // Os efeitos do Sacrifício que já apareceram: enquanto a roleta gira, os de antes dela (before), para o tempo não entregar o resultado.
  // Sem o VIP, as automações dele ficam como a pessoa deixou, mas paradas.
  const needsVip = (key) => VIP_AUTOMATIONS.includes(key) && !isVip(save, now())
  const runs = (key) => save[key] && !needsVip(key)
  const ritual = () => (omen && omen.at > now() ? omen.before : save.ritual)
  // Os debuffs de tempo. O frio e o calor não entram: passam ao sair do lugar.
  const debuffs = () => [ritualLeft(ritual(), 'fright', now()) > 0 && 'fright', save.thief > now() && 'thief'].filter(Boolean)
  let snapshot = null
  let guild = null // { level, perks }: o que a guilda dá (guildWarRules.js). Vem do servidor, e não do progresso
  let events = [] // bônus do servidor, valendo ou para começar (serverBonus.js). Também vêm do servidor
  let voteAt = null // quando o voto no IdleHub volta a dar prêmio; null esconde o botão
  let voteCount = 0 // votos já contados para o próximo Orbe
  const eventsOn = () => events.filter((one) => isOn(one, now()))
  // Os efeitos da guilda que valem agora, com os segundos que faltam; o do ranking não tem hora.
  const guildBuffs = () => {
    const { boost = 0, rank = 0, raid = 0, raidUntil = 0 } = guild?.perks ?? {}
    const left = (until) => Math.ceil((until - now()) / 1000)
    return [boost > now() && { id: 'boost', n: BANK_XP, left: left(boost) }, rank > 0 && { id: 'rank', n: rank }, raid > 0 && raidUntil > now() && { id: 'raid', n: raid, left: left(raidUntil) }].filter(Boolean)
  }
  const fightPlace = () => (save.dungeon.run ? 'dungeon' : placeOfFoe(battle?.foe)) // um bônus pode valer só em alguns tipos de luta
  let extra = sumOf([]) // a soma dos que estão valendo aqui, em %
  const allBonuses = () => {
    extra = sumOf(eventsOn(), fightPlace())
    const total = bonusOf(save, now(), ritual())
    const shared = perksAt(guild?.perks, now())
    return withServer(guild ? { ...total, xp: total.xp + shared.xp, coins: total.coins + coinBonus(guild.level) + shared.coins } : total, extra)
  }
  let bonus = allBonuses() // em %
  let dressed = dress()
  let freshGear = 0 // peças achadas desde a última vez que a pessoa olhou o equipamento
  const listeners = new Set()

  // A aparência com o que está vestido: as cores e o id de cada peça, tudo no mesmo nível (sprites.js).
  function dress() {
    return { ...save.look, ...dressOf(save.worn) }
  }
  const lifeMax = (p) => lifeOf(p, bonus)

  // Os bônus de tempo que estão valendo: quando isto muda, bonus tem de ser refeito.
  const timed = () => [perksAt(guild?.perks, now()).xp, isVip(save, now()), ritualLeft(ritual(), 'butcher', now()) > 0, bountyLeft(save.wanted, now()) > 0, fightPlace(), ...eventsOn().map(({ id }) => id)].join()
  let counted = timed()

  function tellOmen() {
    say(omen.key, save.trainer, omen.value)
    omen = null
  }

  // Depois de vestir ou tirar algo, ou de mudar outro bônus: a vida de cada Pal não passa do novo máximo.
  function redress() {
    bonus = allBonuses()
    counted = timed()
    if (save.look.costume && !mayWear(save, now(), save.look.costume)) save.look = { ...save.look, costume: undefined } // o VIP acabou
    dressed = dress()
    const fit = (p) => (p.hp > lifeMax(p) ? { ...p, hp: lifeMax(p) } : p)
    save.team = save.team.map(fit)
    if (save.box.some((p) => fit(p) !== p)) save.box = save.box.map(fit)
  }

  const captures = () => Object.values(save.caught).reduce((a, b) => a + b, 0)
  const run = () => save.dungeon.run // a descida em andamento nas Masmorras
  const place = () => (save.base ? 'base' : run() ? dungeonOn(run().day) : battle ? battle.foe.map ?? arenaOf(battle.foe.species) : HUNTS[save.hunt].map)
  // Temperatura de onde o jogador está: { degrees, felt, feel, loss }. A roupa muda o que ele sente, e o desconforto tira dano (loss, em %).
  const climate = () => climateOf(place(), gameClock(now()).minutes, bonus)
  const maxHp = () => lifeMax(pal())
  const heroSpeed = () => SPECIES[pal().species].speed * (1 + bonus.speed / 100)
  const waitFor = (id) => Math.max(0, (readyAt.get(`${save.active}:${id}`) ?? 0) - clockTime)
  const basePower = () => palStats(pal(), save.caught[pal().species]).power * (1 + bonus.atk / 100) * (1 - frightLoss(ritual(), now()) / 100)
  const skyFor = (one) => skyBoost(skyOf(now()), one.species) // o clima do dia
  const attackPower = () => basePower() * (1 - climate().loss / 100) * skyFor(pal())

  // Para as contas de huntRules.js: quem luta, e o resto que muda o ritmo.
  const fighter = () => ({ pal: pal(), power: basePower(), life: maxHp() })
  function about() {
    const { minutes } = gameClock(now())
    const { heal, cost } = POTIONS[save.potion]
    const potion = save.autoPotion && save.potions[save.potion] > 0 ? { heal: heal * (1 + bonus.potion / 100), cost } : null
    return { level: save.level, minutes, now: now(), bonus, potion }
  }

  function tally(key) {
    save.areas = { ...save.areas, [save.hunt]: { defeated: 0, captured: 0, seen: 0, ...save.areas[save.hunt], [key]: (save.areas[save.hunt]?.[key] ?? 0) + 1 } }
  }

  // O que o painel do mapa mostra: as contas da área, o ritmo dos últimos segundos (null enquanto é cedo) e a previsão. Fora de uma área, null.
  function huntState() {
    if (!save.active || save.base || battle || run()) return null
    const seconds = Math.min(RATE_WINDOW, clockTime - arrived)
    const { kills, xp, safe } = forecast(fighter(), save.hunt, about())
    return {
      ...Object.fromEntries(TALLIES.map((key) => [key, save.areas[save.hunt]?.[key] ?? 0])),
      rate: seconds < RATE_FROM ? null : recent.filter((at) => at > clockTime - RATE_WINDOW).length / seconds,
      kills, safe,
      xp: xp * boostedXp('playerXp'),
    }
  }

  // A Caçada automática: de tempos em tempos vê se outra área rende mais e, se sim, vai no fim da luta.
  function travelStep(dt) {
    checkIn -= dt
    if (checkIn > 0 || leaving || hero.fainted > 0) return
    checkIn = HUNT_CHECK
    leaving = nextHunt(rankHunts(fighter(), about()), save.hunt)
    if (leaving) say('autoMoved', save.trainer, leaving)
  }

  // Progresso das missões. A lista muda na virada do dia; as semanais, na da semana.
  let missions = missionsOn(save.missions.day)

  function track(kind) {
    const { count } = save.missions
    for (const { id, goal } of missions.filter((mission) => mission.kind === kind)) count[id] = Math.min(goal, (count[id] ?? 0) + 1)
  }

  // As missões de PvP: o servidor conta, e aqui só se copia o que é do dia e da semana em andamento.
  let pvp = null
  function countPvp() {
    const { day, week, count } = save.missions
    for (const { id, group, kind, goal } of missions.filter(({ type }) => type === 'pvp')) {
      if (group === 'daily' ? pvp.day === day : pvp.week === week) count[id] = Math.min(goal, pvp[group][kind] ?? 0)
    }
  }

  // Entrega um item do prêmio e devolve o que a pessoa recebeu: o elemento do ovo é sorteado aqui.
  function giveReward(item) {
    const got = item.kind === 'egg' ? { kind: 'egg', id: drawEgg(item.rare, random), amount: item.amount } : item
    receiveItem(got)
    return got
  }

  // O elemento do ovo é surpresa: uma janela mostra qual veio.
  function showEggs(got) {
    const eggs = got.filter((item) => item.kind === 'egg')
    if (eggs.length > 0) inbox = [...inbox, { id: `egg${nextId++}`, items: eggs, noteKey: 'eggGot' }]
  }

  // Devolve o que entregou, ou null se não havia prêmio.
  function pay(mission) {
    const { count, done } = save.missions
    if (done[mission.id] || !(count[mission.id] >= mission.goal)) return null
    done[mission.id] = 1
    const reward = rewardOf(mission, save.level).map(giveReward)
    if (mission.group === 'daily' && mission.type === 'hunt') track('daily')
    return reward
  }

  // Na virada, o que estava completo e não foi resgatado é entregue, e as missões recomeçam.
  function renewMissions() {
    const day = claimDayOf(now())
    const week = weekOf(dayOf(now()))
    const turned = { daily: day !== save.missions.day, weekly: week !== save.missions.week } // em horas diferentes: cada grupo recomeça na sua
    if (!save.active || !(turned.daily || turned.weekly)) return
    const over = missions.filter(({ group }) => turned[group]) // as do dia vêm antes: contam para a semanal
    const items = over.flatMap((mission) => pay(mission) ?? [])
    if (items.length > 0) inbox = [...inbox, { id: `missions${save.missions.day}_${save.missions.week}`, items, noteKey: 'missionsLeft' }]
    missions = missionsOn(day)
    save.missions = { day, week, count: { ...save.missions.count }, done: { ...save.missions.done } }
    for (const { id, group } of [...missions, ...over]) {
      if (!turned[group]) continue
      save.missions.count[id] = 0
      save.missions.done[id] = 0
    }
  }

  function questList() {
    const { count, done } = save.missions
    const list = missions.map((mission) => ({ ...mission, count: count[mission.id] ?? 0, claimed: Boolean(done[mission.id]), reward: rewardOf(mission, save.level) }))
    return { list, left: timeLeft(now()), ready: list.filter((mission) => mission.count >= mission.goal && !mission.claimed).length }
  }

  // done: quantos presentes diários já foram desta volta. Depois do último, a volta nova aparece quando o próximo dia chega.
  function giftState() {
    const ready = Boolean(save.active) && giftReady(save.gift, claimDayOf(now()))
    return { ready, done: ready ? save.gift.step % GIFT_DAYS.length : save.gift.step }
  }

  // As vagas da incubadora como a tela as mostra: left são os segundos que faltam.
  const nestList = () => save.nests.map((nest) => nest && { egg: nest.egg, left: Math.max(0, Math.ceil((nest.until - now()) / 1000)) })

  // O que a tela das Masmorras mostra.
  function dungeonState() {
    const { dungeon } = save
    const going = run()
    const today = claimDayOf(now())
    return {
      ...dungeon,
      today,
      left: timeLeft(now()).daily,
      used: dungeon.day === today,
      again: dungeon.day === today ? againCost(dungeon.again + 1) : 0, // Dogecoins da próxima entrada
      run: going && { ...going, kills: Math.floor((going.kills * needOn(going.day, going.floor)) / needHere()), time: Math.floor(going.time), need: needOn(going.day, going.floor), id: dungeonOn(going.day), bosses: wilds.filter((w) => w.boss && !w.dead).map(({ id, species, level, hp, maxHp: max }) => ({ id, species, level, ...bossLife({ hp, maxHp: max }) })) },
    }
  }

  // Os acampamentos como a tela os mostra: left são os segundos que faltam para o esquadrão voltar. O resultado só aparece na volta.
  const campList = () => Object.fromEntries(Object.entries(save.camps).map(([id, { wins, until, pals }]) => [id, { wins, away: until > 0, pals, left: Math.max(0, Math.ceil((until - now()) / 1000)) }]))
  const isAway = (id) => awayPals(save.camps).has(id)

  // ---- Em grupo.
  const poolOf = (key) => party.others.reduce((sum, { totals }) => sum + (totals[key] ?? 0), party.mine[key] ?? 0)
  const cardOf = () => ({ species: pal().species, kind: pal().kind ?? null, skin: save.palWorn[pal().species] ?? null, level: pal().level, hp: party?.out ? 0 : Math.ceil((hero.hp / maxHp()) * 100), out: Boolean(party?.out) })
  const report = () => ({ live: cardOf(), totals: { ...party.mine } })

  // A vida de um chefe na tela: em grupo, em %.
  const bossLife = ({ hp, maxHp: max }) => (party ? { hp: Math.max(0, Math.ceil((hp / max) * 100)), max: 100 } : { hp: Math.max(0, hp), max })

  // O dano em um chefe do grupo entra na conta de todos.
  function wound(wild, damage) {
    if (!wild.pool) {
      wild.hp -= damage
      return
    }
    party.mine[wild.pool] = (party.mine[wild.pool] ?? 0) + damage
    wild.hp = wild.maxHp - poolOf(wild.pool)
  }

  function disband() {
    if (!party) return
    lastReport = report()
    if (party.out) healTeam()
    party = null
  }

  // Quantos Pals derrotar no andar: em um andar comum, o grupo todo soma.
  function needHere() {
    const { day, floor } = run()
    const need = needOn(day, floor)
    return party && !isBossFloor(floor) ? Math.round(need * partyForce(party.size).hp) : need
  }

  // O que os outros já resolveram, e o fim quando ninguém está de pé.
  function partyStep(dt) {
    for (const wild of wilds) {
      if (!wild.pool || wild.dead) continue
      wild.hp = wild.maxHp - poolOf(wild.pool)
      if (wild.hp <= 0) defeat(wild)
      if (!party) return
    }
    if (run() && !isBossFloor(run().floor)) {
      run().kills = poolOf(`k${run().floor}`)
      if (run().kills >= needHere()) clearFloor()
    }
    if (!party?.out || battle?.won) return
    party.over = party.others.every(({ out, gone }) => out || gone) ? party.over + dt : 0
    if (party.over > PARTY_LAST) fall()
  }

  // Os amigos na cena: em volta do chefe ou, sem ele por perto, atrás do Pal em campo. A posição é só desta tela.
  const AROUND = [{ x: 96, y: 22 }, { x: -24, y: 80 }, { x: 70, y: 84 }] // nunca atrás do chefe, que é grande e os esconderia
  const BEHIND = [{ x: -74, y: 40 }, { x: -80, y: -42 }, { x: 26, y: -72 }]
  function allyStep(dt) {
    const boss = wilds.find((w) => w.boss && !w.dead && dist(w, hero) < BOSS_REACH * 2)
    party.others.forEach((ally, n) => {
      const { pal: at, person } = ally
      at.lunge = Math.max(0, at.lunge - dt)
      if (ally.out) {
        at.down += dt
        at.moving = false
      } else {
        const from = boss ?? hero
        const side = boss && hero.x > boss.x ? -1 : 1
        const by = (boss ? AROUND : BEHIND)[n]
        const spot = { x: clamp(from.x + by.x * side, FIELD.x, FIELD.x + FIELD.w), y: clamp(from.y + by.y, FIELD.y, FIELD.y + FIELD.h) }
        if (dist(at, spot) > (at.moving ? 4 : 26)) walk(at, spot, Math.max(heroSpeed(), 150) * 1.2, dt)
        else {
          at.moving = false
          if (boss || target) face(at, boss ?? target)
        }
      }
      const spot = { x: at.x + (at.x >= (boss ?? hero).x ? 46 : -46), y: at.y - 6 }
      if (dist(person, spot) > (person.moving ? 6 : 30)) walk(person, spot, Math.max(heroSpeed(), 150) * 1.25, dt)
      else {
        person.moving = false
        face(person, at)
      }
    })
  }

  // Por que esta pessoa ainda não pode começar uma luta (o formato está em partyRules.js): a chave do texto, ou null.
  function whyNot({ which, n, grade = 0 }) {
    if (!save.active || battle) return 'inBattle'
    if (run()) return 'inDungeon'
    if (hero.hp <= 0) return 'swapFainted'
    if (which === 'dungeon') {
      if (!GOALS.includes(n)) return 'foeLocked'
      if (save.dungeon.day === claimDayOf(now()) && save.doge < againCost(save.dungeon.again + 1)) return 'dungeonDoge'
      if (save.tokens < costOf(n)) return 'dungeonTokens'
      return save.base ? null : 'dungeonFromBase'
    }
    const foe = foeOf({ which, n, grade }, now())
    if (!foe || foe.floor > save.tower + 1 || (which === 'leaders' && lockOf(save.leaders, n, grade))) return 'foeLocked'
    if (!foe.floor && save.level < foe.level) return 'foeLevel'
    if (which === 'wanted' && !isHelping(foe) && beatenOn(save.wanted, now(), grade)) return grade === 1 ? 'wantedWeek' : 'wantedDay'
    if (waitOf(foe) > 0) return 'foeResting'
    return which === 'boss' && save.tokens < 1 ? 'noToken' : null
  }

  // Começa: a entrada é paga aqui, e não ao abrir a sala.
  function begin(foe) {
    const { which, n } = foe
    if (which !== 'dungeon') {
      if (which === 'boss') save.tokens -= 1 // vale ganhando ou perdendo
      startBattle(foeOf(foe, now()))
      return
    }
    save.tokens -= costOf(n)
    const today = claimDayOf(now())
    if (save.dungeon.day === today) { // entrar de novo no mesmo dia custa Dogecoins
      save.dungeon.again += 1
      save.doge -= againCost(save.dungeon.again)
    } else Object.assign(save.dungeon, { day: today, again: 0 })
    save.dungeon.run = { day: party?.day ?? save.dungeon.day, goal: n, floor: 1, kills: 0, time: 0 }
    loot = []
    save.base = false
    resetScene()
  }

  // Os Pals como a tela os mostra, com a skin em uso. A lista do depósito só é refeita quando ela ou as skins mudam.
  let dressedBox = { box: null, worn: null, list: [] }
  function boxShown() {
    if (dressedBox.box !== save.box || dressedBox.worn !== save.palWorn) dressedBox = { box: save.box, worn: save.palWorn, list: withSkins(save.box, save.palWorn) }
    return dressedBox.list
  }
  const lookNow = () => (pal() ? lookOf({ ...pal(), skin: save.palWorn[pal().species] }) : undefined)

  // O companheiro: um Pal do depósito que só anda junto. Fora do depósito, ele não aparece. A busca só se repete quando algo muda.
  let petSeen = { box: null, id: null, worn: null, pal: null }
  function petNow() {
    const { box, pet: id, palWorn: worn } = save
    if (petSeen.box !== box || petSeen.id !== id || petSeen.worn !== worn) {
      const found = id === null ? undefined : box.find((p) => p.id === id)
      petSeen = { box, id, worn, pal: found ? { ...found, skin: worn[found.species] } : null }
    }
    return petSeen.pal
  }

  function publish() {
    const nests = nestList()
    const life = battle && bossLife(wilds[0] ?? { hp: 0, maxHp: 1 })
    snapshot = {
      ...save,
      ...Object.fromEntries(VIP_AUTOMATIONS.map((key) => [key, runs(key)])), // a tela mostra as que estão valendo
      bless: { ...save.bless, left: Math.max(0, Math.ceil((save.bless.until - now()) / 1000)), cost: costNow(save.bless, now()) },
      ritual: Object.fromEntries(['fright', 'butcher'].map((id) => [id, Math.ceil(ritualLeft(ritual(), id, now()) / 1000)])), // segundos
      nests,
      debuffs: debuffs(),
      frightLoss: frightLoss(ritual(), now()),
      thiefLoss: thiefLoss({ until: save.thief, times: save.thiefTimes }, now()),
      thiefLeft: Math.max(0, Math.ceil((save.thief - now()) / 1000)),
      unguarded: needsGuard(save),
      vipLeft: Math.max(0, Math.ceil((save.vip - now()) / 1000)), // segundos
      closet: closetOf(save, now()), // as skins que dá para vestir agora
      supplyReady: save.supply < supplyWeek(now()),
      gift: giftState(),
      raidsOpen: save.level >= RAID_LEVEL && !save.raidTold, // acabou de chegar ao nível das invasões
      eggsReady: nests.filter((nest) => nest?.left === 0).length,
      crowded: !roomFor(1),
      wantedNow: [0, 1].map((grade) => periodOf(now(), grade)),
      gameNight: nightOf(now()),
      raided: raidedAt(now(), save.level), // áreas abertas que os humanos tomaram nesta noite
      guildBuffs: guildBuffs(),
      bountyLeft: Math.ceil(bountyLeft(save.wanted, now()) / 1000),
      wantedDone: [0, 1].map((grade) => beatenOn(save.wanted, now(), grade)),
      camps: campList(),
      events: events.filter(({ until }) => until > now()).map((one) => ({ ...one, wait: Math.max(0, Math.ceil((one.from - now()) / 1000)), left: one.until === Infinity ? null : Math.ceil((one.until - now()) / 1000) })), // segundos; null, sempre ativo
      voteWait: voteAt === null ? null : Math.max(0, Math.ceil((voteAt - now()) / 1000)), // segundos
      voteCount,
      campsReady: Object.values(save.camps).filter(({ until }) => until > 0 && until <= now()).length,
      // box não é copiada a cada vez: a lista é trocada a cada mudança, e a tela do depósito só redesenha nessa hora.
      box: boxShown(),
      companion: petNow(),
      team: withSkins(save.team, save.palWorn).map((p) => ({ ...p, maxHp: lifeMax(p) })),
      look: dressed,
      bonus,
      freshGear,
      place: place(),
      clock: gameClock(now()),
      climate: climate(),
      sky: { id: skyOf(now()), left: skyLeft(now()) * 60 }, // segundos
      victory,
      battle: battle && { ...battle, spinning: throws.length > 0, order: battle.order && { ...battle.order }, left: Math.max(0, Math.ceil(battle.left)), hp: life.hp, maxHp: life.max },
      party: party && { out: party.out, others: party.others.map(({ nick, species, kind, skin, level, hp, out, gone }) => ({ nick, species, kind, skin, level, hp, out, gone })) },
      waits: Object.fromEntries(Object.entries(save.bossAt).map(([key, at]) => [key, Math.max(0, Math.ceil((at - now()) / 60000))])), // minutos
      newcomer: captures() < NEWCOMER.until,
      caught: { ...save.caught },
      seen: { ...save.seen },
      spheres: { ...save.spheres },
      potions: { ...save.potions },
      boosts: { ...save.boosts },
      session: { ...session },
      quests: questList(),
      dungeon: dungeonState(),
      sphereCount: SPHERE_IDS.reduce((sum, id) => sum + (save.spheres[id] ?? 0), 0),
      hp: hero.hp,
      maxHp: save.active ? maxHp() : 0,
      power: save.active ? Math.round(attackPower()) : 0,
      hunting: huntState(),
      skills: save.active ? movesOf(pal()).map((id) => ({ id, left: waitFor(id), wait: moveWait(pal(), id) })) : [],
      fainted: hero.fainted > 0,
      baseLock: Math.ceil(baseLock),
      fighting: inFight(),
      leaving,
      rescued,
      returnIn: Math.ceil(returnIn),
      bodies: freeBodies().map(({ id, species, kind, dead, person }) => ({ id, species, kind, person, left: dead })),
      log,
      notices,
      inbox,
    }
    listeners.forEach((fn) => fn())
  }

  // O depósito pode ter 10 mil Pals e quase nunca muda: o texto dele só é refeito quando a lista é trocada.
  let boxText = { box: null, text: '' }
  function saveText() {
    if (boxText.box !== save.box) boxText = { box: save.box, text: JSON.stringify(save.box) }
    return `${JSON.stringify({ ...save, box: undefined }).slice(0, -1)},"box":${boxText.text}}`
  }

  function persist() {
    if (save.active) save.at = { x: Math.round(trainer.x), y: Math.round(trainer.y) } // para voltar ao mesmo lugar
    try {
      storage.setItem(SAVE_KEY, saveText(), save.box)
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
    for (let i = 0; i < 4; i++) bring()
  }

  function clearScene(at = { x: WORLD.w / 2 - 40, y: WORLD.h / 2 }) {
    battle = null
    wilds = []
    throws = []
    bursts = []
    floats = []
    blasts = []
    spawnIn = 0
    target = null
    side = null
    fighting = null
    baseLock = 0
    leaving = null
    rescued = false
    returnIn = 0
    recent = []
    arrived = clockTime
    Object.assign(hero, { x: at.x + 40, y: at.y, cooldown: 0, lunge: 0, fainted: 0, moving: false, swap: 0, out: null })
    Object.assign(trainer, { x: at.x, y: at.y, dir: 'right', moving: false })
    Object.assign(petAt, petSpot(), { dir: 'right', moving: false })
  }

  // Trocando golpes agora. Andar até o próximo alvo não conta.
  const inFight = () => !party?.out && Boolean(fighting) && fighting === target && !fighting.dead && wilds.includes(fighting)

  const held = () => baseLock > 0 || inFight()

  // Durante a luta só anota o pedido e responde true; pedir o mesmo lugar de novo desiste.
  function waitFight(place) {
    if (leaving !== place && !held()) return false
    leaving = leaving === place ? null : place
    commit()
    return true
  }

  function enterHunt(id) {
    throws.forEach(resolveThrow) // esfera no ar não se perde
    celebrate()
    disband()
    save.hunt = id
    save.base = false
    resetScene()
  }

  function enterBase({ x, y } = BASE.start) {
    throws.forEach(resolveThrow) // esfera no ar não se perde
    celebrate()
    disband()
    throws = []
    bursts = []
    wilds = []
    floats = []
    blasts = []
    target = null
    steer = null
    battle = null
    leaving = null
    returnIn = 0
    save.base = true
    guests = createGuests(save.guests, BASE.yard, FURNITURE, random)
    Object.assign(hero, { x: x - 50, y, dir: 'front', cooldown: 0, lunge: 0, fainted: 0, moving: false, swap: 0, out: null })
    Object.assign(trainer, { x, y, dir: 'front', moving: false })
    Object.assign(petAt, petSpot(), { dir: 'front', moving: false })
  }

  const healTeam = () => save.team.forEach((p) => { p.hp = lifeMax(p) })
  // O próximo da equipe, na ordem das vagas, que ainda está de pé.
  function nextStanding() {
    const at = save.team.indexOf(pal())
    return [...save.team.slice(at + 1), ...save.team.slice(0, at)].find((p) => p.hp > 0 && !isHuman(p.species))
  }

  // Troca no mesmo lugar, sem mexer na caçada. Quem entra vem com a vida que tinha.
  function field(id) {
    const out = { species: pal().species, kind: lookNow(), lying: hero.hp <= 0, down: hero.down }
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
    if (party) {
      party.out = true
      say('partyOut', save.trainer)
      return
    }
    fall()
  }

  function fall() {
    if (battle) say('bossLost', battle.foe.species)
    if (run()) endRun(false)
    healTeam()
    if (endless) return
    enterBase()
    rescued = true
    returnIn = runs('autoReturn') ? RETURN_SECONDS : 0
    say('teamDown', save.trainer)
    persist()
  }

  // De volta depois de todos desmaiarem: para a melhor área, com a Caçada automática ligada, ou para a mesma.
  function goBack() {
    const best = runs('autoTravel') ? nextHunt(rankHunts(fighter(), about()), save.hunt) : null
    checkIn = HUNT_CHECK
    if (best) say('autoMoved', save.trainer, best)
    enterHunt(best ?? save.hunt)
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
  function makeWild({ species, level, kind, hpTimes = 1, atkTimes = 1, reward = 1, pool }) {
    const low = kind === 'lucky' ? LUCKY.talent : 0
    const force = party ? partyForce(party.size) : { hp: 1, atk: 1 }
    // Um chefe do grupo é igual na tela de todos: sem sorteio de talentos.
    const wild = { id: nextId++, species, level, kind, iv: pool ? [50, 50, 50] : rollTalents(random, low), hpTimes: pool ? hpTimes * force.hp : hpTimes, atkTimes: atkTimes * force.atk, reward, pool, dir: 'front', moving: false, cooldown: FOE_HIT, lunge: 0, dead: 0, targeted: false }
    wild.hp = wildHp(wild)
    wild.maxHp = wild.hp
    return wild
  }

  function spawn() {
    const { tier } = HUNTS[save.hunt]
    const ids = pairAt(save.hunt, now())
    const visit = `${save.hunt} ${nightOf(now())}`
    if (isHuman(ids[0]) && warned !== visit) {
      warned = visit
      say('raidersHere', save.trainer, save.hunt)
    }
    const [from, top] = wildLevels(save.hunt, save.level)
    const hunted = { hpTimes: tier, atkTimes: tier, reward: tier }
    const angry = random() < PREDATOR.chance ? ids.filter((id) => SPECIES[id].floor[3]) : []
    if (angry.length > 0) {
      wilds.push({ ...makeWild({ species: angry[Math.floor(random() * angry.length)], level: top, kind: 'predator', hpTimes: tier * PREDATOR.hp, atkTimes: tier * PREDATOR.atk, reward: tier * PREDATOR.reward }), ...edgePoint() })
      say('predatorSeen', wilds.at(-1).species)
      return
    }
    const species = ids[random() < rareShare(ids[1]) ? 1 : 0]
    const level = from + Math.floor(random() * (top - from + 1))
    const lucky = SPECIES[species].floor[2] > 0 && random() < LUCKY.chance * (1 + extra.lucky / 100) * (save.boosts.lucky > 0 ? LUCKY_BOOST : 1)
    wilds.push({ ...makeWild({ species, level, ...hunted, ...(lucky && { kind: 'lucky', reward: tier * LUCKY.reward }) }), ...edgePoint() })
    if (lucky) {
      session.luckySeen += 1
      save.sure.time = 0
      say('luckySeen', species)
    }
  }

  // O próximo Pal do andar, até completar a conta dele.
  function spawnFoe() {
    const { day, floor, kills } = run()
    const shown = kills + wilds.filter((w) => !w.dead).length
    if (shown >= needHere()) return
    const { boss, ...foe } = foeOn(day, floor, isBossFloor(floor) ? shown : Math.floor((shown * needOn(day, floor)) / needHere()), random)
    wilds.push({ ...makeWild({ ...foe, pool: party && boss ? `f${floor}b${shown}` : undefined }), boss, ...edgePoint() })
  }

  const bring = () => (run() ? spawnFoe() : spawn())

  // Um Pal do andar caiu. Com todos no chão, vem o andar seguinte, ou o fim da descida.
  function countFloor() {
    const { floor } = run()
    const shared = party && !isBossFloor(floor)
    if (shared) party.mine[`k${floor}`] = (party.mine[`k${floor}`] ?? 0) + 1
    run().kills = shared ? poolOf(`k${floor}`) : run().kills + 1
    if (run().kills >= needHere()) clearFloor()
  }

  function clearFloor() {
    const { dungeon } = save
    const { day, floor, goal, time } = dungeon.run
    if (party) wilds = wilds.filter((w) => w.dead) // os que sobraram eram do andar que os outros terminaram
    if (floor > dungeon.best || (floor === dungeon.best && time < dungeon.time)) Object.assign(dungeon, { best: floor, time: Math.floor(time) })
    dungeon.record = Math.max(dungeon.record, floor)
    say('floorCleared', save.trainer, floor)
    if (isBossFloor(floor)) {
      const found = chestGear(floor, random)
      if (found) findGear(found, trainer)
      if (found) loot = [...loot, { kind: 'gear', id: found, amount: 1 }]
      const level = foeOn(day, floor, 0, random).level
      const items = [{ kind: 'coins', amount: Math.round(coinsOf(level) * CHEST_KILLS) }, ...chestOf(floor)]
      loot = [...loot, ...items.map(giveReward)]
    }
    if (floor === goal) {
      endRun(true)
      enterBase()
      persist()
      return
    }
    Object.assign(dungeon.run, { floor: floor + 1, kills: 0 })
    spawnIn = 0
  }

  // done: chegou ao andar escolhido.
  function endRun(done) {
    const cleared = run().floor - (done ? 0 : 1)
    const items = []
    for (const item of loot) {
      const same = items.find((one) => one.kind === item.kind && one.id === item.id && item.kind !== 'pal')
      if (same) same.amount += item.amount
      else items.push({ ...item })
    }
    inbox = [...inbox, { id: `dungeon${nextId++}`, items, noteKey: done ? 'dungeonDone' : 'dungeonOver', value: cleared }]
    loot = []
    save.dungeon.run = null
  }

  // Na virada da semana, o melhor andar recomeça.
  function renewDungeon() {
    const week = weekOf(dayOf(now()))
    if (week !== save.dungeon.week) Object.assign(save.dungeon, { week, best: 0, time: 0 })
  }

  // Quando o chefe aceita luta de novo, em ms. 0 = agora.
  const waitOf = (foe) => Math.max(0, (save.bossAt[foe.key] ?? 0) - now())

  // No chefão da semana abaixo do próprio nível, na sala de um amigo: a pessoa luta junto, mas não ganha nada.
  const isHelping = (foe) => isHelp(foe, save.level)

  function startBattle(foe) {
    throws.forEach(resolveThrow) // esfera no ar não se perde
    save.base = false
    clearScene()
    const helping = isHelping(foe)
    if (foe.wanted !== undefined) foe = { ...foe, prizes: prizesFor(foe, save.level) } // o nível que conta é o do começo da luta
    battle = { foe, left: foe.seconds, won: false, spoils: { items: [], helping } }
    victory = null
    wilds = [{ ...makeWild({ pool: party ? 'boss' : undefined, species: foe.species, level: foe.level, hpTimes: foe.hpTimes, atkTimes: foe.atkTimes, reward: helping ? 0 : foe.reward }), boss: true, x: hero.x + 260, y: hero.y, ...(foe.wanted !== undefined && { look: 'predator', grown: 0 }) }]
    if (foe.leader !== undefined) Object.assign(battle, { leader: { x: hero.x + 340, y: hero.y - 8, dir: 'left', moving: false }, order: null, orderIn: ORDER.every })
  }

  // A primeira vitória em cada dificuldade de um líder dá os prêmios dela.
  function beatLeader({ leader, grade, prizes }, wild) {
    const { id } = LEADERS[leader]
    if (save.leaders[id] > grade) return
    save.leaders = { ...save.leaders, [id]: grade + 1 }
    wild.reward *= FIRST_CLEAR
    battle.spoils.first = true
    battle.spoils.items.push(...prizes.map(giveReward))
  }

  // As ordens do líder. O tempo delas para enquanto não há Pal de pé lutando, então trocar de Pal nunca faz perder a vez.
  function orderStep(dt) {
    const { foe, order } = battle
    if (!foe.orders || !inFight() || hero.fainted > 0 || hero.swap > 0) return
    if (!order) {
      battle.orderIn -= dt
      if (battle.orderIn > 0) return
      const others = foe.orders.filter((id) => id !== battle.lastOrder)
      const id = others[Math.floor(random() * others.length)]
      Object.assign(battle, { lastOrder: id, order: { id, left: ORDER.warning, dodged: false } })
      floats.push({ x: battle.leader.x, y: battle.leader.y - 88, text: '!', color: '#ffd84a', life: 1.2 })
      return
    }
    order.left -= dt
    if (order.left > 0) return
    const { el } = MOVES[order.id]
    battle.order = null
    battle.orderIn = target.hp <= target.maxHp / 2 ? ORDER.fury : ORDER.every
    target.lunge = 0.2
    blasts.push({ from: { x: target.x, y: target.y }, target: hero, el, t: 0, big: true })
    hurt(suffer(wildAttack(target) * underLevel(target, pal()) * ORDER.power * (order.dodged ? ORDER.dodge : 1), [el]), '#ffb03a')
  }

  // O procurado chega do tamanho de uma pessoa e vira gigante quando a luta começa.
  function growStep(dt) {
    const [foe] = wilds
    if (!(foe?.grown < 1) || (foe.grown === 0 && !inFight())) return
    if (foe.grown === 0) floats.push({ x: foe.x, y: foe.y - 96, text: '!', color: '#ff5a4a', life: 1.2 })
    foe.grown = Math.min(1, foe.grown + dt / GROW_SECONDS)
  }

  // O líder anda atrás do parceiro, do lado de fora da luta.
  function leaderStep(dt) {
    const { leader, foe } = battle
    const partner = wilds[0]
    if (!partner) {
      leader.moving = false
      return
    }
    const away = partner.x >= hero.x ? 1 : -1
    const spot = { x: clamp(partner.x + away * (party ? 168 : 84), FIELD.x, FIELD.x + FIELD.w), y: partner.y - 8 }
    if (dist(leader, spot) > (leader.moving ? 6 : 40)) walk(leader, spot, SPECIES[foe.species].speed * 1.1, dt)
    else {
      leader.moving = false
      face(leader, hero)
    }
  }

  // O líder vencido espera uma esfera no lugar de sair andando. Ele entra na lista dos caídos, mas não é um Pal: person diz quem é.
  function yieldLeader({ leader, species }, wild) {
    const { id } = LEADERS[leader]
    if (save.guests[id]) return
    const { x, y, dir } = battle.leader
    wild.dead = BODY_SECONDS // o parceiro fica ao lado
    wilds.push({ id: nextId++, person: id, species, x, y, dir, moving: false, lunge: 0, hp: 0, maxHp: 1, dead: BODY_SECONDS, down: 0, seen: true })
    battle.leader = null
    battle.spoils.person = id
  }

  function beatBoss(wild) {
    const { foe } = battle
    if (foe.leader !== undefined) beatLeader(foe, wild)
    const found = bossGear(foe.key, random)
    if (found) {
      findGear(found, wild)
      battle.spoils.items.push({ kind: 'gear', id: found, amount: 1 })
    }
    battle.won = true
    battle.order = null
    if (foe.wanted !== undefined) {
      if (!battle.spoils.helping) {
        save.wanted = wonWanted(save.wanted, foe.wanted, foe.level, now())
        battle.spoils.items.push(...foe.prizes.map(giveReward))
        redress()
      }
    } else save.bossAt[foe.key] = now() + foe.wait
    if (foe.floor) track('tower')
    if (foe.floor > save.tower) {
      save.tower = foe.floor
      battle.spoils.first = true
      wild.reward *= FIRST_CLEAR
    }
    // O de raid some logo e pode deixar um filhote.
    if (!foe.catch) {
      wild.dead = SHORT_BODY
      if (random() < foe.egg) {
        keep({ species: foe.species, level: 1, iv: wild.iv, boss: true }) // a Auto Venda não vende o que veio de chefe
        battle.spoils.items.push({ kind: 'pal', species: foe.species, level: 1 })
      }
    }
    if (foe.leader !== undefined) yieldLeader(foe, wild)
  }

  // Fim de uma luta vencida: guarda o que ela deu para a janela de vitória, que abre por cima da caçada.
  function celebrate() {
    if (!battle?.won) return
    const { foe, left, spoils } = battle
    victory = { id: nextId++, foe, seconds: Math.round(foe.seconds - left), friends: party ? party.others.map(({ nick }) => nick) : [], ...spoils }
  }

  // Tempo da luta e a volta para a caçada quando o corpo some.
  function battleStep(dt) {
    if (battle.won) {
      if (wilds.length === 0 && bursts.length === 0) {
        celebrate()
        disband()
        resetScene()
      }
      return
    }
    battle.left -= dt
    growStep(dt)
    if (battle.left > 0) orderStep(dt)
    if (battle.left > (party ? -PARTY_WAIT : 0)) return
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

  // Os outros do time que estão de pé ganham SHARED_XP. O aviso sai uma vez só, com o nível em que cada um parou.
  function shareXp(xp, team) {
    for (const mate of team) {
      if (mate === pal() || mate.hp <= 0) continue
      const from = lifeMax(mate)
      const { level } = mate
      gainXp(mate, xp, () => {})
      if (mate.level === level) continue
      mate.hp += lifeMax(mate) - from
      say('levelUp', mate.species, mate.level)
    }
  }

  function countKill({ species }) {
    const { day, night } = HUNTS[save.hunt]
    track('defeat')
    if (run()) return // as outras contas são das áreas
    tally('defeated')
    recent = [...recent.filter((at) => at > clockTime - RATE_WINDOW), clockTime]
    track(gameClock(now()).night ? 'night' : 'day')
    if ([day[1], night[1], pairAt(save.hunt, now())[1]].includes(species)) track('rare')
    if (save.hunt === HUNT_IDS.findLast((id) => HUNTS[id].minLevel <= save.level)) track('best')
  }

  function addGear(key, amount = 1) {
    save.gear = { ...save.gear, [key]: Math.min(COUNT_MAX, (save.gear[key] ?? 0) + amount) }
    save.newGear = [...save.newGear.filter((one) => one !== key), key].slice(-NEW_GEAR_MAX)
    freshGear += 1
  }

  function addMaterial(id, amount) {
    save.mats = { ...save.mats, [id]: Math.min(MATERIAL_MAX, (save.mats[id] ?? 0) + amount) }
  }

  // Gasta materiais que já se sabe que há.
  function spend(needs, times) {
    const left = { ...save.mats }
    for (const [id, n] of Object.entries(needs)) {
      left[id] -= n * times
      if (left[id] === 0) delete left[id]
    }
    save.mats = left
  }

  // Uma peça caiu: vai para a mochila, com aviso na conversa e no mapa.
  function findGear(key, at) {
    addGear(key)
    say('gearFound', save.trainer, key)
    const { icon, rarity } = pieceOf(key)
    floats.push({ x: at.x, y: at.y - 66, icon, text: '★', color: RARITY_COLORS[rarity], life: 2.5 })
  }

  function addEgg(key, amount = 1) {
    save.eggs = { ...save.eggs, [key]: Math.min(EGG_MAX, (save.eggs[key] ?? 0) + amount) }
  }

  const setNest = (slot, nest) => { save.nests = save.nests.map((old, n) => (n === slot ? nest : old)) }

  // O boost de Loot não vale para os chefes.
  const lootTimes = () => (save.boosts.loot > 0 ? 1 + LOOT_BOOST : 1)

  // O que o selvagem deixa além das moedas.
  function dropLoot(wild) {
    if (battle && (battle.foe.leader !== undefined || battle.foe.wanted !== undefined)) return // o parceiro de um líder e o procurado não deixam nada: os prêmios já são outros
    const stolen = thiefLoss({ until: save.thief, times: save.thiefTimes }, now())
    const kept = (list) => (stolen > 0 ? list.filter(() => random() * 100 >= stolen) : list)
    const from = { ...wild, hunt: battle || run() ? undefined : save.hunt, loot: wild.boss ? bonus.loot : ((1 + bonus.loot / 100) * lootTimes() - 1) * 100, random }
    kept(wildMaterials(from)).forEach(({ id, amount }, n) => {
      addMaterial(id, amount)
      battle?.spoils.items.push({ kind: 'material', id, amount })
      floats.push({ x: wild.x + 14 + n * 26, y: wild.y - 30, icon: MATERIALS[id].icon, text: `+${amount}`, color: '#d8f4ff', life: 1.4 })
    })
    kept(wildGear(from)).forEach((key) => findGear(key, wild))
    for (const id of from.hunt ? kept(wildEffigies(HUNTS[from.hunt].biome, save, random)) : []) {
      save.effigies = { ...save.effigies, [id]: (save.effigies[id] ?? 0) + 1 }
      say('effigyFound', save.trainer, id)
    }
    const [egg] = kept(from.hunt && !isHuman(wild.species) ? [wildEgg(wild.species, random, extra.egg)] : [])
    if (egg) {
      addEgg(egg)
      say('eggFound', save.trainer, egg)
    }
  }

  // A garantia do boost de Lucky: cada hora dele sem aparecer nenhum dá esferas.
  function sureStep(dt) {
    save.sure.time += dt
    if (save.sure.time < SURE.seconds) return
    save.sure = { time: 0, n: save.sure.n + 1 }
    receiveItem({ kind: 'sphere', id: ORB_SPHERE, amount: SURE.amount })
    say('luckySure', save.trainer, SURE.amount)
  }

  const boostedXp = (boost) => (1 + (save.boosts[boost] > 0 ? XP_BOOST : 0) + (save.boosts.champion > 0 ? CHAMPION.xp : 0)) * (isVip(save, now()) ? 1 + VIP_XP : 1)

  function defeat(wild) {
    wild.hp = 0
    wild.dead = BODY_SECONDS
    wild.down = 0
    wild.moving = false
    if (wild.pool) wild.iv = rollTalents(random) // quem captura tem os próprios talentos
    if (run()) wild.dead = SHORT_BODY
    const fought = [...save.team] // o filhote que o boss dá não lutou: nasce no nível 1
    if (wild.boss && battle) beatBoss(wild)
    else countKill(wild)
    if (wild.kind === 'predator') {
      wild.dead = SHORT_BODY // não se captura
      save.predators[wild.species] = (save.predators[wild.species] ?? 0) + 1
    }
    dropLoot(wild)
    const prize = wild.reward * rarityBonus(wild.species)
    const coins = Math.round(coinsOf(wild.level) * prize * (1 + (bonus.coins + (save.boosts.champion > 0 ? CHAMPION.coins * (1 + extra.coins / 100) : 0)) / 100) * (wild.boss ? 1 : lootTimes()))
    save.coins += coins
    session.coins += coins
    session.xp += Math.round(xpOf(wild.level) * prize)
    session.defeated += 1
    save.defeated += 1
    say(wild.boss ? 'bossWon' : wild.kind === 'predator' ? 'predatorWon' : 'defeated', wild.species, coins)
    float(wild, `+${coins}`, '#ffd84a')
    // O Pal e o jogador ganham a mesma experiência, cada um no seu nível e com o seu boost.
    const xpFor = (boost) => Math.round(xpOf(wild.level) * prize * boostedXp(boost) * (1 + bonus.xp / 100))
    gainXp(pal(), xpFor('palXp'), (level) => {
      hero.hp += maxHp() - lifeMax({ ...pal(), level: level - 1 }) // só o que a vida máxima cresceu
      say('levelUp', pal().species, level)
    })
    if (battle) Object.assign(battle.spoils, { coins, xp: xpFor('playerXp') })
    shareXp(Math.round(xpFor('palXp') * SHARED_XP), fought)
    gainXp(save, xpFor('playerXp'), (level) => say('levelUp', save.trainer, level))
    if (run()) countFloor()
  }

  const hit = (power, elements, to) => Math.max(1, Math.round((power / (defenseOf(to) * skyFor(to))) * typeMult(elements, SPECIES[to.species].el) * (0.85 + random() * 0.3)))

  // O que o equipamento muda: mais dano com o melhor elemento do golpe e menos dano recebido.
  const best = (by, elements) => Math.max(0, ...elements.map((el) => by[el] ?? 0))
  const strike = (power, elements) => hit(power * (1 + best(bonus.el, elements) / 100), elements, target)
  const suffer = (power, elements) => hit((power * skyFor(target) * (1 - best(bonus.res, elements) / 100)) / (1 + bonus.def / 100), elements, pal())

  // O Pal em campo leva o dano e, sem vida, desmaia.
  function hurt(damage, color = '#ff7a6b') {
    hero.hp -= damage
    float(hero, `-${damage}`, color)
    if (hero.hp > 0) return
    hero.hp = 0
    hero.fainted = FAINT_SECONDS
    hero.down = 0
    say('fainted', pal().species)
  }

  // O golpe mais forte que já recarregou.
  function castMove() {
    const id = clockTime >= nextMove && movesOf(pal()).find((one) => waitFor(one) === 0)
    if (!id) return
    const { el, power } = MOVES[id]
    const damage = strike((attackPower() * power) / MOVE_DIVISOR, [el])
    readyAt.set(`${save.active}:${id}`, clockTime + moveWait(pal(), id))
    nextMove = clockTime + MOVE_GAP
    wound(target, damage)
    blasts.push({ from: { x: hero.x, y: hero.y }, target, el, t: 0 })
    float({ x: target.x + 16, y: target.y - 12 }, `-${damage}`, '#ffd84a')
  }

  // Um chefe usa os golpes dele como um Pal do jogador, cada um com a sua recarga. Os primeiros vêm aos poucos, e não todos no começo.
  function bossMove(foe) {
    const moves = movesOf(foe)
    foe.ready ??= Object.fromEntries(moves.map((id, n) => [id, clockTime + (moveWait(foe, id) * (n + 1)) / (moves.length + 1)]))
    const id = clockTime >= (foe.nextMove ?? 0) && moves.find((one) => clockTime >= foe.ready[one])
    if (!id) return false
    const { el, power } = MOVES[id]
    foe.ready[id] = clockTime + moveWait(foe, id)
    foe.nextMove = clockTime + MOVE_GAP
    blasts.push({ from: { x: foe.x, y: foe.y }, target: hero, el, t: 0 })
    hurt(suffer((wildAttack(foe) * underLevel(foe, pal()) * power * BOSS_MOVE) / MOVE_DIVISOR, [el]), '#ffb03a')
    return true
  }

  function heroStep(dt) {
    if (party?.out) {
      Object.assign(hero, { fainted: 1, moving: false, down: hero.down + dt })
      return
    }
    if (battle && !battle.won && battle.left <= 0) return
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
    if (alive.length === 0 || (leaving && !inFight())) { // de saída, não começa outra luta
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
      const damage = strike(attackPower(), SPECIES[pal().species].el)
      hero.cooldown = hitEvery(pal())
      hero.lunge = 0.2
      wound(target, damage)
      float(target, `-${damage}`, '#ffffff')
    }
    if (target.hp > 0) castMove()
    if (target.hp <= 0) {
      defeat(target)
      return
    }
    target.cooldown -= dt
    if (target.boss && bossMove(target)) return
    if (target.cooldown <= 0) {
      const damage = suffer(wildAttack(target) * (target.boss ? underLevel(target, pal()) : 1), SPECIES[target.species].el)
      target.cooldown = FOE_HIT
      target.lunge = 0.2
      hurt(damage)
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

  // O lugar do companheiro é o fim da fila: atrás do jogador na caçada e, na base, atrás do Pal em campo, que lá segue o jogador.
  function petSpot() {
    const [front, back] = save.base ? [trainer, hero] : [hero, trainer]
    const room = save.base ? BASE.yard : FIELD
    const away = dist(front, back)
    const [dx, dy] = away > 1 ? [(back.x - front.x) / away, (back.y - front.y) / away] : [-1, 0]
    return { x: clamp(back.x + dx * PET_GAP, room.x, room.x + room.w), y: clamp(back.y + dy * PET_GAP, room.y, room.y + room.h) }
  }
  function petStep(dt) {
    if (!petNow()) return
    const spot = petSpot()
    const away = dist(petAt, spot)
    if (away > (petAt.moving ? 4 : 22)) walk(petAt, spot, (save.base ? TRAINER_SPEED : heroSpeed()) * Math.min(2, Math.max(0.7, away / 30)), dt)
    else if (petAt.moving) {
      petAt.moving = false
      face(petAt, save.base ? hero : trainer)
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
    if (!battle && !run()) tally('seen')
  }

  function resolveThrow(t) {
    const w = t.target
    if (w.person) {
      resolveLeader(t)
      return
    }
    w.gone = true // cada Pal só recebe uma esfera: se ela falha, ele foge
    const caught = random() < captureChance(w.species, t.sphere, w.boss && battle?.foe.catch, w.kind)
    bursts.push({ x: w.x, y: w.y, sphere: t.sphere, caught, species: w.species, kind: w.kind, boss: w.boss, dir: w.x < trainer.x ? 'left' : 'right', t: 0 })
    if (w.boss && battle) battle.spoils.caught = caught
    if (!caught) {
      say('escaped', w.species)
      if (random() * 100 < bonus.sphere) { // efígie de Lunaris: a esfera volta para a mochila
        save.spheres[t.sphere] += 1
        float(w, '↩', '#7cc4ff')
      }
      return
    }
    session.captured += 1
    if (!battle && !run()) tally('captured')
    if (w.kind === 'lucky') session.luckyCaught += 1
    // Efígie de Yakumo: cada talento pode ter um segundo sorteio, e fica o melhor.
    const again = rollTalents(random)
    keep({ ...w, iv: w.iv.map((value, n) => (random() * 100 < bonus.talent ? Math.max(value, again[n]) : value)) })
  }

  function resolveLeader({ target: w, sphere }) {
    const caught = random() < captureChance(w.species, sphere, GUEST_CATCH[battle.foe.grade])
    bursts.push({ x: w.x, y: w.y, sphere, caught, person: w.person, dir: w.x < trainer.x ? 'left' : 'right', t: 0 })
    wilds.forEach((one) => { one.gone = true }) // o parceiro vai junto com ele
    battle.spoils.caught = caught
    say(caught ? 'guestJoined' : 'guestFled', save.trainer, w.person)
    if (caught) save.guests = { ...save.guests, [w.person]: 1 }
    else if (random() * 100 < bonus.sphere) {
      save.spheres[sphere] += 1
      float(w, '↩', '#7cc4ff')
    }
  }

  // Chance de uma esfera capturar. base é a de um chefe; sem ela, vale a da raridade da espécie. O Lucky é mais difícil.
  function captureChance(species, sphere, base, kind) {
    const boost = Math.max(save.boosts.capture > 0 ? CAPTURE_BOOST : 1, save.boosts.champion > 0 ? CHAMPION.capture : 1)
    const start = !base && captures() < NEWCOMER.until ? NEWCOMER.times : 1
    return Math.min(CATCH_MAX, (base || catchRate(species)) * start * SPHERES[sphere].strength * (1 + bonus.catch / 100) * boost) * (kind === 'lucky' ? LUCKY.catch : 1)
  }

  // Um item de presente: { kind, ... } (backend/idle/admin.js). O que o jogo não conhece é ignorado.
  function receiveItem({ kind, id, amount, species, level, lucky, until, times, traded, made, plus, xp, iv, born }) {
    if (kind === 'thief') Object.assign(save, { thief: Math.min(until, thiefEnd(now())), thiefTimes: times ?? 1 })
    if (kind === 'coins' || kind === 'doge') save[kind] = Math.min(1e12, save[kind] + amount)
    else if (kind === 'orb') save.orbs += amount
    else if (kind === 'token') save.tokens = Math.min(TOKEN_MAX, save.tokens + amount)
    else if (kind === 'sphere' && Object.hasOwn(SPHERES, id)) save.spheres[id] = Math.min(1e6, (save.spheres[id] ?? 0) + amount)
    else if (kind === 'potion' && Object.hasOwn(POTION_COSTS, id)) save.potions[id] = Math.min(1e6, (save.potions[id] ?? 0) + amount)
    else if (kind === 'skin' && isSkin(id)) save.skins = loadSkins([...save.skins, id]) // repetida, não muda nada
    else if (kind === 'gear' && pieceOf(id)) addGear(id, amount)
    else if (kind === 'egg' && EGG_KEYS.includes(id)) addEgg(id, amount)
    else if (kind === 'material' && Object.hasOwn(MATERIALS, id)) addMaterial(id, amount)
    else if (kind === 'stolen' && save.mats[id]) spend({ [id]: 1 }, Math.min(save.mats[id], amount))
    else if (kind === 'boost' && BOOST_EFFECTS.includes(id)) save.boosts[id] = Math.min(1e12, save.boosts[id] + amount * 60)
    else if (kind === 'pal' && traded && Object.hasOwn(SPECIES, species)) keep({ species, level, iv, kind: lucky ? 'lucky' : undefined, gift: made ? 'made' : 'bought', plus: loadPlus(plus), xp, born })
    else if (kind === 'pal' && Object.hasOwn(SPECIES, species)) {
      const { iv, kind: look } = makeWild({ species, level, kind: lucky && SPECIES[species].floor[2] > 0 ? 'lucky' : undefined })
      keep({ species, level, iv, kind: look, gift: true })
    }
  }

  // Lugares que dá para abrir: vagas livres e os comuns da caixa, que saem para dar lugar a um presente ou Lucky.
  function roomFor(n) {
    const free = TEAM_MAX - save.team.length + Math.max(0, spaceOf(save, 'box') - save.box.length)
    return free >= n || free + save.box.filter((p) => !p.kind && !p.kept && p.id !== save.pet).length >= n
  }

  // O Pal passa a ser do jogador. gift: veio do admin, de um ovo ('hatched') ou do mercado ('bought'), então vai para a coleção e não se
  // perde. O do mercado e o criado pelo admin ('made') não contam como captura, só como espécie que a pessoa tem.
  function keep({ species, level, iv, kind, gift, boss, plus, xp = 0, born = level }) {
    const ready = gift === 'bought' || gift === 'made'
    const news = typeof gift === 'string' && gift !== 'made' ? gift : 'gifted'
    const before = save.caught[species] ?? 0
    save.caught[species] = ready ? Math.max(before, [...save.team, ...save.box].filter((p) => p.species === species).length + 1) : before + 1
    if (before < save.caught[species] && save.caught[species] === MIMOG_AT) say('effigyFound', save.trainer, 'mimog') // vem com a primeira medalha
    save.seen[species] = Math.max(save.seen[species] ?? 0, 1)
    if (kind === 'lucky' && !ready) save.lucky[species] = (save.lucky[species] ?? 0) + 1
    const caught = { id: nextId++, species, level, xp, iv, born, ...(plus && { plus }), ...(kind === 'lucky' && { kind }) }
    const how = { boss, fresh: before === 0 }
    const chosen = !gift && runs('autoKeep') && keepsPal(caught, save.keep, how)
    if (gift || chosen || isHuman(species)) caught.kept = true // humano vai para a coleção, e só sai se a pessoa quiser
    const stored = gift ? news : chosen ? 'autoKept' : 'stored'
    caught.hp = lifeMax(caught)
    if (save.team.length < TEAM_MAX) {
      save.team = bySlot([...save.team, { ...caught, slot: freeSlot(save.team) }])
      say(gift ? news : 'captured', species)
    } else if (runs('autoSell') && !caught.kept && autoSells(caught, how)) {
      const coins = valueOf(caught)
      save.coins = Math.min(1e12, save.coins + coins)
      save.sold = { n: save.sold.n + 1, coins: save.sold.coins + coins }
      session.coins += coins
      say('autoSold', species, coins)
    } else if (save.box.length < spaceOf(save, 'box')) {
      save.box = [...save.box, caught]
      say(stored, species)
    } else if ((caught.kept || kind === 'lucky') && save.box.some((p) => !p.kind && !p.kept && p.id !== save.pet)) {
      // Um Lucky, um presente ou um escolhido pela Auto Coleção não se perde por falta de espaço: sai da caixa o comum de nível mais baixo.
      const out = save.box.filter((p) => !p.kind && !p.kept && p.id !== save.pet).reduce((a, b) => (b.level < a.level ? b : a))
      save.box = [...save.box.filter((p) => p !== out), caught]
      say(stored, species)
    } else say('released', species) // depósito cheio: vale para a Palpédia e o bônus, mas o Pal não fica
  }

  function launch(target) {
    const { sphere } = save // só a ativa: sem ela, não joga outra no lugar
    if (!target || !save.spheres[sphere]) return false
    save.spheres[sphere] -= 1
    track('throw')
    face(trainer, target)
    target.targeted = true
    throws.push({ target, sphere, from: { x: trainer.x, y: trainer.y - 40 }, t: 0, spin: 0 })
    return true
  }

  function buySpheres(id) {
    if (!COIN_SPHERES.includes(id)) return false
    const cost = SPHERES[id].cost * SPHERE_PACK
    if (save.coins < cost) return false
    save.coins -= cost
    save.spheres[id] = (save.spheres[id] ?? 0) + SPHERE_PACK
    return true
  }

  // Só entra quando a esfera ativa acaba. Compra a quantidade pedida, ou o que o dinheiro der. A que não se vende por moedas não é reposta.
  function restock() {
    if (!COIN_SPHERES.includes(save.sphere)) return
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
    if (run() || !Object.hasOwn(POTIONS, id) || !save.potions[id] || !save.active || hero.hp <= 0 || hero.hp >= maxHp()) return false
    const before = hero.hp
    hero.hp = Math.min(maxHp(), before + Math.round(maxHp() * POTIONS[id].heal * (1 + bonus.potion / 100)))
    save.potions[id] -= 1
    track('potion')
    float(hero, `+${hero.hp - before}`, '#7ee89a')
    return true
  }

  function dropGear(key, amount) {
    save.gear = { ...save.gear, [key]: save.gear[key] - amount }
    if (save.gear[key] === 0) {
      delete save.gear[key]
      save.newGear = save.newGear.filter((one) => one !== key)
    }
  }

  function sell(key, amount) {
    dropGear(key, amount)
    save.coins = Math.min(1e12, save.coins + priceOf(key) * amount)
  }

  const speciesOf = (id) => [...save.team, ...save.box].find((p) => p.id === id)?.species

  const freeBodies = () => (run() ? [] : wilds).filter((w) => w.dead && !w.targeted && w.kind !== 'predator' && !(w.boss && !battle?.foe.catch))

  // Um eixo por vez, para deslizar ao encostar na cerca, nas bancadas, no baú, no armário ou na incubadora.
  function trainerMove(axis, by) {
    const { yard } = BASE
    const blocked = (p) => FURNITURE.some(({ x, y, half }) => Math.abs(p.x - x) < half.x && Math.abs(p.y - y) < half.y)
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
    blasts.forEach((b) => { b.t += dt / BLAST_SECONDS })
    blasts = blasts.filter((b) => b.t < 1)
    floats.forEach((f) => { f.life -= dt; f.y -= 18 * dt })
    floats = floats.filter((f) => f.life > 0)
  }

  // Na base a caçada fica parada, e o tempo dos boosts também.
  function step(dt) {
    if (save.base) {
      baseStep(dt)
      petStep(dt)
      stepGuests(guests, dt, { yard: BASE.yard, boxes: FURNITURE, random, walk })
      fadeFloats(dt)
      if (returnIn > 0) {
        returnIn = Math.max(0, returnIn - dt)
        if (returnIn === 0) goBack()
      }
      return
    }
    clockTime += dt
    session.seconds += dt
    baseLock = Math.max(0, baseLock - dt)
    if (save.boosts.lucky > 0) sureStep(dt)
    for (const id of BOOST_EFFECTS) save.boosts[id] = Math.max(0, save.boosts[id] - dt / (1 + bonus.boost / 100))
    spawnIn -= dt
    if (battle) battleStep(dt)
    if (run()) run().time += dt
    if (save.base) return
    if (party) partyStep(dt)
    if (save.base) return
    if (!battle && spawnIn <= 0 && wilds.filter((w) => !w.dead).length < MAX_WILDS) {
      bring()
      spawnIn = run() ? DUNGEON_SPAWN : SPAWN_EVERY
    }
    heroStep(dt)
    if (save.base) return
    if (save.autoPotion && hero.hp <= maxHp() * (save.potionAt / 100)) drink(save.potion)
    trainerStep(dt)
    petStep(dt)
    wilds.forEach((w) => wildStep(w, dt))
    if (battle?.leader) leaderStep(dt)
    if (party) allyStep(dt)
    wilds.forEach(notice)
    spread()
    // Contra um chefe a esfera é escolha do jogador: a captura automática fica parada.
    if (runs('auto') && !battle && throws.every((t) => t.t >= 1)) launch(freeBodies()[0])
    if (runs('restock') && !save.spheres[save.sphere]) restock()
    if (save.restockPotion && !save.potions[save.potion]) restockPotion()
    if (runs('autoTravel') && !battle && !run()) travelStep(dt)
    throws.forEach((t) => {
      if (t.t >= 1) t.spin += dt
      else t.t = Math.min(1, t.t + dt / 0.5)
      if (t.t >= 1) t.target.caged = true // some do mapa: está dentro da esfera
      if (t.spin >= SPIN_SECONDS) resolveThrow(t)
    })
    throws = throws.filter((t) => t.spin < SPIN_SECONDS)
    bursts.forEach((b) => { b.t += dt / BURST_SECONDS })
    bursts = bursts.filter((b) => b.t < 1)
    wilds = wilds.filter((w) => !w.gone)
    fadeFloats(dt)
    // Vencido um chefe, ainda espera o tempo de capturar.
    if (leaving && !battle?.won && !held()) {
      if (leaving === 'base') enterBase()
      else enterHunt(leaving)
    }
  }

  if (save.active) {
    // Fechou com o Pal em campo caído: segue o próximo, ou a base.
    if (hero.hp <= 0) {
      const next = nextStanding()
      if (next) save.active = next.id
      else {
        healTeam()
        save.dungeon.run = null
        save.base = true
        save.at = null
      }
    }
    if (save.base) enterBase(save.at ?? undefined)
    else resetScene(save.at ?? undefined)
    renewMissions()
    renewDungeon()
  }
  publish()

  return {
    subscribe(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    getSnapshot: () => snapshot,
    getScene: () => ({ hero, trainer, pet: petNow() && { at: petAt, species: petNow().species, kind: lookOf(petNow()) }, avatar: save.trainer, look: dressed, title: save.title, leader: battle?.leader && { ...battle.leader, id: LEADERS[battle.foe.leader].id }, wilds, throws, bursts, floats, blasts, active: pal()?.species, kind: lookNow(), allies: party ? party.others.filter(({ gone }) => !gone) : [], guests: save.base ? guests : [], hunt: place(), sky: skyOf(now()), maxHp: save.active ? maxHp() : 1 }),
    persist,
    tick(seconds) {
      if (!save.active) return
      pending = Math.min(MAX_CATCHUP, pending + seconds)
      if (pending < STEP) return
      renewMissions()
      renewDungeon()
      if (save.bless.tier > 0 && save.bless.until <= now()) {
        save.bless = { ...newBless(), day: save.bless.day }
        redress()
      }
      if (counted !== timed()) redress() // um começou ou acabou
      if (omen && omen.at <= now()) tellOmen()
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
      dressed = dress()
      save.active = nextId++
      const first = { id: save.active, species: id, level: STARTER_LEVEL, xp: 0, iv: rollTalents(random), slot: 0, born: 1 } // born: não vale mais na venda por isso
      save.team = [{ ...first, hp: maxHpOf(first) }]
      save.caught = { [id]: 1 }
      save.seen = { [id]: 1 }
      renewMissions()
      resetScene()
      commit()
    },
    // Veste uma peça da mochila. Sem peça, esvazia a vaga.
    wear(slot, key) {
      if (!SLOTS.includes(slot) || !save.active || key === save.worn[slot]) return
      if (key && !canWear(save, slot, key)) return
      save.worn = Object.fromEntries(SLOTS.map((one) => [one, one === slot ? key : save.worn[one]]).filter(([, worn]) => worn))
      redress()
      commit()
    },
    seeGear() {
      freshGear = 0
      publish()
    },
    // Tira o "Novo" de uma peça ou, sem dizer qual, de todas.
    seePiece(key) {
      if (key ? !save.newGear.includes(key) : save.newGear.length === 0) return
      save.newGear = key ? save.newGear.filter((one) => one !== key) : []
      commit()
    },
    // Vende exemplares que não estão vestidos.
    sellGear(key, amount = 1) {
      if (!pieceOf(key) || !Number.isInteger(amount) || amount < 1 || spareOf(save, key) < amount) return
      sell(key, amount)
      commit()
    },
    // Vende os repetidos de tudo (extraOf). Das lendárias, só um a um.
    sellExtras() {
      for (const key of Object.keys(save.gear)) if (pieceOf(key).rarity < 4 && extraOf(save, key) > 0) sell(key, extraOf(save, key))
      commit()
    },
    sellMaterial(id, amount) {
      if (!Object.hasOwn(MATERIALS, id) || !Number.isInteger(amount) || amount < 1 || (save.mats[id] ?? 0) < amount) return
      spend({ [id]: 1 }, amount)
      save.coins = Math.min(1e12, save.coins + MATERIALS[id].price * amount)
      commit()
    },
    // Na bancada de criação, só na base. Devolvem se deu certo.
    craft(key) {
      if (!save.base || !canCraft(save, key)) return false
      const { needs, from, coins } = recipeOf(key)
      save.coins -= coins
      spend(needs, 1)
      if (from) dropGear(from, 1)
      addGear(key)
      commit()
      return true
    },
    craftMaterial(id, times) {
      if (!save.base || !Number.isInteger(times) || times < 1 || timesFor(save.mats, id) < times) return false
      spend(MADE[id].needs, times)
      addMaterial(id, MADE[id].gives * times)
      commit()
      return true
    },
    buySkin(id) {
      const price = SKIN_PRICES[id]
      if (!price || save.skins.includes(id) || save[price.coin] < price.cost) return
      save[price.coin] -= price.cost
      save.skins = loadSkins([...save.skins, id])
      commit()
    },
    // A loja de Orbes (orbRules.js). Devolve se comprou.
    buyGood(id) {
      const good = Object.hasOwn(ORB_GOODS, id) ? ORB_GOODS[id] : null
      if (!good || save.orbs < good.cost || (good.weekly && save.supply >= supplyWeek(now()))) return false
      save.orbs -= good.cost
      save.orders = { ...save.orders, [id]: (save.orders[id] ?? 0) + 1 }
      if (good.weekly) save.supply = supplyWeek(now())
      if (good.days) {
        save.vip = vipAfter(save.vip, good.days, now())
        if (save.autoReturn && rescued && save.base && returnIn === 0) returnIn = RETURN_SECONDS // o Voltar à caçada, que estava parado, retoma
      }
      good.items?.forEach(receiveItem)
      redress()
      commit()
      return true
    },
    // A skin em uso. Vazio, nenhuma: volta a aparecer a roupa vestida.
    setSkin(id) {
      if (id && !mayWear(save, now(), id)) return
      const look = { ...save.look, costume: id }
      if (!id) delete look.costume
      save.look = look
      redress()
      commit()
    },
    // A skin de todos os Pals comuns de uma espécie. on: false tira, e eles voltam ao desenho de sempre.
    setPalSkin(id, on) {
      if (!isPalSkin(id) || !save.skins.includes(id)) return
      const { species } = PAL_SKINS[id]
      const worn = { ...save.palWorn, [species]: id }
      if (!on) delete worn[species]
      save.palWorn = worn
      commit()
    },
    // Escolhe um Pal do depósito como companheiro. Sem id, tira o de agora.
    setPet(id) {
      const found = save.box.find((p) => p.id === id)
      if (id !== undefined && (!found || isHuman(found.species))) return
      const before = petNow()
      save.pet = found ? id : null
      if (!before) Object.assign(petAt, petSpot(), { dir: trainer.dir, moving: false })
      commit()
    },
    // Com a skin, quais peças aparecem por cima dela (OVER, em look.js), e se alguma aparece. Só o desenho muda.
    setOver(parts) {
      save.look = cleanLook({ ...save.look, over: parts.join('_') || 'none' })
      redress()
      commit()
    },
    setBare(bare) {
      save.look = cleanLook({ ...save.look, bare: bare ? 'yes' : undefined })
      redress()
      commit()
    },
    // O título que aparece em cima da cabeça. Vazio, nenhum.
    setTitle(id) {
      if (id && !isSpecial(id) && !earnedTitles(save.dungeon.record, save.leaders).some((title) => title.id === id)) return
      save.title = id
      commit()
    },
    seeRaids() {
      save.raidTold = true
      commit()
    },
    finishTour() {
      save.tour = true
      commit()
    },
    setActive(id) {
      if (id === save.active || !save.team.some((p) => p.id === id && p.hp > 0 && !isHuman(p.species))) return
      field(id)
      commit()
    },
    // Escolhe os golpes de um Pal, da equipe ou do depósito.
    toggleMove(id, move) {
      const found = [...save.team, ...save.box].find((p) => p.id === id)
      if (!found || !learnedMoves(found).includes(move)) return
      const moves = toggleMove(found, move)
      const change = (p) => (p === found ? { ...p, moves: moves.length > 0 ? moves : undefined } : p)
      save.team = save.team.map(change)
      save.box = save.box.map(change)
      commit()
    },
    whyNot,
    // Começa uma luta (o formato está em partyRules.js). group, para lutar com amigos: { day, others: [{ nick, trainer, look, species, kind, level }] }.
    fight(foe, group) {
      if (whyNot(foe)) return false
      party = group ? { size: group.others.length + 1, day: group.day, out: false, over: 0, mine: {}, others: [] } : null
      lastReport = null
      begin(foe)
      if (party) {
        party.others = group.others.map((ally, n) => ({
          ...ally, hp: 100, out: false, gone: false, totals: {},
          pal: { x: hero.x + BEHIND[n].x, y: hero.y + BEHIND[n].y, dir: 'right', moving: false, lunge: 0, down: 0 },
          person: { x: hero.x + BEHIND[n].x - 46, y: hero.y + BEHIND[n].y - 6, dir: 'right', moving: false },
        }))
      }
      commit()
      return true
    },
    card: () => (save.active ? cardOf() : null),
    // O que os outros do grupo precisam saber desta pessoa. Depois do fim, devolve uma vez o último relato, e então null.
    partyReport() {
      if (party) return report()
      const last = lastReport
      lastReport = null
      return last
    },
    // Notícias de um amigo: { species, kind, level, hp, out, gone, totals }. Os totais só crescem.
    partyUpdate(nick, { totals = {}, ...news }) {
      const ally = party?.others.find((one) => one.nick === nick)
      if (!ally) return
      if (news.species && !Object.hasOwn(SPECIES, news.species)) delete news.species
      if (news.out && !ally.out) ally.pal.down = 0
      Object.assign(ally, news)
      for (const [key, total] of Object.entries(totals)) {
        const more = total - (ally.totals[key] ?? 0)
        if (!(more > 0)) continue
        ally.totals[key] = total
        ally.pal.lunge = 0.2
        const wild = wilds.find((w) => w.pool === key && !w.dead)
        if (wild) float({ x: wild.x - 18, y: wild.y + 8 }, `-${more}`, '#9fd8ff')
      }
    },
    // Reduz o dano do golpe que o líder acabou de mandar usar.
    dodge() {
      if (!battle?.order || battle.order.dodged) return
      battle.order.dodged = true
      float({ x: hero.x, y: hero.y - 10 }, '↶', '#7cc4ff')
      publish()
    },
    // Desiste da descida: fica com o que já ganhou e volta para a base.
    leaveDungeon() {
      if (!run()) return
      endRun(false)
      enterBase()
      commit()
    },
    chanceOf: captureChance,
    // Pega o presente do dia. Devolve se havia um.
    takeGift() {
      const today = claimDayOf(now())
      if (!save.active || !giftReady(save.gift, today)) return false
      save.gift = nextGift(save.gift, today)
      const got = rewardOf(GIFT_DAYS[save.gift.step - 1], save.level).map(giveReward)
      showEggs(got)
      commit()
      return true
    },
    // Resgata o prêmio de uma missão completa.
    claim(id) {
      const mission = missions.find((one) => one.id === id)
      const got = mission && pay(mission)
      if (!got) return
      showEggs(got)
      commit()
    },
    // Tudo o que já está completo, de uma vez. As diárias vêm antes: contam para uma das semanais.
    claimAll() {
      const got = missions.flatMap((mission) => pay(mission) ?? [])
      if (got.length === 0) return
      showEggs(got)
      commit()
    },
    // Põe um ovo em uma vaga livre da incubadora.
    incubate(slot, egg) {
      if (!EGG_KEYS.includes(egg) || !save.eggs[egg] || save.nests[slot] !== null) return
      const { [egg]: count, ...others } = save.eggs
      save.eggs = count > 1 ? { ...others, [egg]: count - 1 } : others
      setNest(slot, { egg, until: now() + hatchTime(egg) })
      commit()
    },
    // Choca o ovo que já está pronto. O Pal vai para a coleção, ou para o time se houver vaga.
    hatchEgg(slot) {
      const nest = save.nests[slot]
      if (!nest || nest.until > now() || !roomFor(1)) return
      const born = hatch(nest.egg, random)
      setNest(slot, null)
      keep({ ...born, gift: 'hatched' })
      inbox = [...inbox, { id: `egg${nextId++}`, items: [{ kind: 'pal', species: born.species, level: born.level }], noteKey: 'eggHatched' }]
      commit()
    },
    // Sorteia uma bênção, no lugar da que houver: a primeira do dia é grátis.
    drawBless() {
      const cost = costNow(save.bless, now())
      if (!save.active || save.doge < cost) return
      save.doge -= cost
      save.bless = { ...drawBless(random), day: claimDayOf(now()), until: now() + BLESS_MS }
      redress()
      commit()
    },
    // Sacrifica Pals da caixa, todos da mesma espécie, e gira a roleta. Vale na hora, para fechar a janela não desfazer um
    // resultado ruim; wait é quanto a roleta leva para parar, e só aí o efeito começa. Devolve o que saiu, ou null.
    sacrifice(ids, wait = 0) {
      const heads = Array.isArray(ids) ? save.box.filter((p) => ids.includes(p.id) && canOffer(p) && p.id !== save.pet) : []
      if (!save.active || heads.length !== ids?.length || heads.length < HEADS_MIN || heads.length > HEADS_MAX || heads.some((p) => p.species !== heads[0].species)) return null
      if (omen) tellOmen()
      const before = save.ritual
      const got = spinWheel(heads[0].species, heads.length, random)
      save.box = save.box.filter((p) => !heads.includes(p))
      omen = { at: now() + wait, key: `sac_${got.outcome}`, value: got.item && [got.amount, got.item], before }
      if (got.item) addMaterial(got.item, got.amount)
      else save.ritual = struck(save.ritual, got.outcome, now(), wait)
      redress()
      commit()
      return got
    },
    // Entrega à estátua as efígies de um tipo que derem para subir de nível.
    offer(id) {
      if (!EFFIGY_IDS.includes(id)) return
      const { level, cost } = offerOf(save, id)
      if (cost === 0) return
      if (id !== 'mimog') save.effigies = { ...save.effigies, [id]: save.effigies[id] - cost }
      save.statue = { ...save.statue, [id]: level }
      redress()
      commit()
    },
    // Abre a próxima vaga, com Dogecoins.
    unlockNest() {
      const cost = NEST_COSTS[save.nests.length]
      if (cost === undefined || save.doge < cost) return
      save.doge -= cost
      save.nests = [...save.nests, null]
      commit()
    },
    goBase() {
      if (!save.active || save.base || run() || waitFight('base')) return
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
    // Põe um Pal em uma casa do PvP (kind 'arena') ou em um posto da base ('guard'). Sem id, esvazia. Cada Pal ocupa um lugar só.
    place(kind, spot, id) {
      if (!PLACES[kind]?.includes(spot)) return
      const others = Object.fromEntries(Object.entries(save[kind]).filter(([place, one]) => place !== spot && one !== id))
      if (id !== undefined) {
        if (![...save.team, ...save.box].some((p) => p.id === id)) return
        if (kind === 'arena' && (isHuman(speciesOf(id)) || boardOf({ ...save, arena: others }).length >= ARENA_TEAM)) return
        if (kind === 'guard' && isHuman(speciesOf(id)) && Object.values(others).filter((one) => isHuman(speciesOf(one))).length >= DEFENDERS_MAX) return
        others[spot] = id
      }
      save[kind] = others
      commit()
    },
    // Leva quem está em um lugar para outro. Se houver alguém lá, os dois trocam.
    swapPlace(kind, from, to) {
      const { [from]: moved, [to]: other, ...rest } = save[kind] ?? {}
      if (from === to || moved === undefined || !PLACES[kind]?.includes(to)) return
      save[kind] = { ...rest, [to]: moved, ...(other !== undefined && { [from]: other }) }
      commit()
    },
    // Preenche com os Pals mais fortes.
    autoPlace(kind) {
      let humans = 0
      const fits = ({ pal: { species } }) => !isHuman(species) || (kind === 'guard' && (humans += 1) <= DEFENDERS_MAX)
      const strongest = byPower(save).filter(fits).map(({ pal: one }) => one.id)
      save[kind] = Object.fromEntries(AUTO[kind].slice(0, strongest.length).map((spot, n) => [spot, strongest[n]]))
      commit()
    },
    // Sobe um nível do muro, da torre ou do cofre da base.
    upgradeFort(id) {
      if (!FORT.includes(id) || save.level < RAID_LEVEL || !canUpgrade(save, id)) return
      const level = fortLevel(save, id)
      const { needs, coins } = fortCost(id, level)
      save.coins -= coins
      spend(needs, 1)
      save.fort = { ...save.fort, [id]: level + 1 }
      commit()
    },
    // Aumenta o depósito ('box'), na base.
    expand(id) {
      if (!save.base || !SPACES.includes(id) || !canExpand(save, id)) return
      const level = spaceLevel(save, id)
      const { needs, coins } = spaceCost(id, level)
      save.coins -= coins
      spend(needs, 1)
      save.space = { ...save.space, [id]: level + 1 }
      commit()
    },
    // Presentes na ordem em que foram dados. Os que já entraram são pulados; se faltar lugar, esperam.
    receive(gifts) {
      if (!save.active) return
      const before = save.giftId
      for (const { id, items, note, source } of gifts) {
        if (id <= save.giftId) continue
        if (!roomFor(items.filter((item) => item.kind === 'pal').length)) break
        items.forEach(receiveItem)
        save.giftId = id
        inbox = [...inbox, source ? { id, items, noteKey: source, value: note } : { id, items, note }]
      }
      if (save.giftId !== before) commit()
    },
    setEvents(list) {
      events = list
      redress()
      publish()
    },
    setVote(at, count = 0) {
      voteAt = at
      voteCount = count
      publish()
    },
    setPvp(next) {
      if (!next || !save.active) return
      pvp = next
      countPvp()
      publish()
    },
    // next: { level, perks }, ou null sem guilda.
    setGuild(next) {
      if (JSON.stringify(next ?? null) === JSON.stringify(guild)) return
      guild = next ?? null
      bonus = allBonuses()
      publish()
    },
    // Um negócio no Mercado Clandestino ou na guilda: tira Pals do depósito e soma (ou desconta) moedas, Dogecoins e Orbes. Devolve como desfazer, para
    // quando o servidor recusar, ou null se não der.
    trade({ ids = [], coins = 0, doge = 0, orbs = 0 }) {
      const wanted = new Set(ids)
      const out = save.box.filter((p) => wanted.has(p.id) && !isAway(p.id) && p.id !== save.pet)
      if (!save.active || out.length !== ids.length || save.coins + coins < 0 || save.doge + doge < 0 || save.orbs + orbs < 0) return null
      const before = save.box
      const move = (sign) => {
        save.coins = Math.min(1e12, save.coins + sign * coins)
        save.doge = Math.min(1e12, save.doge + sign * doge)
        save.orbs = Math.min(1e9, save.orbs + sign * orbs)
      }
      save.box = before.filter((p) => !wanted.has(p.id))
      move(1)
      commit()
      return () => {
        // Cada um volta para o lugar em que estava; quem chegou nesse meio-tempo fica no fim.
        const now_ = new Map(save.box.map((p) => [p.id, p]))
        const old = new Set(before.map((p) => p.id))
        save.box = [...before.flatMap((p) => (wanted.has(p.id) ? [p] : now_.get(p.id) ?? [])), ...save.box.filter((p) => !old.has(p.id))]
        move(-1)
        commit()
      }
    },
    closeVictory() {
      victory = null
      publish()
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
      if (!found || id === save.active || save.box.length >= spaceOf(save, 'box')) return
      save.team = save.team.filter((p) => p !== found)
      save.box = [...save.box, { ...found, slot: undefined, kept: true }]
      commit()
    },
    // Do depósito para a equipe, também só na base. Sem slot, vai para uma vaga livre; com slot ocupado, os dois
    // trocam: quem estava lá vai para a coleção.
    recruit(id, slot = freeSlot(save.team)) {
      if (!save.base) return
      const found = save.box.find((p) => p.id === id)
      if (!found || isAway(id) || !Number.isInteger(slot) || slot < 0 || slot >= TEAM_MAX) return
      const out = save.team.find((p) => p.slot === slot)
      if (out?.id === save.active) {
        if (found.hp <= 0 || isHuman(found.species)) return
        field(found.id)
      }
      save.box = save.box.filter((p) => p !== found)
      if (out) save.box = [...save.box, { ...out, slot: undefined, kept: true }]
      save.team = bySlot([...save.team.filter((p) => p !== out), { ...found, slot }])
      commit()
    },
    // No depósito, passa o Pal da caixa para a coleção (kept) ou de volta.
    collect(id, kept) {
      if (!save.box.some((p) => p.id === id) || isAway(id)) return
      save.box = save.box.map((p) => (p.id === id ? { ...p, kept: kept ? true : undefined } : p))
      commit()
    },
    // Manda embora um humano do depósito, sem receber nada.
    dismiss(id) {
      if (!save.box.some((p) => p.id === id && isHuman(p.species)) || isAway(id)) return
      save.box = save.box.filter((p) => p.id !== id)
      commit()
    },
    // Manda um esquadrão da coleção a um acampamento. O resultado é sorteado já, e a pessoa só o vê na volta.
    sendSquad(id, ids) {
      const camp = campOf(id)
      const pals = Array.isArray(ids) ? save.box.filter((p) => ids.includes(p.id) && p.kept && !isAway(p.id)) : []
      const { wins = 0, until = 0 } = save.camps[id] ?? {}
      if (!camp || save.level < camp.open || until > 0 || pals.length === 0 || pals.length !== ids.length || pals.length > SQUAD) return
      if (Object.values(save.camps).filter((one) => one.until > 0).length >= CAMPS_AT_ONCE) return
      const won = random() < campChance(id, wins, pals, save.caught, skyOf(now())) ? 1 : 0
      save.camps = { ...save.camps, [id]: { wins, until: now() + CAMP_MS, won, pals: pals.map((p) => p.id) } }
      commit()
    },
    // Recebe um esquadrão que voltou.
    meetSquad(id) {
      const camp = save.camps[id]
      if (!(camp?.until > 0) || camp.until > now()) return
      const items = campPrize(id, camp.wins, camp.won).map(giveReward)
      const wins = camp.wins + camp.won
      const others = Object.fromEntries(Object.entries(save.camps).filter(([one]) => one !== id))
      save.camps = wins > 0 ? { ...others, [id]: { wins, until: 0, won: 0, pals: [] } } : others
      inbox = [...inbox, { id: `camp${nextId++}`, items, noteKey: camp.won ? 'campWon' : 'campLost', value: id }]
      commit()
    },
    // Vai para a área, ou volta da base para ela.
    setHunt(id) {
      if (!save.active || run() || !Object.hasOwn(HUNTS, id) || (id === save.hunt && !save.base && !battle) || save.level < HUNTS[id].minLevel) return
      // Quem escolhe uma área quer ficar nela.
      if (runs('autoTravel') && id !== save.hunt) {
        save.autoTravel = false
        say('autoTravelOff', save.trainer)
      }
      // Desistir de um chefe, voltando para a mesma área, não espera.
      if (!save.base && id !== save.hunt && waitFight(id)) return
      enterHunt(id)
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
      if (!Object.hasOwn(POTION_COSTS, id) || save.coins < POTION_COSTS[id]) return
      save.coins -= POTION_COSTS[id]
      save.potions[id] = (save.potions[id] ?? 0) + 1
      commit()
    },
    usePotion(id) {
      if (drink(id)) commit()
    },
    // Tira um dos debuffs de tempo, com todo o tempo somado dele. Devolve qual saiu, ou null.
    useSinPotion() {
      const list = debuffs()
      if (!save.active || !save.potions[SIN_POTION] || list.length === 0 || (omen && omen.at > now())) return null
      const id = list[Math.floor(random() * list.length)]
      if (id === 'thief') save.thief = 0
      else save.ritual = { ...save.ritual, [id]: 0, scares: 0 }
      save.potions[SIN_POTION] -= 1
      track('potion')
      say(`sin_${id}`, save.trainer)
      commit()
      return id
    },
    // A poção que a automação usa, e com quantos % de vida.
    setAutoPotion({ potion = save.potion, at = save.potionAt }) {
      if (!Object.hasOwn(POTIONS, potion) || at < POTION_AT.min || at > POTION_AT.max || at % POTION_AT.step !== 0) return
      Object.assign(save, { potion, potionAt: at })
      commit()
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
    // Desta vez fica na base.
    stayAtBase() {
      returnIn = 0
      publish()
    },
    // As áreas abertas, da melhor para a pior para o Pal em campo.
    rankHunts: () => (save.active ? rankHunts(fighter(), about()) : []),
    setKeep(rules) {
      save.keep = loadKeep(rules)
      commit()
    },
    // Manda para a coleção os da caixa que passam nas regras de agora.
    keepMatching() {
      if (!save.box.some((p) => !p.kept && keepsPal(p, save.keep))) return
      save.box = save.box.map((p) => (!p.kept && keepsPal(p, save.keep) ? { ...p, kept: true } : p))
      commit()
    },
    toggle(key) {
      if (!AUTOMATIONS.includes(key) || needsVip(key)) return
      save[key] = !save[key]
      if (key === 'autoReturn') returnIn = save.autoReturn && rescued && save.base ? RETURN_SECONDS : 0
      if (key === 'autoTravel') {
        checkIn = 0
        if (!save.autoTravel && leaving !== 'base') leaving = null // a viagem marcada era dela
      }
      commit()
    },
  }
}

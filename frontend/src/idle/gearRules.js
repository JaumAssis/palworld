import { HUNTS, HUNT_IDS, maxHpOf } from './balance.js'
import { GEAR, MATERIALS } from './gear/gear.js'

// Equipamento e materiais: vagas, raridades, bônus e de onde cada coisa cai. Só regras; o estado é de engine.js.
// Uma peça que o jogador tem é a chave `id_raridade` (katana_2 = Katana rara), e a mochila guarda quantas há de cada uma.
export const SLOTS = ['head', 'neck1', 'neck2', 'shield', 'body', 'under', 'weapon', 'ring1', 'ring2']
export const kindOf = (slot) => slot.replace(/\d$/, '')
export const KINDS = [...new Set(SLOTS.map(kindOf))]
export const RARITIES = ['common', 'uncommon', 'rare', 'epic', 'legendary']
export const COUNT_MAX = 999
export const MATERIAL_MAX = 1e6

// Quanto os bônus crescem em cada raridade.
const GROWTH = [1, 1.15, 1.3, 1.5, 1.8]
const LEVELS = ['cold', 'heat'] // níveis de proteção, e não %: não crescem
const tenth = (n) => Math.round(n * 10) / 10
const cents = (n) => Math.round(n * 100) / 100

const cache = new Map()
// { id, rarity, slot, level, bonus, ... } ou null se a chave não existe.
export function pieceOf(key) {
  if (!cache.has(key)) {
    const [, id, digit] = /^(\w+)_(\d)$/.exec(key) ?? []
    const known = id && Object.hasOwn(GEAR, id) && GEAR[id].rars.includes(Number(digit))
    if (!known) return null
    const { rars, bonus, ...rest } = GEAR[id]
    const grow = rars.length > 1 ? GROWTH[digit] : 1
    const scaled = Object.fromEntries(Object.entries(bonus).map(([stat, value]) => [stat, LEVELS.includes(stat) ? value : Array.isArray(value) ? [value[0], tenth(value[1] * grow)] : tenth(value * grow)]))
    cache.set(key, { ...rest, id, key, rarity: Number(digit), bonus: scaled })
  }
  return cache.get(key)
}

// Todas as chaves que existem, para o catálogo.
export const ALL_GEAR = Object.entries(GEAR).flatMap(([id, { rars }]) => rars.map((r) => `${id}_${r}`))

// A soma de tudo o que está vestido, em % (cold e heat, em níveis: ver climate.js). el e res são por elemento: dano a mais com ele e dano a menos vindo dele.
// others são os bônus que não vêm de peças: os da estátua de Anubis e o do Bless (de potion em diante, só eles dão).
export function totalOf(worn, others = []) {
  const total = { atk: 0, def: 0, hp: 0, coins: 0, loot: 0, catch: 0, cold: 0, heat: 0, el: {}, res: {}, potion: 0, boost: 0, climate: 0, xp: 0, sphere: 0, talent: 0, speed: 0 }
  for (const bonus of [...Object.values(worn).map((key) => pieceOf(key)?.bonus ?? {}), ...others]) {
    for (const [stat, value] of Object.entries(bonus)) {
      if (Array.isArray(value)) total[stat][value[0]] = cents((total[stat][value[0]] ?? 0) + value[1])
      else total[stat] = cents(total[stat] + value)
    }
  }
  return total
}
export const lifeOf = (pal, total) => Math.round(maxHpOf(pal) * (1 + total.hp / 100))

// O id da peça de cada vaga, para desenhar o personagem. Também serve para o que veio de um amigo: o que não existe fica de fora.
export const dressOf = (worn) => Object.fromEntries(SLOTS.filter((slot) => pieceOf(worn?.[slot])?.slot === kindOf(slot)).map((slot) => [slot, pieceOf(worn[slot]).id]))

const usedOf = (worn, key) => Object.values(worn).filter((one) => one === key).length
export const spareOf = ({ gear, worn }, key) => (gear[key] ?? 0) - usedOf(worn, key)
// Pode ir para aquela vaga? Precisa de um exemplar que não esteja em outra.
export const canWear = ({ gear, worn, level }, slot, key) => {
  const piece = pieceOf(key)
  return Boolean(piece) && piece.slot === kindOf(slot) && level >= piece.level && spareOf({ gear, worn }, key) > 0
}
// Repetidos que dá para vender sem fazer falta: fica um, ou dois do que tem duas vagas.
export const extraOf = (state, key) => Math.max(0, Math.min(spareOf(state, key), (state.gear[key] ?? 0) - (['neck', 'ring'].includes(pieceOf(key).slot) ? 2 : 1)))

export const priceOf = (key) => {
  const { level, rarity } = pieceOf(key)
  return Math.round(30 * (level + 5) ** 0.7 * [1, 2, 5, 15, 50][rarity])
}

// ---- De onde caem.
// Cada peça de área sai em AREAS_EACH áreas seguidas, a partir da primeira que combina com o nível dela.
const AREAS_EACH = 4
const pool = Object.fromEntries(HUNT_IDS.map((id) => [id, []]))
const areas = {}
for (const [id, { from, level }] of Object.entries(GEAR)) {
  if (!from.area) continue
  const first = HUNT_IDS.findIndex((hunt) => HUNTS[hunt].minLevel >= level)
  const start = Math.min(first < 0 ? HUNT_IDS.length : first, HUNT_IDS.length - AREAS_EACH)
  areas[id] = HUNT_IDS.slice(start, start + AREAS_EACH)
  areas[id].forEach((hunt) => pool[hunt].push(id))
}
export const areasOf = (id) => areas[id] ?? []
export const gearIn = (hunt) => pool[hunt]
const having = (fits) => Object.keys(GEAR).filter((id) => fits(GEAR[id].from))
const bySpecies = new Map()
for (const id of having((from) => from.species)) bySpecies.set(GEAR[id].from.species, [...(bySpecies.get(GEAR[id].from.species) ?? []), id])
export const gearFrom = (species) => bySpecies.get(species) ?? []

// Chance de cair uma peça a cada selvagem vencido, a cada chefe e a cada baú das Masmorras (que cresce com o andar).
export const AREA_CHANCE = 1 / 450
export const SPECIES_CHANCE = 1 / 1500
export const BOSS_CHANCE = 0.15
export const chestChance = (floor) => 0.05 + 0.002 * floor
// A raridade: quanto cada uma pesa no sorteio, em um selvagem e em um chefe ou baú.
const WILD = [1000, 250, 60, 14, 3]
const BEST = [450, 300, 160, 70, 20]
export const rarityShare = (id, rarity, best) => {
  const weights = best ? BEST : WILD
  return weights[rarity] / GEAR[id].rars.reduce((sum, r) => sum + weights[r], 0)
}

function roll(ids, best, random) {
  const id = ids[Math.floor(random() * ids.length)]
  let left = random()
  const rarity = GEAR[id].rars.find((r) => {
    left -= rarityShare(id, r, best)
    return left < 0
  }) ?? GEAR[id].rars[0]
  return `${id}_${rarity}`
}

// As peças que um selvagem deixou. hunt fica vazio nas Masmorras; loot é o bônus do equipamento.
export function wildGear({ species, hunt, loot, random }) {
  const times = 1 + loot / 100
  return [[hunt ? gearIn(hunt) : [], AREA_CHANCE], [gearFrom(species), SPECIES_CHANCE]]
    .filter(([ids, chance]) => ids.length > 0 && random() < chance * times)
    .map(([ids]) => roll(ids, false, random))
}
// key é a do chefe, em BOSSES ou FLOORS.
export function bossGear(key, random) {
  const ids = having((from) => from.boss?.includes(key))
  return ids.length > 0 && random() < BOSS_CHANCE ? roll(ids, true, random) : null
}
export function chestGear(floor, random) {
  const ids = having((from) => from.chest <= floor)
  return ids.length > 0 && random() < chestChance(floor) ? roll(ids, true, random) : null
}

// Materiais: cada Pal deixa os que tem no Palworld, com MATERIAL_RATE da chance de lá. Versões especiais e chefes deixam sempre.
export const MATERIAL_RATE = 0.08
const drops = {}
for (const [id, { pals = {} }] of Object.entries(MATERIALS)) {
  for (const [species, [chance, low, high]] of Object.entries(pals)) (drops[species] ??= []).push({ id, chance, low, high })
}
const ANY_CHANCE = { predator: 1, boss: 1, bossRare: 0.35 }
const anyOf = (kind) => Object.keys(MATERIALS).filter((id) => MATERIALS[id].any === kind).map((id) => ({ id, chance: ANY_CHANCE[kind], low: 1, high: 1 }))
export const materialsOf = (species) => drops[species] ?? []
// O que sai do cenário, de qualquer selvagem dos ambientes dados (sem ambientes, de todos).
const scenery = Object.entries(MATERIALS).filter(([, { found }]) => found).map(([id, { found: [biomes, chance, low, high] }]) => ({ id, biomes, chance, low, high }))
export function wildMaterials({ species, kind, boss, hunt, loot, random }) {
  const rate = kind || boss ? 1 : MATERIAL_RATE * (1 + loot / 100)
  const around = boss ? [] : scenery.filter(({ biomes }) => !biomes || biomes.includes(HUNTS[hunt]?.biome))
  return [...materialsOf(species), ...around, ...(kind === 'predator' ? anyOf('predator') : []), ...(boss ? [...anyOf('boss'), ...anyOf('bossRare')] : [])]
    .filter(({ chance }) => random() < chance * rate)
    .map(({ id, low, high }) => ({ id, amount: low + Math.floor(random() * (high - low + 1)) }))
}

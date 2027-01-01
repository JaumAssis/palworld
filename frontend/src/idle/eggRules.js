import { SPECIES, SPECIES_IDS, rollTalents } from './balance.js'

// Ovos e incubadora: só as regras. Quem guarda os ovos e choca é engine.js.
// Há um ovo por elemento, normal ou raro. A chave dele é 'fire' ou 'fire_rare'. O Pal só é sorteado ao chocar.
// A ordem é a dos quadros de bag/eggs.png (scripts/palidle_eggs.py).
export const EGG_TYPES = ['fire', 'water', 'grass', 'electric', 'ice', 'ground', 'dark', 'dragon', 'normal']
const RARE = '_rare'
const keyOf = (type, rare) => (rare ? `${type}${RARE}` : type)
export const EGG_KEYS = EGG_TYPES.flatMap((type) => [type, keyOf(type, true)])
export const eggOf = (key) => ({ type: key.replace(RARE, ''), rare: key.endsWith(RARE) })
export const EGG_MAX = 999 // de cada um

// O ovo raro só traz espécies de raridade RARE_FROM ou mais; o normal, as de baixo. Nenhum Pal nasce com talento menor que EGG_TALENT.
export const RARE_FROM = 6
export const EGG_TALENT = 40
const HATCHES = SPECIES_IDS.filter((id) => SPECIES[id].from === 'wild' || SPECIES[id].from === 'egg')
const POOLS = Object.fromEntries(EGG_KEYS.map((key) => {
  const { type, rare } = eggOf(key)
  return [key, HATCHES.filter((id) => SPECIES[id].el.includes(type) && (SPECIES[id].rarity >= RARE_FROM) === rare)]
}))
// Dentro do ovo, quanto mais rara a espécie, menos ela sai: 10 partes para a raridade 1, 1 para a 10.
const weight = (id) => Math.max(1, 11 - SPECIES[id].rarity)
// O que pode nascer de um ovo, do mais comum ao mais raro: [espécie, chance].
export function hatchesOf(key) {
  const total = POOLS[key].reduce((sum, id) => sum + weight(id), 0)
  return POOLS[key].map((id) => [id, weight(id) / total]).sort((a, b) => b[1] - a[1])
}
export function hatch(key, random) {
  const pool = POOLS[key]
  let left = random() * pool.reduce((sum, id) => sum + weight(id), 0)
  const species = pool.find((id) => (left -= weight(id)) < 0) ?? pool.at(-1)
  return { species, level: 1, iv: rollTalents(random, EGG_TALENT) }
}

// De onde vêm: os prêmios de missões e baús dão um de elemento sorteado; um selvagem deixa um do elemento dele.
const pick = (list, random) => list[Math.floor(random() * list.length)]
export const drawEgg = (rare, random) => keyOf(pick(EGG_TYPES, random), rare)
export const WILD_EGG = 1 / 10000 // por derrotado nas áreas: um a cada 8 ou 9 horas de caçada, mais ou menos
export const WILD_RARE = 1 / 10 // destes, quantos são raros
// more: o bônus do servidor, em %.
export const wildEgg = (species, random, more = 0) => (random() < WILD_EGG * (1 + more / 100) ? keyOf(pick(SPECIES[species].el, random), random() < WILD_RARE) : null)

// A incubadora: quanto demora, em tempo real, mesmo com o jogo fechado, e quantos Dogecoins custa abrir cada vaga.
const HOUR = 60 * 60 * 1000
export const HATCH_HOURS = { common: 6, rare: 12 }
export const hatchTime = (key) => HATCH_HOURS[eggOf(key).rare ? 'rare' : 'common'] * HOUR
export const NEST_COSTS = [0, 10, 25, 60]
export const NEST_MAX = NEST_COSTS.length

// Progresso salvo. eggs: { chave: quantos }; nests: uma entrada por vaga aberta, null ou { egg, until }, com until em ms.
export function loadEggs(raw) {
  const count = (key) => (Number.isFinite(raw?.[key]) ? Math.min(EGG_MAX, Math.floor(raw[key])) : 0)
  return Object.fromEntries(EGG_KEYS.map((key) => [key, count(key)]).filter(([, n]) => n > 0))
}
export function loadNests(raw, now) {
  const nests = (Array.isArray(raw) ? raw : []).slice(0, NEST_MAX).map((nest) => (
    EGG_KEYS.includes(nest?.egg) && Number.isFinite(nest.until)
      // Nunca além de uma espera inteira: se o relógio do aparelho estava adiantado, o ovo não fica preso.
      ? { egg: nest.egg, until: Math.min(Math.max(0, Math.floor(nest.until)), now + hatchTime(nest.egg)) }
      : null
  ))
  return nests.length > 0 ? nests : [null]
}

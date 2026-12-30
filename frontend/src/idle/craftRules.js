import { GEAR, MATERIALS } from './gear/gear.js'
import { MADE, RECIPES } from './gear/recipes.js'
import { COUNT_MAX, MATERIAL_MAX, pieceOf, priceOf, spareOf } from './gearRules.js'

// Quanto cada peça pede a mais do que está em recipes.js: 5 vezes nas de nível 1, onde o material sai rápido, caindo até o dobro
// nas de nível 500, que já são demoradas. O que só os chefes deixam (any) cresce pouco, porque depende das fichas.
// Os materiais que a bancada faz ficam como estão.
const NEEDS_TIMES = { start: 5, end: 2, top: 500, boss: 1.3 }
const timesAt = (level) => NEEDS_TIMES.end + (NEEDS_TIMES.start - NEEDS_TIMES.end) * (1 - level / NEEDS_TIMES.top) ** 3
const costOf = (needs, level) => Object.fromEntries(Object.entries(needs).map(([part, n]) => [part, Math.round(n * (MATERIALS[part].any ? NEEDS_TIMES.boss : timesAt(level)))]))
const COSTS = Object.fromEntries(Object.entries(RECIPES).map(([id, steps]) => [id, Object.fromEntries(Object.entries(steps).map(([rarity, needs]) => [rarity, costOf(needs, GEAR[id].level)]))]))

// Fabricação, na bancada de criação da base. Só regras; o estado é de engine.js.
// Cada raridade tem a sua receita. Acima da primeira, a bancada melhora a peça: gasta também uma da raridade anterior.
// coins é o preço de venda da peça: criar para vender não dá lucro.
export function recipeOf(key) {
  const piece = pieceOf(key)
  const needs = piece && COSTS[piece.id]?.[piece.rarity]
  if (!needs) return null
  const before = Object.keys(COSTS[piece.id]).map(Number).filter((rarity) => rarity < piece.rarity)
  return { needs, coins: priceOf(key), from: before.length > 0 ? `${piece.id}_${Math.max(...before)}` : null }
}

const enough = (mats, needs) => Object.entries(needs).every(([id, n]) => (mats[id] ?? 0) >= n)
export function canCraft(state, key) {
  const recipe = recipeOf(key)
  return Boolean(recipe) && state.level >= pieceOf(key).level && state.coins >= recipe.coins && (state.gear[key] ?? 0) < COUNT_MAX && enough(state.mats, recipe.needs) && (!recipe.from || spareOf(state, recipe.from) > 0)
}

// Quantas vezes dá para fazer um material com o que há no armário, sem passar de limit, quanto cabe de cada um. Cada vez rende MADE[id].gives.
export function timesFor(mats, id, limit = MATERIAL_MAX) {
  if (!Object.hasOwn(MADE, id)) return 0
  const { gives, needs } = MADE[id]
  const room = Math.floor((Math.min(MATERIAL_MAX, limit) - (mats[id] ?? 0)) / gives)
  return Math.max(0, Math.min(room, ...Object.entries(needs).map(([part, n]) => Math.floor((mats[part] ?? 0) / n))))
}

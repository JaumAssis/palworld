import { MADE, RECIPES } from './gear/recipes.js'
import { COUNT_MAX, MATERIAL_MAX, pieceOf, priceOf, spareOf } from './gearRules.js'

// Fabricação, na bancada de criação da base. Só regras; o estado é de engine.js.
// Cada raridade tem a sua receita. Acima da primeira, a bancada melhora a peça: gasta também uma da raridade anterior.
// coins é o preço de venda da peça: criar para vender não dá lucro.
export function recipeOf(key) {
  const piece = pieceOf(key)
  const needs = piece && RECIPES[piece.id]?.[piece.rarity]
  if (!needs) return null
  const before = Object.keys(RECIPES[piece.id]).map(Number).filter((rarity) => rarity < piece.rarity)
  return { needs, coins: priceOf(key), from: before.length > 0 ? `${piece.id}_${Math.max(...before)}` : null }
}

const enough = (mats, needs) => Object.entries(needs).every(([id, n]) => (mats[id] ?? 0) >= n)
export function canCraft(state, key) {
  const recipe = recipeOf(key)
  return Boolean(recipe) && state.level >= pieceOf(key).level && state.coins >= recipe.coins && (state.gear[key] ?? 0) < COUNT_MAX && enough(state.mats, recipe.needs) && (!recipe.from || spareOf(state, recipe.from) > 0)
}

// Quantas vezes dá para fazer um material com o que há no armário. Cada vez rende MADE[id].gives.
export function timesFor(mats, id) {
  if (!Object.hasOwn(MADE, id)) return 0
  const { gives, needs } = MADE[id]
  const room = Math.floor((MATERIAL_MAX - (mats[id] ?? 0)) / gives)
  return Math.max(0, Math.min(room, ...Object.entries(needs).map(([part, n]) => Math.floor((mats[part] ?? 0) / n))))
}

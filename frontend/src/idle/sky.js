import { SPECIES } from './balance.js'
import { claimDayOf, timeLeft } from './missionRules.js'

// O clima do dia: um só para o mundo inteiro, e troca às 18h de Brasília, como tudo o que é do dia. Cada um fortalece os Pals de um elemento, em
// qualquer lugar e de qualquer lado: selvagens, chefes, os do jogador, o PvP, a Arena, a Invasão e os acampamentos.
// Não confundir com climate.js, que é a temperatura de cada lugar. O desenho está em skyArt.js.
export const SKIES = { sun: 'fire', rain: 'water', wind: 'dragon', cloud: 'dark', storm: 'electric', snow: 'ice', sand: 'ground', bloom: 'grass', rainbow: 'normal' }
export const SKY_IDS = Object.keys(SKIES)
export const skyIcon = (id) => (id === 'snow' ? 'cold' : id) // em Icon.jsx
export const SKY_BONUS = 15 // % a mais de ataque e de defesa

// Cada ciclo de 9 dias passa por todos, em ordem sorteada. Só inteiros, para dar o mesmo resultado no navegador e no servidor.
function orderOf(cycle) {
  let state = (Math.imul(cycle + 1, 0x9e3779b1) ^ 0x5bd1e995) >>> 0
  const next = (size) => {
    state = Math.imul(state ^ (state >>> 15), 0x2c1b3c6d) >>> 0
    state = Math.imul(state ^ (state >>> 12), 0x297a2d39) >>> 0
    state = (state ^ (state >>> 15)) + 0x6d2b79f5 >>> 0
    return state % size
  }
  const order = [...SKY_IDS]
  for (let n = order.length - 1; n > 0; n--) {
    const other = next(n + 1)
    ;[order[n], order[other]] = [order[other], order[n]]
  }
  return order
}
let found = { day: null, sky: null } // perguntam muitas vezes por segundo, sempre pelo mesmo dia
export function skyOn(day) {
  if (found.day !== day) found = { day, sky: drawDay(day) }
  return found.sky
}
function drawDay(day) {
  const size = SKY_IDS.length
  const cycle = Math.floor(day / size)
  const order = orderOf(cycle)
  // O primeiro de um ciclo nunca repete o último do anterior.
  if (order[0] === orderOf(cycle - 1)[size - 1]) [order[0], order[1]] = [order[1], order[0]]
  return order[day - cycle * size]
}
export const skyOf = (now) => skyOn(claimDayOf(now))
export const skyLeft = (now) => timeLeft(now).daily // minutos até trocar

// Quantas vezes o ataque e a defesa de um Pal, com o clima sky. Sem clima, 1.
export const skyBoost = (sky, species) => (sky && SPECIES[species]?.el.includes(SKIES[sky]) ? 1 + SKY_BONUS / 100 : 1)

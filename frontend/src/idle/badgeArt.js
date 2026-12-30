import { EXTRA_SYMBOLS, SYMBOLS } from './symbols.js'

// Os ícones ao lado do nome no chat. O admin monta cada um com forma, símbolo e cor; no banco fica "forma-símbolo".
// Forma ou símbolo novo entra também em backend/idle/titles.js, que confere o que chega.
const INK = '#1f1220'
const LIGHT = '#fff7ea'
const ALL = { ...SYMBOLS, ...EXTRA_SYMBOLS }
const TONES = {
  gold: ['#f2c23c', '#b97d1c'], red: ['#d2464c', '#96192c'], orange: ['#ec8f30', '#b0581a'], green: ['#54ab58', '#2c7440'],
  cyan: ['#3cb8b0', '#1f7a80'], blue: ['#3f7bd0', '#234a98'], purple: ['#9676cc', '#5d3f94'], pink: ['#ec7fae', '#b04a7c'],
}
const rows = (...list) => list.flatMap(([from, to, times = 1]) => Array(times).fill([from, to]))
// [primeira coluna, última] de cada uma das 13 linhas, em uma grade de 15; a linha de fora é o contorno.
const SHAPES = {
  shield: rows([1, 13, 9], [2, 12], [3, 11], [4, 10], [6, 8]),
  circle: rows([5, 9], [3, 11], [2, 12, 2], [1, 13, 5], [2, 12, 2], [3, 11], [5, 9]),
  hexagon: rows([6, 8], [4, 10], [2, 12], [1, 13, 7], [2, 12], [4, 10], [6, 8]),
  square: rows([2, 12], [1, 13, 11], [2, 12]),
}
export const BADGE_GRID = 15
export const BADGE_SHAPES = Object.keys(SHAPES)
export const BADGE_SYMBOLS = Object.keys(ALL)
export const BADGE_START = 'shield-star'

function paint(icon, color) {
  const [shape, symbol] = icon.split('-')
  if (!SHAPES[shape] || !ALL[symbol]) return []
  const [light, dark] = TONES[color] ?? TONES.gold
  const inside = (x, y) => { const row = SHAPES[shape][y - 1]; return Boolean(row) && x >= row[0] && x <= row[1] }
  const drawn = (x, y) => ALL[symbol][y - (shape === 'shield' ? 2 : 3)]?.[x - 3] === '#'
  const cells = []
  for (let y = 0; y < BADGE_GRID; y++) {
    for (let x = 0; x < BADGE_GRID; x++) {
      if (inside(x, y)) cells.push([x, y, drawn(x, y) ? LIGHT : drawn(x, y - 1) || !inside(x + 1, y) || !inside(x, y + 1) ? dark : light])
      else if (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1)) cells.push([x, y, INK])
    }
  }
  return cells
}

const drawings = new Map() // o mesmo ícone aparece em muitas mensagens
export function badgeCells(icon, color) {
  const key = `${icon} ${color}`
  if (!drawings.has(key)) drawings.set(key, paint(icon, color))
  return drawings.get(key)
}

import { isHuman } from './balance.js'
import { fighterOf, placed } from './duelRules.js'

// PvP: 5 Pals em um tabuleiro de 3 fileiras, sempre valendo pontos. A luta em si está em duelRules.js, e a fila, em backend/idle/queue.js.
export const COLUMNS = 5
export const ROWS = ['front', 'middle', 'back']
export const CELLS = Array.from({ length: COLUMNS * ROWS.length }, (_, n) => `c${n}`) // da frente para trás, da esquerda para a direita
export const ARENA_TEAM = 5
export const ARENA_TIME = 90
export const ROW_BONUS = { front: { taken: 0.85 }, middle: {}, back: { cast: 1.1 } }
export const rowOf = (cell) => ROWS[Math.floor(CELLS.indexOf(cell) / COLUMNS)]
export const AUTO_CELLS = ['c1', 'c3', 'c2', 'c11', 'c13'] // onde "preencher" põe os 5 mais fortes, em ordem

export const boardOf = (save) => placed(save, CELLS, save.arena).filter(([, pal]) => !isHuman(pal.species)).slice(0, ARENA_TEAM)

// O tabuleiro de quem desafia fica embaixo; o do outro, em cima e espelhado.
export function arenaSetup(mine, theirs, seed, sky) {
  const units = [mine, theirs].flatMap((save, side) => boardOf(save).map(([cell, pal]) => {
    const at = CELLS.indexOf(cell)
    const [column, row] = [at % COLUMNS, Math.floor(at / COLUMNS)]
    return { ...fighterOf(pal, save.caught?.[pal.species], sky), ...ROW_BONUS[ROWS[row]], side, x: side === 0 ? column : COLUMNS - 1 - column, y: side === 0 ? 4 + row : 2 - row }
  }))
  return { seed, limit: ARENA_TIME, sky, units }
}

// Os tiers, pelos pontos. loss: parte dos pontos de uma derrota que se perde ali; nos primeiros, perder custa pouco.
export const RANKS = [
  { id: 'bronze', at: 0, loss: 0.4 }, { id: 'silver', at: 200, loss: 0.5 }, { id: 'gold', at: 500, loss: 0.6 },
  { id: 'platinum', at: 900, loss: 0.7 }, { id: 'diamond', at: 1400, loss: 0.85 }, { id: 'master', at: 2000, loss: 1 },
]
export const rankOf = (rating) => RANKS.findLastIndex(({ at }) => rating >= at)
export const DUEL_REPEATS = 5 // partidas por dia entre as mesmas duas pessoas que valem pontos
export const POINTS = { even: 25, low: 10, high: 40 }
const between = (points) => Math.min(POINTS.high, Math.max(POINTS.low, Math.round(points)))
// Vencer quem tem mais pontos vale mais; perder para quem tem menos custa mais.
export const winPoints = (mine, theirs) => between(POINTS.even + (theirs - mine) / 20)
export const lossPoints = (mine, theirs) => Math.round(between(POINTS.even - (theirs - mine) / 20) * RANKS[rankOf(mine)].loss)

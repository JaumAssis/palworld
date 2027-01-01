import { SPECIES } from './balance.js'
import { MIX } from './missionRules.js'
import { SKIES } from './sky.js'

// O que uma luta contra outro jogador conta nas missões de PvP, para quem está do lado side. end é o que runDuel devolve, e raid diz se foi
// uma invasão.
export const DEEDS = ['duel', 'duelWin', 'down', 'raid', 'raidWin', 'skyWin', 'mixWin']
export function deedsOf({ units, sky }, side, { winner, downs }, raid = false) {
  const won = winner === side
  const elements = new Set(units.filter((unit) => unit.side === side && !unit.wall).flatMap(({ species }) => SPECIES[species].el))
  const one = (yes) => (yes ? 1 : 0)
  return {
    duel: one(!raid), duelWin: one(!raid && won), down: downs[1 - side], raid: one(raid), raidWin: one(raid && won),
    skyWin: one(won && elements.has(SKIES[sky])), mixWin: one(won && elements.size >= MIX),
  }
}

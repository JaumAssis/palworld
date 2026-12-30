import { titlesOf } from './dungeonRules.js'
import { LEADER_TITLES } from './leaderRules.js'

// Todos os títulos que a pessoa já ganhou: record é o andar mais fundo das Masmorras; won, os líderes vencidos.
export const earnedTitles = (record, won) => [...titlesOf(record), ...LEADER_TITLES.filter(({ has }) => has(won))]

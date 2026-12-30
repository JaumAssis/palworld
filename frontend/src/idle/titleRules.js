import { titlesOf } from './dungeonRules.js'
import { LEADER_TITLES } from './leaderRules.js'

// Os especiais são criados e dados pelo admin (backend/idle/titles.js): aqui só se conhece o formato do id deles, e o servidor confere o dono.
export const isSpecial = (id) => /^s[1-9]\d{0,8}$/.test(id)
export const TITLE_COLORS = { gold: '#ffe08a', red: '#ff9a8c', orange: '#ffb964', green: '#8fe89a', cyan: '#7fe6e6', blue: '#9ecbff', purple: '#d3b0ff', pink: '#ffaed6' }

// Todos os títulos que a pessoa já ganhou: record é o andar mais fundo das Masmorras; won, os líderes vencidos.
export const earnedTitles = (record, won) => [...titlesOf(record), ...LEADER_TITLES.filter(({ has }) => has(won))]

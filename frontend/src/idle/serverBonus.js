// Bônus do servidor: o admin liga no painel (backend/idle/bonuses.js), e vale para todos ao mesmo tempo. Não fica no progresso.
export const BONUS_KINDS = ['xp', 'coins', 'loot', 'catch', 'lucky', 'egg'] // iguais aos de backend/idle/bonuses.js
// Onde um bônus vale. Sem nenhum lugar marcado, vale em todos. Lucky e ovo só existem na caçada.
export const BONUS_PLACES = ['hunt', 'boss', 'tower', 'leaders', 'wanted', 'dungeon'] // iguais aos de backend/idle/bonuses.js
const HUNT_ONLY = ['lucky', 'egg']
export const placesFor = (kind) => (HUNT_ONLY.includes(kind) ? ['hunt'] : BONUS_PLACES)
// O lugar de uma luta contra um inimigo só (balance.js, leaderRules.js e wantedRules.js). Sem luta, é a caçada.
export const placeOfFoe = (foe) => (!foe ? 'hunt' : foe.leader !== undefined ? 'leaders' : foe.wanted !== undefined ? 'wanted' : foe.floor ? 'tower' : 'boss')
export const BONUS_MAX = 900 // % a mais, somando os que valem ao mesmo tempo; igual ao de backend/idle/bonuses.js
const SAME_MS = 5000 // o servidor manda quanto falta, e não a hora: o relógio do aparelho pode estar errado

const counts = ({ places = [] }, place) => places.length === 0 || places.includes(place)
// Dois ao mesmo tempo somam: [{ bonus: { xp: 50 }, places: [] }, ...] vira { xp, coins, ... }, em %, para quem está em um lugar.
export const sumOf = (list, place = 'hunt') => Object.fromEntries(BONUS_KINDS.map((kind) => [kind, Math.min(BONUS_MAX, list.reduce((sum, one) => sum + (counts(one, place) ? one.bonus[kind] ?? 0 : 0), 0))]))
export const isOn = ({ from, until }, now) => from <= now && now < until

// O que veio do servidor, com a hora deste aparelho: { id, pt, en, bonus, places, from, until }. from é 0 quando já começou. Um aviso do admin
// vem na mesma lista, com notice e sem bônus; left null é o que fica sempre ativo.
export const readBonuses = (list, now) => list.map(({ wait, left, ...one }) => ({ ...one, from: wait > 0 ? now + wait * 1000 : 0, until: left === null ? Infinity : now + left * 1000 }))
const near = (a, b) => a === b || Math.abs(a - b) < SAME_MS
export const sameBonuses = (a, b) => a.length === b.length && a.every((one, n) => one.id === b[n].id && one.pt === b[n].pt && one.en === b[n].en && near(one.until, b[n].until) && near(one.from, b[n].from))

// O total de quem joga com o bônus em cima: 100% de XP é o dobro do que a pessoa ganharia sem ele.
const over = (own, extra) => ((1 + own / 100) * (1 + extra / 100) - 1) * 100
export const withServer = (total, extra) => ({ ...total, ...Object.fromEntries(['xp', 'coins', 'loot', 'catch'].filter((kind) => extra[kind] > 0).map((kind) => [kind, over(total[kind], extra[kind])])) })

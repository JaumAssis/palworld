// Bônus do servidor: o admin liga no painel (backend/idle/bonuses.js), e vale para todos ao mesmo tempo. Não fica no progresso.
export const BONUS_KINDS = ['xp', 'coins', 'loot', 'catch', 'lucky', 'egg'] // iguais aos de backend/idle/bonuses.js
export const BONUS_MAX = 900 // % a mais, somando os que valem ao mesmo tempo; igual ao de backend/idle/bonuses.js
const SAME_MS = 5000 // o servidor manda quanto falta, e não a hora: o relógio do aparelho pode estar errado

// Dois ao mesmo tempo somam: [{ bonus: { xp: 50 } }, ...] vira { xp, coins, ... }, em %.
export const sumOf = (list) => Object.fromEntries(BONUS_KINDS.map((kind) => [kind, Math.min(BONUS_MAX, list.reduce((sum, { bonus }) => sum + (bonus[kind] ?? 0), 0))]))
export const isOn = ({ from, until }, now) => from <= now && now < until

// O que veio do servidor, com a hora deste aparelho: { id, pt, en, bonus, from, until }. from é 0 quando já começou.
export const readBonuses = (list, now) => list.map(({ wait, left, ...one }) => ({ ...one, from: wait > 0 ? now + wait * 1000 : 0, until: now + left * 1000 }))
const near = (a, b) => Math.abs(a - b) < SAME_MS
export const sameBonuses = (a, b) => a.length === b.length && a.every((one, n) => one.id === b[n].id && near(one.until, b[n].until) && near(one.from, b[n].from))

// O total de quem joga com o bônus em cima: 100% de XP é o dobro do que a pessoa ganharia sem ele.
const over = (own, extra) => ((1 + own / 100) * (1 + extra / 100) - 1) * 100
export const withServer = (total, extra) => ({ ...total, ...Object.fromEntries(['xp', 'coins', 'loot', 'catch'].filter((kind) => extra[kind] > 0).map((kind) => [kind, over(total[kind], extra[kind])])) })

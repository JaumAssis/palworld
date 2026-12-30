import { SPECIES, SPECIES_IDS, coinsOf } from './balance.js'

// Missões diárias e semanais: só as regras. Quem conta o progresso e entrega o prêmio é engine.js.
// As fichas de chefe (token), que pagam o Boss e as Masmorras, vêm da semanal mais difícil e de uma das diárias.
const DAY = 24 * 60 * 60 * 1000
const BRASILIA = 3 * 60 * 60 * 1000 // a virada é à meia-noite de Brasília, igual para todos
export const dayOf = (now) => Math.floor((now - BRASILIA) / DAY)
export const weekOf = (day) => Math.floor((day + 3) / 7) // vira na segunda-feira
export function timeLeft(now) {
  const day = dayOf(now)
  const until = (next) => Math.ceil((next * DAY + BRASILIA - now) / 60000) // minutos
  return { daily: until(day + 1), weekly: until((weekOf(day) + 1) * 7 - 3) }
}

// kind é o que conta (engine.js, track). kills: moedas de quantos selvagens do nível do jogador.
const mission = (group, kind, goal, { kills = 0, items = [], hard = false }) => ({ id: `${group[0]}_${kind}`, group, kind, goal, kills, items, hard })
const DAILY = [
  mission('daily', 'defeat', 500, { kills: 400 }),
  mission('daily', 'night', 250, { items: [{ kind: 'doge', amount: 1 }] }),
  mission('daily', 'rare', 40, { items: [{ kind: 'egg', amount: 1 }] }),
  mission('daily', 'throw', 50, { items: [{ kind: 'boost', id: 'capture', amount: 30 }] }),
  mission('daily', 'best', 300, { items: [{ kind: 'boost', id: 'playerXp', amount: 30 }, { kind: 'boost', id: 'palXp', amount: 30 }] }),
  mission('daily', 'potion', 10, { items: [{ kind: 'potion', id: 'full', amount: 3 }] }),
  mission('daily', 'day', 250, { items: [{ kind: 'sphere', id: 'ultra', amount: 5 }] }),
]
const DAILY_COUNT = 4
const WEEKLY = [
  mission('weekly', 'night', 3000, { kills: 2000 }),
  mission('weekly', 'daily', 15, { items: [{ kind: 'doge', amount: 10 }] }),
  mission('weekly', 'rare', 500, { items: [{ kind: 'egg', rare: true, amount: 1 }] }),
  mission('weekly', 'throw', 400, { items: [{ kind: 'sphere', id: 'legendary', amount: 10 }, { kind: 'boost', id: 'capture', amount: 120 }] }),
  mission('weekly', 'tower', 5, { items: [{ kind: 'potion', id: 'full', amount: 15 }, { kind: 'boost', id: 'palXp', amount: 60 }] }),
  mission('weekly', 'defeat', 12000, { items: [{ kind: 'token', amount: 2 }], hard: true }), // a mais difícil: a única semanal com fichas
]

// O ovo choca na hora e vira um Pal de nível 1. O raro traz espécies mais raras. Nenhum tem talento abaixo de EGG_TALENT.
const EGG_TALENT = 40
const HATCHES = SPECIES_IDS.filter((id) => SPECIES[id].from === 'wild')
export function hatch(rare, random) {
  const ids = HATCHES.filter((id) => (rare ? SPECIES[id].rarity >= 6 : SPECIES[id].rarity <= 5))
  return { species: ids[Math.floor(random() * ids.length)], level: 1, iv: [0, 0, 0].map(() => EGG_TALENT + Math.floor(random() * (101 - EGG_TALENT))) }
}

// Uma das diárias dá também DAILY_TOKENS fichas: a mais difícil do dia, menos um dia a cada OTHER_EVERY, em que é outra.
const DAILY_TOKENS = 2
const OTHER_EVERY = 5
const HARDEST = ['defeat', 'best', 'night', 'day', 'rare', 'throw', 'potion'] // da mais difícil para a mais fácil
function dailyOn(day) {
  const list = Array.from({ length: DAILY_COUNT }, (_, n) => DAILY[(day * 3 + n * 2) % DAILY.length])
  const byEffort = [...list].sort((a, b) => HARDEST.indexOf(a.kind) - HARDEST.indexOf(b.kind))
  const paid = byEffort[day % OTHER_EVERY === 0 ? 1 + ((day / OTHER_EVERY) % (DAILY_COUNT - 1)) : 0]
  return list.map((one) => ({ ...one, hard: one === byEffort[0], items: one === paid ? [...one.items, { kind: 'token', amount: DAILY_TOKENS }] : one.items }))
}

// As do dia são as mesmas para todo mundo e mudam a cada dia.
export const missionsOn = (day) => [...dailyOn(day), ...WEEKLY]
export const MISSION_IDS = [...DAILY, ...WEEKLY].map(({ id }) => id)

export const rewardOf = ({ kills, items }, level) => (kills > 0 ? [{ kind: 'coins', amount: Math.round(coinsOf(level) * kills) }, ...items] : items)

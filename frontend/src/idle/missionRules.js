import { coinsOf } from './balance.js'

// Missões diárias e semanais: só as regras. Quem conta o progresso e entrega o prêmio é engine.js.
// As fichas de chefe (token), que pagam o Boss e as Masmorras, vêm da semanal mais difícil e de uma das diárias.
const DAY = 24 * 60 * 60 * 1000
const BRASILIA = 3 * 60 * 60 * 1000 // tudo segue a hora de Brasília, igual para todos
// O dia do calendário, que vira à meia-noite: é dele que saem as semanas.
export const dayOf = (now) => Math.floor((now - BRASILIA) / DAY)
// O que é do dia (missões, Masmorras, procurado, presente e sorteio grátis do Bless) vira antes, às CLAIM_HOUR: daí em diante já vale o dia seguinte.
export const CLAIM_HOUR = 18
const EARLY = (24 - CLAIM_HOUR) * 60 * 60 * 1000
export const claimDayOf = (now) => dayOf(now + EARLY)
export const weekOf = (day) => Math.floor((day + 3) / 7) // vira na segunda-feira
export function timeLeft(now) {
  const until = (next, early = 0) => Math.ceil((next * DAY + BRASILIA - early - now) / 60000) // minutos
  return { daily: until(claimDayOf(now) + 1, EARLY), weekly: until((weekOf(dayOf(now)) + 1) * 7 - 3) }
}

// A semana dos eventos, como a Arena: vira no domingo, à 00:00 de Brasília. eventLeft é quanto falta, em minutos.
export const eventWeekOf = (day) => Math.floor((day + 4) / 7)
export const eventLeft = (now) => Math.ceil((((eventWeekOf(dayOf(now)) + 1) * 7 - 4) * DAY + BRASILIA - now) / 60000)

// kind é o que conta (engine.js, track). kills: moedas de quantos selvagens do nível do jogador.
const mission = (group, kind, goal, { kills = 0, items = [], hard = false }) => ({ id: `${group[0]}_${kind}`, group, kind, goal, kills, items, hard })
export const DAILY = [
  mission('daily', 'defeat', 500, { kills: 400 }),
  mission('daily', 'night', 250, { items: [{ kind: 'doge', amount: 1 }] }),
  mission('daily', 'rare', 40, { items: [{ kind: 'egg', amount: 1 }] }),
  mission('daily', 'throw', 50, { items: [{ kind: 'boost', id: 'capture', amount: 30 }] }),
  mission('daily', 'best', 300, { items: [{ kind: 'boost', id: 'playerXp', amount: 30 }, { kind: 'boost', id: 'palXp', amount: 30 }] }),
  mission('daily', 'potion', 10, { items: [{ kind: 'potion', id: 'full', amount: 3 }] }),
  mission('daily', 'day', 250, { items: [{ kind: 'sphere', id: 'ultra', amount: 5 }] }),
]
export const DAILY_COUNT = 4
export const WEEKLY = [
  mission('weekly', 'night', 3000, { kills: 2000 }),
  mission('weekly', 'daily', 15, { items: [{ kind: 'doge', amount: 10 }] }),
  mission('weekly', 'rare', 500, { items: [{ kind: 'egg', rare: true, amount: 1 }] }),
  mission('weekly', 'throw', 400, { items: [{ kind: 'sphere', id: 'legendary', amount: 10 }, { kind: 'boost', id: 'capture', amount: 120 }] }),
  mission('weekly', 'tower', 5, { items: [{ kind: 'potion', id: 'full', amount: 15 }, { kind: 'boost', id: 'palXp', amount: 60 }] }),
  mission('weekly', 'defeat', 12000, { items: [{ kind: 'token', amount: 2 }], hard: true }), // a mais difícil: a única semanal com fichas
]

// Uma das diárias dá também DAILY_TOKENS fichas: a mais difícil do dia, menos um dia a cada OTHER_EVERY, em que é outra.
export const DAILY_TOKENS = 2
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

// Presente diário: um por dia, em sequência; depois do último, recomeça. Quem falta continua de onde parou.
// O progresso guarda { day, step }: o dia (claimDayOf) do último presente e quantos já foram desta volta.
export const GIFT_DAYS = [
  { kills: 300, items: [] },
  { kills: 0, items: [{ kind: 'sphere', id: 'ultra', amount: 5 }] },
  { kills: 0, items: [{ kind: 'potion', id: 'full', amount: 5 }] },
  { kills: 0, items: [{ kind: 'doge', amount: 2 }] },
  { kills: 0, items: [{ kind: 'boost', id: 'capture', amount: 60 }] },
  { kills: 0, items: [{ kind: 'egg', amount: 1 }] },
  { kills: 600, items: [{ kind: 'token', amount: 2 }] },
]
export const newGift = () => ({ day: 0, step: 0 })
export const giftReady = (gift, today) => today > gift.day
export const nextGift = (gift, today) => ({ day: today, step: (gift.step % GIFT_DAYS.length) + 1 })

export const rewardOf = ({ kills, items }, level) => (kills > 0 ? [{ kind: 'coins', amount: Math.round(coinsOf(level) * kills) }, ...items] : items)

import { HUMANS, strength } from './balance.js'
import { claimDayOf, dayOf, eventWeekOf } from './missionRules.js'

// Procurados: criminosos com recompensa. Um por dia e um chefão por semana, que vira no domingo. No do dia a pessoa escolhe o nível da luta, mas o Dogecoin só
// vem em um perto do dela (DOGE_GAP). O da semana é sempre no nível da pessoa. Quem é o procurado é igual para todos. Eles não se capturam.
export const WANTED = Object.keys(HUMANS).filter((id) => HUMANS[id].from === 'wanted')
export const WANTED_LEVELS = [10, 25, 50, 90, 150, 230, 330, 450, 600, 800, 1000, 1400, 2000, 3000, 5000]
export const DOGE_GAP = 10 // com esta diferença ou mais para baixo, o do dia não dá Dogecoin
// Os níveis que a pessoa pode escolher: os degraus que já alcançou e a dezena do nível dela, para sempre haver um que dá Dogecoin.
export function levelsFor(level) {
  const open = WANTED_LEVELS.filter((one) => one <= level)
  const ten = Math.floor(level / 10) * 10
  if (ten > (open.at(-1) ?? ten)) open.push(ten)
  return open.length > 0 ? open : [WANTED_LEVELS[0]]
}
export const ownLevel = (level) => levelsFor(level).at(-1)
// O da semana vale a partir do degrau da pessoa: abaixo dele, na sala de um amigo, ela só ajuda.
export const isHelp = (foe, level) => foe.wanted === 1 && foe.level < (WANTED_LEVELS.findLast((one) => one <= level) ?? 0)
export const givesDoge = (foe, level) => foe.wanted === 1 || foe.level > level - DOGE_GAP
export const prizesFor = (foe, level) => foe.prizes.filter(({ kind }) => kind !== 'doge' || givesDoge(foe, level))
export const WANTED_KINDS = ['daily', 'weekly'] // na ordem de grade
export const BOUNTY = { coins: 20, loot: 20, hours: [2, 6], max: 24 } // Caçador de recompensas: % a mais, por quanto tempo, e o máximo que o tempo soma
export const GROW_SECONDS = 0.8 // quanto leva para virar gigante, quando a luta começa
const HOUR = 60 * 60 * 1000

const FIGHTS = [{ hp: 15, atk: 1.1, seconds: 180, reward: 25 }, { hp: 60, atk: 2, seconds: 300, reward: 120 }]
const PRIZES = [
  [{ kind: 'sphere', id: 'ultra', amount: 5 }, { kind: 'doge', amount: 1 }],
  [{ kind: 'sphere', id: 'legendary', amount: 5 }, { kind: 'doge', amount: 3 }, { kind: 'token', amount: 1 }],
]
const MAPS = ['meadow', 'desert', 'beach', 'snow', 'volcano', 'fallen', 'hills', 'bamboo'] // onde a luta acontece

// period: o número do dia (grade 0) ou da semana (1). Cada um vira na sua hora.
export const periodOf = (now, grade) => (grade === 1 ? eventWeekOf(dayOf(now)) : claimDayOf(now))
export const wantedOn = (period, grade) => WANTED[(grade === 1 ? period * 5 + 3 : period * 7) % WANTED.length]
const isLevel = (n) => WANTED_LEVELS.includes(n) || (Number.isInteger(n) && n >= WANTED_LEVELS[0] && n % 10 === 0)
export function wantedFoe(level, grade, period) {
  if (!isLevel(level) || !FIGHTS[grade]) return undefined
  const species = wantedOn(period, grade)
  const { hp, atk, seconds, reward } = FIGHTS[grade]
  return { key: `wanted_${WANTED_KINDS[grade]}`, group: 'wanted', wanted: grade, species, level, ...strength(species, hp, atk), seconds, reward, wait: 0, prizes: PRIZES[grade], map: MAPS[period % MAPS.length] }
}
export const prizesOf = (grade) => PRIZES[grade]

// Progresso salvo: até quando vale o efeito, o último dia e a última semana vencidos e o nível de cada vitória (dayRank e weekRank).
export const newWanted = () => ({ until: 0, day: 0, week: 0, dayRank: 0, weekRank: 0, wins: 0 })
export const beatenOn = (wanted, now, grade) => wanted[grade === 1 ? 'week' : 'day'] >= periodOf(now, grade)
export const wonWanted = (wanted, grade, rank, now) => ({
  ...wanted, wins: wanted.wins + 1, until: Math.min(now + BOUNTY.max * HOUR, Math.max(now, wanted.until) + BOUNTY.hours[grade] * HOUR),
  ...(grade === 1 ? { week: periodOf(now, grade), weekRank: rank } : { day: periodOf(now, grade), dayRank: rank }),
})
export const bountyLeft = (wanted, now) => Math.max(0, wanted.until - now)
export const bountyBonus = (wanted, now) => (bountyLeft(wanted, now) > 0 ? { coins: BOUNTY.coins, loot: BOUNTY.loot } : {})
export function loadWanted(raw, now) {
  const int = (key, top) => (Number.isFinite(raw?.[key]) ? Math.min(top, Math.max(0, Math.floor(raw[key]))) : 0)
  const until = int('until', now + BOUNTY.max * HOUR)
  return { until: until > now ? until : 0, day: int('day', 1e6), week: int('week', 1e6), dayRank: int('dayRank', 99999), weekRank: int('weekRank', 99999), wins: int('wins', 1e6) }
}

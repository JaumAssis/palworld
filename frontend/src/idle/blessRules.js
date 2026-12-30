import { dayOf } from './missionRules.js'

// Bless: a estátua de Jetragon sorteia um bônus (stat) e quantas estrelas ele tem (tier, de 1 a 5). Um por vez.
// Quanto vale cada bônus, em %, de 1 a 5 estrelas. Os nomes são os de totalOf, em gearRules.js.
export const BLESSINGS = {
  atk: [4, 7, 10, 14, 20],
  def: [4, 7, 10, 14, 20],
  hp: [4, 7, 10, 14, 20],
  coins: [6, 10, 16, 24, 35],
  loot: [6, 10, 16, 24, 35],
  catch: [4, 7, 10, 14, 20],
  xp: [2, 4, 6, 9, 12],
}
export const TIER_MAX = 5
export const TIER_ODDS = [50, 27, 15, 6, 2] // % de cada quantidade de estrelas
export const BLESS_HOURS = 24 // tempo real, mesmo com o jogo fechado
export const BLESS_MAX_DAYS = 3 // sair a mesma bênção, com as mesmas estrelas, soma o tempo até aqui
export const BLESS_COST = 3 // Dogecoins de cada sorteio depois do grátis do dia

const STATS = Object.keys(BLESSINGS)
export function drawBless(random) {
  let left = random() * 100
  const tier = 1 + Math.max(0, TIER_ODDS.findIndex((odds) => (left -= odds) < 0))
  return { stat: STATS[Math.floor(random() * STATS.length)], tier }
}
// Quando acaba a que saiu agora. Igual à que está valendo: soma. Outra: vale a nova, desde o começo.
export const blessUntil = (old, { stat, tier }, now) => Math.min(now + BLESS_MAX_DAYS * 24 * 3600000, (old.stat === stat && old.tier === tier ? Math.max(old.until, now) : now) + BLESS_HOURS * 3600000)
export const costNow = (bless, now) => (bless.day === dayOf(now) ? BLESS_COST : 0)
// O bônus que está valendo, no formato das peças: { atk: 10 }.
export const blessBonus = ({ stat, tier, until }, now) => (until > now ? { [stat]: BLESSINGS[stat][tier - 1] } : {})

// Progresso salvo. day: o dia do último sorteio grátis; until: quando acaba, em ms.
export const newBless = () => ({ day: 0, stat: '', tier: 0, until: 0 })
export function loadBless(raw, now) {
  const day = Number.isFinite(raw?.day) ? Math.min(dayOf(now), Math.max(0, Math.floor(raw.day))) : 0
  const good = STATS.includes(raw?.stat) && Number.isInteger(raw.tier) && raw.tier >= 1 && raw.tier <= TIER_MAX && raw.until > now
  // Nunca além do máximo, para o relógio adiantado do aparelho não a esticar.
  return good ? { day, stat: raw.stat, tier: raw.tier, until: Math.min(raw.until, now + BLESS_MAX_DAYS * 24 * 3600000) } : { ...newBless(), day }
}

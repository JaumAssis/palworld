import { BOSSES, CATCH_RATE, FLOORS, SPECIES, catchRate, huntsOf, HUNTS, isHuman, talentsOf } from './balance.js'

// Mercado Clandestino: quanto o mercador paga por um Pal, e as regras dos anúncios entre jogadores. Só regras; os anúncios e as vendas
// acontecem no servidor (backend/idle/market.js).
export const LISTINGS_MAX = 10 // anúncios ao mesmo tempo, por pessoa
export const LISTING_DAYS = 7 // depois disso o Pal volta para o dono
export const PRICE_MAX = 1e12
export const LEVEL_OVER = 10 // quantos níveis acima do seu um Pal comprado de outro jogador pode ter

// O que conta no preço é o nível em que o Pal foi capturado (born), e não o de agora: treinar não aumenta o valor.
// Um Lamball de qualidade comum vale 456 no nível 3 e 10.130 no 40.
const BASE = 122.5
const CURVE = 1.197
export const LUCKY_WORTH = 10

// Pal de antes de born existir: o menor nível em que a espécie aparece, sem passar do dele.
const firstLevel = new Map()
function lowest(species) {
  if (!firstLevel.has(species)) {
    const levels = [...huntsOf(species).map((id) => HUNTS[id].levels[0]), ...[...BOSSES, ...FLOORS].filter((foe) => foe.catch && foe.species === species).map(({ level }) => level)]
    firstLevel.set(species, levels.length > 0 ? Math.min(...levels) : 1)
  }
  return firstLevel.get(species)
}
export const bornOf = (pal) => Math.min(pal.level, pal.born ?? lowest(pal.species))

// Qualidade: a média dos três talentos. Cada faixa começa em at.
export const QUALITIES = [{ id: 'poor', at: 0 }, { id: 'common', at: 25 }, { id: 'good', at: 50 }, { id: 'great', at: 70 }, { id: 'perfect', at: 85 }]
export const averageOf = (pal) => talentsOf(pal).reduce((sum, n) => sum + n, 0) / 3
export const qualityOf = (pal) => QUALITIES.findLastIndex(({ at }) => averageOf(pal) >= at)
// [média, vezes no preço]; entre dois pontos, cresce aos poucos.
const WEIGHTS = [[0, 0.8], [40, 1], [70, 1.4], [100, 2.5]]
function qualityWeight(pal) {
  const average = averageOf(pal)
  const n = Math.min(WEIGHTS.length - 2, WEIGHTS.findLastIndex(([at]) => average >= at))
  const [[at, low], [nextAt, high]] = [WEIGHTS[n], WEIGHTS[n + 1]]
  return low + ((average - at) / (nextAt - at)) * (high - low)
}
// Quanto mais difícil de capturar, mais vale: até umas 4 vezes e meia.
export const rarityWeight = (species) => Math.sqrt(CATCH_RATE[1] / catchRate(species))
export const valueOf = (pal) => Math.round(BASE * bornOf(pal) ** CURVE * rarityWeight(pal.species) * qualityWeight(pal) * (pal.kind === 'lucky' ? LUCKY_WORTH : 1))

// Ao mercador, só os da caixa: a coleção é o que a pessoa quis guardar. Para outro jogador, qualquer um do depósito.
export const canTrade = (pal) => Object.hasOwn(SPECIES, pal.species) && !isHuman(pal.species) // gente não se vende
export const canSell = (pal) => !pal.kept && canTrade(pal)
export const priceOk = (coins, doge) => [coins, doge].every((n) => Number.isInteger(n) && n >= 0 && n <= PRICE_MAX) && coins + doge > 0

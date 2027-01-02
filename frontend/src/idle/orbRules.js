import { dayOf, eventWeekOf } from './missionRules.js'

// A loja de Orbes de Dragão Valiosos. Os preços são os mesmos que o dono do jogo escolheu; quem confere cada compra é backend/idle/guard.js, pelo
// número de vezes que cada uma foi feita (orders, no progresso). O texto sai de strings.js.
const DAY = 24 * 60 * 60 * 1000
const zip = (hours, costs) => hours.map((n, i) => [n, costs[i]])
const HOURS = [1, 2, 3, 6, 12, 24, 7 * 24, 30 * 24]
const XP = zip(HOURS, [3, 6, 8, 12, 20, 29, 175, 645])

const MORE = zip(HOURS, [6, 12, 15, 24, 40, 58, 350, 1290])
const PACK = zip([24, 7 * 24, 30 * 24], [100, 600, 2000])

// boost -> [[horas, Orbes], ...]. Boost só se compra aqui: com moedas não há mais.
export const ORB_BOOSTS = { playerXp: XP, palXp: XP, loot: MORE, capture: MORE, lucky: MORE }
// Os pacotes, que juntam boosts e só têm os tempos longos.
export const ORB_PACKS = { bothXp: zip([24, 7 * 24, 30 * 24], [50, 300, 1000]), farmer: PACK, hunter: PACK }
export const PACK_BOOSTS = { bothXp: ['playerXp', 'palXp'], farmer: ['playerXp', 'palXp', 'loot'], hunter: ['capture', 'lucky'] }
// O que custaria comprar separados os boosts de um pacote.
export const apartOf = (id, hours) => PACK_BOOSTS[id].reduce((sum, one) => sum + ORB_BOOSTS[one].find(([n]) => n === hours)[1], 0)

export const LOOT_BOOST = 0.4 // +40% de moedas e de itens dos derrotados, menos dos chefes
export const LUCKY_BOOST = 2 // multiplica a chance de um Lucky aparecer
export const SURE = { seconds: 3600, amount: 50 } // a garantia: cada hora desse boost sem aparecer um Lucky dá estas ORB_SPHERE

// Orbes por dinheiro de verdade: [Orbes, centavos de real]. Lido pelo servidor (backend/idle/pay.js), que é quem cobra.
export const ORB_SALES = [[50, 2200], [100, 4200], [150, 6000], [200, 7600], [500, 19000], [1000, 36000], [2000, 68000]]
export const SALE_MIN = 3
export const SALE_MAX = ORB_SALES.at(-1)[0] // de uma vez
// O preço de qualquer quantidade, em centavos, ou null. Cada Orbe custa o mesmo que no maior pacote que cabe nela (abaixo do primeiro, o do
// primeiro), e nunca se paga mais do que custa o pacote seguinte.
export function saleCents(orbs) {
  if (!Number.isInteger(orbs) || orbs < SALE_MIN || orbs > SALE_MAX) return null
  const [size, cents] = ORB_SALES.findLast(([n]) => n <= orbs) ?? ORB_SALES[0]
  const next = ORB_SALES.find(([n]) => n >= orbs)
  return Math.min(Math.round((orbs * cents) / size), next[1])
}

export const ORB_SPHERE = 'exotic' // a última esfera
export const ORB_SPHERES = [[500, 10], [1000, 18], [2500, 44], [5000, 85], [10000, 165], [25000, 400], [50000, 775]]
export const offOf = (amount, cost) => Math.round((1 - cost / amount / (ORB_SPHERES[0][1] / ORB_SPHERES[0][0])) * 1000) / 10 // % a menos que no pacote menor
export const SUPPLY = { amount: 1000, cost: 5 } // uma vez por semana, que vira no domingo
export const supplyWeek = (now) => eventWeekOf(dayOf(now))

export const VIP_PLANS = [[30, 10], [60, 17], [90, 25]] // dias, Orbes
export const VIP_XP = 0.5 // a mais, multiplicando o que os boosts já dão
export const isVip = ({ vip }, now) => vip > now
// As automações que só funcionam com o VIP. As de poção são de todos. A fila automática do PvP também é do VIP (backend/idle/queue.js).
export const VIP_AUTOMATIONS = ['auto', 'restock', 'autoTravel', 'autoReturn', 'autoKeep', 'autoSell']
export const vipAfter = (until, days, now) => Math.max(now, until) + days * DAY // renovar soma
export const VIP_MAX = 3650 * DAY // só para recusar uma data absurda

// Tudo que se vende: { cost, items } (items como nos presentes), { cost, days } no VIP, e weekly no pacote da semana.
export const ORB_GOODS = {
  ...Object.fromEntries(Object.entries({ ...ORB_BOOSTS, ...ORB_PACKS }).flatMap(([id, times]) => times.map(([hours, cost]) => [`${id}_${hours}`, { cost, items: (PACK_BOOSTS[id] ?? [id]).map((one) => ({ kind: 'boost', id: one, amount: hours * 60 })) }]))),
  ...Object.fromEntries(ORB_SPHERES.map(([amount, cost]) => [`spheres_${amount}`, { cost, items: [{ kind: 'sphere', id: ORB_SPHERE, amount }] }])),
  supply: { cost: SUPPLY.cost, weekly: true, items: [{ kind: 'sphere', id: ORB_SPHERE, amount: SUPPLY.amount }] },
  ...Object.fromEntries(VIP_PLANS.map(([days, cost]) => [`vip_${days}`, { cost, days }])),
}
export const loadOrders = (raw) => Object.fromEntries(Object.keys(ORB_GOODS).filter((id) => Number.isFinite(raw?.[id]) && raw[id] >= 1).map((id) => [id, Math.min(1e6, Math.floor(raw[id]))]))

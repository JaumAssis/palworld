import { HUMANS, SPECIES, coinsOf, countersOf } from './balance.js'
import { powerOf } from './duelRules.js'
import { skyBoost } from './sky.js'

// Acampamentos: as outras facções têm um cada. A pessoa manda um esquadrão da coleção invadir, ele fica fora por CAMP_HOURS, mesmo com o jogo
// fechado, e volta com moedas e materiais. Cada vitória deixa o acampamento mais forte e o prêmio maior. Não dá XP.
export const CAMP_HOURS = 4
export const CAMP_MS = CAMP_HOURS * 60 * 60 * 1000
export const SQUAD = 3 // quantos vão em cada invasão
export const CAMPS_AT_ONCE = 3
export const CAMP_TOP = 20 // vitórias que ainda deixam o acampamento mais forte
export const CAMP_KILLS = 200 // moedas de quantos selvagens do nível do acampamento
export const LOST_SHARE = 0.2 // parte das moedas que volta de uma invasão perdida
export const EVEN = 0.6 // chance de vencer com o mesmo poder do acampamento
export const EDGE = 0.05 // a mais por Pal com vantagem de elemento
const CHANCE = [0.05, 0.95]

// el: o elemento que a facção usa; open: o nível do jogador em que o acampamento aparece.
export const CAMPS = [
  { id: 'associacao', open: 15, el: 'grass', gives: ['wood', 'fiber'] },
  { id: 'chama_eterna', open: 35, el: 'fire', gives: ['flame_organ', 'stone'] },
  { id: 'milicia', open: 60, el: 'electric', gives: ['electric_organ', 'stone'] },
  { id: 'pesquisas', open: 100, el: 'water', gives: ['pal_fluids', 'bone'] },
  { id: 'ninjas', open: 150, el: 'ice', gives: ['ice_organ', 'leather'] },
  { id: 'decaido', open: 220, el: 'dark', gives: ['leather', 'bone'] },
  { id: 'celeste', open: 300, el: 'dragon', gives: ['fiber', 'high_quality_pal_oil'] },
].map((camp) => ({ ...camp, people: Object.keys(HUMANS).filter((id) => HUMANS[id].from === camp.id) }))
export const campOf = (id) => CAMPS.find((camp) => camp.id === id)

export const campLevel = (id, wins) => Math.round(campOf(id).open * (1 + 0.25 * Math.min(CAMP_TOP, wins)))
// Os três que guardam o acampamento, todos com status 100.
// sky: o clima do dia, que vale para os dois lados.
export const campPower = (id, wins, sky) => SQUAD * powerOf({ species: campOf(id).people[0], level: campLevel(id, wins) }) * skyBoost(sky, campOf(id).people[0])
export const hasEdge = (id, pal) => countersOf([campOf(id).el]).some((el) => SPECIES[pal.species].el.includes(el))
export function campChance(id, wins, pals, caught = {}, sky) {
  if (pals.length === 0) return 0
  const power = pals.reduce((sum, pal) => sum + powerOf(pal, caught[pal.species]) * skyBoost(sky, pal.species), 0)
  const chance = EVEN * (power / campPower(id, wins, sky)) + EDGE * pals.filter((pal) => hasEdge(id, pal)).length
  return Math.min(CHANCE[1], Math.max(CHANCE[0], chance))
}
export const campPrize = (id, wins, won) => [
  { kind: 'coins', amount: Math.round(coinsOf(campLevel(id, wins)) * CAMP_KILLS * (won ? 1 : LOST_SHARE)) },
  ...(won ? campOf(id).gives.map((mat) => ({ kind: 'material', id: mat, amount: 10 + Math.min(CAMP_TOP, wins) })) : []),
]

// Progresso salvo: { acampamento: { wins, until, won, pals } }. until: quando o esquadrão volta, ou 0 sem ninguém lá. won é sorteado na saída.
export const awayPals = (camps) => new Set(Object.values(camps).flatMap(({ until, pals }) => (until > 0 ? pals : [])))
export function loadCamps(raw, now, idOf) {
  const camps = {}
  for (const { id } of CAMPS) {
    const one = raw?.[id]
    if (!one) continue
    const wins = Number.isFinite(one.wins) ? Math.min(1e6, Math.max(0, Math.floor(one.wins))) : 0
    const until = Number.isFinite(one.until) && one.until > 0 ? Math.min(Math.floor(one.until), now + CAMP_MS) : 0
    if (wins > 0 || until > 0) camps[id] = { wins, until, won: until > 0 && one.won === 1 ? 1 : 0, pals: until > 0 && Array.isArray(one.pals) ? one.pals.map(idOf).filter((pal) => pal !== undefined).slice(0, SQUAD) : [] }
  }
  return camps
}

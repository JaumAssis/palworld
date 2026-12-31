import { eggOf } from './eggRules'
import { PROTECTION } from './climate.js'
import { AREA_CHANCE, BOSS_CHANCE, MATERIAL_RATE, RARITIES, SPECIES_CHANCE, areasOf, chestChance, gearFrom, gearIn, pieceOf, rarityShare } from './gearRules'
import { GEAR, MATERIALS } from './gear/gear'
import { BOSSES, FLOORS, huntsOf } from './balance'
import { LEADERS, leaderOfHat } from './leaderRules'
import { PAL_NAMES } from './strings'

// Textos do equipamento. t é o do useIdleText, que também sabe o nome de cada item (item_<id>).
export const gearName = (key, t) => {
  const piece = pieceOf(key)
  return piece ? `${t(`item_${piece.id}`)} (${t(`grade_${RARITIES[piece.rarity]}`)})` : ''
}

export const materialOdds = (chance, t) => oddsText(chance * MATERIAL_RATE, t)

// Quem deixa um material: [espécie, chance]. Um chefe deixa sempre, então vem sem chance. Quem não aparece no jogo fica de fora.
export function droppersOf(pals = {}) {
  const bosses = new Set(Object.values(FOES).map((foe) => foe.species))
  return Object.entries(pals).filter(([species]) => huntsOf(species).length > 0 || bosses.has(species)).sort(([, a], [, b]) => b[0] - a[0])
    .map(([species, [chance]]) => [species, huntsOf(species).length > 0 ? chance : null])
}

// De onde o material vem, por extenso. Vazio se ele só sai da bancada.
export function materialSource(id, t) {
  const { any, found, pals } = MATERIALS[id]
  if (any) return t(`from_${any}`)
  const odds = (chance) => materialOdds(chance, t)
  if (found) return `${found[0] ? `${t('sceneryIn')}: ${found[0].map((biome) => t(biome)).join(', ')}` : t('foundAll')} (${odds(found[1])}).`
  const list = droppersOf(pals).map(([species, chance]) => `${PAL_NAMES[species]} (${chance ? odds(chance) : t('boss')})`)
  return list.length > 0 ? `${t('droppedBy')}: ${list.join(', ')}.` : ''
}

// O valor de um evento da lista, por extenso.
// O nome de um ovo, pela chave (eggRules.js).
export function eggName(key, t) {
  const { type, rare } = eggOf(key)
  return `${t(`egg_${type}`)}${rare ? ` (${t('eggIsRare')})` : ''}`
}

const leaderName = (id) => LEADERS.find((leader) => leader.id === id)?.name
const NAMED = { autoMoved: (id, t) => t(id), guestJoined: leaderName, guestFled: leaderName, gearFound: gearName, eggFound: eggName, matFull: (id, t) => t(`item_${id}`), effigyFound: (id, t) => t(`effigy_${id}`), sac_items: ([amount, id], t) => `${amount}x ${t(`item_${id}`)}` }
export const eventValue = ({ key, value }, t) => NAMED[key]?.(value, t) ?? value

const LABELS = { atk: 'gearAtk', def: 'gearDef', hp: 'gearHp', coins: 'gearCoins', loot: 'gearLoot', catch: 'gearCatch' }
// Os que só a estátua de Anubis, o Bless e o Sacrifício dão.
const MORE = { potion: 'gearPotion', boost: 'gearBoost', climate: 'gearClimate', xp: 'gearXp', sphere: 'gearSphere', talent: 'gearTalent', speed: 'gearSpeed' }
const show = (n, t) => n.toLocaleString(t('locale'), { maximumFractionDigits: 2 })
export const statLine = (stat, value, t) => `+${show(value, t)}% ${t(LABELS[stat] ?? MORE[stat])}`
// Uma linha para cada efeito, de uma peça ou da soma delas (el e res viram uma por elemento).
export function bonusLines(bonus, t) {
  const pairs = (value) => (Array.isArray(value) ? [value] : Object.entries(value ?? {}))
  return [
    ...Object.entries(LABELS).filter(([stat]) => bonus[stat] > 0).map(([stat]) => statLine(stat, bonus[stat], t)),
    ...pairs(bonus.el).map(([el, n]) => `+${show(n, t)}% ${t('gearEl')} ${t(`el_${el}`)}`),
    ...pairs(bonus.res).map(([el, n]) => `-${show(n, t)}% ${t('gearRes')} ${t(`el_${el}`)}`),
    ...['cold', 'heat'].filter((stat) => bonus[stat] > 0).map((stat) => t(`guard_${stat}`).replace('{n}', bonus[stat] * PROTECTION)),
  ]
}

export const FOES = Object.fromEntries([...BOSSES, ...FLOORS].map((foe) => [foe.key, foe]))
const poolOf = (fits) => Object.values(GEAR).filter(({ from }) => fits(from)).length

// De onde a peça vem: { text, places, odds }. odds já conta a raridade e vale para o melhor dos lugares.
export function sourceOf({ id, rarity, from }, t) {
  const share = (best) => rarityShare(id, rarity, best)
  const names = (hunts) => hunts.map((hunt) => t(hunt))
  if (from.area) return { text: t('fromArea'), places: names(areasOf(id)), odds: (AREA_CHANCE / Math.min(...areasOf(id).map((hunt) => gearIn(hunt).length))) * share(false) }
  if (from.species) return { text: `${t('fromPal')} ${PAL_NAMES[from.species]}`, places: names(huntsOf(from.species)), odds: (SPECIES_CHANCE / gearFrom(from.species).length) * share(false) }
  if (from.boss) {
    const least = Math.min(...from.boss.map((key) => poolOf((other) => other.boss?.includes(key))))
    const leader = leaderOfHat(id) // o disfarce também é o prêmio da primeira vitória no Difícil
    return { text: t('fromBoss'), places: [...from.boss.map((key) => `${PAL_NAMES[FOES[key].species]} (${t(FOES[key].floor ? 'realms' : 'boss')})`), ...(leader ? [`${leader.name} (${t('hatPrize')})`] : [])], odds: (BOSS_CHANCE / least) * share(true) }
  }
  return { text: t('fromChest').replace('{n}', from.chest), places: [], odds: (chestChance(from.chest) / poolOf((other) => other.chest <= from.chest)) * share(true) }
}
export const oddsText = (odds, t) => `${t('oneIn')} ${Math.round(1 / odds).toLocaleString(t('locale'))}`

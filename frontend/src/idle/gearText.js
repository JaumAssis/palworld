import { PROTECTION } from './climate.js'
import { AREA_CHANCE, BOSS_CHANCE, MATERIAL_RATE, RARITIES, SPECIES_CHANCE, areasOf, chestChance, gearFrom, gearIn, pieceOf, rarityShare } from './gearRules'
import { GEAR, MATERIALS } from './gear/gear'
import { BOSSES, FLOORS, huntsOf } from './balance'
import { PAL_NAMES } from './strings'

// Textos do equipamento. t é o do useIdleText, que também sabe o nome de cada item (item_<id>).
export const gearName = (key, t) => {
  const piece = pieceOf(key)
  return piece ? `${t(`item_${piece.id}`)} (${t(`grade_${RARITIES[piece.rarity]}`)})` : ''
}

// De onde o material vem, por extenso. Vazio se ele só sai da bancada.
export function materialSource(id, t) {
  const { any, found, pals = {} } = MATERIALS[id]
  if (any) return t(`from_${any}`)
  const odds = (chance) => oddsText(chance * MATERIAL_RATE, t)
  if (found) return `${found[0] ? `${t('sceneryIn')}: ${found[0].map((biome) => t(biome)).join(', ')}` : t('foundAll')} (${odds(found[1])}).`
  // Quem não aparece nas áreas só conta se é um dos chefes.
  const bosses = new Set(Object.values(FOES).map((foe) => foe.species))
  const list = Object.entries(pals).filter(([species]) => huntsOf(species).length > 0 || bosses.has(species)).sort(([, a], [, b]) => b[0] - a[0])
    .map(([species, [chance]]) => `${PAL_NAMES[species]} (${huntsOf(species).length > 0 ? odds(chance) : t('boss')})`)
  return list.length > 0 ? `${t('droppedBy')}: ${list.join(', ')}.` : ''
}

// O valor de um evento da lista, por extenso.
export const eventValue = ({ key, value }, t) => (key === 'gearFound' ? gearName(value, t) : value)

const LABELS = { atk: 'gearAtk', def: 'gearDef', hp: 'gearHp', coins: 'gearCoins', loot: 'gearLoot', catch: 'gearCatch' }
const show = (n, t) => n.toLocaleString(t('locale'), { maximumFractionDigits: 1 })
// Uma linha para cada efeito, de uma peça ou da soma delas (el e res viram uma por elemento).
export function bonusLines(bonus, t) {
  const pairs = (value) => (Array.isArray(value) ? [value] : Object.entries(value ?? {}))
  return [
    ...Object.entries(LABELS).filter(([stat]) => bonus[stat] > 0).map(([stat, label]) => `+${show(bonus[stat], t)}% ${t(label)}`),
    ...pairs(bonus.el).map(([el, n]) => `+${show(n, t)}% ${t('gearEl')} ${t(`el_${el}`)}`),
    ...pairs(bonus.res).map(([el, n]) => `-${show(n, t)}% ${t('gearRes')} ${t(`el_${el}`)}`),
    ...['cold', 'heat'].filter((stat) => bonus[stat] > 0).map((stat) => t(`guard_${stat}`).replace('{n}', bonus[stat] * PROTECTION)),
  ]
}

const FOES = Object.fromEntries([...BOSSES, ...FLOORS].map((foe) => [foe.key, foe]))
const poolOf = (fits) => Object.values(GEAR).filter(({ from }) => fits(from)).length

// De onde a peça vem: { text, places, odds }. odds já conta a raridade e vale para o melhor dos lugares.
export function sourceOf({ id, rarity, from }, t) {
  const share = (best) => rarityShare(id, rarity, best)
  const names = (hunts) => hunts.map((hunt) => t(hunt))
  if (from.area) return { text: t('fromArea'), places: names(areasOf(id)), odds: (AREA_CHANCE / Math.min(...areasOf(id).map((hunt) => gearIn(hunt).length))) * share(false) }
  if (from.species) return { text: `${t('fromPal')} ${PAL_NAMES[from.species]}`, places: names(huntsOf(from.species)), odds: (SPECIES_CHANCE / gearFrom(from.species).length) * share(false) }
  if (from.boss) {
    const least = Math.min(...from.boss.map((key) => poolOf((other) => other.boss?.includes(key))))
    return { text: t('fromBoss'), places: from.boss.map((key) => `${PAL_NAMES[FOES[key].species]} (${t(FOES[key].floor ? 'realms' : 'boss')})`), odds: (BOSS_CHANCE / least) * share(true) }
  }
  return { text: t('fromChest').replace('{n}', from.chest), places: [], odds: (chestChance(from.chest) / poolOf((other) => other.chest <= from.chest)) * share(true) }
}
export const oddsText = (odds, t) => `${t('oneIn')} ${Math.round(1 / odds).toLocaleString(t('locale'))}`

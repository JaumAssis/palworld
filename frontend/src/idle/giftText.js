import { eggName, gearName } from './gearText'
import { thiefLoss } from './raidRules'
import { skinName } from './skinText'
import { PAL_NAMES, SPHERE_NAMES, talentText } from './strings'

// Um item de presente por extenso. t é o do useIdleText.
export function giftText({ kind, id, amount, species, level, lucky, made, iv, plus, rare, pt, en, icon, until, times }, t) {
  if (kind === 'title' && icon) return `${t('chatBadge')}: ${t('locale').startsWith('pt') ? pt : en}. ${t('badgeWhere')}`
  if (kind === 'title') return `${t('title')}: ${t('locale').startsWith('pt') ? pt : en}. ${t('titleWhere')}`
  if (kind === 'skin') return `${t('skinOne')}: ${skinName(id, t)}`
  if (kind === 'doge' && amount === 1) return '1 Dogecoin'
  if (kind === 'coins' || kind === 'doge') return `${amount} ${t(kind)}`
  if (kind === 'gear') return gearName(id, t)
  if (kind === 'egg' && id) return `${amount}× ${eggName(id, t)}`
  if (kind === 'egg') return `${amount}× ${t(rare ? 'eggRare' : 'egg')}`
  if (kind === 'material') return `${amount.toLocaleString(t('locale'))}× ${t(`item_${id}`)}`
  if (kind === 'stolen') return `-${amount.toLocaleString(t('locale'))}× ${t(`item_${id}`)}`
  if (kind === 'thief') return `${t('thief')}: ${t('thiefText').replace('{loss}', thiefLoss({ until, times }))}`
  if (kind === 'orb') return `${amount}× ${t('orb')}`
  if (kind === 'token') return `${amount}× ${t('token')}`
  if (kind === 'sphere') return `${amount}× ${SPHERE_NAMES[id] ?? id}`
  if (kind === 'key') return t(`key_${id}`)
  if (kind === 'potion') return `${amount}× ${t(`potion_${id}`)}`
  if (kind === 'boost' && amount >= 600 && amount % 60 === 0) return `${t(`boost_${id}`)}, ${amount / 60} ${t('hours')}`
  if (kind === 'boost') return `${t(`boost_${id}`)}, ${amount} ${t('minutes')}`
  return `${PAL_NAMES[species] ?? species}${lucky ? ' Lucky' : ''} ${t('level')} ${level}${made ? ` (${talentText({ iv, plus }, t)})` : ''}`
}

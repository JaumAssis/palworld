import { gearName } from './gearText'
import { PAL_NAMES, SPHERE_NAMES } from './strings'

// Um item de presente por extenso. t é o do useIdleText.
export function giftText({ kind, id, amount, species, level, lucky, rare }, t) {
  if (kind === 'doge' && amount === 1) return '1 Dogecoin'
  if (kind === 'coins' || kind === 'doge') return `${amount} ${t(kind)}`
  if (kind === 'gear') return gearName(id, t)
  if (kind === 'egg') return `${amount}× ${t(rare ? 'eggRare' : 'egg')}`
  if (kind === 'token') return `${amount}× ${t('token')}`
  if (kind === 'sphere') return `${amount}× ${SPHERE_NAMES[id] ?? id}`
  if (kind === 'potion') return `${amount}× ${t(`potion_${id}`)}`
  if (kind === 'boost') return `${t(`boost_${id}`)}, ${amount} ${t('minutes')}`
  return `${PAL_NAMES[species] ?? species}${lucky ? ' Lucky' : ''} ${t('level')} ${level}`
}

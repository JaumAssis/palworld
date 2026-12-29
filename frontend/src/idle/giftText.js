import { PAL_NAMES, SPHERE_NAMES } from './strings'

// Um item de presente por extenso. t é o do useIdleText.
export function giftText({ kind, id, amount, species, level, lucky }, t) {
  if (kind === 'coins' || kind === 'doge') return `${amount} ${t(kind)}`
  if (kind === 'sphere') return `${amount}× ${SPHERE_NAMES[id] ?? id}`
  if (kind === 'potion') return `${amount}× ${t(`potion_${id}`)}`
  if (kind === 'boost') return `${t(`boost_${id}`)}, ${amount} ${t('minutes')}`
  return `${PAL_NAMES[species] ?? species}${lucky ? ' Lucky' : ''} ${t('level')} ${level}`
}

import { HUNTERS, MERCENARIES } from './peopleRules'
import { SKIN_GROUPS, VIP_SKINS, leaderOfSkin } from './skins'
import { PAL_NAMES } from './strings'

// O nome de uma skin e de onde ela vem. t é o do useIdleText. Nas facções, vários humanos têm o mesmo nome: as skins deles têm um texto só delas.
const CATCHABLE = [...HUNTERS, ...MERCENARIES]
const isFaction = (id) => SKIN_GROUPS.foes.includes(id) && !CATCHABLE.includes(id)
export function skinName(id, t) {
  if (leaderOfSkin(id)) return leaderOfSkin(id).name
  return SKIN_GROUPS.wanted.includes(id) || CATCHABLE.includes(id) ? PAL_NAMES[id] : t(`skin_${id}`)
}
const campOf = (id) => ['associacao', 'chama_eterna', 'milicia', 'pesquisas', 'ninjas', 'decaido', 'celeste'].find((camp) => id.startsWith(camp))
export function skinFrom(id, t) {
  if (leaderOfSkin(id)) return t('skinIsLeader')
  if (SKIN_GROUPS.wanted.includes(id)) return t('skinIsWanted')
  if (isFaction(id)) return t(`camp_${campOf(id)}`)
  if (HUNTERS.includes(id)) return t('skinIsHunter')
  if (MERCENARIES.includes(id)) return t('skinIsMercenary')
  return t(VIP_SKINS.includes(id) ? 'skinIsVip' : `skinFrom_${id}`)
}

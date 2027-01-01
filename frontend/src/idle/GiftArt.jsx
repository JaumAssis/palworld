import { MATERIALS } from './gear/gear'
import { pieceOf } from './gearRules'
import ChatIcon from './ChatIcon'
import EggIcon from './EggIcon'
import Icon from './Icon'
import ItemIcon from './ItemIcon'
import { LeaderKey } from './LeaderArt'
import PalSprite from './PalSprite'
import PotionIcon from './PotionIcon'
import SkinArt from './SkinArt'
import SphereIcon from './SphereIcon'

const ICONS = { coins: 'coin', doge: 'doge', token: 'token', orb: 'orb', egg: 'egg', thief: 'thief', title: 'leaders' }

// A figura de um item de presente ou de prêmio.
export default function GiftArt({ item: { kind, id, species, lucky, icon, color } }) {
  if (kind === 'title' && icon) return <ChatIcon icon={icon} color={color} size={45} />
  if (kind === 'pal') return <PalSprite id={species} kind={lucky ? 'lucky' : undefined} size={48} />
  if (kind === 'sphere' || id === 'capture') return <SphereIcon id={kind === 'sphere' ? id : 'pal'} size={36} />
  if (kind === 'gear') return <ItemIcon id={pieceOf(id).id} icon={pieceOf(id).icon} />
  if (kind === 'material' || kind === 'stolen') return <ItemIcon id={id} icon={MATERIALS[id].icon} />
  if (kind === 'skin') return <SkinArt id={id} />
  if (kind === 'egg' && id) return <EggIcon id={id} />
  if (kind === 'key') return <LeaderKey id={id} />
  if (kind === 'potion') return <PotionIcon id={id} />
  return <Icon name={ICONS[kind] ?? id} size={36} />
}

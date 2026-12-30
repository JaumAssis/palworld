import { pieceOf } from './gearRules'
import Icon from './Icon'
import ItemIcon from './ItemIcon'
import PalSprite from './PalSprite'
import PotionIcon from './PotionIcon'
import SphereIcon from './SphereIcon'

const ICONS = { coins: 'coin', doge: 'doge', token: 'token', egg: 'egg' }

// A figura de um item de presente ou de prêmio.
export default function GiftArt({ item: { kind, id, species, lucky } }) {
  if (kind === 'pal') return <PalSprite id={species} kind={lucky ? 'lucky' : undefined} size={48} />
  if (kind === 'sphere' || id === 'capture') return <SphereIcon id={kind === 'sphere' ? id : 'pal'} size={36} />
  if (kind === 'gear') return <ItemIcon id={pieceOf(id).id} icon={pieceOf(id).icon} />
  if (kind === 'potion') return <PotionIcon id={id} />
  return <Icon name={ICONS[kind] ?? id} size={36} />
}

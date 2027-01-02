import { PAL_SKINS, isPalSkin } from './palSkins'
import { SKIN_IDS, VIP_SKINS } from './skins'
import { skinName } from './skinText'
import { useIdleText } from './strings'
import PalSprite from './PalSprite'
import TrainerSprite from './TrainerSprite'

const LOOKS = Object.fromEntries([...SKIN_IDS, ...VIP_SKINS].map((id) => [id, { costume: id }])) // sempre os mesmos objetos: a figura é pintada uma vez só

// O personagem, ou o Pal, com uma skin, de frente e inteiro dentro do quadro, para listas e prêmios.
export default function SkinArt({ id, trainer = 'jogador', size = 48 }) {
  const { t } = useIdleText()
  if (isPalSkin(id)) return <PalSprite id={PAL_SKINS[id].species} kind={PAL_SKINS[id].look} size={size} label={skinName(id, t)} />
  return <TrainerSprite trainer={trainer} look={LOOKS[id]} size={size} fit />
}

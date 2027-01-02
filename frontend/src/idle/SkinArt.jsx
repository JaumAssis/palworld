import { SKIN_IDS, VIP_SKINS } from './skins'
import TrainerSprite from './TrainerSprite'

const LOOKS = Object.fromEntries([...SKIN_IDS, ...VIP_SKINS].map((id) => [id, { costume: id }])) // sempre os mesmos objetos: a figura é pintada uma vez só

// O personagem com uma skin, de frente e inteiro dentro do quadro, para listas e prêmios.
export default function SkinArt({ id, trainer = 'jogador', size = 48 }) {
  return <TrainerSprite trainer={trainer} look={LOOKS[id]} size={size} fit />
}

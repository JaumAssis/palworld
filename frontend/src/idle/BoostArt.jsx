// As figuras dos boosts de XP na loja, montadas por scripts/palidle_boosts.py com os sprites do jogo.
import url from './icons/boosts.png'

const ORDER = ['playerXp', 'palXp', 'bothXp']

// O nome do boost vem escrito ao lado, por isso a figura fica fora do leitor de tela.
export default function BoostArt({ id }) {
  return <span className="ph-boost-art" aria-hidden="true" style={{ backgroundImage: `url(${url})`, backgroundPosition: `${-80 * ORDER.indexOf(id)}px 0` }} />
}

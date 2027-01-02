// As skins: uma aparência por cima da roupa. Só mudam o desenho (dress.js e sprites.js); os bônus continuam os do equipamento vestido.
// Umas se compram (SKIN_PRICES), outras vêm do servidor, como presente, e as do VIP só se usam enquanto ele vale. O texto sai de skinText.js.
// As de elemento e a de campeão dependem de vitórias, que quem conta é o servidor (backend/idle/feats.js).
// O desenho das feitas aqui é skin_id em STYLES (dress.js) e na lista de palidle_hats.py. As dos líderes usam a roupa e a cabeça deles; as dos
// humanos trocam o personagem inteiro pela folha do humano, e o id é o próprio id dele. As dos Pals estão em palSkins.js, mas entram na mesma lista.
import { isHuman } from './balance.js'
import { KEYS, LEADERS } from './leaderRules.js'
import { PAL_SKIN_IDS, isPalSkin } from './palSkins.js'
import { WANTED } from './wantedRules.js'

export const ELEMENT_SKINS = ['normal', 'grass', 'ground', 'water', 'electric', 'fire', 'ice', 'dark', 'dragon'] // o nome é o do elemento (SPECIES[id].el)
export const ELEMENT_WINS = 1000 // vitórias no PvP com o time todo daquele elemento
export const CHAMPION_WINS = 5 // semanas da Arena em 1º lugar, seguidas ou não
export const VIP_SKINS = ['tycoon', 'neon']

// Dois de cada tipo de inimigo, com roupa ou arma que nenhum Procurado tem: muitos deles são desenhos iguais (o Esmagador e o Grill, por exemplo).
export const FOE_SKINS = [
  'cacador_bastao', 'cacador_espadachim', 'fia', 'domador_efervescente', 'associacao_fiel', 'associacao_juiz_giratoria', 'chama_eterna_martir_foguete', 'chama_eterna_martir_missil',
  'milicia_lamineiro', 'milicia_fogueteiro', 'pesquisas_agente_missil', 'pesquisas_agente_chamas', 'ninjas_ninja_inferior_besta', 'ninjas_ninja_superior_besta',
  'decaido_guerreiro_clava', 'decaido_elite_foguete', 'celeste_executor',
]
// Os gêmeos Dyna e Mite são o mesmo desenho: uma skin só.
export const WANTED_SKINS = WANTED.filter((id) => id !== 'procurado_mite')
// Zenara fica de fora: ninguém sabe como ela é (Mystery.jsx).
export const LEADER_SKINS = LEADERS.slice(0, KEYS).map(({ id }) => `leader_${id}`)

// Os grupos da loja. coin: doge (Dogecoins) ou orbs (Orbes de Dragão Valiosos), como no progresso. Quem confere o gasto é backend/idle/guard.js.
export const SKIN_GROUPS = { wanted: WANTED_SKINS, foes: FOE_SKINS, leaders: LEADER_SKINS, others: ['maid'] }
const ORBS = 30
export const SKIN_PRICES = {
  maid: { coin: 'doge', cost: 75 },
  ...Object.fromEntries([...WANTED_SKINS, ...FOE_SKINS, ...LEADER_SKINS].map((id) => [id, { coin: 'orbs', cost: ORBS }])),
}

export const PRIZE_SKINS = ['champion', ...ELEMENT_SKINS]
export const SKIN_IDS = [...new Set([...PRIZE_SKINS, ...Object.keys(SKIN_PRICES), ...PAL_SKIN_IDS])] // as que são da pessoa para sempre
const KNOWN = new Set([...SKIN_IDS, ...VIP_SKINS])
export const isSkin = (id) => KNOWN.has(id)
// Quantas vitórias cada skin pede, para as que pedem. O nome da conta no servidor é o da própria skin.
export const winsFor = (id) => (id === 'champion' ? CHAMPION_WINS : ELEMENT_SKINS.includes(id) ? ELEMENT_WINS : 0)

// As que a pessoa tem, na ordem da lista.
export const loadSkins = (raw) => SKIN_IDS.filter((id) => Array.isArray(raw) && raw.includes(id))
// As que o personagem pode vestir agora, e se pode vestir esta.
export const closetOf = ({ skins, vip }, now) => [...(vip > now ? VIP_SKINS : []), ...skins.filter((id) => !isPalSkin(id))]
export const mayWear = (save, now, id) => closetOf(save, now).includes(id)

// O líder de uma skin de líder, ou undefined.
const LEADER_OF = new Map(LEADERS.slice(0, KEYS).map((leader) => [`leader_${leader.id}`, leader]))
export const leaderOfSkin = (id) => LEADER_OF.get(id)
export const isHumanSkin = (id) => typeof id === 'string' && isHuman(id) // o desenho já vem com roupa e arma: o equipamento não aparece

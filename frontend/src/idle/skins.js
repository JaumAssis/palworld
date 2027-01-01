// As skins: uma aparência por cima da roupa. Só mudam o desenho (dress.js); os bônus continuam os do equipamento vestido.
// Umas se compram com Orbes de Dragão Valiosos, na loja de Skins; as outras vêm do servidor, como presente. O texto é skin_id e skinFrom_id, em
// strings.js. O desenho é skin_id em STYLES (dress.js) e na lista de palidle_hats.py.
export const SKIN_PRICES = { maid: 5 } // em Orbes. Quem confere o gasto é backend/idle/guard.js
export const SKIN_IDS = ['champion', 'maid'] // champion: 1º lugar da semana da Arena
export const isSkin = (id) => SKIN_IDS.includes(id)
export const SHOP_SKINS = SKIN_IDS.filter((id) => SKIN_PRICES[id])
export const PRIZE_SKINS = SKIN_IDS.filter((id) => !SKIN_PRICES[id])

// As que a pessoa tem, na ordem da lista.
export const loadSkins = (raw) => SKIN_IDS.filter((id) => Array.isArray(raw) && raw.includes(id))

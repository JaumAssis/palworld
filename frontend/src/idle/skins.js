// As skins: uma aparência por cima da roupa. Só mudam o desenho (dress.js); os bônus continuam os do equipamento vestido.
// Vêm sempre do servidor, como presente: não se ganham caçando nem se compram. O texto é skin_id e skinFrom_id, em strings.js.
// O desenho é skin_id em STYLES (dress.js) e na lista de palidle_hats.py.
export const SKIN_IDS = ['champion'] // champion: 1º lugar da semana da Arena
export const isSkin = (id) => SKIN_IDS.includes(id)

// As que a pessoa tem, na ordem da lista.
export const loadSkins = (raw) => SKIN_IDS.filter((id) => Array.isArray(raw) && raw.includes(id))

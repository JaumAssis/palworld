import { isSkin } from './skins.js'

// As peças que podem aparecer com uma skin. look.over guarda as escolhidas, juntas por _, e look.bare as desliga todas sem esquecer a escolha.
// Sem over, aparecem as de sempre: a arma e a barreira do escudo.
export const OVER = ['head', 'body', 'weapon', 'shield', 'neck']
const FIRST = ['weapon', 'shield']
export const chosenOver = ({ over }) => (typeof over === 'string' ? OVER.filter((part) => over.split('_').includes(part)) : FIRST)
export const shownOver = (look) => (look.bare ? [] : chosenOver(look))

// Aparência do jogador: troca as cores originais do sprite por outra paleta, sem criar arquivo novo.
// Aqui não há DOM: recolor() recebe os pixels prontos (ver sprites.js).

export const PARTS = ['hair', 'skin', 'shirt', 'pants']

// Cores de cada parte no sprite, da mais escura para a mais clara, e as linhas do quadro em que valem
// (a mesma cor pode estar no cabelo e na bota). Contorno, olhos, cinto e barra da calça não mudam.
const SOURCE = {
  jogador: {
    hair: { rows: [0, 50], colors: ['2f153d', '391f40', '412841', '523b4c'] },
    skin: { rows: [34, 70], colors: ['532624', '64382a', '703333', 'a2503d', 'cd7754', 'ed996d', 'ffbf94'] },
    shirt: { rows: [43, 67], colors: ['5b2a25', '7d3f24', '9c5c31', 'b47543', 'e4aa7a'] },
    pants: { rows: [61, 95], colors: ['122032', '14242e', '1d2f31', '263733', '3e4a42'] },
  },
  jogadora: {
    hair: { rows: [0, 50], colors: ['212730', '28322f', '354235', '414f3b', '636d57'] },
    skin: { rows: [34, 70], colors: ['6e3b3e', 'a15d4f', 'ce876a', 'f0ab86', 'ffcaa6'] },
    shirt: { rows: [43, 67], colors: ['4f2324', '693121', '81492a', '935d37', 'bf8c67'] },
    pants: { rows: [61, 95], colors: ['121f31', '13232d', '1c2d2f', '243531', '3b463f', '636d57'] },
  },
}

// Cada opção tem 5 tons, do escuro ao claro. 'original' mantém o sprite como é.
export const COLORS = {
  hair: {
    black: ['15151f', '20202c', '2c2c3a', '3a3a4a', '5a5a6c'], brown: ['2e1a18', '452820', '5e382a', '7a4c36', 'a06c4a'],
    blond: ['7a4c1c', 'a87428', 'd09c3c', 'ecc25c', 'fce498'], red: ['5a1a1c', '8a2c20', 'b84624', 'dc6a30', 'f49a58'],
    white: ['6c7288', '949cb0', 'bac2d0', 'dce2ea', 'ffffff'], pink: ['7a2458', 'a83c78', 'd45c98', 'f084b4', 'fcb8d4'],
    blue: ['18285c', '244088', '3460b4', '5088d8', '88b8f0'], purple: ['34185c', '4e2888', '6e40b0', '9464d4', 'bc98f0'],
  },
  skin: {
    fair: ['7c4440', 'b87464', 'e4a88c', 'f8ccb0', 'ffe6d4'], light: ['74403a', 'ac6850', 'dc9874', 'f4bc94', 'ffdcbc'],
    tan: ['5c3028', '8c5038', 'b87850', 'd49c6c', 'ecc090'], brown: ['482420', '6c3c2c', '905840', 'b07854', 'cc9870'],
    dark: ['30181c', '4a2a28', '684034', '845644', 'a07058'], deep: ['20121a', '341e22', '4c2e2c', '64403a', '80584c'],
  },
  shirt: {
    red: ['4c1424', '781c2c', 'a42c34', 'cc4840', 'ec8068'], orange: ['682c18', '984418', 'c8641c', 'ec8c30', 'fcbc6c'],
    green: ['14383c', '1c5844', '2c7c4c', '4ca458', '8cd07c'], blue: ['14244c', '1c3c7c', '2c5cac', '4884d4', '84b8f0'],
    purple: ['2c1848', '482870', '683c9c', '8c5cc4', 'b890e4'], pink: ['642048', '94346c', 'c45490', 'e880b0', 'fcb8d4'],
    white: ['5c6078', '888ea4', 'b4bac8', 'd8dce4', 'fafafa'], black: ['14141e', '1e1e2a', '2a2a38', '3a3a4a', '585a6c'],
  },
  pants: {
    black: ['12121a', '181822', '20202c', '2a2a38', '44465a'], blue: ['14204c', '1a2c64', '243e84', '3458a8', '5c84cc'],
    brown: ['2c1a1c', '3c2622', '52362a', '6c4a36', '946c4c'], sand: ['5c4434', '745a40', '947850', 'b49866', 'd4bc8c'],
    red: ['3c1424', '541a2a', '742430', '983438', 'bc5850'], green: ['143028', '1a4030', '245638', '347044', '589460'],
    purple: ['24183c', '322050', '462e6c', '5e4088', '8464ac'], gray: ['34384c', '444a5e', '5a6076', '767c90', '9ca2b2'],
  },
}

export const ORIGINAL = Object.freeze({ hair: 'original', skin: 'original', shirt: 'original', pants: 'original' })
const RGB = (hex) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16))

// Cor que representa a opção no botão de escolha.
export const swatch = (trainer, part, id) => {
  const tones = Object.hasOwn(COLORS[part], id) ? COLORS[part][id] : SOURCE[trainer][part].colors
  return `#${tones[Math.floor(tones.length * 0.6)]}`
}

// Vem do localStorage, que a pessoa pode editar: só passa opção conhecida. costume é a skin em uso (skins.js); se a pessoa tem
// mesmo a skin, quem confere é engine.js e, no servidor, guard.js.
export function cleanLook(raw) {
  const colors = Object.fromEntries(PARTS.map((part) => {
    const id = raw?.[part]
    return [part, typeof id === 'string' && Object.hasOwn(COLORS[part], id) ? id : 'original']
  }))
  return {
    ...colors,
    ...(isSkin(raw?.costume) && { costume: raw.costume }),
    ...(typeof raw?.over === 'string' && { over: chosenOver(raw).join('_') || 'none' }),
    ...(raw?.bare === 'yes' && { bare: 'yes' }),
  }
}

export const NICK_MAX = 16
const NICK = /^[\p{L}\p{N}_]{3,16}$/u

// Devolve o nickname pronto ou '' se não servir: 3 a 16 letras, números ou _.
export function cleanNick(raw) {
  const nick = typeof raw === 'string' ? raw.trim().normalize('NFC') : ''
  return NICK.test(nick) ? nick : ''
}

// Troca as cores direto em data (RGBA) de uma folha de quadros quadrados.
export function recolor(data, width, frame, trainer, look) {
  const swaps = new Map()
  for (const part of PARTS) {
    const tones = COLORS[part][look[part]]
    if (!tones) continue
    const { rows, colors } = SOURCE[trainer][part]
    colors.forEach((hex, i) => {
      const to = RGB(tones[Math.round((i / (colors.length - 1)) * (tones.length - 1))])
      const key = parseInt(hex, 16)
      swaps.set(key, [...(swaps.get(key) ?? []), { rows, to }])
    })
  }
  if (swaps.size === 0) return
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue
    const options = swaps.get((data[i] << 16) | (data[i + 1] << 8) | data[i + 2])
    if (!options) continue
    const row = Math.floor(i / 4 / width) % frame
    const swap = options.find(({ rows }) => row >= rows[0] && row <= rows[1])
    if (swap) [data[i], data[i + 1], data[i + 2]] = swap.to
  }
}

// O equipamento no personagem: pinta as roupas, a arma, o escudo e o chapéu em cima da folha de quadros dele.
// Aqui não há DOM: dress() recebe os pixels prontos (ver sprites.js). A folha tem 8 colunas; as linhas são direita,
// esquerda, frente e costas, andando e depois parado.
import { GEAR, WEAR } from './gear/gear.js'
import { HEADS, SHEET } from './gear/heads.js'

const VIEWS = ['right', 'left', 'front', 'back']
const INK = [13, 13, 27]
const ramp = (text) => text.split(' ').map((hex) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)))

// Tons do escuro ao claro.
const R = {
  sand: ramp('6a4a34 8c6844 b08c5c d0b07c ecd4a4'), snow: ramp('5c7488 86a2b4 b0c8d4 d4e4ea f8fcff'), tropic: ramp('7c2c1c ac4420 d8682c f09448 fcc47c'),
  navy: ramp('182448 24386c 345498 5078c0 84a8e0'), hide: ramp('3c2420 5a3a2c 7c5440 9c7050 c09470'), fur: ramp('8c7c74 b4a498 d8ccbc f0e8dc ffffff'), ivory: ramp('786450 a48c6c ccb48c e8d4ac fcf0d0'),
  rust: ramp('4c2824 74402e 9c5c40 c08058 e4ac80'), steel: ramp('2c303c 484e5c 6c7484 98a2b0 d0d8e0'), silver: ramp('4c5468 747e94 a0acbe ccd6e2 ffffff'), dark: ramp('12121c 1e1e2c 2e2e40 444458 686880'),
  teal: ramp('14444c 1c6468 2c8c8c 54b8b4 a4ece4'), red: ramp('4c1018 78181c a82824 d44c38 f48c6c'), blue: ramp('102c5c 184888 2468b4 4494dc 90ccf8'), violet: ramp('281848 402870 5c3c98 8460c0 b898e4'),
  gold: ramp('6c4414 9c6c1c d0982c f0c44c fcec9c'), bone: ramp('58504c 847a70 b4a898 dcd2c0 fcf8ec'), coral: ramp('7c2c34 b04848 e07060 f49c80 fcd0b0'), robot: ramp('1c2c5c 2c448c 4464bc 6c8cdc a8c0f8'), depresso: ramp('142c5c 1c4480 2c64a4 4888c8 78b4e8'),
  royal: ramp('1c1450 2c2080 4434b4 6c5cdc a89cf8'), pink: ramp('6c1c44 a83468 e0588c f488b0 fcc0d4'), leaf: ramp('2c4c30 4c7c3c 78ac54 a8d078 dcf0b4'),
}
const GLOW = { cyan: [124, 252, 244], gold: [252, 220, 84], red: [255, 84, 72], ice: [190, 240, 255], white: [255, 255, 255], violet: [206, 140, 255] }

// chest: peito; arms: braços (sem isso, ficam de fora); legs; boots; trim: cinto, punhos e canos; pads: ombreiras; collar: gola de pele;
// skirt: a peça desce até a coxa; glow: luz do peito; cape e wings: capa e asas; tail: cauda; blindfold: venda nos olhos; beard: barba;
// gown: saia rodada até abaixo do joelho, com avental; bow: laço no pescoço.
const pelt = (chest) => ({ chest, arms: R.hide, legs: R.hide, boots: R.rust, trim: R.ivory, collar: R.fur, skirt: chest })
const metal = (chest, arms, trim, glow) => ({ chest, arms, legs: R.hide, boots: chest, trim, pads: { tones: chest, size: 3 }, collar: R.fur, glow })
const plate = (tones, legs, glow, size = 4, trim = R.silver) => ({ chest: tones, arms: tones, legs, boots: tones, trim, pads: { tones, size }, skirt: tones, glow })
const STYLES = {
  cloth_outfit: { chest: R.sand, arms: R.sand, legs: R.hide, boots: R.hide, trim: R.blue, skirt: R.sand },
  tundra_outfit: { chest: R.snow, arms: R.snow, legs: R.navy, boots: R.hide, trim: R.blue, skirt: R.snow, collar: R.fur },
  tropical_outfit: { chest: R.tropic, legs: R.sand, boots: R.hide, trim: R.teal, skirt: R.tropic },
  pelt_armor: pelt(R.sand), warm_pelt_armor: pelt(R.snow), cool_pelt_armor: pelt(R.coral),
  metal_armor: metal(R.rust, R.hide, R.steel), warm_metal_armor: metal(R.snow, R.navy, R.steel), cool_metal_armor: metal(R.coral, R.hide, R.steel),
  refined_metal_armor: metal(R.steel, R.hide, R.silver, GLOW.ice), warm_refined_metal_armor: metal(R.silver, R.violet, R.steel, GLOW.cyan), cool_refined_metal_armor: metal(R.red, R.dark, R.silver, GLOW.gold),
  pal_metal_armor: metal(R.bone, R.dark, R.gold, GLOW.gold), warm_pal_metal_armor: metal(R.silver, R.violet, R.teal, GLOW.violet), cool_pal_metal_armor: metal(R.coral, R.bone, R.gold, GLOW.cyan),
  plasteel_armor: plate(R.silver, R.dark, GLOW.white), light_plasteel_armor: plate(R.violet, R.dark, GLOW.white), cool_plasteel_armor: plate(R.red, R.dark, GLOW.white), warm_plasteel_armor: plate(R.teal, R.dark, GLOW.white),
  hexolite_armor: plate(R.silver, R.navy, GLOW.cyan, 5, R.navy), warm_hexolite_armor: plate(R.teal, R.steel, GLOW.white, 5), light_hexolite_armor: plate(R.dark, R.steel, GLOW.gold, 5, R.steel), cool_hexolite_armor: plate(R.red, R.dark, GLOW.white, 5, R.dark),
  ancient_armor: { ...plate(R.bone, R.dark, GLOW.cyan, 5, R.dark), arms: R.dark }, warm_ancient_armor: { ...plate(R.blue, R.dark, GLOW.cyan, 5, R.dark), arms: R.dark },
  light_ancient_armor: { ...plate(R.dark, R.dark, GLOW.cyan, 5, R.steel), arms: R.dark }, cool_ancient_armor: { ...plate(R.rust, R.dark, GLOW.cyan, 5, R.dark), arms: R.dark },
  hallowed_plate_mail: { ...plate(R.silver, R.steel, GLOW.red, 5, R.gold), pads: { tones: R.gold, size: 5 }, cape: R.red },
  v1_armor: { ...plate(R.robot, R.robot, GLOW.gold, 4, R.dark), wings: R.gold }, v2_armor: { ...plate(R.red, R.red, GLOW.gold, 4, R.dark), wings: R.gold },
  // Roupas de baixo: só aparecem sem nada por cima.
  warm_undershirt: { chest: R.blue }, cool_undershirt: { chest: R.red }, multiclimate_undershirt: { chest: R.dark, arms: R.dark },
  // As roupas dos Líderes (leaderRules.js): só eles usam.
  leader_zoe: { chest: R.dark, arms: R.dark, legs: R.fur, boots: R.pink, trim: R.pink, skirt: R.dark, glow: [255, 214, 70] },
  leader_lily: { chest: R.leaf, arms: R.snow, legs: R.leaf, boots: R.bone, trim: R.gold, skirt: R.leaf },
  leader_axel: { chest: R.blue, legs: R.sand, boots: R.gold, trim: R.gold, glow: [255, 214, 70] },
  leader_marcus: { chest: R.dark, arms: R.fur, legs: R.dark, boots: R.dark, trim: R.gold, collar: R.steel, skirt: R.dark, cape: R.dark },
  leader_victor: { chest: R.dark, arms: R.dark, legs: R.dark, boots: R.dark, trim: R.steel, skirt: R.dark, cape: R.dark, glow: GLOW.white, blindfold: R.dark },
  leader_saya: { chest: R.violet, arms: R.dark, legs: R.navy, boots: R.violet, trim: R.gold, skirt: R.dark },
  leader_bjorn: { chest: R.hide, legs: R.rust, boots: R.hide, trim: R.steel, pads: { tones: R.bone, size: 5 }, skirt: R.steel, beard: R.snow },
  leader_auri: { chest: R.snow, arms: R.snow, legs: R.blue, boots: R.gold, trim: R.gold, skirt: R.snow, cape: R.blue, glow: GLOW.cyan },
  leader_zenara: { chest: R.dark, arms: R.fur, legs: R.fur, boots: R.fur, trim: R.gold, collar: R.gold, skirt: R.fur, cape: R.fur, pads: { tones: R.fur, size: 5 } },
  // As skins (skins.js).
  skin_maid: { chest: R.dark, arms: R.dark, legs: R.snow, boots: R.dark, trim: R.snow, pads: { tones: R.dark, size: 4 }, collar: R.snow, gown: { tones: R.dark, apron: R.snow }, bow: R.red },
  skin_champion: { chest: R.ivory, arms: R.silver, legs: R.snow, boots: R.gold, trim: R.gold, skirt: R.royal, pads: { tones: R.gold, size: 5 }, collar: R.gold, cape: R.royal, glow: GLOW.cyan },
  depresso_armor: { chest: R.depresso, arms: R.depresso, legs: R.depresso, boots: R.depresso, trim: R.depresso, skirt: R.depresso, tail: R.depresso },
}
const GEMS = { fire: GLOW.red, ice: GLOW.ice, water: [84, 160, 255], electric: GLOW.gold, grass: [120, 224, 96], ground: [224, 148, 72], dark: GLOW.violet, dragon: [240, 104, 220], normal: GLOW.white }

// De que parte do corpo é cada cor do desenho original.
const PARTS = {
  jogador: { shirt: ['5b2a25', '7d3f24', '9c5c31', 'b47543', 'e4aa7a'], skin: ['532624', '64382a', '703333', 'a2503d', 'cd7754', 'ed996d', 'ffbf94'], belt: ['623b19', '8b5c12', 'b38125', 'd3a141', 'f4c673'], cuff: ['474355', '6b676e', '908e8b', 'b0afa4', 'd3d0c2'], legs: ['122032', '14242e', '1d2f31', '263733', '3e4a42'], eyes: ['fafafa', '603c2c', '714732'] },
  jogadora: { shirt: ['4f2324', '693121', '81492a', '935d37', 'bf8c67'], skin: ['6e3b3e', 'a15d4f', 'ce876a', 'f0ab86', 'ffcaa6'], belt: ['613b1a', '8b5b12', 'b28025', 'd2a041', 'f3c573'], cuff: ['736c77', '9b9696', 'bcb9b2', 'dbd5ca'], legs: ['121f31', '13232d', '1c2d2f', '243531', '3b463f', '354235', '414f3b', '636d57'], eyes: ['fafafa', '409660'] },
}
// Os tons do cabelo, do escuro ao claro: os disfarces pintam por cima o que sobra dele.
const HAIR = {
  jogador: ['2f153d', '391f40', '412841', '523b4c'].map((hex) => parseInt(hex, 16)), jogadora: ['212730', '28322f', '354235', '414f3b', '636d57'].map((hex) => parseInt(hex, 16)),
}
// cor -> [parte, tom de 0 a 1]
const KEYS = Object.fromEntries(Object.entries(PARTS).map(([trainer, parts]) => [trainer, new Map(
  Object.entries(parts).flatMap(([part, colors]) => colors.map((hex, n) => [parseInt(hex, 16), [part, n / (colors.length - 1)]])),
)]))
// A barreira do escudo, na cor da raridade dele (as mesmas de .ph-rare-N, em hud.css).
const BARRIER = [[206, 218, 236], [108, 226, 112], [84, 178, 255], [204, 124, 255], [255, 194, 72]]
const HEX = 5.2 // raio de cada favo
// A distância de um ponto até a borda do favo onde ele está, e a linha desse favo.
function comb(x, y) {
  const [w, h] = [HEX * Math.sqrt(3), HEX * 1.5]
  let [first, second, line] = [Infinity, Infinity, 0]
  for (let row = Math.floor(y / h); row <= Math.floor(y / h) + 1; row++) {
    const shift = row % 2 ? w / 2 : 0
    for (let col = Math.floor((x - shift) / w); col <= Math.floor((x - shift) / w) + 1; col++) {
      const far = Math.hypot(x - col * w - shift, y - row * h)
      if (far < first) [first, second, line] = [far, first, row * 3 + col]
      else if (far < second) second = far
    }
  }
  return { edge: (second - first) / 2, line }
}
const STRAP = [R.hide[3], R.hide[1]]

const tone = (tones, k) => tones[Math.round(k * (tones.length - 1))]

// O que se vê de cada quadro: onde ficam a cabeça e o tronco, e a parte de cada pixel.
function study(source, width, frame, trainer, left, top) {
  const keys = KEYS[trainer]
  const parts = new Array(frame * frame)
  let [head, shoulders] = [frame, frame]
  const at = (x, y) => ((top + y) * width + left + x) * 4
  for (let y = 0; y < frame; y++) {
    for (let x = 0; x < frame; x++) {
      const i = at(x, y)
      if (source[i + 3] === 0) continue
      if (y < head) head = y
      const key = keys.get((source[i] << 16) | (source[i + 1] << 8) | source[i + 2])
      parts[y * frame + x] = key ?? ['ink', 0]
      if (key?.[0] === 'shirt' && y < shoulders) shoulders = y
    }
  }
  const span = (from, to, fits) => {
    let [lo, hi] = [frame, 0]
    for (let y = from; y < to; y++) for (let x = 0; x < frame; x++) if (parts[y * frame + x] && fits(parts[y * frame + x][0])) [lo, hi] = [Math.min(lo, x), Math.max(hi, x)]
    return [lo, hi]
  }
  const [headLeft, headRight] = span(head, head + 16, () => true)
  const [bodyLeft, bodyRight] = span(shoulders + 1, shoulders + 6, (part) => part !== 'ink')
  return { parts, head, shoulders, headX: Math.floor((headLeft + headRight + 1) / 2), bodyLeft, bodyRight, bodyX: Math.floor((bodyLeft + bodyRight + 1) / 2) }
}

// Parado, o personagem respira: os ombros e as mãos sobem e descem 1 ponto. O topo da cabeça continua na mesma linha, então
// não dá para medir isso no quadro; são estes os pontos que o equipamento anda em cada um.
const BREATH = [0, 0, -1, -1, 0, 0, 1, 1]

// worn: { head, body, under, weapon, shield, neck1, neck2 }, com o id da peça, e costume, a skin (skins.js), que cobre a roupa e a cabeça. source: os pixels originais, de antes de trocar
// as cores. atlas e heads: { data, width } de gear/wear.png e de gear/heads.png.
export function dress(data, source, width, frame, trainer, worn, atlas, heads) {
  const skin = worn.costume && `skin_${worn.costume}`
  const style = STYLES[skin] ?? STYLES[worn.body] ?? STYLES[worn.under]
  const [weapon, shield] = [worn.weapon, worn.shield].map((id) => GEAR[id])
  const hat = HEADS[skin] ?? HEADS[worn.head]
  const gem = !skin && [worn.neck1, worn.neck2].map((id) => GEAR[id]).find(Boolean)
  if (!style && !hat && !weapon && !shield && !gem) return
  let first = null
  for (let n = 0; n < (data.length / 4 / width / frame) * 8; n++) {
    const [left, top] = [(n % 8) * frame, Math.floor(n / 8) * frame]
    const view = VIEWS[Math.floor(n / 8) % 4]
    const side = view === 'right' ? 1 : view === 'left' ? -1 : 0
    const at = (x, y) => ((top + y) * width + left + x) * 4
    const still = n % 64 >= 32
    const { parts, head: crown, shoulders: neckline, ...own } = study(source, width, frame, trainer, left, top)
    // Parado, as peças partem todas do primeiro quadro da linha: o que muda nelas é só a respiração.
    if (n % 8 === 0) first = { head: crown, shoulders: neckline, ...own }
    const { headX, bodyLeft, bodyRight, bodyX } = still ? first : own
    const head = still ? first.head + BREATH[n % 8] : crown
    const shoulders = still ? first.shoulders + BREATH[n % 8] : neckline
    // behind: só onde ainda não há nada, para ficar atrás do corpo.
    const put = (x, y, color, behind) => {
      if (x < 0 || y < 0 || x >= frame || y >= frame) return
      const i = at(x, y)
      if (behind && data[i + 3] > 0) return
      data[i] = color[0]
      data[i + 1] = color[1]
      data[i + 2] = color[2]
      data[i + 3] = 255
    }
    // Uma cor translúcida por cima do que já está ali.
    const glaze = (x, y, color, alpha) => {
      if (x < 0 || y < 0 || x >= frame || y >= frame) return
      const i = at(x, y)
      const under = (data[i + 3] / 255) * (1 - alpha)
      for (let c = 0; c < 3; c++) data[i + c] = Math.round((color[c] * alpha + data[i + c] * under) / (alpha + under))
      data[i + 3] = Math.round((alpha + under) * 255)
    }
    // Uma mancha arredondada, com luz de cima e contorno.
    const blob = (cx, cy, rx, ry, tones, behind) => {
      for (let y = -ry - 1; y <= ry + 1; y++) {
        for (let x = -rx - 1; x <= rx + 1; x++) {
          const near = (x / (rx + 0.3)) ** 2 + (y / (ry + 0.3)) ** 2
          if (near <= 1) put(cx + x, cy + y, tone(tones, Math.max(0, Math.min(1, 0.62 - y / (2.4 * ry) - x / (6 * rx)))), behind)
          else if ((x / (rx + 1.2)) ** 2 + (y / (ry + 1.2)) ** 2 <= 1) put(cx + x, cy + y, INK, behind)
        }
      }
    }
    // Um quadro de uma das folhas. mirror vira para o outro lado.
    // free: só pinta onde ela deixar.
    const stamp = (cell, x0, y0, { mirror, behind, free, from = atlas, size = WEAR.size, columns = WEAR.columns } = {}) => {
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = ((Math.floor(cell / columns) * size + y) * from.width + (cell % columns) * size + (mirror ? size - 1 - x : x)) * 4
          if (from.data[i + 3] > 0 && (!free || free(x0 + x, y0 + y))) put(x0 + x, y0 + y, [from.data[i], from.data[i + 1], from.data[i + 2]], behind)
        }
      }
    }

    if (style) {
      const waist = neckline + 19
      for (let x = 0; x < frame; x++) {
        let boot = false
        for (let y = neckline - 1; y < frame; y++) {
          const part = parts[y * frame + x]
          if (!part || part[0] === 'ink') continue
          const [name, k] = part
          let tones = null
          if (name === 'shirt') tones = style.chest
          else if (name === 'skin') tones = y < neckline + 1 ? null : y > neckline + 16 ? style.arms && style.trim : style.arms
          else if (name === 'belt') tones = y > waist + 20 ? style.trim : y > waist + 3 ? style.skirt ?? style.trim : style.trim
          else if (name === 'cuff') [tones, boot] = [style.trim, true]
          else if (name === 'legs' && y > neckline + 12) tones = boot ? style.boots : y < waist + 8 && style.skirt ? style.skirt : style.legs
          if (tones) put(x, y, tone(tones, name === 'legs' ? 0.25 + k * 0.6 : k))
        }
      }
      // O recorte das placas do peito.
      if (style.pads) {
        for (let x = bodyLeft + 3; x <= bodyRight - 3; x++) if (parts[(shoulders + 9) * frame + x]?.[0] === 'shirt') put(x, shoulders + 9, style.chest[0])
        if (view === 'front') for (let y = 3; y < 9; y++) put(bodyX, shoulders + y, style.chest[1])
      }
      if (style.gown) {
        const { tones, apron } = style.gown
        const sway = still ? 0 : [0, 1, 1, 0, 0, -1, -1, 0][n % 8]
        for (let y = 0; y < 25; y++) {
          const half = 7 + Math.floor(Math.sqrt(y) * 1.7)
          const drift = Math.round((sway * y) / 24)
          for (let x = -half; x <= half; x++) {
            const [px, py] = [bodyX + x + drift, waist - 1 + y]
            if (y < 14 && parts[py * frame + px]?.[0] === 'skin') continue // as mãos ficam na frente
            const fold = (Math.abs(x) * 2 + (y > 14 ? 1 : 0)) % 7 < 2 ? 0.25 : 0
            const front = side ? side * x > half - 5 : view === 'front' && Math.abs(x) < 4 + y / 5
            const frill = y > 21
            if (Math.abs(x) === half || y === 24) put(px, py, INK)
            else if (frill) put(px, py, apron[(x + 40) % 3 === 0 ? 2 : 4])
            else if (front && y < 19) put(px, py, tone(apron, y === 18 ? 0.35 : 0.95 - fold))
            else put(px, py, tone(tones, 0.55 - fold))
          }
        }
        // O peito do avental e as alças; atrás, o laço.
        if (view === 'front') {
          for (let y = 7; y < 19; y++) for (let x = -4; x <= 4; x++) put(bodyX + x, neckline + y, tone(apron, Math.abs(x) === 4 ? 0.35 : 0.95))
        } else if (view === 'back') {
          for (const way of [-1, 1]) {
            for (let k = 0; k < 8; k++) for (let y = -Math.ceil(k / 2); y <= Math.ceil(k / 2); y++) put(bodyX + way * k, waist + y, k === 7 || Math.abs(y) === Math.ceil(k / 2) ? apron[1] : apron[4])
            for (let y = 3; y < 15; y++) for (let x = 1; x < 4; x++) put(bodyX + way * (x + Math.floor(y / 5)), waist + y, apron[x === 3 ? 1 : 4])
          }
        }
      }
      if (style.glow && view !== 'back') {
        const x = bodyX + side * 4
        for (const [dx, dy] of [[0, 4], [1, 4], [-1, 5], [0, 5], [0, 6], [1, 6]]) put(x + dx, shoulders + dy, style.glow)
      }
      if (style.pads) {
        const { tones, size } = style.pads
        const ry = size - 1
        if (side) blob(bodyX - side, shoulders + ry, size, ry, tones)
        else [bodyLeft, bodyRight].forEach((x) => blob(x, shoulders + ry - 1, size - 1, ry - 1, tones))
      }
      if (style.collar) {
        const [from, to] = side ? [bodyX - 5, bodyX + 5] : [bodyLeft + 2, bodyRight - 2]
        for (let x = from; x <= to; x++) {
          const drop = (x - from) % 3 === 1 ? 4 : 3
          for (let y = 0; y <= drop; y++) {
            const above = parts[(shoulders + y) * frame + x]?.[0]
            if (y === 0 && above !== 'shirt' && above !== 'ink') continue
            put(x, shoulders + y, y === drop ? style.collar[0] : tone(style.collar, 1 - y / 5 - ((x - from) % 3 === 2 ? 0.2 : 0)))
          }
        }
      }
      if (style.bow && view !== 'back') {
        const x = bodyX + side * 5
        for (const way of [-1, 1]) for (let k = 0; k < 4; k++) for (let y = -Math.ceil(k / 1.5); y <= Math.ceil(k / 1.5); y++) put(x + way * k, shoulders + 5 + y, k === 3 ? style.bow[1] : style.bow[3])
        put(x, shoulders + 5, style.bow[4])
      }
      // Capa, asas e cauda: atrás do corpo ou, de costas, por cima dele.
      const behind = view !== 'back'
      if (style.cape) {
        const sway = n % 8 < 4 ? 0 : 1
        for (let y = 2; y < 38; y++) {
          const half = 9 + Math.floor(y / 8)
          const [from, to] = side ? [-side * (5 + Math.floor(y / 6) + sway) - 3, -side * 3 + 3] : [-half, half]
          for (let x = Math.min(from, to); x <= Math.max(from, to); x++) {
            const edge = x === Math.min(from, to) || x === Math.max(from, to) || y === 37
            put(bodyX + x, shoulders + y, edge ? INK : tone(style.cape, 0.5 + 0.35 * Math.cos(x * 1.4)), behind)
          }
        }
      }
      if (style.wings) {
        for (const way of side ? [-side] : [-1, 1]) {
          for (const [dx, dy] of [[16, -14], [19, -4], [18, 7], [13, 16]]) {
            for (let k = 0.25; k <= 1; k += 0.03) {
              const [x, y] = [bodyX + Math.round(way * dx * k), shoulders + 7 + Math.round(dy * k)]
              for (const [ox, oy, color] of [[0, 0, tone(style.wings, k)], [0, 1, tone(style.wings, k * 0.6)], [0, -1, INK], [0, 2, INK]]) if (color !== INK || data[at(x + ox, y + oy) + 3] === 0) put(x + ox, y + oy, color, behind)
            }
          }
        }
      }
      if (style.blindfold && view !== 'back') {
        for (let i = 0; i < parts.length; i++) {
          if (parts[i]?.[0] !== 'eyes') continue
          const [x, y] = [i % frame, Math.floor(i / frame)]
          for (let dx = -5; dx <= 5; dx++) if (parts[i + dx]?.[0] === 'skin' || parts[i + dx]?.[0] === 'eyes' || Math.abs(dx) < 3) put(x + dx, y, style.blindfold[dx === -5 ? 2 : 1])
        }
      }
      if (style.beard && view !== 'back') {
        for (let y = -4; y <= 9; y++) {
          const half = y < 0 ? 6 : Math.max(0, 6 - Math.floor(y * 0.7))
          for (let x = -half - 1; x <= half + 1; x++) {
            const edge = Math.abs(x) > half || y === 9
            const at = side ? bodyX + side * (4 + Math.floor((x + 1) / 2)) : headX + x
            if (y === -4 && Math.abs(x) < 3) continue // a boca
            put(at, shoulders + y, edge ? INK : tone(style.beard, 0.95 - (y + 4) / 26 - (Math.abs(x) % 3 === 2 ? 0.35 : 0)))
          }
        }
      }
      if (style.tail && view !== 'front') blob(bodyX - side * 9, waist + 4, 4, 4, style.tail, behind)
    }
    if (gem && view === 'front') {
      const color = GEMS[gem.bonus.el?.[0]] ?? (gem.bonus.atk ? GLOW.red : GEMS.water)
      for (const [dx, dy, ink] of [[-1, 0, 1], [2, 0, 1], [0, 2, 1], [1, 2, 1], [0, 0], [1, 0], [0, 1], [1, 1]]) put(bodyX - 1 + dx, shoulders + 4 + dy, ink ? INK : color)
    }
    if (hat) {
      for (let y = crown; hat.cut && y < crown + hat.cut; y++) for (let x = 0; x < frame; x++) data[at(x, y) + 3] = 0
      for (let y = crown; hat.mane && y < shoulders + 8; y++) {
        for (let x = 0; x < frame; x++) {
          const i = at(x, y)
          const k = HAIR[trainer].indexOf((source[i] << 16) | (source[i + 1] << 8) | source[i + 2])
          if (k >= 0 && data[i + 3] > 0) put(x, y, hat.mane[k])
        }
      }
    }
    if (weapon?.gun && !weapon.hip) {
      // Arma de tiro grande: pendurada nas costas pela alça que cruza o peito.
      if (!side) {
        const lean = view === 'front' ? 1 : -1
        for (let y = 0; y < 20; y++) {
          for (let x = 0; x < 3; x++) {
            const [px, py] = [bodyX + lean * (Math.round(y * 0.75) - 7 + x), shoulders + y]
            if (['shirt', 'belt'].includes(parts[py * frame + px]?.[0])) put(px, py, STRAP[x === 1 ? 0 : 1])
          }
        }
      }
      stamp(weapon.wear + (side ? 1 : 0), bodyX - WEAR.size / 2 - side * 9, shoulders + (side ? 8 : 7) - WEAR.size / 2, { mirror: view === 'back' || side < 0, behind: view !== 'back' })
    } else if (weapon?.gun) {
      // Pistola: no coldre da coxa direita, por trás da mão. Do lado esquerdo não se vê.
      if (side >= 0) stamp(weapon.wear, bodyX - WEAR.size / 2 + (side ? 0 : view === 'front' ? -5 : 5), shoulders + 29 - WEAR.size / 2, { mirror: view === 'back', free: (x, y) => parts[y * frame + x]?.[0] !== 'skin' })
    } else if (weapon && !weapon.hip) stamp(weapon.wear, bodyX - WEAR.size / 2 - side * 7, shoulders + 8 - WEAR.size / 2, { mirror: view === 'back' || side < 0, behind: view !== 'back' })
    else if (weapon) stamp(weapon.wear, bodyX - WEAR.size / 2 + (side ? -side * 2 : view === 'front' ? -4 : 5), shoulders + 22 - WEAR.size / 2, { mirror: side < 0, free: (x, y) => parts[y * frame + x]?.[0] !== 'skin' })
    if (hat) {
      const turn = side ? 1 : view === 'front' ? 0 : 2
      const place = [headX - SHEET.middle, head - SHEET.head]
      const how = { mirror: side < 0, from: heads, size: SHEET.size, columns: SHEET.columns }
      stamp(hat.cell + turn, ...place, how)
      if (hat.behind) stamp(hat.behind + turn, ...place, { ...how, behind: true })
    }
    if (shield) {
      // Uma cúpula de favos em volta do corpo. Uma onda de luz sobe por ela, e o meio fica claro para não esconder a roupa.
      const color = BARRIER[shield.rars[0]]
      const [cx, cy, rx, ry] = [bodyX, frame - 38, 26, 37]
      for (let y = 0; y < frame; y++) {
        for (let x = 0; x < frame; x++) {
          const [u, v] = [(x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry]
          const far = Math.hypot(u, v)
          if (far > 1) continue
          const bulge = 1 + 0.3 * far * far
          const { edge, line } = comb((x - cx) * bulge + 200, (y - cy) * bulge + 200)
          const wave = (line + n) % 8 === 0
          const shine = u < -0.35 && v < -0.45 && far < 0.86
          if (far > 0.955) glaze(x, y, color, 0.85)
          else if (edge < 0.55) glaze(x, y, color, 0.16 + 0.5 * far ** 3)
          else glaze(x, y, shine ? GLOW.white : color, (wave ? 0.2 : 0.05) + 0.16 * far ** 3)
        }
      }
    }
  }
}

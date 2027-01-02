// O equipamento no personagem: pinta as roupas, a arma, o escudo e o chapéu em cima da folha de quadros dele.
// Aqui não há DOM: dress() recebe os pixels prontos (ver sprites.js). A folha tem 8 colunas; as linhas são direita,
// esquerda, frente e costas, andando e depois parado.
import { GEAR, WEAR } from './gear/gear.js'
import { HEADS, SHEET } from './gear/heads.js'
import { OVER, shownOver } from './look.js'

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
  ember: ramp('5c1410 a82c14 e05c1c f89c34 fce484'), coal: ramp('1c1018 34181c 502420 74342c a05444'), sea: ramp('0c2c5c 14508c 1c7cb8 44b0dc a4ecf4'), foam: ramp('5c90b0 90c0d4 bce4ec e0f8f8 ffffff'),
  bolt: ramp('7c5410 c08c14 f0c020 fce45c fffcc8'), frost: ramp('3c6ca4 6ca0d4 a0d0f0 d0ecfc ffffff'), moss: ramp('1c3c24 2c6030 4c8c3c 7cb850 bce484'), stone: ramp('3c3430 5c5048 80746a a8988a d4c8b8'),
  night: ramp('100c20 1c1434 2c2050 443074 7050b0'), drake: ramp('340c34 5c1850 902c70 c44c90 f090bc'), cream: ramp('7c5c44 ac8864 d4b48c ecd8b8 fcf4e4'), lava: ramp('702010 b84010 f07820 fcb444 fce89c'),
}
R.neon = ramp('0c3c5c 0c7c9c 18c8dc 7cf8f4 e4ffff')
const GLOW = { cyan: [124, 252, 244], gold: [252, 220, 84], red: [255, 84, 72], ice: [190, 240, 255], white: [255, 255, 255], violet: [206, 140, 255] }

// chest: peito; arms: braços (sem isso, ficam de fora); legs; boots; trim: cinto, punhos e canos; pads: ombreiras; collar: gola de pele;
// skirt: a peça desce até a coxa; glow: luz do peito; cape e wings: capa e asas; tail: cauda; blindfold: venda nos olhos; beard: barba;
// scales: escamas no peito e na saia; sign: o símbolo do peito (SIGNS); spikes, em pads: pontas em cima das ombreiras; robe: casaco comprido, aberto
// na frente; hem, em cape: a barra recortada, e fade, a cor em que ela termina; bat: asas de dragão; motes: o que fica no ar em volta (MOTES).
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
  // As do VIP.
  skin_tycoon: { chest: R.dark, arms: R.dark, legs: R.dark, boots: R.gold, trim: R.gold, robe: { tones: R.dark, trim: R.gold }, collar: R.fur, bow: R.gold, cape: { tones: R.dark, hem: [0, 1, 2, 2, 1, 0], fade: R.gold }, motes: 'normal' },
  skin_neon: { chest: R.night, arms: R.dark, legs: R.dark, boots: R.neon, trim: R.neon, skirt: R.night, pads: { tones: R.neon, size: 4 }, collar: R.pink, glow: GLOW.cyan, sign: 'neon', motes: 'neon' },
  // As de cada elemento: quem vence no PvP só com Pals dele.
  skin_normal: { chest: R.cream, arms: R.cream, legs: R.hide, boots: R.rust, trim: R.gold, skirt: R.cream, collar: R.fur, pads: { tones: R.fur, size: 4 }, cape: { tones: R.rust, hem: [0, 1, 1, 0], fade: R.cream }, sign: 'normal', motes: 'normal' },
  skin_grass: { chest: R.moss, arms: R.leaf, legs: R.hide, boots: R.moss, trim: R.gold, skirt: R.leaf, pads: { tones: R.leaf, size: 5, spikes: R.leaf }, cape: { tones: R.moss, hem: [0, 2, 5, 7, 5, 2], fade: R.leaf }, sign: 'grass', motes: 'grass' },
  skin_ground: { chest: R.stone, arms: R.hide, legs: R.hide, boots: R.stone, trim: R.rust, robe: { tones: R.hide, trim: R.stone }, collar: R.stone, pads: { tones: R.stone, size: 6, spikes: R.stone }, sign: 'ground', motes: 'ground' },
  skin_water: { chest: R.sea, arms: R.sea, legs: R.navy, boots: R.sea, trim: R.foam, scales: true, robe: { tones: R.sea, trim: R.foam }, pads: { tones: R.foam, size: 4 }, collar: R.foam, sign: 'water', motes: 'water' },
  skin_electric: { chest: R.dark, arms: R.dark, legs: R.dark, boots: R.bolt, trim: R.bolt, skirt: R.bolt, pads: { tones: R.bolt, size: 4, spikes: R.bolt }, cape: { tones: R.dark, hem: [0, 3, 6, 9, 2, 5, 8], fade: R.bolt }, sign: 'electric', motes: 'electric' },
  skin_fire: { chest: R.coal, arms: R.coal, legs: R.coal, boots: R.red, trim: R.gold, skirt: R.red, pads: { tones: R.red, size: 5, spikes: R.ember }, cape: { tones: R.red, hem: [0, 4, 8, 3, 1, 6, 10, 5], fade: R.ember }, sign: 'fire', motes: 'fire' },
  skin_ice: { chest: R.frost, arms: R.snow, legs: R.navy, boots: R.frost, trim: R.silver, robe: { tones: R.snow, trim: R.frost }, pads: { tones: R.frost, size: 4, spikes: R.frost }, collar: R.fur, sign: 'ice', motes: 'ice' },
  skin_dark: { chest: R.night, arms: R.night, legs: R.dark, boots: R.night, trim: R.violet, robe: { tones: R.night, trim: R.violet }, collar: R.violet, cape: { tones: R.night, hem: [0, 5, 2, 8, 3, 6], fade: R.violet }, sign: 'dark', motes: 'dark' },
  skin_dragon: { chest: R.drake, arms: R.drake, legs: R.dark, boots: R.drake, trim: R.gold, skirt: R.drake, scales: true, pads: { tones: R.gold, size: 5, spikes: R.bone }, bat: R.drake, sign: 'dragon', motes: 'dragon' },
  depresso_armor: { chest: R.depresso, arms: R.depresso, legs: R.depresso, boots: R.depresso, trim: R.depresso, skirt: R.depresso, tail: R.depresso },
}
// Desenhos pequenos: cada letra é um tom de 0 a 4, ou ponto, que é vazio.
const art = (text) => text.split(' ').map((line) => [...line])
const SIGNS = {
  normal: [R.gold, art('...4... ..343.. 4444444 .33433. ..343.. .33.33. 3.....3')], grass: [R.leaf, art('.....44 ..44443 .443433 .443334 .434433 .44333. 4......')],
  ground: [R.lava, art('...4... ..443.. ..434.. .44.33. .4.4.3. 44...33 4433333')], water: [R.foam, art('...4... ..443.. ..443.. .44433. .44333. .43333. ..333..')],
  electric: [R.bolt, art('...444. ..444.. .444... .444444 ...443. ..443.. .43....')], fire: [R.ember, art('...3... ..33... .3343.. .34433. 3344433 3344433 .33433.')],
  ice: [R.frost, art('...4... .4.4.4. ..444.. 4444444 ..444.. .4.4.4. ...4...')], dark: [R.violet, art('..444.. .44.... 444.... 443.... 443...3 .443333 ..333..')],
  neon: [R.neon, art('4.....4 44...44 4.4.4.4 4..4..4 4..4..4 .4.4.4. ..444..')],
  dragon: [R.gold, art('4.....4 44...44 .44.44. .44444. ..343.. ..333.. ...3...')],
}
// way: para onde o que está no ar anda em 8 quadros; turn: dá a volta no corpo; blink: aparece e some no lugar. looks: o desenho, do começo ao fim.
const MOTES = {
  normal: { tones: R.gold, blink: true, looks: ['3', '.3. 343 .3.', '..3.. ..4.. 34443 ..4.. ..3..', '.3. 343 .3.'] },
  grass: { tones: R.leaf, way: 34, sway: 3, looks: ['..33 2333 .32.', '33.. 3332 .22.', '.33 332 22.'] },
  ground: { tones: R.stone, turn: true, looks: ['..333.. .34433. 3443322 3332211 .22111.'] },
  water: { tones: R.foam, way: -34, sway: 1, looks: ['33 32', '.33. 3..2 3..2 .22.', '.333. 34..2 3...2 3...2 .222.'] },
  electric: { tones: R.bolt, blink: true, looks: ['..4 .43 444 .43 43.', '4.. .4. 444 .4. ..4 .3.', '.4 43'] },
  fire: { tones: R.ember, way: -38, sway: 1, looks: ['..3. .33. 3443 3443 .33.', '.3. 343 343 .2.', '.2 32 2.', '2'] },
  ice: { tones: R.frost, way: 32, sway: 2, looks: ['4.4.4 .444. 44344 .444. 4.4.4', '.4. 434 .4.', '4.4.4 .444. 44344 .444. 4.4.4'] },
  dark: { tones: R.violet, way: -32, sway: 3, looks: ['.22. 2332 2332 .22.', '.33. 3443 .33.', '.3. 3.3', '2'] },
  neon: { tones: R.neon, blink: true, looks: ['4', '33 33', '444 4.4 444', '4444 4..4 4..4 4444'] },
  dragon: { tones: R.drake, way: -36, sway: 2, looks: ['..4. .44. 4334 4334 .44.', '.4. 434 .3.', '.3 3.', '3'] },
}
for (const mote of Object.values(MOTES)) mote.looks = mote.looks.map(art)
// Onde ficam, a partir do meio do corpo: para o lado e para baixo dos ombros.
const SPOTS = [[-21, 30], [17, 38], [-14, 8], [23, 16], [-25, 2], [12, -8], [-17, 44]]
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

// Com uma skin (skins.js), ela cobre a roupa e a cabeça, e só aparecem as peças que a pessoa escolheu mostrar.
// worn: { head, body, under, weapon, shield, neck1, neck2 }, com o id da peça, e costume e over, a skin e o que aparece com ela (look.js). source: os pixels originais, de antes de trocar
// as cores. atlas e heads: { data, width } de gear/wear.png e de gear/heads.png.
export function dress(data, source, width, frame, trainer, worn, atlas, heads) {
  // A skin de um líder é a roupa e a cabeça dele; as outras têm as suas.
  const isLeader = worn.costume?.startsWith('leader_')
  const skin = worn.costume && (isLeader ? worn.costume : `skin_${worn.costume}`)
  const face = isLeader ? `${worn.costume.slice(7)}_hat` : skin
  const shown = skin ? shownOver(worn) : OVER
  const [body, head1, weapon1, shield1, ...necks] = [['body', 'body'], ['head', 'head'], ['weapon', 'weapon'], ['shield', 'shield'], ['neck', 'neck1'], ['neck', 'neck2']].map(([part, slot]) => (shown.includes(part) ? worn[slot] : undefined))
  const style = STYLES[body] ?? STYLES[skin] ?? STYLES[worn.under]
  const [weapon, shield] = [weapon1, shield1].map((id) => GEAR[id])
  const hat = HEADS[head1] ?? HEADS[face]
  const gem = necks.map((id) => GEAR[id]).find(Boolean)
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
          const scale = style.scales && (tones === style.chest || tones === style.skirt) && name !== 'skin' && ((y - shoulders) % 3 === 0 || (x + (Math.floor((y - shoulders) / 3) % 2) * 2) % 4 === 0) ? 0.25 : 0
          if (tones) put(x, y, tone(tones, Math.max(0, (name === 'legs' ? 0.25 + k * 0.6 : k) - scale)))
        }
      }
      // O recorte das placas do peito.
      if (style.pads) {
        for (let x = bodyLeft + 3; x <= bodyRight - 3; x++) if (parts[(shoulders + 9) * frame + x]?.[0] === 'shirt') put(x, shoulders + 9, style.chest[0])
        if (view === 'front') for (let y = 3; y < 9; y++) put(bodyX, shoulders + y, style.chest[1])
      }
      if (style.robe) {
        const { tones, trim } = style.robe
        const sway = still ? 0 : [0, 1, 1, 0, 0, -1, -1, 0][n % 8]
        for (let y = 0; y < 26; y++) {
          const half = 7 + Math.floor(y / 5)
          const drift = Math.round((sway * y) / 20)
          // Aberto na frente: cada lado acaba em open. De lado, vê-se a parte de trás.
          const open = view === 'front' ? 1 + Math.floor(y / 5) : 0
          const [from, to] = side ? [side > 0 ? -half : Math.floor(y / 7) - 3, side > 0 ? 3 - Math.floor(y / 7) : half] : [-half, half]
          for (let x = from; x <= to; x++) {
            const [px, py] = [bodyX + x + drift, waist - 1 + y]
            if (Math.abs(x) < open || (y < 14 && parts[py * frame + px]?.[0] === 'skin')) continue // as mãos ficam na frente
            const fold = (Math.abs(x) * 2 + (y > 14 ? 1 : 0)) % 7 < 2 ? 0.25 : 0
            const lapel = open > 0 ? Math.abs(x) - open : side ? (side > 0 ? to - x : x - from) : 9
            if (x === from || x === to || y === 25) put(px, py, INK)
            else if (y > 22 || lapel === 1 || lapel === 0) put(px, py, trim[y === 23 || lapel === 0 ? 2 : 3])
            else if (view === 'back' && x === 0 && y > 9) put(px, py, tones[0])
            else put(px, py, tone(tones, 0.6 - fold))
          }
        }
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
      if (style.sign && view === 'front') {
        const [tones, lines] = SIGNS[style.sign]
        const each = (draw) => lines.forEach((line, y) => line.forEach((k, x) => { if (k !== '.') draw(bodyX - 3 + x, shoulders + 5 + y, k) }))
        each((x, y) => { for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + dx, y + dy, style.chest[0]) })
        each((x, y, k) => put(x, y, tones[k]))
      }
      if (style.glow && view !== 'back') {
        const x = bodyX + side * 4
        for (const [dx, dy] of [[0, 4], [1, 4], [-1, 5], [0, 5], [0, 6], [1, 6]]) put(x + dx, shoulders + dy, style.glow)
      }
      if (style.pads) {
        const { tones, size, spikes } = style.pads
        const ry = size - 1
        // As pontas: duas em cada ombro, a de fora mais alta e deitada para fora.
        for (const [x, way] of !spikes ? [] : side ? [[bodyX - side, -side]] : [[bodyLeft, -1], [bodyRight, 1]]) {
          for (const [at, tall, lean] of [[-1, 5, 0.1], [2, 8, 0.45]]) {
            for (let y = 0; y <= tall + 1; y++) {
              const half = Math.round((1 - y / tall) * 2)
              const middle = x + way * (at + Math.round(y * lean))
              for (let dx = -half - 1; dx <= half + 1; dx++) put(middle + dx, shoulders + 1 - y, Math.abs(dx) > half || y > tall ? INK : spikes[Math.min(4, 1 + Math.floor((y / tall) * 3) + (dx < 0 ? 1 : 0))])
            }
          }
        }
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
        const { tones = style.cape, hem = [0], fade } = style.cape
        const long = (x) => 37 - hem[(x + 48) % hem.length]
        for (let y = 2; y < 38; y++) {
          const half = 9 + Math.floor(y / 8)
          const [from, to] = side ? [-side * (5 + Math.floor(y / 6) + sway) - 3, -side * 3 + 3] : [-half, half]
          for (let x = Math.min(from, to); x <= Math.max(from, to); x++) {
            if (y > long(x)) continue
            const edge = x === Math.min(from, to) || x === Math.max(from, to) || y === long(x) || y > long(x - 1) || y > long(x + 1)
            const late = fade && y - (x & 1 ? 1 : 0) > long(x) - 11 // a cor da barra entra em dentes
            put(bodyX + x, shoulders + y, edge ? INK : tone(late ? fade : tones, 0.5 + 0.35 * Math.cos(x * 1.4)), behind)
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
      if (style.bat) {
        // Três ossos que se abrem do ombro, com a pele esticada entre eles, e a barra em arcos.
        const flap = still ? [0, 0, 1, 1, 2, 2, 1, 1][n % 8] : [0, 1, 2, 3, 3, 2, 1, 0][n % 8]
        for (const way of side ? [-side] : [-1, 1]) {
          const reach = side ? 1 : 1.2
          const bones = [[15, -17 + flap], [25, -7 + flap * 2], [22, 10 + flap], [6, 20]].map(([x, y]) => [x * reach, y])
          const [rx, ry] = [3, 6]
          const line = (k, x, y, color, oy = 0) => put(bodyX + Math.round(way * (rx + (x - rx) * k)), shoulders + oy + Math.round(ry + (y - ry) * k), color, behind)
          const drawBones = () => bones.slice(0, 3).forEach(([x, y]) => { for (let k = 0; k <= 1.05; k += 0.025) [[1, INK], [0, style.bat[4]]].forEach(([oy, color]) => line(k, x, y, color, oy)) })
          // Atrás do corpo, o que é pintado primeiro fica por cima.
          if (behind) drawBones()
          for (let b = 0; b < 3; b++) {
            const [[ax, ay], [bx, by]] = [bones[b], bones[b + 1]]
            for (let u = 0; u <= 1; u += 0.02) {
              const dip = 1 - 0.28 * Math.sin(u * Math.PI)
              for (let k = 0; k <= 1.04; k += 0.025) line(k * dip, ax + (bx - ax) * u, ay + (by - ay) * u, k > 0.97 ? INK : tone(style.bat, 0.25 + 0.3 * k + (u > 0.5 ? 0.15 : 0)))
            }
          }
          if (!behind) drawBones()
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
    if (style?.motes) {
      const { tones, way = 0, sway = 0, turn, blink, looks } = MOTES[style.motes]
      SPOTS.slice(0, turn ? 4 : undefined).forEach(([x, y], m) => {
        const age = (n + m * 3) % 8
        const angle = ((n % 8) / 8 + m) * (Math.PI / 2) // um quarto de volta: cada um acaba onde o outro começou
        if (blink && age > 4) return
        const look = looks[blink ? age % looks.length : Math.floor((age / 8) * looks.length)]
        const [px, py] = turn ? [Math.round(Math.cos(angle) * 25), 22 + Math.round(Math.sin(angle) * 5)] : [x + Math.round(Math.sin((age / 8) * 2 * Math.PI + m) * sway), y + Math.round((age / 8) * way - way / 2)]
        if (bodyX + px < 2 || first.shoulders + py + look.length > frame) return
        look.forEach((line, dy) => line.forEach((k, dx) => { if (k !== '.') put(bodyX + px + dx - 2, first.shoulders + py + dy - 2, tones[k], !turn || Math.sin(angle) < 0) }))
      })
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

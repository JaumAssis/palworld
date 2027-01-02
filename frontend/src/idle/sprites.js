import { loadImage } from './loadImage'
import { PARTS, recolor } from './look'
import { dress } from './dress'
import { isSkinLook } from './palSkins'
import { isHumanSkin, leaderOfSkin } from './skins'
import iconsUrl from './gear/icons.png'
import wearUrl from './gear/wear.png'
import headsUrl from './gear/heads.png'
import { SPECIES } from './balance'
import { SPHERE_IDS, TRAINERS } from './engine'

// Servidos direto de todos/ pelo plugin palidleSprites (vite.config.js); no site, copiados no build.
export const spriteUrl = (id) => `/__palidle/${id}.png`
export const sphereUrl = (id) => spriteUrl(`${id}_sphere`)
// Medidas das folhas: lado do quadro, linha do chão e quadros por segundo.
export const TRAINER_SHEET = { frame: 96, floor: 94, walk: 10, idle: 5 }
// Desmaio: a linha 0 é a queda, uma vez só; a linha 1 são as estrelas, em repetição.
const KO_FPS = { fall: 10, stars: 8 }
export const SPHERE_FRAME = 64
const ROWS = { right: 0, left: 1, front: 2, back: 3 }

export function frameFor(sheet, { dir, moving }, now) {
  const frame = Math.floor((now / 1000) * (moving ? sheet.walk : sheet.idle)) % 8
  return { sx: frame * sheet.frame, sy: (ROWS[dir] + (moving ? 0 : 4)) * sheet.frame }
}

// down: segundos desde que o Pal caiu.
export function koFrame({ frame }, down) {
  const fall = Math.floor(down * KO_FPS.fall)
  if (fall < 8) return { sx: fall * frame, sy: 0 }
  const stars = Math.floor((down - 8 / KO_FPS.fall) * KO_FPS.stars) % 8
  return { sx: stars * frame, sy: frame }
}

const load = async (id, url) => [id, await loadImage(url)]

const pixelsOf = (img) => {
  const canvas = document.createElement('canvas')
  canvas.width = img.width
  canvas.height = img.height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, 0, 0)
  return ctx.getImageData(0, 0, img.width, img.height)
}
const atlases = new WeakMap() // os pixels das folhas de roupas, lidos uma vez só

// Com a skin de um líder, o personagem é o dele, com as cores dele.
function bodyOf(trainer, look) {
  const leader = leaderOfSkin(look.costume)
  return leader ? { trainer: leader.trainer, look: { ...look, ...Object.fromEntries(PARTS.map((part) => [part, leader.look[part]])) } } : { trainer, look }
}

// look traz as cores e, com equipamento, o id da peça de cada vaga. wear são as imagens [wear.png, heads.png].
function paint(img, trainer, look, wear) {
  const canvas = document.createElement('canvas')
  canvas.width = img.width
  canvas.height = img.height
  const ctx = canvas.getContext('2d')
  ctx.drawImage(img, 0, 0)
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const source = pixels.data.slice()
  recolor(pixels.data, canvas.width, TRAINER_SHEET.frame, trainer, look)
  if (!atlases.has(wear)) atlases.set(wear, wear.map(pixelsOf))
  dress(pixels.data, source, canvas.width, TRAINER_SHEET.frame, trainer, look, ...atlases.get(wear))
  ctx.putImageData(pixels, 0, 0)
  return canvas
}

// Folha do jogador, ou de um líder, com as cores e as roupas dele, para o mapa: { img, frame, floor, walk, idle }, ou null enquanto a imagem não
// chega. Fica guardada enquanto aquele look existir. images vem de loadSprites. A skin de um humano usa a folha dele inteira, sem pintar nada.
const painted = new WeakMap()
export function trainerSheet(images, avatar, clothes) {
  if (isHumanSkin(clothes.costume)) return palSheet(clothes.costume)
  const kept = painted.get(clothes)
  if (kept?.avatar === avatar) return kept.sheet
  const { trainer, look } = bodyOf(avatar, clothes)
  const sheet = { ...TRAINER_SHEET, img: paint(images[trainer], trainer, look, images.wear) }
  painted.set(clothes, { avatar, sheet })
  return sheet
}

// A mesma folha como endereço de imagem, para usar em CSS. Só existe na memória do navegador.
const urls = new Map()
let wearing = null
function loadWear() {
  wearing ??= Promise.all([wearUrl, headsUrl].map((url) => loadImage(url)))
  wearing.catch(() => { wearing = null })
  return wearing
}
export function trainerUrl(avatar, clothes) {
  if (isHumanSkin(clothes.costume)) return Promise.resolve(spriteUrl(clothes.costume))
  const { trainer, look } = bodyOf(avatar, clothes)
  const key = JSON.stringify([trainer, look])
  if (!urls.has(key)) {
    if (urls.size > 40) urls.clear()
    urls.set(key, Promise.all([loadImage(spriteUrl(trainer)), loadWear()]).then(([img, wear]) => paint(img, trainer, look, wear).toDataURL()))
    urls.get(key).catch(() => urls.delete(key))
  }
  return urls.get(key)
}

// Folhas dos Pals no mapa. São centenas, então cada uma só é baixada quando o Pal aparece, já no tamanho
// da espécie (scale, em species.js). Guarda as SHEETS_KEPT usadas por último.
const SHEETS_KEPT = 60
const RETRY_AFTER = 5000
const FLOORS = { normal: 0, ko: 1, lucky: 2, predator: 3 } // posição em SPECIES[id].floor
const sheets = new Map()

// Reduz quadro a quadro, para um não vazar no outro, e deixa a borda sem meio-tom, como no original.
function resize(img, scale) {
  const from = img.width / 8
  const frame = Math.round(from * scale)
  if (frame === from) return { img, frame, scale: 1 }
  const canvas = document.createElement('canvas')
  canvas.width = frame * 8
  canvas.height = frame * (img.height / from)
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.imageSmoothingQuality = 'high'
  for (let y = 0; y < img.height / from; y++) {
    for (let x = 0; x < 8; x++) ctx.drawImage(img, x * from, y * from, from, from, x * frame, y * frame, frame, frame)
  }
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height)
  for (let i = 3; i < pixels.data.length; i += 4) pixels.data[i] = pixels.data[i] > 120 ? 255 : 0
  ctx.putImageData(pixels, 0, 0)
  return { img: canvas, frame, scale: frame / from }
}

// kind: normal, lucky, predator, ko (desmaiado) ou o look de uma skin (palSkins.js), com _ko se desmaiado. Devolve null enquanto a imagem não
// chega. A skin já vem em uma folha no tamanho do mapa (_map): reduzir aqui apagaria os detalhes dela.
export function palSheet(species, look) {
  const kind = look ?? 'normal' // o Pal de um amigo vem com null quando é comum
  const key = kind === 'normal' ? species : `${species}_${kind}`
  const kept = sheets.get(key)
  if (kept) {
    sheets.delete(key) // volta para o fim da fila
    sheets.set(key, kept)
    return kept.sheet
  }
  const entry = { sheet: null }
  sheets.set(key, entry)
  if (sheets.size > SHEETS_KEPT) sheets.delete(sheets.keys().next().value)
  const { floor, fps, scale } = SPECIES[species]
  const skinned = isSkinLook(species, kind.replace(/_ko$/, ''))
  load(key, spriteUrl(skinned ? `${key}_map` : key)).then(([, img]) => {
    const sized = skinned ? { img, frame: img.width / 8, scale } : resize(img, scale)
    entry.sheet = { ...sized, floor: Math.round(floor[skinned ? FLOORS[kind.endsWith('_ko') ? 'ko' : 'normal'] : FLOORS[kind]] * sized.scale), walk: fps[0], idle: fps[1] }
  }).catch(() => setTimeout(() => sheets.delete(key), RETRY_AFTER))
  return null
}

// { jogador, jogadora, wear, icons, spheres: { pal, mega, ... } }
export async function loadSprites() {
  const [trainers, spheres, wear, icons] = await Promise.all([
    Promise.all(TRAINERS.map((id) => load(id, spriteUrl(id)))),
    Promise.all(SPHERE_IDS.map((id) => load(id, sphereUrl(id)))),
    loadWear(),
    loadImage(iconsUrl),
  ])
  return { ...Object.fromEntries(trainers), wear, icons, spheres: Object.fromEntries(spheres) }
}

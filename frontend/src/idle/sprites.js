import { recolor } from './look'
import { SPECIES } from './balance'
import { SPHERE_IDS, TRAINERS } from './engine'

// Servidos direto de todos/ pelo plugin palidleSprites (vite.config.js), só em desenvolvimento.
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

async function load(id, url) {
  const img = new Image()
  img.src = url
  await img.decode()
  return [id, img]
}

function paint(img, trainer, look) {
  const canvas = document.createElement('canvas')
  canvas.width = img.width
  canvas.height = img.height
  const ctx = canvas.getContext('2d')
  ctx.drawImage(img, 0, 0)
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height)
  recolor(pixels.data, canvas.width, TRAINER_SHEET.frame, trainer, look)
  ctx.putImageData(pixels, 0, 0)
  return canvas
}

// Folha do jogador com as cores escolhidas, para o mapa. Guarda só a última, que é a em uso.
let painted = {}
export function trainerSheet(img, trainer, look) {
  if (painted.img !== img || painted.look !== look) painted = { img, look, canvas: paint(img, trainer, look) }
  return painted.canvas
}

// A mesma folha como endereço de imagem, para usar em CSS. Só existe na memória do navegador.
const urls = new Map()
export function trainerUrl(trainer, look) {
  const key = [trainer, ...Object.values(look)].join()
  if (!urls.has(key)) {
    if (urls.size > 40) urls.clear()
    urls.set(key, load(trainer, spriteUrl(trainer)).then(([, img]) => paint(img, trainer, look).toDataURL()))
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

// kind: normal, lucky, predator ou ko (desmaiado). Devolve null enquanto a imagem não chega.
export function palSheet(species, kind = 'normal') {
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
  load(key, spriteUrl(key)).then(([, img]) => {
    const sized = resize(img, scale)
    entry.sheet = { ...sized, floor: Math.round(floor[FLOORS[kind]] * sized.scale), walk: fps[0], idle: fps[1] }
  }).catch(() => setTimeout(() => sheets.delete(key), RETRY_AFTER))
  return null
}

// { jogador, jogadora, spheres: { pal, mega, ... } }
export async function loadSprites() {
  const [trainers, spheres] = await Promise.all([
    Promise.all(TRAINERS.map((id) => load(id, spriteUrl(id)))),
    Promise.all(SPHERE_IDS.map((id) => load(id, sphereUrl(id)))),
  ])
  return { ...Object.fromEntries(trainers), spheres: Object.fromEntries(spheres) }
}

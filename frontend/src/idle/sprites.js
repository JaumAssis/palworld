import { recolor } from './look'
import { SPECIES_IDS, SPHERE_IDS, TRAINERS } from './engine'

// Servidos direto de todos/ pelo plugin palidleSprites (vite.config.js), só em desenvolvimento.
export const spriteUrl = (id) => `/__palidle/${id}.png`
export const sphereUrl = (id) => spriteUrl(`${id}_sphere`)
// Medidas das folhas: lado do quadro, linha do chão e quadros por segundo.
export const PAL_SHEET = { frame: 64, floor: 62, walk: 10, idle: 6 }
export const TRAINER_SHEET = { frame: 96, floor: 94, walk: 10, idle: 5 }
// Desmaio: a linha 0 é a queda, uma vez só; a linha 1 são as estrelas, em repetição.
export const KO_SHEET = { frame: 96, floor: 88, fall: 10, stars: 8 }
export const SPHERE_FRAME = 64
const ROWS = { right: 0, left: 1, front: 2, back: 3 }

export function frameFor(sheet, { dir, moving }, now) {
  const frame = Math.floor((now / 1000) * (moving ? sheet.walk : sheet.idle)) % 8
  return { sx: frame * sheet.frame, sy: (ROWS[dir] + (moving ? 0 : 4)) * sheet.frame }
}

// down: segundos desde que o Pal caiu.
export function koFrame(down) {
  const fall = Math.floor(down * KO_SHEET.fall)
  if (fall < 8) return { sx: fall * KO_SHEET.frame, sy: 0 }
  const stars = Math.floor((down - 8 / KO_SHEET.fall) * KO_SHEET.stars) % 8
  return { sx: stars * KO_SHEET.frame, sy: KO_SHEET.frame }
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

// { lamball, ..., jogador, jogadora, ko: { lamball, ... }, spheres: { pal, mega, ... } }
export async function loadSprites() {
  const [actors, ko, spheres] = await Promise.all([
    Promise.all([...SPECIES_IDS, ...TRAINERS].map((id) => load(id, spriteUrl(id)))),
    Promise.all(SPECIES_IDS.map((id) => load(id, spriteUrl(`${id}_ko`)))),
    Promise.all(SPHERE_IDS.map((id) => load(id, sphereUrl(id)))),
  ])
  return { ...Object.fromEntries(actors), ko: Object.fromEntries(ko), spheres: Object.fromEntries(spheres) }
}

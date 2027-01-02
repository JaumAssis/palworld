import { isSkinLook } from './palSkins'
import { SPHERE_FRAME, frameFor, koFrame, palSheet } from './sprites'

// Desenhos que o mapa (SceneCanvas.jsx) e as lutas entre jogadores (duelDraw.js) usam.
// Tempo mínimo, em ms, entre um desenho e outro: em monitores de 120 Hz ou mais, desenhar 60 vezes por segundo já basta.
export const FRAME_WAIT = 12
export const HEAD = 62 // altura da barra de vida enquanto o desenho não chega

export function drawBar(ctx, who, max, color, top) {
  const x = Math.round(who.x) - 15
  const y = Math.round(who.y) - top - 6
  ctx.fillStyle = '#1d2340'
  ctx.fillRect(x, y, 30, 4)
  ctx.fillStyle = color
  ctx.fillRect(x + 1, y + 1, Math.round(28 * Math.max(0, who.hp / max)), 2)
}

export function drawActor(ctx, img, sheet, who, now, zoom = 1) {
  const x = Math.round(who.x)
  const y = Math.round(who.y)
  ctx.fillStyle = 'rgba(20, 30, 40, 0.25)'
  const wide = Math.round(Math.min(44, sheet.frame * 0.44) * zoom)
  ctx.fillRect(x - wide / 2, y - 2, wide, 4)
  const { sx, sy } = frameFor(sheet, who, now)
  const push = who.lunge > 0 ? 5 : 0
  const dx = { right: push, left: -push }[who.dir] ?? 0
  const dy = { front: push, back: -push }[who.dir] ?? 0
  const { frame, floor } = sheet
  ctx.drawImage(img, sx, sy, frame, frame, x + dx - Math.round((frame * zoom) / 2), y + dy - floor * zoom, frame * zoom, frame * zoom)
}

// Topo do desenho parado de frente, para a barra de vida ficar logo acima da cabeça.
const tops = new WeakMap()
export function topOf(sheet) {
  if (!tops.has(sheet)) {
    const canvas = document.createElement('canvas')
    canvas.width = sheet.frame
    canvas.height = sheet.frame
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    ctx.drawImage(sheet.img, 0, sheet.frame * 6, sheet.frame, sheet.frame, 0, 0, sheet.frame, sheet.frame)
    const { data } = ctx.getImageData(0, 0, sheet.frame, sheet.frame)
    const first = data.findIndex((v, i) => i % 4 === 3 && v > 40)
    tops.set(sheet, sheet.floor - Math.max(0, Math.floor(first / 4 / sheet.frame)))
  }
  return tops.get(sheet)
}

// Pal desmaiado: cai e fica no chão com estrelas. A arte olha para a direita. Com uma skin (look), a folha tem também as linhas da esquerda.
export function drawFainted(ctx, species, who, zoom = 1, look) {
  const skinned = isSkinLook(species, look)
  const sheet = palSheet(species, skinned ? `${look}_ko` : 'ko')
  if (!sheet) return
  const { sx, sy } = koFrame(sheet, who.down)
  const { frame, floor } = sheet
  ctx.save()
  ctx.translate(Math.round(who.x), Math.round(who.y))
  ctx.fillStyle = 'rgba(20, 30, 40, 0.25)'
  ctx.fillRect(-16, -2, 32, 4)
  const left = who.dir === 'left'
  ctx.scale(left && !skinned ? -zoom : zoom, zoom)
  ctx.drawImage(sheet.img, sx, sy + (left && skinned ? frame * 2 : 0), frame, frame, -frame / 2, -floor, frame, frame)
  ctx.restore()
}

// Golpe: uma bola na cor do elemento vai até o alvo e estoura.
const EL_COLORS = { normal: '#e8e0d0', grass: '#7ad45a', ground: '#c88a4a', water: '#4aa8f0', electric: '#ffe04a', fire: '#ff7a3a', ice: '#b8ecff', dark: '#a868d8', dragon: '#e058c0' }
const FLIGHT = 0.5 // parte do tempo em que a bola voa
export function drawBlast(ctx, { from, target, el, t, big }) {
  const square = (x, y, points) => {
    const size = big ? points * 2 : points
    ctx.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), size, size)
  }
  const reach = big ? 34 : 18
  const [x, y] = [target.x, target.y - 16]
  ctx.fillStyle = EL_COLORS[el]
  if (t < FLIGHT) {
    for (const [behind, size] of [[0.24, 4], [0.12, 6], [0, 10]]) {
      const k = Math.max(0, t / FLIGHT - behind)
      square(from.x + (x - from.x) * k, from.y - 16 + (y - from.y + 16) * k, size)
    }
    return
  }
  const k = (t - FLIGHT) / (1 - FLIGHT)
  for (let n = 0; n < 8; n++) square(x + Math.cos((n * Math.PI) / 4) * (6 + reach * k), y + Math.sin((n * Math.PI) / 4) * (6 + reach * k), k < 0.5 ? 6 : 4)
}

// ---- A esfera. A folha tem 32 quadros dela girando, em 4 linhas.
const SPHERE_FRAMES = 32
const SPHERE_FPS = 40
const sizeOf = (boss) => SPHERE_FRAME / (boss ? 1 : 2)

function sphereAt(ctx, sheet, x, y, size, frame) {
  const n = Math.floor(frame) % SPHERE_FRAMES
  ctx.drawImage(sheet, (n % 8) * SPHERE_FRAME, Math.floor(n / 8) * SPHERE_FRAME, SPHERE_FRAME, SPHERE_FRAME, Math.round(x - size / 2), Math.round(y - size / 2), size, size)
}

const ring = (ctx, x, y, radius, points, size) => {
  for (let n = 0; n < points; n++) {
    const angle = (n * Math.PI * 2) / points
    ctx.fillRect(Math.round(x + Math.cos(angle) * radius - size / 2), Math.round(y + Math.sin(angle) * radius * 0.7 - size / 2), size, size)
  }
}

// No ar, a caminho do Pal; depois, no chão, girando com ele dentro e tremendo cada vez mais.
export function drawThrow(ctx, sheet, { from, target, t, spin }) {
  const size = sizeOf(target.boss)
  if (t < 1) {
    sphereAt(ctx, sheet, from.x + (target.x - from.x) * t, from.y + (target.y - 14 - from.y) * t - Math.sin(t * Math.PI) * 40, size, t * 24)
    return
  }
  const [x, y] = [Math.round(target.x), Math.round(target.y)]
  const hop = spin < 0.4 ? Math.abs(Math.sin((spin / 0.4) * Math.PI * 2)) * (1 - spin / 0.4) * 14 : 0
  const shake = spin > 0.7 ? (Math.floor(spin * 24) % 2 ? 1 : -1) * (spin > 1 ? 2 : 1) : 0
  ctx.fillStyle = 'rgba(20, 30, 40, 0.3)'
  ctx.fillRect(x - size / 4, y - 2, size / 2, 4)
  sphereAt(ctx, sheet, x + shake, y - size / 2 + 4 - hop, size, spin * SPHERE_FPS)
  if (spin < 0.25) { // o clarão de quando o Pal entra
    ctx.fillStyle = '#fff7d8'
    ring(ctx, x, y - size / 2, 8 + spin * 110, 10, spin < 0.12 ? 5 : 3)
  }
}

const STAR = ['...#...', '...#...', '.#####.', '..###..', '.##.##.', '.#...#.']
function drawStar(ctx, x, y, dot, color) {
  const put = (dx, dy) => STAR.forEach((row, r) => [...row].forEach((c, n) => { if (c === '#') ctx.fillRect(Math.round(x) + (n - 3) * dot + dx, Math.round(y) + (r - 3) * dot + dy, dot, dot) }))
  ctx.fillStyle = '#7a3c00'
  put(1, 1)
  ctx.fillStyle = color
  put(0, 0)
}
const STAR_COLORS = ['#ffd84a', '#fff7c8', '#ffb03a']

// O resultado: estrelinhas se capturou; se não, a esfera parte ao meio e o Pal foge.
// runner: a folha de quem foge (trainerSheet), quando não é um Pal.
export function drawBurst(ctx, sheet, { x, y, caught, species, kind, boss, dir, t }, now, runner) {
  const size = sizeOf(boss)
  const middle = y - size / 2 + 4
  ctx.save()
  if (caught) {
    ctx.globalAlpha = Math.min(1, (1 - t) * 3)
    sphereAt(ctx, sheet, x, middle - (t < 0.3 ? Math.sin((t / 0.3) * Math.PI) * 6 : 0), size, 0)
    for (let n = 0; n < 9; n++) {
      const angle = -Math.PI / 2 + ((n - 4) / 4.5) * Math.PI * 0.8
      const far = (size * 0.6 + 30 + (n % 3) * 8) * (1 - (1 - t) ** 2)
      drawStar(ctx, x + Math.cos(angle) * far, middle + Math.sin(angle) * far + t * t * 34, (boss ? 2 : 1) + (n % 3 === 0 ? 1 : 0), STAR_COLORS[n % 3])
    }
    ctx.restore()
    return
  }
  const pal = runner ?? palSheet(species, kind)
  if (pal) {
    ctx.globalAlpha = Math.max(0, 1 - t * 1.1)
    drawActor(ctx, pal.img, pal, { x: x + (dir === 'left' ? -1 : 1) * t * 110, y, dir, moving: true, lunge: 0 }, now, boss ? 2 : 1)
  }
  ctx.globalAlpha = Math.min(1, (1 - t) * 2)
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.translate(Math.round(x + side * (4 + t * size * 0.7)), Math.round(middle - Math.sin(Math.min(1, t * 1.6) * Math.PI) * 16 + (t > 0.6 ? 4 : t * 6)))
    ctx.rotate(side * t * 1.5)
    ctx.drawImage(sheet, side < 0 ? 0 : SPHERE_FRAME / 2, 0, SPHERE_FRAME / 2, SPHERE_FRAME, side < 0 ? -size / 2 : 0, -size / 2, size / 2, size)
    ctx.restore()
  }
  ctx.fillStyle = '#e8f4ff'
  for (let n = 0; n < 8; n++) {
    const angle = (n * Math.PI) / 4 + 0.3
    const far = size * 0.3 + t * (26 + (n % 3) * 10)
    ctx.fillRect(Math.round(x + Math.cos(angle) * far), Math.round(middle + Math.sin(angle) * far + t * t * 30), n % 2 ? 3 : 2, n % 2 ? 3 : 2)
  }
  ctx.restore()
}

// Texto com contorno, legível em cima de qualquer mapa.
export function drawText(ctx, text, x, y, color) {
  ctx.fillStyle = '#1d2340'
  for (const [dx, dy] of [[1, 1], [-1, 0], [1, 0], [0, -1], [0, 1]]) ctx.fillText(text, x + dx, y + dy)
  ctx.fillStyle = color
  ctx.fillText(text, x, y)
}

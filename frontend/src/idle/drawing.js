import { frameFor, koFrame, palSheet } from './sprites'

// Desenhos que o mapa (SceneCanvas.jsx) e as lutas entre jogadores (duelDraw.js) usam.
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

// Pal desmaiado: cai e fica no chão com estrelas. A arte olha para a direita.
export function drawFainted(ctx, species, who, zoom = 1) {
  const sheet = palSheet(species, 'ko')
  if (!sheet) return
  const { sx, sy } = koFrame(sheet, who.down)
  const { frame, floor } = sheet
  ctx.save()
  ctx.translate(Math.round(who.x), Math.round(who.y))
  ctx.fillStyle = 'rgba(20, 30, 40, 0.25)'
  ctx.fillRect(-16, -2, 32, 4)
  ctx.scale(who.dir === 'left' ? -zoom : zoom, zoom)
  ctx.drawImage(sheet.img, sx, sy, frame, frame, -frame / 2, -floor, frame, frame)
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

// Texto com contorno, legível em cima de qualquer mapa.
export function drawText(ctx, text, x, y, color) {
  ctx.fillStyle = '#1d2340'
  for (const [dx, dy] of [[1, 1], [-1, 0], [1, 0], [0, -1], [0, 1]]) ctx.fillText(text, x + dx, y + dy)
  ctx.fillStyle = color
  ctx.fillText(text, x, y)
}

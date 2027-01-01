import { getSettings } from './preferences'

// O desenho do clima do dia (sky.js) por cima de um mapa: a luz e o que cai ou voa. Nada fica guardado: tudo sai da hora, então custa pouco e é
// igual em todas as telas. camera: o canto do mapa que está à vista, para a chuva ficar no lugar quando a tela anda.
const TABLE = 2048
const DICE = (() => {
  let state = 0x2f6e2b1
  return Float32Array.from({ length: TABLE }, () => {
    state = Math.imul(state ^ (state >>> 15), 0x2c1b3c6d) >>> 0
    state = (state + 0x6d2b79f5) >>> 0
    return ((state ^ (state >>> 13)) >>> 0) / 4294967296
  })
})()
const die = (n) => DICE[((n % TABLE) + TABLE) % TABLE]
const wrap = (v, size) => ((v % size) + size) % size
const TURN = Math.PI * 2

// Uma cor por cima de tudo. how: multiply escurece, e soft-light só muda o tom.
function tint(ctx, color, how = 'multiply') {
  ctx.globalCompositeOperation = how
  ctx.fillStyle = color
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  ctx.globalCompositeOperation = 'source-over'
}

// Espalha pontos pela tela. each: um a cada tantos pixels de área; speed: [x, y] por segundo; draw recebe o canto, três sorteios e o número dele.
function scatter({ ctx, camera, time, thin }, { each, speed: [vx, vy], seed = 0, pad = 40 }, draw) {
  const w = ctx.canvas.width + pad * 2
  const h = ctx.canvas.height + pad * 2
  const count = Math.round((w * h) / each / thin)
  for (let n = 0; n < count; n++) {
    const at = seed + n * 5
    const pace = 0.75 + die(at + 2) * 0.5
    const x = wrap(die(at) * w + vx * pace * time - camera.x, w) - pad
    const y = wrap(die(at + 1) * h + vy * pace * time - camera.y, h) - pad
    draw(Math.round(x), Math.round(y), die(at + 2), die(at + 3), die(at + 4))
  }
}

function rain(view, { each, color, length }) {
  const { ctx, camera, time, thin } = view
  ctx.fillStyle = color
  scatter(view, { each, speed: [-130, 520] }, (x, y) => {
    for (let k = 0; k < length; k++) ctx.fillRect(x - k, y + k * 4, 1, 4)
  })
  // Os respingos no chão: cada um dura meio segundo e depois nasce em outro lugar.
  const { width: w, height: h } = ctx.canvas
  const count = Math.round((w * h) / (each * 2) / thin)
  ctx.fillStyle = 'rgba(214, 232, 255, 0.6)'
  for (let n = 0; n < count; n++) {
    const life = time * 2 + die(n)
    const turn = Math.floor(life)
    const age = life - turn
    const x = Math.round(wrap(die(n * 3 + turn * 17) * w - camera.x, w))
    const y = Math.round(wrap(die(n * 7 + turn * 29 + 5) * h - camera.y, h))
    if (age < 0.35) ctx.fillRect(x, y, 2, 1)
    else {
      const r = age < 0.7 ? 2 : 4
      ctx.fillRect(x - r, y, 2, 1)
      ctx.fillRect(x + r, y, 2, 1)
      if (age < 0.7) ctx.fillRect(x, y - 2, 1, 1)
    }
  }
}

// Manchas grandes e macias: a sombra das nuvens ou a poeira da areia.
function banks({ ctx, camera, time }, { color, speed, size, count }) {
  const pad = size * 2.4
  const w = ctx.canvas.width + pad * 2
  const h = ctx.canvas.height + pad * 2
  ctx.fillStyle = color
  for (let n = 0; n < count; n++) {
    const x = wrap(((n + die(n * 9)) / count) * w + speed * (0.8 + die(n * 9 + 1) * 0.4) * time - camera.x, w) - pad
    const y = wrap(die(n * 9 + 2) * h - camera.y, h) - pad
    ctx.beginPath()
    for (let k = 0; k < 5; k++) {
      const r = size * (0.55 + die(n * 9 + k) * 0.5)
      const px = Math.round(x + (k - 2) * size * 0.62)
      const py = Math.round(y + (die(n * 9 + k + 4) - 0.5) * size * 0.5)
      ctx.moveTo(px + r, py)
      ctx.ellipse(px, py, r, r * 0.5, 0, 0, TURN)
    }
    ctx.fill()
  }
}

// Brilhos que acendem e apagam no lugar.
function sparkles(view, { each, colors, seed = 700 }) {
  const { ctx, time } = view
  scatter(view, { each, speed: [6, -5], seed, pad: 8 }, (x, y, a, b, c) => {
    const glow = Math.sin(time * (1.2 + a) + b * TURN)
    if (glow < 0) return
    ctx.fillStyle = colors[Math.floor(c * colors.length)]
    ctx.globalAlpha = glow * 0.9
    ctx.fillRect(x, y, 2, 2)
    if (glow > 0.75) {
      ctx.fillRect(x - 2, y, 6, 1)
      ctx.fillRect(x, y - 2, 1, 6)
    }
  })
  ctx.globalAlpha = 1
}

// Folhas e pétalas: balançam enquanto caem e, de vez em quando, aparecem de lado.
function petals(view, { each, speed, colors, sway, seed = 300 }) {
  const { ctx, time } = view
  scatter(view, { each, speed, seed }, (x, y, a, b, c) => {
    const turn = Math.sin(time * (1.6 + a * 1.4) + b * TURN)
    const px = Math.round(x + turn * sway)
    ctx.fillStyle = colors[Math.floor(c * colors.length)]
    if (Math.abs(turn) < 0.35) ctx.fillRect(px, y, 1, 3)
    else {
      ctx.fillRect(px, y, 3, 2)
      ctx.fillRect(px + (turn > 0 ? 1 : -1), y + 1, 3, 2)
    }
  })
}

// Os raios de luz que descem do canto: de sol, ou da lua à noite.
function beams({ ctx, time, dark }) {
  const { width: w, height: h } = ctx.canvas
  const color = dark > 0.5 ? '188, 210, 255' : '255, 226, 140'
  ctx.globalCompositeOperation = 'screen'
  for (let n = 0; n < 6; n++) {
    const from = (n - 1.2) * w * 0.17 + Math.sin(time * 0.15 + n * 2) * 8
    const wide = w * (0.045 + die(n * 3 + 1) * 0.05)
    const force = (0.2 + 0.1 * Math.sin(time * 0.6 + n * 1.7)) * (1 - dark * 0.55)
    const light = ctx.createLinearGradient(0, 0, 0, h)
    light.addColorStop(0, `rgba(${color}, ${force.toFixed(3)})`)
    light.addColorStop(1, `rgba(${color}, 0)`)
    ctx.fillStyle = light
    ctx.beginPath()
    ctx.moveTo(from, 0)
    ctx.lineTo(from + wide, 0)
    ctx.lineTo(from + wide * 2.3 + h * 0.6, h)
    ctx.lineTo(from + h * 0.6, h)
    ctx.fill()
  }
  ctx.globalCompositeOperation = 'source-over'
}

// Um relâmpago de vez em quando: um clarão só, fraco e que se apaga devagar, para não incomodar quem é sensível a luz piscando.
const STRIKE = 11 // segundos entre um e outro
function lightning({ ctx, time }) {
  const turn = Math.floor(time / STRIKE)
  const age = time - turn * STRIKE - die(turn * 13) * (STRIKE - 2)
  if (age < 0 || age > 0.9) return
  const { width: w, height: h } = ctx.canvas
  const fade = 1 - age / 0.9
  ctx.fillStyle = `rgba(214, 222, 255, ${(0.22 * fade).toFixed(3)})`
  ctx.fillRect(0, 0, w, h)
  let x = Math.round(w * (0.15 + die(turn * 7 + 3) * 0.7))
  const end = h * (0.35 + die(turn * 5 + 1) * 0.25)
  for (let y = 0, k = 0; y < end; y += 4, k++) {
    x += Math.round((die(turn * 31 + k) - 0.5) * 9)
    ctx.fillStyle = `rgba(150, 170, 255, ${(0.5 * fade).toFixed(3)})`
    ctx.fillRect(x - 1, y, 5, 5)
    ctx.fillStyle = `rgba(255, 252, 214, ${fade.toFixed(3)})`
    ctx.fillRect(x, y, 2, 5)
  }
}

// O arco-íris não se mexe: fica pronto em uma folha à parte, refeita só quando a tela ou a luz mudam.
const BOW = ['255, 96, 96', '255, 170, 76', '255, 232, 104', '118, 224, 122', '98, 178, 255', '180, 124, 255']
let bow = null // { canvas, key }
function rainbow({ ctx, dark }) {
  const { width, height } = ctx.canvas
  const key = [width, height, dark.toFixed(2)].join()
  if (bow?.key !== key) {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    paintBow(canvas.getContext('2d'), dark)
    bow = { canvas, key }
  }
  ctx.drawImage(bow.canvas, 0, 0)
}
function paintBow(ctx, dark) {
  const { width: w, height: h } = ctx.canvas
  const band = Math.max(4, Math.round(h / 70))
  ctx.lineWidth = band
  BOW.forEach((color, n) => {
    ctx.strokeStyle = `rgba(${color}, ${(0.4 * (1 - dark * 0.5)).toFixed(3)})`
    ctx.beginPath()
    ctx.ellipse(w / 2, h * 1.02, w * 0.54 - n * band, h * 0.86 - n * band, 0, Math.PI, TURN)
    ctx.stroke()
  })
}

const DRAW = {
  sun(view) {
    tint(view.ctx, `rgba(255, 196, 84, ${(0.34 * (1 - view.dark)).toFixed(3)})`, 'soft-light')
    beams(view)
    sparkles(view, { each: 9000, colors: ['#fff3c0', '#ffe07a'] })
  },
  rain(view) {
    tint(view.ctx, 'rgb(176, 192, 222)')
    rain(view, { each: 1500, color: 'rgba(196, 220, 255, 0.55)', length: 3 })
  },
  storm(view) {
    tint(view.ctx, 'rgb(142, 146, 192)')
    rain(view, { each: 1100, color: 'rgba(206, 216, 255, 0.55)', length: 4 })
    if (view.moving) lightning(view)
  },
  wind(view) {
    const { ctx, time } = view
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)'
    scatter(view, { each: 13000, speed: [250, 0], seed: 90, pad: 90 }, (x, y, a, b) => {
      const length = 30 + Math.round(a * 50)
      for (let k = 0; k < length; k += 3) ctx.fillRect(x + k, y + Math.round(Math.sin(k / 14 + time * 2 + b * TURN) * 2.5), 3, 1)
      for (const [dx, dy] of [[1, -1], [3, -2], [4, -4], [3, -6], [0, -6]]) ctx.fillRect(x + length + dx, y + dy, 2, 1) // a voltinha na ponta
    })
    petals(view, { each: 4500, speed: [190, 34], sway: 6, colors: ['#8fc46c', '#639f50', '#e8b04c', '#d07c3c'] })
  },
  cloud(view) {
    tint(view.ctx, 'rgb(188, 190, 214)')
    banks(view, { color: 'rgba(18, 16, 52, 0.26)', speed: 16, size: 62, count: 9 })
  },
  snow(view) {
    const { ctx, time } = view
    tint(ctx, 'rgb(206, 222, 246)')
    scatter(view, { each: 520, speed: [-16, 46] }, (x, y, a, b, c) => {
      ctx.fillStyle = c > 0.4 ? 'rgba(255, 255, 255, 0.92)' : 'rgba(226, 238, 255, 0.7)'
      const size = c > 0.85 ? 3 : c > 0.4 ? 2 : 1
      ctx.fillRect(x + Math.round(Math.sin(time * (0.8 + a) + b * TURN) * 6), y, size, size)
    })
  },
  sand(view) {
    const { ctx } = view
    tint(ctx, 'rgba(226, 176, 98, 0.2)', 'source-over')
    banks(view, { color: 'rgba(222, 178, 108, 0.16)', speed: 150, size: 70, count: 6 })
    scatter(view, { each: 800, speed: [330, 26] }, (x, y, a, b, c) => {
      ctx.fillStyle = c > 0.5 ? 'rgba(255, 226, 164, 0.7)' : 'rgba(168, 118, 62, 0.6)'
      ctx.fillRect(x, y, 3 + Math.round(a * 5), 1)
    })
  },
  bloom(view) {
    tint(view.ctx, 'rgba(150, 236, 130, 0.2)', 'soft-light')
    petals(view, { each: 1900, speed: [22, 26], sway: 10, colors: ['#ffc2dc', '#ff9cc4', '#fff0f6', '#a8e07c', '#7cc860'] })
    sparkles(view, { each: 12000, colors: ['#fff0a0', '#d8ffb0'] })
  },
  rainbow(view) {
    rainbow(view)
    sparkles(view, { each: 8000, colors: ['#ffffff', '#ffe9a8', '#c8ecff', '#ffd0ec'] })
  },
}

let calm = null // quem pediu menos movimento no aparelho vê a luz e as gotas paradas
// dark: quanto está de noite, de 0 a 1.
export function drawSky(ctx, sky, now, camera, dark = 0) {
  const { skyFx, light } = getSettings()
  if (!skyFx || !DRAW[sky]) return
  calm ??= window.matchMedia?.('(prefers-reduced-motion: reduce)') ?? { matches: false }
  const moving = !calm.matches
  ctx.save()
  DRAW[sky]({ ctx, camera, dark, time: moving ? now / 1000 : 3, thin: light ? 3 : 1, moving: moving && !light })
  ctx.restore()
}

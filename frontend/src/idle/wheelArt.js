import { HEADS_MIN, OUTCOMES, oddsOf } from './sacrificeRules.js'

// As fatias da roleta do Sacrifício, pintadas ponto a ponto. A moldura, o miolo e a seta são imagens de scripts/palidle_icons.py.
export const WHEEL_SIZE = 144 // pontos; aparece 2 vezes maior
const RADIUS = 57 // onde a moldura começa a cobrir
const INK = '#1f1220'
// Do escuro para o claro. empty é a parte que ainda não encheu.
const TONES = {
  fright: ['#3f2a72', '#533890', '#6a4bb0', '#8464c8'],
  butcher: ['#74182c', '#962438', '#b83546', '#d4525a'],
  items: ['#94581c', '#b87626', '#d89a36', '#f0bd58'],
  empty: ['#101c3c', '#152447', '#1a2c55', '#203462'],
}
const EMPTY_LINE = '#2c4478'
const GOLD = ['#c0741f', '#ffd257']
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]

// Onde cada fatia começa, de 0 a 100, no sentido do relógio a partir do alto.
export const startsOf = (odds) => OUTCOMES.map((id, n) => OUTCOMES.slice(0, n).reduce((sum, one) => sum + odds[one], 0))

// A cor de cada ponto, ou null fora da roleta.
export function wheelColor(x, y, heads) {
  const [dx, dy] = [x - WHEEL_SIZE / 2 + 0.5, y - WHEEL_SIZE / 2 + 0.5]
  const far = Math.hypot(dx, dy)
  if (far > RADIUS) return null
  const odds = oddsOf(heads)
  const starts = startsOf(odds)
  const full = Math.min(1, heads / HEADS_MIN) * 100
  const at = ((Math.atan2(dx, -dy) / (2 * Math.PI) + 1) % 1) * 100
  // Quantos pontos até a divisa mais próxima.
  const away = (line) => {
    const angle = Math.abs(((at - line + 150) % 100) - 50) * (Math.PI / 50)
    return angle > Math.PI / 2 ? far : far * Math.sin(angle)
  }
  const near = heads > 0 ? Math.min(...[...starts, full].filter((line) => line <= full).map(away)) : Infinity
  if (near < 1) return GOLD[far > 34 ? 1 : 0]
  if (near < 2) return INK
  const slice = at < full ? OUTCOMES.findLast((_, n) => at >= starts[n]) : 'empty'
  if (slice === 'empty' && Math.abs(far - 34) < 0.6) return EMPTY_LINE
  // Raios claros e escuros, e mais luz perto da borda, com os tons misturados em pontilhado.
  const ray = Math.floor(at / 100 * 48) % 2 === 0 ? 0.35 : -0.35
  const level = 0.5 + (far / RADIUS) * 2.1 + ray + (BAYER[y % 4][x % 4] / 16 - 0.5) * 0.7
  return TONES[slice][Math.min(3, Math.max(0, Math.round(level)))]
}

export function paintWheel(ctx, heads) {
  ctx.clearRect(0, 0, WHEEL_SIZE, WHEEL_SIZE)
  for (let y = 0; y < WHEEL_SIZE; y++) {
    for (let x = 0; x < WHEEL_SIZE; x++) {
      const color = wheelColor(x, y, heads)
      if (!color) continue
      ctx.fillStyle = color
      ctx.fillRect(x, y, 1, 1)
    }
  }
}

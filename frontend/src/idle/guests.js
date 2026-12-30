// Os líderes capturados passeiam pela base com o parceiro. São troféus: não lutam, não trabalham e não dão bônus.
import { LEADERS } from './leaderRules.js'

const PACE = 46 // pixels por segundo: andam devagar
const REST = [2, 7] // segundos parado entre um passeio e outro
const BEHIND = 52 // distância do parceiro
const MARGIN = 26 // folga em volta dos móveis
const TRIES = 12

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const between = (random, [lo, hi]) => lo + random() * (hi - lo)

// O caminho reto de a até b passa longe de todos os móveis? boxes: [{ x, y, half }].
function clear(a, b, boxes) {
  const steps = Math.max(1, Math.ceil(dist(a, b) / 10))
  for (let n = 0; n <= steps; n++) {
    const [x, y] = [a.x + ((b.x - a.x) * n) / steps, a.y + ((b.y - a.y) * n) / steps]
    if (boxes.some((box) => Math.abs(x - box.x) < box.half.x + MARGIN && Math.abs(y - box.y) < box.half.y + MARGIN)) return false
  }
  return true
}

const spotIn = (yard, random) => ({ x: yard.x + random() * yard.w, y: yard.y + random() * yard.h })

// caught é { id do líder: 1 }. Devolve [{ id, species, person, pal, goal, rest }].
export function createGuests(caught, yard, boxes, random) {
  return LEADERS.filter(({ id }) => caught[id]).map(({ id, species }) => {
    let at = spotIn(yard, random)
    for (let n = 0; n < 60 && !clear(at, { x: at.x - BEHIND, y: at.y }, boxes); n++) at = spotIn(yard, random)
    const pose = { dir: 'front', moving: false, lunge: 0 }
    return { id, species, person: { ...at, ...pose }, pal: { ...at, x: at.x - BEHIND, ...pose }, goal: null, rest: between(random, REST) }
  })
}

// walk(quem, para onde, velocidade, dt) é o do motor.
export function stepGuests(guests, dt, { yard, boxes, random, walk }) {
  for (const guest of guests) {
    const { person, pal } = guest
    if (!guest.goal) {
      person.moving = false
      guest.rest -= dt
      if (guest.rest <= 0) {
        // Um lugar ao qual os dois chegam em linha reta (o parceiro encostado num móvel não conta, senão ninguém sairia dali). Se não achar, tenta de novo daqui a pouco.
        for (let n = 0; n < TRIES && !guest.goal; n++) {
          const spot = spotIn(yard, random)
          if (dist(spot, person) > 80 && clear(person, spot, boxes) && (!clear(pal, pal, boxes) || clear(pal, spot, boxes))) guest.goal = spot
        }
        guest.rest = between(random, REST)
      }
    } else if (dist(person, guest.goal) < 3) guest.goal = null
    else walk(person, guest.goal, PACE, dt)
    const away = dist(pal, person)
    if (away > (pal.moving ? BEHIND : BEHIND + 14)) walk(pal, person, PACE * Math.max(1, away / BEHIND), dt)
    else pal.moving = false
  }
}

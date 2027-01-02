import { loadImage } from './loadImage'
import { palSheet } from './sprites'
import { drawSky } from './skyArt'
import { HEAD, drawActor, drawBar, drawBlast, drawFainted, drawText, topOf } from './drawing'
import arenaUrl from './colosseum/board.png'
import boardUrl from './raid/board.png'
import fieldUrl from './raid/field.png'
import fortUrl from './raid/fort.png'

// O desenho de uma luta entre jogadores (duelRules.js): o tabuleiro do PvP e o da Arena, vistos de cima, e a Invasão, vista de perto, da altura do chão.
export const VIEW = { arena: { w: 480, h: 360 }, colosseum: { w: 480, h: 360 }, raid: { w: 480, h: 270 } }
const TOWER = { w: 112, h: 200, x: 4, y: 40, tops: [84, 68, 68] } // tops: onde pisa quem está em cima, em cada material
const BIG = 2 // o chefe da guilda, perto dos outros
const WALL = { w: 96, h: 144, x: 78, y: 110 }
const EFFECT = 0.45 // segundos de um golpe na tela
const FLOAT = 0.9 // e do número do dano

const images = {}
export async function loadDuel(kind) {
  const urls = { arena: { board: boardUrl }, colosseum: { sand: arenaUrl }, raid: { field: fieldUrl, fort: fortUrl } }[kind]
  await Promise.all(Object.entries(urls).map(async ([key, url]) => { images[key] ??= await loadImage(url) }))
  return images
}

// Onde uma casa da conta fica no desenho.
// No PvP, quem está no lado 1 vê o tabuleiro virado: os próprios Pals ficam sempre embaixo.
function spotOf(kind, unit, { tower, mine }) {
  if (kind !== 'raid' && mine === 1) return { x: 88 + 76 * (4 - unit.x), y: 67 + 42 * (6 - unit.y) }
  if (kind !== 'raid') return { x: 88 + 76 * unit.x, y: 67 + 42 * unit.y }
  const x = 20 + 23 * unit.x
  return unit.post?.startsWith('tower') ? { x, y: TOWER.y + TOWER.tops[tower] + (unit.y > 0 ? 3 : 0) } : { x, y: 222 + 18 * unit.y }
}

// Para que lado o Pal olha: para o alvo ou, antes de a luta começar, para o outro lado.
function facing(kind, unit, foe, mine) {
  if (kind === 'raid') return (foe ? unit.dir > 0 : unit.side === 1) ? 'right' : 'left'
  const turn = mine === 1 ? -1 : 1
  const [dx, dy] = foe ? [(foe.x - unit.x) * turn, (foe.y - unit.y) * turn] : [0, unit.side === mine ? -1 : 1]
  if (Math.abs(dx) > Math.abs(dy) * 1.3) return dx > 0 ? 'right' : 'left'
  return dy < 0 ? 'back' : 'front'
}

// O que só a tela sabe: por onde cada um está andando e os golpes que ainda aparecem.
export const createView = () => ({ at: new Map(), effects: [], shake: 0 })

// Junta os golpes de um passo da luta. Os números dos ataques comuns ficam de fora: seriam dezenas por segundo.
export function noteHits(view, duel) {
  for (const { from, to, el, move, damage } of duel.hits) {
    view.effects.push({ from, to, el, damage: move && damage, age: 0 })
    if (duel.units[to].wall && move) view.shake = 0.25
  }
}

export function drawDuel(ctx, art, kind, setup, duel, view, now, passed) {
  const { w, h } = VIEW[kind]
  ctx.imageSmoothingEnabled = false
  ctx.drawImage({ arena: art.board, colosseum: art.sand, raid: art.field }[kind], 0, 0, w, h)
  const actors = duel.units.map((unit) => {
    const spot = spotOf(kind, unit, setup)
    const last = view.at.get(unit.id) ?? spot
    const ease = Math.min(1, passed * 12) // a conta anda de 0,1 em 0,1 segundo; a tela, macio
    const at = { x: last.x + (spot.x - last.x) * ease, y: last.y + (spot.y - last.y) * ease }
    view.at.set(unit.id, at)
    const lunge = view.effects.some((one) => one.from === unit.id && one.age < 0.12) ? 1 : 0
    return { unit, who: { ...at, hp: unit.hp, dir: facing(kind, unit, duel.units[unit.target], setup.mine), moving: unit.moving, lunge, down: duel.time - (unit.down ?? 0) } }
  })
  if (kind === 'raid') ctx.drawImage(art.fort, setup.tower * TOWER.w, 0, TOWER.w, TOWER.h, TOWER.x, TOWER.y, TOWER.w, TOWER.h)
  // Quem está no alto da torre vem antes, porque o muro e o chão ficam na frente dela.
  const high = ({ unit }) => (unit.post?.startsWith('tower') ? 0 : 1)
  actors.sort((a, b) => high(a) - high(b) || a.who.y - b.who.y)
  const bars = []
  view.shake = Math.max(0, view.shake - passed)
  for (const { unit, who } of actors) {
    if (unit.wall) {
      const state = unit.hp <= 0 ? 2 : unit.hp < unit.maxHp / 2 ? 1 : 0
      const push = view.shake > 0 ? Math.round(Math.sin(now / 18) * 2) : 0
      ctx.drawImage(art.fort, (setup.wall * 3 + state) * WALL.w, TOWER.h, WALL.w, WALL.h, WALL.x + push, WALL.y, WALL.w, WALL.h)
      if (unit.hp > 0) bars.push(() => drawBar(ctx, { x: WALL.x + WALL.w / 2, y: WALL.y + 8, hp: unit.hp }, unit.maxHp, '#ffd24a', 0))
      continue
    }
    if (unit.hp <= 0) {
      drawFainted(ctx, unit.species, { ...who, dir: who.dir === 'left' ? 'left' : 'right' }, unit.big ? BIG : 1, unit.kind)
      continue
    }
    const sheet = palSheet(unit.species, unit.kind)
    if (sheet) drawActor(ctx, sheet.img, sheet, who, now, unit.big ? BIG : 1)
    bars.push(() => drawBar(ctx, who, unit.maxHp, unit.side === setup.mine ? '#5ee06a' : '#ff6b5b', (sheet ? topOf(sheet) : HEAD) * (unit.big ? BIG : 1)))
  }
  drawSky(ctx, setup.sky, now, { x: 0, y: 0 })
  bars.forEach((bar) => bar())

  ctx.textAlign = 'center'
  for (const one of view.effects) {
    one.age += passed
    const [from, to] = [view.at.get(one.from), view.at.get(one.to)]
    const target = duel.units[one.to].wall ? { x: WALL.x + WALL.w - 14, y: 205 } : to
    if (one.damage && one.age < EFFECT) drawBlast(ctx, { from, target, el: one.el, t: one.age / EFFECT })
    else if (!one.damage && one.age < 0.16) drawBlast(ctx, { from: target, target, el: one.el, t: 0.5 + one.age * 3 })
    if (one.damage && one.age > EFFECT / 2) {
      ctx.font = 'bold 11px monospace'
      drawText(ctx, String(one.damage), Math.round(target.x), Math.round(target.y - 34 - 18 * one.age), '#fff0c0')
    }
  }
  view.effects = view.effects.filter(({ age }) => age < FLOAT)
}

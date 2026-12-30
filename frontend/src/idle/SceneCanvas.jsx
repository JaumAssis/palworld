import { useEffect, useRef, useState } from 'react'
import { BASE, WORLD, BODY_SECONDS, SWAP_SECONDS } from './engine'
import { loadMap } from './maps'
import { darkness } from './balance'
import { getSettings } from './preferences'
import { DUNGEON_IDS } from './dungeonRules'
import { SPHERE_FRAME, TRAINER_SHEET, frameFor, koFrame, loadSprites, palSheet, trainerSheet } from './sprites'
import { ICONS } from './gear/gear'
import { useIdleText } from './strings'

const NIGHT = [84, 94, 160] // a cor que cobre tudo à noite
const BOSS_ZOOM = 2
const HEAD = 62 // altura da barra de vida enquanto o desenho não chega

function drawBar(ctx, who, max, color, top) {
  const x = Math.round(who.x) - 15
  const y = Math.round(who.y) - top - 6
  ctx.fillStyle = '#1d2340'
  ctx.fillRect(x, y, 30, 4)
  ctx.fillStyle = color
  ctx.fillRect(x + 1, y + 1, Math.round(28 * Math.max(0, who.hp / max)), 2)
}

function drawActor(ctx, img, sheet, who, now, zoom = 1) {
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
function topOf(sheet) {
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
function drawFainted(ctx, species, who, zoom = 1) {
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

// Troca de Pal: quem sai corre até o jogador e some; logo depois o outro vem de lá.
function drawSwap(ctx, hero, trainer, species, kind, now) {
  const part = (from, to) => Math.min(1, Math.max(0, (1 - hero.swap / SWAP_SECONDS - from) / (to - from)))
  const run = (id, look, from, to, k) => {
    const sheet = palSheet(id, look)
    if (!sheet) return
    const dx = to.x - from.x
    const dy = to.y - from.y
    const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'front' : 'back')
    drawActor(ctx, sheet.img, sheet, { x: from.x + dx * k, y: from.y + dy * k, dir, moving: true, lunge: 0 }, now)
  }
  const leaving = part(0, 0.55)
  const entering = part(0.45, 1)
  ctx.globalAlpha = 1 - leaving
  if (hero.out.lying) drawFainted(ctx, hero.out.species, { ...hero, down: hero.out.down })
  else if (leaving < 1) run(hero.out.species, hero.out.kind, hero, trainer, leaving)
  ctx.globalAlpha = entering
  if (entering > 0) run(species, kind, trainer, hero, entering)
  ctx.globalAlpha = 1
}

// Esfera arremessada: sempre no primeiro quadro, sem girar.
function drawSphere(ctx, sheet, x, y) {
  const size = SPHERE_FRAME / 2
  ctx.drawImage(sheet, 0, 0, SPHERE_FRAME, SPHERE_FRAME, x - size / 2, y - size / 2, size, size)
}

// Golpe: uma bola na cor do elemento vai até o alvo e estoura.
const EL_COLORS = { normal: '#e8e0d0', grass: '#7ad45a', ground: '#c88a4a', water: '#4aa8f0', electric: '#ffe04a', fire: '#ff7a3a', ice: '#b8ecff', dark: '#a868d8', dragon: '#e058c0' }
const FLIGHT = 0.5 // parte do tempo em que a bola voa
function drawBlast(ctx, { from, target, el, t }) {
  const square = (x, y, size) => ctx.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), size, size)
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
  for (let n = 0; n < 8; n++) square(x + Math.cos((n * Math.PI) / 4) * (6 + 18 * k), y + Math.sin((n * Math.PI) / 4) * (6 + 18 * k), k < 0.5 ? 6 : 4)
}

const worldOf = (place) => (place === 'base' ? BASE : WORLD)
// Quem a câmera segue: o Pal em campo, ou o jogador na base.
const leaderOf = (scene) => (scene.hunt === 'base' ? scene.trainer : scene.hero)

// Canto da câmera: segue o líder sem mostrar nada fora do mapa. focus diz em que parte da
// tela ele fica (0.5, 0.5 = no meio).
function cameraFor(scene, canvas, focus) {
  const who = leaderOf(scene)
  const world = worldOf(scene.hunt)
  const along = (pos, view, size, at) => Math.round(Math.min(Math.max(0, size - view), Math.max(0, pos - view * at)))
  return { x: along(who.x, canvas.width, world.w, focus.x), y: along(who.y - 20, canvas.height, world.h, focus.y) }
}

// Noite: a cena inteira escurece por igual, com mapa, Pals e jogador. De dia não muda nada.
function drawNight(ctx, dark) {
  if (dark <= 0) return
  ctx.globalCompositeOperation = 'multiply'
  ctx.fillStyle = `rgb(${NIGHT.map((v) => Math.round(255 - (255 - v) * dark)).join()})`
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  ctx.globalCompositeOperation = 'source-over'
}

// Texto com contorno, legível em cima de qualquer mapa.
function drawText(ctx, text, x, y, color) {
  ctx.fillStyle = '#1d2340'
  for (const [dx, dy] of [[1, 1], [-1, 0], [1, 0], [0, -1], [0, 1]]) ctx.fillText(text, x + dx, y + dy)
  ctx.fillStyle = color
  ctx.fillText(text, x, y)
}

const HAT_ROOM = 12 // espaço para o chapéu entre a cabeça e o título

// titleOf: o texto de um título, na língua do jogo.
function draw(ctx, images, map, scene, now, focus, titleOf) {
  const { hero, trainer, avatar, look, title, wilds, throws, floats, blasts, active, kind, maxHp } = scene
  const { seeThrough, daylight, light } = getSettings()
  ctx.imageSmoothingEnabled = false
  const camera = cameraFor(scene, ctx.canvas, focus)
  const leader = leaderOf(scene)
  ctx.save()
  ctx.translate(-camera.x, -camera.y)
  const { width, height } = ctx.canvas
  ctx.drawImage(map.ground, camera.x, camera.y, width, height, camera.x, camera.y, width, height)
  ctx.strokeStyle = '#7fd4ff'
  ctx.beginPath()
  ctx.ellipse(Math.round(hero.x), Math.round(hero.y), 18, 6, 0, 0, Math.PI * 2)
  ctx.stroke()

  const props = map.props.filter(({ left, top, frame }) => (
    left < camera.x + width && left + frame.w > camera.x && top < camera.y + height && top + frame.h > camera.y
  ))
  const actors = [...props.map((prop) => ({ who: prop, isProp: true })), ...wilds.map((w) => ({ who: w, species: w.species, kind: w.kind })), { who: hero, species: active, kind, isHero: true }, { who: trainer, isTrainer: true }]
  actors.sort((a, b) => a.who.y - b.who.y)
  const bars = [] // desenhadas depois da noite, para continuarem legíveis
  for (const { who, species, kind: variant, isHero, isProp, isTrainer } of actors) {
    if (isTrainer) {
      drawActor(ctx, trainerSheet(images[avatar], avatar, look, images.wear), TRAINER_SHEET, who, now)
      continue
    }
    if (isHero && who.swap > 0) {
      drawSwap(ctx, who, trainer, species, variant, now)
      continue
    }
    if (isProp) {
      // Árvores ficam translúcidas quando cobrem quem a câmera segue.
      const covers = seeThrough && who.y > leader.y && who.top < leader.y - 24 && Math.abs(who.x - leader.x) < who.frame.w / 2
      ctx.globalAlpha = covers ? 0.45 : 1
      const { x, y, w, h } = who.frame
      ctx.drawImage(map.sheet, x, y, w, h, who.left, who.top, w, h)
      ctx.globalAlpha = 1
      continue
    }
    const lying = isHero ? who.fainted > 0 : who.dead > 0
    // Pisca nos últimos 5 segundos antes de sumir.
    if (!isHero && lying && who.dead < 5 && Math.floor(now / 200) % 2) continue
    const zoom = who.boss ? BOSS_ZOOM : 1
    const sheet = lying ? null : palSheet(species, variant)
    if (lying) drawFainted(ctx, species, who, zoom)
    else if (sheet) drawActor(ctx, sheet.img, sheet, who, now, zoom)
    if (!lying && !who.boss) bars.push(() => drawBar(ctx, who, isHero ? maxHp : who.maxHp, isHero ? '#5ee06a' : variant === 'lucky' ? '#ffd84a' : variant === 'predator' ? '#c060ff' : '#ff6b5b', sheet ? topOf(sheet) : HEAD))
    else if (!isHero) {
      bars.push(() => {
        ctx.fillStyle = '#4fc3f7'
        ctx.fillRect(Math.round(who.x) - 14, Math.round(who.y) + 4, Math.round(28 * (who.dead / BODY_SECONDS)), 2)
      })
    }
  }
  for (const { from, target, t, sphere } of throws) {
    const x = from.x + (target.x - from.x) * t
    const y = from.y + (target.y - 14 - from.y) * t - Math.sin(t * Math.PI) * 40
    drawSphere(ctx, images.spheres[sphere], Math.round(x), Math.round(y))
  }
  ctx.restore()
  if (daylight && !DUNGEON_IDS.includes(scene.hunt)) drawNight(ctx, darkness(Date.now())) // lá embaixo não há dia nem noite
  ctx.save()
  ctx.translate(-camera.x, -camera.y)
  bars.forEach((bar) => bar())
  if (!light) blasts.forEach((blast) => drawBlast(ctx, blast))
  ctx.font = 'bold 10px monospace'
  ctx.textAlign = 'center'
  if (title) drawText(ctx, titleOf(title), Math.round(trainer.x), Math.round(trainer.y) - 74 - (look.head ? HAT_ROOM : 0), '#ffe08a')
  for (const f of light ? [] : floats) {
    if (f.icon !== undefined) {
      const { size, columns } = ICONS
      ctx.drawImage(images.icons, (f.icon % columns) * size, Math.floor(f.icon / columns) * size, size, size, Math.round(f.x) - 24, Math.round(f.y) - 12, 16, 16)
    }
    ctx.fillStyle = '#1d2340'
    ctx.fillText(f.text, Math.round(f.x) + 1, Math.round(f.y) + 1)
    ctx.fillStyle = f.color
    ctx.fillText(f.text, Math.round(f.x), Math.round(f.y))
  }
  ctx.restore()
}

// Desenha a cena de um motor. hunt é a área ou 'base'; os children ficam presos ao mapa, cada um
// em left/top = posição no mapa * var(--scale) px. zoom é sempre inteiro, para todo
// pixel da arte sair do mesmo tamanho.
export default function SceneCanvas({ engine, hunt, zoom, focusX = 0.5, focusY = 0.5, interactive = true, children }) {
  const { t } = useIdleText()
  const canvasRef = useRef(null)
  const viewRef = useRef(null)
  const anchorRef = useRef(null)
  const world = worldOf(hunt)
  const [images, setImages] = useState(null)
  const [maps, setMaps] = useState({})
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let alive = true
    loadSprites().then(
      (loaded) => { if (alive) setImages(loaded) },
      () => { if (alive) setFailed(true) },
    )
    return () => { alive = false }
  }, [])

  useEffect(() => {
    let alive = true
    loadMap(hunt).then(
      (map) => { if (alive) setMaps((prev) => ({ ...prev, [hunt]: map })) },
      () => { if (alive) setFailed(true) },
    )
    return () => { alive = false }
  }, [hunt])

  // A tela interna cobre o quadro em escala inteira; a sobra de menos de um pixel fica cortada.
  useEffect(() => {
    const canvas = canvasRef.current
    const view = viewRef.current
    const observer = new ResizeObserver(() => {
      const { clientWidth, clientHeight } = view
      if (!clientWidth || !clientHeight) return
      const scale = Math.max(zoom, Math.ceil(clientWidth / world.w), Math.ceil(clientHeight / world.h))
      canvas.width = Math.ceil(clientWidth / scale)
      canvas.height = Math.ceil(clientHeight / scale)
      canvas.style.width = `${canvas.width * scale}px`
      canvas.style.height = `${canvas.height * scale}px`
    })
    observer.observe(view)
    return () => observer.disconnect()
  }, [zoom, world])

  useEffect(() => {
    if (!images) return undefined
    const ctx = canvasRef.current.getContext('2d')
    let frame = requestAnimationFrame(function loop(now) {
      const scene = engine.getScene()
      if (maps[scene.hunt]) draw(ctx, images, maps[scene.hunt], scene, now, { x: focusX, y: focusY }, (id) => t(`title_${id}`))
      if (anchorRef.current) {
        const { canvas } = ctx
        const camera = cameraFor(scene, canvas, { x: focusX, y: focusY })
        const scale = canvas.clientWidth / canvas.width
        anchorRef.current.style.transform = `translate(${Math.round(-camera.x * scale)}px, ${Math.round(-camera.y * scale)}px)`
        anchorRef.current.style.setProperty('--scale', scale)
      }
      frame = requestAnimationFrame(loop)
    })
    return () => cancelAnimationFrame(frame)
  }, [engine, images, maps, focusX, focusY, t])

  function handleClick(e) {
    const canvas = e.currentTarget
    const box = canvas.getBoundingClientRect()
    const camera = cameraFor(engine.getScene(), canvas, { x: focusX, y: focusY })
    engine.throwSphere({
      x: camera.x + ((e.clientX - box.left) / box.width) * canvas.width,
      y: camera.y + ((e.clientY - box.top) / box.height) * canvas.height,
    })
  }

  return (
    <div ref={viewRef} className="pi-view">
      <canvas ref={canvasRef} onClick={interactive ? handleClick : undefined} role="img" aria-label={t(hunt === 'base' ? 'baseScene' : interactive ? 'scene' : 'demo')} />
      {children && <div ref={anchorRef} className="ph-anchor">{children}</div>}
      {(failed || !images || !maps[hunt]) && <p className="pi-view-note">{t(failed ? 'spriteError' : 'loading')}</p>}
    </div>
  )
}

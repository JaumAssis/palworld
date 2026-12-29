import { useEffect, useRef, useState } from 'react'
import { BASE, WORLD, BODY_SECONDS, SWAP_SECONDS } from './engine'
import { loadMap } from './maps'
import { KO_SHEET, PAL_SHEET, SPHERE_FRAME, TRAINER_SHEET, frameFor, koFrame, loadSprites, trainerSheet } from './sprites'
import { useIdleText } from './strings'

// Quanto a borda da tela escurece em cada área.
const GLOOM = { base: 0.12, meadow: 0.18, woods: 0.5, hills: 0.24 }

function drawBar(ctx, who, max, color) {
  const x = Math.round(who.x) - 15
  const y = Math.round(who.y) - PAL_SHEET.floor + 2
  ctx.fillStyle = '#1d2340'
  ctx.fillRect(x, y, 30, 4)
  ctx.fillStyle = color
  ctx.fillRect(x + 1, y + 1, Math.round(28 * Math.max(0, who.hp / max)), 2)
}

function drawActor(ctx, img, sheet, who, now) {
  const x = Math.round(who.x)
  const y = Math.round(who.y)
  ctx.fillStyle = 'rgba(20, 30, 40, 0.25)'
  ctx.fillRect(x - 14, y - 2, 28, 4)
  const { sx, sy } = frameFor(sheet, who, now)
  const push = who.lunge > 0 ? 5 : 0
  const dx = { right: push, left: -push }[who.dir] ?? 0
  const dy = { front: push, back: -push }[who.dir] ?? 0
  const { frame, floor } = sheet
  ctx.drawImage(img, sx, sy, frame, frame, x + dx - frame / 2, y + dy - floor, frame, frame)
}

// Pal desmaiado: cai e fica no chão com estrelas. A arte olha para a direita.
function drawFainted(ctx, img, who) {
  const { sx, sy } = koFrame(who.down)
  const { frame, floor } = KO_SHEET
  ctx.save()
  ctx.translate(Math.round(who.x), Math.round(who.y))
  ctx.fillStyle = 'rgba(20, 30, 40, 0.25)'
  ctx.fillRect(-16, -2, 32, 4)
  if (who.dir === 'left') ctx.scale(-1, 1)
  ctx.drawImage(img, sx, sy, frame, frame, -frame / 2, -floor, frame, frame)
  ctx.restore()
}

// Troca de Pal: quem sai corre até o jogador e some; logo depois o outro vem de lá.
function drawSwap(ctx, images, hero, trainer, species, now) {
  const part = (from, to) => Math.min(1, Math.max(0, (1 - hero.swap / SWAP_SECONDS - from) / (to - from)))
  const run = (id, from, to, k) => {
    const dx = to.x - from.x
    const dy = to.y - from.y
    const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'front' : 'back')
    drawActor(ctx, images[id], PAL_SHEET, { x: from.x + dx * k, y: from.y + dy * k, dir, moving: true, lunge: 0 }, now)
  }
  const leaving = part(0, 0.55)
  const entering = part(0.45, 1)
  ctx.globalAlpha = 1 - leaving
  if (hero.out.lying) drawFainted(ctx, images.ko[hero.out.species], { ...hero, down: hero.out.down })
  else if (leaving < 1) run(hero.out.species, hero, trainer, leaving)
  ctx.globalAlpha = entering
  if (entering > 0) run(species, trainer, hero, entering)
  ctx.globalAlpha = 1
}

// Esfera arremessada: sempre no primeiro quadro, sem girar.
function drawSphere(ctx, sheet, x, y) {
  const size = SPHERE_FRAME / 2
  ctx.drawImage(sheet, 0, 0, SPHERE_FRAME, SPHERE_FRAME, x - size / 2, y - size / 2, size, size)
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

function drawLight(ctx, x, y, gloom) {
  const { width, height } = ctx.canvas
  const light = ctx.createRadialGradient(x, y, 30, x, y, Math.max(width, height) * 0.7)
  light.addColorStop(0, 'rgba(12, 16, 48, 0)')
  light.addColorStop(1, `rgba(12, 16, 48, ${gloom})`)
  ctx.fillStyle = light
  ctx.fillRect(0, 0, width, height)
}

function draw(ctx, images, map, scene, now, focus) {
  const { hero, trainer, avatar, look, wilds, throws, floats, active, hunt, maxHp } = scene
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
  const actors = [...props.map((prop) => ({ who: prop, isProp: true })), ...wilds.map((w) => ({ who: w, species: w.species })), { who: hero, species: active, isHero: true }, { who: trainer, isTrainer: true }]
  actors.sort((a, b) => a.who.y - b.who.y)
  for (const { who, species, isHero, isProp, isTrainer } of actors) {
    if (isTrainer) {
      drawActor(ctx, trainerSheet(images[avatar], avatar, look), TRAINER_SHEET, who, now)
      continue
    }
    if (isHero && who.swap > 0) {
      drawSwap(ctx, images, who, trainer, species, now)
      continue
    }
    if (isProp) {
      // Árvores ficam translúcidas quando cobrem quem a câmera segue.
      const covers = who.y > leader.y && who.top < leader.y - 24 && Math.abs(who.x - leader.x) < who.frame.w / 2
      ctx.globalAlpha = covers ? 0.45 : 1
      const { x, y, w, h } = who.frame
      ctx.drawImage(map.sheet, x, y, w, h, who.left, who.top, w, h)
      ctx.globalAlpha = 1
      continue
    }
    const lying = isHero ? who.fainted > 0 : who.dead > 0
    // Pisca nos últimos 5 segundos antes de sumir.
    if (!isHero && lying && who.dead < 5 && Math.floor(now / 200) % 2) continue
    if (lying) drawFainted(ctx, images.ko[species], who)
    else drawActor(ctx, images[species], PAL_SHEET, who, now)
    if (!lying) drawBar(ctx, who, isHero ? maxHp : who.maxHp, isHero ? '#5ee06a' : '#ff6b5b')
    else if (!isHero) {
      ctx.fillStyle = '#4fc3f7'
      ctx.fillRect(Math.round(who.x) - 14, Math.round(who.y) + 4, Math.round(28 * (who.dead / BODY_SECONDS)), 2)
    }
  }
  for (const { from, target, t, sphere } of throws) {
    const x = from.x + (target.x - from.x) * t
    const y = from.y + (target.y - 14 - from.y) * t - Math.sin(t * Math.PI) * 40
    drawSphere(ctx, images.spheres[sphere], Math.round(x), Math.round(y))
  }
  ctx.restore()
  drawLight(ctx, leader.x - camera.x, leader.y - camera.y - 20, GLOOM[hunt])
  ctx.save()
  ctx.translate(-camera.x, -camera.y)
  ctx.font = 'bold 10px monospace'
  ctx.textAlign = 'center'
  for (const f of floats) {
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
      if (maps[scene.hunt]) draw(ctx, images, maps[scene.hunt], scene, now, { x: focusX, y: focusY })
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
  }, [engine, images, maps, focusX, focusY])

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

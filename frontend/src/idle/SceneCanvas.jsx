import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { BASE, WORLD, BODY_SECONDS, SWAP_SECONDS } from './engine'
import { loadMap } from './maps'
import { darkness } from './balance'
import { getSettings } from './preferences'
import { DUNGEON_IDS } from './dungeonRules'
import { lookOf } from './palSkins'
import { loadSprites, palSheet, trainerSheet } from './sprites'
import { drawSky } from './skyArt'
import { FRAME_WAIT, HEAD, drawActor, drawBar, drawBlast, drawBurst, drawFainted, drawText, drawThrow, topOf } from './drawing'
import { ICONS } from './gear/gear'
import { LEADERS } from './leaderRules'
import { isHumanSkin } from './skins'
import { useIdleText } from './strings'
import { useTitles } from './specialTitles'

const NIGHT = [84, 94, 160] // a cor que cobre tudo à noite
const BOSS_ZOOM = 2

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
  if (hero.out.lying) drawFainted(ctx, hero.out.species, { ...hero, down: hero.out.down }, 1, hero.out.kind)
  else if (leaving < 1) run(hero.out.species, hero.out.kind, hero, trainer, leaving)
  ctx.globalAlpha = entering
  if (entering > 0) run(species, kind, trainer, hero, entering)
  ctx.globalAlpha = 1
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

const HAT_ROOM = 12 // espaço para o chapéu entre a cabeça e o título

// Quanto o nome fica acima dos pés de alguém: o chapéu e os humanos de arma grande pedem mais.
function nameRoom(look) {
  if (isHumanSkin(look.costume)) {
    const sheet = palSheet(look.costume)
    return Math.max(74, sheet ? topOf(sheet) + 6 : 0)
  }
  return 74 + (look.head || look.costume ? HAT_ROOM : 0)
}

const leaderById = (id) => LEADERS.find((leader) => leader.id === id)

// titleOf: { text, color } de um título, na língua do jogo, ou null.
function draw(ctx, images, map, scene, now, focus, titleOf) {
  const { hero, trainer, avatar, look, title, leader: rival, wilds, throws, bursts = [], floats, blasts, active, kind, maxHp, allies = [], guests = [], pet } = scene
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
  const dressed = (id) => ({ avatar: leaderById(id).trainer, look: leaderById(id).look })
  const actors = [...props.map((prop) => ({ who: prop, isProp: true })), ...wilds.filter((w) => !w.caged).map((w) => (w.person ? { who: w, ...dressed(w.person) } : { who: w, species: w.species, kind: w.look ?? w.kind })), ...guests.flatMap((guest) => [{ who: guest.pal, species: guest.species, isGuest: true }, { who: guest.person, ...dressed(guest.id) }]), { who: hero, species: active, kind, isHero: true }, { who: trainer, avatar, look }, ...(pet ? [{ who: pet.at, species: pet.species, kind: pet.kind, isGuest: true }] : []), ...allies.flatMap((ally) => [{ who: ally.pal, species: ally.species, kind: lookOf(ally), ally }, { who: ally.person, avatar: ally.trainer, look: ally.look }]), ...(rival ? [{ who: rival, ...dressed(rival.id) }] : [])]
  actors.sort((a, b) => a.who.y - b.who.y)
  const bars = [] // desenhadas depois da noite, para continuarem legíveis
  const countdown = (who) => () => {
    ctx.fillStyle = '#4fc3f7'
    ctx.fillRect(Math.round(who.x) - 14, Math.round(who.y) + 4, Math.round(28 * (who.dead / BODY_SECONDS)), 2)
  }
  for (const { who, species, kind: variant, isHero, isProp, isGuest, ally, avatar: person, look: clothes } of actors) {
    if (person) {
      if (who.dead > 0) { // um líder vencido, à espera de uma esfera
        if (who.dead < 5 && Math.floor(now / 200) % 2) continue
        bars.push(countdown(who))
      }
      const sheet = trainerSheet(images, person, clothes)
      if (sheet) drawActor(ctx, sheet.img, sheet, who, now)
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
    const lying = ally ? ally.out : isHero ? who.fainted > 0 : who.dead > 0
    // Pisca nos últimos 5 segundos antes de sumir.
    if (!isHero && !ally && lying && who.dead < 5 && Math.floor(now / 200) % 2) continue
    const zoom = who.boss ? 1 + (BOSS_ZOOM - 1) * (who.grown ?? 1) : 1
    const sheet = lying ? null : palSheet(species, variant)
    if (lying) drawFainted(ctx, species, who, zoom, variant)
    else if (sheet) drawActor(ctx, sheet.img, sheet, who, now, zoom)
    if (isGuest) continue
    if (ally && !lying) bars.push(() => drawBar(ctx, { ...who, hp: ally.hp }, 100, '#7cc4ff', sheet ? topOf(sheet) : HEAD))
    else if (!lying && !who.boss) bars.push(() => drawBar(ctx, who, isHero ? maxHp : who.maxHp, isHero ? '#5ee06a' : variant === 'lucky' ? '#ffd84a' : variant === 'predator' ? '#c060ff' : '#ff6b5b', sheet ? topOf(sheet) : HEAD))
    else if (!isHero && !ally) {
      bars.push(countdown(who))
    }
  }
  throws.forEach((one) => drawThrow(ctx, images.spheres[one.sphere], one))
  ctx.restore()
  const dark = daylight && !DUNGEON_IDS.includes(scene.hunt) ? darkness(Date.now()) : 0 // lá embaixo não há dia nem noite
  drawNight(ctx, dark)
  drawSky(ctx, scene.sky, now, camera, dark)
  ctx.save()
  ctx.translate(-camera.x, -camera.y)
  bars.forEach((bar) => bar())
  if (!light) blasts.forEach((blast) => drawBlast(ctx, blast))
  if (!light) bursts.forEach((burst) => drawBurst(ctx, images.spheres[burst.sphere], burst, now, burst.person && trainerSheet(images, dressed(burst.person).avatar, dressed(burst.person).look)))
  ctx.font = 'bold 10px monospace'
  ctx.textAlign = 'center'
  const worn = titleOf(title)
  if (worn) drawText(ctx, worn.text, Math.round(trainer.x), Math.round(trainer.y) - nameRoom(look), worn.color)
  if (rival) drawText(ctx, leaderById(rival.id).name, Math.round(rival.x), Math.round(rival.y) - 74 - HAT_ROOM, '#ffc0b0')
  for (const w of wilds) if (w.person && !w.caged) drawText(ctx, leaderById(w.person).name, Math.round(w.x), Math.round(w.y) - 74 - HAT_ROOM, '#ffc0b0')
  for (const { id, person } of guests) drawText(ctx, leaderById(id).name, Math.round(person.x), Math.round(person.y) - 74 - HAT_ROOM, '#ffe08a')
  for (const { nick, person, look: clothes } of allies) drawText(ctx, nick, Math.round(person.x), Math.round(person.y) - nameRoom(clothes), '#c8e6ff')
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

// Quanto a roda gira por nível de zoom, a pausa entre um e outro (ms), e quanto os dedos abrem ou fecham.
const WHEEL_STEP = 40
const WHEEL_WAIT = 160
const PINCH = 1.3

// Desenha a cena de um motor. hunt é a área ou 'base'; os children ficam presos ao mapa, cada um
// em left/top = posição no mapa * var(--scale) px. zoom é sempre inteiro, para todo
// pixel da arte sair do mesmo tamanho. onZoom(1 ou -1): a roda do mouse ou dois dedos pediram para aproximar ou afastar.
// onFloor(n): o menor zoom que ainda cobre a tela. covered: algo tapa o mapa inteiro, então não há por que desenhar.
export default function SceneCanvas({ engine, hunt, zoom, focusX = 0.5, focusY = 0.5, interactive = true, covered = false, onZoom, onFloor, children }) {
  const { t } = useIdleText()
  const { showTitle } = useTitles()
  const canvasRef = useRef(null)
  const viewRef = useRef(null)
  const anchorRef = useRef(null)
  const scaleRef = useRef(1) // pixels da tela por pixel do mapa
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
      const floor = Math.max(1, Math.ceil(clientWidth / world.w), Math.ceil(clientHeight / world.h))
      const scale = Math.max(zoom, floor)
      scaleRef.current = scale
      onFloor?.(floor)
      canvas.width = Math.ceil(clientWidth / scale)
      canvas.height = Math.ceil(clientHeight / scale)
      canvas.style.width = `${canvas.width * scale}px`
      canvas.style.height = `${canvas.height * scale}px`
    })
    observer.observe(view)
    return () => observer.disconnect()
  }, [zoom, world, onFloor])

  const askZoom = useEffectEvent((way) => onZoom(way))
  const zoomable = Boolean(onZoom)
  // Direto no elemento, e não em onWheel: só assim dá para impedir a página de rolar ou de ampliar junto.
  useEffect(() => {
    if (!zoomable) return undefined
    const view = viewRef.current
    let turned = 0
    let last = 0
    let spread = 0 // distância entre os dedos no último passo
    const between = ([a, b]) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
    const onWheel = (e) => {
      const page = document.documentElement
      // Na tela estreita, a roda continua rolando a página. A pinça do touchpad chega com ctrlKey e vale sempre.
      if (!e.ctrlKey && page.scrollHeight > page.clientHeight + 1) return
      e.preventDefault()
      if (e.timeStamp - last < WHEEL_WAIT) return
      const moved = e.deltaY * (e.deltaMode === 1 ? 20 : 1) * (e.ctrlKey ? 5 : 1)
      turned = Math.sign(moved) === Math.sign(turned) ? turned + moved : moved
      if (Math.abs(turned) < WHEEL_STEP) return
      askZoom(turned < 0 ? 1 : -1)
      turned = 0
      last = e.timeStamp
    }
    const onTouch = (e) => {
      if (e.touches.length !== 2) return
      if (e.cancelable) e.preventDefault()
      const now = between(e.touches)
      if (e.type === 'touchstart') spread = now
      else if (now > spread * PINCH || now < spread / PINCH) {
        askZoom(now > spread ? 1 : -1)
        spread = now
      }
    }
    view.addEventListener('wheel', onWheel, { passive: false })
    view.addEventListener('touchstart', onTouch, { passive: false })
    view.addEventListener('touchmove', onTouch, { passive: false })
    return () => {
      view.removeEventListener('wheel', onWheel)
      view.removeEventListener('touchstart', onTouch)
      view.removeEventListener('touchmove', onTouch)
    }
  }, [zoomable])

  useEffect(() => {
    if (!images || covered) return undefined
    const ctx = canvasRef.current.getContext('2d')
    let drawn = 0
    let frame = requestAnimationFrame(function loop(now) {
      frame = requestAnimationFrame(loop)
      if (now - drawn < FRAME_WAIT) return
      drawn = now
      const scene = engine.getScene()
      if (maps[scene.hunt]) draw(ctx, images, maps[scene.hunt], scene, now, { x: focusX, y: focusY }, showTitle)
      if (anchorRef.current) {
        const { canvas } = ctx
        const camera = cameraFor(scene, canvas, { x: focusX, y: focusY })
        const scale = scaleRef.current
        anchorRef.current.style.transform = `translate(${Math.round(-camera.x * scale)}px, ${Math.round(-camera.y * scale)}px)`
        anchorRef.current.style.setProperty('--scale', scale)
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [engine, images, maps, focusX, focusY, showTitle, covered])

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

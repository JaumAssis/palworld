import { useEffect, useRef, useState } from 'react'
import { STEP, createDuel } from './duelRules'
import { FRAME_WAIT } from './drawing'
import { VIEW, createView, drawDuel, loadDuel, noteHits } from './duelDraw'
import { useIdleText } from './strings'

const SPEEDS = [1, 2, 4]
const REST = 1.2 // segundos entre o último golpe e o resultado

// Quanto resta de um lado: o PvP conta os Pals; a Invasão, também o muro.
const lifeOf = (duel, side) => {
  const [now, max] = duel.units.reduce(([a, b], unit) => (unit.side === side ? [a + unit.hp, b + unit.maxHp] : [a, b]), [0, 0])
  return max > 0 ? Math.round((now / max) * 100) : 0
}

// A cena. setup vem do servidor, ou de raidSetup para ver a própria base. Sem speed, ninguém luta.
// mine: o lado de quem está olhando, para a cor das barras de vida. skip vai direto para o fim.
export function DuelCanvas({ kind, setup, mine = 0, speed = 0, skip = false, label, onTick, onEnd }) {
  const canvas = useRef(null)
  const live = useRef({ speed, skip, onTick, onEnd })
  useEffect(() => { live.current = { speed, skip, onTick, onEnd } })
  const key = JSON.stringify(setup)

  useEffect(() => {
    const plan = { ...JSON.parse(key), mine }
    const duel = createDuel(plan)
    const view = createView()
    const ctx = canvas.current.getContext('2d')
    let art = null
    let frame = 0
    let last = performance.now()
    let debt = 0
    let told = 0
    let ended = 0
    const tell = () => live.current.onTick?.({ left: Math.ceil(duel.left), life: [lifeOf(duel, 0), lifeOf(duel, 1)] })
    loadDuel(kind).then((images) => { art = images }, () => {}) // sem a arte, a luta segue e o resultado aparece
    function loop(now) {
      frame = requestAnimationFrame(loop)
      if (now - last < FRAME_WAIT) return
      const passed = Math.min(0.1, (now - last) / 1000) * (live.current.speed || 1) // com a aba escondida, a luta espera
      last = now
      if (live.current.speed > 0) {
        if (live.current.skip && duel.winner === null) {
          while (duel.winner === null) duel.step()
          duel.time += 1
          view.effects = []
        }
        for (debt += passed; debt >= STEP; debt -= STEP) {
          if (duel.winner !== null) break
          duel.step()
          noteHits(view, duel)
        }
        if (duel.winner !== null) {
          ended += passed / live.current.speed
          duel.time += passed // quem caiu termina de cair
          if (ended > REST) {
            live.current.onEnd?.()
            ended = -Infinity
          }
        }
        if (now - told > 200) {
          told = now
          tell()
        }
      }
      if (art) drawDuel(ctx, art, kind, plan, duel, view, now, passed)
    }
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [kind, key, mine])

  const { w, h } = VIEW[kind]
  return <canvas ref={canvas} className="ph-duel-canvas" width={w} height={h} role="img" aria-label={label} />
}

// Uma luta que o servidor já decidiu, mostrada do começo. names: [quem ataca, quem se defende]; na Invasão a base fica à esquerda.
// mine: o lado de quem está olhando. children: o resultado, embaixo da luta; com onOver, quem usa é que o mostra.
export default function Duel({ kind, setup, names, mine = 0, onWatch, onOver, children }) {
  const { t } = useIdleText()
  const [speed, setSpeed] = useState(1)
  const [over, setOver] = useState(false)
  const [now, setNow] = useState({ left: setup.limit, life: [100, 100] })
  const end = () => (onOver ? onOver() : setOver(true))
  // Enquanto a luta passa, os presentes esperam: um deles contaria o final.
  useEffect(() => {
    onWatch(true)
    return () => onWatch(false)
  }, [onWatch])
  return (
    <div className="ph-duel">
      <div className="ph-duel-head">
        {(kind === 'raid' ? [1, 0] : [mine, 1 - mine]).map((side) => [side, names[side]]).map(([side, name]) => (
          <div key={side} className={side === mine ? 'ph-duel-mine' : undefined}>
            <strong>{name}</strong>
            <span className="ph-duel-life" role="img" aria-label={`${name}: ${now.life[side]}% ${t('hp')}`}><b style={{ width: `${now.life[side]}%` }} /></span>
          </div>
        ))}
        <span>{t('timeLeft')} <b>{now.left} s</b></span>
      </div>
      <DuelCanvas kind={kind} setup={setup} mine={mine} speed={speed} skip={over} label={`${names[0]} × ${names[1]}`} onTick={setNow} onEnd={end} />
      {over
        ? <div className="ph-card ph-duel-end" role="status">{children}</div>
        : (
          <div className="ph-room-go">
            {SPEEDS.map((n) => <button key={n} className="ph-btn" aria-pressed={speed === n} title={`${t('tipSpeed')}: ${n}×`} onClick={() => setSpeed(n)}>{n}×</button>)}
            <button className="ph-btn" title={t('tipSkipFight')} onClick={end}>{t('skip')}</button>
          </div>
        )}
    </div>
  )
}

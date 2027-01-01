import { useEffect, useState } from 'react'
import { useIdleText } from './strings'

// Cada passo ilumina o elemento com data-tour igual ao nome; o primeiro fica no meio da tela.
const STEPS = ['welcome', 'character', 'pals', 'area', 'throw', 'menu', 'phone', 'top']
const TOUCH = ['character', 'pals', 'menu', 'phone', 'top'] // no celular, as mesmas coisas ficam em outro lugar
const CARD = { w: 340, h: 250 }
const GAP = 24

// Ao lado do destaque onde houver espaço; senão, em cima ou embaixo.
function placeCard(box) {
  const { innerWidth: vw, innerHeight: vh } = window
  const w = Math.min(CARD.w, vw - 24)
  if (!box) return { left: (vw - w) / 2, top: Math.max(12, (vh - CARD.h) / 2), width: w }
  const within = (v, size, max) => Math.max(12, Math.min(max - size - 12, v))
  let left = within(box.left + box.width / 2 - w / 2, w, vw)
  let top = within(box.top, CARD.h, vh)
  if (box.left + box.width + GAP + w < vw) left = box.left + box.width + GAP
  else if (box.left - GAP - w > 0) left = box.left - GAP - w
  else if (box.top > CARD.h + GAP) top = box.top - CARD.h - GAP
  else top = within(box.top + box.height + GAP, CARD.h, vh)
  return { left, top, width: w }
}

export default function Tour({ name, onDone, mobile = false }) {
  const { t } = useIdleText()
  const [step, setStep] = useState(0)
  const [spot, setSpot] = useState(null) // { id, box, card }
  const id = STEPS[step]
  const isLast = step === STEPS.length - 1

  useEffect(() => {
    const target = document.querySelector(`[data-tour="${id}"]`)
    target?.scrollIntoView({ block: 'center' })
    const measure = () => {
      const r = target?.getBoundingClientRect()
      const box = r ? { left: r.left - 12, top: r.top - 12, width: r.width + 24, height: r.height + 24 } : null
      setSpot({ id, box, card: placeCard(box) })
    }
    const frame = requestAnimationFrame(measure)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, true)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure, true)
    }
  }, [id])

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onDone() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onDone])

  if (spot?.id !== id) return <div className="ph-tour" />
  return (
    <div className="ph-tour">
      <div className={spot.box ? 'ph-tour-spot' : 'ph-tour-dim'} style={spot.box ?? undefined} />
      <section key={id} className="ph-tour-card" style={spot.card} role="dialog" aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-text">
        <small>{step + 1} / {STEPS.length}</small>
        <h2 id="tour-title">{t(`tour_${id}Title`)}{id === 'welcome' && `, ${name}!`}</h2>
        <p id="tour-text">{t(mobile && TOUCH.includes(id) ? `tour_${id}Touch` : `tour_${id}`)}</p>
        <div>
          {!isLast && <button className="ph-tour-skip" title={t('tipSkip')} onClick={onDone}>{t('skip')}</button>}
          {step > 0 && <button className="ph-btn" title={t('back')} onClick={() => setStep(step - 1)}>{t('back')}</button>}
          <button className="ph-btn ph-tour-next" title={t(isLast ? 'startGame' : 'next')} autoFocus onClick={() => (isLast ? onDone() : setStep(step + 1))}>{t(isLast ? 'startGame' : 'next')}</button>
        </div>
      </section>
    </div>
  )
}

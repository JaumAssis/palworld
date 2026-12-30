import { useEffect, useRef } from 'react'
import { HEADS_MIN, OUTCOMES, SPIN_MS, oddsOf } from './sacrificeRules'
import { WHEEL_SIZE, paintWheel, startsOf } from './wheelArt'
import { useIdleText } from './strings'
import Icon from './Icon'
// Arte gerada por scripts/palidle_icons.py; para mudar, edite o script e rode de novo.
import frameUrl from './icons/wheel.png'
import pointerUrl from './icons/pointer.png'

const OUTCOME_ICONS = { fright: 'fright', butcher: 'cleaver', items: 'loot' }
const NARROW = 20 // % em que a fatia só tem espaço para o ícone menor

// turn: quantos graus ela já girou. onStop avisa quando ela para de verdade. A moldura e a seta ficam paradas.
export default function Wheel({ heads, turn, onStop }) {
  const { t } = useIdleText()
  const canvas = useRef(null)
  useEffect(() => {
    const ctx = canvas.current.getContext('2d')
    if (ctx) paintWheel(ctx, heads)
  }, [heads])
  const odds = oddsOf(heads)
  const starts = startsOf(odds)
  const label = heads < HEADS_MIN ? t('sacEmptyWheel') : OUTCOMES.map((id) => `${t(`sac_${id}`)}: ${odds[id]}%`).join('. ')
  return (
    <div className="ph-wheel" role="img" aria-label={label} title={label}>
      <div className="ph-wheel-disc" style={{ transform: `rotate(${turn}deg)`, transitionDuration: `${SPIN_MS}ms` }} onTransitionEnd={onStop}>
        <canvas ref={canvas} width={WHEEL_SIZE} height={WHEEL_SIZE} />
        {heads >= HEADS_MIN && OUTCOMES.map((id, n) => (
          <span key={id} className="ph-wheel-prize" style={{ transform: `rotate(${(starts[n] + odds[id] / 2) * 3.6}deg) translateY(-74px)` }}><Icon name={OUTCOME_ICONS[id]} size={odds[id] < NARROW ? 36 : 56} /></span>
        ))}
      </div>
      <i className="ph-wheel-frame" style={{ backgroundImage: `url(${frameUrl})` }} />
      <i className="ph-wheel-pin" style={{ backgroundImage: `url(${pointerUrl})` }} />
    </div>
  )
}

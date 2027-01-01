import { useState } from 'react'
import { BONUS_KINDS } from './serverBonus'
import { timeLeft } from './duration'
import { useIdleText } from './strings'
import Icon from './Icon'

const LABELS = { xp: 'gearXp', coins: 'gearCoins', loot: 'gearLoot', catch: 'gearCatch', lucky: 'eventLucky', egg: 'eventEgg' }

// O letreiro ao lado do nome do jogo, para todos verem: os bônus do servidor que valem ou começam em até um dia, e os avisos do admin.
// Passa um de cada vez, da direita para a esquerda: o próximo só entra quando o anterior saiu. Com o mouse em cima, para.
export default function EventBanner({ events }) {
  const { t, lang } = useIdleText()
  const [turn, setTurn] = useState({ id: null, n: 0 }) // n muda a cada volta, para a animação recomeçar
  if (events.length === 0) return null
  const lines = events.map(({ id, notice, bonus, places = [], wait, left, ...name }) => ({
    id, notice, soon: wait > 0,
    name: name[lang] || name.pt || t('serverBonus'),
    where: places.map((place) => t(`place_${place}`)).join(', '),
    gains: BONUS_KINDS.filter((kind) => bonus[kind]).map((kind) => `+${bonus[kind]}% ${t(LABELS[kind])}`),
    time: !notice && t(wait > 0 ? 'eventStarts' : 'eventEnds').replace('{time}', timeLeft(wait > 0 ? wait : left)),
  }))
  // Texto maior leva mais tempo, para a velocidade ser a mesma. O tempo que falta fica fora da conta: ele muda, e o letreiro daria um pulo.
  const at = Math.max(0, lines.findIndex(({ id }) => id === turn.id))
  const { id, notice, soon, name, gains, where, time } = lines[at]
  const letters = name.length + gains.join('').length + where.length + 20
  const next = () => setTurn({ id: lines[(at + 1) % lines.length].id, n: turn.n + 1 })
  return (
    <div className="ph-sign" role="region" aria-label={t('sign')} title={lines.map((one) => [one.name, ...one.gains, one.where, one.time].filter(Boolean).join(' · ')).join('\n')}>
      <p key={`${id} ${turn.n}`} className={soon ? 'ph-events ph-event-soon' : 'ph-events'} onAnimationEnd={next} style={{ animationDuration: `${Math.round(9 + letters * 0.13)}s` }}>
        <Icon name={notice ? 'news' : 'event'} size={20} />
        <strong>{name}</strong>
        {gains.map((gain) => <b key={gain}>{gain}</b>)}
        {where && <span>{t('onlyAt')} {where}</span>}
        {time && <span>{time}</span>}
      </p>
    </div>
  )
}

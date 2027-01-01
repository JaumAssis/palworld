import { BONUS_KINDS } from './serverBonus'
import { timeLeft } from './duration'
import { useIdleText } from './strings'
import Icon from './Icon'

const LABELS = { xp: 'gearXp', coins: 'gearCoins', loot: 'gearLoot', catch: 'gearCatch', lucky: 'eventLucky', egg: 'eventEgg' }

// Os bônus do servidor em um letreiro ao lado do nome do jogo, para todos verem: os que valem e os que começam em até um dia.
// O texto passa da direita para a esquerda e para com o mouse em cima.
export default function EventBanner({ events }) {
  const { t, lang } = useIdleText()
  if (events.length === 0) return null
  const lines = events.map(({ id, bonus, wait, left, ...name }) => ({
    id, soon: wait > 0,
    name: name[lang] || name.pt || t('serverBonus'),
    gains: BONUS_KINDS.filter((kind) => bonus[kind]).map((kind) => `+${bonus[kind]}% ${t(LABELS[kind])}`),
    time: t(wait > 0 ? 'eventStarts' : 'eventEnds').replace('{time}', timeLeft(wait > 0 ? wait : left)),
  }))
  // Texto maior leva mais tempo, para a velocidade ser a mesma. O tempo que falta fica fora da conta: ele muda, e o letreiro daria um pulo.
  const letters = lines.reduce((sum, { name, gains }) => sum + name.length + gains.join('').length + 20, 0)
  return (
    <div className="ph-sign" role="region" aria-label={t('serverBonus')} title={lines.map(({ name, gains, time }) => [name, ...gains, time].join(' · ')).join('\n')}>
      <ul className="ph-events" style={{ animationDuration: `${Math.round(9 + letters * 0.13)}s` }}>
        {lines.map(({ id, soon, name, gains, time }) => (
          <li key={id} className={soon ? 'ph-event-soon' : undefined}>
            <Icon name="event" size={20} />
            <strong>{name}</strong>
            {gains.map((gain) => <b key={gain}>{gain}</b>)}
            <span>{time}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

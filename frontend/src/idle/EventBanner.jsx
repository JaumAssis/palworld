import { BONUS_KINDS } from './serverBonus'
import { timeLeft } from './duration'
import { useIdleText } from './strings'
import Icon from './Icon'

const LABELS = { xp: 'gearXp', coins: 'gearCoins', loot: 'gearLoot', catch: 'gearCatch', lucky: 'eventLucky', egg: 'eventEgg' }

// Os bônus do servidor em uma faixa no alto da tela, para todos verem: os que valem e os que começam em até um dia.
export default function EventBanner({ events }) {
  const { t, lang } = useIdleText()
  if (events.length === 0) return null
  return (
    <ul className="ph-events" aria-label={t('serverBonus')}>
      {events.map(({ id, bonus, wait, left, ...name }) => (
        <li key={id} className={wait > 0 ? 'ph-event-soon' : undefined}>
          <Icon name="event" size={20} />
          <strong>{name[lang] || name.pt || t('serverBonus')}</strong>
          {BONUS_KINDS.filter((kind) => bonus[kind]).map((kind) => <b key={kind}>+{bonus[kind]}% {t(LABELS[kind])}</b>)}
          <span>{t(wait > 0 ? 'eventStarts' : 'eventEnds').replace('{time}', timeLeft(wait > 0 ? wait : left))}</span>
        </li>
      ))}
    </ul>
  )
}

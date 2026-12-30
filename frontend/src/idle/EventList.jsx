import { Fragment, useState } from 'react'
import { PAL_NAMES, useIdleText } from './strings'
import UnreadLine from './unread'
import { clock } from './clock'
import { eventValue } from './gearText'

// Lista de eventos, do mais novo para o mais antigo: as novidades ficam acima da linha.
export default function EventList({ log, nick, filter, readId }) {
  const { t } = useIdleText()
  const [openedId] = useState(() => log.at(-1)?.id ?? 0)
  const entries = log.filter(filter).reverse()
  const hasNews = entries.some((m) => m.id > readId && m.id <= openedId && m.key !== 'defeated')
  const firstRead = hasNews ? entries.find((m) => m.id <= readId) : undefined
  return (
    <ul className="ph-scroll ph-log">
      {entries.length === 0 && <li>{t('emptyLog')}</li>}
      {entries.map((m) => (
        <Fragment key={m.id}>
          {m === firstRead && <UnreadLine>{t('newAbove')}</UnreadLine>}
          <li className={`ph-log-${m.key}`}>
            <time>{clock(m.at)}</time> <strong>{PAL_NAMES[m.species] ?? (nick || t(m.species))}</strong> {t(`msg_${m.key}`)} {eventValue(m, t)}
          </li>
        </Fragment>
      ))}
    </ul>
  )
}

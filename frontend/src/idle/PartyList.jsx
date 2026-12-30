import { palName, useIdleText } from './strings'

// Os amigos na luta: o Pal em campo e a vida de cada um.
export default function PartyList({ party }) {
  const { t } = useIdleText()
  return (
    <>
      <ul className="ph-party" aria-label={t('partyLabel')}>
        {party.others.map((ally) => (
          <li key={ally.nick} className={`ph-panel${ally.out || ally.gone ? ' ph-party-out' : ''}`}>
            <strong>{ally.nick}</strong>
            <small>{t(ally.gone ? 'partyLeft' : ally.out ? 'partyDown' : 'level')}{!ally.gone && !ally.out && ` ${ally.level} · ${palName(ally)}`}</small>
            <i className="ph-mini-hp" role="img" aria-label={`${t('hp')}: ${ally.gone ? 0 : ally.hp}%`}><b style={{ width: `${ally.gone ? 0 : ally.hp}%` }} /></i>
          </li>
        ))}
      </ul>
      {party.out && <p className="ph-tag" role="status">{t('partyWatching')}</p>}
    </>
  )
}

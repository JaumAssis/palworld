import { useEffect, useState } from 'react'
import { useAdminText } from './adminText'

// Contas com sinais de robô (backend/idle/suspects.js). api é a de Admin.jsx. Aqui nada pune sozinho: o admin olha e decide.
export default function AdminSuspects({ api, onOpen, onOut, onCount }) {
  const { t, errorText, date } = useAdminText()
  const [data, setData] = useState(null)
  const [take] = useState(() => (next) => {
    setData(next)
    onCount(next.suspects.length)
  })
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let alive = true
    api('/suspects').then(
      (next) => { if (alive) take(next) },
      (err) => {
        if (!alive) return
        if (err.status === 401) onOut()
        else setError(err)
      },
    )
    return () => { alive = false }
  }, [api, onOut, take])

  async function act(id, action) {
    setBusy(true)
    setError(null)
    try {
      take(await api(`/suspects/${id}/${action}`, 'POST', {}))
    } catch (err) {
      if (err.status === 401) onOut()
      else setError(err)
    } finally {
      setBusy(false)
    }
  }

  const when = (ms) => date(new Date(ms).toISOString().slice(0, 19).replace('T', ' '))
  return (
    <section className="pa-list">
      <h2>{t('suspects')} {data && `(${data.suspects.length})`}</h2>
      <p>{t('suspectsNote')}</p>
      {data && !data.ready && <p>{t('humanOff')}</p>}
      {error && <p className="pi-error" role="alert">{errorText(error)}</p>}
      {data?.suspects.length === 0 && <p>{t('noSuspects')}</p>}
      <ul>
        {data?.suspects.map(({ id, username, nick, banned, reasons, waiting, passed }) => (
          <li key={id} className="pa-box">
            <h3>{username} · {nick || '-'}</h3>
            {banned === 1 && <em className="pa-tag">{t('bannedState')}</em>}
            <ul>{Object.entries(reasons).map(([sign, n]) => <li key={sign}>{t(`sign_${sign}`).replace('{n}', n)}</li>)}</ul>
            <small>{waiting ? t('checkWaiting') : passed ? `${t('checkPassed')} ${when(passed)}` : t('checkNever')}</small>
            <div className="pa-row">
              <button className="pi-btn" title={`${t('open')} ${username}`} disabled={busy} onClick={() => onOpen(id)}>{t('seePlayer')}</button>
              <button className="pi-btn" title={t('tipAsk')} disabled={busy || waiting || !data.ready} onClick={() => act(id, 'ask')}>{t('askCheck')}</button>
              <button className="pi-btn" title={t('tipClear')} disabled={busy} onClick={() => act(id, 'clear')}>{t('clearSuspect')}</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

import { useEffect, useState } from 'react'
import { useAdminText } from './adminText'

function Ticket({ ticket, busy, onAnswer, onOpen }) {
  const { t, date } = useAdminText()
  const [reply, setReply] = useState('')
  const { id, playerId, username, subject, message, at } = ticket
  return (
    <li className="pa-box">
      <h3>{t(`subject_${subject}`)}</h3>
      <small>{username ?? t('goneAccount')} · {date(at)}</small>
      <p className="pa-message">{message}</p>
      <form className="pa-row" onSubmit={(e) => { e.preventDefault(); onAnswer(id, reply) }}>
        <label>{t('reply')}<textarea value={reply} maxLength={1000} rows={3} required onChange={(e) => setReply(e.target.value)} /></label>
        <button className="pi-btn pi-btn-main" title={t('tipAnswer')} disabled={busy || !reply.trim()}>{t('answer')}</button>
        {username && <button type="button" className="pi-btn" title={`${t('open')} ${username}`} disabled={busy} onClick={() => onOpen(playerId)}>{t('seePlayer')}</button>}
      </form>
    </li>
  )
}

// Pedidos de suporte esperando resposta. api é a de Admin.jsx.
export default function AdminTickets({ api, onOpen, onOut, onCount }) {
  const { t, errorText } = useAdminText()
  const [data, setData] = useState(null)
  const [take] = useState(() => (next) => {
    setData(next)
    onCount(next.total)
  })
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let alive = true
    api('/tickets').then(
      (next) => { if (alive) take(next) },
      (err) => {
        if (!alive) return
        if (err.status === 401) onOut()
        else setError(err)
      },
    )
    return () => { alive = false }
  }, [api, onOut, take])

  async function answer(id, reply) {
    setBusy(true)
    setError(null)
    try {
      take(await api(`/tickets/${id}/answer`, 'POST', { reply }))
    } catch (err) {
      if (err.status === 401) onOut()
      else setError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="pa-list">
      <h2>{t('support')} {data && `(${data.total})`}</h2>
      {error && <p className="pi-error" role="alert">{errorText(error)}</p>}
      {data?.tickets.length === 0 && <p>{t('noTickets')}</p>}
      <ul>{data?.tickets.map((ticket) => <Ticket key={ticket.id} ticket={ticket} busy={busy} onAnswer={answer} onOpen={onOpen} />)}</ul>
    </section>
  )
}

import { useEffect, useState } from 'react'
import { SUBJECTS, TEXT_MAX, TEXT_MIN, deleteTicket, loadTickets, openTicket, supportError } from './tickets'
import { useIdleText } from './strings'

// As datas do servidor vêm sem fuso, em UTC.
const day = (at, locale) => new Date(`${at.replace(' ', 'T')}Z`).toLocaleDateString(locale)

function Ticket({ ticket, busy, onDelete }) {
  const { t } = useIdleText()
  const [asking, setAsking] = useState(false)
  const { subject, message, reply, at } = ticket
  return (
    <li className="ph-card ph-ticket">
      <strong>{t(`subject_${subject}`)}<small>{day(at, t('locale'))} · {t(reply ? 'ticketAnswered' : 'ticketWaiting')}</small></strong>
      <p>{message}</p>
      {reply && <p className="ph-reply"><b>{t('ticketReply')}</b> {reply}</p>}
      {asking ? (
        <div className="ph-choices">
          <span>{t('ticketDeleteAsk')}</span>
          <button className="ph-btn" title={t('ticketDelete')} disabled={busy} onClick={onDelete}>{t('yes')}</button>
          <button className="ph-btn" title={t('ticketKeep')} onClick={() => setAsking(false)}>{t('no')}</button>
        </div>
      ) : <button className="ph-btn" title={t('ticketDelete')} onClick={() => setAsking(true)}>{t('ticketDelete')}</button>}
    </li>
  )
}

export default function Support({ onAnswers }) {
  const { t } = useIdleText()
  const [tickets, setTickets] = useState(null)
  const [subject, setSubject] = useState(null)
  const [text, setText] = useState('')
  const [error, setError] = useState(null)
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let gone = false
    loadTickets().then(
      (list) => {
        if (gone) return
        setTickets(list)
        onAnswers?.() // as respostas estão na tela: o aviso some
      },
      (err) => { if (!gone) setError(supportError(err)) },
    )
    return () => { gone = true }
  }, [onAnswers])

  async function run(request) {
    setBusy(true)
    setError(null)
    setSent(false)
    try {
      setTickets(await request())
      return true
    } catch (err) {
      setError(supportError(err))
      return false
    } finally {
      setBusy(false)
    }
  }
  async function submit(e) {
    e.preventDefault()
    if (!await run(() => openTicket(subject, text))) return
    setText('')
    setSubject(null)
    setSent(true)
  }

  const ready = subject && text.trim().length >= TEXT_MIN && !busy
  return (
    <>
      <form className="ph-card ph-support" onSubmit={submit}>
        <strong id="ticket-subject">{t('ticketSubject')}</strong>
        <div className="ph-goals" role="group" aria-labelledby="ticket-subject">
          {SUBJECTS.map((id) => <button key={id} type="button" className="ph-btn" aria-pressed={id === subject} title={t(`subject_${id}`)} onClick={() => setSubject(id)}>{t(`subject_${id}`)}</button>)}
        </div>
        <label htmlFor="ticket-text"><strong>{t('ticketText')}</strong></label>
        <textarea id="ticket-text" value={text} maxLength={TEXT_MAX} rows={5} placeholder={t('ticketHint')} aria-describedby="ticket-note" onChange={(e) => setText(e.target.value)} />
        <small>{text.length}/{TEXT_MAX}</small>
        <p id="ticket-note" className="ph-note">{t('ticketNote')}</p>
        <button className="ph-btn" disabled={!ready} title={t(ready ? 'ticketSend' : 'ticketMissing')}>{t('ticketSend')}</button>
      </form>
      {error && <p className="ph-chat-error" role="alert">{t(error)}</p>}
      {sent && <p className="ph-friend-ok" role="status">{t('ticketSent')}</p>}
      {tickets?.length > 0 && (
        <>
          <h3 className="ph-group">{t('yourTickets')}</h3>
          <ul className="ph-tickets">{tickets.map((ticket) => <Ticket key={ticket.id} ticket={ticket} busy={busy} onDelete={() => run(() => deleteTicket(ticket.id))} />)}</ul>
        </>
      )}
    </>
  )
}

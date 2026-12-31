import { useState } from 'react'
import { apiJson } from '../api'
import HumanCheck from '../auth/HumanCheck'
import { useHuman } from '../auth/useHuman'
import { useIdleText } from './strings'

// O servidor pediu para confirmar que há uma pessoa jogando. A caçada segue atrás; PvP, Arena, Invasão e mercado esperam a resposta.
export default function HumanAsk({ onDone }) {
  const { t } = useIdleText()
  const { token, again, box } = useHuman()
  const [open, setOpen] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  async function send() {
    setBusy(true)
    setError(null)
    try {
      await apiJson('/api/idle/human', { method: 'POST', body: JSON.stringify({ human: token }) })
      onDone()
    } catch (err) {
      setError(err.code === 'human_failed' ? 'humanAgain' : 'offline')
      setBusy(false)
      again()
    }
  }

  if (!open) return <button className="pi-human pi-btn" title={t('humanTitle')} onClick={() => setOpen(true)}>{t('humanTitle')}</button>
  return (
    <section className="pi-human" role="dialog" aria-label={t('humanTitle')}>
      <strong>{t('humanTitle')}</strong>
      <p>{t('humanText')}</p>
      <HumanCheck {...box} />
      {error && <p className="pi-error" role="alert">{t(error)}</p>}
      <div>
        <button className="pi-btn pi-btn-main" title={t('humanSend')} disabled={busy || !token} onClick={send}>{t('humanSend')}</button>
        <button className="pi-btn" title={t('humanLater')} onClick={() => setOpen(false)}>{t('humanLater')}</button>
      </div>
    </section>
  )
}

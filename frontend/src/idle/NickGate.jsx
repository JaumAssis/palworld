import { useState } from 'react'
import { reserveNick } from './social'
import { useIdleText } from './strings'
import NickField from './NickField'
import PixelText from './PixelText'

// Para quem já jogava e ficou sem nickname: outra conta mais antiga usava o mesmo, ou nunca escolheu um.
export default function NickGate({ onDone }) {
  const { t } = useIdleText()
  const [nick, setNick] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    const result = await reserveNick(nick)
    setBusy(false)
    if (result.nick) onDone(result.nick)
    else setError(result.error)
  }

  return (
    <main className="pl-page pi-start">
      <section className="pl-panel pi-starter">
        <h2><PixelText>{t('nickGateTitle')}</PixelText></h2>
        <form className="pi-nick-gate" onSubmit={handleSubmit}>
          <p>{t('nickGateText')}</p>
          <NickField value={nick} error={error} onChange={(next) => { setNick(next); setError(null) }} />
          <button className="pl-cta pl-cta-small" disabled={busy} title={t('tipNickGate')}>{t(busy ? 'checking' : 'next')}</button>
        </form>
      </section>
    </main>
  )
}

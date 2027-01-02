import { useState } from 'react'
import { apiJson } from '../api'
import { DISCORD } from './links'
import { useServer } from './useServer'
import { useIdleText } from './strings'
import Icon from './Icon'

const PRIZE = 5 // Orbes: PRIZE, em backend/idle/discordPrize.js
// O que o servidor põe em ?discord= na volta do Discord.
const RETURNS = { ganhou: 'discWon', ja: 'discAlready', repetido: 'discRepeated', fora: 'discOut', outra: 'discOther', cancelado: 'accCanceled', erro: 'discFailed' }
const GOOD = ['ganhou', 'ja']
const ERRORS = { invalid_credentials: 'accWrong', confirm_login: 'accRelogin', too_many_attempts: 'socialTooMany', not_authenticated: 'sessionEnded' }
const loadClub = () => apiJson('/api/auth/social/club')

// Vincular e conferir. Quem já vinculou não precisa da senha de novo.
function Check({ club }) {
  const { t } = useIdleText()
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [stale, setStale] = useState(false) // a sessão ficou velha com a janela aberta
  const ask = !club.linked && (!club.fresh || stale)

  async function go(e) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const { url } = await apiJson('/api/auth/social/club', { method: 'POST', body: JSON.stringify(password ? { password } : {}) })
      window.location.assign(url) // o progresso é salvo ao sair da página
    } catch (err) {
      setError(ERRORS[err.code] ?? 'offline')
      if (err.code === 'confirm_login') setStale(true)
      setPassword('')
      setBusy(false)
    }
  }

  return (
    <form className="ph-prove" onSubmit={go}>
      {ask && (
        <>
          <label>{t('accPassword')}
            <input type="password" value={password} maxLength={200} autoComplete="current-password" required onChange={(e) => setPassword(e.target.value)} />
          </label>
          <small>{t('accNoPassword')}</small>
        </>
      )}
      {error && <p className="ph-chat-error" role="alert">{t(error)}</p>}
      <button className="ph-btn ph-vote-go" disabled={busy} title={t('tipDiscCheck')}>{t(club.linked ? 'discCheck' : 'discLink')}</button>
    </form>
  )
}

// O servidor do Discord: o que há lá e o prêmio de quem entra com a conta vinculada. returned: o resultado, ao voltar do Discord.
export default function Discord({ returned }) {
  const { t } = useIdleText()
  const { data: club, error } = useServer(loadClub)
  const news = Object.hasOwn(RETURNS, returned ?? '') ? returned : null
  const open = club?.ready && !club.claimed
  return (
    <div className="ph-votes">
      {news && <p className={`ph-card ${GOOD.includes(news) ? 'ph-friend-ok' : 'ph-chat-error'}`} role={GOOD.includes(news) ? 'status' : 'alert'}>{t(RETURNS[news])}</p>}
      <p>{t('discLead')}</p>
      <div className="ph-card ph-vote-prize"><Icon name="orb" size={45} /><strong>{PRIZE}</strong><p>{t('discRule')}</p></div>
      {error && <p className="ph-chat-error" role="alert">{t(error)}</p>}
      {club?.claimed && <p className="ph-card ph-vote-next"><b className="ph-friend-ok">{t('discDone')}</b></p>}
      <section className="ph-card ph-disc-step">
        <h3>{open && '1. '}{t('discStep1')}</h3>
        <p>{t('discStep1Text')}</p>
        <a className="ph-btn ph-disc-go" href={DISCORD} target="_blank" rel="noopener noreferrer" title={t('tipDiscord')}><Icon name="discord" size={36} /> {t('discJoin')}</a>
      </section>
      {open && (
        <section className="ph-card ph-disc-step">
          <h3>2. {t(club.linked ? 'discStep2On' : 'discStep2')}</h3>
          <p>{t(club.linked ? 'discStep2OnText' : 'discStep2Text')}</p>
          <Check club={club} />
        </section>
      )}
      {club && !club.ready && <p className="ph-card">{t('discSoon')}</p>}
      <h3 className="ph-group">{t('discInside')}</h3>
      <ul>{['discIn1', 'discIn2', 'discIn3', 'discIn4'].map((key) => <li key={key}>{t(key)}</li>)}</ul>
      <p className="ph-note">{t('discPrivacy')}</p>
    </div>
  )
}

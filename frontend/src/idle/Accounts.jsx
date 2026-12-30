import { useEffect, useState } from 'react'
import { apiJson } from '../api'
import { useIdleText } from './strings'

const NAMES = { google: 'Google', discord: 'Discord' }
// O que o servidor põe em ?contas= na volta do Google ou do Discord.
const RETURNS = { ok: 'accLinked', erro: 'accFailed', cancelado: 'accCanceled', tem: 'accHasOne' }
const ERRORS = { invalid_credentials: 'accWrong', confirm_login: 'accRelogin', last_login: 'accLast', social_linked: 'accHasOne', social_expired: 'socialExpired', too_many_attempts: 'socialTooMany', not_authenticated: 'sessionEnded' }
const post = (path, body) => apiJson(`/api/auth/social/${path}`, { method: 'POST', body: JSON.stringify(body) })

// Vincular o Google ou o Discord à conta em que a pessoa já está. returned: o resultado, quando ela acabou de voltar de lá.
export default function Accounts({ returned }) {
  const { t } = useIdleText()
  const [mine, setMine] = useState(null) // { username, fresh, move, providers }
  const [asking, setAsking] = useState(null) // { id, linked }: o vínculo que espera a confirmação
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [news, setNews] = useState(() => (Object.hasOwn(RETURNS, returned ?? '') ? { key: RETURNS[returned], good: returned === 'ok' } : null))

  useEffect(() => {
    let gone = false
    apiJson('/api/auth/social/mine').then(
      (data) => { if (!gone) setMine(data) },
      (err) => { if (!gone) setNews({ key: ERRORS[err.code] ?? 'offline' }) },
    )
    return () => { gone = true }
  }, [])

  function ask(next) {
    setAsking(next)
    setPassword('')
    setNews(null)
  }

  async function run(action, done) {
    setBusy(true)
    setNews(null)
    try {
      const data = await action()
      if (data.url) {
        window.location.assign(data.url) // o progresso é salvo ao sair da página
        return
      }
      setMine(data)
      setAsking(null)
      if (done) setNews({ key: done, good: true })
    } catch (err) {
      setNews({ key: ERRORS[err.code] ?? 'offline' })
      if (err.code === 'confirm_login') setMine({ ...mine, fresh: false })
      if (err.code === 'social_expired') setMine({ ...mine, move: null })
    }
    setPassword('')
    setBusy(false)
  }

  function confirm(e) {
    e.preventDefault()
    const { id, linked } = asking
    run(() => post(`${id}/${linked ? 'disconnect' : 'connect'}`, password ? { password } : {}), linked && 'accUnlinked')
  }

  const note = news && <p className={news.good ? 'ph-friend-ok' : 'ph-chat-error'} role={news.good ? 'status' : 'alert'}>{t(news.key)}</p>
  if (!mine) return note || <p>{t('loading')}</p>
  const { move } = mine
  return (
    <div className="ph-accounts">
      <p>{t('accYou')} <strong>{mine.username}</strong></p>
      <p>{t('accText')}</p>
      {note}
      {move && (
        <div className="ph-card" role="alert">
          <p>{t('accMove').replaceAll('{name}', NAMES[move.provider]).replaceAll('{user}', move.username)}</p>
          <div className="ph-ask">
            <button className="ph-btn" disabled={busy} title={t('accMoveYes')} onClick={() => run(() => post('move', { accept: true }), 'accLinked')}>{t('accMoveYes')}</button>
            <button className="ph-btn" disabled={busy} title={t('accMoveNo')} onClick={() => run(() => post('move', { accept: false }))}>{t('accMoveNo')}</button>
          </div>
        </div>
      )}
      {mine.providers.map(({ id, ready, linked }) => {
        const verb = t(linked ? 'accUnlink' : 'accLink')
        const label = `${verb}: ${NAMES[id]}`
        return (
          <div key={id} className="ph-card ph-option">
            <strong>{NAMES[id]}</strong>
            <span className={linked ? 'ph-friend-ok' : undefined}>{t(linked ? 'accOn' : 'accOff')}</span>
            <div className="ph-choices">
              {ready
                ? <button className="ph-btn" disabled={busy || Boolean(move)} title={label} aria-label={label} aria-expanded={asking?.id === id} onClick={() => ask(asking?.id === id ? null : { id, linked })}>{verb}</button>
                : <small>{t('soon')}</small>}
            </div>
            {asking?.id === id && !move && (
              <form className="ph-prove" onSubmit={confirm}>
                <p>{t(linked ? 'accUnlinkText' : 'accLinkText').replaceAll('{name}', NAMES[id])}</p>
                {!mine.fresh && (
                  <>
                    <label>{t('accPassword')}
                      <input type="password" value={password} maxLength={200} autoComplete="current-password" required onChange={(e) => setPassword(e.target.value)} />
                    </label>
                    <small>{t('accNoPassword')}</small>
                  </>
                )}
                <div className="ph-ask">
                  <button className="ph-btn" disabled={busy} title={label}>{t(linked ? 'accUnlinkNow' : 'accGo').replace('{name}', NAMES[id])}</button>
                  <button type="button" className="ph-btn" disabled={busy} title={t('sacCancel')} onClick={() => ask(null)}>{t('sacCancel')}</button>
                </div>
              </form>
            )}
          </div>
        )
      })}
      <small>{t('accPrivacy')}</small>
    </div>
  )
}

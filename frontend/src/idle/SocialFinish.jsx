import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import HumanCheck from '../auth/HumanCheck'
import { useHuman } from '../auth/useHuman'
import { useLanguage } from '../i18n/LanguageContext'
import { useIdleText } from './strings'

// Primeira entrada com o Google ou o Discord (name): escolher o nome da conta nova, ou ligar a uma que já existe.
export default function SocialFinish({ name, onDone, onExpired }) {
  const { t } = useIdleText()
  const { t: site } = useLanguage()
  const { finishSocial } = useAuth()
  const human = useHuman()
  const [linking, setLinking] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function send(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await finishSocial(linking ? 'link' : 'new', { username, human: human.token, ...(linking && { password }) })
      onDone()
    } catch (err) {
      if (err.code === 'social_expired') return onExpired()
      setError(err.code === 'social_linked' ? t('socialLinked').replace('{name}', name) : err.code ? site(`authError_${err.code}`) : t('offline'))
      setBusy(false)
      human.again()
    }
  }

  return (
    <section className="pi-login">
      <h2 className="pi-login-title">{t(linking ? 'socialLinkTitle' : 'socialNewTitle')}</h2>
      <p>{t(linking ? 'socialLinkText' : 'socialNewText').replace('{name}', name)}</p>
      <form onSubmit={send}>
        <label>{site('authUsernamePlaceholder')}
          <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" maxLength={24} required />
        </label>
        {linking && (
          <label>{site('authPasswordPlaceholder')}
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
          </label>
        )}
        {!linking && <p className="pi-small">{t('fairShort')}</p>}
        <HumanCheck {...human.box} />
        {error && <p className="pi-error" role="alert">{error}</p>}
        <button className="pi-btn pi-btn-main" title={t(linking ? 'socialLink' : 'socialCreate')} disabled={busy || !human.ready}>{t(linking ? 'socialLink' : 'socialCreate')}</button>
        <button type="button" className="pi-btn" title={t(linking ? 'socialIsNew' : 'socialHave')} disabled={busy} onClick={() => { setLinking(!linking); setError('') }}>{t(linking ? 'socialIsNew' : 'socialHave')}</button>
      </form>
    </section>
  )
}

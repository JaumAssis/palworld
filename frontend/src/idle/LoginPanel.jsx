import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { API_URL, apiJson } from '../api'
import { useAuth } from '../auth/AuthContext'
import HumanCheck from '../auth/HumanCheck'
import { useHuman } from '../auth/useHuman'
import { useLanguage } from '../i18n/LanguageContext'
import { refreshSocket } from './session'
import { useIdleText } from './strings'
import SocialFinish from './SocialFinish'

const SOCIAL = { google: 'Google', discord: 'Discord' }
// O que o servidor põe em ?entrar= quando a volta do Google ou do Discord não deu certo.
const PROBLEMS = { erro: 'socialFailed', cancelado: 'socialCanceled', muitas: 'socialTooMany' }

// Mesma conta do resto do site (cookie de sessão do backend). A senha só passa pelo formulário:
// nada é guardado no navegador.
export default function LoginPanel({ onDone }) {
  const { t } = useIdleText()
  const { t: site } = useLanguage() // textos de conta já existentes no site
  const { user, loading, login, register, logout } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const human = useHuman()
  const [params] = useSearchParams()
  const back = params.get('entrar')
  const [social, setSocial] = useState(null) // { providers, waiting }

  useEffect(() => {
    let gone = false
    apiJson('/api/auth/social').catch(() => ({ providers: [], waiting: null })).then((data) => { if (!gone) setSocial(data) })
    return () => { gone = true }
  }, [])

  const message = (err) => (err.code ? site(`authError_${err.code}`) : t('offline'))

  async function send(action) {
    setBusy(true)
    setError('')
    try {
      await action(username, password, human.token)
      refreshSocket()
      navigate('/idle/app')
      onDone()
    } catch (err) {
      setError(message(err))
      setConfirming(false)
      setBusy(false)
      human.again()
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (mode === 'login') send(login)
    else if (password !== confirm) setError(site('authError_password_mismatch'))
    else {
      setError('')
      setConfirming(true)
    }
  }

  function changeMode(next) {
    setMode(next)
    setError('')
    setConfirm('')
    setConfirming(false)
  }

  if (loading || (back === 'novo' && !social)) return <section className="pi-login" aria-busy="true"><h2 className="pi-login-title">{t('login')}</h2></section>

  if (user) {
    return (
      <section className="pi-login">
        <h2 className="pi-login-title">{t('login')}</h2>
        <p>{site('authLoggedInAs', { username: user.username })}</p>
        <Link className="pi-btn pi-btn-main" to="/idle/app" onClick={onDone}>{t('play')}</Link>
        <button className="pi-btn" title={t('tipLogout')} onClick={() => logout().then(refreshSocket).catch((err) => setError(message(err)))}>{site('authLogout')}</button>
        {error && <p className="pi-error" role="alert">{error}</p>}
      </section>
    )
  }

  if (social?.waiting && back === 'novo') {
    return <SocialFinish name={SOCIAL[social.waiting]} onDone={() => { refreshSocket(); navigate('/idle/app'); onDone() }} onExpired={() => setSocial({ ...social, waiting: null })} />
  }

  const isLogin = mode === 'login'
  const problem = back === 'novo' ? 'socialExpired' : PROBLEMS[back]
  return (
    <section className="pi-login">
      <h2 className="pi-login-title">{t(isLogin ? 'login' : 'register')}</h2>
      {confirming ? (
        <>
          <p>{site('authRegisterConfirmMsg')}</p>
          <button className="pi-btn pi-btn-main" title={site('authRegisterConfirmYes')} disabled={busy || !human.ready} onClick={() => send(register)}>{site('authRegisterConfirmYes')}</button>
          <button className="pi-btn" title={site('authRegisterConfirmNo')} disabled={busy} onClick={() => setConfirming(false)}>{site('authRegisterConfirmNo')}</button>
        </>
      ) : (
        <form onSubmit={handleSubmit}>
          <label>{site('authUsernamePlaceholder')}
            <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" maxLength={24} required />
          </label>
          <label>{site('authPasswordPlaceholder')}
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={isLogin ? 'current-password' : 'new-password'} required />
          </label>
          {!isLogin && (
            <label>{site('authConfirmPasswordPlaceholder')}
              <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" required />
            </label>
          )}
          {(error || problem) && <p className="pi-error" role="alert">{error || t(problem)}</p>}
          <button className="pi-btn pi-btn-main" title={t(isLogin ? 'tipLogin' : 'tipRegister')} disabled={busy || !human.ready}>{site(isLogin ? 'authLoginBtn' : 'authRegisterBtn')}</button>
          <button type="button" className="pi-btn" title={t(isLogin ? 'tipToRegister' : 'tipToLogin')} onClick={() => changeMode(isLogin ? 'register' : 'login')}>
            {t(isLogin ? 'register' : 'login')}
          </button>
          {!isLogin && <p className="pi-small">{t('noEmail')} {t('fairShort')}</p>}
        </form>
      )}
      <HumanCheck {...human.box} />
      {!confirming && (
        <>
          <div className="pi-social">
            {Object.entries(SOCIAL).map(([id, name]) => (social?.providers.includes(id)
              ? <a key={id} className="pi-btn" href={`${API_URL}/api/auth/social/${id}/start`} title={t('socialEnter').replace('{name}', name)}>{name}</a>
              : <button key={id} type="button" className="pi-btn" title={`${name}: ${t('soon')}`} disabled>{name} <small>{t('soon')}</small></button>))}
          </div>
          {social?.providers.length > 0 && <p className="pi-small">{t('socialNote')}</p>}
          <p className="pi-small">{t('acceptTerms')} <Link to="/idle/termos" target="_blank">{t('termsLink')}</Link> · <Link to="/idle/privacidade" target="_blank">{t('privacyLink')}</Link></p>
        </>
      )}
    </section>
  )
}

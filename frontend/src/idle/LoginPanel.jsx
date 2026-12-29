import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { useLanguage } from '../i18n/LanguageContext'
import { refreshSocket } from './session'
import { useIdleText } from './strings'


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

  const message = (err) => (err.code ? site(`authError_${err.code}`) : t('offline'))

  async function send(action) {
    setBusy(true)
    setError('')
    try {
      await action(username, password)
      refreshSocket()
      navigate('/idle/app')
      onDone()
    } catch (err) {
      setError(message(err))
      setConfirming(false)
      setBusy(false)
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

  if (loading) return <section className="pi-login" aria-busy="true"><h2 className="pi-login-title">{t('login')}</h2></section>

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

  const isLogin = mode === 'login'
  return (
    <section className="pi-login">
      <h2 className="pi-login-title">{t(isLogin ? 'login' : 'register')}</h2>
      {confirming ? (
        <>
          <p>{site('authRegisterConfirmMsg')}</p>
          <button className="pi-btn pi-btn-main" title={site('authRegisterConfirmYes')} disabled={busy} onClick={() => send(register)}>{site('authRegisterConfirmYes')}</button>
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
          {error && <p className="pi-error" role="alert">{error}</p>}
          <button className="pi-btn pi-btn-main" title={t(isLogin ? 'tipLogin' : 'tipRegister')} disabled={busy}>{site(isLogin ? 'authLoginBtn' : 'authRegisterBtn')}</button>
          <button type="button" className="pi-btn" title={t(isLogin ? 'tipToRegister' : 'tipToLogin')} onClick={() => changeMode(isLogin ? 'register' : 'login')}>
            {t(isLogin ? 'register' : 'login')}
          </button>
          {!isLogin && <p className="pi-small">{t('noEmail')}</p>}
        </form>
      )}
      {isLogin && (
        <div className="pi-social">
          <button className="pi-btn" title={`Google: ${t('soon')}`} disabled>Google <small>{t('soon')}</small></button>
          <button className="pi-btn" title={`Discord: ${t('soon')}`} disabled>Discord <small>{t('soon')}</small></button>
        </div>
      )}
    </section>
  )
}

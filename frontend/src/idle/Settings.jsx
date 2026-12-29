import { useAuth } from '../auth/AuthContext'
import { useLanguage } from '../i18n/LanguageContext'
import { useLeave } from './session'
import { useIdleText } from './strings'

const LANGS = [['pt', 'Português'], ['en', 'English']]

function Account() {
  const { t } = useIdleText()
  const { t: site } = useLanguage()
  const { user } = useAuth()
  const { leave, failed } = useLeave()

  return (
    <>
      <p>{site('authLoggedInAs', { username: user.username })}</p>
      <button className="ph-btn" onClick={leave}>{site('authLogout')}</button>
      {failed && <p className="ph-chat-error" role="alert">{t('offline')}</p>}
    </>
  )
}

export default function Settings({ alerts, onAlert }) {
  const { t } = useIdleText()
  const { lang, toggleLang } = useLanguage()
  return (
    <div className="ph-settings ph-scroll">
      <h3>{t('language')}</h3>
      <div className="ph-langs">
        {LANGS.map(([id, name]) => (
          <button key={id} className="ph-btn" aria-pressed={id === lang} onClick={() => { if (id !== lang) toggleLang() }}>{name}</button>
        ))}
      </div>
      <h3>{t('alerts')}</h3>
      <div className="ph-autos">
        {Object.keys(alerts).map((id) => (
          <button key={id} role="switch" aria-checked={alerts[id]} onClick={() => onAlert(id)}>
            <span>{t(id)}<small>{t(`${id}Alert`)}</small></span>
            <i aria-hidden="true" />
          </button>
        ))}
      </div>
      <h3>{t('account')}</h3>
      <Account />
    </div>
  )
}

import { useState, useSyncExternalStore } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import { newVersion } from './newVersion'
import './update.css'

// Aviso de versão nova, em qualquer página. Nunca recarrega sozinho: a pessoa pode estar em partida.
export default function UpdateNotice() {
  const { t } = useLanguage()
  const available = useSyncExternalStore(newVersion.subscribe, newVersion.get)
  const [hidden, setHidden] = useState(false)
  if (!available || hidden) return null
  return (
    <div className="update-notice" role="status">
      <p><strong>{t('updateTitle')}</strong> {t('updateText')}</p>
      <div>
        <button type="button" title={t('updateNow')} onClick={() => window.location.reload()}>{t('updateNow')}</button>
        <button type="button" className="update-later" title={t('updateLater')} onClick={() => setHidden(true)}>{t('updateLater')}</button>
      </div>
    </div>
  )
}

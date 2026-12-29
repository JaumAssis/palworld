import { useIdleText } from './strings'

export default function LangButton() {
  const { t, toggleLang } = useIdleText()
  return <button className="pi-btn pi-btn-small" onClick={toggleLang} title={t('switchLang')} aria-label={t('switchLang')}>{t('otherLang')}</button>
}

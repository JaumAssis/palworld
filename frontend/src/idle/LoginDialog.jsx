import { useEffect, useRef } from 'react'
import { useIdleText } from './strings'
import LoginPanel from './LoginPanel'

// Quadro de login por cima da página. Fecha no X, no Esc ou clicando fora.
export default function LoginDialog({ onClose }) {
  const { t } = useIdleText()
  const ref = useRef(null)

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal()
  }, [])

  return (
    <dialog ref={ref} className="pl-dialog" aria-label={t('login')} onClose={onClose} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <LoginPanel onDone={onClose} />
      <button type="button" className="pl-dialog-close" title={t('close')} aria-label={t('close')} onClick={onClose}>×</button>
    </dialog>
  )
}

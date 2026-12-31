import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext'

const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
let loading = null

// O programa do teste só é baixado quando há um na tela.
function loadTurnstile() {
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT
    script.async = true
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('turnstile')))
    script.onerror = () => {
      script.remove()
      loading = null // para poder tentar de novo
      reject(new Error('turnstile'))
    }
    document.head.append(script)
  })
  return loading
}

// O quadro do teste. As propriedades são o box de useHuman.js. Sem chave no servidor, não mostra nada.
export default function HumanCheck({ siteKey, turn, onToken }) {
  const { t, lang } = useLanguage()
  const ref = useRef(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!siteKey) return undefined
    let gone = false
    let id = null
    let api = null
    loadTurnstile().then((turnstile) => {
      if (gone) return
      api = turnstile
      setFailed(false)
      id = api.render(ref.current, {
        sitekey: siteKey, theme: 'dark', size: ref.current.clientWidth < 300 ? 'compact' : 'flexible', // o quadro largo pede 300 px
        language: lang === 'pt' ? 'pt-BR' : 'en',
        callback: onToken, 'expired-callback': () => onToken(''), 'error-callback': () => { onToken(''); setFailed(true); return true },
      })
    }).catch(() => { if (!gone) setFailed(true) })
    return () => {
      gone = true
      if (id !== null) api.remove(id)
    }
  }, [siteKey, turn, onToken, lang])

  if (!siteKey) return null
  return (
    <div className="human-check">
      <div ref={ref} />
      <small>{t(failed ? 'humanBlocked' : 'humanNote')}</small>
    </div>
  )
}

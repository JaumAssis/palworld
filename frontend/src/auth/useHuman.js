import { useEffect, useState } from 'react'
import { apiJson } from '../api'

// O teste de humano (Cloudflare Turnstile) de um formulário. Quem confere a resposta é o servidor (backend/auth/human.js).
// Devolve { ready, token, again, box }: box vai para <HumanCheck>, token vai junto com o pedido, e again pede outro (cada um vale uma vez).
export function useHuman() {
  const [siteKey, setSiteKey] = useState(undefined) // undefined: ainda perguntando; null: o servidor não usa o teste
  const [token, setToken] = useState('')
  const [turn, setTurn] = useState(0)

  useEffect(() => {
    let gone = false
    apiJson('/api/auth/human').catch(() => ({})).then((data) => { if (!gone) setSiteKey(data.siteKey ?? null) })
    return () => { gone = true }
  }, [])

  const again = () => {
    setToken('')
    setTurn((n) => n + 1)
  }
  return { ready: siteKey === null || token !== '', token, again, box: { siteKey, turn, onToken: setToken } }
}

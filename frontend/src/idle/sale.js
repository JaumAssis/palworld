import { useEffect, useState } from 'react'
import { apiJson } from '../api'

// Compra de Orbes com dinheiro (backend/idle/pay.js). O que o servidor devolve: { on, test, orders: [{ id, orbs, cents, status, at, url, paidAt }] }.
const ERRORS = { pay_off: 'payOff', pay_down: 'payDown', pay_many: 'payMany', too_many_requests: 'tooFast', not_authenticated: 'sessionEnded' }
const ASK_MS = 10 * 1000 // enquanto há um pagamento aberto, pergunta se ele já chegou

const loadSale = () => apiJson('/api/idle/pay')
const startSale = (orbs) => apiJson('/api/idle/pay', { method: 'POST', body: JSON.stringify({ orbs, agree: true }) })

export function useSale() {
  const [state, setState] = useState({ sale: null, error: null, busy: false })
  const [turn, setTurn] = useState(0)
  const waiting = state.sale?.orders.some(({ status }) => status === 'open') ?? false

  useEffect(() => {
    let gone = false
    // Sem resposta, fica o que já estava na tela: a próxima pergunta resolve.
    loadSale().then((sale) => { if (!gone) setState((now) => ({ ...now, sale })) }, () => {})
    return () => { gone = true }
  }, [turn])

  useEffect(() => {
    if (!waiting) return undefined
    const timer = setInterval(() => setTurn((n) => n + 1), ASK_MS)
    return () => clearInterval(timer)
  }, [waiting])

  // true quando a página de pagamento foi criada.
  async function buy(orbs) {
    setState((now) => ({ ...now, busy: true, error: null }))
    try {
      const sale = await startSale(orbs)
      setState({ sale, error: null, busy: false })
      return true
    } catch (err) {
      setState((now) => ({ ...now, busy: false, error: ERRORS[err.code] ?? 'offline' }))
      return false
    }
  }
  return { ...state, buy }
}

import { useCallback, useEffect, useState } from 'react'
import { errorText } from './social'

// O que vem do servidor em uma janela: { data, error, busy, run }. run(ação) faz um pedido por vez e devolve a resposta, ou null.
// load e onSync têm de ser sempre as mesmas funções. onSync grava o progresso antes, para o servidor ver a formação de agora.
export function useServer(load, onSync) {
  const [state, setState] = useState({ data: null, error: null, busy: true })
  const refresh = useCallback(async () => {
    await onSync?.()
    return load()
  }, [load, onSync])

  useEffect(() => {
    let gone = false
    refresh().then(
      (data) => { if (!gone) setState({ data, error: null, busy: false }) },
      (err) => { if (!gone) setState({ data: null, error: errorText(err), busy: false }) },
    )
    return () => { gone = true }
  }, [refresh])

  async function run(act) {
    setState((now) => ({ ...now, busy: true, error: null }))
    try {
      await onSync?.()
      const answer = await act()
      setState((now) => ({ ...now, busy: false }))
      return answer
    } catch (err) {
      setState((now) => ({ ...now, busy: false, error: errorText(err) }))
      return null
    }
  }
  async function reload() {
    const data = await run(load)
    if (data) setState({ data, error: null, busy: false })
  }
  return { ...state, run, reload }
}

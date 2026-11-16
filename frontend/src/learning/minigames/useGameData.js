import { useEffect, useState } from 'react'

// Carrega, sob demanda, o arquivo de dados de um jogo (texto das fases). `entry` vem do registro
// (minigames/registry.js); se for null, o jogo não existe. O setState só acontece nos callbacks da
// promessa (nunca de forma síncrona dentro do efeito).
export function useGameData(entry) {
  const [state, setState] = useState({ status: entry ? 'loading' : 'notfound', game: null })

  useEffect(() => {
    if (!entry) return
    let cancelled = false
    entry.load()
      .then(mod => { if (!cancelled) setState({ status: 'ready', game: mod.default }) })
      .catch(() => { if (!cancelled) setState({ status: 'error', game: null }) })
    return () => { cancelled = true }
  }, [entry])

  return state
}

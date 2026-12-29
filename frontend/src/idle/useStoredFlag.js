import { useState } from 'react'

function load(key) {
  try {
    return localStorage.getItem(key) === '1'
  } catch {
    return false // armazenamento bloqueado
  }
}

// Escolha de ligar/desligar que continua valendo neste navegador depois de recarregar.
export function useStoredFlag(key) {
  const [on, setOn] = useState(() => load(key))
  function toggle() {
    setOn(!on)
    try {
      localStorage.setItem(key, on ? '0' : '1')
    } catch {
      // Sem armazenamento, a escolha vale só até fechar a página.
    }
  }
  return [on, toggle]
}

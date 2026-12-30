import { useEffect, useEffectEvent } from 'react'

// Letra de cada janela, para o menu mostrar a tecla e o Hud abrir por ela. WASD fica de fora: anda na base.
export const WINDOW_KEYS = { b: 'base', p: 'paldeck', m: 'map', i: 'inventory', l: 'shop', e: 'equipment', q: 'missions' }
export const HIDE_KEY = 'h'
export const keyFor = (id) => Object.keys(WINDOW_KEYS).find((key) => WINDOW_KEYS[key] === id)?.toUpperCase()

// Chama onKey(tecla em minúscula) quando ela vale como atalho: não enquanto a pessoa escreve, nem com Ctrl ou Alt.
export function useHotkeys(on, onKey) {
  const handle = useEffectEvent(onKey)
  useEffect(() => {
    if (!on) return undefined
    const listen = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, select, dialog')) return
      handle(e.key.toLowerCase())
    }
    window.addEventListener('keydown', listen)
    return () => window.removeEventListener('keydown', listen)
  }, [on])
}

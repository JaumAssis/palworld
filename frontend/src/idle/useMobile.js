import { useSyncExternalStore } from 'react'

// Tela de celular, em pé ou deitado: o jogo muda de layout (classe ph-mobile, no fim de hud.css).
const QUERY = '(max-width: 760px), (pointer: coarse) and (max-height: 500px)'
const media = () => window.matchMedia?.(QUERY)

function subscribe(fn) {
  const list = media()
  list?.addEventListener?.('change', fn)
  return () => list?.removeEventListener?.('change', fn)
}
export const useMobile = () => useSyncExternalStore(subscribe, () => media()?.matches === true, () => false)

import { useEffect, useState } from 'react'

// Avisa quando o elemento está perto de aparecer na tela, para só então baixar ou desenhar o que é pesado.
export function useNear(ref, margin = '500px') {
  const [near, setNear] = useState(() => typeof IntersectionObserver === 'undefined')
  useEffect(() => {
    if (near) return undefined
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) setNear(true)
    }, { rootMargin: margin })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [near, ref, margin])
  return near
}

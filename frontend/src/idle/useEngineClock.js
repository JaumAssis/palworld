import { useEffect } from 'react'

// Relógio separado do desenho: requestAnimationFrame para quando a aba fica em segundo plano.
export function useEngineClock(engine) {
  useEffect(() => {
    let last = performance.now()
    const timer = setInterval(() => {
      const now = performance.now()
      engine.tick((now - last) / 1000)
      last = now
    }, 50)
    return () => clearInterval(timer)
  }, [engine])
}

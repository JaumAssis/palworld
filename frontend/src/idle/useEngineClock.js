import { useEffect } from 'react'

// Relógio separado do desenho: requestAnimationFrame para quando a aba fica em segundo plano.
// every: de quanto em quanto tempo, em ms. O jogo anda igual; só a tela é avisada menos vezes.
export function useEngineClock(engine, every = 50) {
  useEffect(() => {
    let last = performance.now()
    const timer = setInterval(() => {
      const now = performance.now()
      engine.tick((now - last) / 1000)
      last = now
    }, every)
    return () => clearInterval(timer)
  }, [engine, every])
}

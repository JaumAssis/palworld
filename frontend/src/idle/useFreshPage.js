import { useEffect } from 'react'

const LOOK_EVERY = 5000
const QUIET = 60 * 1000 // sem mexer no jogo por este tempo, recarregar não atrapalha ninguém

// Depois de uma atualização do site, a página aberta segue com as regras antigas, e o servidor recusaria o que ela ganhasse. Aqui ela se
// recarrega sozinha, com tudo gravado, quando não há luta (calm) nem ninguém mexendo. A caçada continua de onde estava.
export function useFreshPage(isStale, calm, flush) {
  useEffect(() => {
    let touched = Date.now()
    const touch = () => { touched = Date.now() }
    const timer = setInterval(() => {
      if (!isStale() || !calm() || (!document.hidden && Date.now() - touched < QUIET)) return
      clearInterval(timer)
      const reload = () => window.location.reload()
      flush().then(reload, reload)
    }, LOOK_EVERY)
    const events = ['pointerdown', 'keydown']
    events.forEach((name) => window.addEventListener(name, touch, true))
    return () => {
      clearInterval(timer)
      events.forEach((name) => window.removeEventListener(name, touch, true))
    }
  }, [isStale, calm, flush])
}

import { useEffect, useState } from 'react'

// Segundos que faltam até until (em ms). Quem usa dá key={until} ao componente, para cada contagem começar do zero.
export function useCountdown(until) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 200)
    return () => clearInterval(timer)
  }, [])
  return Math.max(0, Math.ceil((until - now) / 1000))
}

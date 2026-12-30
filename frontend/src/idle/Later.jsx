import { useRef } from 'react'
import { useNear } from './useNear'

// Guarda o lugar e só monta o conteúdo quando ele está perto de aparecer. A altura vem da classe, para a página não pular.
export default function Later({ className, children }) {
  const ref = useRef(null)
  const near = useNear(ref)
  return <div ref={ref} className={className}>{near && children}</div>
}

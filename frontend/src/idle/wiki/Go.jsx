import { use } from 'react'
import { WikiNav } from './nav'

// Link para outra página da wiki. Com card, é um quadrado com figura; sem ele, um trecho do texto.
export default function Go({ to, title, card = false, children }) {
  const open = use(WikiNav)
  if (!open) return children // fora da Ajuda (Legal.jsx) não há outra página para abrir
  return <button type="button" className={card ? 'ph-wiki-card' : 'ph-wiki-link'} title={title} onClick={() => open(to)}>{children}</button>
}

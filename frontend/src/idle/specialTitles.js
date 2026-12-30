import { useCallback, useSyncExternalStore } from 'react'
import { TITLE_COLORS, isSpecial } from './titleRules'
import { useIdleText } from './strings'

// Os títulos especiais desta conta, [{ id, pt, en, color }]: o servidor manda ao abrir o jogo e a cada gravação (saveStore.js).
let mine = []
const listeners = new Set()
export function setSpecialTitles(next) {
  if (!Array.isArray(next) || JSON.stringify(next) === JSON.stringify(mine)) return
  mine = next
  listeners.forEach((fn) => fn())
}
function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
const getMine = () => mine

// { special, showTitle }. showTitle recebe o id de um título desta conta, ou o título especial de outra pessoa, que já vem com o texto,
// e devolve { text, color } ou null: um título que foi tirado some de onde aparecia.
export function useTitles() {
  const { t, lang } = useIdleText()
  const special = useSyncExternalStore(subscribe, getMine)
  const showTitle = useCallback((title) => {
    const card = title && typeof title === 'object' ? title : special.find(({ id }) => id === title)
    if (card) return { text: card[lang] || card.pt, color: TITLE_COLORS[card.color] ?? TITLE_COLORS.gold }
    if (!title || isSpecial(title)) return null
    const text = t(`title_${title}`)
    return text === `title_${title}` ? null : { text, color: TITLE_COLORS.gold }
  }, [t, lang, special])
  return { special, showTitle }
}

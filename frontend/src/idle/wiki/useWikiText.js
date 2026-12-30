import { useCallback } from 'react'
import { useIdleText } from '../strings'

// O useIdleText da wiki: aqui há espaço, então os números até 1 milhão vão inteiros e com separador (25.528).
export function useWikiText() {
  const { t, num, lang } = useIdleText()
  const full = useCallback((n) => (n < 1e6 ? n.toLocaleString(t('locale')) : num(n)), [t, num])
  return { t, num: full, lang }
}

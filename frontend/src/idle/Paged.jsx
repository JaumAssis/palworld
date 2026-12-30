import { useState } from 'react'
import { useIdleText } from './strings'

const EACH = 120

// Uma lista que pode ter milhares de Pals, desenhada aos poucos. children recebe a parte à vista e devolve o desenho dela.
export default function Paged({ list, each = EACH, children }) {
  const { t, num } = useIdleText()
  const [shown, setShown] = useState(each)
  return (
    <>
      {children(list.slice(0, shown))}
      {list.length > shown && <button className="ph-btn ph-more" title={t('tipShowMore')} onClick={() => setShown(shown + each)}>{t('showMore')} ({num(list.length - shown)})</button>}
    </>
  )
}

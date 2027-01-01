import { memo } from 'react'
import { useIdleText } from './strings'
import Icon from './Icon'

// Recolhe ou abre um painel. name: o título dele, para o leitor de tela saber qual.
export default memo(function FoldButton({ name, folded, onToggle }) {
  const { t } = useIdleText()
  const label = `${t(folded ? 'unfold' : 'fold')}: ${name}`
  return <button className="ph-btn ph-fold" title={label} aria-label={label} aria-expanded={!folded} onClick={onToggle}><Icon name={folded ? 'plus' : 'minus'} /></button>
})

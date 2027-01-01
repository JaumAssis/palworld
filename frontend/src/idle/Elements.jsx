import { memo } from 'react'
import { useIdleText } from './strings'

// Etiquetas coloridas dos elementos.
export default memo(function Elements({ ids }) {
  const { t } = useIdleText()
  if (ids.length === 0) return <i className="ph-el">{t('anyElement')}</i>
  return ids.map((id) => <i key={id} className={`ph-el ph-el-${id}`}>{t(`el_${id}`)}</i>)
})

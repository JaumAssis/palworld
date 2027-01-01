import { memo } from 'react'
import { EFFIGY_IDS } from './statueRules'
import { useIdleText } from './strings'
// Arte gerada por scripts/palidle_statues.py; para mudar, edite o script e rode de novo.
import effigiesUrl from './bag/effigies.png'

export default memo(function EffigyIcon({ id, size = 48 }) {
  const { t } = useIdleText()
  return (
    <span
      className="ph-item-icon"
      role="img"
      aria-label={t(`effigy_${id}`)}
      style={{ width: size, height: size, backgroundImage: `url(${effigiesUrl})`, backgroundPosition: `-${EFFIGY_IDS.indexOf(id) * size}px 0`, backgroundSize: `${EFFIGY_IDS.length * size}px ${size}px` }}
    />
  )
})

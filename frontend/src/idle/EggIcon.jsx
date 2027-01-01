import { memo } from 'react'
import { EGG_TYPES, eggOf } from './eggRules'
import { eggName } from './gearText'
import { useIdleText } from './strings'
// Arte gerada por scripts/palidle_eggs.py; para mudar, edite o script e rode de novo.
import eggsUrl from './bag/eggs.png'

export default memo(function EggIcon({ id, size = 48 }) {
  const { t } = useIdleText()
  const at = EGG_TYPES.indexOf(eggOf(id).type)
  return (
    <span
      className="ph-item-icon"
      role="img"
      aria-label={eggName(id, t)}
      style={{ width: size, height: size, backgroundImage: `url(${eggsUrl})`, backgroundPosition: `-${at * size}px 0`, backgroundSize: `${EGG_TYPES.length * size}px ${size}px` }}
    />
  )
})

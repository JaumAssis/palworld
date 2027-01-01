import { memo } from 'react'
import iconsUrl from './gear/icons.png'
import { ICONS } from './gear/gear'
import { useIdleText } from './strings'

const ROWS = Math.ceil(ICONS.count / ICONS.columns)

// Ícone de uma peça de equipamento ou de um material. id é o nome dele em gear/gear.js.
export default memo(function ItemIcon({ id, icon, size = 48 }) {
  const { t } = useIdleText()
  const x = (icon % ICONS.columns) * size
  const y = Math.floor(icon / ICONS.columns) * size
  return (
    <span
      className="ph-item-icon"
      role="img"
      aria-label={t(`item_${id}`)}
      style={{ width: size, height: size, backgroundImage: `url(${iconsUrl})`, backgroundPosition: `-${x}px -${y}px`, backgroundSize: `${ICONS.columns * size}px ${ROWS * size}px` }}
    />
  )
})

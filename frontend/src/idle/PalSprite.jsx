import { memo } from 'react'
import { closeUp } from './palSize'
import { spriteUrl } from './sprites'
import { PAL_NAMES, useIdleText } from './strings'

// side: andando de lado, para a direita.
export default memo(function PalSprite({ id, kind, size = 64, walking = false, side = false, locked = false, label }) {
  const { t } = useIdleText()
  const classes = ['pi-sprite', walking && 'pi-sprite-walk', side && 'pi-sprite-side', locked && 'pi-sprite-locked'].filter(Boolean).join(' ')
  return <span className={classes} style={{ backgroundImage: `url(${spriteUrl(kind ? `${id}_${kind}` : id)})`, '--size': `${size}px`, ...(!side && closeUp(id, walking)) }} role="img" aria-label={label ?? PAL_NAMES[id] ?? t(id)} />
})

import { spriteUrl } from './sprites'
import { PAL_NAMES, useIdleText } from './strings'

export default function PalSprite({ id, kind, size = 64, walking = false, locked = false, label }) {
  const { t } = useIdleText()
  const classes = ['pi-sprite', walking && 'pi-sprite-walk', locked && 'pi-sprite-locked'].filter(Boolean).join(' ')
  return <span className={classes} style={{ backgroundImage: `url(${spriteUrl(kind ? `${id}_${kind}` : id)})`, '--size': `${size}px` }} role="img" aria-label={label ?? PAL_NAMES[id] ?? t(id)} />
}

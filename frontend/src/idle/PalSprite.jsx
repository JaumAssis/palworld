import { spriteUrl } from './sprites'

export default function PalSprite({ id, size = 64, walking = false, locked = false }) {
  const classes = ['pi-sprite', walking && 'pi-sprite-walk', locked && 'pi-sprite-locked'].filter(Boolean).join(' ')
  return <span className={classes} style={{ backgroundImage: `url(${spriteUrl(id)})`, '--size': `${size}px` }} aria-hidden="true" />
}

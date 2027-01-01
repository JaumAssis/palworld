import { memo } from 'react'
import { sphereUrl } from './sprites'
import { SPHERE_NAMES } from './strings'

export default memo(function SphereIcon({ id, size = 24 }) {
  return <span className="pi-sphere" style={{ backgroundImage: `url(${sphereUrl(id)})`, '--size': `${size}px` }} role="img" aria-label={SPHERE_NAMES[id]} />
})

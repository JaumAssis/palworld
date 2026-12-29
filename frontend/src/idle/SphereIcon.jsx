import { sphereUrl } from './sprites'

export default function SphereIcon({ id, size = 24 }) {
  return <span className="pi-sphere" style={{ backgroundImage: `url(${sphereUrl(id)})`, '--size': `${size}px` }} aria-hidden="true" />
}

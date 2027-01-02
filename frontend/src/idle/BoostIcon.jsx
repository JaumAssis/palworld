import Icon from './Icon'
import SphereIcon from './SphereIcon'

// O ícone de um boost (BOOST_EFFECTS, em engine.js).
export default function BoostIcon({ id, size }) {
  return id === 'capture' ? <SphereIcon id="pal" size={size} /> : <Icon name={id} size={size} />
}

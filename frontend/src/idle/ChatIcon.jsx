import { BADGE_GRID, badgeCells } from './badgeArt'
import './tags.css'

// Um ícone do chat. title é o nome dele, que aparece ao passar o mouse. Múltiplos de 15 deixam os pontos iguais.
export default function ChatIcon({ icon, color, size = BADGE_GRID, title }) {
  return (
    <svg className="ph-name-badge" width={size} height={size} viewBox={`0 0 ${BADGE_GRID} ${BADGE_GRID}`} shapeRendering="crispEdges" {...(title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true })}>
      {title && <title>{title}</title>}
      {badgeCells(icon, color).map(([x, y, fill]) => <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={fill} />)}
    </svg>
  )
}

import { memo } from 'react'
import { fillOf } from './climate'
import { useIdleText } from './strings'

const TUBE = 9 // altura do tubo, em pixels do desenho
const SPARKS = [[1, 3], [15, 7], [2, 11]] // floquinhos no frio, faíscas no calor

const Thermometer = memo(function Thermometer({ degrees, felt, feel, loss }) {
  const { t } = useIdleText()
  const dressed = felt !== degrees
  const label = `${t('temperature')}: ${degrees} °C${dressed ? `. ${t('feltWith')} ${felt} °C` : ''}, ${t(`feel_${feel}`)}. ${loss > 0 ? `${t('climateLoss').replace('{n}', loss.toLocaleString(t('locale')))} ` : ''}${t('temperatureNote')}`
  return (
    <span className={`ph-square ph-temp ph-temp-${feel}${loss > 0 ? ' ph-temp-bad' : ''}`} role="img" title={label} aria-label={label}>
      <svg width="36" height="36" viewBox="0 0 18 18" shapeRendering="crispEdges" aria-hidden="true">
        {SPARKS.map(([x, y]) => <rect key={x} className="ph-temp-spark" x={x} y={y} width="2" height="2" />)}
        <g className="ph-temp-body">
          <path fill="#1f1220" d="M7 0h4v1h1v10h1v1h1v4h-1v1h-1v1H6v-1H5v-1H4v-4h1v-1h1V1h1z" />
          <path fill="#eef4fa" d="M7 1h4v10h1v1h1v4h-1v1H6v-1H5v-4h1v-1h1z" />
          <path className="ph-temp-fill" d="M7 12h4v1h1v2h-1v1H7v-1H6v-2h1z" />
          <rect className="ph-temp-fill ph-temp-level" x="8" y="3" width="2" height={TUBE} style={{ transform: `scaleY(${fillOf(felt)})` }} />
          <path fill="#7886a4" d="M10 4h1v1h-1zM10 6h1v1h-1zM10 8h1v1h-1z" />
          <path fill="#fff" d="M7 13h1v1H7z" />
        </g>
      </svg>
      <b>{degrees}°</b>
    </span>
  )
})

// Quanto faz onde o jogador está agora e, com roupa que protege, quanto o personagem sente (é o que o desenho mostra).
export default function Temperature({ game }) {
  return <Thermometer {...game.climate} />
}

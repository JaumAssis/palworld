import { STAT_IDS, STAT_MAX } from './statScale'
import { useIdleText } from './strings'

const R = 78
const CX = 130
const CY = 108
const ANCHOR = ['middle', 'start', 'start', 'middle', 'end', 'end']

const spot = (n, share) => {
  const angle = (n / STAT_IDS.length) * 2 * Math.PI - Math.PI / 2
  return [CX + Math.cos(angle) * R * share, CY + Math.sin(angle) * R * share]
}
const shape = (shares) => shares.map((share, n) => spot(n, share).map((v) => v.toFixed(1)).join()).join(' ')
const shareOf = (value) => Math.min(1, value / STAT_MAX)

// Teia com o Pal (cheio) e a média de todos (tracejado). Os números ficam nas barras ao lado.
export default function StatRadar({ stats, average, label }) {
  const { t } = useIdleText()
  return (
    <svg className="ph-radar" viewBox="0 0 260 216" role="img" aria-label={label}>
      {[0.25, 0.5, 0.75, 1].map((ring) => <polygon key={ring} className="ph-radar-grid" points={shape(STAT_IDS.map(() => ring))} />)}
      {STAT_IDS.map((id, n) => {
        const [x, y] = spot(n, 1)
        return <line key={id} className="ph-radar-grid" x1={CX} y1={CY} x2={x} y2={y} />
      })}
      <polygon className="ph-radar-pal" points={shape(stats.map(shareOf))} />
      <polygon className="ph-radar-average" points={shape(average.map(shareOf))} />
      {STAT_IDS.map((id, n) => {
        const [x, y] = spot(n, 1.13)
        const [px, py] = spot(n, shareOf(stats[n]))
        return (
          <g key={id}>
            <text x={x} y={y + 4} textAnchor={ANCHOR[n]}>{t(`stat_${id}Short`)}</text>
            <circle className="ph-radar-dot" cx={px} cy={py} r="4" />
            <circle cx={px} cy={py} r="14" fill="transparent"><title>{`${t(`stat_${id}`)}: ${stats[n]} (${t('statAverage')}: ${average[n]})`}</title></circle>
          </g>
        )
      })}
    </svg>
  )
}

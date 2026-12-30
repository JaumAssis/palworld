// Uma interrogação que some e volta no meio da névoa, no lugar de quem o jogo não mostra. O desenho é em pontos de 24 x 24.
const MARK = ['..#####..', '.#######.', '###...###', '##.....##', '......###', '.....###.', '....###..', '...###...', '...###...', '.........', '...###...', '...###...']
const DOTS = MARK.flatMap((row, y) => [...row.matchAll(/#+/g)].map((run) => ({ x: 7.5 + run.index, y: 6 + y, width: run[0].length })))
// Nuvens de névoa: [linha, largura, atraso em segundos, duração].
const FOG = [[3, 10, 0, 9], [8, 14, -5, 12], [14, 11, -2, 8], [18, 16, -7, 11], [21, 12, -4, 10]]

export default function Mystery({ label, width, height = width }) {
  const wide = 24 * (width / height)
  const left = wide / 2 - 12
  return (
    <svg className="ph-mystery" role="img" aria-label={label} width={width} height={height} viewBox={`0 0 ${wide} 24`} shapeRendering="crispEdges">
      <title>{label}</title>
      <g className="ph-mystery-mark">
        {DOTS.map((dot) => <rect key={`k${dot.x}-${dot.y}`} x={left + dot.x - 1} y={dot.y - 1} width={dot.width + 2} height="3" fill="#120a24" />)}
        {DOTS.map((dot) => <rect key={`${dot.x}-${dot.y}`} x={left + dot.x} y={dot.y} width={dot.width} height="1" fill={dot.y < 10 ? '#f4ecff' : dot.y < 14 ? '#cfb4ff' : '#9a72e0'} />)}
      </g>
      {FOG.map(([y, size, delay, time]) => (
        <g key={y} className="ph-mystery-fog" style={{ '--from': `${-size}px`, '--to': `${wide}px`, animationDelay: `${delay}s`, animationDuration: `${time}s` }}>
          <rect x="2" y={y - 1} width={size - 5} height="1" />
          <rect x="0" y={y} width={size} height="2" />
          <rect x="3" y={y + 2} width={size - 4} height="1" />
        </g>
      ))}
    </svg>
  )
}

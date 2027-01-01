import { memo } from 'react'
// Letras 5x7 desenhadas à mão: cada "#" é um pixel do logo.
const GLYPHS = {
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  I: ['###', '.#.', '.#.', '.#.', '.#.', '.#.', '###'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
}
const ROW_COLORS = ['#fff6b8', '#ffe66b', '#ffd23f', '#ffb92e', '#ff9d2e', '#f97f2c', '#e4602a']

const pixels = []
let width = 1
for (const letter of 'PALIDLE') {
  GLYPHS[letter].forEach((row, y) => {
    [...row].forEach((c, x) => { if (c === '#') pixels.push({ x: width + x, y: y + 1 }) })
  })
  width += GLYPHS[letter][0].length + 2
}

export default memo(function PixelTitle({ className }) {
  return (
    <svg className={className} viewBox={`0 0 ${width} 10`} shapeRendering="crispEdges" role="img" aria-label="PALIDLE">
      {pixels.map(({ x, y }) => <rect key={`o${x}-${y}`} x={x - 1} y={y - 1} width="3" height="4" fill="#0d0d1b" />)}
      {pixels.map(({ x, y }) => <rect key={`s${x}-${y}`} x={x} y={y + 1} width="1" height="1" fill="#8e3420" />)}
      {pixels.map(({ x, y }) => <rect key={`p${x}-${y}`} x={x} y={y} width="1" height="1" fill={ROW_COLORS[y - 1]} />)}
    </svg>
  )
})

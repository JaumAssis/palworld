import { cleanEmblem } from './guildRules'
import { useIdleText } from './strings'

// A bandeira de uma guilda: um escudo em pixels, com o fundo em duas cores e um símbolo. Arte própria, desenhada aqui.
const INK = '#1f1220'
const LIGHT = '#fff7ea'
const TONES = {
  red: ['#d2464c', '#96192c'], orange: ['#ec8f30', '#b0581a'], gold: ['#f2c23c', '#b97d1c'], green: ['#54ab58', '#2c7440'], teal: ['#3cb8b0', '#1f7a80'],
  blue: ['#3f7bd0', '#234a98'], purple: ['#9676cc', '#5d3f94'], pink: ['#ec7fae', '#b04a7c'], gray: ['#9aa6bd', '#64708a'], black: ['#4b4558', '#2c2738'],
}
// [primeira coluna, última] de cada linha do escudo, de cima para baixo, em uma grade de 18 colunas.
const ROWS = [[1, 16], [1, 16], [1, 16], [1, 16], [1, 16], [1, 16], [1, 16], [1, 16], [1, 16], [1, 16], [1, 16], [2, 15], [2, 15], [3, 14], [4, 13], [5, 12], [6, 11], [7, 10]]
const SYMBOLS = {
  star: ['....#....', '....#....', '...###...', '#########', '.#######.', '..#####..', '..#####..', '.###.###.', '.#.....#.'],
  sword: ['.......##', '......###', '.....###.', '....###..', '#..###...', '##.##....', '.###.....', '.####....', '##..#....'],
  crown: ['.........', '#...#...#', '##.###.##', '#########', '#########', '#########', '.........', '#########', '.........'],
  flame: ['....#....', '...##....', '...###...', '.#.####..', '.#######.', '###.####.', '###..###.', '.##..##..', '..####...'],
  drop: ['....#....', '....#....', '...###...', '..#####..', '..#####..', '.#######.', '.##.####.', '.###.###.', '..#####..'],
  leaf: ['.......##', '...#####.', '..#####..', '.####.##.', '.###.###.', '.##.####.', '.#.####..', '.#.###...', '#........'],
  paw: ['..#...#..', '.##...##.', '.##.#.##.', '#..###..#', '#.#####.#', '..#####..', '.#######.', '.#######.', '..##.##..'],
  skull: ['..#####..', '.#######.', '.#######.', '.#..#..#.', '.#..#..#.', '.###.###.', '..#####..', '..#.#.#..', '..#.#.#..'],
  moon: ['...####..', '..###....', '.###.....', '.###.....', '.###.....', '.####...#', '..######.', '...####..', '.........'],
  bolt: ['....###..', '...###...', '..###....', '.######..', '....###..', '...###...', '..###....', '..##.....', '..#......'],
  heart: ['.........', '.##...##.', '####.####', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'],
  gem: ['.........', '..#####..', '.#.###.#.', '#########', '.#.###.#.', '..#.#.#..', '..#####..', '...###...', '....#....'],
}
const SECOND = {
  plain: () => false, halves: (x) => x > 8, band: (x, y) => Math.abs(x - y) < 3, stripes: (x) => Math.floor((x - 1) / 3) % 2 === 1, quarters: (x, y) => (x > 8) !== (y > 8),
}

function paint({ symbol, pattern, one, two }) {
  const cells = []
  const last = ROWS.length - 1
  const inside = (x, y) => y >= 0 && y <= last && x >= ROWS[y][0] && x <= ROWS[y][1]
  for (let y = -1; y <= last + 1; y++) {
    for (let x = 0; x < 18; x++) {
      if (inside(x, y)) {
        const [light, dark] = TONES[SECOND[pattern](x, y) ? two : one]
        cells.push([x, y, x === ROWS[y][1] || !inside(x, y + 1) ? dark : light])
      } else if (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1)) cells.push([x, y, INK])
    }
  }
  const drawn = (x, y) => SYMBOLS[symbol][y]?.[x] === '#'
  for (let y = -1; y < 10; y++) for (let x = -1; x < 10; x++) if (!drawn(x, y) && (drawn(x - 1, y) || drawn(x + 1, y) || drawn(x, y - 1) || drawn(x, y + 1)) && inside(x + 4, y + 3)) cells.push([x + 4, y + 3, INK])
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (drawn(x, y)) cells.push([x + 4, y + 3, LIGHT])
  return cells
}

const drawings = new Map() // a mesma bandeira aparece muitas vezes na lista
function cellsOf(emblem) {
  const key = Object.values(emblem).join()
  if (!drawings.has(key)) drawings.set(key, paint(emblem))
  return drawings.get(key)
}

// Ao lado do nome da guilda, fica sem alt para o leitor de tela não repetir.
export default function GuildEmblem({ emblem, size = 40, alt }) {
  const { t } = useIdleText()
  return (
    <svg className="ph-emblem-flag" width={size * 0.9} height={size} viewBox="0 -1 18 20" shapeRendering="crispEdges" {...(alt ? { role: 'img', 'aria-label': t('guildFlag') } : { 'aria-hidden': true })}>
      {cellsOf(cleanEmblem(emblem)).map(([x, y, fill], n) => <rect key={n} x={x} y={y} width="1.02" height="1.02" fill={fill} />)}
    </svg>
  )
}

import { memo } from 'react'
// Alfabeto próprio do Palidle, 5x7, desenhado à mão. Acentos e cedilha são somados à letra base.
const FONT = {
  A: '.###. #...# #...# ##### #...# #...# #...#', B: '####. #...# #...# ####. #...# #...# ####.',
  C: '.#### #.... #.... #.... #.... #.... .####', D: '####. #...# #...# #...# #...# #...# ####.',
  E: '##### #.... #.... ####. #.... #.... #####', F: '##### #.... #.... ####. #.... #.... #....',
  G: '.#### #.... #.... #.### #...# #...# .####', H: '#...# #...# #...# ##### #...# #...# #...#',
  I: '### .#. .#. .#. .#. .#. ###', J: '..### ...#. ...#. ...#. ...#. #..#. .##..',
  K: '#...# #..#. #.#.. ##... #.#.. #..#. #...#', L: '#.... #.... #.... #.... #.... #.... #####',
  M: '#...# ##.## #.#.# #.#.# #...# #...# #...#', N: '#...# ##..# ##..# #.#.# #..## #..## #...#',
  O: '.###. #...# #...# #...# #...# #...# .###.', P: '####. #...# #...# ####. #.... #.... #....',
  Q: '.###. #...# #...# #...# #.#.# #..#. .##.#', R: '####. #...# #...# ####. #.#.. #..#. #...#',
  S: '.#### #.... #.... .###. ....# ....# ####.', T: '##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..',
  U: '#...# #...# #...# #...# #...# #...# .###.', V: '#...# #...# #...# #...# #...# .#.#. ..#..',
  W: '#...# #...# #...# #.#.# #.#.# ##.## #...#', X: '#...# #...# .#.#. ..#.. .#.#. #...# #...#',
  Y: '#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..', Z: '##### ....# ...#. ..#.. .#... #.... #####',
  1: '.#. ##. .#. .#. .#. .#. ###', 2: '.###. #...# ....# ..##. .#... #.... #####', 3: '####. ....# ....# .###. ....# ....# ####.',
  0: '.###. #...# #..## #.#.# ##..# #...# .###.', 4: '...#. ..##. .#.#. #..#. ##### ...#. ...#.', 5: '##### #.... ####. ....# ....# #...# .###.', 6: '.###. #.... #.... ####. #...# #...# .###.',
  7: '##### ....# ...#. ..#.. ..#.. .#... .#...', 8: '.###. #...# #...# .###. #...# #...# .###.', 9: '.###. #...# #...# .#### ....# ....# .###.',
  '.': '. . . . . . #', ',': '.. .. .. .. .. .# #.', '!': '# # # # # . #', '?': '.###. #...# ....# ..##. ..#.. ..... ..#..',
}
// Desenho e linha (0 = topo da área de acento) de cada marca Unicode.
const MARKS = {
  '\u0300': [['.#...', '..#..'], 0], '\u0301': [['...#.', '..#..'], 0], '\u0302': [['..#..', '.#.#.'], 0],
  '\u0303': [['.#..#', '#.##.'], 0], '\u0327': [['..#..', '.#...'], 10],
}
const TOP = 3
const HEIGHT = 13

function drawWord(word) {
  let x = 1
  let path = ''
  const dot = (px, py) => { path += `M${px} ${py}h1v1h-1z` }
  for (const cluster of word.normalize('NFD').toUpperCase().match(/\P{M}\p{M}*/gu) ?? []) {
    const [base, ...marks] = cluster
    const rows = FONT[base]?.split(' ')
    if (!rows) continue
    rows.forEach((row, y) => [...row].forEach((c, i) => { if (c === '#') dot(x + i, y + TOP) }))
    for (const mark of marks) {
      const [shape, top] = MARKS[mark] ?? [[], 0]
      const shift = Math.floor((rows[0].length - 5) / 2)
      shape.forEach((row, y) => [...row].forEach((c, i) => { if (c === '#') dot(x + i + shift, y + top) }))
    }
    x += rows[0].length + 1
  }
  return { path, width: x }
}

const cache = {}

// Cada palavra é uma imagem, para a frase quebrar de linha normalmente. O tamanho do pixel vem da
// variável CSS --px. *palavra* sai na cor de destaque.
export default memo(function PixelText({ children }) {
  return (
    <span className="px-text">
      <span className="px-read">{children.replaceAll('*', '')}</span>
      {children.split(' ').map((raw, i) => {
        const word = raw.replaceAll('*', '')
        const { path, width } = (cache[word] ??= drawWord(word))
        return (
          <svg key={i} className={raw.includes('*') ? 'px-word px-strong' : 'px-word'} viewBox={`0 0 ${width} ${HEIGHT}`} style={{ '--units': width }} aria-hidden="true">
            <path className="px-edge" d={path} />
            <path className="px-face" d={path} />
          </svg>
        )
      })}
    </span>
  )
})

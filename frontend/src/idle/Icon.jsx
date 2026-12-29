// Ícones 10x10 desenhados à mão (o cartão é 28x28 e os demais detalhados, 18x18). Cada letra é uma cor da paleta; "." é transparente.
const COLORS = { k: '#1f1220', w: '#fff7ea', y: '#ffd23f', o: '#e88a2c', b: '#4fc3f7', d: '#2b7fc4', g: '#5fc46a', r: '#ef5b5b', p: '#caa27a', m: '#8a7083', l: '#b79aac', s: '#64495c', v: '#432a3a', u: '#5e3b50', c: '#8fcac4', e: '#d6f2ea', A: '#fff0a0', B: '#f2c63c', D: '#cf9222', F: '#96601a', T: '#5ce0e6', N: '#262a42', H: '#8fc46c', I: '#639f50', J: '#3f7039', P: '#5b3b31', Q: '#80584a', R: '#d3cec6', S: '#b32f45', V: '#3c57a4', W: '#ffffff', X: '#cfe0f4', Y: '#93b2dc', Z: '#5c7fd6', 1: '#eef4fa', 2: '#b4c2d6', 3: '#7886a4', 4: '#4c5878', t: '#8ff0dc', i: '#2a7672', j: '#5cbcae' }
const ICONS = {
  coin: ['........kkkk......', '......kkAAAAk.....', '.....kAABDBAAk....', '....kADDDDDDBBk...', '...kADDBBBBDDBDk..', '..kADBBBFBBBDBDDk.', '.kABDBBFAFBBDBDDFk', '.kADBBFAABBDBBDDFk', 'kAADBBBFFBBDBDDDFk', 'kABDBBBBBBDBBDDDFk', 'kAADBBBBBDBBDDDFFk', 'kAADDDDDDBBDDDDFk.', '.kABBDBBBDDDDDFFk.', '..kBBBBDDDDDDFFk..', '...kDDDDDDDFFFk...', '....kDDDDFFFkk....', '.....kFFFFkk......', '......kkkk........'],
  doge: ['..k............k..', '.kBkk.kkkkkk.kkDk.', '.kBTBkABBBBBkBTDk.', '.kBTAATTTTTTBBTDk.', '..kATTNNABNNTTBk..', '.kAATNNNBBNNNTBDk.', '.kATNABNNNNABNTDk.', 'kABTNBBNNNNBBNTDDk', 'kBBNNNNNBBNNNNNDDk', 'kBBTNNNAABBNNNTDDk', 'kDBTNNBBBBBBNNTDDk', 'kFBBTNNBBBBNNTDDFk', '.kDBTTNNNNNNTTDDk.', '.kFDBBTTTTTTDDDFk.', '..kFDDDDDDDDDDFk..', '...kFFDDDDDDFFk...', '....kkFFFFFFkk....', '......kkkkkk......'],
  news: ['...kkkk...', '...kyyk...', '...kyyk...', '...kyyk...', '...kyok...', '...kyok...', '...kkkk...', '...kyyk...', '...kyok...', '...kkkk...'],
  bag: ['......kkkkkk......', '.....kPQQPPk......', '.kkkkkPkkPkkkkkk..', 'kHHHQPHHHHHQPHHHk.', 'kHIIQPIIIIIQPIIIk.', 'kIIRQPRIIIRQPRIIk.', 'kJJRRRRJJJRRRRJJk.', '.kkkQPkkkkkQPkkk..', '.PkHQPHHHHHQPIkP..', '.PkIQPIIIIIQPIkP..', '.kHRQPRIIIRQPRJk..', 'kkHRRRRIIIRRRRJkk.', 'kHkIIIIIIIIIIIkIk.', 'kHkkkkkkkkkkkkkJk.', 'kIkHHHHHHHHHHHkJk.', 'kIkIJJJoooJJJIkJk.', 'kJkIIIIIIIIIIJkJk.', '.kkkkkkkkkkkkkkk..'],
  guild: ['..................', 'kkkkkkkkkkkkkkkkkk', 'kABBBBBBBBBBBBBBDk', 'kBkkkkkkkkkkkkkkDk', 'kBkrrrrrrSSSSSSkDk', 'kBkrArrArSASSASkDk', 'kBkrArrArSASSASkDk', 'kBkrAArAArAASASkDk', 'kBkrAAAAAAAASASkDk', 'kBkrBBBBBBBBBBSkDk', 'kBkrBwBBrrBBwBSkDk', 'kBkrBBBBBBBBBBSkDk', '.kBkrrrrrSSSSSkDk.', '.kBkrrrrrSSSSSkDk.', '..kBkrrrrSSSSkDk..', '...kBkkrrSSkkDk...', '....kkBBkkBDkk....', '......kkkkkk......'],
  friends: ['..................', '.........kkkkk....', '........kZZZZVk...', '...kkkkkZZZZZVVk..', '..kWWXXXkZZZZVVk..', '.kWWXXXXXkZZZVVk..', '.kWXXXXXYkZZZVVk..', '.kWXXXXXYkZZZVk...', '.kWXXXXXYkZZVk....', '..kXXXXYkkZZVkkk..', '...kXXYkkZZZZVVVk.', '...kXXYkkkZZZZVVVk', '.kkWXXYYYkkZZZVVVk', 'kWWXXXXXXYkZZZVVVk', 'kWXXXXXXXYYkZZVVVk', 'kWXXXXXXXXYkZZVVVk', 'kXXXXXXXXXYkZVVVVk', 'kkkkkkkkkkkkkkkkkk'],
  armor: ['..................', '...kkk......kkk...', '..k11kk....kk22k..', '.k1122kkkkkk2233k.', 'k112222kkkk222233k', 'k122221BBBB122233k', 'k1222211BB1122233k', 'k33k221122222k334k', 'kkkk221122222kkkkk', '...k221122222k....', '...k2BBBBBBDDk....', '...k221TT1222k....', '...k221TT1223k....', '...k222112233k....', '...kBBBBBBDDDk....', '...k22kk22333k....', '...k23k..k234k....', '...kkkk..kkkkk....'],
  exit: ['kkkkkkkkkkkk......', 'kQQQQQQQQQPk......', 'kQkkkkkkkkPk......', 'kQkRRkNNNkPk......', 'kQkRRRkNNkPk......', 'kQkRRRRkNkPk.kk...', 'kQkRRRRkNkPk.krk..', 'kQkRRRRkkkkkkkrrk.', 'kQkRRRRkrrrrrrrrrk', 'kQkRRBRkrrrrrrrrrk', 'kQkRRBRkkkkkkkrrk.', 'kQkRRRRkNkPk.krk..', 'kQkRRRRkNkPk.kk...', 'kQkRRRRkNkPk......', 'kQkRRRRkNkPk......', 'kQkRRRRkkkPk......', 'kkkkRRRkkkkk......', '...kkkkk..........'],
  base: ['..kkkkkkkkkkkkkk..', '.kttttttttttttttk.', '.ktiijjjiiiiiiitk.', '.ktiiiiiiijjjiitk.', '.ktjjjiiiiiiiiitk.', '.ktiiiijjjjiiiitk.', '.ktiiiiiiiiijjitk.', '.ktijjiiTTiiiiitk.', 'kkkkkkkTwwTkkkkkkk', 'k1111122222211111k', 'k2222233333322222k', 'kkNTNNkRRRRkNNTNkk', '.kNTTNRTTTTRNTTNk.', '.kNNTNRTkkTRNTNNk.', '.k2NNTRTTTTRTNN2k.', '.k2TNNkRRRRkNNT2k.', '.k3NNNNNTTNNNNN3k.', '.kZbbZZbbbbZZbbZk.'],
  book: ['.kkkkkkkk.', 'krrrrrrrrk', 'krwwwwwwrk', 'krwkkkkwrk', 'krwwwwwwrk', 'krrrrrrrrk', 'krryyyyrrk', 'krrrrrrrrk', 'kwwwwwwwwk', '.kkkkkkkk.'],
  map: ['kkk....kkk', 'kggkkkkggk', 'kggpgggggk', 'kgppgbbggk', 'kgpggbbbgk', 'kgppggbbgk', 'kggppgrggk', 'kggggpgggk', 'kggkkkkggk', 'kkk....kkk'],
  shop: ['.kkkkkkkk.', 'krrwwrrwwk', 'krrwwrrwwk', 'kkkkkkkkkk', '.kppppppk.', '.kpbbpkkk.', '.kpbbpkpk.', '.kppppkpk.', '.kppppkpk.', '.kkkkkkkk.'],
  help: ['..kkkkkk..', '.kyyyyyyk.', 'kyykkkkyyk', '.kk...kyyk', '....kkyyk.', '...kyykk..', '...kyyk...', '...kkkk...', '...kyyk...', '...kkkk...'],
  playerXp: ['...kkkk...', '..kppppk..', '..kppppk..', '...kppk...', '..kkkkkk..', '.kbbbbbbk.', 'kbbyyyybbk', 'kbbbyybbbk', 'kbbbbbbbbk', 'kkkkkkkkkk'],
  palXp: ['..kk..kk..', '.koykkoyk.', '.kookkook.', 'kkkkkkkkkk', 'kokkookkok', 'kokoooykok', 'kkkoooookk', '.kooooook.', '.kookkook.', '..kk..kk..'],
  bothXp: ['....kk....', '...kyyk...', '..kyyyyk..', '.kyykkyyk.', '.kkkyykkk.', '..kyyyyk..', '.kyyooyyk.', '.kkkookkk.', '...kook...', '...kkkk...'],
  card: ['............................', '.........kkkkkkkkkkkkkk.....', '.......kllllllllllllllk.....', '.......klmmmmmmmmmmmmsk.....', '.......klmmccvvvvccmmsk.....', '.......klmcevvvvvuecmsk.....', '.......klccvvvvvuuvccsk.....', '......klmvvvvvuuvvvmsk......', '......klmvvvvuuvvvvmsk......', '......klmvvvuuvvvvvmsk......', '......klmvvuuvvvvvvmsk......', '......klmvuuvvvvvvvmsk......', '.....klmvvvvvvvvvvmsk.......', '.....klmvvvvvvvvvvmsk.......', '.....klmvvvvvvvvvvmsk.......', '.....klmvvvvvvvvvvmsk.......', '.....klmvvvvvvvvvvmsk.......', '....klccvvvvvvvvccsk........', '....klmcevvvvvvecmsk........', '....klmmccvvvvccmmsk........', '....klmmmmmmmmmmmmsk........', '....klmmmmmmmmmmmmsk........', '...klmmmmmeemmmmmsk.........', '...klccccessecccck..........', '...klmmmmmeemmmmk...........', '...klssssssssssk............', '....kkkkkkkkkkk.............', '............................'],
  journal: ['.kkkkkkkk.', 'kwwwwwwwwk', 'kwddddddwk', 'kwwwwwwwwk', 'kwddddwwwk', 'kwwwwwwwwk', '.kkkwwkkk.', '...kwwk...', '...kwk....', '...kk.....'],
  swap: ['......kk..', 'kkkkkkkwk.', 'kwwwwwwwwk', 'kkkkkkkwk.', '......kk..', '..kk......', '.kwkkkkkkk', 'kwwwwwwwwk', '.kwkkkkkkk', '..kk......'],
  cross: ['...kkkk...', '...kHgk...', '...kHgk...', 'kkkkHgkkkk', 'kHHHggggIk', 'kggggggIIk', 'kkkkgIkkkk', '...kgIk...', '...kgIk...', '...kkkk...'],
  swords: ['..................', '..kk..........kk..', '.kW1k........k1Wk.', '.k3W1k......k1W3k.', '..k3W1k....k1W3k..', '...k3W1k..k1W3k...', '....k3W1kk1W3k....', '.....k3Wk1W3k.....', '..k...kk1W3k...k..', '.kBk..k1W3kk..kBk.', '.kDBkk1W3kW1kkBDk.', '..kDB1W3kk3W1BDk..', '...kDB3k..k3BDk...', '..kQQDBk..kBDQQk..', '.kQQPkDBkkBDkPQQk.', 'kBBPk.kDBkDk.kPBBk', 'kBDk...kDkk...kDBk', '.kk.....kk.....kk.'],
  arrow: ['....kk....', '...kwwk...', '..kwwwwk..', '.kwwwwwwk.', 'kwwwwwwwwk', 'kkkkwwkkkk', '...kwwk...', '...kwwk...', '...kwwk...', '...kkkk...'],
  chest: ['.kkkkkkkk.', 'kQQkQQkQQk', 'kQQkQQkQQk', 'kPPkPPkPPk', 'kkkkyykkkk', 'kQQkyykQQk', 'kQQkkkkQQk', 'kQQkQQkQQk', 'kPPkPPkPPk', 'kkkkkkkkkk'],
  plus: ['..........', '...kkkk...', '...kwwk...', '.kkkwwkkk.', '.kwwwwwwk.', '.kwwwwwwk.', '.kkkwwkkk.', '...kwwk...', '...kkkk...', '..........'],
  minus: ['..........', '..........', '..........', '.kkkkkkkk.', '.kwwwwwwk.', '.kwwwwwwk.', '.kkkkkkkk.', '..........', '..........', '..........'],
  close: ['..........', '.kk....kk.', '.kwk..kwk.', '..kwkkwk..', '...kwwk...', '...kwwk...', '..kwkkwk..', '.kwk..kwk.', '.kk....kk.', '..........'],
  home: ['....kk....', '...krrk...', '..krrrrk..', '.krrrrrrk.', 'krrrrrrrrk', 'kkwwwwwwkk', '.kwwkkwwk.', '.kwwkpwwk.', '.kwwkpwwk.', '.kkkkkkkk.'],
}

// Vizinhos da mesma cor na linha viram um retângulo só.
const toRuns = (rows) => rows.flatMap((row, y) => [...row.matchAll(/([^.])\1*/g)].map((m) => ({ x: m.index, y, width: m[0].length, fill: COLORS[m[1]] })))
const RUNS = Object.fromEntries(Object.entries(ICONS).map(([name, rows]) => [name, toRuns(rows)]))

// Ao lado de um texto que já diz o que é, o ícone fica sem alt para o leitor de tela não repetir.
export default function Icon({ name, size = 20, alt }) {
  const grid = ICONS[name].length
  return (
    <svg className="ph-icon" width={size} height={size} viewBox={`0 0 ${grid} ${grid}`} shapeRendering="crispEdges" {...(alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true })}>
      {RUNS[name].map((run) => <rect key={`${run.x}-${run.y}`} height="1" {...run} />)}
    </svg>
  )
}

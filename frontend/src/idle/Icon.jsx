import { memo } from 'react'
// Arte gerada por scripts/palidle_icons.py; para mudar, edite o script e rode de novo.
import bigUrl from './icons/icons28.png'
import menuUrl from './icons/icons36.png'

// Ícones 10x10 desenhados à mão (o cartão é 28x28 e os demais detalhados, 18x18). Cada letra é uma cor da paleta; "." é transparente.
const COLORS = { k: '#1f1220', w: '#fff7ea', y: '#ffd23f', o: '#e88a2c', b: '#4fc3f7', d: '#2b7fc4', g: '#5fc46a', r: '#ef5b5b', p: '#caa27a', m: '#8a7083', l: '#b79aac', s: '#64495c', v: '#432a3a', u: '#5e3b50', c: '#8fcac4', e: '#d6f2ea', A: '#fff0a0', B: '#f2c63c', D: '#cf9222', F: '#96601a', T: '#5ce0e6', N: '#262a42', H: '#8fc46c', I: '#639f50', J: '#3f7039', P: '#5b3b31', Q: '#80584a', R: '#d3cec6', S: '#b32f45', V: '#3c57a4', W: '#ffffff', X: '#cfe0f4', Y: '#93b2dc', Z: '#5c7fd6', 1: '#eef4fa', 2: '#b4c2d6', 3: '#7886a4', 4: '#4c5878', t: '#8ff0dc', i: '#2a7672', j: '#5cbcae', K: '#4a0f4d', L: '#7a1280', M: '#a316ad', O: '#cf1fe0', U: '#f24bff', E: '#e6b3ea', n: '#5d2a56', f: '#5865f2' }
const ICONS = {
  coin: ['........kkkk......', '......kkAAAAk.....', '.....kAABDBAAk....', '....kADDDDDDBBk...', '...kADDBBBBDDBDk..', '..kADBBBFBBBDBDDk.', '.kABDBBFAFBBDBDDFk', '.kADBBFAABBDBBDDFk', 'kAADBBBFFBBDBDDDFk', 'kABDBBBBBBDBBDDDFk', 'kAADBBBBBDBBDDDFFk', 'kAADDDDDDBBDDDDFk.', '.kABBDBBBDDDDDFFk.', '..kBBBBDDDDDDFFk..', '...kDDDDDDDFFFk...', '....kDDDDFFFkk....', '.....kFFFFkk......', '......kkkk........'],
  doge: ['..k............k..', '.kBkk.kkkkkk.kkDk.', '.kBTBkABBBBBkBTDk.', '.kBTAATTTTTTBBTDk.', '..kATTNNABNNTTBk..', '.kAATNNNBBNNNTBDk.', '.kATNABNNNNABNTDk.', 'kABTNBBNNNNBBNTDDk', 'kBBNNNNNBBNNNNNDDk', 'kBBTNNNAABBNNNTDDk', 'kDBTNNBBBBBBNNTDDk', 'kFBBTNNBBBBNNTDDFk', '.kDBTTNNNNNNTTDDk.', '.kFDBBTTTTTTDDDFk.', '..kFDDDDDDDDDDFk..', '...kFFDDDDDDFFk...', '....kkFFFFFFkk....', '......kkkkkk......'],
  orb: ['......kkkkkk......', '....kkKKKKKKkk....', '...kLLLKKKKKKKk...', '..kEEMMLLKKKKKKk..', '.kEwwEMMMLLKKKKKk.', '.kEwwwMMOOMLLKKLk.', 'kEEwwEOUUUOMLLLLMk', 'kLEEEMUnnnUOLLLLMk', 'kLLMMOnnnnnOLLLLOk', 'kKLLMOnnnKnOLLLLOk', 'kKLLMMOnKKOMLLLMOk', 'kKLLLMMOOOMLLLLMOk', '.kLLLLMMMMLLLLMOk.', '.kKLLLLLLLLLLLMOk.', '..kLLLLLLLLLLMOk..', '...kLMMMMMMMOUk...', '....kkMOOUUUkk....', '......kkkkkk......'],
  news: ['...kkkk...', '...kyyk...', '...kyyk...', '...kyyk...', '...kyok...', '...kyok...', '...kkkk...', '...kyyk...', '...kyok...', '...kkkk...'],
  bag: ['......kkkkkk......', '.....kPQQPPk......', '.kkkkkPkkPkkkkkk..', 'kHHHQPHHHHHQPHHHk.', 'kHIIQPIIIIIQPIIIk.', 'kIIRQPRIIIRQPRIIk.', 'kJJRRRRJJJRRRRJJk.', '.kkkQPkkkkkQPkkk..', '.PkHQPHHHHHQPIkP..', '.PkIQPIIIIIQPIkP..', '.kHRQPRIIIRQPRJk..', 'kkHRRRRIIIRRRRJkk.', 'kHkIIIIIIIIIIIkIk.', 'kHkkkkkkkkkkkkkJk.', 'kIkHHHHHHHHHHHkJk.', 'kIkIJJJoooJJJIkJk.', 'kJkIIIIIIIIIIJkJk.', '.kkkkkkkkkkkkkkk..'],
  guild: ['..................', 'kkkkkkkkkkkkkkkkkk', 'kABBBBBBBBBBBBBBDk', 'kBkkkkkkkkkkkkkkDk', 'kBkrrrrrrSSSSSSkDk', 'kBkrArrArSASSASkDk', 'kBkrArrArSASSASkDk', 'kBkrAArAArAASASkDk', 'kBkrAAAAAAAASASkDk', 'kBkrBBBBBBBBBBSkDk', 'kBkrBwBBrrBBwBSkDk', 'kBkrBBBBBBBBBBSkDk', '.kBkrrrrrSSSSSkDk.', '.kBkrrrrrSSSSSkDk.', '..kBkrrrrSSSSkDk..', '...kBkkrrSSkkDk...', '....kkBBkkBDkk....', '......kkkkkk......'],
  friends: ['..................', '.........kkkkk....', '........kZZZZVk...', '...kkkkkZZZZZVVk..', '..kWWXXXkZZZZVVk..', '.kWWXXXXXkZZZVVk..', '.kWXXXXXYkZZZVVk..', '.kWXXXXXYkZZZVk...', '.kWXXXXXYkZZVk....', '..kXXXXYkkZZVkkk..', '...kXXYkkZZZZVVVk.', '...kXXYkkkZZZZVVVk', '.kkWXXYYYkkZZZVVVk', 'kWWXXXXXXYkZZZVVVk', 'kWXXXXXXXYYkZZVVVk', 'kWXXXXXXXXYkZZVVVk', 'kXXXXXXXXXYkZVVVVk', 'kkkkkkkkkkkkkkkkkk'],
  armor: ['..................', '...kkk......kkk...', '..k11kk....kk22k..', '.k1122kkkkkk2233k.', 'k112222kkkk222233k', 'k122221BBBB122233k', 'k1222211BB1122233k', 'k33k221122222k334k', 'kkkk221122222kkkkk', '...k221122222k....', '...k2BBBBBBDDk....', '...k221TT1222k....', '...k221TT1223k....', '...k222112233k....', '...kBBBBBBDDDk....', '...k22kk22333k....', '...k23k..k234k....', '...kkkk..kkkkk....'],
  exit: ['kkkkkkkkkkkk......', 'kQQQQQQQQQPk......', 'kQkkkkkkkkPk......', 'kQkRRkNNNkPk......', 'kQkRRRkNNkPk......', 'kQkRRRRkNkPk.kk...', 'kQkRRRRkNkPk.krk..', 'kQkRRRRkkkkkkkrrk.', 'kQkRRRRkrrrrrrrrrk', 'kQkRRBRkrrrrrrrrrk', 'kQkRRBRkkkkkkkrrk.', 'kQkRRRRkNkPk.krk..', 'kQkRRRRkNkPk.kk...', 'kQkRRRRkNkPk......', 'kQkRRRRkNkPk......', 'kQkRRRRkkkPk......', 'kkkkRRRkkkkk......', '...kkkkk..........'],
  base: ['..kkkkkkkkkkkkkk..', '.kttttttttttttttk.', '.ktiijjjiiiiiiitk.', '.ktiiiiiiijjjiitk.', '.ktjjjiiiiiiiiitk.', '.ktiiiijjjjiiiitk.', '.ktiiiiiiiiijjitk.', '.ktijjiiTTiiiiitk.', 'kkkkkkkTwwTkkkkkkk', 'k1111122222211111k', 'k2222233333322222k', 'kkNTNNkRRRRkNNTNkk', '.kNTTNRTTTTRNTTNk.', '.kNNTNRTkkTRNTNNk.', '.k2NNTRTTTTRTNN2k.', '.k2TNNkRRRRkNNT2k.', '.k3NNNNNTTNNNNN3k.', '.kZbbZZbbbbZZbbZk.'],
  card: ['............................', '.........kkkkkkkkkkkkkk.....', '.......kllllllllllllllk.....', '.......klmmmmmmmmmmmmsk.....', '.......klmmccvvvvccmmsk.....', '.......klmcevvvvvuecmsk.....', '.......klccvvvvvuuvccsk.....', '......klmvvvvvuuvvvmsk......', '......klmvvvvuuvvvvmsk......', '......klmvvvuuvvvvvmsk......', '......klmvvuuvvvvvvmsk......', '......klmvuuvvvvvvvmsk......', '.....klmvvvvvvvvvvmsk.......', '.....klmvvvvvvvvvvmsk.......', '.....klmvvvvvvvvvvmsk.......', '.....klmvvvvvvvvvvmsk.......', '.....klmvvvvvvvvvvmsk.......', '....klccvvvvvvvvccsk........', '....klmcevvvvvvecmsk........', '....klmmccvvvvccmmsk........', '....klmmmmmmmmmmmmsk........', '....klmmmmmmmmmmmmsk........', '...klmmmmmeemmmmmsk.........', '...klccccessecccck..........', '...klmmmmmeemmmmk...........', '...klssssssssssk............', '....kkkkkkkkkkk.............', '............................'],
  swap: ['......kk..', 'kkkkkkkwk.', 'kwwwwwwwwk', 'kkkkkkkwk.', '......kk..', '..kk......', '.kwkkkkkkk', 'kwwwwwwwwk', '.kwkkkkkkk', '..kk......'],
  cross: ['...kkkk...', '...kHgk...', '...kHgk...', 'kkkkHgkkkk', 'kHHHggggIk', 'kggggggIIk', 'kkkkgIkkkk', '...kgIk...', '...kgIk...', '...kkkk...'],
  swords: ['..................', '..kk..........kk..', '.kW1k........k1Wk.', '.k3W1k......k1W3k.', '..k3W1k....k1W3k..', '...k3W1k..k1W3k...', '....k3W1kk1W3k....', '.....k3Wk1W3k.....', '..k...kk1W3k...k..', '.kBk..k1W3kk..kBk.', '.kDBkk1W3kW1kkBDk.', '..kDB1W3kk3W1BDk..', '...kDB3k..k3BDk...', '..kQQDBk..kBDQQk..', '.kQQPkDBkkBDkPQQk.', 'kBBPk.kDBkDk.kPBBk', 'kBDk...kDkk...kDBk', '.kk.....kk.....kk.'],
  boss: ['.kk............kk.', 'kBk............kBk', 'kBBk.kkkkkkkk.kBBk', 'kDBBk11111111kBBDk', '.kDBk11111111kBDk.', '..kk1111111111kk..', '..k111111111111k..', '..k1kkk1111kkk1k..', '..kkkrrk11krrkkk..', '..kkrrrk11krrrkk..', '..k1kkk1kk1kkk1k..', '..k22111kk11122k..', '...k2222222222k...', '....k2k2kk2k2k....', '....k1k1kk1k1k....', '....k1k1kk1k1k....', '.....kkkkkkkk.....', '..................'],
  tower: ['..................', '..kkk.kkkkkk.kkk..', '..k12kk1221kk21k..', '..k122222222221k..', '..k222222222222k..', '..k333333333333k..', '...k1222222221k...', '...k122kkkk221k...', '...k12kyyyyk21k...', '...k12kyyyyk21k...', '...k122kkkk221k...', '...k1222222221k...', '...k1332222331k...', '...k1222222221k...', '..k122kkkkkk221k..', '..k12kPPPPPPk21k..', '.k122kPPPPPPk221k.', '.kkkkkkkkkkkkkkkk.'],
  cave: ['..................', '......kkkkkk......', '....kk333333kk....', '...k3322222333k...', '..k332222222334k..', '.k33222kkkk22334k.', '.k3222kNNNNk2234k.', 'k3222kNNNNNNk2234k', 'k322kNNNNNNNNk224k', 'k322kNNkNNNNNk234k', 'k32kNNkbkNNkNNk34k', 'k32kNNkbkNkTkNk34k', 'k32kNkTbkNkbkNk34k', 'k33kNkbbdkkbdkk34k', 'k34kNkbbdkkbdkk44k', 'k44kkkkkkkkkkkk44k', '.kkkk........kkkk.', '..................'],
  event: ['....kk....', '...kyyk...', '...kyyk...', 'kkkkyykkkk', 'kyyyAAyyok', '.kyyAAyok.', '..kyyyok..', '.kyyyyyok.', '.kyokkyok.', '.kkk..kkk.'],
  wanted: ['..................', '..kkkkkkkkkkkkkk..', '.kpwwwwwkkwwwwwpk.', '.kwwwwwwkkwwwwwwk.', '.kwrrrrrrrrrrrrwk.', '.kwrwrwrwrwrwrrwk.', '.kwrrrrrrrrrrrrwk.', '.kwwwwwkkkkwwwwwk.', '.kwwwwkvvvvkwwwwk.', '.kwwwkvvvvvvkwwwk.', '.kwwwkvppppvkwwwk.', '.kwwwkvpkpkvkwwwk.', '.kwwwkvppppvkwwwk.', '.kwwwwkvvvvkwwwwk.', '.kwwkvvvvvvvvkwwk.', '.kpwkvvvvvvvvkwpk.', '..kkkkkkkkkkkkkk..', '..................'],
  camps: ['..................', '........kkkk......', '........krrrkk....', '........krrrrrk...', '........kkkrrkk...', '........kPk.kk....', '.......kPPPk......', '......kHkkHIk.....', '......kHIkHIk.....', '.....kHHIkHIIk....', '....kHHIkkkHIIk...', '....kHHIkNkHIIk...', '...kHHIkNNNkHIIk..', '...kHHIkNNNkHIIk..', '..kHHIkNNNNNkHIIk.', '..kHHIkNNNNNkHIIk.', '.kkkkkkkkkkkkkkkkk', '..................'],
  gear: ['.......kkkk.......', '....k.k1122k.k....', '...k1kk1222kk2k...', '..k111k2222k222k..', '.k11112222222222k.', '..k112223322222k..', '.kkk2233333322kkk.', 'k112223kkkk322223k', 'k122233k..k332233k', 'k222233k..k332333k', 'k222223kkkk323333k', '.kkk2233333333kkk.', '..k222223323333k..', '.k22222222333333k.', '..k222k2233k333k..', '...k2kk2333kk3k...', '....k.k3333k.k....', '.......kkkk.......'],
  sound: ['....k.....', '...kwk....', '..kwwk.k..', 'kkwwwk..k.', 'kwwwwk.k.k', 'kwwwwk.k.k', 'kkwwwk..k.', '..kwwk.k..', '...kwk....', '....k.....'],
  pointer: ['.k........', '.kk.......', '.kwk......', '.kwwk.....', '.kwwwk....', '.kwwwwk...', '.kwwwwwk..', '.kwwkkkk..', '.kkkwk....', '....kk....'],
  screen: ['kkkkkkkkkk', 'kwwwwwwwwk', 'kwddddddwk', 'kwdwwdddwk', 'kwddddddwk', 'kwdwwwddwk', 'kwwwwwwwwk', 'kkkkkkkkkk', '...kwwk...', '..kkkkkk..'],
  gauge: ['..........', '..kkkkkk..', '.kwwwwwwk.', 'kwwggyywwk', 'kwgwwwwrwk', 'kwgwwkwrwk', 'kwwwkkwwwk', 'kwwwkkwwwk', 'kkkkkkkkkk', '..........'],
  shield: ['....kk....', '.kkkbbkkk.', '.kbbbdddk.', '.kbbbdddk.', '.kbbbdddk.', '.kbbbdddk.', '..kbbddk..', '..kbbddk..', '...kbdk...', '....kk....'],
  discord: ['ffffffffffffffffff', 'ffffffffffffffffff', 'ffffWWWffffWWWffff', 'ffWWWWWWWWWWWWWWff', 'ffWWWWWWWWWWWWWWff', 'fWWWWWWWWWWWWWWWWf', 'fWWWWWWWWWWWWWWWWf', 'fWWWWffWWWWffWWWWf', 'fWWWffffWWffffWWWf', 'fWWWffffWWffffWWWf', 'WWWWWffWWWWffWWWWW', 'WWWWWWWWWWWWWWWWWW', 'WWWWWWWWWWWWWWWWWW', 'fXWWffWWWWWWffWWXf', 'ffXXXXffffffXXXXff', 'ffffffffffffffffff', 'ffffffffffffffffff', 'ffffffffffffffffff'],
  talk: ['..........', '.kkkkkkkk.', 'kwwwwwwwwk', 'kwddddddwk', 'kwwwwwwwwk', 'kwddddwwwk', 'kwwwwwwwwk', '.kkwwkkkk.', '..kwk.....', '..kk......'],
  ticket: ['..........', '.kkkkkkkk.', '.kwwwkwwk.', '.kwwwwwwk.', '..kwwkwk..', '..kwwwwk..', '.kwwwkwwk.', '.kwwwwwwk.', '.kkkkkkkk.', '..........'],
  pvp: ['..................', '..................', '..kkkk......kkkk..', '.krrrrk.kk.kbbbbk.', 'krrrrSkkyykkdbbbbk', 'krkkkkkyyyykkkkkbk', 'krkwkwkyyyykwkwkbk', 'krkkkkkkyykkkkkkbk', '.krrSk..kk..kdbbk.', '..kkkk......kkkk..', '.kkkkkk....kkkkkk.', 'krrrrrSk..kdbbbbbk', 'krrrrrSSkkddbbbbbk', 'krrrrrSSkkddbbbbbk', 'krrrrrSSkkddbbbbbk', 'krrrrrSSkkddbbbbbk', 'kkkkkkkkkkkkkkkkkk', '..................'],
  craft: ['..kkkkkk..', '.k112233kk', '.k1122333k', '.kkkpQkkkk', '...kpQk...', '...kpQk...', '...kpQk...', '...kpQk...', '...kpQk...', '...kkkk...'],
  heat: ['....kk....', '...krk....', '..krrk.k..', '..krrkkrk.', '.krrorrrk.', '.krooorrrk', 'krroyyorrk', 'krroyyyork', '.krrywyrk.', '..kkkkkk..'],
  cold: ['...kbbk...', '.kkbeebkk.', 'kbbkbbkbbk', 'kbebbbbebk', '.kkbWWbkk.', '.kkbWWbkk.', 'kbebbbbebk', 'kbbkbbkbbk', '.kkbeebkk.', '...kbbk...'],
  sun: ['....yy....', '.y......y.', '..kkkkkk..', '.kyyyyyyk.', 'ykyyAAyyky', 'ykyyAAyyky', '.kyyyyyyk.', '..kkkkkk..', '.y......y.', '....yy....'],
  cloud: ['..........', '...kkkk...', '..kllllk..', '.kllllllkk', 'kllllllllk', 'klmlllmllk', 'kmmmmmmmmk', '.kkkkkkkk.', '..........', '..........'],
  rain: ['..kkkkkk..', '.kllllllk.', 'kllllllllk', 'kmllllllmk', '.kkkkkkkk.', '.b..b..b..', '.d..d..d..', '...b..b...', '...d..d...', '..........'],
  storm: ['..kkkkkk..', '.kmmmmmmk.', 'kmmmmmmmmk', 'ksmmmmmmsk', '.kkkyykkk.', '...yyy....', '..yyyyy...', '....yy....', '...yy.....', '...y......'],
  wind: ['..........', '....www...', '...w...w..', '.......w..', 'bbbbbbb...', '..........', 'wwwwwwww..', '........w.', '.....w..w.', '......ww..'],
  sand: ['pppppppppp', '.oooooooo.', '..pppppp..', '...oooo...', '..pppp....', '...ooo....', '....pp....', '....oo....', '.....p....', '..........'],
  bloom: ['...kkkk...', '.kkkrrkkk.', 'krrkrrkrrk', 'krrryyrrrk', '.kkryyrkk.', '.krrkkrrk.', '.krrkgkrk.', '..kk.gkk..', '....gg....', '.....g....'],
  rainbow: ['..........', '..kkkkkk..', '.krrrrrrk.', 'krryyyyrrk', 'kryggggyrk', 'kryg..gyrk', 'kryg..gyrk', 'wwww..wwww', 'wwww..wwww', '..........'],
  lucky: ['....kk....', '...kyyk...', 'kkkkyykkkk', 'kyAAyyyyyk', '.kyAyyyyk.', '..kyyyyk..', '..kyyyyk..', '.kyyyyyyk.', '.kyykkyyk.', '.kkk..kkk.'],
  phone: ['.kkkkkkkk.', '.kllllllk.', '.klbbbblk.', '.klbbbblk.', '.klbbbblk.', '.klbbbblk.', '.klbbbblk.', '.kllllllk.', '.kllkkllk.', '.kkkkkkkk.'],
  more: ['..........', '.ww.ww.ww.', '.ww.ww.ww.', '..........', '.ww.ww.ww.', '.ww.ww.ww.', '..........', '.ww.ww.ww.', '.ww.ww.ww.', '..........'],
  moon: ['...kkkk...', '..kAAk....', '.kAAk.....', 'kAAAk.....', 'kAAAk.....', 'kAAAAk...k', 'kyAAAAkkAk', '.kyAAAAAk.', '..kyyyyk..', '...kkkk...'],
  arrow: ['....kk....', '...kwwk...', '..kwwwwk..', '.kwwwwwwk.', 'kwwwwwwwwk', 'kkkkwwkkkk', '...kwwk...', '...kwwk...', '...kwwk...', '...kkkk...'],
  egg: ['...kkkk...', '..kwwwwk..', '.kwwbbwwk.', '.kwwbbwwk.', 'kwwwwwwwwk', 'kbbwwwwbwk', 'kbbwwwbbwk', 'kwwwbbwwlk', '.kwwbbwlk.', '..kkkkkk..'],
  token: ['..kkkkkk..', '.krrrrrrk.', 'krrwrrwrrk', 'krwwwwwwrk', 'krwkwwkwrk', 'krwwwwwwSk', 'krrwkkwrSk', 'krrrwwrSSk', '.kSSSSSSk.', '..kkkkkk..'],
  cabinet: ['kkkkkkkkkk', 'kyyyyyyyyk', 'kooooooook', 'k333kk333k', 'k344kk443k', 'k341kk143k', 'k341kk143k', 'k344kk443k', 'kooooooook', 'kkkkkkkkkk'],
  chest: ['.kkkkkkkk.', 'kQQkQQkQQk', 'kQQkQQkQQk', 'kPPkPPkPPk', 'kkkkyykkkk', 'kQQkyykQQk', 'kQQkkkkQQk', 'kQQkQQkQQk', 'kPPkPPkPPk', 'kkkkkkkkkk'],
  upgrade: ['....kk....', '...kttk...', '..kttggk..', '.kttggggk.', 'kttggggggk', 'kkkkggkkkk', '...kggk...', '.kkkggkkk.', '.kggggggk.', '.kkkkkkkk.'],
  gift: ['..................', '...kkkk....kkkk...', '..kAyyyk..kyyAok..', '..kykkyykkyykkok..', '..kyykkyyyykkyok..', '...kyyyyyyyyyyk...', 'kkkkkkkkkkkkkkkkkk', 'kwwrrrkyyyokrrrrSk', 'krrrrrkyyyokrrrrSk', 'kSSSSSkooookSSSSSk', 'kkkkkkkkkkkkkkkkkk', '.kwrrrkyyyokrrrSk.', '.krrrrkyyyokrrrSk.', '.krrrrkyyyokrrrSk.', '.krrrrkyyyokrrrSk.', '.krrrrkyyyokrrrSk.', '.kSSSSkooookSSSSk.', '.kkkkkkkkkkkkkkkk.'],
  plus: ['..........', '...kkkk...', '...kwwk...', '.kkkwwkkk.', '.kwwwwwwk.', '.kwwwwwwk.', '.kkkwwkkk.', '...kwwk...', '...kkkk...', '..........'],
  minus: ['..........', '..........', '..........', '.kkkkkkkk.', '.kwwwwwwk.', '.kwwwwwwk.', '.kkkkkkkk.', '..........', '..........', '..........'],
  close: ['..........', '.kk....kk.', '.kwk..kwk.', '..kwkkwk..', '...kwwk...', '...kwwk...', '..kwkkwk..', '.kwk..kwk.', '.kk....kk.', '..........'],
  person: ['...kkkk...', '..kppppk..', '..kppppk..', '..kppppk..', '...kkkk...', '..kkkkkk..', '.kbbbbbdk.', 'kbbbbbbddk', 'kbbbbbbddk', 'kkkkkkkkkk'],
  home: ['....kk....', '...krrk...', '..krrrrk..', '.krrrrrrk.', 'krrrrrrrrk', 'kkwwwwwwkk', '.kwwkkwwk.', '.kwwkpwwk.', '.kwwkpwwk.', '.kkkkkkkk.'],
}

// Vizinhos da mesma cor na linha viram um retângulo só.
const toRuns = (rows) => rows.flatMap((row, y) => [...row.matchAll(/([^.])\1*/g)].map((m) => ({ x: m.index, y, width: m[0].length, fill: COLORS[m[1]] })))
const RUNS = Object.fromEntries(Object.entries(ICONS).map(([name, rows]) => [name, toRuns(rows)]))

// Os mais detalhados são imagens: a folha de 28 pontos para os grandes (56) e a de 36 para os do menu e os menores.
const ART = ['shop', 'journal', 'map', 'book', 'help', 'playerXp', 'palXp', 'bothXp', 'cleaver', 'fright', 'loot', 'leaders', 'raid', 'thief', 'market', 'colosseum', 'champion', 'skins', 'quests']

// Ao lado de um texto que já diz o que é, o ícone fica sem alt para o leitor de tela não repetir.
export default memo(function Icon({ name, size = 20, alt }) {
  const at = ART.indexOf(name)
  if (at >= 0) {
    const big = size >= 50
    const style = { width: size, height: size, backgroundImage: `url(${big ? bigUrl : menuUrl})`, backgroundPosition: `${(at / (ART.length - 1)) * 100}% 0`, backgroundSize: `${ART.length * 100}% 100%` }
    return <span className={`ph-icon ph-icon-art${big || size === 36 ? '' : ' ph-icon-shrunk'}`} style={style} {...(alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true })} />
  }
  const grid = ICONS[name].length
  return (
    <svg className="ph-icon" width={size} height={size} viewBox={`0 0 ${grid} ${grid}`} shapeRendering="crispEdges" {...(alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true })}>
      {RUNS[name].map((run) => <rect key={`${run.x}-${run.y}`} height="1" {...run} />)}
    </svg>
  )
})

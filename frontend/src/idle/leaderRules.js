// Líderes: nove treinadores que lutam ao lado de um Pal parceiro, da pasta todos/bosses_torres. Vencê-los em ordem rende as
// chaves; com as oito, abre a última líder. Cada um volta mais forte no Difícil, e a última também no Extremo.
import { strength } from './balance.js'

export const GRADES = ['normal', 'hard', 'extreme']
export const KEYS = 8 // quantas a última líder pede

// O líder fica atrás do parceiro e, de tempos em tempos, manda ele usar um golpe. O aviso dá tempo de esquivar ou de trocar
// para um Pal que resista ao elemento. Abaixo de metade da vida as ordens vêm mais depressa.
export const ORDER = { warning: 3, every: 14, fury: 9, power: 6, dodge: 0.35 }

const split = (text) => text.split(' ')
// orders: os golpes (moves.js) que cada um manda usar no Normal e no Difícil. look: as cores do personagem (look.js), a roupa
// (dress.js) e o disfarce que é a cabeça dele. sphere: as esferas da primeira vitória. O id também é o da chave.
export const LEADERS = [
  { id: 'zoe', name: 'Zoe', species: 'grizzbolt', levels: [25, 550], trainer: 'jogadora', look: { hair: 'pink', skin: 'fair' }, sphere: 'mega', orders: ['maio1 m0qth mf342 my8zn mzevm', 'm0c0f m2a6f mvxyk mt843 mafr9 mi122 m3mcb mazpf myjik'] },
  { id: 'lily', name: 'Lily', species: 'lyleen', levels: [60, 600], trainer: 'jogadora', look: { hair: 'white', skin: 'fair' }, sphere: 'mega', orders: ['m3mcb m2evm mhgxx myfny', 'md37k m1729 mvinh m3re4 mlt5p m429h mv6mc mt1s1 mw6ls'] },
  { id: 'axel', name: 'Axel', species: 'orserk', levels: [110, 660], trainer: 'jogador', look: { hair: 'blue', skin: 'brown' }, sphere: 'giga', orders: ['ms1lv mw7g2 m8ktd mu9fi m52ac mq81r', 'm0680 mpwtt m52ac me426 mbigj mlt5p myjik mazpf'] },
  { id: 'marcus', name: 'Marcus', species: 'faleris', levels: [170, 720], trainer: 'jogador', look: { hair: 'blond', skin: 'tan' }, sphere: 'giga', orders: ['mq29v mgwlh m8m6t mqvte mmk7c ma8zg ml2v0 mivqw', 'mu7ce mmk7c mey2n mqvte mivqw m2a6f mfkfu mpwtt mm92a'] },
  { id: 'victor', name: 'Victor', species: 'shadowbeak', levels: [240, 780], trainer: 'jogador', look: { hair: 'white', skin: 'fair' }, sphere: 'hyper', orders: ['m3yqy medhl mfo9x mc62d mfo8g mw6ls mhtrn mhn1f', 'm3yqy me6k8 mfo8g m5pzu mt843 m731i mhhev mc7w9 m8j69'] },
  { id: 'saya', name: 'Saya', species: 'selyne', levels: [300, 850], trainer: 'jogadora', look: { hair: 'blue', skin: 'fair' }, sphere: 'hyper', orders: ['mbvcz manuw m32wk mvi2d m47jl mm92a m5pzu mc62d', 'm32wk mveng mm92a m47jl medhl mc62d m8j69 mhhev m731i m8jvf'] },
  { id: 'bjorn', name: 'Björn', species: 'bastigor', levels: [380, 920], trainer: 'jogador', look: { hair: 'white', skin: 'tan' }, sphere: 'ultra', orders: ['m1n12 mvpmx m8j69 m2bu9 mhhev m731i mggvc mkktu mguf5', 'm1n12 mvpmx m731i mkq94 mz3ej mt1s1 mzlrt mx9mx mguf5 mhtrn'] },
  { id: 'auri', name: 'Auri', species: 'shaolong', levels: [480, 1000], trainer: 'jogadora', look: { hair: 'blue', skin: 'fair' }, sphere: 'ultra', orders: ['m6jsu mt1s1 mogr7 mv6mc m0r4v m8hie mbigj m52ac', 'm6jsu mt1s1 mx9mx mogr7 m0r4v m8hie m9eq6 mguf5 mcjnf'] },
  { id: 'zenara', name: 'Zenara', species: 'astralym', levels: [650, 1200, 2000], trainer: 'jogadora', look: { hair: 'white', skin: 'light' }, sphere: 'legendary', orders: ['mguf5 m47jl m8hie m9eq6', 'mguf5 m47jl m8hie m9eq6'] },
].map(({ look, orders, ...leader }) => ({ ...leader, orders: orders.map(split), hat: `${leader.id}_hat`, look: { shirt: 'original', pants: 'original', ...look, head: `${leader.id}_hat`, body: `leader_${leader.id}` } }))

// Vida e dano de cada dificuldade: o primeiro líder e quanto soma a cada um depois dele.
const HOUR = 60 * 60 * 1000
const FORCE = [{ hp: 20, moreHp: 0.8, atk: 1.15, moreAtk: 0.04, seconds: 240, reward: 40 }, { hp: 29, moreHp: 0.6, atk: 1.4, moreAtk: 0.02, seconds: 300, reward: 60 }, { hp: 42, moreHp: 0, atk: 1.7, moreAtk: 0, seconds: 360, reward: 100 }]
// Além disso, a primeira vitória paga FIRST_CLEAR vezes mais moedas e XP.
const prizesOf = ({ id, sphere, hat }, grade) => [
  [{ kind: 'key', id, amount: 1 }, { kind: 'sphere', id: sphere, amount: 10 }, { kind: 'doge', amount: 2 }],
  [{ kind: 'gear', id: `${hat}_4`, amount: 1 }, { kind: 'egg', rare: true, amount: 1 }, { kind: 'doge', amount: 5 }],
  [{ kind: 'sphere', id: 'exotic', amount: 10 }, { kind: 'egg', rare: true, amount: 2 }, { kind: 'doge', amount: 15 }],
][grade].filter(({ kind }) => kind !== 'key' || id !== 'zenara')

// Um chefe para o motor. leader é a posição na lista.
const foeOf = (leader, n, grade) => {
  const { hp, moreHp, atk, moreAtk, seconds, reward } = FORCE[grade]
  return {
    key: `leader_${leader.id}${grade ? `_${GRADES[grade]}` : ''}`, group: 'leader', leader: n, grade, species: leader.species, level: leader.levels[grade],
    ...strength(leader.species, hp + n * moreHp, atk + n * moreAtk), seconds, wait: 8 * HOUR, reward, orders: leader.orders[Math.min(grade, 1)], prizes: prizesOf(leader, grade),
  }
}
export const LEADER_FOES = LEADERS.map((leader, n) => leader.levels.map((_, grade) => foeOf(leader, n, grade)))
export const leaderOfHat = (id) => LEADERS.find(({ hat }) => hat === id)

// won é { líder: quantas dificuldades já venceu }.
export const keysOf = (won) => LEADERS.slice(0, KEYS).filter(({ id }) => won?.[id] > 0).length
// O que falta para enfrentar: null, 'keys', 'before' (o líder anterior) ou 'grade' (a dificuldade anterior).
export function lockOf(won, n, grade) {
  if (grade > 0) return won[LEADERS[n].id] >= grade ? null : 'grade'
  if (n === KEYS) return keysOf(won) < KEYS ? 'keys' : null
  return n === 0 || won[LEADERS[n - 1].id] > 0 ? null : 'before'
}
export const loadLeaders = (raw) => Object.fromEntries(LEADERS.map(({ id, levels }) => [id, Math.min(levels.length, Math.max(0, Math.floor(raw?.[id]) || 0))]).filter(([, count]) => count > 0))

// Vencido, o líder pode ser capturado, com uma esfera por vitória. A chance de base de cada dificuldade é bem menor que a dos chefes
// (balance.js). O capturado vira um troféu que passeia pela base com o parceiro (guests.js).
export const GUEST_CATCH = [0.005, 0.0075, 0.01]
export const loadGuests = (raw, won) => Object.fromEntries(LEADERS.filter(({ id }) => raw?.[id] >= 1 && won[id] > 0).map(({ id }) => [id, 1]))

export const LEADER_TITLES = [{ id: 'keeper', has: (won) => keysOf(won) === KEYS }, { id: 'calamity', has: (won) => won?.zenara > 0 }]

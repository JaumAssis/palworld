// Guildas: níveis, bônus, doações, metas da semana e a bandeira. Só regras; quem guarda e confere tudo é backend/idle/guilds.js.
export const GUILD_LEVEL = 10 // nível para criar uma; para entrar, qualquer um serve
export const GUILD_COST = 50000
export const GUILD_TOP = 10 // nível máximo da guilda
export const [MEMBER, OFFICER, LEADER] = [0, 1, 2]
export const ROLES = ['member', 'officer', 'leader']
export const ABOUT_MAX = 140
export const NOTICE_MAX = 200
export const NAME_MAX = 20
export const TAG_MAX = 4
export const CHAT_MAX = 200
export const ASK_DAYS = 14 // validade de um pedido ou convite
export const LEADER_AWAY = 14 // dias sem jogar para um oficial poder assumir

// Pontos que cada nível pede. Uma guilda de 10 pessoas ativas leva meses para chegar ao último.
export const needFor = (level) => Math.round(20 * level ** 1.6) * 100
export function levelOf(points) {
  let level = 1
  let left = Math.floor(points)
  while (level < GUILD_TOP && left >= needFor(level)) {
    left -= needFor(level)
    level += 1
  }
  return { level, have: left, need: level < GUILD_TOP ? needFor(level) : 0 }
}
export const MIN_TOP = 1000 // o maior nível que uma guilda pode pedir para entrar
export const cleanMin = (raw) => (Number.isFinite(raw) ? Math.min(MIN_TOP, Math.max(0, Math.floor(raw))) : 0)
export const seatsAt = (level) => 20 + 2 * (level - 1)
export const coinBonus = (level) => level // em %, para todos os membros

// O que rende pontos.
export const KILLS_POINT = 100
export const CATCHES_POINT = 20
export const COINS_POINT = 1000
export const DONATE_DAY = 100 // pontos em doações, por pessoa e por dia
export const DONATIONS = [10, 50, 100] // em pontos

// Metas da semana. each: quanto por pessoa que estava na guilda quando a semana começou (no mínimo GOAL_PEOPLE).
export const GOAL_PEOPLE = 3
export const GOALS = [{ id: 'defeated', each: 1500 }, { id: 'captured', each: 100 }, { id: 'donated', each: 100 }]
export const GOAL_POINTS = 500 // para a guilda, uma vez por meta
export const GOAL_DOGE = 2
export const GOAL_KILLS = 200 // moedas de quantos selvagens do nível de quem recebe
export const HELPED = 0.1 // parte de um each, em qualquer meta, para poder receber
export const targetOf = ({ each }, size) => each * Math.max(GOAL_PEOPLE, size)
export const helpedIn = (mine) => GOALS.some(({ id, each }) => (mine?.[id] ?? 0) >= each * HELPED)

// A bandeira: símbolo, desenho do fundo e duas cores.
export const SYMBOLS = ['star', 'sword', 'crown', 'flame', 'drop', 'leaf', 'paw', 'skull', 'moon', 'bolt', 'heart', 'gem']
export const PATTERNS = ['plain', 'halves', 'band', 'stripes', 'quarters']
export const COLORS = ['red', 'orange', 'gold', 'green', 'teal', 'blue', 'purple', 'pink', 'gray', 'black']
export function cleanEmblem(raw) {
  const pick = (list, value) => (list.includes(value) ? value : list[0])
  return { symbol: pick(SYMBOLS, raw?.symbol), pattern: pick(PATTERNS, raw?.pattern), one: pick(COLORS, raw?.one), two: pick(COLORS, raw?.two) }
}

// Nome: letras, números e espaços. Sigla: de 2 a 4 letras ou números. Devolvem '' se não servirem.
const NAME_RE = /^[\p{L}\p{N}](?:[\p{L}\p{N} ]{1,18})[\p{L}\p{N}]$/u
const TAG_RE = /^[\p{L}\p{N}]{2,4}$/u
export function cleanName(raw) {
  const name = typeof raw === 'string' ? raw.normalize('NFC').trim().replace(/ +/g, ' ') : ''
  return NAME_RE.test(name) ? name : ''
}
export function cleanTag(raw) {
  const tag = typeof raw === 'string' ? raw.normalize('NFC').trim().toUpperCase() : ''
  return TAG_RE.test(tag) ? tag : ''
}

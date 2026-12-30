import { apiJson } from '../api'
import { SPECIES } from './balance'
import { TRAINERS } from './engine'
import { titlesOf } from './dungeonRules'
import { dressOf } from './gearRules'
import { cleanLook, cleanNick } from './look'

// Nicknames e amigos, no servidor. Os textos de erro ficam em strings.js.
const ERRORS = {
  invalid_nick: 'nickError', nick_taken: 'nickTaken', nick_set: 'nickSet', too_many_requests: 'tooFast',
  friend_unknown: 'friendUnknown', friend_self: 'friendSelf', friend_already: 'friendAlready', friend_waiting: 'friendWaiting',
  friends_full: 'friendsFull', friend_busy: 'friendBusy', request_gone: 'requestGone', not_authenticated: 'sessionEnded', not_friend: 'notFriend',
}
export const errorText = (err) => ERRORS[err.code] ?? 'offline'

const post = (path, nick) => apiJson(path, { method: 'POST', body: JSON.stringify({ nick }) })

// Guarda o nickname para esta conta. Devolve { nick } ou { error }, a chave do texto.
export async function reserveNick(raw) {
  const nick = cleanNick(raw)
  if (!nick) return { error: 'nickError' }
  try {
    return { nick: (await post('/api/idle/nick', nick)).nick }
  } catch (err) {
    return { error: errorText(err) }
  }
}

// O personagem dos outros vem do progresso deles: só passa opção conhecida. Quem está online vem primeiro.
const known = (who) => ({ ...who, trainer: TRAINERS.includes(who.trainer) ? who.trainer : TRAINERS[0], look: { ...cleanLook(who.look), ...dressOf(who.worn) } })
const toList = ({ friends, received, sent }) => ({
  received,
  sent,
  friends: friends
    .map(known)
    .sort((a, b) => b.online - a.online),
})

export const loadFriends = async () => toList(await apiJson('/api/idle/friends'))
export async function loadProfile(nick) {
  const profile = known(await apiJson(`/api/idle/friends/profile/${encodeURIComponent(nick)}`))
  const title = titlesOf(profile.dungeon).find(({ id }) => id === profile.title)?.id
  return { ...profile, title, team: profile.team.filter((pal) => Object.hasOwn(SPECIES, pal.species)) }
}
// O ranking da semana nas Masmorras: { list: [{ nick, floor, time }], mine: { place, floor, time } ou null }.
export const loadRanking = () => apiJson('/api/idle/ranking')
// action: add, accept ou remove
export const changeFriend = async (action, nick) => toList(await post(`/api/idle/friends/${action}`, nick))

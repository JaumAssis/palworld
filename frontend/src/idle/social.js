import { apiJson } from '../api'
import { TRAINERS } from './engine'
import { cleanLook, cleanNick } from './look'

// Nicknames e amigos, no servidor. Os textos de erro ficam em strings.js.
const ERRORS = {
  invalid_nick: 'nickError', nick_taken: 'nickTaken', nick_set: 'nickSet', too_many_requests: 'tooFast',
  friend_unknown: 'friendUnknown', friend_self: 'friendSelf', friend_already: 'friendAlready', friend_waiting: 'friendWaiting',
  friends_full: 'friendsFull', friend_busy: 'friendBusy', request_gone: 'requestGone', not_authenticated: 'sessionEnded',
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
const toList = ({ friends, received, sent }) => ({
  received,
  sent,
  friends: friends
    .map((friend) => ({ ...friend, trainer: TRAINERS.includes(friend.trainer) ? friend.trainer : TRAINERS[0], look: cleanLook(friend.look) }))
    .sort((a, b) => b.online - a.online),
})

export const loadFriends = async () => toList(await apiJson('/api/idle/friends'))
// action: add, accept ou remove
export const changeFriend = async (action, nick) => toList(await post(`/api/idle/friends/${action}`, nick))

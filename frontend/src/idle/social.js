import { apiJson } from '../api'
import { SPECIES } from './balance'
import { TRAINERS } from './engine'
import { earnedTitles, isSpecial } from './titleRules'
import { dressOf } from './gearRules'
import { cleanLook, cleanNick } from './look'

// Nicknames e amigos, no servidor. Os textos de erro ficam em strings.js.
const ERRORS = {
  human_needed: 'human_needed',
  invalid_nick: 'nickError', nick_taken: 'nickTaken', nick_set: 'nickSet', too_many_requests: 'tooFast',
  friend_unknown: 'friendUnknown', friend_self: 'friendSelf', friend_already: 'friendAlready', friend_waiting: 'friendWaiting',
  friends_full: 'friendsFull', friend_busy: 'friendBusy', request_gone: 'requestGone', not_authenticated: 'sessionEnded', not_friend: 'notFriend',
  ...Object.fromEntries(['arena_not_ready', 'rival_gone', 'arena_empty', 'raid_closed', 'raid_daily', 'raid_again', 'raid_shield', 'market_pal', 'market_price', 'market_full', 'market_gone', 'market_own', 'market_level', 'market_poor',
    'guild_none', 'guild_role', 'guild_full', 'guild_level', 'guild_already', 'guild_name', 'guild_tag', 'guild_name_taken', 'guild_tag_taken', 'guild_gone', 'guild_asks', 'guild_busy', 'guild_mate', 'guild_taken', 'guild_left', 'guild_leader', 'guild_confirm', 'guild_donation', 'guild_donated', 'guild_goal', 'guild_help', 'guild_claimed', 'guild_orbs', 'guild_bank', 'guild_bankDay', 'guild_squad', 'guild_min', 'guild_fight'].map((code) => [code, code])),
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
export const known = (who) => ({ ...who, trainer: TRAINERS.includes(who.trainer) ? who.trainer : TRAINERS[0], look: { ...cleanLook(who.look), ...dressOf(who.worn) } })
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
  const title = earnedTitles(profile.dungeon, profile.leaders).find(({ id }) => id === profile.title)?.id ?? (isSpecial(profile.title?.id) ? profile.title : undefined)
  return { ...profile, title, team: profile.team.filter((pal) => Object.hasOwn(SPECIES, pal.species)) }
}
// O ranking da semana nas Masmorras: { list: [{ nick, floor, time }], mine: { place, floor, time } ou null }.
export const loadRanking = () => apiJson('/api/idle/ranking')

// Invasão. Quem decide a luta é o servidor (backend/idle/arena.js): a resposta traz setup, para a tela mostrar a mesma luta.
// loadArena: { rating, wins, losses, place, ranking, duels }. As partidas do PvP estão em duels.js.
export const loadArena = () => apiJson('/api/idle/arena')
// loadFeats: quantas vitórias a pessoa já tem para cada skin, { skin: vitórias } (skins.js, winsFor).
export const loadVotes = () => apiJson('/api/idle/votes')
export const loadFeats = () => apiJson('/api/idle/feats')
// loadColosseum, a Arena da semana: { left, points, wins, losses, place, ranking, champion }. As partidas estão em drafts.js.
export const loadColosseum = () => apiJson('/api/idle/colosseum')
export async function loadRaid() {
  const state = await apiJson('/api/idle/raid')
  return { ...state, targets: state.targets.map(known) }
}
export const invade = (nick) => post('/api/idle/raid', nick)
// action: add, accept ou remove
export const changeFriend = async (action, nick) => toList(await post(`/api/idle/friends/${action}`, nick))

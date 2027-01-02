import { apiJson } from '../api'
import { CHAT_MAX, COINS_POINT, GUILD_COST } from './guildRules'
import { BANK_COINS } from './guildWarRules'
import { known } from './social'

const PATH = '/api/idle/guild'
const ANSWER_TIME = 8000
const KEPT = 50
const ERRORS = { too_many_requests: 'tooFast', guild_none: 'guild_none', guild_text: 'guild_text', banned: 'banned' }

// Os pedidos da guilda e a conversa dela. Quem confere e guarda tudo é o servidor (backend/idle/guilds.js). store e socket podem ser null
// (sem conexão).
export function createGuild(engine, store, socket) {
  const listeners = new Set()
  let talk = { messages: [], error: null }
  const setTalk = (change) => {
    talk = { ...talk, ...change }
    listeners.forEach((fn) => fn())
  }

  // Toda resposta traz a guilda inteira; o resumo vai para store, que mostra a sigla e o aviso fora da janela.
  function read(view) {
    store.setGuild({ guild: view.guild, news: view.news })
    // O relógio do aparelho pode estar errado: o servidor diz quanto falta.
    return view.full ? { ...view, full: { ...view.full, war: { ...view.full.war, next: Date.now() + view.full.war.left }, members: view.full.members.map(known) } } : view
  }
  async function request(path, options) {
    if (!store) throw new Error('offline')
    return apiJson(`${PATH}${path}`, options)
  }
  async function pay(path, body, price) {
    if (!store) throw new Error('offline')
    engine.persist()
    return read(await store.trade(`${PATH}/${path}`, body, () => {
      const undo = engine.trade(price)
      if (!undo) throw Object.assign(new Error('trade'), { code: price.orbs ? 'guild_orbs' : 'market_poor' })
      return undo
    }))
  }
  function ask(event, data = {}) {
    if (!socket?.connected) return Promise.resolve({ error: 'offline' })
    return new Promise((resolve) => {
      socket.timeout(ANSWER_TIME).emit(`guild:${event}`, data, (err, answer) => resolve(err ? { error: 'offline' } : answer))
    })
  }
  async function refresh() {
    const { messages } = await ask('here')
    if (messages) setTalk({ messages, error: null })
  }

  return {
    load: async () => read(await request('')),
    list: (query, sort = 'gp') => request(`/list?q=${encodeURIComponent(query)}&sort=${sort}`),
    war: () => request('/war'), // a última guerra
    fight: (id) => request(`/fight/${id}`), // uma luta dela, para assistir
    act: async (action, body = {}) => read(await request(`/${action}`, { method: 'POST', body: JSON.stringify(body) })),
    create: (body) => pay('create', body, { coins: -GUILD_COST }),
    donate: (points) => pay('donate', { points }, { coins: -points * COINS_POINT }),
    bank: (points, coins) => pay('bank', { points, coins }, coins ? { coins: -points * BANK_COINS } : { orbs: -points }),
    // O prêmio vai pela fila de presentes, que chega com a próxima gravação.
    async prize(goal) {
      const view = await this.act('prize', { goal })
      engine.persist()
      return view
    },
    chat: {
      subscribe(fn) {
        listeners.add(fn)
        return () => listeners.delete(fn)
      },
      getSnapshot: () => talk,
      // Também ao entrar em uma guilda ou sair dela: a conversa é outra.
      refresh,
      connect() {
        if (!socket) return undefined
        const add = (message) => setTalk({ messages: [...talk.messages, message].slice(-KEPT) })
        socket.on('connect', refresh)
        socket.on('guild:message', add)
        if (socket.connected) refresh()
        return () => {
          socket.off('connect', refresh)
          socket.off('guild:message', add)
        }
      },
      async send(raw) {
        const text = raw.trim().slice(0, CHAT_MAX)
        if (!text) return
        const { error } = await ask('say', { text })
        setTalk({ error: error ? ERRORS[error] ?? 'offline' : null })
      },
    },
  }
}

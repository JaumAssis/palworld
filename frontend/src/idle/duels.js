import { SPECIES } from './balance'
import { playSound } from './sounds'
import { known } from './social'

// O PvP visto por esta página: a fila, a preparação e a luta. Quem junta os jogadores e dá os pontos é o servidor (backend/idle/queue.js).
// socket pode ser null (sem servidor).
const ANSWER_TIME = 8000
const ERRORS = { too_many_requests: 'tooFast', arena_empty: 'arena_empty', arena_not_ready: 'arena_not_ready', duel_gone: 'duelGone', duel_busy: 'duelBusy', banned: 'banned' }

const inGame = (pals) => pals.filter((pal) => Object.hasOwn(SPECIES, pal.species))

export function createDuels(socket) {
  const listeners = new Set()
  // phase: idle, queue (procurando), match (preparação) ou fight (a luta, com o resultado). seconds: na fila, quanto já esperou; na
  // preparação, quanto falta.
  const FREE = { phase: 'idle', busy: false, seconds: 0, count: 0, match: null, fight: null }
  let state = { ...FREE, message: null }
  let clock = null

  function set(change) {
    state = { ...state, ...change }
    const ticking = state.phase === 'queue' || state.phase === 'match'
    if (ticking) clock ??= setInterval(() => set({ seconds: Math.max(0, state.seconds + (state.phase === 'queue' ? 1 : -1)) }), 1000)
    else {
      clearInterval(clock)
      clock = null
    }
    listeners.forEach((fn) => fn())
  }

  function ask(event, data = {}) {
    if (!socket?.connected) return Promise.resolve({ error: 'offline' })
    return new Promise((resolve) => {
      socket.timeout(ANSWER_TIME).emit(`duel:${event}`, data, (err, answer) => resolve(err ? { error: 'offline' } : answer))
    })
  }
  const textOf = ({ error }) => ERRORS[error] ?? 'offline'

  function prepare(match) {
    const { foe } = match
    set({ ...FREE, phase: 'match', seconds: match.left, message: null, match: { ...match, foe: { ...known(foe), pals: inGame(foe.pals) } } })
  }

  const EVENTS = {
    async connect() {
      const answer = await ask('here')
      if (answer.match) prepare(answer.match)
      else if (state.phase === 'match' || state.phase === 'queue') set({ ...FREE, message: 'duelGone' }) // a conexão caiu, e a vaga se perdeu
    },
    'duel:count': ({ count }) => { if (state.phase === 'queue') set({ count }) },
    'duel:match': (match) => {
      prepare(match)
      playSound('friend')
    },
    'duel:ready': ({ id }) => { if (state.match?.id === id) set({ match: { ...state.match, foe: { ...state.match.foe, ready: true } } }) },
    'duel:fight': (fight) => set({ ...FREE, phase: 'fight', message: null, fight }),
    'duel:off': ({ reason, queued, count, change }) => set({ ...FREE, phase: queued ? 'queue' : 'idle', count, message: reason, change }),
  }

  return {
    subscribe(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    getSnapshot: () => state,
    // Fica ouvindo o servidor. Devolve a função que para.
    connect() {
      if (!socket) return undefined
      for (const [event, fn] of Object.entries(EVENTS)) socket.on(event, fn)
      if (socket.connected) EVENTS.connect()
      return () => {
        for (const [event, fn] of Object.entries(EVENTS)) socket.off(event, fn)
        if (state.phase === 'queue') ask('leave')
        set({ ...FREE, message: null })
      }
    },
    // onSync grava o progresso antes: o servidor luta com os Pals que estão gravados.
    async join(onSync) {
      if (state.phase !== 'idle' || state.busy) return
      set({ busy: true, message: null })
      const answer = await Promise.resolve(onSync?.()).then(() => ask('join'), () => ({ error: 'offline' }))
      if (answer.error) set({ busy: false, message: textOf(answer) })
      else if (state.phase === 'idle') set({ ...FREE, phase: 'queue', count: answer.count }) // a partida pode ter chegado antes da resposta
    },
    leave() {
      if (state.phase !== 'queue') return
      ask('leave')
      set({ ...FREE, message: null })
    },
    // arena: { casa: id do Pal }, com os mesmos Pals da partida.
    async ready(arena) {
      const { match } = state
      if (!match || match.ready || state.busy) return
      set({ busy: true, message: null, match: { ...match, arena } })
      const answer = await ask('ready', { arena })
      if (state.match?.id !== match.id) return // a luta já começou
      if (answer.error) set({ busy: false, message: textOf(answer) })
      else set({ busy: false, match: { ...state.match, ready: true } })
    },
    close: () => { if (state.phase === 'fight') set({ ...FREE, message: null }) },
  }
}

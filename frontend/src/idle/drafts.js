import { playSound } from './sounds'

// A Arena vista por esta página: a fila, a escolha dos Pals, o tabuleiro e a luta. Quem decide tudo é o servidor (backend/idle/colosseum.js);
// aqui se mostra o último estado que ele mandou. socket pode ser null (sem servidor).
const ANSWER_TIME = 8000
const LATE = 30000 // com a aba escondida, a luta não anda: passado este tempo além do fim, vem só o resultado
const ERRORS = { too_many_requests: 'tooFast', arena_not_ready: 'arena_not_ready', duel_gone: 'duelGone', banned: 'banned', human_needed: 'human_needed' }

export function createDrafts(socket) {
  const listeners = new Set()
  // phase: idle, queue (procurando, há seconds), pick, place (match diz como a partida está e until, quando a fase acaba) ou fight.
  // result: a partida que acabou. played conta as partidas, para a janela buscar o ranking de novo.
  const FREE = { phase: 'idle', busy: false, seconds: 0, count: 0, match: null, until: 0, fight: null }
  let state = { ...FREE, message: null, result: null, played: 0 }
  let ticking = null
  let late = null
  let live = false

  function set(change) {
    state = { ...state, ...change }
    if (state.phase === 'queue') ticking ??= setInterval(() => set({ seconds: state.seconds + 1 }), 1000)
    else {
      clearInterval(ticking)
      ticking = null
    }
    listeners.forEach((fn) => fn())
  }

  function ask(event, data = {}) {
    if (!socket?.connected) return Promise.resolve({ error: 'offline' })
    return new Promise((resolve) => {
      socket.timeout(ANSWER_TIME).emit(`draft:${event}`, data, (err, answer) => resolve(err ? { error: 'offline' } : answer))
    })
  }

  function show(match) {
    if (!['pick', 'place'].includes(state.phase)) playSound('friend')
    set({ ...FREE, phase: match.phase, match, until: Date.now() + match.left, message: null, result: null })
  }

  // A resposta de um pedido feito na partida. Ela pode chegar depois do aviso de que a luta começou.
  function update({ error, match }) {
    if (!['pick', 'place'].includes(state.phase)) return
    if (error) set({ busy: false, message: ERRORS[error] ?? 'offline' })
    else if (match) show(match)
  }

  function finish() {
    if (state.phase !== 'fight') return
    clearTimeout(late)
    set({ ...FREE, result: state.fight, played: state.played + 1 })
  }

  const EVENTS = {
    async connect() {
      const { match, error } = await ask('here')
      if (!live || error) return
      if (match) show(match)
      else if (state.phase === 'queue') set({ ...FREE, message: 'duelGone' })
      else if (['pick', 'place'].includes(state.phase)) set({ ...FREE, message: 'draftGone', played: state.played + 1 }) // acabou enquanto a conexão estava fora
    },
    'draft:count': ({ count }) => { if (state.phase === 'queue') set({ count }) },
    'draft:match': show,
    'draft:gone': () => set({ ...FREE, message: 'draftGone' }),
    'draft:fight': (fight) => {
      set({ ...FREE, phase: 'fight', message: null, result: null, fight })
      clearTimeout(late)
      late = setTimeout(() => { if (state.fight === fight) finish() }, fight.setup.limit * 1000 + LATE)
    },
  }

  async function act(event, data) {
    if (state.busy) return
    set({ busy: true, message: null })
    update(await ask(event, data))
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
      live = true
      for (const [event, fn] of Object.entries(EVENTS)) socket.on(event, fn)
      if (socket.connected) EVENTS.connect()
      return () => {
        live = false
        for (const [event, fn] of Object.entries(EVENTS)) socket.off(event, fn)
        if (state.phase === 'queue') ask('leave')
        clearTimeout(late)
        set({ ...FREE, message: null })
      }
    },
    async join() {
      if (state.phase !== 'idle' || state.busy) return
      set({ busy: true, message: null })
      const answer = await ask('join')
      if (!live || !state.busy) return // a partida pode ter chegado antes da resposta
      if (answer.error) set({ busy: false, message: ERRORS[answer.error] ?? 'offline' })
      else if (answer.match) show(answer.match)
      else set({ ...FREE, phase: 'queue', count: answer.count })
    },
    leave() {
      if (state.phase !== 'queue') return
      ask('leave')
      set({ ...FREE, message: null })
    },
    pick: (n) => act('pick', { round: state.match.picks.length, n }),
    // O Pal muda de casa na hora; os pedidos chegam na ordem, então o último é o que fica.
    async place(cells) {
      if (state.phase !== 'place' || state.match.ready) return
      set({ match: { ...state.match, cells }, message: null })
      const answer = await ask('place', { cells })
      if (answer.error) update(answer)
    },
    ready: () => act('ready'),
    finish,
    closeResult: () => set({ result: null }),
  }
}

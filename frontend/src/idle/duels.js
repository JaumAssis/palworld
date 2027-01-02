import { getSettings, setSetting } from './preferences'
import { playSound } from './sounds'

// O PvP visto por esta página: a fila, a luta e o resultado. Quem junta os jogadores e dá os pontos é o servidor (backend/idle/queue.js).
// Achou oponente, a luta começa na hora. socket pode ser null (sem servidor).
//
// Duas escolhas ficam nas configurações deste navegador: duelAuto (depois de cada partida, entrar na fila de novo sozinho) e duelScreen
// (mostrar a luta; sem isso, só o resultado, em um aviso no celular do jogo).
const ANSWER_TIME = 8000
const REST = 20000 // entre uma partida e a próxima busca, na fila automática
const RETRY = 30000 // depois de um erro, na fila automática
const NEWS_TIME = 8000 // quanto o aviso do celular fica
const LATE = 30000 // com a aba escondida, a luta não anda: passado este tempo além do fim, vira aviso
const ERRORS = { too_many_requests: 'tooFast', arena_empty: 'arena_empty', arena_not_ready: 'arena_not_ready', duel_gone: 'duelGone', banned: 'banned', human_needed: 'human_needed', vip_needed: 'autoVip' }
const STOPS = ['arena_empty', 'banned', 'human_needed', 'vip_needed'] // tentar de novo não resolveria

export function createDuels(socket, onSync) {
  const listeners = new Set()
  // phase: idle, queue (procurando, há seconds) ou fight (a luta na tela). result: a partida que acabou de passar na tela; news: a que foi sem
  // tela. played conta as partidas, para a janela buscar o ranking de novo.
  const FREE = { phase: 'idle', busy: false, seconds: 0, count: 0, fight: null }
  let state = { ...FREE, message: null, result: null, news: null, played: 0 }
  let ticking = null
  let next = null // a próxima busca da fila automática
  let late = null
  let hide = null
  let live = false
  let held = false // na Arena (drafts.js) a fila do PvP espera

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
      socket.timeout(ANSWER_TIME).emit(`duel:${event}`, data, (err, answer) => resolve(err ? { error: 'offline' } : answer))
    })
  }

  function again(ms) {
    clearTimeout(next)
    if (live && !held && getSettings().duelAuto) next = setTimeout(join, ms)
  }

  // O servidor luta com os Pals que estão gravados, então o progresso é gravado antes.
  async function join() {
    if (state.phase !== 'idle' || state.busy) return
    if (held) {
      set({ message: 'draftFirst' })
      return
    }
    clearTimeout(next)
    set({ busy: true, message: null })
    const answer = await Promise.resolve(onSync?.()).then(() => ask('join', { auto: getSettings().duelAuto }), () => ({ error: 'offline' }))
    if (!live) return
    if (held) {
      if (!answer.error) ask('leave')
      set({ ...FREE })
    } else if (answer.error) {
      if (STOPS.includes(answer.error)) setSetting('duelAuto', false)
      set({ busy: false, message: ERRORS[answer.error] ?? 'offline' })
      again(RETRY)
    } else if (state.busy) set({ ...FREE, phase: 'queue', count: answer.count }) // a partida pode ter chegado antes da resposta
  }

  function tell(news) {
    clearTimeout(hide)
    set({ ...FREE, news, played: state.played + 1 })
    hide = setTimeout(() => set({ news: null }), NEWS_TIME)
    again(REST)
  }

  // A luta passou inteira na tela: ela fecha, e vem o resultado.
  function finish() {
    if (state.phase !== 'fight') return
    clearTimeout(late)
    set({ ...FREE, result: state.fight, played: state.played + 1 })
    again(REST)
  }

  const EVENTS = {
    async connect() {
      await ask('here')
      if (state.phase === 'queue') set({ ...FREE, message: getSettings().duelAuto ? null : 'duelGone' }) // a conexão caiu, e a vaga se perdeu
      again(1000)
    },
    'duel:count': ({ count }) => { if (state.phase === 'queue') set({ count }) },
    'duel:fight': (fight) => {
      playSound('friend')
      if (held || !getSettings().duelScreen || document.hidden) {
        tell(fight)
        return
      }
      set({ ...FREE, phase: 'fight', message: null, result: null, fight })
      clearTimeout(late)
      late = setTimeout(() => { if (state.fight === fight) tell(fight) }, fight.setup.limit * 1000 + LATE)
    },
    'duel:off': ({ reason }) => {
      setSetting('duelAuto', false)
      set({ ...FREE, message: reason })
    },
  }

  function leave() {
    clearTimeout(next)
    setSetting('duelAuto', false)
    if (state.phase === 'queue') {
      ask('leave')
      set({ ...FREE, message: null })
    }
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
        ;[next, late, hide].forEach(clearTimeout)
        set({ ...FREE, message: null })
      }
    },
    join,
    // Sair da fila também desliga a automática: senão ela voltaria sozinha.
    leave,
    setAuto(on) {
      if (!on) {
        leave()
        return
      }
      setSetting('duelAuto', true)
      if (state.phase === 'queue') ask('join', { auto: true }) // já estava esperando: só avisa o servidor, sem perder a vez
      else join()
    },
    // Sai da fila sem desligar a automática, que volta sozinha depois.
    hold(on) {
      if (held === on) return
      held = on
      if (!on) {
        set({ message: null })
        again(1000)
        return
      }
      clearTimeout(next)
      if (state.phase === 'queue') {
        ask('leave')
        set({ ...FREE, message: null })
      }
    },
    finish,
    closeResult: () => set({ result: null }),
    closeNews: () => set({ news: null }),
  }
}

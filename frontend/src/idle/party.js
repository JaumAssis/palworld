import { SPECIES, STARTERS } from './balance'
import { claimDayOf } from './missionRules'
import { playSound } from './sounds'
import { known } from './social'

// A sala de luta: quem está nela, os convites e, durante a luta em grupo, a troca do que cada um já fez. O servidor só entra quando o
// primeiro amigo é convidado: até lá, e para quem luta só, a sala existe apenas nesta página. socket pode ser null (sem servidor).
const SEND_EVERY = 400
const ANSWER_TIME = 8000
const ERRORS = { too_many_requests: 'tooFast', party_away: 'partyAway', party_busy: 'partyBusy', party_full: 'partyFull', party_gone: 'partyGone', party_closed: 'partyClosed', party_not_ready: 'partyNotReady' }

export function createParty(engine, socket) {
  const listeners = new Set()
  // room: { id, foe, started, host, members }: members são os outros, e id é null enquanto ela não está no servidor.
  let state = { room: null, invite: null, message: null, ready: false, busy: false }
  let nick = null
  let newest = null // a última sala que chegou por aviso: pode chegar antes de a resposta de um pedido ser lida
  let sent = { note: null, totals: {} } // o que o servidor já sabe

  function set(change) {
    state = { ...state, ...change }
    listeners.forEach((fn) => fn())
  }

  function ask(event, data = {}) {
    if (!socket?.connected) return Promise.resolve({ error: 'offline' })
    return new Promise((resolve) => {
      socket.timeout(ANSWER_TIME).emit(`party:${event}`, data, (err, answer) => resolve(err ? { error: 'offline' } : answer))
    })
  }
  const textOf = ({ error }) => ERRORS[error] ?? 'offline'

  const forget = (message = null) => {
    sent = { note: null, totals: {} }
    set({ room: null, ready: false, message })
  }

  const enter = (room) => apply(newest?.id === room.id ? newest : room)

  // A sala como o servidor a vê agora.
  function apply(room) {
    const others = room.members.filter((member) => member.nick !== nick)
    if (room.started) for (const { nick: who, live, gone, totals } of others) engine.partyUpdate(who, { ...live, gone, totals })
    const before = state.room?.members ?? []
    set({
      room: {
        id: room.id, foe: room.foe, started: room.started,
        host: room.members.some((member) => member.host && member.nick === nick),
        members: others.map((member) => {
          const { look, ...one } = known(member)
          const { live } = one
          return {
            ...one,
            live: { ...live, species: Object.hasOwn(SPECIES, live.species) ? live.species : STARTERS[0] },
            look: before.find(({ nick: who }) => who === one.nick)?.look ?? look, // o desenho do personagem é montado uma vez só
          }
        }),
      },
    })
  }

  function lost(message) {
    if (state.room?.started) for (const { nick: who } of state.room.members) engine.partyUpdate(who, { gone: true })
    forget(message)
  }

  function send() {
    const { room, ready } = state
    if (!room?.id || !socket.connected) return
    if (!room.started) {
      const note = { live: engine.card(), ready, why: engine.whyNot(room.foe) }
      const text = JSON.stringify(note)
      if (text === sent.note) return
      sent.note = text
      ask('state', note).then((answer) => { if (answer.error && sent.note === text) sent.note = null })
      return
    }
    const report = engine.partyReport()
    if (report) {
      const totals = Object.fromEntries(Object.entries(report.totals).filter(([key, total]) => total !== sent.totals[key]))
      const text = JSON.stringify([report.live, totals])
      if (text === sent.note) return
      sent = { note: text, totals: { ...report.totals } }
      ask('state', { live: report.live, totals }).then(({ error }) => {
        if (error === 'party_gone') lost(null)
        else if (error) sent = { note: null, totals: {} } // manda tudo de novo
      })
    } else {
      // A luta acabou para esta pessoa, e o último relato já foi.
      ask('leave')
      forget()
    }
  }

  async function hello() {
    const answer = await ask('here', { room: state.room?.id ?? null })
    if (answer.error) {
      if (state.room?.id && answer.error !== 'offline') lost(null)
      return
    }
    nick = answer.nick
    sent = { note: null, totals: {} }
    if (answer.room) apply(answer.room)
    else if (state.room?.id) lost('partyClosed')
  }

  const EVENTS = {
    connect: hello,
    'party:invited': (invite) => {
      set({ invite })
      playSound('friend')
    },
    'party:uninvited': ({ room }) => { if (state.invite?.room === room) set({ invite: null }) },
    'party:room': (room) => {
      newest = room
      if (room.id === state.room?.id) apply(room)
    },
    'party:member': ({ room, nick: who, live, totals }) => { if (room === state.room?.id) engine.partyUpdate(who, { ...live, totals }) },
    'party:closed': ({ room, reason }) => { if (room === state.room?.id) lost(ERRORS[reason]) },
    'party:start': ({ at, room }) => {
      if (room.id !== state.room?.id) return
      apply(room)
      sent = { note: null, totals: {} }
      const others = state.room.members.map(({ nick: name, trainer, look, live: { species, kind, level } }) => ({ nick: name, trainer, look, species, kind, level }))
      if (engine.fight(room.foe, { day: claimDayOf(at), others })) return
      ask('leave')
      forget(engine.whyNot(room.foe))
    },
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
      const timer = setInterval(send, SEND_EVERY)
      if (socket.connected) hello()
      return () => {
        clearInterval(timer)
        for (const [event, fn] of Object.entries(EVENTS)) socket.off(event, fn)
        if (state.room?.id) ask('leave')
        forget()
      }
    },
    // Abre a sala de uma luta. foe: ver foeOf, em partyRules.js.
    open(foe) {
      if (state.room?.id) ask('leave')
      forget()
      set({ room: { id: null, foe, started: false, host: true, members: [] } })
    },
    async invite(who) {
      if (state.busy || !state.room?.host) return false
      set({ busy: true, message: null })
      const opened = state.room
      if (!opened.id) {
        const answer = await ask('create', { foe: opened.foe })
        if (state.room !== opened) { // fechou enquanto esperava
          if (!answer.error) ask('leave')
          set({ busy: false })
          return false
        }
        if (answer.error) {
          set({ busy: false, message: textOf(answer) })
          return false
        }
        apply(answer.room)
      }
      const answer = await ask('invite', { nick: who })
      set({ busy: false, message: answer.error ? textOf(answer) : null })
      return !answer.error
    },
    async answer(accept) {
      set({ invite: null })
      const answer = await ask('answer', { accept })
      if (!accept) return
      if (answer.error) {
        set({ message: textOf(answer) })
        return
      }
      forget()
      enter(answer.room)
    },
    setReady: (ready) => set({ ready, message: null }),
    clearMessage: () => set({ message: null }),
    leave() {
      if (state.room?.id) ask('leave')
      forget()
    },
    // Começa: só, na hora; com amigos, quando o servidor avisar todos.
    async start() {
      const { room } = state
      if (!room?.host || state.busy) return
      if (room.members.length === 0) {
        if (!engine.fight(room.foe)) return
        if (room.id) ask('leave')
        forget()
        return
      }
      set({ busy: true, message: null })
      const answer = await ask('start')
      set({ busy: false, message: answer.error ? textOf(answer) : null })
    },
  }
}

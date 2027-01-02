import { SPECIES, STARTERS } from './balance'
import { claimDayOf } from './missionRules'
import { sameFight } from './partyRules'
import { playSound } from './sounds'
import { known } from './social'

// A sala de luta: quem está nela, os convites e, durante a luta em grupo, a troca do que cada um já fez. O servidor só entra quando o
// primeiro amigo é convidado: até lá, e para quem luta só, a sala existe apenas nesta página. socket pode ser null (sem servidor).
const SEND_EVERY = 400
const ANSWER_TIME = 8000
const ERRORS = { too_many_requests: 'tooFast', party_away: 'partyAway', party_busy: 'partyBusy', party_full: 'partyFull', party_gone: 'partyGone', party_closed: 'partyClosed', party_not_ready: 'partyNotReady', party_kicked: 'partyKicked', human_needed: 'human_needed', banned: 'banned' }

export function createParty(engine, socket) {
  const listeners = new Set()
  // room: { id, foe, started, open, host, members }: members são os outros, e id é null enquanto ela não está no servidor.
  // seeking: procurando uma sala aberta; only: só aceita a mesma luta, e não qualquer uma do tipo.
  let state = { room: null, invite: null, message: null, ready: false, busy: false, seeking: false, only: false }
  let entering = false // um pedido de entrar por vez
  let missed = false // abriu outra sala enquanto isso: procura de novo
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
    set({ room: null, ready: false, seeking: false, message })
  }

  const enter = (room) => apply(newest?.id === room.id ? newest : room)

  // A sala como o servidor a vê agora.
  function apply(room) {
    const others = room.members.filter((member) => member.nick !== nick)
    if (room.started) for (const { nick: who, live, gone, totals } of others) engine.partyUpdate(who, { ...live, gone, totals })
    const before = state.room?.members ?? []
    set({
      seeking: state.seeking && others.length === 0 && !room.started,
      room: {
        id: room.id, foe: room.foe, started: room.started, open: room.open === true,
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

  // A sala deste jogador, criada no servidor se ainda não está lá. null se não deu ou se ele saiu enquanto esperava.
  async function ensure() {
    const opened = state.room
    if (!opened?.host) return null
    if (opened.id) return opened
    const answer = await ask('create', { foe: opened.foe })
    if (state.room !== opened) {
      if (!answer.error) ask('leave')
      return null
    }
    if (answer.error) {
      set({ message: textOf(answer) })
      return null
    }
    apply(answer.room)
    return state.room
  }

  // Tenta entrar em uma das salas abertas: primeiro a da mesma luta, depois a mais cheia. Outro pode ter pegado a vaga antes.
  async function tryEnter(rooms) {
    if (!state.seeking) return
    if (entering) {
      missed = true
      return
    }
    entering = true
    const { foe } = state.room
    const fits = rooms.filter((one) => !engine.whyNot(one.foe) && (!state.only || sameFight(one.foe, foe)))
      .sort((a, b) => sameFight(b.foe, foe) - sameFight(a.foe, foe) || b.size - a.size)
    for (const { id } of fits) {
      if (!state.seeking) break
      const answer = await ask('enter', { room: id })
      if (!answer.error) {
        if (state.room) {
          forget()
          enter(answer.room)
          playSound('friend')
        } else ask('leave') // desistiu enquanto esperava
        break
      }
      if (answer.error !== 'party_gone') break
    }
    entering = false
    if (missed && state.seeking) {
      missed = false
      seek()
    }
  }

  async function seek() {
    const answer = await ask('find', { which: state.room.foe.which })
    if (!state.seeking) return
    if (answer.error) set({ seeking: false, message: textOf(answer) })
    else tryEnter(answer.rooms)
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
    if (state.seeking) seek() // a busca se perde quando a conexão cai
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
    'party:opened': (room) => tryEnter([room]),
    'party:closed': ({ room, reason }) => { if (room === state.room?.id) lost(ERRORS[reason]) },
    'party:start': ({ at, room }) => {
      if (room.id !== state.room?.id) return
      apply(room)
      sent = { note: null, totals: {} }
      const others = state.room.members.map(({ nick: name, trainer, look, live: { species, kind, skin, level } }) => ({ nick: name, trainer, look, species, kind, skin, level }))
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
      set({ room: { id: null, foe, started: false, open: false, host: true, members: [] } })
    },
    async invite(who) {
      if (state.busy || !state.room?.host) return false
      set({ busy: true, message: null })
      if (!await ensure()) {
        set({ busy: false })
        return false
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
    // Abre a sala para quem procura uma, ou fecha de novo.
    async setOpen(open) {
      if (state.busy || !state.room?.host) return
      set({ busy: true, message: null })
      const room = await ensure()
      const answer = room && await ask('open', { open })
      set({ busy: false, ...(!open && { seeking: false }) })
      if (answer?.error) set({ message: textOf(answer) })
      else if (answer && state.room?.id === room.id) apply(answer.room)
    },
    // Procura uma sala aberta. A própria também abre, para duas pessoas procurando se encontrarem.
    async find() {
      if (state.busy || state.seeking || !state.room?.host || state.room.members.length > 0) return
      await this.setOpen(true)
      if (!state.room?.open || state.room.members.length > 0) return
      set({ seeking: true })
      seek()
    },
    stopFinding() {
      if (!state.seeking) return
      set({ seeking: false })
      ask('stop')
    },
    setOnly(only) {
      set({ only })
      if (state.seeking && !only) seek()
    },
    async kick(who) {
      if (state.busy || !state.room?.host) return
      set({ busy: true, message: null })
      const answer = await ask('kick', { nick: who })
      set({ busy: false, message: answer.error ? textOf(answer) : null })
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

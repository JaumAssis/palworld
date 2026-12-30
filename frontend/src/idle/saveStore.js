import { apiJson } from '../api'

// Progresso guardado na conta, no servidor. O motor lê e grava aqui como se fosse o localStorage;
// os envios saem agrupados, no máximo um por segundo.
// Formato do progresso, igual ao SAVE_VERSION de backend/idle/routes.js. Se não baterem, ninguém grava:
// uma página antiga apagaria os campos que não conhece.
const SAVE_VERSION = 3
const SEND_AFTER = 1000
const RETRY_AFTER = 5000
const KEEPALIVE_MAX = 60000 // o navegador recusa keepalive acima de 64 KB

let last = Promise.resolve() // a abertura espera o último envio, para nunca ler progresso velho

function createStore(save, session, nick) {
  let data = JSON.stringify(save)
  let needsNick = !nick && (save?.active ?? null) !== null // já joga, mas está sem nickname: escolhe antes de abrir o jogo
  let requests = 0 // convites de amizade esperando resposta
  let answers = 0 // respostas do suporte ainda não lidas
  let status = 'ok' // ok | offline (tentando de novo) | taken (aberto em outro lugar) | outdated (página antiga) | out (sessão expirou) | banned | reset (o admin reiniciou a conta)
  let banReason = ''
  let onGifts = null
  let dirty = false
  let sending = null
  let timer = null
  const listeners = new Set()

  const ended = () => status !== 'ok' && status !== 'offline'

  function setStatus(next) {
    if (next === status) return
    status = next
    listeners.forEach((fn) => fn())
  }

  function setRequests(next) {
    if (next === requests) return
    requests = next
    listeners.forEach((fn) => fn())
  }

  function setAnswers(next) {
    if (next === answers) return
    answers = next
    listeners.forEach((fn) => fn())
  }

  function schedule(ms) {
    timer ??= setTimeout(send, ms)
  }

  async function request() {
    try {
      // keepalive: o envio termina mesmo se a aba estiver fechando.
      const body = `{"version":${SAVE_VERSION},"session":${JSON.stringify(session)},"save":${data}}`
      const { gifts, requests: waiting = 0, answers: replies = 0 } = await apiJson('/api/idle/save', { method: 'PUT', body, keepalive: body.length < KEEPALIVE_MAX })
      if (!ended()) setStatus('ok')
      setRequests(waiting)
      setAnswers(replies)
      if (gifts?.length) onGifts?.(gifts) // sem ninguém ouvindo, o servidor manda de novo na próxima
    } catch (err) {
      if (err.code === 'banned') {
        banReason = err.reason
        setStatus('banned')
      } else if (err.code === 'outdated' || err.code === 'reset') setStatus(err.code)
      else if (err.status === 409) setStatus('taken')
      else if (err.status === 401) setStatus('out')
      else if (!ended()) {
        dirty = true
        setStatus('offline')
      }
    }
  }

  function send() {
    clearTimeout(timer)
    timer = null
    if (!dirty || ended()) return sending
    dirty = false
    const current = request().then(() => {
      if (sending === current) sending = null
      if (dirty && !ended()) schedule(status === 'offline' ? RETRY_AFTER : SEND_AFTER)
    })
    sending = current
    last = current
    return current
  }

  return {
    getItem: () => data,
    setItem(_key, value) {
      data = value
      dirty = true
      if (!ended() && !sending) schedule(SEND_AFTER)
    },
    send,
    // Antes de sair da conta: só segue quando o progresso estiver salvo.
    async flush() {
      await send()
      if (status === 'offline') throw new Error('offline')
    },
    getStatus: () => status,
    getBanReason: () => banReason,
    getRequests: () => requests,
    setRequests,
    getAnswers: () => answers,
    readAnswers: () => setAnswers(0),
    getNick: () => nick,
    needsNick: () => needsNick,
    setNick(next) {
      needsNick = false
      data = JSON.stringify({ ...JSON.parse(data), nick: next })
      listeners.forEach((fn) => fn())
    },
    // Presentes do admin chegam na resposta de cada gravação.
    listenGifts(fn) {
      onGifts = fn
      return () => { onGifts = null }
    },
    subscribe(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
  }
}

export function openStore() {
  const opening = last.catch(() => {}).then(() => apiJson('/api/idle/open', { method: 'POST' }))
  last = opening
  return opening.then(({ save, session, version, nick }) => {
    if (version !== SAVE_VERSION) throw Object.assign(new Error('outdated'), { code: 'outdated' })
    // Sobra de quando o progresso ficava no navegador, sem dono: qualquer conta o veria.
    try {
      localStorage.removeItem('palidle.save.v1')
    } catch {
      // Armazenamento bloqueado: não há o que limpar.
    }
    return createStore(save, session, nick)
  })
}

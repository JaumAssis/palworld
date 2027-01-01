import { apiJson } from '../api'
import { readBonuses, sameBonuses } from './serverBonus'
import { setSpecialTitles } from './specialTitles'

// Progresso guardado na conta, no servidor. O motor lê e grava aqui como se fosse o localStorage;
// os envios saem agrupados, no máximo um por segundo.
// Formato do progresso, igual ao SAVE_VERSION de backend/idle/routes.js. Se não baterem, ninguém grava:
// uma página antiga apagaria os campos que não conhece.
const SAVE_VERSION = 3
const SEND_AFTER = 1000
const RETRY_AFTER = 5000
const PAL_WAIT = 0.4 // ms a mais entre os envios por Pal no depósito: conferir 10 mil dá trabalho ao servidor
const ZIP_FROM = 60000 // daqui em diante o envio vai compactado; o servidor recusa acima de 1 MB
const TRADE_TIME = 10000 // quanto esperar a resposta de um negócio no mercado
const KEEPALIVE_MAX = 60000 // o navegador recusa keepalive acima de 64 KB

// O que mudou no depósito desde before. As listas trocam o objeto do Pal que muda, então basta comparar as referências.
function boxChanges(before, box) {
  const old = new Map(before.map((pal) => [pal.id, pal]))
  const put = box.filter((pal) => old.get(pal.id) !== pal)
  box.forEach((pal) => old.delete(pal.id))
  return { put, out: [...old.keys()], count: box.length }
}

async function packed(text) {
  if (text.length < ZIP_FROM || typeof CompressionStream === 'undefined') return { body: text }
  const body = await new Response(new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()
  return { body, headers: { 'Content-Encoding': 'gzip' } }
}

// O jogo segue o relógio do servidor: com o do aparelho errado, o dia das missões não bateria e nada seria gravado.
let skew = 0
const SKEW_FROM = 5000 // menos que isto é só a demora da resposta
const clock = () => Date.now() + skew
function setClock(now) {
  if (Number.isFinite(now) && Math.abs(now - clock()) > SKEW_FROM) skew = now - Date.now()
}

// A versão do jogo com que esta página abriu, e a que está no ar agora.
let pageBuild = null
let liveBuild = null
function setBuild(build) {
  if (!build) return
  pageBuild ??= build
  liveBuild = build
}
const isStale = () => liveBuild !== pageBuild

// Depois de uma recusa o jogo reabre sozinho. Se elas se repetem, espera mais entre uma e outra.
const refusals = []
const REFUSALS_IN = 10 * 60 * 1000
function noteRefusal() {
  refusals.push(Date.now())
  while (refusals[0] < Date.now() - REFUSALS_IN) refusals.shift()
}

let last = Promise.resolve() // a abertura espera o último envio, para nunca ler progresso velho

const NO_GUILD = { guild: null, news: 0 }

function createStore(save, session, nick, first, firstGuild = NO_GUILD, firstBonuses = [], firstVote = null, firstVoteCount = 0, firstPvp = null) {
  let data = JSON.stringify(save)
  let needsNick = !nick && (save?.active ?? null) !== null // já joga, mas está sem nickname: escolhe antes de abrir o jogo
  let box = null // o depósito como o motor o tem; null antes da primeira gravação
  let savedBox = null // o que o servidor já tem; null quando é preciso mandar tudo
  let requests = 0 // convites de amizade esperando resposta
  let online = first // quantas pessoas estão com o jogo aberto
  let guild = firstGuild // { guild: { id, name, tag, emblem, level } ou null, news: convites, pedidos e prêmios esperando }
  let bonuses = readBonuses(firstBonuses, clock()) // os do servidor, valendo ou para começar
  let vote = firstVote // quando o voto no IdleHub volta a dar prêmio; 0: já dá; null: votar não está ligado
  let voteCount = firstVoteCount // votos já contados para o próximo Orbe
  let pvp = firstPvp // as lutas contra outros jogadores hoje e na semana, para as missões: { day, week, daily: { kind: n }, weekly }
  let check = false // o servidor pediu o teste de humano
  let answers = 0 // respostas do suporte ainda não lidas
  let status = 'ok' // ok | offline (tentando de novo) | taken (aberto em outro lugar) | outdated (página antiga) | out (sessão expirou) | banned | reset (o admin reiniciou a conta) | changed (o admin mudou um nível) | refused (o servidor não aceitou o que foi ganho; vale o último progresso aceito)
  let banReason = ''
  let onGifts = null
  let dirty = false
  let sending = null
  let trading = false // enquanto um negócio está no servidor, nada é gravado: o progresso muda dos dois lados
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

  function setOnline(next) {
    if (next === online) return
    online = next
    listeners.forEach((fn) => fn())
  }

  function setGuild(next) {
    if (JSON.stringify(next) === JSON.stringify(guild)) return
    guild = next
    listeners.forEach((fn) => fn())
  }

  function setBonuses(list) {
    const next = readBonuses(list, clock())
    if (sameBonuses(next, bonuses)) return
    bonuses = next
    listeners.forEach((fn) => fn())
  }

  function setVote(next, count) {
    if (next === vote && count === voteCount) return
    vote = next
    voteCount = count
    listeners.forEach((fn) => fn())
  }

  function setPvp(next) {
    if (!next || JSON.stringify(next) === JSON.stringify(pvp)) return
    pvp = next
    listeners.forEach((fn) => fn())
  }

  function setCheck(next) {
    if (next === check) return
    check = next
    listeners.forEach((fn) => fn())
  }

  function setAnswers(next) {
    if (next === answers) return
    answers = next
    listeners.forEach((fn) => fn())
  }

  const wait = () => SEND_AFTER + (box?.length ?? 0) * PAL_WAIT
  const withoutBox = () => `${data.slice(0, data.lastIndexOf(',"box":['))}}`

  function schedule(ms) {
    timer ??= setTimeout(send, ms)
  }

  async function request() {
    const sent = box
    try {
      const head = `{"version":${SAVE_VERSION},"build":${JSON.stringify(pageBuild)},"session":${JSON.stringify(session)}`
      const text = savedBox && sent ? `${head},"save":${withoutBox()},"box":${JSON.stringify(boxChanges(savedBox, sent))}}` : `${head},"save":${data}}`
      const { body, headers } = text.length < ZIP_FROM ? { body: text } : await packed(text)
      // keepalive: o envio termina mesmo se a aba estiver fechando.
      const { parts, gifts, requests: waiting = 0, answers: replies = 0, online: people = online, guild: card = guild, titles, bonuses: events = [], vote: voteNext = null, voteCount: votesNow = 0, pvp: fights = null, check: asked = false, now, build } = await apiJson('/api/idle/save', { method: 'PUT', body, headers, keepalive: (body.byteLength ?? body.length) < KEEPALIVE_MAX })
      setClock(now)
      setBuild(build)
      savedBox = parts ? sent : null
      if (!ended()) setStatus('ok')
      setRequests(waiting)
      setAnswers(replies)
      setCheck(asked)
      setGuild(card)
      setBonuses(events)
      setVote(voteNext, votesNow)
      setPvp(fights)
      setSpecialTitles(titles)
      setOnline(people)
      if (gifts?.length) onGifts?.(gifts) // sem ninguém ouvindo, o servidor manda de novo na próxima
    } catch (err) {
      if (err.code === 'resync') { // as mudanças não bateram com o que está lá: manda o depósito inteiro
        savedBox = null
        dirty = true
      } else if (err.code === 'banned') {
        banReason = err.reason
        setStatus('banned')
      } else if (['outdated', 'reset', 'changed', 'refused'].includes(err.code)) {
        if (err.code === 'refused') noteRefusal()
        setStatus(err.code)
      }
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
    if (!dirty || ended() || trading) return sending
    dirty = false
    const current = request().then(() => {
      if (sending === current) sending = null
      if (dirty && !ended()) schedule(status === 'offline' ? RETRY_AFTER : wait())
    })
    sending = current
    last = current
    return current
  }

  return {
    getItem: () => data,
    // pals é a lista do depósito, que também está em value; "box" é sempre o último campo (engine.js, saveText).
    setItem(_key, value, pals = null) {
      data = value
      box = pals
      dirty = true
      if (!ended() && !sending) schedule(wait())
    },
    send,
    // Antes de sair da conta: só segue quando o progresso estiver salvo.
    async flush() {
      await send()
      if (status === 'offline') throw new Error('offline')
    },
    // Um pedido que muda o progresso no servidor (backend/idle/market.js e guilds.js). Grava o que falta, aplica a mudança aqui com change e, se o
    // servidor recusar, desfaz. change devolve a função que desfaz, ou lança um erro se não der.
    async trade(path, body, change) {
      if (trading) throw Object.assign(new Error('busy'), { code: 'too_many_requests' })
      while (dirty || sending) {
        await send()
        if (status !== 'ok') throw new Error('offline')
      }
      if (trading) throw Object.assign(new Error('busy'), { code: 'too_many_requests' })
      trading = true
      let undo = null
      try {
        undo = change()
        return await apiJson(path, { method: 'POST', body: JSON.stringify({ ...body, session }), signal: AbortSignal.timeout(TRADE_TIME) })
      } catch (err) {
        undo?.()
        throw err
      } finally {
        trading = false
        if (dirty && !ended()) schedule(0)
      }
    },
    clock,
    isStale,
    // Quanto esperar, em ms, para reabrir depois de uma recusa.
    getPause: () => (refusals.length > 2 ? 60 * 1000 : 1500),
    getStatus: () => status,
    getBanReason: () => banReason,
    getRequests: () => requests,
    setRequests,
    getOnline: () => online,
    getGuild: () => guild,
    setGuild,
    getBonuses: () => bonuses,
    getVote: () => vote,
    getVoteCount: () => voteCount,
    getPvp: () => pvp,
    getCheck: () => check,
    setCheck,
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
  return opening.then(({ save, session, version, nick, online = 1, guild, titles = [], bonuses = [], vote, voteCount, pvp, now, build }) => {
    if (version !== SAVE_VERSION) throw Object.assign(new Error('outdated'), { code: 'outdated' })
    setClock(now)
    setBuild(build)
    // Sobra de quando o progresso ficava no navegador, sem dono: qualquer conta o veria.
    try {
      localStorage.removeItem('palidle.save.v1')
    } catch {
      // Armazenamento bloqueado: não há o que limpar.
    }
    setSpecialTitles(titles)
    return createStore(save, session, nick, online, guild, bonuses, vote, voteCount, pvp)
  })
}

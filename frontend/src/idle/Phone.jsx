import { Fragment, useEffect, useRef, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { useLanguage } from '../i18n/LanguageContext'
import { useLobbyChat } from '../live/LiveContext'
import { AUTOMATIONS, CAPTURE_EVENTS } from './engine'
import { PAL_NAMES, useIdleText } from './strings'
import Icon from './Icon'
import PixelText from './PixelText'
import Settings from './Settings'
import SphereIcon from './SphereIcon'

const AUTOMATION_ICONS = { restock: 'shop', autoUpgrade: 'attack' }
const LOG_TABS = {
  all: () => true,
  captures: (m) => CAPTURE_EVENTS.includes(m.key),
  combat: (m) => m.key === 'defeated' || m.key === 'fainted' || m.key === 'levelUp',
}
const TABS = ['chat', ...Object.keys(LOG_TABS)]
const MAX_MESSAGE = 200 // mesmo limite do servidor

const clock = (at) => new Date(at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

function Clock() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 5000)
    return () => clearInterval(timer)
  }, [])
  return <time>{clock(now)}</time>
}

function Automations({ engine, game }) {
  const { t } = useIdleText()
  return (
    <div className="ph-autos">
      {AUTOMATIONS.map((key) => (
        <button key={key} role="switch" aria-checked={game[key]} onClick={() => engine.toggle(key)}>
          {key === 'auto' ? <SphereIcon id={game.sphere} size={24} /> : <Icon name={AUTOMATION_ICONS[key]} />}
          <span>{t(key)}<small>{t(`${key}Hint`)}</small></span>
          <i aria-hidden="true" />
        </button>
      ))}
    </div>
  )
}

// Horário da última mensagem lida. Fica no navegador para a linha de não lidas valer depois de
// fechar a página; é só um número, sem dado de quem usa.
const CHAT_READ_KEY = 'palidle.chatRead.v1'
function loadChatRead() {
  try {
    const at = Number(localStorage.getItem(CHAT_READ_KEY))
    if (at > 0 && at <= Date.now()) return at
  } catch {
    // Armazenamento bloqueado: começa do zero.
  }
  return Date.now()
}
function saveChatRead(at) {
  try {
    localStorage.setItem(CHAT_READ_KEY, String(at))
  } catch {
    // Sem armazenamento, a marca vale só até fechar a página.
  }
}

// De quais abas a pessoa quer ser avisada.
const ALERTS_KEY = 'palidle.alerts.v1'
function loadAlerts() {
  let saved = null
  try {
    saved = JSON.parse(localStorage.getItem(ALERTS_KEY))
  } catch {
    // Bloqueado ou inválido: todos ligados.
  }
  return Object.fromEntries(['chat', 'captures', 'combat'].map((id) => [id, saved?.[id] !== false]))
}

const isNew = (m, user, readAt) => m.ts > readAt && m.author !== user.username

function UnreadLine({ children }) {
  return <li className="ph-unread"><span>{children}</span></li>
}

// Chat do site (mesma sala do lobby de partidas). O servidor exige login e valida cada mensagem.
// Abre na linha de não lidas; readAt é até onde a pessoa tinha lido quando saiu.
function Chat({ readAt }) {
  const { t } = useIdleText()
  const { t: site } = useLanguage()
  const { user } = useAuth()
  const { messages, chatError, sendMessage } = useLobbyChat()
  const [text, setText] = useState('')
  // O que chega com o chat aberto já está sendo lido: a linha só conta o que veio antes de abrir.
  const [openedAt] = useState(() => messages.at(-1)?.ts ?? 0)
  const listRef = useRef(null)
  const placedRef = useRef(false)
  const atEndRef = useRef(true)
  const last = messages.at(-1)

  useEffect(() => {
    const list = listRef.current
    if (!list || !last) return
    const line = placedRef.current ? null : list.querySelector('.ph-unread')
    if (line) list.scrollTop = line.offsetTop - 8
    else if (atEndRef.current) list.scrollTop = list.scrollHeight
    placedRef.current = true
    atEndRef.current = list.scrollHeight - list.scrollTop - list.clientHeight < 24
  }, [last])

  useEffect(() => {
    if (!last) return undefined
    const markRead = () => saveChatRead(last.ts)
    window.addEventListener('pagehide', markRead)
    return () => window.removeEventListener('pagehide', markRead)
  }, [last])

  const unread = messages.filter((m) => m.ts <= openedAt && isNew(m, user, readAt))

  function handleSubmit(e) {
    e.preventDefault()
    if (!text.trim()) return
    atEndRef.current = true
    sendMessage(text)
    setText('')
  }

  function handleScroll(e) {
    const { scrollHeight, scrollTop, clientHeight } = e.currentTarget
    atEndRef.current = scrollHeight - scrollTop - clientHeight < 24
  }

  return (
    <>
      <ul ref={listRef} className="ph-scroll ph-messages" onScroll={handleScroll}>
        {messages.length === 0 && <li>{site('lobbyChatEmpty')}</li>}
        {messages.map((m) => (
          <Fragment key={`${m.ts}-${m.playerId}`}>
            {m === unread[0] && <UnreadLine>{unread.length} {t(unread.length === 1 ? 'unreadOne' : 'unreadMany')}</UnreadLine>}
            <li className={m.author === user.username ? 'ph-mine' : undefined}>
              <small>{m.author} · {clock(m.ts)}</small>{m.text}
            </li>
          </Fragment>
        ))}
      </ul>
      {chatError && <p className="ph-chat-error" role="alert">{chatError}</p>}
      <form className="ph-chat-form" onSubmit={handleSubmit}>
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={MAX_MESSAGE} autoComplete="off" placeholder={site('lobbyChatPlaceholder')} aria-label={site('lobbyChatPlaceholder')} />
        <button className="ph-btn">{site('lobbyChatSend')}</button>
      </form>
      <small className="ph-chat-note">{t('chatNote')}</small>
    </>
  )
}

// Lista de eventos, do mais novo para o mais antigo: as novidades ficam acima da linha.
function EventList({ log, nick, tab, readId }) {
  const { t } = useIdleText()
  const [openedId] = useState(() => log.at(-1)?.id ?? 0)
  const entries = log.filter(LOG_TABS[tab]).reverse()
  const hasNews = entries.some((m) => m.id > readId && m.id <= openedId && m.key !== 'defeated')
  const firstRead = hasNews ? entries.find((m) => m.id <= readId) : undefined
  return (
    <ul className="ph-scroll ph-log">
      {entries.length === 0 && <li>{t('emptyLog')}</li>}
      {entries.map((m) => (
        <Fragment key={m.id}>
          {m === firstRead && <UnreadLine>{t('newAbove')}</UnreadLine>}
          <li className={`ph-log-${m.key}`}>
            <time>{clock(m.at)}</time> <strong>{PAL_NAMES[m.species] ?? (nick || t(m.species))}</strong> {t(`msg_${m.key}`)} {m.value}
          </li>
        </Fragment>
      ))}
    </ul>
  )
}

function Badge({ count }) {
  const { t } = useIdleText()
  return count > 0 && <b className="ph-badge">+{Math.min(99, count)}<span className="ph-sr"> {t('unread')}</span></b>
}

function Journal({ game, tab, onTab, seen, unread }) {
  const { t } = useIdleText()
  return (
    <>
      <div className="ph-tabs">
        {TABS.map((id) => (
          <button key={id} className="ph-btn" aria-pressed={id === tab} onClick={() => onTab(id)}>
            {t(id)}
            {/* A aba aberta está sendo lida; Tudo mostra também capturas e combate. */}
            {id !== tab && !(tab === 'all' && id !== 'chat') && <Badge count={unread[id]} />}
          </button>
        ))}
      </div>
      {tab === 'chat' ? <Chat readAt={seen.chat} /> : <EventList key={tab} log={game.log} nick={game.nick} tab={tab} readId={seen.ids[tab]} />}
    </>
  )
}

// Um app novo no celular é só uma linha aqui. Sem Content, ele abre uma janela por cima do mapa.
const APPS = {
  automations: { icon: 'card', size: 56, Content: Automations },
  journal: { icon: 'journal', Content: Journal },
  shop: { icon: 'shop' },
  settings: { icon: 'gear', Content: Settings },
}

export default function Phone({ engine, game, onShop }) {
  const { t } = useIdleText()
  const [open, setOpen] = useState(null)
  const [tab, setTab] = useState(TABS[0])
  const { user } = useAuth()
  const { messages } = useLobbyChat()
  // Até onde cada aba foi lida. Só muda ao sair da aba, para a linha de não lidas não andar.
  const [seen, setSeen] = useState(() => ({ chat: loadChatRead(), notices: game.notices, ids: { all: 0, captures: 0, combat: 0 } }))
  const [alerts, setAlerts] = useState(loadAlerts)
  const Content = APPS[open]?.Content

  const newMessages = alerts.chat ? messages.filter((m) => isNew(m, user, seen.chat)) : []
  const unread = {
    chat: newMessages.length,
    captures: alerts.captures ? game.notices.captures - seen.notices.captures : 0,
    combat: alerts.combat ? game.notices.combat - seen.notices.combat : 0,
  }
  const appUnread = { journal: unread.chat + unread.captures + unread.combat }

  // A novidade mais recente, seja do chat ou da caçada.
  const event = game.log.findLast((m) => m.key !== 'defeated' && alerts[LOG_TABS.captures(m) ? 'captures' : 'combat'])
  const message = newMessages.at(-1)
  let news = null
  if (message && message.ts >= (event?.at ?? 0)) news = { tab: 'chat', at: message.ts, text: `${message.author}: ${message.text}` }
  else if (event) news = { tab: LOG_TABS.captures(event) ? 'captures' : 'combat', at: event.at, text: `${PAL_NAMES[event.species] ?? (game.nick || t(event.species))} ${t(`msg_${event.key}`)} ${event.value ?? ''}` }

  function markTabRead() {
    if (tab === 'chat') {
      const at = messages.at(-1)?.ts
      if (!at) return
      saveChatRead(at)
      setSeen({ ...seen, chat: at })
      return
    }
    const id = game.log.at(-1)?.id ?? 0
    const kinds = tab === 'all' ? ['captures', 'combat'] : [tab]
    const next = { ...seen, notices: { ...seen.notices }, ids: { ...seen.ids, [tab]: id } }
    for (const kind of kinds) {
      next.notices[kind] = game.notices[kind]
      next.ids[kind] = id
    }
    setSeen(next)
  }

  function toggleAlert(id) {
    const next = { ...alerts, [id]: !alerts[id] }
    setAlerts(next)
    try {
      localStorage.setItem(ALERTS_KEY, JSON.stringify(next))
    } catch {
      // Sem armazenamento, a escolha vale só até fechar a página.
    }
  }

  function openApp(id, firstTab = TABS[0]) {
    setTab(firstTab)
    setOpen(id)
  }

  function changeTab(id) {
    if (id === tab) return
    markTabRead()
    setTab(id)
  }

  function goHome() {
    if (open === 'journal') markTabRead()
    setOpen(null)
  }

  return (
    <section className="ph-phone" aria-label={t('phone')}>
      <div className="ph-status"><Clock /><span aria-hidden="true"><i /><i /><i /><i /></span></div>
      {Content ? (
        <div className="ph-app">
          <h2><button className="ph-back" onClick={goHome} aria-label={t('back')}>‹</button><PixelText>{t(open)}</PixelText></h2>
          <Content engine={engine} game={game} tab={tab} onTab={changeTab} seen={seen} unread={unread} alerts={alerts} onAlert={toggleAlert} />
        </div>
      ) : (
        <div className="ph-home">
          {Object.entries(APPS).map(([id, { icon, size = 40 }]) => (
            <button key={id} className="ph-app-icon" onClick={() => (id === 'shop' ? onShop() : openApp(id))}>
              <span className={`ph-tile ph-tile-${id}`}>
                <Icon name={icon} size={size} />
                <Badge count={appUnread[id]} />
              </span>
              {t(id)}
            </button>
          ))}
          {news && <button className="ph-news" onClick={() => openApp('journal', news.tab)}><small>{t(news.tab)} · {clock(news.at)}</small><span>{news.text}</span></button>}
        </div>
      )}
      <button className="ph-home-bar" onClick={goHome} aria-label={t('phoneHome')} disabled={!Content}><span /></button>
    </section>
  )
}

import { Fragment, memo, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useAuth } from '../auth/AuthContext'
import { useLanguage } from '../i18n/LanguageContext'
import { useLobbyChat } from '../live/LiveContext'
import { useIdleText } from './strings'
import Badge from './Badge'
import ChatName from './ChatName'
import EventList from './EventList'
import GuildEmblem from './GuildEmblem'
import { CHAT_MAX } from './guildRules'
import Icon from './Icon'
import PixelText from './PixelText'
import UnreadLine from './unread'
import { useStoredFlag } from './useStoredFlag'

const TABS = ['global', 'guildChat', 'notices']
const ROLES = [undefined, 'officer', 'leader'] // o cargo de quem escreve na guilda; membro comum não tem etiqueta
const isNotice = (m) => m.key !== 'defeated'
const MAX_MESSAGE = 200 // mesmo limite do servidor

// Horário da última mensagem lida. Fica no navegador para a linha de não lidas valer depois de
// fechar a página; é só um número, sem dado de quem usa.
const CHAT_READ_KEY = 'palidle.chatRead.v1'
const GUILD_READ_KEY = 'palidle.guildRead.v1'
function loadChatRead(key) {
  try {
    const at = Number(localStorage.getItem(key))
    if (at > 0 && at <= Date.now()) return at
  } catch {
    // Armazenamento bloqueado: começa do zero.
  }
  return Date.now()
}
function saveChatRead(key, at) {
  try {
    localStorage.setItem(key, String(at))
  } catch {
    // Sem armazenamento, a marca vale só até fechar a página.
  }
}

const isNew = (m, user, readAt) => m.ts > readAt && m.author !== user?.username

// Chat do site (mesma sala do lobby de partidas). O servidor exige login e valida cada mensagem.
// Abre na linha de não lidas; readAt é até onde a pessoa tinha lido quando saiu.
function GlobalChat({ readAt, onReply, text, onText }) {
  const { t } = useIdleText()
  const { t: site } = useLanguage()
  const { user } = useAuth()
  const { messages, chatError, sendMessage } = useLobbyChat()
  const [openedAt, setOpenedAt] = useState(0)
  const listRef = useRef(null)
  const placedRef = useRef(false)
  const atEndRef = useRef(true)
  const last = messages.at(-1)

  // O que chega com o chat à vista já está sendo lido: a linha só conta o que veio antes de abrir.
  if (!openedAt && last) setOpenedAt(last.ts)
  const unread = messages.filter((m) => m.ts <= openedAt && isNew(m, user, readAt))

  useEffect(() => {
    const list = listRef.current
    if (!list || !last) return
    const line = placedRef.current ? null : list.querySelector('.ph-unread')
    if (line) list.scrollTop = line.offsetTop - 8
    else if (atEndRef.current) list.scrollTop = list.scrollHeight
    placedRef.current = true
    atEndRef.current = list.scrollHeight - list.scrollTop - list.clientHeight < 24
    saveChatRead(CHAT_READ_KEY, last.ts)
  }, [last])

  function handleSubmit(e) {
    e.preventDefault()
    if (!text.trim()) return
    atEndRef.current = true
    onReply()
    sendMessage(text)
    onText('')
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
            <li className={m.author === user?.username ? 'ph-mine' : undefined}>
              <ChatName name={m.author} tag={m.tag} at={m.ts} />{m.text}
            </li>
          </Fragment>
        ))}
      </ul>
      {chatError && <p className="ph-chat-error" role="alert">{chatError}</p>}
      <form className="ph-chat-form" onSubmit={handleSubmit}>
        <input value={text} onChange={(e) => onText(e.target.value)} maxLength={MAX_MESSAGE} autoComplete="off" placeholder={site('lobbyChatPlaceholder')} aria-label={site('lobbyChatPlaceholder')} />
        <button className="ph-btn" title={t('tipSend')}>{site('lobbyChatSend')}</button>
      </form>
      <small className="ph-chat-note" title={t('chatNoteFull')}>{t('chatNote')}</small>
    </>
  )
}

// A conversa da guilda: só os membros leem, e o servidor confere isso a cada mensagem (backend/idle/guilds.js).
function GuildChat({ guild, talk, chat, nick, text, onText, onOpen }) {
  const { t } = useIdleText()
  const { t: site } = useLanguage()
  const listRef = useRef(null)
  const atEndRef = useRef(true)
  const { messages, error } = talk
  const last = messages.at(-1)

  useEffect(() => {
    if (!last) return
    if (atEndRef.current) listRef.current.scrollTop = listRef.current.scrollHeight
    saveChatRead(GUILD_READ_KEY, last.at)
  }, [last])

  if (!guild) return <div className="ph-chat-soon"><Icon name="guild" size={54} /><strong>{t('noGuildYet')}</strong><p>{t('guildChatText')}</p><button className="ph-btn" title={t('findGuild')} onClick={onOpen}>{t('findGuild')}</button></div>
  function handleSubmit(e) {
    e.preventDefault()
    if (!text.trim()) return
    atEndRef.current = true
    chat.send(text)
    onText('')
  }
  function handleScroll(e) {
    const { scrollHeight, scrollTop, clientHeight } = e.currentTarget
    atEndRef.current = scrollHeight - scrollTop - clientHeight < 24
  }
  return (
    <>
      <p className="ph-guild-line"><GuildEmblem emblem={guild.emblem} size={20} /> {guild.name}</p>
      <ul ref={listRef} className="ph-scroll ph-messages" onScroll={handleScroll}>
        {messages.length === 0 && <li>{t('guildQuiet')}</li>}
        {messages.map((m) => <li key={m.id} className={m.nick === nick ? 'ph-mine' : undefined}><ChatName name={m.nick} tag={m} role={ROLES[m.role]} at={m.at} />{m.text}</li>)}
      </ul>
      {error && <p className="ph-chat-error" role="alert">{t(error)}</p>}
      <form className="ph-chat-form" onSubmit={handleSubmit}>
        <input value={text} onChange={(e) => onText(e.target.value)} maxLength={CHAT_MAX} autoComplete="off" placeholder={site('lobbyChatPlaceholder')} aria-label={site('lobbyChatPlaceholder')} />
        <button className="ph-btn" title={t('tipSend')}>{site('lobbyChatSend')}</button>
      </form>
      <small className="ph-chat-note" title={t('guildChatNoteFull')}>{t('guildChatNote')}</small>
    </>
  )
}

// Quadro embaixo do celular: conversa global, a da guilda e avisos da caçada.
// memo: o jogo redesenha 20 vezes por segundo.
// Com onShow (no celular), ele ocupa a tela toda quando shown; fechado, é só o botão que o abre.
export default memo(function ChatBox({ log, notices, nick, muted, guild, chat, onGuild, shown = true, onShow }) {
  const { t } = useIdleText()
  const { user } = useAuth()
  const { messages } = useLobbyChat()
  const [tab, setTab] = useState(TABS[0])
  const talk = useSyncExternalStore(chat.subscribe, chat.getSnapshot)
  const [text, setText] = useState('')
  const [guildText, setGuildText] = useState('')
  const [guildRead, setGuildRead] = useState(() => loadChatRead(GUILD_READ_KEY))
  const [folded, toggleMinimized] = useStoredFlag('palidle.chatMin.v1')
  const minimized = onShow ? !shown : folded
  const [wasShown, setWasShown] = useState(shown)
  const total = notices.captures + notices.combat
  // Até onde cada aba foi lida. Só muda ao sair da aba, para a linha de não lidas não andar.
  const [readAt, setReadAt] = useState(() => loadChatRead(CHAT_READ_KEY))
  const [seen, setSeen] = useState(() => ({ total, id: log.at(-1)?.id ?? 0 }))
  const [wasMuted, setWasMuted] = useState(muted)

  // O que aconteceu enquanto estava mutado não volta como aviso.
  if (muted !== wasMuted) {
    setWasMuted(muted)
    if (!muted) setSeen({ ...seen, total })
  }

  const unread = {
    global: messages.filter((m) => isNew(m, user, readAt)).length,
    guildChat: guild ? talk.messages.filter((m) => m.at > guildRead && m.nick !== nick).length : 0,
    notices: muted ? 0 : total - seen.total,
  }

  function readTab() {
    if (tab === 'global' && messages.length > 0) setReadAt(messages.at(-1).ts)
    if (tab === 'guildChat' && talk.messages.length > 0) setGuildRead(talk.messages.at(-1).at)
    if (tab === 'notices') setSeen({ total, id: log.at(-1)?.id ?? 0 })
  }

  function markRead() {
    if (!minimized) readTab()
  }

  // No celular, outro botão do menu também fecha o chat: o que estava à vista foi lido.
  if (shown !== wasShown) {
    setWasShown(shown)
    if (!shown) readTab()
  }

  function changeTab(id) {
    if (id === tab) return
    markRead()
    setTab(id)
  }

  function handleToggle() {
    if (onShow) {
      onShow(!shown)
      return
    }
    markRead()
    toggleMinimized()
  }

  const toggleLabel = t(minimized ? 'openChat' : 'minimizeChat')
  if (onShow && !shown) {
    return (
      <button className="ph-btn ph-chat-open" title={toggleLabel} aria-label={toggleLabel} onClick={handleToggle}>
        <Icon name="talk" size={30} /><Badge count={unread.global + unread.guildChat} />
      </button>
    )
  }
  return (
    <section className={`ph-panel ph-chat${minimized ? ' ph-chat-min' : ''}`} aria-label={t('chat')}>
      <h2 className="ph-title">
        <PixelText>{t('chat')}</PixelText>
        {minimized && <Badge count={unread.global + unread.guildChat} />}
        <button className="ph-btn ph-chat-toggle" title={toggleLabel} aria-label={toggleLabel} aria-expanded={!minimized} onClick={handleToggle}>
          <Icon name={minimized ? 'plus' : 'minus'} />
        </button>
      </h2>
      {!minimized && (
        <>
          <div className="ph-tabs">
            {TABS.map((id) => (
              <button key={id} className="ph-btn" title={t(`tip_${id}`)} aria-pressed={id === tab} onClick={() => changeTab(id)}>
                {t(id)}
                {id !== tab && <Badge count={unread[id]} />}
              </button>
            ))}
          </div>
          {tab === 'global' && <GlobalChat readAt={readAt} onReply={() => setReadAt(Date.now())} text={text} onText={setText} />}
          {tab === 'guildChat' && <GuildChat guild={guild} talk={talk} chat={chat} nick={nick} text={guildText} onText={setGuildText} onOpen={onGuild} />}
          {tab === 'notices' && <EventList log={log} nick={nick} filter={isNotice} readId={seen.id} />}
        </>
      )}
    </section>
  )
})

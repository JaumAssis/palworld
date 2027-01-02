import { useState } from 'react'
import { CAPTURE_EVENTS } from './engine'
import { PAL_NAMES, useIdleText } from './strings'
import Badge from './Badge'
import EventList from './EventList'
import { DuelNews } from './DuelResult'
import FoldButton from './FoldButton'
import Icon from './Icon'
import { useStoredFlag } from './useStoredFlag'
import PixelText from './PixelText'
import { clock } from './clock'
import { eventValue } from './gearText'

const COMBAT = ['luckySeen', 'predatorSeen', 'predatorWon', 'bossWon', 'bossLost', 'bossTime', 'floorCleared', 'gearFound', 'raidersHere']
const LOG_TABS = {
  all: () => true,
  captures: (m) => CAPTURE_EVENTS.includes(m.key),
  combat: (m) => m.key === 'defeated' || m.key === 'fainted' || m.key === 'levelUp' || m.key === 'teamDown' || COMBAT.includes(m.key),
}
const TABS = Object.keys(LOG_TABS)

// A hora do jogo, não a do aparelho.
function Clock({ clock: { minutes, night, left } }) {
  const { t } = useIdleText()
  const two = (n) => String(n).padStart(2, '0')
  return (
    <time className="ph-clock" title={`${t(night ? 'dawnIn' : 'duskIn')} ${left} min`}>
      <Icon name={night ? 'moon' : 'sun'} size={18} alt={t(night ? 'nightTime' : 'day')} />{two(Math.floor(minutes / 60))}:{two(minutes % 60)}
    </time>
  )
}

function Journal({ game, tab, onTab, seen, unread, muted, onMute }) {
  const { t } = useIdleText()
  return (
    <>
      <div className="ph-tabs">
        {TABS.map((id) => (
          <button key={id} className="ph-btn" title={t(`tip_${id}`)} aria-pressed={id === tab} onClick={() => onTab(id)}>
            {t(id)}
            {/* A aba aberta está sendo lida; Tudo mostra também capturas e combate. */}
            {id !== tab && tab !== 'all' && <Badge count={unread[id]} />}
          </button>
        ))}
      </div>
      <button className={`ph-mute${muted ? ' ph-mute-on' : ''}`} title={t(muted ? 'tipUnmute' : 'tipMute')} onClick={onMute}>
        {t(muted ? 'unmute' : 'mute')}<i aria-hidden="true" />
      </button>
      <EventList key={tab} log={game.log} nick={game.nick} filter={LOG_TABS[tab]} readId={seen.ids[tab]} />
    </>
  )
}

function AppIcon({ id, unread, label, onClick }) {
  const { t } = useIdleText()
  const { icon, size = 40 } = APPS[id]
  return (
    <button className="ph-app-icon" title={t(`tip_${id}`)} onClick={onClick}>
      <span className={`ph-tile ph-tile-${id}`}>
        <Icon name={icon} size={size} />
        <Badge count={unread} label={label} />
      </span>
      {t(id)}
    </button>
  )
}

function Battles({ game, onOpen }) {
  return <div className="ph-folder">{appsIn('battles').map((id) => <AppIcon key={id} id={id} unread={id === 'raid' && game.unguarded ? 1 : id === 'camps' ? game.campsReady : 0} label={id === 'camps' ? 'campsReady' : 'raidUnguarded'} onClick={() => onOpen(id)} />)}</div>
}

// Um app novo no celular é só uma linha aqui. Sem Content, ele abre uma janela por cima do mapa.
// Com parent, o ícone fica dentro daquele app, e o voltar leva a ele.
const APPS = {
  automations: { icon: 'card', size: 56 },
  journal: { icon: 'journal', size: 56, Content: Journal },
  shop: { icon: 'shop', size: 56 },
  skins: { icon: 'skins', size: 56 },
  battles: { icon: 'swords', size: 54, Content: Battles },
  guild: { icon: 'guild', size: 54 },
  boss: { icon: 'boss', size: 54, parent: 'battles' },
  tower: { icon: 'tower', size: 54, parent: 'battles' },
  leaders: { icon: 'leaders', size: 56, parent: 'battles' },
  wanted: { icon: 'wanted', size: 54, parent: 'battles' },
  camps: { icon: 'camps', size: 54, parent: 'battles' },
  dungeon: { icon: 'cave', size: 54, parent: 'battles' },
  pvp: { icon: 'pvp', size: 54, parent: 'battles' },
  colosseum: { icon: 'colosseum', size: 56, parent: 'battles' },
  raid: { icon: 'raid', size: 54, parent: 'battles' },
}
const appsIn = (parent) => Object.keys(APPS).filter((id) => APPS[id].parent === parent)

export default function Phone({ engine, game, muted, onMute, onWindow, duelNews, guildNews = 0, mobile = false, shown = true }) {
  const { t } = useIdleText()
  const [open, setOpen] = useState(null)
  const [tab, setTab] = useState(TABS[0])
  // Até onde cada aba foi lida. Só muda ao sair da aba, para a linha de não lidas não andar.
  const [seen, setSeen] = useState(() => ({ notices: game.notices, ids: { all: 0, captures: 0, combat: 0 } }))
  const [minimized, toggleFolded] = useStoredFlag('palidle.min.phone.v1')
  const folded = minimized && !mobile // no celular de verdade, ele ocupa a tela toda
  const Content = APPS[open]?.Content

  const unread = {
    captures: muted ? 0 : game.notices.captures - seen.notices.captures,
    combat: muted ? 0 : game.notices.combat - seen.notices.combat,
  }
  const appUnread = { journal: unread.captures + unread.combat, battles: (game.unguarded ? 1 : 0) + game.campsReady, guild: guildNews }

  const event = muted ? undefined : game.log.findLast((m) => m.key !== 'defeated')
  const eventTab = event && (LOG_TABS.captures(event) ? 'captures' : 'combat')

  function markTabRead() {
    const id = game.log.at(-1)?.id ?? 0
    const kinds = tab === 'all' ? ['captures', 'combat'] : [tab]
    const next = { ...seen, notices: { ...seen.notices }, ids: { ...seen.ids, [tab]: id } }
    for (const kind of kinds) {
      next.notices[kind] = game.notices[kind]
      next.ids[kind] = id
    }
    setSeen(next)
  }

  function toggleMute() {
    // O que aconteceu enquanto estava mutado não volta como aviso.
    if (muted) setSeen({ ...seen, notices: game.notices })
    onMute()
  }

  function openApp(id, firstTab = TABS[0]) {
    if (!APPS[id].Content) {
      onWindow(id)
      return
    }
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

  function goBack() {
    if (APPS[open].parent) setOpen(APPS[open].parent)
    else goHome()
  }

  return (
    <section className={folded ? 'ph-phone ph-phone-min' : 'ph-phone'} aria-label={t('phone')} hidden={!shown}>
      <div className="ph-status">
        <Clock clock={game.clock} />
        {folded && <Badge count={appUnread.journal + appUnread.battles + appUnread.guild} />}
        <span aria-hidden="true"><i /><i /><i /><i /></span>
        {!mobile && <FoldButton name={t('phone')} folded={folded} onToggle={toggleFolded} />}
      </div>
      {folded ? null : Content ? (
        <div className="ph-app">
          <h2><button className="ph-back" onClick={goBack} title={t('back')} aria-label={t('back')}>‹</button><PixelText>{t(open)}</PixelText></h2>
          <Content id={open} onOpen={openApp} engine={engine} game={game} tab={tab} onTab={changeTab} seen={seen} unread={unread} muted={muted} onMute={toggleMute} />
        </div>
      ) : (
        <div className="ph-home">
          {appsIn(undefined).map((id) => <AppIcon key={id} id={id} unread={appUnread[id]} label={id === 'guild' ? 'guildNews' : id === 'battles' ? (game.campsReady > 0 ? 'campsReady' : 'raidUnguarded') : undefined} onClick={() => openApp(id)} />)}
          {event && (
            <button className="ph-news" title={t('tipNews')} onClick={() => openApp('journal', eventTab)}>
              <small>{t(eventTab)} · {clock(event.at)}</small>
              <span>{PAL_NAMES[event.species] ?? (game.nick || t(event.species))} {t(`msg_${event.key}`)} {eventValue(event, t)}</span>
            </button>
          )}
        </div>
      )}
      {duelNews && <DuelNews news={duelNews} onOpen={() => onWindow('pvp')} />}
      {!folded && <button className="ph-home-bar" title={t('phoneHome')} onClick={goHome} aria-label={t('phoneHome')} disabled={!Content}><span /></button>}
    </section>
  )
}

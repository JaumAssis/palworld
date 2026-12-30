import { Fragment, useState } from 'react'
import { AUTOMATIONS, CAPTURE_EVENTS, POTION_AT, POTION_IDS, RESTOCK_MAX } from './engine'
import { PAL_NAMES, useIdleText } from './strings'
import Badge from './Badge'
import EventList from './EventList'
import { DuelNews } from './DuelResult'
import Icon from './Icon'
import PixelText from './PixelText'
import PotionIcon from './PotionIcon'
import SphereIcon from './SphereIcon'
import { clock } from './clock'
import { eventValue } from './gearText'

const STEP = 5 // quanto o − e o + mudam
const COMBAT = ['luckySeen', 'predatorSeen', 'predatorWon', 'bossWon', 'bossLost', 'bossTime', 'floorCleared', 'gearFound']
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

// Número com − e +. O que está sendo digitado só vale quando é aceito pelo jogo.
function Amount({ label, value, max, onSet }) {
  const [draft, setDraft] = useState(null)
  const set = (n) => onSet(Math.min(max, Math.max(1, n)))
  return (
    <div className="ph-amount" role="group" aria-label={label}>
      <span>{label}</span>
      <button className="ph-btn" title={`−${STEP}`} disabled={value <= 1} onClick={() => set(value - STEP)}>−</button>
      <input
        type="number"
        min="1"
        max={max}
        value={draft ?? value}
        aria-label={label}
        onChange={(e) => { setDraft(e.target.value); onSet(Number(e.target.value)) }}
        onBlur={() => setDraft(null)}
      />
      <button className="ph-btn" title={`+${STEP}`} disabled={value >= max} onClick={() => set(value + STEP)}>+</button>
    </div>
  )
}

function PotionSetup({ engine, game }) {
  const { t } = useIdleText()
  return (
    <>
      <div className="ph-potions" role="group" aria-label={t('whichPotion')}>
        {POTION_IDS.map((id) => {
          const active = id === game.potion
          const owned = game.potions[id] ?? 0
          return (
            <button key={id} aria-pressed={active} title={`${t(active ? 'inUse' : 'use')}: ${t(`potion_${id}`)} (${owned})`} onClick={() => engine.setAutoPotion({ potion: id })}>
              <PotionIcon id={id} small /><strong>{owned}</strong>
            </button>
          )
        })}
      </div>
      <label className="ph-slider" title={t('potionAtHint')}>
        <span>{t('potionAt')} <strong>{game.potionAt}%</strong></span>
        <input
          type="range"
          {...POTION_AT}
          value={game.potionAt}
          style={{ '--fill': `${((game.potionAt - POTION_AT.min) / (POTION_AT.max - POTION_AT.min)) * 100}%` }}
          onChange={(e) => engine.setAutoPotion({ at: Number(e.target.value) })}
        />
      </label>
    </>
  )
}

const AUTOMATION_ICONS = {
  auto: (game) => <SphereIcon id={game.sphere} size={24} />,
  restock: () => <Icon name="shop" />,
  autoPotion: () => <Icon name="cross" />,
  restockPotion: (game) => <PotionIcon id={game.potion} small />,
}

function Automations({ engine, game }) {
  const { t } = useIdleText()
  return (
    <div className="ph-autos">
      {AUTOMATIONS.map((key) => (
        <Fragment key={key}>
          <button role="switch" aria-checked={game[key]} title={t(`${key}Hint`)} onClick={() => engine.toggle(key)}>
            {AUTOMATION_ICONS[key](game)}
            <span>{t(key)}<small>{t(`${key}Hint`)}</small></span>
            <i aria-hidden="true" />
          </button>
          {key === 'restock' && <Amount label={t('restockAmount')} value={game.restockAmount} max={RESTOCK_MAX} onSet={engine.setRestockAmount} />}
          {key === 'restockPotion' && <Amount label={t('restockAmount')} value={game.potionAmount} max={RESTOCK_MAX} onSet={engine.setPotionAmount} />}
          {key === 'autoPotion' && <PotionSetup engine={engine} game={game} />}
        </Fragment>
      ))}
    </div>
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
  return <div className="ph-folder">{appsIn('battles').map((id) => <AppIcon key={id} id={id} unread={id === 'raid' && game.unguarded ? 1 : 0} label="raidUnguarded" onClick={() => onOpen(id)} />)}</div>
}

// Um app novo no celular é só uma linha aqui. Sem Content, ele abre uma janela por cima do mapa.
// Com parent, o ícone fica dentro daquele app, e o voltar leva a ele.
const APPS = {
  automations: { icon: 'card', size: 56, Content: Automations },
  journal: { icon: 'journal', size: 56, Content: Journal },
  shop: { icon: 'shop', size: 56 },
  battles: { icon: 'swords', size: 54, Content: Battles },
  boss: { icon: 'boss', size: 54, parent: 'battles' },
  tower: { icon: 'tower', size: 54, parent: 'battles' },
  leaders: { icon: 'leaders', size: 56, parent: 'battles' },
  dungeon: { icon: 'cave', size: 54, parent: 'battles' },
  pvp: { icon: 'pvp', size: 54, parent: 'battles' },
  raid: { icon: 'raid', size: 54, parent: 'battles' },
}
const appsIn = (parent) => Object.keys(APPS).filter((id) => APPS[id].parent === parent)

export default function Phone({ engine, game, muted, onMute, onWindow, duelNews }) {
  const { t } = useIdleText()
  const [open, setOpen] = useState(null)
  const [tab, setTab] = useState(TABS[0])
  // Até onde cada aba foi lida. Só muda ao sair da aba, para a linha de não lidas não andar.
  const [seen, setSeen] = useState(() => ({ notices: game.notices, ids: { all: 0, captures: 0, combat: 0 } }))
  const Content = APPS[open]?.Content

  const unread = {
    captures: muted ? 0 : game.notices.captures - seen.notices.captures,
    combat: muted ? 0 : game.notices.combat - seen.notices.combat,
  }
  const appUnread = { journal: unread.captures + unread.combat, battles: game.unguarded ? 1 : 0 }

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
    <section className="ph-phone" aria-label={t('phone')}>
      <div className="ph-status"><Clock clock={game.clock} /><span aria-hidden="true"><i /><i /><i /><i /></span></div>
      {Content ? (
        <div className="ph-app">
          <h2><button className="ph-back" onClick={goBack} title={t('back')} aria-label={t('back')}>‹</button><PixelText>{t(open)}</PixelText></h2>
          <Content id={open} onOpen={openApp} engine={engine} game={game} tab={tab} onTab={changeTab} seen={seen} unread={unread} muted={muted} onMute={toggleMute} />
        </div>
      ) : (
        <div className="ph-home">
          {appsIn(undefined).map((id) => <AppIcon key={id} id={id} unread={appUnread[id]} label={id === 'battles' ? 'raidUnguarded' : undefined} onClick={() => openApp(id)} />)}
          {event && (
            <button className="ph-news" title={t('tipNews')} onClick={() => openApp('journal', eventTab)}>
              <small>{t(eventTab)} · {clock(event.at)}</small>
              <span>{PAL_NAMES[event.species] ?? (game.nick || t(event.species))} {t(`msg_${event.key}`)} {eventValue(event, t)}</span>
            </button>
          )}
        </div>
      )}
      {duelNews && <DuelNews news={duelNews} onOpen={() => onWindow('pvp')} />}
      <button className="ph-home-bar" title={t('phoneHome')} onClick={goHome} aria-label={t('phoneHome')} disabled={!Content}><span /></button>
    </section>
  )
}

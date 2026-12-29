import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { HUNTS, SPECIES_IDS, SPHERES, SPHERE_IDS, SPHERE_PACK, TEAM_MAX, UPGRADE_MAX, upgradeCost, xpToNext } from './engine'
import { useAuth } from '../auth/AuthContext'
import { useLanguage } from '../i18n/LanguageContext'
import { PATCH_NOTES } from './patchNotes'
import { PAL_NAMES, SPHERE_NAMES, useIdleText } from './strings'
import Icon from './Icon'
import Inventory from './Inventory'
import LangButton from './LangButton'
import PalSprite from './PalSprite'
import Phone from './Phone'
import PixelText from './PixelText'
import PixelTitle from './PixelTitle'
import Scene from './Scene'
import SphereIcon from './SphereIcon'
import { useLeave } from './session'
import Tour from './Tour'
import TrainerSprite from './TrainerSprite'
import './hud.css'

const MENU = [['base', 'base', 36], ['paldeck', 'book'], ['map', 'map'], ['inventory', 'bag', 36], ['help', 'help']]

function Bar({ label, value, max, kind }) {
  return (
    <div className={`ph-bar ph-bar-${kind}`}>
      <div style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
      <span>{value} / {max} {label}</span>
    </div>
  )
}

const sum = (values) => values.reduce((a, b) => a + b, 0)

function Title({ children, extra }) {
  return <h2 className="ph-title"><PixelText>{children}</PixelText>{extra}</h2>
}

function TopBar({ game, onNews }) {
  const { t } = useIdleText()
  return (
    <header className="pl-top ph-top" data-tour="top">
      <Link className="pl-brand" to="/idle" aria-label={t('home')}><PixelTitle /></Link>
      <div className="ph-chips">
        <p className="ph-chip">{t('teamLevel')} <strong>{sum(game.team.map((pal) => pal.level))}</strong></p>
        {[['coins', 'coin'], ['doge', 'doge']].map(([key, icon]) => (
          <p key={key} className="ph-chip" title={t(key)}><Icon name={icon} size={36} /><span className="ph-label">{t(key)}</span> <strong>{game[key]}</strong></p>
        ))}
      </div>
      <button className="ph-news-btn" onClick={onNews} title={t('patch')} aria-label={t('patch')}><Icon name="news" size={30} /></button>
      <LangButton />
    </header>
  )
}

const SOCIAL = [['guild', 'guild'], ['friends', 'friends'], ['equipment', 'armor']]
const BUFF_SLOTS = 8 // só os espaços, até existirem buffs

// Quem joga: mostra o nickname; quem começou antes de ele existir vê o nome da conta ou do personagem.
function Character({ game, onOpen }) {
  const { t } = useIdleText()
  const { t: site } = useLanguage()
  const { user } = useAuth()
  const { leave, failed } = useLeave()
  return (
    <section className="ph-panel" data-tour="character">
      <Title>{t('character')}</Title>
      <div className="ph-character">
        <div className="ph-char-side">
          <span className="ph-portrait"><TrainerSprite trainer={game.trainer} look={game.look} walking={!game.fainted} /></span>
          {SOCIAL.map(([id, icon]) => (
            <button key={id} className="ph-square" title={t(id)} aria-label={t(id)} onClick={() => onOpen(id)}><Icon name={icon} size={36} /></button>
          ))}
          <button className="ph-square" title={site('authLogout')} aria-label={site('authLogout')} onClick={leave}><Icon name="exit" size={36} /></button>
        </div>
        <div className="ph-char-info">
          <strong>{game.nick || user?.username || t(game.trainer)}</strong>
          <span>{t('level')} <b>{game.level}</b></span>
          <Bar label={t('xp')} value={game.xp} max={xpToNext(game.level)} kind="xp" />
          <p>{t('defeated')} <b>{game.defeated}</b></p>
          <p>{t('caught')} <b>{sum(Object.values(game.caught))}</b></p>
          <h3>{t('buffs')}</h3>
          <div className="ph-buffs" title={t('noBuffs')}>{Array.from({ length: BUFF_SLOTS }, (_, n) => <i key={n} />)}</div>
        </div>
      </div>
      {failed && <p className="ph-chat-error" role="alert">{t('offline')}</p>}
    </section>
  )
}

function InField({ game }) {
  const { t } = useIdleText()
  const pal = game.team.find((p) => p.id === game.active)
  return (
    <section className="ph-panel">
      <Title>{t('inField')}</Title>
      <div className="ph-card ph-field">
        <PalSprite id={pal.species} walking={!game.fainted} />
        <div>
          <strong>{PAL_NAMES[pal.species]} {t('level')} {pal.level}</strong>
          <small>{t('power')} {game.power}</small>
          <Bar label={t('hp')} value={game.hp} max={game.maxHp} kind="hp" />
          <Bar label={t('xp')} value={pal.xp} max={xpToNext(pal.level)} kind="xp" />
        </div>
      </div>
    </section>
  )
}

function Team({ engine, game }) {
  const { t } = useIdleText()
  return (
    <section className="ph-panel">
      <Title extra={<span>{game.team.length}/{TEAM_MAX}</span>}>{t('team')}</Title>
      <div className="ph-team">
        {Array.from({ length: TEAM_MAX }, (_, n) => {
          const pal = game.team[n]
          if (!pal) return <span key={`free${n}`} className="ph-team-free" title={t('freeSlot')} />
          const active = pal.id === game.active
          const label = `${PAL_NAMES[pal.species]} ${t('level')} ${pal.level}. ${t(active ? 'inField' : 'swapHint')}`
          return (
            <button key={pal.id} aria-pressed={active} title={label} aria-label={label} onClick={() => engine.setActive(pal.id)}>
              <PalSprite id={pal.species} size={48} />
              <small>{t('level')} {pal.level}</small>
            </button>
          )
        })}
      </div>
    </section>
  )
}

function Paldeck({ game }) {
  const { t } = useIdleText()
  return SPECIES_IDS.map((id) => {
    const caught = game.caught[id]
    const places = Object.keys(HUNTS).filter((h) => HUNTS[h].species.includes(id)).map((h) => t(h)).join(', ')
    return (
      <div key={id} className="ph-card ph-entry">
        <PalSprite id={id} walking={Boolean(caught)} locked={!caught} />
        <div>
          <strong>{PAL_NAMES[id]}</strong>
          <small>{t('foundIn')}: {places}</small>
          <small>{caught ? `${t('caught')}: ${caught} · ${t('bonus')}: +${Math.min(100, (caught - 1) * 2)}%` : t('notCaught')}</small>
        </div>
      </div>
    )
  })
}

function MapWindow({ engine, game, onClose }) {
  const { t } = useIdleText()
  return Object.entries(HUNTS).map(([id, hunt]) => (
    <button
      key={id}
      className="ph-card ph-entry"
      aria-pressed={id === game.hunt}
      disabled={game.level < hunt.minLevel}
      onClick={() => { engine.setHunt(id); onClose() }}
    >
      <span className="ph-entry-pals">{hunt.species.map((s) => <PalSprite key={s} id={s} size={48} />)}</span>
      <span>
        <strong>{t(id)}</strong>
        <small>{id === game.hunt ? t('hunting') : `${t('unlock')} ${hunt.minLevel}`}</small>
      </span>
    </button>
  ))
}

function Price({ cost }) {
  const { t } = useIdleText()
  return <><Icon name="coin" size={18} /> {cost}<span className="ph-sr"> {t('coins')}</span></>
}

function SphereShop({ engine, game }) {
  const { t } = useIdleText()
  return SPHERE_IDS.map((id) => {
    const { cost, strength } = SPHERES[id]
    const price = cost * SPHERE_PACK
    const inUse = id === game.sphere
    return (
      <div key={id} className="ph-card ph-entry">
        <SphereIcon id={id} size={44} />
        <div>
          <strong>{SPHERE_NAMES[id]}</strong>
          <small>{t('owned')}: {game.spheres[id] ?? 0} · {t('escape')}: {strength === 1 ? t('normal') : `−${Math.round((1 - 1 / strength) * 100)}%`}</small>
        </div>
        <button className="ph-btn" aria-pressed={inUse} onClick={() => engine.useSphere(id)}>{t(inUse ? 'inUse' : 'use')}</button>
        <button className="ph-btn" disabled={game.coins < price} onClick={() => engine.buySpheres(id)}>+{SPHERE_PACK} <Price cost={price} /></button>
      </div>
    )
  })
}

function UpgradeShop({ engine, game }) {
  const { t } = useIdleText()
  return Object.keys(UPGRADE_MAX).map((kind) => {
    const cost = upgradeCost(kind, game[kind])
    const maxed = game[kind] >= UPGRADE_MAX[kind]
    return (
      <div key={kind} className="ph-card ph-entry">
        <Icon name={kind} size={40} />
        <div><strong>{t(kind)} {game[kind]}</strong><small>{t(`${kind}Hint`)}</small></div>
        <button className="ph-btn" disabled={maxed || game.coins < cost} onClick={() => engine.buyUpgrade(kind)}>
          {maxed ? t('max') : <Price cost={cost} />}
        </button>
      </div>
    )
  })
}

const SHOP_TABS = { spheres: SphereShop, upgrades: UpgradeShop }

function ShopWindow(props) {
  const { t } = useIdleText()
  const [tab, setTab] = useState('spheres')
  const Goods = SHOP_TABS[tab]
  return (
    <>
      <div className="ph-tabs ph-shop-tabs">
        {Object.keys(SHOP_TABS).map((id) => (
          <button key={id} className="ph-btn" aria-pressed={id === tab} onClick={() => setTab(id)}>{t(id)}</button>
        ))}
      </div>
      <Goods {...props} />
    </>
  )
}

function HelpWindow() {
  const { t } = useIdleText()
  return (
    <>
      {[1, 2, 3].map((n) => <div key={n} className="ph-card"><strong>{t(`how${n}Title`)}</strong><p>{t(`how${n}`)}</p></div>)}
      <p className="ph-card">{t('tabNote')}</p>
    </>
  )
}

function PatchWindow() {
  const { lang } = useLanguage()
  return PATCH_NOTES.map((note) => (
    <section key={note.date} className="ph-card ph-patch">
      <h3>{new Date(`${note.date}T12:00`).toLocaleDateString(lang === 'pt' ? 'pt-BR' : 'en-US', { dateStyle: 'long' })}</h3>
      <ul>{note[lang].map((text) => <li key={text}>{text}</li>)}</ul>
    </section>
  ))
}

const SOON_ICONS = { base: 'base', ...Object.fromEntries(SOCIAL) }

// Base, guilda, amigos e equipamento ainda não existem: a janela só avisa.
function SoonWindow({ id }) {
  const { t } = useIdleText()
  return (
    <div className="ph-card ph-soon">
      <Icon name={SOON_ICONS[id]} size={90} />
      <strong>{t('bagSoon')}</strong>
      <p>{t(`${id}Text`)}</p>
    </div>
  )
}

const WINDOWS = { paldeck: Paldeck, map: MapWindow, shop: ShopWindow, inventory: Inventory, help: HelpWindow, patch: PatchWindow, base: SoonWindow, guild: SoonWindow, friends: SoonWindow, equipment: SoonWindow }

function Window({ id, onClose, ...props }) {
  const { t } = useIdleText()
  const closeRef = useRef(null)
  const Content = WINDOWS[id]

  useEffect(() => {
    closeRef.current.focus()
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className={`ph-panel ph-window ph-window-${id}`} role="dialog" aria-label={t(id)}>
      <header>
        <Title>{t(id)}</Title>
        <button ref={closeRef} className="ph-btn ph-icon-btn" onClick={onClose} aria-label={t('close')}><Icon name="close" /></button>
      </header>
      <div className="ph-scroll"><Content {...props} id={id} onClose={onClose} /></div>
    </div>
  )
}

export default function Hud({ engine, game }) {
  const { t } = useIdleText()
  const [open, setOpen] = useState(null)
  const [close] = useState(() => () => setOpen(null))
  const touring = !game.tour

  return (
    <>
    <main className="ph-hud" inert={touring}>
      <TopBar game={game} onNews={() => setOpen(open === 'patch' ? null : 'patch')} />
      <div className="ph-stage">
        <Scene engine={engine} game={game}>
          <nav className="ph-dock" data-tour="menu">
            {MENU.map(([id, icon, size = 30]) => (
              <button key={id} aria-pressed={id === open} onClick={() => setOpen(id === open ? null : id)}>
                <Icon name={icon} size={size} />{t(id)}
              </button>
            ))}
          </nav>
        </Scene>
        <div className="ph-col ph-left">
          <Character game={game} onOpen={setOpen} />
          <div className="ph-pals" data-tour="pals">
            <InField game={game} />
            <Team engine={engine} game={game} />
          </div>
        </div>
        <div className="ph-col ph-right" data-tour="phone">
          <Phone engine={engine} game={game} onShop={() => setOpen('shop')} />
        </div>
        {open && <Window key={open} id={open} engine={engine} game={game} onClose={close} />}
      </div>
    </main>
    {touring && <Tour name={game.nick || t(game.trainer)} onDone={engine.finishTour} />}
    </>
  )
}

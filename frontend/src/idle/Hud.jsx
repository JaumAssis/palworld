import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { BOOSTS, BOOST_EFFECTS, BOOST_SECONDS, HUNTS, POTIONS, SPECIES_IDS, SPHERES, SPHERE_IDS, SPHERE_PACK, TEAM_MAX, boostFits, xpToNext } from './engine'
import { useAuth } from '../auth/AuthContext'
import { useLanguage } from '../i18n/LanguageContext'
import { PATCH_NOTES } from './patchNotes'
import { PAL_NAMES, SPHERE_NAMES, useIdleText } from './strings'
import Bar from './Bar'
import ChatBox from './ChatBox'
import Icon from './Icon'
import Inventory, { Pals as Deposit } from './Inventory'
import LangButton from './LangButton'
import PalInfo from './PalInfo'
import PalSprite from './PalSprite'
import Phone from './Phone'
import PixelText from './PixelText'
import PixelTitle from './PixelTitle'
import PotionIcon from './PotionIcon'
import Scene from './Scene'
import SphereIcon from './SphereIcon'
import { useLeave } from './session'
import { usePalDrag } from './usePalDrag'
import { useStoredFlag } from './useStoredFlag'
import Tour from './Tour'
import TrainerSprite from './TrainerSprite'
import './hud.css'

const MENU = [['base', 'base', 36], ['paldeck', 'book'], ['map', 'map'], ['inventory', 'bag', 36], ['help', 'help']]

const sum = (values) => values.reduce((a, b) => a + b, 0)

function Title({ children, extra }) {
  return <h2 className="ph-title"><PixelText>{children}</PixelText>{extra}</h2>
}

function TopBar({ game, onNews }) {
  const { t } = useIdleText()
  return (
    <header className="pl-top ph-top" data-tour="top">
      <Link className="pl-brand" to="/idle" title={t('home')} aria-label={t('home')}><PixelTitle /></Link>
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
const BUFF_SLOTS = 8

const timeLeft = (seconds) => {
  const minutes = Math.ceil(seconds / 60)
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')}`
}

const BoostIcon = ({ id, size }) => (id === 'capture' ? <SphereIcon id="pal" size={size} /> : <Icon name={id} size={size} />)

// Boosts ligados, com o tempo que resta; os outros espaços ficam vazios.
function Buffs({ boosts }) {
  const { t } = useIdleText()
  const active = BOOST_EFFECTS.filter((id) => boosts[id] > 0)
  return (
    <div className="ph-buffs" title={active.length ? undefined : t('noBuffs')}>
      {active.map((id) => {
        const label = `${t(`boost_${id}`)}: ${t(`boost_${id}Text`)}. ${timeLeft(boosts[id])}`
        return <span key={id} role="img" title={label} aria-label={label}><BoostIcon id={id} size={18} /><small>{timeLeft(boosts[id])}</small></span>
      })}
      {Array.from({ length: BUFF_SLOTS - active.length }, (_, n) => <i key={n} />)}
    </div>
  )
}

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
          <Buffs boosts={game.boosts} />
        </div>
      </div>
      {failed && <p className="ph-chat-error" role="alert">{t('offline')}</p>}
    </section>
  )
}

// Quem está em campo e a equipe. Clicar abre a ficha. Troca pelo botão ou arrastando; arrastar para
// outra vaga muda o Pal de lugar.
function Pals({ engine, game, onInfo }) {
  const { t } = useIdleText()
  const { drag, grab, wasDragged } = usePalDrag((dragged, from, over) => {
    if (over === 'field') engine.setActive(dragged.id)
    else if (from === 'team') engine.moveInTeam(dragged.id, Number(over))
    else {
      const target = game.team.find((p) => p.slot === Number(over))
      if (target) engine.setActive(target.id)
    }
  })
  const { team } = game
  const index = team.findIndex((p) => p.id === game.active)
  const pal = team[index]
  const next = [...team.slice(index + 1), ...team.slice(0, index)].find((p) => p.hp > 0)
  const swapTitle = next ? `${t('swapTo')} ${PAL_NAMES[next.species]} ${t('level')} ${next.level}` : t(team.length < 2 ? 'swapAlone' : 'swapNobody')
  const name = (p) => `${PAL_NAMES[p.species]} ${t('level')} ${p.level}`
  const over = (id) => drag?.over === String(id) || undefined

  return (
    <div className={`ph-pals${drag ? ' ph-dragging' : ''}`} data-tour="pals">
      <section className="ph-panel">
        <Title extra={
          <button className="ph-btn ph-swap" disabled={!next} title={swapTitle} onClick={() => engine.setActive(next.id)}>
            <Icon name="swap" size={16} />{t('swap')}
          </button>
        }>{t('inField')}</Title>
        <div className="ph-card ph-field" data-drop="field" data-over={over('field')}>
          <button key={pal.id} className="ph-grab" title={`${t('seeInfo')}. ${t('dragField')}`} {...grab(pal, 'field')} onClick={() => { if (!wasDragged()) onInfo(pal.id) }}><PalSprite id={pal.species} walking={!game.fainted} /></button>
          <div>
            <strong>{name(pal)}</strong>
            <small>{t('power')} {game.power}</small>
            <Bar label={t('hp')} value={game.hp} max={game.maxHp} kind="hp" />
            <Bar label={t('xp')} value={pal.xp} max={xpToNext(pal.level)} kind="xp" />
          </div>
        </div>
      </section>
      <section className="ph-panel">
        <Title extra={<span>{team.length}/{TEAM_MAX}</span>}>{t('team')}</Title>
        <div className="ph-team">
          {Array.from({ length: TEAM_MAX }, (_, n) => {
            const p = team.find((one) => one.slot === n)
            if (!p) return <span key={`free${n}`} className="ph-team-free" title={t('freeSlot')} data-drop={n} data-over={over(n)} />
            const active = p.id === game.active
            const state = p.hp > 0 ? `${p.hp}/${p.maxHp} ${t('hp')}` : t('faintedState')
            const label = `${name(p)}, ${state}. ${active ? `${t('inField')}. ` : ''}${t('seeInfo')}`
            return (
              <button
                key={p.id}
                className={[drag?.pal.id === p.id && 'ph-lifted', p.hp <= 0 && 'ph-down'].filter(Boolean).join(' ') || undefined}
                aria-pressed={active}
                title={`${label}. ${t('dragTeam')}`}
                aria-label={label}
                data-drop={n}
                data-over={over(n)}
                {...grab(p, 'team')}
                onClick={() => { if (!wasDragged()) onInfo(p.id) }}
              >
                <PalSprite id={p.species} size={48} />
                <small>{t('level')} {p.level}</small>
                <i className="ph-mini-hp"><b style={{ width: `${(p.hp / p.maxHp) * 100}%` }} /></i>
              </button>
            )
          })}
        </div>
      </section>
      {drag && <span className="ph-drag" style={{ left: drag.x, top: drag.y }} aria-hidden="true"><PalSprite id={drag.pal.species} walking /></span>}
    </div>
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
      title={id === game.hunt && !game.base ? t('hunting') : `${t('tipHunt')}: ${t(id)}`}
      aria-pressed={id === game.hunt && !game.base}
      disabled={game.level < hunt.minLevel}
      onClick={() => { engine.setHunt(id); onClose() }}
    >
      <span className="ph-entry-pals">{hunt.species.map((s) => <PalSprite key={s} id={s} size={48} />)}</span>
      <span>
        <strong>{t(id)}</strong>
        <small>{id === game.hunt && !game.base ? t('hunting') : `${t('unlock')} ${hunt.minLevel}`}</small>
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
    return (
      <div key={id} className="ph-card ph-entry">
        <SphereIcon id={id} size={44} />
        <div>
          <strong>{SPHERE_NAMES[id]}</strong>
          <small>{t('owned')}: {game.spheres[id] ?? 0} · {t('escape')}: {strength === 1 ? t('normal') : `−${Math.round((1 - 1 / strength) * 100)}%`}</small>
        </div>
        <button className="ph-btn" title={`${t('buy')} ${SPHERE_PACK} ${SPHERE_NAMES[id]}: ${price} ${t('coins')}`} disabled={game.coins < price} onClick={() => engine.buySpheres(id)}>+{SPHERE_PACK} <Price cost={price} /></button>
      </div>
    )
  })
}

function PotionShop({ engine, game }) {
  const { t } = useIdleText()
  return Object.entries(POTIONS).map(([id, { cost, heal }]) => (
    <div key={id} className="ph-card ph-entry">
      <PotionIcon id={id} />
      <div>
        <strong>{t(`potion_${id}`)}</strong>
        <small>{t('heals')} {heal * 100}% {t('ofHp')} · {t('owned')}: {game.potions[id] ?? 0}</small>
      </div>
      <button className="ph-btn" title={`${t('buy')} ${t(`potion_${id}`)}: ${cost} ${t('coins')}`} disabled={game.coins < cost} onClick={() => engine.buyPotion(id)}><Price cost={cost} /></button>
    </div>
  ))
}

function BoostShop({ engine, game }) {
  const { t } = useIdleText()
  return (
    <>
      <p className="ph-card">{t('boostNote')}</p>
      {Object.entries(BOOSTS).map(([id, { cost, gives }]) => {
        const full = !boostFits(game.boosts, id)
        const left = Math.min(...gives.map((effect) => game.boosts[effect]))
        return (
          <div key={id} className="ph-card ph-entry">
            <BoostIcon id={id} size={40} />
            <div>
              <strong>{t(`boost_${id}`)}</strong>
              <small>{t(`boost_${id}Text`)} · {BOOST_SECONDS / 60} min</small>
              {left > 0 && <small className="ph-boost-on">{t('active')}: {timeLeft(left)}</small>}
            </div>
            <button className="ph-btn" title={full ? t('boostFull') : `${t('buy')} ${t(`boost_${id}`)}: ${cost} ${t('coins')}`} disabled={full || game.coins < cost} onClick={() => engine.buyBoost(id)}>
              {full ? t('max') : <Price cost={cost} />}
            </button>
          </div>
        )
      })}
    </>
  )
}

const SHOP_TABS = { spheres: SphereShop, potions: PotionShop, boosts: BoostShop }

function ShopWindow(props) {
  const { t } = useIdleText()
  const [tab, setTab] = useState('spheres')
  const Goods = SHOP_TABS[tab]
  return (
    <>
      <div className="ph-tabs ph-shop-tabs">
        {Object.keys(SHOP_TABS).map((id) => (
          <button key={id} className="ph-btn" title={t(`tip_${id}`)} aria-pressed={id === tab} onClick={() => setTab(id)}>{t(id)}</button>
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
      {[1, 2, 3, 4].map((n) => <div key={n} className="ph-card"><strong>{t(`how${n}Title`)}</strong><p>{t(`how${n}`)}</p></div>)}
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

const SOON_ICONS = Object.fromEntries(SOCIAL)

// Guilda, amigos e equipamento ainda não existem: a janela só avisa.
function SoonWindow({ id }) {
  const { t } = useIdleText()
  return (
    <div className="ph-card ph-soon">
      <Icon name={SOON_ICONS[id]} size={90} alt={t(id)} />
      <strong>{t('bagSoon')}</strong>
      <p>{t(`${id}Text`)}</p>
    </div>
  )
}

const WINDOWS = { paldeck: Paldeck, map: MapWindow, shop: ShopWindow, inventory: Inventory, help: HelpWindow, patch: PatchWindow, palInfo: PalInfo, deposit: Deposit, guild: SoonWindow, friends: SoonWindow, equipment: SoonWindow }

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
        <button ref={closeRef} className="ph-btn ph-icon-btn" onClick={onClose} title={t('close')} aria-label={t('close')}><Icon name="close" /></button>
      </header>
      <div className="ph-scroll"><Content {...props} id={id} onClose={onClose} /></div>
    </div>
  )
}

export default function Hud({ engine, game }) {
  const { t } = useIdleText()
  const [open, setOpen] = useState(null)
  const [palId, setPalId] = useState(null) // de quem é a ficha aberta
  const [close] = useState(() => () => setOpen(null))
  // Mutado, nem o celular nem a aba Avisos mostram novidades da caçada.
  const [muted, toggleMuted] = useStoredFlag('palidle.muted.v1')
  const touring = !game.tour
  const locked = !game.base && game.baseLock > 0

  const openDeposit = () => setOpen('deposit')
  function openPal(id) {
    setPalId(id)
    setOpen('palInfo')
  }

  // A Base não abre janela: leva o jogador até lá e, estando lá, de volta para a caçada.
  function handleMenu(id) {
    if (id !== 'base') {
      setOpen(id === open ? null : id)
      return
    }
    setOpen(null)
    if (game.base) engine.setHunt(game.hunt)
    else engine.goBase()
  }

  return (
    <>
    <main className="ph-hud" inert={touring}>
      <TopBar game={game} onNews={() => setOpen(open === 'patch' ? null : 'patch')} />
      <div className="ph-stage">
        <Scene engine={engine} game={game} onDeposit={openDeposit}>
          <nav className="ph-dock" data-tour="menu">
            {MENU.map(([id, icon, size = 30]) => (
              <button
                key={id}
                title={id !== 'base' ? t(`tip_${id}`) : t(game.base ? 'backToHunt' : locked ? 'baseLocked' : 'tip_base')}
                aria-pressed={id === 'base' ? game.base : id === open}
                disabled={id === 'base' && locked}
                onClick={() => handleMenu(id)}
              >
                <Icon name={icon} size={size} />{id === 'base' && locked ? `${game.baseLock} s` : t(id)}
              </button>
            ))}
          </nav>
        </Scene>
        <div className="ph-col ph-left">
          <Character game={game} onOpen={setOpen} />
          <Pals engine={engine} game={game} onInfo={openPal} />
        </div>
        <div className="ph-col ph-right" data-tour="phone">
          <Phone engine={engine} game={game} muted={muted} onMute={toggleMuted} onShop={() => setOpen('shop')} />
          <ChatBox log={game.log} notices={game.notices} nick={game.nick} muted={muted} />
        </div>
        {open && <Window key={open === 'palInfo' ? palId : open} id={open} palId={palId} engine={engine} game={game} onClose={close} />}
      </div>
    </main>
    {touring && <Tour name={game.nick || t(game.trainer)} onDone={engine.finishTour} />}
    </>
  )
}

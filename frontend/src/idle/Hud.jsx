import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { xpToNext } from './balance'
import { BOOSTS, BOOST_EFFECTS, BOOST_SECONDS, POTIONS, SPHERES, SPHERE_IDS, SPHERE_PACK, TEAM_MAX, boostFits } from './engine'
import { useAuth } from '../auth/AuthContext'
import { useLanguage } from '../i18n/LanguageContext'
import { PATCH_NOTES } from './patchNotes'
import { SPHERE_NAMES, palName, useIdleText } from './strings'
import Badge from './Badge'
import Bar from './Bar'
import Battles from './Battles'
import ChatBox from './ChatBox'
import Dungeon from './Dungeon'
import Equipment from './Equipment'
import FriendProfile from './FriendProfile'
import Friends from './Friends'
import GiftWindow from './GiftWindow'
import Icon from './Icon'
import Inventory, { Pals as Deposit } from './Inventory'
import LangButton from './LangButton'
import MapWindow from './MapWindow'
import Missions from './Missions'
import { MedalGuide } from './Medals'
import Paldeck from './Paldeck'
import PalSprite from './PalSprite'
import PalZoom from './PalZoom'
import Phone from './Phone'
import PixelText from './PixelText'
import PixelTitle from './PixelTitle'
import PotionIcon from './PotionIcon'
import Resources from './Resources'
import Crafting from './Crafting'
import Scene from './Scene'
import Settings from './Settings'
import SphereIcon from './SphereIcon'
import { useLeave } from './session'
import { setSetting, useAutoSize, useSettings } from './preferences'
import { usePalDrag } from './usePalDrag'
import { useStoredFlag } from './useStoredFlag'
import Temperature from './Temperature'
import Tour from './Tour'
import TrainerSprite from './TrainerSprite'
import './hud.css'

const PalInfo = lazy(() => import('./PalInfo')) // traz as fichas de todas as espécies, só quando alguém abre
const MENU = [['base', 'base', 36], ['paldeck', 'book'], ['map', 'map'], ['inventory', 'bag', 36], ['help', 'help']]

const sum = (values) => values.reduce((a, b) => a + b, 0)

function Title({ children, extra }) {
  return <h2 className="ph-title"><PixelText>{children}</PixelText>{extra}</h2>
}

function TopBar({ game, onNews }) {
  const { t, num } = useIdleText()
  const { t: site } = useLanguage()
  const { leave, failed } = useLeave()
  return (
    <header className="pl-top ph-top" data-tour="top">
      <Link className="pl-brand" to="/idle" title={t('home')} aria-label={t('home')}><PixelTitle /></Link>
      <div className="ph-chips">
        <p className="ph-chip">{t('teamLevel')} <strong>{sum(game.team.map((pal) => pal.level))}</strong></p>
        {[['coins', 'coin'], ['doge', 'doge']].map(([key, icon]) => (
          <p key={key} className="ph-chip" title={t(key)}><Icon name={icon} size={36} /><span className="ph-label">{t(key)}</span> <strong>{num(game[key])}</strong></p>
        ))}
      </div>
      <button className="ph-news-btn" onClick={onNews} title={t('patch')} aria-label={t('patch')}><Icon name="news" size={30} /></button>
      <button className="ph-news-btn" onClick={leave} title={site('authLogout')} aria-label={site('authLogout')}><Icon name="exit" size={27} /></button>
      <LangButton />
      {failed && <p className="ph-chat-error ph-leave-error" role="alert">{t('offline')}</p>}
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

// O que está valendo: a perda de dano por frio ou calor e os boosts ligados, com o tempo que resta. Os outros espaços ficam vazios.
function Buffs({ boosts, climate: { feel, loss } }) {
  const { t } = useIdleText()
  const active = BOOST_EFFECTS.filter((id) => boosts[id] > 0)
  const weather = ['freezing', 'cold'].includes(feel) ? 'cold' : 'heat'
  const harm = `${t(`debuff_${weather}`)}: ${t('climateLoss').replace('{n}', loss)} ${t('climateTip')}`
  return (
    <div className="ph-buffs" title={active.length || loss ? undefined : t('noBuffs')}>
      {loss > 0 && <span className={`ph-debuff ph-debuff-${weather}`} role="img" title={harm} aria-label={harm}><Icon name={weather} size={18} /><small>-{loss}%</small></span>}
      {active.map((id) => {
        const label = `${t(`boost_${id}`)}: ${t(`boost_${id}Text`)}. ${timeLeft(boosts[id])}`
        return <span key={id} role="img" title={label} aria-label={label}><BoostIcon id={id} size={18} /><small>{timeLeft(boosts[id])}</small></span>
      })}
      {Array.from({ length: BUFF_SLOTS - active.length - (loss > 0 ? 1 : 0) }, (_, n) => <i key={n} />)}
    </div>
  )
}

// Quem joga: mostra o nickname; quem começou antes de ele existir vê o nome da conta ou do personagem.
function Character({ game, requests, answers, onOpen }) {
  const { t } = useIdleText()
  const { user } = useAuth()
  return (
    <section className="ph-panel" data-tour="character">
      <Title>{t('character')}</Title>
      <div className="ph-character">
        <div className="ph-char-side">
          <span className="ph-portrait"><TrainerSprite trainer={game.trainer} look={game.look} walking={!game.fainted} /></span>
          {SOCIAL.map(([id, icon]) => (
            <button key={id} className="ph-square" title={id === 'friends' && requests > 0 ? `${t(id)}. ${t('invites')}: ${requests}` : t(id)} onClick={() => onOpen(id)}>
              <Icon name={icon} size={36} /><span className="ph-sr">{t(id)}</span>
              {id === 'friends' && <Badge count={requests} />}
              {id === 'equipment' && <Badge count={game.freshGear} />}
            </button>
          ))}
          <button className="ph-square ph-missions" title={t('tipMissions')} onClick={() => onOpen('missions')}>
            <Icon name="missions" size={36} /><span className="ph-sr">{t('missions')}</span><Badge count={game.quests.ready} />
          </button>
        </div>
        <div className="ph-char-info">
          <strong>{game.nick || user?.username || t(game.trainer)}</strong>
          <span>{t('level')} <b>{game.level}</b></span>
          <Bar label={t('xp')} value={game.xp} max={xpToNext(game.level)} kind="xp" />
          <p>{t('defeated')} <b>{game.defeated}</b></p>
          <p>{t('caught')} <b>{sum(Object.values(game.caught))}</b></p>
          <h3>{t('buffs')}</h3>
          <Buffs boosts={game.boosts} climate={game.climate} />
          <div className="ph-shortcuts">
            <button className="ph-square ph-gear" title={t(answers > 0 ? 'supportAnswered' : 'settings')} onClick={() => onOpen('settings')}>
              <Icon name="gear" size={36} /><span className="ph-sr">{t('settings')}</span><Badge count={answers} />
            </button>
            <Temperature game={game} />
          </div>
        </div>
      </div>
    </section>
  )
}

// Quem está em campo e a equipe. Clicar abre a ficha. Troca pelo botão ou arrastando; arrastar para
// outra vaga muda o Pal de lugar.
function Pals({ engine, game, onInfo }) {
  const { t } = useIdleText()
  const { drag, grab, wasDragged } = usePalDrag((dragged, from, over) => {
    if (over === 'field') engine.setActive(dragged.id)
    else if (over === 'box') engine.store(dragged.id) // solto em cima do depósito aberto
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
  const swapTitle = next ? `${t('swapTo')} ${palName(next)} ${t('level')} ${next.level}` : t(team.length < 2 ? 'swapAlone' : 'swapNobody')
  const name = (p) => `${palName(p)} ${t('level')} ${p.level}`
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
          <button key={pal.id} className="ph-grab" title={`${t('seeInfo')}. ${t('dragField')}`} {...grab(pal, 'field')} onClick={() => { if (!wasDragged()) onInfo(pal.id) }}><PalSprite id={pal.species} kind={pal.kind} walking={!game.fainted} /></button>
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
                <PalSprite id={p.species} kind={p.kind} size={48} />
                <small>{t('level')} {p.level}</small>
                <i className="ph-mini-hp"><b style={{ width: `${(p.hp / p.maxHp) * 100}%` }} /></i>
              </button>
            )
          })}
        </div>
      </section>
      {drag && createPortal(<span className="ph-drag" style={{ left: drag.x, top: drag.y }} aria-hidden="true"><PalSprite id={drag.pal.species} kind={drag.pal.kind} walking /></span>, document.body)}
    </div>
  )
}

function Price({ cost }) {
  const { t } = useIdleText()
  return <><Icon name="coin" size={18} /> {cost}<span className="ph-sr"> {t('coins')}</span></>
}

function SphereShop({ engine, game }) {
  const { t } = useIdleText()
  const { lang } = useLanguage()
  return SPHERE_IDS.map((id) => {
    const { cost, strength } = SPHERES[id]
    const price = cost * SPHERE_PACK
    return (
      <div key={id} className="ph-card ph-entry">
        <SphereIcon id={id} size={44} />
        <div>
          <strong>{SPHERE_NAMES[id]}</strong>
          <small>{t('owned')}: {game.spheres[id] ?? 0} · {t('catchChance')}: ×{strength.toLocaleString(lang === 'pt' ? 'pt-BR' : 'en-US')}</small>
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
      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => <div key={n} className="ph-card"><strong>{t(`how${n}Title`)}</strong><p>{t(`how${n}`)}</p></div>)}
      <MedalGuide />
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

// A guilda ainda não existe: a janela só avisa.
function SoonWindow({ id }) {
  const { t } = useIdleText()
  return (
    <div className="ph-card ph-soon">
      <Icon name={id} size={90} alt={t(id)} />
      <strong>{t('bagSoon')}</strong>
      <p>{t(`${id}Text`)}</p>
    </div>
  )
}

const WINDOWS = { paldeck: Paldeck, map: MapWindow, shop: ShopWindow, inventory: Inventory, help: HelpWindow, patch: PatchWindow, boss: Battles, tower: Battles, dungeon: Dungeon, palInfo: PalInfo, deposit: Deposit, guild: SoonWindow, friends: Friends, profile: FriendProfile, palZoom: PalZoom, equipment: Equipment, resources: Resources, crafting: Crafting, missions: Missions, settings: Settings }

// covered: há outra janela aberta por cima desta.
function Window({ id, covered, onClose, ...props }) {
  const { t } = useIdleText()
  const closeRef = useRef(null)
  const Content = WINDOWS[id]

  // Ao fechar, o foco volta para onde estava: a rolagem da janela de baixo não se perde.
  useEffect(() => {
    const before = document.activeElement
    closeRef.current.focus()
    return () => { if (before?.isConnected) before.focus({ preventScroll: true }) }
  }, [])

  useEffect(() => {
    if (covered) return undefined // o Esc fecha só a janela da frente
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [covered, onClose])

  return (
    <div className={`ph-panel ph-window ph-window-${id}`} role="dialog" aria-label={t(id)}>
      <header>
        <Title>{t(id === 'tower' ? 'realms' : id)}</Title>
        <button ref={closeRef} className="ph-btn ph-icon-btn" onClick={onClose} title={t('close')} aria-label={t('close')}><Icon name="close" /></button>
      </header>
      <div className="ph-scroll"><Suspense fallback={<p>{t('loading')}</p>}><Content {...props} id={id} onClose={onClose} /></Suspense></div>
    </div>
  )
}

export default function Hud({ engine, game, requests = 0, onRequests, answers = 0, onAnswers }) {
  const { t } = useIdleText()
  const [open, show] = useState(null)
  const [above, setAbove] = useState([]) // janelas por cima dela, da de baixo para a da frente: { id, key, ... }
  const [openPal] = useState(() => (palId) => setAbove([{ id: 'palInfo', key: palId, palId }]))
  const openSkills = () => setAbove([{ id: 'palInfo', key: `${game.active}moves`, palId: game.active, startTab: 'palMoves' }])
  const [openProfile] = useState(() => (friend) => setAbove([{ id: 'profile', key: friend.nick, friend }]))
  const [openZoom] = useState(() => (pal) => setAbove((now) => [...now, { id: 'palZoom', key: 'zoom', pal }]))
  const [closeTop] = useState(() => () => setAbove((now) => now.slice(0, -1)))
  const [setOpen] = useState(() => (id) => { setAbove([]); show(id) })
  const [close] = useState(() => () => setOpen(null))
  // Mutado, nem o celular nem a aba Avisos mostram novidades da caçada.
  const [muted, toggleMuted] = useStoredFlag('palidle.muted.v1')
  const touring = !game.tour
  const { immersive, daylight, darkPanels, hotkeys, size } = useSettings()
  const auto = useAutoSize()
  const alone = immersive && !touring // só o mapa na tela

  // Teclas de 1 a 5: põem em campo o Pal daquela vaga.
  useEffect(() => {
    if (!hotkeys || touring) return undefined
    const onKey = (e) => {
      if (!/^[1-5]$/.test(e.key) || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, select')) return
      const pal = engine.getSnapshot().team.find((p) => p.slot === Number(e.key) - 1)
      if (pal) engine.setActive(pal.id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [engine, hotkeys, touring])

  const going = game.leaving && (game.leaving === 'base' ? 'base' : 'map') // o botão que mostra a saída marcada
  const locked = !game.base && !game.dungeon.run && (game.fighting || game.baseLock > 0)

  const openDeposit = () => setOpen('deposit')
  const openResources = () => setOpen('resources')
  const openCrafting = () => setOpen('crafting')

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
    <main className={['ph-hud', (darkPanels || (daylight && game.clock.night)) && 'ph-night', alone && 'ph-immersive'].filter(Boolean).join(' ')} style={{ '--ui': (size === 'auto' ? auto : Number(size)) / 100 }} inert={touring}>
      <TopBar game={game} onNews={() => setOpen(open === 'patch' ? null : 'patch')} />
      <div className="ph-stage">
        <Scene engine={engine} game={game} onDeposit={openDeposit} onResources={openResources} onCrafting={openCrafting} onSkills={openSkills}>
          <nav className="ph-dock" data-tour="menu">
            {MENU.map(([id, icon, size = 30]) => (
              <button
                key={id}
                disabled={id === 'base' && Boolean(game.dungeon.run)}
                title={id === 'base' && game.dungeon.run ? t('inDungeon') : id === going ? `${t('leavingHint')}: ${t(game.leaving)}` : id !== 'base' ? t(`tip_${id}`) : t(game.base ? 'backToHunt' : locked ? 'baseLocked' : 'tip_base')}
                aria-pressed={id === going || (id === 'base' ? game.base : id === open)}
                className={id === 'base' && locked && id !== going ? 'ph-held' : undefined}
                onClick={() => handleMenu(id)}
              >
                <Icon name={icon} size={size} />{id === going ? t('leaving') : id === 'base' && locked ? (game.baseLock > 0 ? `${game.baseLock} s` : t('fightingNow')) : t(id)}
              </button>
            ))}
          </nav>
        </Scene>
        <div className="ph-col ph-left">
          <Character game={game} requests={requests} answers={answers} onOpen={setOpen} />
          <Pals engine={engine} game={game} onInfo={openPal} />
        </div>
        <div className="ph-col ph-right" data-tour="phone">
          <Phone engine={engine} game={game} muted={muted} onMute={toggleMuted} onWindow={setOpen} />
          <ChatBox log={game.log} notices={game.notices} nick={game.nick} muted={muted} />
        </div>
        {alone && <button className="ph-btn ph-leave-immersive" title={t('leaveImmersive')} onClick={() => setSetting('immersive', false)}>{t('leaveImmersive')}</button>}
        {game.inbox.length > 0 && !touring && <GiftWindow gifts={game.inbox} onClose={engine.clearInbox} />}
        {open && <Window key={open} id={open} covered={above.length > 0} engine={engine} game={game} onInfo={openPal} onProfile={openProfile} onRequests={onRequests} answers={answers} onAnswers={onAnswers} onClose={close} />}
        {above.map(({ key, ...one }, n) => <Window key={key} {...one} covered={n < above.length - 1} teamLocked={open !== 'deposit'} engine={engine} game={game} onZoom={openZoom} onClose={closeTop} />)}
      </div>
    </main>
    {touring && <Tour name={game.nick || t(game.trainer)} onDone={engine.finishTour} />}
    </>
  )
}

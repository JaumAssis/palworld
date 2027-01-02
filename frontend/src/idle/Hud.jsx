import { Suspense, lazy, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { Link, useSearchParams } from 'react-router-dom'
import { isHuman, xpToNext } from './balance'
import { BOOST_EFFECTS, COIN_SPHERES, POTIONS, POTION_COSTS, SIN_POTION, SPHERES, SPHERE_PACK, TEAM_MAX } from './engine'
import { useAuth } from '../auth/AuthContext'
import { useLanguage } from '../i18n/LanguageContext'
import { PATCH_NOTES } from './patchNotes'
import { lookOf } from './palSkins'
import { SPHERE_NAMES, palName, useIdleText } from './strings'
import Arena from './Arena'
import Automations from './Automations'
import Badge from './Badge'
import { BLESSINGS } from './blessRules'
import { BOUNTY } from './wantedRules'
import { VIP_XP } from './orbRules'
import { statLine } from './gearText'
import { RAID_LEVEL, STEAL, THIEF } from './raidRules'
import { offersOf } from './statueRules'
import { BUTCHER, FRIGHT } from './sacrificeRules'
import Bless from './Bless'
import Statue from './Statue'
import anubisArt from './bag/anubis.png'
import blessArt from './bag/bless.png'
import Bar from './Bar'
import Battles from './Battles'
import ChatBox from './ChatBox'
import Colosseum from './Colosseum'
import DailyGift from './DailyGift'
import Discord from './Discord'
import Dungeon from './Dungeon'
import Leaders from './Leaders'
import Equipment from './Equipment'
import FriendProfile from './FriendProfile'
import Friends from './Friends'
import GiftWindow from './GiftWindow'
import VictoryWindow from './VictoryWindow'
import Guild from './Guild'
import GuildEmblem from './GuildEmblem'
import { createGuild } from './guildDeals'
import { coinBonus } from './guildRules'
import FoldButton from './FoldButton'
import Icon from './Icon'
import Inventory, { Pals as Deposit } from './Inventory'
import LangButton from './LangButton'
import MapWindow from './MapWindow'
import Missions from './Missions'
import { MobileBar, MoreSheet } from './Mobile'
import OrbShop from './OrbShop'
import SkinShop from './SkinShop'
import Vote from './Vote'
import VoteLink from './VoteLink'
import { useMobile } from './useMobile'
import Paldeck from './Paldeck'
import PalSprite from './PalSprite'
import PalZoom from './PalZoom'
import Phone from './Phone'
import PixelText from './PixelText'
import PixelTitle from './PixelTitle'
import PotionIcon from './PotionIcon'
import Raid from './Raid'
import Camps from './Camps'
import Wanted from './Wanted'
import Room, { RoomFoe } from './Room'
import { createParty } from './party'
import { createDrafts } from './drafts'
import { createDuels } from './duels'
import DraftResult from './DraftResult'
import DuelResult, { DuelNews } from './DuelResult'
import Market from './Market'
import { createMarket } from './marketDeals'
import Resources from './Resources'
import Storage from './Storage'
import { stopwatch } from './clock'
import { timeLeft } from './duration'
import EventBanner from './EventBanner'
import Crafting from './Crafting'
import Incubator from './Incubator'
import Scene from './Scene'
import Settings from './Settings'
import SphereIcon from './SphereIcon'
import { useLeave } from './session'
import { setSetting, useAutoSize, useSettings } from './preferences'
import { usePalDrag } from './usePalDrag'
import { HIDE_KEY, WINDOW_KEYS, keyFor, useHotkeys } from './useHotkeys'
import { useStoredFlag } from './useStoredFlag'
import Temperature from './Temperature'
import Tour from './Tour'
import BoostIcon from './BoostIcon'
import TrainerSprite from './TrainerSprite'
import './hud.css'

const PalInfo = lazy(() => import('./PalInfo')) // traz as fichas de todas as espécies, só quando alguém abre
const Wiki = lazy(() => import('./Wiki'))
const MENU = [['base', 'base', 36], ['paldeck', 'book', 36], ['map', 'map', 36], ['inventory', 'bag', 36], ['help', 'help', 36]]
// No celular: team, phone e more abrem uma folha, e o resto fica dentro delas.
const TOUCH_MENU = [['squadTab', 'pal', 32], ['base', 'base', 32], ['map', 'map', 32], ['inventory', 'bag', 32], ['phone', 'phone', 30], ['more', 'more', 30]]
const SHEETS = ['squadTab', 'phone', 'more']
const TOUR_AT = { squadTab: 'pals', phone: 'phone', more: 'top' }

function Title({ children, extra }) {
  return <h2 className="ph-title"><PixelText>{children}</PixelText>{extra}</h2>
}

function TopBar({ game, open, people, onOpen, onNews }) {
  const { t, num } = useIdleText()
  const { t: site } = useLanguage()
  const { leave, failed } = useLeave()
  return (
    <header className="pl-top ph-top" data-tour="top">
      <Link className="pl-brand" to="/idle" title={t('home')} aria-label={t('home')}><PixelTitle /></Link>
      <EventBanner events={game.events} />
      <div className="ph-chips">
        <p className="ph-chip" title={t('onlineNow')}><SphereIcon id="pal" size={28} /><strong>{num(people)}</strong> {t('online')}</p>
        <button className={`ph-chip ph-gift${game.gift.ready ? ' ph-gift-ready' : ''}`} title={t(game.gift.ready ? 'tipGiftReady' : 'tipDailyGift')} aria-label={t('dailyGift')} aria-pressed={open === 'dailyGift'} onClick={() => onOpen(open === 'dailyGift' ? null : 'dailyGift')}>
          <Icon name="gift" size={36} /><Badge count={game.gift.ready ? 1 : 0} label="dailyGiftReady" />
        </button>
        {game.voteWait !== null && game.nick && <VoteLink wait={game.voteWait} count={game.voteCount} open={open === 'vote'} onOpen={() => onOpen(open === 'vote' ? null : 'vote')} />}
      </div>
      <Shrines game={game} open={open} onOpen={onOpen} />
      <button className="ph-news-btn" onClick={onNews} title={t('patch')} aria-label={t('patch')}><Icon name="news" size={30} /></button>
      <button className="ph-news-btn ph-disc-btn" title={t('tipDiscWindow')} aria-label={t('discord')} aria-pressed={open === 'discord'} onClick={() => onOpen(open === 'discord' ? null : 'discord')}><Icon name="discord" size={36} /></button>
      <button className="ph-news-btn" onClick={leave} title={site('authLogout')} aria-label={site('authLogout')}><Icon name="exit" size={27} /></button>
      <LangButton />
      {failed && <p className="ph-chat-error ph-leave-error" role="alert">{t('offline')}</p>}
    </header>
  )
}

const NO_GUILD = { guild: null, news: 0 }
const SOCIAL = [['guild', 'guild'], ['friends', 'friends'], ['equipment', 'armor']]
const WALLET = [['coins', 'coin'], ['doge', 'doge'], ['orbs', 'orb'], ['tokens', 'token']]
const PERK_ICONS = { boost: 'guild', rank: 'swords', raid: 'boss' } // os da guilda
const BUFF_SLOTS = 12 // com mais do que isso, a janela cresce

// Quantas vezes um efeito ruim somou.
const Times = ({ n }) => n > 1 && <b className="ph-times">×{n}</b>

// O que está valendo: a perda de dano por frio ou calor, o Ladrão, os efeitos do Sacrifício, a bênção, o VIP e os boosts ligados, com o tempo que resta. Os outros espaços ficam vazios.
function Buffs({ game: { events, bountyLeft, boosts, bless, ritual, frightLoss, guildBuffs, thiefLeft: thief, thiefLoss, vipLeft, climate: { feel, loss } } }) {
  const { t, lang } = useIdleText()
  const [folded, toggle] = useStoredFlag('palidle.min.buffs.v1')
  const server = events.filter(({ wait, notice }) => wait === 0 && !notice)
  const active = BOOST_EFFECTS.filter((id) => boosts[id] > 0)
  const weather = ['freezing', 'cold'].includes(feel) ? 'cold' : 'heat'
  const harm = `${t(`debuff_${weather}`)}: ${t('climateLoss').replace('{n}', loss.toLocaleString(t('locale')))} ${t('climateTip')}`
  const blessed = bless.tier > 0 && `${t('bless')}: ${statLine(bless.stat, BLESSINGS[bless.stat][bless.tier - 1], t)}, ${bless.tier} ${t(bless.tier === 1 ? 'starOne' : 'starMany')}. ${timeLeft(bless.left)}`
  const scared = ritual.fright > 0 && `${t('sacGot_fright')} ${t('scaredNow').replace('{loss}', frightLoss)} ${timeLeft(ritual.fright)}`
  const butcher = ritual.butcher > 0 && `${t('sacGot_butcher')} ${t('sacButcherText').replace('{atk}', BUTCHER.atk).replace('{xp}', BUTCHER.xp).replace('{time}', BUTCHER.minutes)} ${timeLeft(ritual.butcher)}`
  const robber = thief > 0 && `${t('thief')}: ${t('thiefText').replace('{loss}', thiefLoss)} ${timeLeft(thief)}`
  const bounty = bountyLeft > 0 && `${t('bounty')}: ${t('bountyText').replace('{coins}', BOUNTY.coins).replace('{loot}', BOUNTY.loot)} ${timeLeft(bountyLeft)}`
  const vip = vipLeft > 0 && `VIP: ${t('vipXp').replace('{n}', VIP_XP * 100)} ${timeLeft(vipLeft)}`
  const shared = guildBuffs.map(({ id, n, left }) => ({ id, left, label: `${t(`perk_${id}`)}: ${t(`perk_${id}Text`).replace('{n}', n)}${left ? ` ${timeLeft(left)}` : ''}`, n }))
  const taken = [vip, loss > 0, robber, scared, blessed, butcher, bounty].filter(Boolean).length + server.length + active.length + shared.length
  return (
    <section className={folded ? 'ph-panel ph-folded' : 'ph-panel'}>
      <Title extra={<>{taken > 0 && <span className="ph-fold-note">{taken}</span>}<FoldButton name={t('buffs')} folded={folded} onToggle={toggle} /></>}>{t('buffs')}</Title>
      {!folded && <div className="ph-buffs" title={taken > 0 ? undefined : t('noBuffs')}>
      {loss > 0 && <span className={`ph-debuff ph-debuff-${weather}`} role="img" title={harm} aria-label={harm}><Icon name={weather} size={18} /><small>-{loss.toLocaleString(t('locale'))}%</small></span>}
      {robber && <span className="ph-debuff" role="img" title={robber} aria-label={robber}><Icon name="thief" size={18} /><Times n={thiefLoss / THIEF.loss} /><small>{timeLeft(thief)}</small></span>}
      {scared && <span className="ph-debuff" role="img" title={scared} aria-label={scared}><Icon name="fright" size={18} /><Times n={frightLoss / FRIGHT.loss} /><small>{timeLeft(ritual.fright)}</small></span>}
      {server.map((one) => {
        const label = `${one[lang] || one.pt || t('serverBonus')}. ${one.places?.length > 0 ? `${t('onlyAt')} ${one.places.map((place) => t(`place_${place}`)).join(', ')}. ` : ''}${t('eventEnds').replace('{time}', timeLeft(one.left))}`
        return <span key={`event${one.id}`} role="img" title={label} aria-label={label}><Icon name="event" size={18} /><small>{timeLeft(one.left)}</small></span>
      })}
      {vip && <span role="img" title={vip} aria-label={vip}><Icon name="orb" size={18} /><small>{timeLeft(vipLeft)}</small></span>}
      {shared.map(({ id, n, left, label }) => <span key={id} role="img" title={label} aria-label={label}><Icon name={PERK_ICONS[id]} size={18} /><small>{left ? timeLeft(left) : `+${n}%`}</small></span>)}
      {butcher && <span role="img" title={butcher} aria-label={butcher}><Icon name="cleaver" size={18} /><small>{timeLeft(ritual.butcher)}</small></span>}
      {bounty && <span role="img" title={bounty} aria-label={bounty}><Icon name="wanted" size={18} /><small>{timeLeft(bountyLeft)}</small></span>}
      {blessed && <span role="img" title={blessed} aria-label={blessed}><img src={blessArt} alt={t('art_bless')} width={25} height={18} /><small className="ph-stars">{'★'.repeat(bless.tier)}</small></span>}
      {active.map((id) => {
        const label = `${t(`boost_${id}`)}: ${t(`boost_${id}Text`)}. ${timeLeft(boosts[id])}`
        return <span key={id} role="img" title={label} aria-label={label}><BoostIcon id={id} size={18} /><small>{timeLeft(boosts[id])}</small></span>
      })}
      {Array.from({ length: Math.max(0, BUFF_SLOTS - taken) }, (_, n) => <i key={n} />)}
      </div>}
    </section>
  )
}

// Moedas, Dogecoins, Orbes de Dragão Valiosos e fichas de chefe. Com o painel recolhido, só os desenhos e os números.
function Wallet({ game }) {
  const { t, num } = useIdleText()
  return <div className="ph-wallet">{WALLET.map(([key, icon]) => <p key={key} title={t(key)}><Icon name={icon} size={18} /><span>{t(key)}</span> <b>{num(game[key])}</b></p>)}</div>
}

// Quem joga: mostra o nickname; quem começou antes de ele existir vê o nome da conta ou do personagem.
function Character({ game, requests, answers, guild: { guild, news }, onOpen }) {
  const { t } = useIdleText()
  const { user } = useAuth()
  const [folded, toggle] = useStoredFlag('palidle.min.character.v1')
  const title = (
    <Title extra={
      <>
        {folded && <><span className="ph-fold-note">{t('level')} <b>{game.level}</b></span><Badge count={requests + news + answers + game.freshGear} /></>}
        <FoldButton name={t('character')} folded={folded} onToggle={toggle} />
      </>
    }>{t('character')}</Title>
  )
  if (folded) return <section className="ph-panel ph-folded" data-tour="character">{title}<Wallet game={game} /></section>
  return (
    <section className="ph-panel" data-tour="character">
      {title}
      <div className="ph-character">
        <div className="ph-char-side">
          <span className="ph-portrait"><TrainerSprite trainer={game.trainer} look={game.look} walking={!game.fainted} /></span>
          {SOCIAL.map(([id, icon]) => (
            <button key={id} className="ph-square" title={id === 'friends' && requests > 0 ? `${t(id)}. ${t('invites')}: ${requests}` : id === 'guild' && guild ? `${t(id)}: ${guild.name}` : t(id)} onClick={() => onOpen(id)}>
              <Icon name={icon} size={36} /><span className="ph-sr">{t(id)}</span>
              {id === 'friends' && <Badge count={requests} />}
              {id === 'guild' && <Badge count={news} label="guildNews" />}
              {id === 'equipment' && <Badge count={game.freshGear} />}
            </button>
          ))}
        </div>
        <div className="ph-char-info">
          <strong>{game.nick || user?.username || t(game.trainer)}</strong>
          {guild && <span className="ph-guild-line" title={`${t('guild')}: ${guild.name}. ${t('guildBonus').replace('{n}', coinBonus(guild.level))}`}><GuildEmblem emblem={guild.emblem} size={20} /> {guild.tag}</span>}
          <span>{t('level')} <b>{game.level}</b></span>
          <Bar label={t('xp')} value={game.xp} max={xpToNext(game.level)} kind="xp" />
          <Wallet game={game} />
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

// Atalhos para as missões e as duas estátuas do Inventário. O número avisa dos prêmios de missão, do sorteio grátis e das efígies que já dá para entregar.
function Shrines({ game, open, onOpen }) {
  const { t } = useIdleText()
  return (
    <div className="ph-shrines">
      <button className={`ph-square${game.quests.ready > 0 ? ' ph-gift-ready' : ''}`} title={t('tipMissions')} aria-pressed={open === 'missions'} onClick={() => onOpen(open === 'missions' ? null : 'missions')}>
        <Icon name="quests" size={36} /><span className="ph-sr">{t('missions')}</span><Badge count={game.quests.ready} />
      </button>
      {[['bless', blessArt, game.bless.cost === 0 ? 1 : 0, 'blessWaiting'], ['statue', anubisArt, offersOf(game), 'offerMany']].map(([id, art, count, label]) => (
        <button key={id} className="ph-square" title={`${t(id)}: ${t(`${id}Text`)}${count > 0 ? `. ${id === 'statue' ? `${count} ` : ''}${t(count === 1 && id === 'statue' ? 'offerOne' : label)}` : ''}`} aria-pressed={open === id} onClick={() => onOpen(open === id ? null : id)}>
          <img src={art} alt={t(`art_${id}`)} width={44} height={32} /><span className="ph-sr">{t(id)}</span><Badge count={count} label={label} />
        </button>
      ))}
    </div>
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
  const next = [...team.slice(index + 1), ...team.slice(0, index)].find((p) => p.hp > 0 && !isHuman(p.species))
  const swapTitle = next ? `${t('swapTo')} ${palName(next)} ${t('level')} ${next.level}` : t(team.length < 2 ? 'swapAlone' : 'swapNobody')
  const name = (p) => `${palName(p)} ${t('level')} ${p.level}`
  const over = (id) => drag?.over === String(id) || undefined
  const [noField, toggleField] = useStoredFlag('palidle.min.field.v1')
  const [noTeam, toggleTeam] = useStoredFlag('palidle.min.team.v1')

  return (
    <div className={`ph-pals${drag ? ' ph-dragging' : ''}`} data-tour="pals">
      <section className={noField ? 'ph-panel ph-folded' : 'ph-panel'}>
        <Title extra={
          <>
            {noField ? (
              <span className="ph-fold-note" title={`${name(pal)}. ${game.hp}/${game.maxHp} ${t('hp')}`}>{palName(pal)} <b>{Math.ceil((game.hp / game.maxHp) * 100)}%</b></span>
            ) : (
              <button className="ph-btn ph-swap" disabled={!next} title={swapTitle} onClick={() => engine.setActive(next.id)}>
                <Icon name="swap" size={16} />{t('swap')}
              </button>
            )}
            <FoldButton name={t('inField')} folded={noField} onToggle={toggleField} />
          </>
        }>{t('inField')}</Title>
        {!noField && <div className="ph-card ph-field" data-drop="field" data-over={over('field')}>
          <button key={pal.id} className="ph-grab" title={`${t('seeInfo')}. ${t('dragField')}`} {...grab(pal, 'field')} onClick={() => { if (!wasDragged()) onInfo(pal.id) }}><PalSprite id={pal.species} kind={lookOf(pal)} walking={!game.fainted} /></button>
          <div>
            <strong>{name(pal)}</strong>
            <small>{t('power')} {game.power}</small>
            <Bar label={t('hp')} value={game.hp} max={game.maxHp} kind="hp" />
            <Bar label={t('xp')} value={pal.xp} max={xpToNext(pal.level)} kind="xp" />
          </div>
        </div>}
      </section>
      <section className={noTeam ? 'ph-panel ph-folded' : 'ph-panel'}>
        <Title extra={<><span className="ph-fold-note">{team.length}/{TEAM_MAX}</span><FoldButton name={t('team')} folded={noTeam} onToggle={toggleTeam} /></>}>{t('team')}</Title>
        {!noTeam && <div className="ph-team">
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
                <PalSprite id={p.species} kind={lookOf(p)} size={48} />
                <small>{t('level')} {p.level}</small>
                <i className="ph-mini-hp"><b style={{ width: `${(p.hp / p.maxHp) * 100}%` }} /></i>
              </button>
            )
          })}
        </div>}
      </section>
      {drag && createPortal(<span className="ph-drag" style={{ left: drag.x, top: drag.y }} aria-hidden="true"><PalSprite id={drag.pal.species} kind={lookOf(drag.pal)} walking /></span>, document.body)}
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
  return COIN_SPHERES.map((id) => {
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
  return Object.entries(POTION_COSTS).map(([id, cost]) => (
    <div key={id} className="ph-card ph-entry">
      <PotionIcon id={id} />
      <div>
        <strong>{t(`potion_${id}`)}</strong>
        <small>{id === SIN_POTION ? t('sinText') : `${t('heals')} ${POTIONS[id].heal * 100}% ${t('ofHp')}`} · {t('owned')}: {game.potions[id] ?? 0}</small>
      </div>
      <button className="ph-btn" title={`${t('buy')} ${t(`potion_${id}`)}: ${cost} ${t('coins')}`} disabled={game.coins < cost} onClick={() => engine.buyPotion(id)}><Price cost={cost} /></button>
    </div>
  ))
}

const SHOP_TABS = { spheres: SphereShop, potions: PotionShop, orbShop: OrbShop }

function ShopWindow(props) {
  const { t } = useIdleText()
  const [tab, setTab] = useState(Object.hasOwn(SHOP_TABS, props.id) ? props.id : 'spheres')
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

function PatchWindow() {
  const { lang } = useLanguage()
  return PATCH_NOTES.map((note) => (
    <section key={note.date} className="ph-card ph-patch">
      <h3>{new Date(`${note.date}T12:00`).toLocaleDateString(lang === 'pt' ? 'pt-BR' : 'en-US', { dateStyle: 'long' })}</h3>
      <ul>{note[lang].map((text) => <li key={text}>{text}</li>)}</ul>
    </section>
  ))
}

const WINDOWS = { paldeck: Paldeck, map: MapWindow, shop: ShopWindow, orbShop: ShopWindow, inventory: Inventory, help: Wiki, patch: PatchWindow, vote: Vote, discord: Discord, boss: Battles, tower: Battles, leaders: Leaders, dungeon: Dungeon, wanted: Wanted, camps: Camps, pvp: Arena, colosseum: Colosseum, raid: Raid, market: Market, palInfo: PalInfo, deposit: Deposit, guild: Guild, friends: Friends, profile: FriendProfile, palZoom: PalZoom, equipment: Equipment, resources: Resources, storage: Storage, crafting: Crafting, incubator: Incubator, bless: Bless, statue: Statue, missions: Missions, skins: SkinShop, dailyGift: DailyGift, settings: Settings, automations: Automations, room: Room }

// orbShop é a Loja, já aberta na aba Orbes.
// A passagem secreta: a Loja gira e vira o Mercado Clandestino, e de volta.
const TITLES = { tower: 'realms', skins: 'skinShop', orbShop: 'shop' } // as que têm outro nome no alto
const PASSAGE = { shop: 'market', market: 'shop' }
const TURN_MS = 400 // meia volta; a mesma de ph-turn em hud.css

// covered: há outra janela aberta por cima desta. turn: 'out' (saindo pela passagem) ou 'in' (chegando).
function Window({ id, covered, turn, onPassage, onClose, ...props }) {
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
    <div className={`ph-panel ph-window ph-window-${id}${turn ? ` ph-turn-${turn}` : ''}`} role="dialog" aria-label={t(id)}>
      <header>
        <Title>{t(TITLES[id] ?? id)}</Title>
        {PASSAGE[id] && onPassage && (
          <button className={`ph-btn ph-icon-btn ph-passage ph-passage-${id}`} disabled={turn === 'out'} title={t(`tip_passage_${PASSAGE[id]}`)} aria-label={t(`tip_passage_${PASSAGE[id]}`)} onClick={() => onPassage(PASSAGE[id])}>
            <Icon name={PASSAGE[id]} size={28} />
          </button>
        )}
        <button ref={closeRef} className="ph-btn ph-icon-btn" onClick={onClose} title={t('close')} aria-label={t('close')}><Icon name="close" /></button>
      </header>
      <div className="ph-scroll"><Suspense fallback={<p>{t('loading')}</p>}><Content {...props} id={id} onClose={onClose} /></Suspense></div>
    </div>
  )
}

// Um amigo chamou para lutar, ou o motivo de a sala ter fechado.
function PartyNews({ party, state: { invite, message, room } }) {
  const { t } = useIdleText()
  if (invite) {
    return (
      <div className="ph-panel ph-invite" role="alertdialog" aria-label={t('partyInvite')}>
        <p><strong>{invite.from}</strong> {t('partyCalls')} <strong><RoomFoe foe={invite.foe} /></strong></p>
        <div className="ph-ask">
          <button className="ph-btn" title={t('tipAcceptParty')} onClick={() => party.answer(true)}>{t('accept')}</button>
          <button className="ph-btn" title={t('decline')} onClick={() => party.answer(false)}>{t('decline')}</button>
        </div>
      </div>
    )
  }
  if (room || !message) return null
  return (
    <div className="ph-panel ph-invite" role="status">
      <p>{t(message)}</p>
      <button className="ph-btn" title={t('close')} onClick={party.clearMessage}>{t('close')}</button>
    </div>
  )
}

// Uma vez só, ao chegar ao nível das invasões.
function RaidsOpen({ guarded, onOpen, onLater }) {
  const { t } = useIdleText()
  return (
    <div className="ph-panel ph-window ph-window-gift ph-victory" role="dialog" aria-label={t('raidsOpenTitle')}>
      <h2 className="ph-title"><PixelText>{t('raidsOpenTitle')}</PixelText></h2>
      <div className="ph-scroll">
        <Icon name="raid" size={112} />
        <p><strong>{t('raidsOpenLead').replace('{n}', RAID_LEVEL)}</strong></p>
        <p>{t('raidsOpenText').replace('{steal}', Math.round(STEAL * 100))}</p>
        <p className="ph-card">{t(guarded ? 'raidsOpenGuarded' : 'raidsOpenGuard')}</p>
        <div className="ph-ask">
          <button className="ph-btn" autoFocus title={t('tipSetGuard')} onClick={onOpen}>{t(guarded ? 'seeRaids' : 'setGuard')}</button>
          <button className="ph-btn" title={t('tipLater')} onClick={onLater}>{t('later')}</button>
        </div>
      </div>
    </div>
  )
}

// A base sem ninguém para defender. "Depois" esconde o aviso até o jogo ser aberto de novo; o número no ícone fica.
function GuardAlert({ onOpen, onLater }) {
  const { t } = useIdleText()
  return (
    <div className="ph-panel ph-alert" role="status">
      <Icon name="raid" size={36} />
      <p>{t('raidUnguarded')}</p>
      <div className="ph-ask">
        <button className="ph-btn" title={t('tipSetGuard')} onClick={onOpen}>{t('setGuard')}</button>
        <button className="ph-btn" title={t('tipLater')} onClick={onLater}>{t('later')}</button>
      </div>
    </div>
  )
}

// A fila do PvP anda mesmo com a janela fechada. Na automática, que fica sempre ligada, a barra é pequena.
function QueueBar({ duel: { phase, seconds, count }, auto, onOpen, onLeave }) {
  const { t } = useIdleText()
  const searching = phase === 'queue'
  return (
    <div className={`ph-panel ph-queue${auto ? ' ph-queue-auto' : ''}`} role="status">
      <Icon name="pvp" size={auto ? 24 : 50} />
      <div className="ph-queue-text">
        {!auto && <strong>{t('pvp')}</strong>}
        <span>{t(auto ? 'autoQueue' : 'searching')} {searching && <b>{stopwatch(seconds)}</b>}</span>
        {!auto && <small>{t('inQueue')}: {count}</small>}
      </div>
      <div className="ph-queue-go">
        <button className="ph-btn" title={t('tip_pvp')} onClick={onOpen}>{t('openQueue')}</button>
        <button className="ph-btn" title={t(auto ? 'tipStopAuto' : 'tipLeaveQueue')} onClick={onLeave}>{t(auto ? 'turnOff' : 'leaveQueue')}</button>
      </div>
    </div>
  )
}

// A Arena com a janela fechada: a fila anda, e a partida também.
function DraftBar({ draft: { phase, seconds, count }, onOpen, onLeave }) {
  const { t } = useIdleText()
  const searching = phase === 'queue'
  return (
    <div className="ph-panel ph-queue" role="status">
      <Icon name="colosseum" size={56} />
      <div className="ph-queue-text">
        <strong>{t('colosseum')}</strong>
        <span>{t(searching ? 'searching' : 'draftOn')} {searching && <b>{stopwatch(seconds)}</b>}</span>
        {searching && <small>{t('inQueue')}: {count}</small>}
      </div>
      <div className="ph-queue-go">
        <button className="ph-btn" title={t('tip_colosseum')} onClick={onOpen}>{t('openQueue')}</button>
        {searching && <button className="ph-btn" title={t('tipLeaveQueue')} onClick={onLeave}>{t('leaveQueue')}</button>}
      </div>
    </div>
  )
}

// party: a sala de luta (party.js). Sem ela, uma sala que não chama ninguém. onSync grava o progresso no servidor na hora.
export default function Hud({ engine, game, onSync, party: online, duels: arena, drafts: coliseum, market: bazaar, guilds: society, guild = NO_GUILD, people = 1, requests = 0, onRequests, answers = 0, onAnswers }) {
  const { t } = useIdleText()
  // Quem volta do Google ou do Discord para vincular a conta chega com ?contas=, e as Configurações já abrem. Com ?discord=, a janela do Discord.
  const [params, setParams] = useSearchParams()
  const [returned, setReturned] = useState(() => params.get('contas') ?? params.get('discord'))
  useEffect(() => { if (params.has('contas') || params.has('discord')) setParams({}, { replace: true }) }, [params, setParams])
  const [open, show] = useState(() => (params.has('contas') ? 'settings' : params.has('discord') ? 'discord' : null))
  const [offline] = useState(() => createParty(engine, null))
  const party = online ?? offline
  const lobby = useSyncExternalStore(party.subscribe, party.getSnapshot)
  const [noArena] = useState(() => createDuels(null))
  const duels = arena ?? noArena
  const [noDrafts] = useState(() => createDrafts(null))
  const drafts = coliseum ?? noDrafts
  const draft = useSyncExternalStore(drafts.subscribe, drafts.getSnapshot)
  const [noMarket] = useState(() => createMarket(engine, null))
  const market = bazaar ?? noMarket
  const [noSociety] = useState(() => createGuild(engine, null, null))
  const guilds = society ?? noSociety
  const duel = useSyncExternalStore(duels.subscribe, duels.getSnapshot)
  const [phase, setPhase] = useState('idle')
  const [watching, setWatching] = useState(false) // uma luta do PvP ou uma invasão na tela
  const [later, setLater] = useState(false)
  const [above, setAbove] = useState([]) // janelas por cima dela, da de baixo para a da frente: { id, key, ... }
  const [openPal] = useState(() => (palId) => setAbove([{ id: 'palInfo', key: palId, palId }]))
  const openSkills = () => setAbove([{ id: 'palInfo', key: `${game.active}moves`, palId: game.active, startTab: 'palMoves' }])
  const [openProfile] = useState(() => (friend) => setAbove([{ id: 'profile', key: friend.nick, friend }]))
  const [openZoom] = useState(() => (pal) => setAbove((now) => [...now, { id: 'palZoom', key: 'zoom', pal }]))
  const [closeTop] = useState(() => () => setAbove((now) => now.slice(0, -1)))
  const [turn, setTurn] = useState(null) // { side: 'out' | 'in', to }
  const [setOpen] = useState(() => (id) => { setAbove([]); setTurn(null); setReturned(null); show(id) })
  const passage = (to) => (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? setOpen(to) : setTurn({ side: 'out', to }))
  useEffect(() => {
    if (!turn) return undefined
    const timer = setTimeout(() => {
      if (turn.side === 'out') {
        setOpen(turn.to)
        setTurn({ side: 'in' })
      } else setTurn(null)
    }, TURN_MS)
    return () => clearTimeout(timer)
  }, [turn, setOpen])
  const [close] = useState(() => () => setOpen(null))
  const [openGuild] = useState(() => () => setOpen('guild'))
  const [popped, setPopped] = useState(false) // a janela do PvP abriu sozinha, só para a luta
  // Achou oponente: a luta abre em qualquer tela e, no fim, dá lugar ao resultado.
  if (phase !== duel.phase) {
    setPhase(duel.phase)
    if (duel.phase === 'fight') {
      setPopped(open !== 'pvp')
      setOpen('pvp')
    } else if (phase === 'fight' && popped) {
      setPopped(false)
      if (open === 'pvp') setOpen(null)
    }
  }
  // Na Arena, cada etapa tem hora para acabar: a janela abre em qualquer tela. No fim, ela fecha se tinha aberto sozinha.
  const [draftPhase, setDraftPhase] = useState('idle')
  const [draftPopped, setDraftPopped] = useState(false)
  const drafting = ['pick', 'place', 'fight'].includes(draft.phase)
  if (draftPhase !== draft.phase) {
    setDraftPhase(draft.phase)
    if (drafting && open !== 'colosseum') {
      setDraftPopped(true)
      setOpen('colosseum')
    } else if (draft.phase === 'idle' && draftPopped) {
      setDraftPopped(false)
      if (open === 'colosseum') setOpen(null)
    }
  }
  const showing = drafting || draft.result // nada mais aparece por cima
  // No celular, a equipe, o celular do jogo, o chat e o "Mais" abrem em uma folha, embaixo das janelas.
  const mobile = useMobile()
  const [sheet, setSheet] = useState(null)
  const [showChat] = useState(() => (on) => setSheet(on ? 'chat' : null))
  const scene = game.battle ? 'battle' : game.dungeon.run ? 'run' : game.base ? 'base' : 'hunt'
  const [lastScene, setLastScene] = useState(scene)
  if (scene !== lastScene) {
    setLastScene(scene)
    if (scene !== 'hunt') setSheet(null) // começou uma luta, ou a pessoa foi para a base: o mapa aparece
  }
  // Mutado, nem o celular nem a aba Avisos mostram novidades da caçada.
  const [muted, toggleMuted] = useStoredFlag('palidle.muted.v1')
  const touring = !game.tour
  const { immersive, daylight, darkPanels, hotkeys, size, duelAuto } = useSettings()
  const auto = useAutoSize()
  const alone = immersive && !touring // só o mapa na tela

  const going = game.leaving && (game.leaving === 'base' ? 'base' : 'map') // o botão que mostra a saída marcada
  const locked = !game.base && !game.dungeon.run && (game.fighting || game.baseLock > 0)

  const inRoom = lobby.room && !lobby.room.started
  // Nada na frente da caçada: dá para mostrar um aviso.
  const calm = !touring && !game.battle && !game.dungeon.run && !open && !inRoom && !watching && !game.victory && game.inbox.length === 0 && !duel.result && !showing
  const openRoom = (foe) => {
    setOpen(null)
    party.open(foe)
  }
  const openDeposit = () => setOpen('deposit')
  const openResources = () => setOpen('resources')
  const openStorage = () => setOpen('storage')
  const openCrafting = () => setOpen('crafting')
  const openIncubator = () => setOpen('incubator')

  // A Base não abre janela: leva o jogador até lá e, estando lá, de volta para a caçada.
  function handleMenu(id) {
    if (SHEETS.includes(id)) {
      setSheet(id === sheet && !open && above.length === 0 ? null : id)
      setOpen(null)
      return
    }
    setSheet(null)
    if (id !== 'base') {
      setOpen(id === open ? null : id)
      return
    }
    setOpen(null)
    if (game.base) engine.setHunt(game.hunt)
    else engine.goBase()
  }

  // De 1 a 5, põe em campo o Pal daquela vaga. As letras abrem e fecham janelas, menos com uma luta ou uma sala na frente.
  useHotkeys(hotkeys && !touring, (key) => {
    if (/^[1-5]$/.test(key)) {
      const pal = game.team.find((p) => p.slot === Number(key) - 1)
      if (pal) engine.setActive(pal.id)
      return
    }
    if (inRoom || watching || turn || duel.phase === 'fight' || duel.result || showing) return
    if (key === HIDE_KEY) setSetting('immersive', !immersive)
    else if (Object.hasOwn(WINDOW_KEYS, key) && !(key === keyFor('base').toLowerCase() && game.dungeon.run)) handleMenu(WINDOW_KEYS[key])
  })

  // O que avisa em cada botão do menu.
  const alerts = {
    inventory: game.eggsReady,
    squadTab: requests + guild.news + answers + game.freshGear,
    phone: (game.unguarded ? 1 : 0) + game.campsReady + guild.news,
    more: game.quests.ready + (game.gift.ready ? 1 : 0) + (game.bless.cost === 0 ? 1 : 0),
  }
  const dock = (
    <nav className="ph-dock" data-tour="menu">
      {(mobile ? TOUCH_MENU : MENU).map(([id, icon, size = 30]) => (
        <button
          key={id}
          data-tour={mobile ? TOUR_AT[id] : undefined}
          disabled={id === 'base' && Boolean(game.dungeon.run)}
          title={id === 'base' && game.dungeon.run ? t('inDungeon') : id === going ? `${t('leavingHint')}: ${t(game.leaving)}` : id !== 'base' ? t(`tip_${id}`) : t(game.base ? 'backToHunt' : locked ? 'baseLocked' : 'tip_base')}
          data-key={hotkeys ? keyFor(id) : undefined}
          aria-keyshortcuts={hotkeys ? keyFor(id) : undefined}
          aria-pressed={id === going || (id === 'base' ? game.base : SHEETS.includes(id) ? id === sheet && !open : id === open)}
          className={id === 'base' && locked && id !== going ? 'ph-held' : undefined}
          onClick={() => handleMenu(id)}
        >
          {icon === 'pal' ? <SphereIcon id="pal" size={size} /> : <Icon name={icon} size={size} />}{id === going ? t('leaving') : id === 'base' && locked ? (game.baseLock > 0 ? `${game.baseLock} s` : t('fightingNow')) : t(id)}
          <Badge count={alerts[id] ?? 0} label={id === 'inventory' ? 'eggReadyMany' : undefined} />
        </button>
      ))}
    </nav>
  )

  return (
    <>
    <main className={['ph-hud', mobile && 'ph-mobile', mobile && sheet && 'ph-has-sheet', (darkPanels || (daylight && game.clock.night)) && 'ph-night', alone && 'ph-immersive'].filter(Boolean).join(' ')} style={{ '--ui': mobile ? 1 : (size === 'auto' ? auto : Number(size)) / 100 }} inert={touring}>
      {mobile ? <MobileBar game={game} onTeam={() => handleMenu('squadTab')} /> : <TopBar game={game} open={open} people={people} onOpen={setOpen} onNews={() => setOpen(open === 'patch' ? null : 'patch')} />}
      <div className="ph-stage">
        {/* No celular, uma folha ou uma janela tapa o mapa inteiro. */}
        <Scene engine={engine} game={game} covered={mobile && Boolean(sheet || open || above.length > 0 || inRoom)} onDeposit={openDeposit} onResources={openResources} onStorage={openStorage} onCrafting={openCrafting} onIncubator={openIncubator} onSkills={openSkills}>
          {!mobile && dock}
        </Scene>
        {(!mobile || sheet === 'squadTab') && <div className="ph-col ph-left">
          <Character guild={guild} game={game} requests={requests} answers={answers} onOpen={setOpen} />
          <Pals engine={engine} game={game} onInfo={openPal} />
          <Buffs game={game} />
        </div>}
        {mobile && sheet === 'more' && <MoreSheet game={game} answers={answers} people={people} onOpen={setOpen} />}
        <div className="ph-col ph-right" data-tour={mobile ? undefined : 'phone'}>
          <Phone engine={engine} game={game} muted={muted} onMute={toggleMuted} onWindow={setOpen} duelNews={duel.news} guildNews={guild.news} mobile={mobile} shown={!mobile || sheet === 'phone'} />
          <ChatBox log={game.log} notices={game.notices} nick={game.nick} muted={muted} guild={guild.guild} chat={guilds.chat} onGuild={openGuild} shown={!mobile || sheet === 'chat'} onShow={mobile ? showChat : undefined} />
        </div>
        {alone && <button className="ph-btn ph-leave-immersive" title={t('leaveImmersive')} onClick={() => setSetting('immersive', false)}>{t('leaveImmersive')}</button>}
        {game.victory && !touring && !watching && !duel.result && !showing && <VictoryWindow key={game.victory.id} victory={game.victory} onClose={engine.closeVictory} />}
        {game.inbox.length > 0 && !game.victory && !duel.result && !showing && !touring && !watching && <GiftWindow gifts={game.inbox} onClose={engine.clearInbox} />}
        {!touring && <PartyNews party={party} state={lobby} />}
        {(alone || (mobile && sheet !== 'phone')) && duel.news && <DuelNews news={duel.news} onOpen={() => setOpen('pvp')} />}
        {duel.result && !touring && <DuelResult fight={duel.result} onClose={duels.closeResult} />}
        {draft.result && !touring && !duel.result && <DraftResult fight={draft.result} onClose={drafts.closeResult} />}
        {draft.phase !== 'idle' && open !== 'colosseum' && !touring && <DraftBar draft={draft} onOpen={() => setOpen('colosseum')} onLeave={drafts.leave} />}
        {draft.phase === 'idle' && (duel.phase === 'queue' || (duelAuto && duel.phase === 'idle' && arena)) && open !== 'pvp' && !touring && <QueueBar duel={duel} auto={duelAuto} onOpen={() => setOpen('pvp')} onLeave={duels.leave} />}
        {game.raidsOpen && calm && <RaidsOpen guarded={!game.unguarded} onOpen={() => { engine.seeRaids(); setOpen('raid') }} onLater={() => { engine.seeRaids(); setLater(true) }} />}
        {game.unguarded && !game.raidsOpen && calm && draft.phase === 'idle' && (duel.phase !== 'queue' || duelAuto) && !later && <GuardAlert onOpen={() => setOpen('raid')} onLater={() => setLater(true)} />}
        {open && <Window key={open} id={open} covered={above.length > 0 || Boolean(inRoom)} turn={turn?.side} onPassage={passage} market={market} guilds={guilds} onRoom={openRoom} onSync={onSync} onWatch={setWatching} duels={duels} duel={duel} drafts={drafts} draft={draft} engine={engine} game={game} onInfo={openPal} onProfile={openProfile} onRequests={onRequests} answers={answers} onAnswers={onAnswers} returned={returned} onClose={close} onWindow={setOpen} />}
        {above.map(({ key, ...one }, n) => <Window key={key} {...one} covered={n < above.length - 1 || Boolean(inRoom)} teamLocked={open !== 'deposit' && !game.base} engine={engine} game={game} onZoom={openZoom} onClose={closeTop} />)}
        {inRoom && !touring && <Window key="room" id="room" engine={engine} game={game} party={party} state={lobby} onClose={party.leave} />}
      </div>
      {mobile && dock}
    </main>
    {touring && <Tour mobile={mobile} name={game.nick || t(game.trainer)} onDone={engine.finishTour} />}
    </>
  )
}

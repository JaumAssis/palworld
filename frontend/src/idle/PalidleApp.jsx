import { Suspense, lazy, useEffect, useState, useSyncExternalStore } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { socket } from '../socket'
import { createEngine } from './engine'
import { createDrafts } from './drafts'
import { createDuels } from './duels'
import { createGuild } from './guildDeals'
import { createMarket } from './marketDeals'
import { createParty } from './party'
import { openStore } from './saveStore'
import { BeforeLeave, useLeave } from './session'
import { useIdleText } from './strings'
import { UltraEconomy } from './Economy'
import Hud from './Hud'
import HumanAsk from './HumanAsk'
import Landing from './Landing'
import NickGate from './NickGate'
import Welcome from './Welcome'
import { PAGE } from './page'
import { useSettings } from './preferences'
import { listenGame, listenRequests } from './sounds'
import { watchSigns } from './signs'
import { useEngineClock } from './useEngineClock'
import { useFreshPage } from './useFreshPage'
import { usePageMeta } from './usePageMeta'
import './palidle.css'

const Admin = lazy(() => import('./Admin')) // só quem abre o painel baixa
const Legal = lazy(() => import('./Legal')) // traz os textos da Ajuda

// after: em quantos ms o aviso segue sozinho, para quem deixou a aba aberta não voltar e achar o jogo parado.
function Notice({ text, detail, action, onAction, after }) {
  const { t } = useIdleText()
  useEffect(() => {
    if (!after) return undefined
    const timer = setTimeout(onAction, after)
    return () => clearTimeout(timer)
  }, [after, onAction])
  return (
    <main className="pl-page pi-start">
      <section className="pl-panel pi-starter" role="status">
        <p>{t(text)}</p>
        {detail && <p>{detail}</p>}
        {action && <button className="pl-cta pl-cta-small pi-notice-btn" title={t(action)} onClick={onAction}>{t(action)}</button>}
      </section>
    </main>
  )
}

function SessionEnded() {
  const { leave } = useLeave()
  return <Notice text="sessionEnded" action="backHome" onAction={leave} />
}

function Banned({ reason }) {
  const { t } = useIdleText()
  const { leave } = useLeave()
  return <Notice text="banned" detail={reason && `${t('banReason')}: ${reason}`} action="backHome" onAction={leave} />
}

const RETRY = 15 * 1000
const reload = () => window.location.reload()

function Outdated() {
  return <Notice text="outdated" action="reload" onAction={reload} after={RETRY} />
}

function Play({ store }) {
  const { t } = useIdleText()
  const [engine] = useState(() => createEngine({ storage: store, now: store.clock }))
  const [party] = useState(() => createParty(engine, socket))
  const [guilds] = useState(() => createGuild(engine, store, socket))
  const [market] = useState(() => createMarket(engine, store))
  const [beforeLeave] = useState(() => () => {
    engine.persist()
    return store.flush()
  })
  const [duels] = useState(() => createDuels(socket, beforeLeave))
  const [drafts] = useState(() => createDrafts(socket))
  const [calm] = useState(() => () => !engine.getSnapshot().battle && !party.getSnapshot().room && [duels, drafts].every((one) => one.getSnapshot().phase === 'idle'))
  const game = useSyncExternalStore(engine.subscribe, engine.getSnapshot)
  const status = useSyncExternalStore(store.subscribe, store.getStatus)
  const requests = useSyncExternalStore(store.subscribe, store.getRequests)

  const people = useSyncExternalStore(store.subscribe, store.getOnline)
  const guild = useSyncExternalStore(store.subscribe, store.getGuild)
  const bonuses = useSyncExternalStore(store.subscribe, store.getBonuses)
  const vote = useSyncExternalStore(store.subscribe, store.getVote)
  const voteCount = useSyncExternalStore(store.subscribe, store.getVoteCount)
  const fights = useSyncExternalStore(store.subscribe, store.getPvp)
  const answers = useSyncExternalStore(store.subscribe, store.getAnswers)
  const check = useSyncExternalStore(store.subscribe, store.getCheck)
  const { eco, ultra, duelScreen } = useSettings()
  const { phase } = useSyncExternalStore(duels.subscribe, duels.getSnapshot)
  const { phase: draftPhase } = useSyncExternalStore(drafts.subscribe, drafts.getSnapshot)
  const drafting = draftPhase !== 'idle'
  const resting = ultra && game.active && game.tour && ['idle', 'queue'].includes(draftPhase) && phase !== 'fight' && (phase === 'idle' || !duelScreen) // sem as telas, ninguém veria a luta

  // Sem o mapa, a tela não precisa mudar 20 vezes por segundo.
  useEngineClock(engine, resting ? 10000 : eco ? 250 : 50)
  useFreshPage(store.isStale, calm, beforeLeave)
  useEffect(() => party.connect(), [party])
  useEffect(() => duels.connect(), [duels])
  useEffect(() => drafts.connect(), [drafts])
  useEffect(() => duels.hold(drafting), [duels, drafting])
  useEffect(() => guilds.chat.connect(), [guilds])
  const guildId = guild.guild?.id
  useEffect(() => { guilds.chat.refresh() }, [guilds, guildId])
  useEffect(() => engine.setGuild(guild.guild && { level: guild.guild.level, perks: guild.guild.perks }), [engine, guild])
  useEffect(() => engine.setEvents(bonuses), [engine, bonuses])
  useEffect(() => engine.setVote(vote, voteCount), [engine, vote, voteCount])
  useEffect(() => engine.setPvp(fights), [engine, fights])
  useEffect(() => listenGame(engine), [engine])
  useEffect(() => listenRequests(store), [store])
  useEffect(() => watchSigns(store.setCheck), [store])
  useEffect(() => store.listenGifts(engine.receive), [engine, store])

  useEffect(() => {
    const close = () => {
      engine.persist()
      store.send()
    }
    window.addEventListener('pagehide', close)
    return () => {
      window.removeEventListener('pagehide', close)
      close()
    }
  }, [engine, store])

  return (
    <BeforeLeave value={beforeLeave}>
      {resting ? <UltraEconomy game={game} /> : game.active ? <Hud engine={engine} game={game} onSync={beforeLeave} party={party} duels={duels} drafts={drafts} market={market} guilds={guilds} guild={guild} people={people} requests={requests} onRequests={store.setRequests} answers={answers} onAnswers={store.readAnswers} /> : <Welcome engine={engine} nick={store.getNick()} />}
      {check && <HumanAsk onDone={() => store.setCheck(false)} />}
      {status === 'offline' && <p className="pi-unsaved" role="alert">{t('unsaved')}</p>}
    </BeforeLeave>
  )
}

function Opened({ store, onReopen }) {
  const status = useSyncExternalStore(store.subscribe, store.getStatus)
  const needsNick = useSyncExternalStore(store.subscribe, store.needsNick)
  if (status === 'taken') return <Notice text="openedElsewhere" action="playHere" onAction={onReopen} />
  if (status === 'outdated') return <Outdated />
  if (status === 'banned') return <Banned reason={store.getBanReason()} />
  if (status === 'reset') return <Notice text="accountReset" action="playHere" onAction={onReopen} />
  if (status === 'changed') return <Notice text="accountChanged" action="keepPlaying" onAction={onReopen} after={RETRY} />
  if (status === 'refused') return <Notice text="progressRefused" action="keepPlaying" onAction={store.isStale() ? reload : onReopen} after={store.getPause()} />
  if (status === 'out') return <SessionEnded />
  return needsNick ? <NickGate onDone={store.setNick} /> : <Play store={store} />
}

function Loader({ onReopen }) {
  const [store, setStore] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let alive = true
    openStore().then((next) => { if (alive) setStore(next) }, (err) => { if (alive) setError(err) })
    return () => { alive = false }
  }, [])

  if (error?.status === 401) return <SessionEnded />
  if (error?.code === 'outdated') return <Outdated />
  if (error?.code === 'banned') return <Banned reason={error.reason} />
  if (error) return <Notice text="offline" action="tryAgain" onAction={onReopen} after={RETRY} />
  return store ? <Opened store={store} onReopen={onReopen} /> : <Notice text="loading" />
}

function Game() {
  const [attempt, setAttempt] = useState(0)
  const [reopen] = useState(() => () => setAttempt((n) => n + 1))
  return <Loader key={attempt} onReopen={reopen} />
}

// Só joga quem tem conta. O servidor também recusa quem não entrou; aqui é só a navegação.
function RequireAccount({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <Notice text="loading" />
  return user ? children(user) : <Navigate to="/idle" replace />
}

export default function PalidleApp() {
  const { t } = useIdleText()
  usePageMeta({ title: t('ld_title'), description: t('ld_description'), path: PAGE.path })
  return (
    <Routes>
      <Route index element={<Landing />} />
      <Route path="app" element={<RequireAccount>{(user) => <Game key={user.id} />}</RequireAccount>} />
      <Route path="admin" element={<Suspense fallback={<Notice text="loading" />}><Admin /></Suspense>} />
      <Route path="termos" element={<Suspense fallback={<Notice text="loading" />}><Legal key="terms" page="terms" /></Suspense>} />
      <Route path="privacidade" element={<Suspense fallback={<Notice text="loading" />}><Legal key="account" page="account" /></Suspense>} />
      <Route path="*" element={<Navigate to="/idle" replace />} />
    </Routes>
  )
}

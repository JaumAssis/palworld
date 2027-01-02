import { useState, useSyncExternalStore } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { RANKS } from './arenaRules'
import { BOSSES, HUNT_IDS, SPECIES_IDS } from './balance'
import { DEPTH } from './dungeonRules'
import { createEngine, SPHERE_IDS } from './engine'
import { GEAR } from './gear/gear'
import { LEADERS } from './leaderRules'
import { feetOf, palSize } from './palSize'
import { DISCORD } from './links'
import { PATCH_NOTES } from './patchNotes'
import { SPHERE_NAMES, useIdleText } from './strings'
import { useEngineClock } from './useEngineClock'
import Explorer from './Explorer'
import GuildEmblem from './GuildEmblem'
import LangButton from './LangButton'
import Later from './Later'
import { LeaderFace } from './LeaderArt'
import LoginDialog from './LoginDialog'
import MapBackdrop from './MapBackdrop'
import PalSprite from './PalSprite'
import PixelText from './PixelText'
import PixelTitle from './PixelTitle'
import SceneCanvas from './SceneCanvas'
import SphereIcon from './SphereIcon'
import TierIcon from './TierIcon'
import TrainerSprite from './TrainerSprite'
import Wardrobe from './Wardrobe'
import merchantUrl from './market/merchant.png' // de scripts/palidle_merchant.py
import fieldUrl from './raid/field.png' // de scripts/palidle_raid.py
import fortUrl from './raid/fort.png'
import './landing.css'

// Partida de demonstração: só na memória, sem ler nem gravar o jogo da pessoa.
const DEMO = JSON.stringify({
  active: 1, vip: Number.MAX_SAFE_INTEGER, auto: true, restock: true, coins: 5000, sphere: 'pal', spheres: { pal: 50 },
  autoPotion: true, restockPotion: true, potions: { small: 50 },
  team: [{ id: 1, species: 'lamball', level: 4, xp: 0 }],
})
const demoStorage = { getItem: () => DEMO, setItem: () => {} }
const WIDE = '(min-width: 900px)'
const wideScreen = {
  subscribe(fn) {
    const query = window.matchMedia(WIDE)
    query.addEventListener('change', fn)
    return () => query.removeEventListener('change', fn)
  },
  get: () => window.matchMedia(WIDE).matches,
}

function LiveGame() {
  const [engine] = useState(() => createEngine({ storage: demoStorage, endless: true }))
  const game = useSyncExternalStore(engine.subscribe, engine.getSnapshot)
  const wide = useSyncExternalStore(wideScreen.subscribe, wideScreen.get)
  useEngineClock(engine)
  // Tela larga: a ação fica à direita do texto. Tela estreita: acima dele.
  return <SceneCanvas engine={engine} hunt={game.place} zoom={wide ? 3 : 2} focusX={wide ? 0.7 : 0.5} focusY={wide ? 0.55 : 0.3} interactive={false} />
}

const FACTS = [['ld_pals', SPECIES_IDS.length], ['ld_hunts', HUNT_IDS.length], ['ld_gear', Object.keys(GEAR).length], ['ld_leaders', LEADERS.length]]
const PARADE = ['lamball', 'cattiva', 'anubis', 'chikipi', 'penking', 'vixy', 'jetragon', 'tanzee', 'kitsun', 'depresso']
const BOSS = BOSSES[0].species
const EMBLEMS = [{ symbol: 'moon', pattern: 'halves', one: 'purple', two: 'blue' }, { symbol: 'crown', pattern: 'band', one: 'red', two: 'gold' }, { symbol: 'paw', pattern: 'quarters', one: 'teal', two: 'green' }]
const FRIENDS = [
  { trainer: 'jogador', look: { hair: 'blue', skin: 'brown', shirt: 'white', pants: 'black', head: 'silk_hat', weapon: 'katana' } },
  { trainer: 'jogadora', look: { hair: 'pink', skin: 'light', shirt: 'purple', pants: 'gray', head: 'witch_hat', body: 'pelt_armor' } },
  { trainer: 'jogador', look: { hair: 'red', skin: 'fair', shirt: 'green', pants: 'sand', head: 'penking_cap', body: 'metal_armor' } },
  { trainer: 'jogadora', look: { hair: 'black', skin: 'deep', shirt: 'orange', pants: 'blue', head: 'explorer_cap', body: 'tundra_outfit' } },
]
const NEWS = 3

// Pals atravessando a estrada, sem parar. A fila aparece três vezes, para o fim emendar no começo até nas telas mais largas.
function Parade() {
  return (
    <div className="pl-parade" style={{ backgroundImage: `url(${fieldUrl})` }} aria-hidden="true">
      <div className="pl-march">{[...PARADE, ...PARADE, ...PARADE].map((id, n) => <span key={n} style={feetOf(id)}><PalSprite id={id} size={palSize(id)} walking side /></span>)}</div>
    </div>
  )
}

function Fort({ x, y, width, height, left }) {
  return <span style={{ left, width, height, backgroundImage: `url(${fortUrl})`, backgroundPosition: `${-x}px ${-y}px` }} />
}

// Um modo do jogo: a cena desenhada em cima e o texto embaixo.
function Card({ title, text, wide = false, children }) {
  return (
    <li className={wide ? 'pl-panel pl-wide' : 'pl-panel'}>
      <Later className="pl-scene">{children}</Later>
      <h3>{title}</h3>
      <p>{text}</p>
    </li>
  )
}

function News() {
  const { lang } = useIdleText()
  const [{ date, ...notes }] = PATCH_NOTES
  return (
    <ul className="pl-news">
      {notes[lang].slice(0, NEWS).map((note) => {
        const at = note.indexOf(': ')
        return (
          <li key={note} className="pl-panel">
            <time dateTime={date}>{new Date(`${date}T12:00`).toLocaleDateString(lang === 'pt' ? 'pt-BR' : 'en-US')}</time>
            <h3>{note.slice(0, at)}</h3>
            <p>{note.slice(at + 2).replace(/^./, (first) => first.toUpperCase())}</p>
          </li>
        )
      })}
    </ul>
  )
}

function PlayButton({ onClick, small = false, children }) {
  const { t } = useIdleText()
  return (
    <button type="button" className={`pl-cta${small ? ' pl-cta-small' : ''}`} title={t('tipPlay')} onClick={onClick}>
      <SphereIcon id="pal" size={small ? 32 : 64} />{children}
    </button>
  )
}

export default function Landing() {
  const { t } = useIdleText()
  const { user } = useAuth()
  const navigate = useNavigate()
  // Quem volta do Google ou do Discord chega com ?entrar=, e o quadro já abre.
  const [params] = useSearchParams()
  const [asking, setAsking] = useState(() => params.has('entrar'))
  const close = () => {
    setAsking(false)
    if (params.has('entrar')) navigate('/idle', { replace: true })
  }
  // Quem já entrou vai direto para o jogo; os demais veem o quadro de login.
  const play = () => (user ? navigate('/idle/app') : setAsking(true))
  const steps = [
    <PalSprite key="1" id="jogador" size={96} walking />,
    <PalSprite key="2" id="lamball" size={128} walking />,
    <SphereIcon key="3" id="pal" size={64} />,
  ]
  return (
    <div className="pl-page">
      <header className="pl-top">
        <Link className="pl-brand" to="/idle" aria-label="Palidle"><PixelTitle /></Link>
        <nav>
          <a href="#como">{t('navHow')}</a>
          <a href="#areas">{t('ld_navAreas')}</a>
          <a href="#batalhas">{t('ld_navBattles')}</a>
          <a href="#novidades">{t('ld_navNews')}</a>
          <a href="#duvidas">{t('navFaq')}</a>
        </nav>
        <LangButton />
        <PlayButton small onClick={play}>{t(user ? 'play' : 'login')}</PlayButton>
      </header>

      <main>
        <section className="pl-hero">
          <LiveGame />
          <div className="pl-hero-text">
            <h1><PixelText>{t('heroTitle')}</PixelText></h1>
            <p className="pl-lead">{t('heroSub')}</p>
            <div className="pl-actions">
              <PlayButton onClick={play}>{t('playFree')}</PlayButton>
              <a className="pl-more" href="#areas" title={t('ld_tipMore')}>{t('ld_more')}</a>
            </div>
            <p className="pl-note">{t('heroNote')}</p>
          </div>
        </section>

        <section className="pl-band">
          <ul className="pl-facts pl-wrap">
            {FACTS.map(([key, value]) => <li key={key}><PixelText>{String(value)}</PixelText><span>{t(key)}</span></li>)}
          </ul>
          <Parade />
        </section>

        <section className="pl-area pl-woods">
          <MapBackdrop hunt="woods" x={1180} y={760} after="meadow" />
          <div className="pl-wrap" id="como">
            <h2><PixelText>{t('howHeading')}</PixelText></h2>
            <ol className="pl-steps">
              {steps.map((art, i) => (
                <li key={i} className="pl-panel">
                  <div className="pl-art">{art}</div>
                  <h3>{i + 1}. {t(`how${i + 1}Title`)}</h3>
                  <p>{t(`how${i + 1}`)}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="pl-wrap">
            <h2><PixelText>{t('spheresHeading')}</PixelText></h2>
            <div className="pl-panel">
              <ul className="pl-spheres">
                {SPHERE_IDS.map((id) => (
                  <li key={id}>
                    <SphereIcon id={id} size={64} />
                    <strong>{SPHERE_NAMES[id].replace(' Sphere', '')}</strong>
                  </li>
                ))}
              </ul>
              <p className="pl-spheres-note">{t('spheresText')}</p>
            </div>
          </div>
          <div className="pl-wrap" id="areas">
            <h2><PixelText>{t('ld_explore')}</PixelText></h2>
            <p className="pl-intro">{t('ld_exploreText')}</p>
            <Explorer />
          </div>
        </section>

        <section className="pl-area pl-ruins">
          <MapBackdrop hunt="night" x={1810} y={960} after="woods" />
          <div className="pl-wrap" id="batalhas">
            <h2><PixelText>{t('ld_battles')}</PixelText></h2>
            <ul className="pl-cards">
              <li className="pl-panel pl-wide">
                <Later className="pl-faces">{LEADERS.map(({ id }) => <LeaderFace key={id} id={id} size={96} />)}</Later>
                <h3>{t('ld_leadersTitle')}</h3>
                <p>{t('ld_leadersText')}</p>
              </li>
              <Card title={t('ld_bossTitle')} text={t('ld_bossText').replace('{n}', BOSSES.length)}>
                <MapBackdrop hunt="volcano" x={370} y={960} scale={2} />
                <PalSprite id={BOSS} size={palSize(BOSS)} walking />
              </Card>
              <Card title={t('ld_caveTitle')} text={t('ld_caveText').replace('{n}', DEPTH)}>
                <MapBackdrop hunt="cave" x={550} y={1050} scale={2} />
                <PalSprite id="depresso" size={palSize('depresso')} walking side /><PalSprite id="lamball" size={palSize('lamball')} walking side />
              </Card>
              <Card title={t('ld_pvpTitle')} text={t('ld_pvpText')}>
                <div className="pl-ranks">{RANKS.map(({ id }, n) => <TierIcon key={id} tier={n} size={n === RANKS.length - 1 ? 96 : 48} />)}</div>
              </Card>
              <Card title={t('ld_raidTitle')} text={t('ld_raidText')}>
                <div className="pl-fort" style={{ backgroundImage: `url(${fieldUrl})` }} aria-hidden="true">
                  <Fort x={236} y={16} width={92} height={184} left="56%" /><Fort x={576} y={206} width={94} height={138} left="calc(56% - 78px)" />
                </div>
              </Card>
            </ul>
          </div>
        </section>

        <section className="pl-area pl-blossom">
          <MapBackdrop hunt="sakura" x={1090} y={600} after="night" />
          <div className="pl-wrap">
            <h2><PixelText>{t('ld_dress')}</PixelText></h2>
            <div className="pl-panel">
              <p className="pl-intro">{t('ld_dressText')}</p>
              <Later className="pl-fitting"><Wardrobe /></Later>
            </div>
          </div>
          <div className="pl-wrap">
            <h2><PixelText>{t('ld_together')}</PixelText></h2>
            <ul className="pl-cards">
              <Card title={t('ld_guildTitle')} text={t('ld_guildText')}>
                <div className="pl-flags">{EMBLEMS.map((emblem, n) => <GuildEmblem key={n} emblem={emblem} size={n === 1 ? 160 : 120} />)}</div>
              </Card>
              <Card title={t('ld_friendsTitle')} text={t('ld_friendsText')}>
                <div className="pl-crew">{FRIENDS.map(({ trainer, look }, n) => <TrainerSprite key={n} trainer={trainer} look={look} size={192} />)}</div>
              </Card>
              <li className="pl-panel pl-wide pl-smuggler">
                <img src={merchantUrl} width="192" height="192" loading="lazy" alt={t('art_merchant')} />
                <div>
                  <q>{t('merchantHello')}</q>
                  <h3>{t('market')}</h3>
                  <p>{t('ld_marketText')}</p>
                </div>
              </li>
            </ul>
          </div>
        </section>

        <section className="pl-area pl-hills">
          <MapBackdrop hunt="hills" x={1180} y={760} after="sakura" />
          <div className="pl-wrap" id="novidades">
            <h2><PixelText>{t('ld_news')}</PixelText></h2>
            <News />
          </div>
          <div className="pl-wrap pl-faq" id="duvidas">
            <h2><PixelText>{t('navFaq')}</PixelText></h2>
            {[1, 2, 5, 3, 6, 4].map((n) => (
              <details key={n} className="pl-panel"><summary>{t(`faq${n}`)}</summary><p>{t(`faq${n}a`)}</p></details>
            ))}
          </div>
          <div className="pl-wrap pl-final">
            <h2><PixelText>{t('finalHeading')}</PixelText></h2>
            <PlayButton onClick={play}>{t('playFree')}</PlayButton>
          </div>
        </section>
      </main>
      <footer className="pl-foot"><p>{t('ld_footer')}</p><p>{t('ld_privacy')}</p><p><Link to="/idle/termos">{t('termsLink')}</Link> · <Link to="/idle/privacidade">{t('privacyLink')}</Link> · <a href={DISCORD} target="_blank" rel="noopener noreferrer" title={t('tipDiscord')}>Discord</a></p></footer>
      {asking && <LoginDialog onClose={close} onDone={() => setAsking(false)} />}
    </div>
  )
}

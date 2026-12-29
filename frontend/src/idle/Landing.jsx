import { useState, useSyncExternalStore } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { createEngine, SPHERE_IDS } from './engine'
import { SPHERE_NAMES, useIdleText } from './strings'
import { useEngineClock } from './useEngineClock'
import LangButton from './LangButton'
import LoginDialog from './LoginDialog'
import MapBackdrop from './MapBackdrop'
import PalSprite from './PalSprite'
import PixelText from './PixelText'
import PixelTitle from './PixelTitle'
import SceneCanvas from './SceneCanvas'
import SphereIcon from './SphereIcon'
import './landing.css'

// Partida de demonstração: só na memória, sem ler nem gravar o jogo da pessoa.
const DEMO = JSON.stringify({
  active: 1, auto: true, restock: true, coins: 5000, sphere: 'pal', spheres: { pal: 50 },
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
  const [asking, setAsking] = useState(false)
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
          <a href="#esferas">{t('spheres')}</a>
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
            <PlayButton onClick={play}>{t('playFree')}</PlayButton>
            <p className="pl-note">{t('heroNote')}</p>
          </div>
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
          <div className="pl-wrap" id="esferas">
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
        </section>

        <section className="pl-area pl-hills">
          <MapBackdrop hunt="hills" x={1180} y={760} after="woods" />
          <div className="pl-wrap pl-faq" id="duvidas">
            <h2><PixelText>{t('navFaq')}</PixelText></h2>
            {[1, 2, 3, 4].map((n) => (
              <details key={n} className="pl-panel"><summary>{t(`faq${n}`)}</summary><p>{t(`faq${n}a`)}</p></details>
            ))}
          </div>
          <div className="pl-wrap pl-final">
            <h2><PixelText>{t('finalHeading')}</PixelText></h2>
            <PlayButton onClick={play}>{t('playFree')}</PlayButton>
          </div>
        </section>
      </main>
      {asking && <LoginDialog onClose={() => setAsking(false)} />}
    </div>
  )
}

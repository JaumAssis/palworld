import { Link } from 'react-router-dom'
import { PAGES } from './wiki/pages'
import { WikiNav } from './wiki/nav'
import { useIdleText } from './strings'
import { usePageMeta } from './usePageMeta'
import LangButton from './LangButton'
import Markup from './wiki/Markup'
import PixelTitle from './PixelTitle'
import './landing.css'

const PATHS = { terms: '/idle/termos', account: '/idle/privacidade' }
const OTHER = { terms: 'account', account: 'terms' }

// Os Termos de Uso e a privacidade para quem ainda não tem conta. O texto é o mesmo da Ajuda do jogo (wiki/pages.js), para nunca haver dois
// diferentes; aqui fora, o que leva a outras páginas da Ajuda vira texto comum.
export default function Legal({ page }) {
  const { t, lang } = useIdleText()
  const [title, body] = PAGES[page][lang]
  usePageMeta({ title: `${title} · Palidle`, description: t(`legal_${page}`), path: PATHS[page] })
  return (
    <div className="pl-page">
      <header className="pl-top">
        <Link className="pl-brand" to="/idle" title={t('home')} aria-label={t('home')}><PixelTitle /></Link>
        <div className="pl-legal-lang"><LangButton /></div>
      </header>
      <main className="pl-wrap pl-legal">
        <h1>{title}</h1>
        <WikiNav value={null}><Markup body={body} locale={t('locale')} /></WikiNav>
        <p><Link to={PATHS[OTHER[page]]}>{PAGES[OTHER[page]][lang][0]}</Link></p>
      </main>
    </div>
  )
}

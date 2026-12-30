import { memo, useDeferredValue, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useIdleText } from './strings'
import Icon from './Icon'
import Markup from './wiki/Markup'
import { WikiNav } from './wiki/nav'
import { GROUPS, PAGES, groupOf } from './wiki/pages'
import { DETAILS } from './wiki/registry'
import { LIST_OF, buildIndex, pageExists, search, splitAddress, titleOf } from './wiki/values'

const RESULTS = 60
const GROUP_ICONS = { start: 'help', hunt: 'swords', pals: 'book', progress: 'coin', battles: 'boss', gear: 'armor', more: 'base' }

// A primeira página: todos os assuntos, em grupos.
function Home({ onOpen }) {
  const { t, lang } = useIdleText()
  return (
    <>
      <p>{t('wk_welcome')}</p>
      <div className="ph-wiki-home">
        {GROUPS.map(({ id, pages }) => (
          <section key={id} className="ph-card">
            <h3><Icon name={GROUP_ICONS[id]} size={24} />{t(`wg_${id}`)}</h3>
            <ul>{pages.map((page) => <li key={page}><button className="ph-wiki-link" title={titleOf(page, t, lang)} onClick={() => onOpen(page)}>{titleOf(page, t, lang)}</button></li>)}</ul>
          </section>
        ))}
      </div>
    </>
  )
}

function Results({ query, onOpen }) {
  const { t, lang } = useIdleText()
  const index = useMemo(() => buildIndex(t, lang), [t, lang])
  const found = search(index, query)
  if (found.length === 0) return <p role="status">{t('wk_nothing')}</p>
  return (
    <>
      <p className="ph-note" role="status">{t('wk_found')}: {found.length}{found.length > RESULTS && `. ${t('wk_first').replace('{n}', RESULTS)}`}</p>
      <ul className="ph-wiki-results">
        {found.slice(0, RESULTS).map(({ to, title, kind }) => <li key={to}><button title={title} onClick={() => onOpen(to)}><strong>{title}</strong><small>{kind}</small></button></li>)}
      </ul>
    </>
  )
}

// memo: o jogo redesenha 20 vezes por segundo, e a página só muda quando a pessoa clica.
const Article = memo(function Article({ address, filter, onFilter, onOpen }) {
  const { t, lang } = useIdleText()
  const [kind, id] = splitAddress(address)
  const Detail = DETAILS[kind]
  if (Detail) return <Detail id={id} />
  return id === 'home' ? <Home onOpen={onOpen} /> : <Markup body={PAGES[id][lang][1]} locale={t('locale')} filter={filter} onFilter={onFilter} />
})

const Menu = memo(function Menu({ page, onOpen }) {
  const { t, lang } = useIdleText()
  return (
    <nav className="ph-wiki-menu" aria-label={t('wk_topics')}>
      <button title={t('wk_home')} aria-current={page === 'home' ? 'page' : undefined} onClick={() => onOpen('home')}>{t('wk_home')}</button>
      {GROUPS.map(({ id, pages }) => (
        <div key={id}>
          <h3>{t(`wg_${id}`)}</h3>
          {pages.map((one) => <button key={one} title={titleOf(one, t, lang)} aria-current={page === one ? 'page' : undefined} onClick={() => onOpen(one)}>{titleOf(one, t, lang)}</button>)}
        </div>
      ))}
    </nav>
  )
})

// A Ajuda do jogo: tudo o que existe nele, com busca. Os textos ficam em wiki/pages.js, e as tabelas saem das regras do jogo.
export default function Wiki() {
  const { t, lang } = useIdleText()
  const [trail, setTrail] = useState([{ address: 'home', top: 0 }]) // o caminho até aqui; top: onde a página estava rolada
  const [filters, setFilters] = useState({}) // o filtro de cada lista continua ao voltar
  const [query, setQuery] = useState('')
  const wanted = useDeferredValue(query.trim())
  const pageRef = useRef(null)
  const titleRef = useRef(null)
  const { address, top } = trail.at(-1)
  const searching = wanted !== ''

  const [open] = useState(() => (to) => {
    if (!pageExists(to)) return
    const left = pageRef.current.scrollTop
    setQuery('')
    setTrail((now) => (now.at(-1).address === to ? now : [...now.slice(0, -1), { ...now.at(-1), top: left }, { address: to, top: 0 }]))
  })
  const [setFilter] = useState(() => (page, value) => setFilters((now) => ({ ...now, [page]: value })))
  const onFilter = useMemo(() => (value) => setFilter(address, value), [address, setFilter])

  // Ao mudar de página, a rolagem volta para onde ela estava, e o teclado e o leitor de tela começam pelo título.
  const depth = trail.length
  const moved = useRef(false)
  useLayoutEffect(() => {
    pageRef.current.scrollTop = searching ? 0 : top
    if (moved.current && !searching) titleRef.current.focus({ preventScroll: true })
    moved.current = true
  }, [depth, address, top, searching])

  const [kind] = splitAddress(address)
  const page = kind ? LIST_OF[kind] : address
  return (
    <WikiNav value={open}>
      <div className="ph-wiki">
        <div className="ph-wiki-top">
          <button className="ph-btn" title={t('wk_back')} disabled={depth === 1} onClick={() => { setQuery(''); setTrail(trail.slice(0, -1)) }}><Icon name="arrow" size={14} />{t('back')}</button>
          <button className="ph-btn ph-wiki-index" title={t('wk_topics')} onClick={() => open('home')}>{t('wk_topics')}</button>
          <input type="search" value={query} maxLength={60} placeholder={t('wk_search')} aria-label={t('wk_search')} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <Menu page={page} onOpen={open} />
        <div className="ph-wiki-page" ref={pageRef}>
          {!searching && page !== 'home' && (
            <p className="ph-wiki-path">{t(`wg_${groupOf(page)}`)}{kind && <> › <button className="ph-wiki-link" title={titleOf(page, t, lang)} onClick={() => open(page)}>{titleOf(page, t, lang)}</button></>}</p>
          )}
          <h2 ref={titleRef} tabIndex={-1}>{searching ? `${t('wk_searchFor')}: ${wanted}` : titleOf(address, t, lang)}</h2>
          {searching ? <Results query={wanted} onOpen={open} /> : <Article key={address} address={address} filter={filters[address] ?? ''} onFilter={onFilter} onOpen={open} />}
        </div>
      </div>
    </WikiNav>
  )
}

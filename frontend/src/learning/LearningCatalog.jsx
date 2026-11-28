import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { apiJson } from '../api'
import { useAuth } from '../auth/AuthContext'
import { useLearningT } from './learningI18n'
import { TerminalTopBar, StatPill } from './LearningUI'
import LearningAuthModal from './LearningAuthModal'
import { CATALOG_COURSES, CATALOG_THEMES, matchesSearch } from './catalogData'
import pythonLogo from './python-logo.webp'
import './learning.css'

// Cursos sem conteúdo/rota nenhuma por trás — só pra dar volume visual ao catálogo, mostrando a
// variedade de trilhas que podem vir depois. Sempre desabilitados (tom cinza escuro + "Em breve").
// Vazia por enquanto: todos os cursos planejados já têm conteúdo. Para anunciar um novo, adicione o
// id aqui e as chaves comingSoon_<id>_title / comingSoon_<id>_desc em learningI18n.js. Some quando
// há busca ou filtro ativo.
const COMING_SOON_COURSE_IDS = []

// Imagens usadas no lugar do emoji (por enquanto só o Python tem logo própria).
const ICON_IMAGES = { python: pythonLogo }
const THEME_IDS = new Set(CATALOG_THEMES.map(theme => theme.id))

// Catálogo de cursos (/learning/catalogo) — um nível abaixo da tela inicial (/learning, ver
// LearningLanding.jsx). A lista de cursos (ordem, ícone, textos e TEMAS de cada um) vem de
// catalogData.js. Lógica aparece acima do Python por pedido do usuário, e Rust e Arduino logo abaixo
// do Python (idem). XP e sequência de dias são globais (soma de todos os cursos, ver
// GET /api/learning/stats) e aparecem só aqui, não repetidos por curso. SPED é um curso conceitual
// (jargões/estrutura fiscal-contábil), sem dado pessoal/real de empresa em nenhum exemplo de conteúdo.
//
// Busca e filtro: a busca compara cada palavra digitada (sem acento e sem diferenciar maiúsculas)
// com o texto visível do cartão — título, descrição e temas —, então "lógica" acha também cursos
// que só citam a palavra na descrição. O filtro por tema mostra cursos que tenham QUALQUER um dos
// temas marcados; busca e filtro valem juntos. O estado fica na URL (?q=...&temas=a,b), assim o
// botão "voltar" do navegador restaura a busca depois de abrir um curso. Nada disso vai ao servidor.
export default function LearningCatalog() {
  const t = useLearningT()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [authMode, setAuthMode] = useState(null) // null | 'login' | 'register'
  const [stats, setStats] = useState(null)
  const [params, setParams] = useSearchParams()

  const query = params.get('q') ?? ''
  const selectedThemes = (params.get('temas') ?? '').split(',').filter(id => THEME_IDS.has(id))
  const [filtersOpen, setFiltersOpen] = useState(selectedThemes.length > 0)

  // Só busca quando logado — sem setState síncrono no corpo do efeito (mesmo padrão de
  // LearningLesson.jsx). Se o usuário deslogar, a renderização já esconde os pills via `user &&`,
  // sem precisar limpar `stats` explicitamente.
  useEffect(() => {
    if (!user) return
    apiJson('/api/learning/stats').then(setStats).catch(() => {})
  }, [user])

  function updateParams({ q = query, temas = selectedThemes }) {
    const next = new URLSearchParams(params)
    if (q) next.set('q', q); else next.delete('q')
    if (temas.length > 0) next.set('temas', temas.join(',')); else next.delete('temas')
    setParams(next, { replace: true })
  }

  function toggleTheme(id) {
    updateParams({ temas: selectedThemes.includes(id) ? selectedThemes.filter(x => x !== id) : [...selectedThemes, id] })
  }

  const filtering = query.trim() !== '' || selectedThemes.length > 0
  const visibleCourses = CATALOG_COURSES.filter(course =>
    (selectedThemes.length === 0 || course.themes.some(id => selectedThemes.includes(id))) &&
    matchesSearch([t(course.titleKey), t(course.descKey), ...course.themes.map(id => t(`theme_${id}`))], query)
  )

  return (
    <div className="learn-page">
      <div className="learn-container">
        <TerminalTopBar>
          <Link to="/learning" className="learn-back-link">{t('backToLandingButton')}</Link>
        </TerminalTopBar>

        <header className="learn-hero">
          <h1 className="learn-hero-title">{t('catalogTitle')}</h1>
          <p className="learn-hero-subtitle">{t('catalogSubtitle')}</p>
        </header>

        {user && stats && (
          <div className="learn-stats-row">
            <StatPill icon="⚡" label={`${stats.totalXp} ${t('xpLabel')}`} />
            <StatPill
              icon="🔥"
              label={stats.currentStreak > 0 ? t('streakLabel', { n: stats.currentStreak }) : t('streakLabelZero')}
            />
          </div>
        )}

        {!user && (
          <div className="learn-visitor-banner">
            <span>{t('catalogVisitorBanner')}</span>
            <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
              <button className="learn-btn learn-btn--ghost" onClick={() => setAuthMode('login')}>
                {t('catalogLoginCta')}
              </button>
              <button className="learn-btn" onClick={() => setAuthMode('register')}>
                {t('catalogRegisterCta')}
              </button>
            </div>
          </div>
        )}

        <div className="learn-catalog-tools">
          <div className="learn-search">
            <input
              type="search"
              className="learn-search-input"
              value={query}
              onChange={event => updateParams({ q: event.target.value })}
              placeholder={t('catalogSearchPlaceholder')}
              aria-label={t('catalogSearchLabel')}
              autoComplete="off"
              spellCheck={false}
            />
            {query !== '' && (
              <button
                type="button"
                className="learn-search-clear"
                onClick={() => updateParams({ q: '' })}
                aria-label={t('catalogSearchClear')}
              >
                ×
              </button>
            )}
          </div>
          <button
            type="button"
            className="learn-btn learn-btn--ghost learn-filter-toggle"
            onClick={() => setFiltersOpen(open => !open)}
            aria-expanded={filtersOpen}
            aria-controls="learn-filter-panel"
          >
            {t('catalogFiltersButton')}
            {selectedThemes.length > 0 && <span className="learn-filter-badge">{selectedThemes.length}</span>}
          </button>
        </div>

        {filtersOpen && (
          <div id="learn-filter-panel" className="learn-filter-panel" role="group" aria-label={t('catalogFiltersTitle')}>
            {CATALOG_THEMES.map(theme => {
              const on = selectedThemes.includes(theme.id)
              const count = CATALOG_COURSES.filter(course => course.themes.includes(theme.id)).length
              return (
                <button
                  key={theme.id}
                  type="button"
                  className={`learn-chip${on ? ' learn-chip--on' : ''}`}
                  aria-pressed={on}
                  onClick={() => toggleTheme(theme.id)}
                >
                  {t(theme.labelKey)} <span className="learn-chip-count">{count}</span>
                </button>
              )
            })}
            {selectedThemes.length > 0 && (
              <button type="button" className="learn-chip-clear" onClick={() => updateParams({ temas: [] })}>
                {t('catalogFiltersClear')}
              </button>
            )}
          </div>
        )}

        <p className="learn-results-note" role="status" aria-live="polite">
          {filtering
            ? (visibleCourses.length === 0
              ? t('catalogNoResults')
              : t('catalogResultsCount', { shown: visibleCourses.length, total: CATALOG_COURSES.length }))
            : ''}
        </p>

        {filtering && visibleCourses.length === 0 && (
          <div className="learn-catalog-empty">
            <button type="button" className="learn-btn learn-btn--ghost" onClick={() => updateParams({ q: '', temas: [] })}>
              {t('catalogClearAll')}
            </button>
          </div>
        )}

        <div className="learn-lesson-list">
          {visibleCourses.map(course => (
            <button
              key={course.id}
              className="learn-node learn-node--available"
              onClick={() => navigate(`/learning/${course.id}`)}
            >
              <span className="learn-node-icon">
                {ICON_IMAGES[course.iconImage]
                  ? <img src={ICON_IMAGES[course.iconImage]} alt="" className="learn-node-icon-img" />
                  : course.icon}
              </span>
              <span className="learn-node-body">
                <span className="learn-node-title">{t(course.titleKey)}</span>
                <span className="learn-node-goal">{t(course.descKey)}</span>
                <span className="learn-node-tags">
                  {course.themes.map(id => <span key={id} className="learn-tag">{t(`theme_${id}`)}</span>)}
                </span>
              </span>
              <span className="learn-node-xp">{t('catalogAvailableTag')}</span>
            </button>
          ))}

          {!filtering && COMING_SOON_COURSE_IDS.map(id => (
            <button key={id} className="learn-node learn-node--locked" disabled>
              <span className="learn-node-icon">🔒</span>
              <span className="learn-node-body">
                <span className="learn-node-title">{t(`comingSoon_${id}_title`)}</span>
                <span className="learn-node-goal">{t(`comingSoon_${id}_desc`)}</span>
              </span>
              <span className="learn-node-xp">{t('landingComingSoonTag')}</span>
            </button>
          ))}
        </div>
      </div>

      {authMode && <LearningAuthModal initialMode={authMode} onClose={() => setAuthMode(null)} />}
    </div>
  )
}

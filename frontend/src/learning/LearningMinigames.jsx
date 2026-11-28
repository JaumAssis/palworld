import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useLearningT } from './learningI18n'
import { TerminalTopBar } from './LearningUI'
import { COURSES_IN_ORDER } from './guides/registry'
import { GAMES, ENGINES } from './minigames/registry'
import { useAllProgress, resetAll } from './minigames/progress'
import CourseFilter from './CourseFilter'
import { useCourseFilter } from './useCourseFilter'
import './learning.css'

// Lista de minigames (/learning/minigames): uma seção por curso do catálogo, com os jogos dele.
// Cada jogo mostra quantas fases já foram concluídas (marca guardada só neste navegador). Sem
// ranking, sem pontos, sem prêmios: é só prática, e qualquer fase concluída pode ser repetida.
export default function LearningMinigames() {
  const t = useLearningT()
  const navigate = useNavigate()
  const progress = useAllProgress()
  const [confirming, setConfirming] = useState(false)

  const allSections = COURSES_IN_ORDER
    .map(course => ({ course, games: GAMES.filter(g => g.courseId === course.id) }))
    .filter(section => section.games.length > 0)
  const filter = useCourseFilter(allSections.map(section => section.course))
  const sections = filter.isActive ? allSections.filter(section => filter.selected.includes(section.course.id)) : allSections

  return (
    <div className="learn-page">
      <div className="learn-container">
        <TerminalTopBar promptPath="minigames">
          <Link to="/learning" className="learn-back-link">{t('backToLandingButton')}</Link>
        </TerminalTopBar>

        <header className="learn-hero">
          <h1 className="learn-hero-title">{t('mgListTitle')}</h1>
          <p className="learn-hero-subtitle">{t('mgListSubtitle')}</p>
        </header>

        <p className="learn-install-note">{t('mgListNote')}</p>

        <CourseFilter courses={allSections.map(section => section.course)} selected={filter.selected} onChange={filter.setSelected} />

        {sections.map(({ course, games }) => (
          <section key={course.id} className="learn-module" style={{ '--module-accent': '#a78bfa' }}>
            <div className="learn-module-header">
              <h2 className="learn-module-title">{t(course.titleKey)}</h2>
            </div>
            <div className="learn-lesson-list">
              {games.map(game => {
                const done = Math.min(progress[game.id] ?? 0, game.phaseCount)
                return (
                  <button
                    key={game.id}
                    className="learn-node learn-node--available"
                    onClick={() => navigate(`/learning/minigames/${game.id}`)}
                  >
                    <span className="learn-node-icon">{ENGINES[game.engine].icon}</span>
                    <span className="learn-node-body">
                      <span className="learn-node-title">{t(ENGINES[game.engine].labelKey)}: {game.title}</span>
                      <span className="learn-node-goal">{game.summary}</span>
                    </span>
                    <span className={`learn-node-xp${done === game.phaseCount ? ' learn-mg-allDone' : ''}`}>
                      {t('mgPhasesProgress', { done, total: game.phaseCount })}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>
        ))}

        {sections.length > 0 && (
          <div className="learn-mg-reset">
            {!confirming ? (
              <button type="button" className="learn-btn learn-btn--ghost" onClick={() => setConfirming(true)}>
                {t('mgClearAll')}
              </button>
            ) : (
              <>
                <p className="learn-install-note">{t('mgClearAllConfirm')}</p>
                <div className="learn-panel-actions">
                  <button type="button" className="learn-btn learn-btn--ghost" onClick={() => setConfirming(false)}>
                    {t('mgNo')}
                  </button>
                  <button type="button" className="learn-btn" onClick={() => { resetAll(); setConfirming(false) }}>
                    {t('mgYes')}
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

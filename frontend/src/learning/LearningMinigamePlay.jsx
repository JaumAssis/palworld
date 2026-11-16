import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useLearningT } from './learningI18n'
import { TerminalTopBar, Spinner, ErrorNotice } from './LearningUI'
import { findGame, ENGINES } from './minigames/registry'
import { useGameData } from './minigames/useGameData'
import { useGameDone, markPhaseDone } from './minigames/progress'
import OrdenarGame from './minigames/OrdenarGame'
import ClassificarGame from './minigames/ClassificarGame'
import CacaBugGame from './minigames/CacaBugGame'
import './learning.css'

const ENGINE_COMPONENTS = { ordenar: OrdenarGame, classificar: ClassificarGame, cacabug: CacaBugGame }

// Jogar UMA fase (/learning/minigames/:gameId/:phaseNumber). Fase bloqueada (anterior ainda não
// concluída) não abre. Ao resolver, a fase é marcada como concluída (e libera a próxima, se essa
// era a da fila). "Tentar de novo" remonta o motor com uma semente nova (embaralha outra vez).
export default function LearningMinigamePlay({ gameId, phaseNumber }) {
  const t = useLearningT()
  const navigate = useNavigate()
  const entry = findGame(gameId)
  const { status, game } = useGameData(entry)
  const done = useGameDone(gameId)

  const phaseIndex = Number.parseInt(phaseNumber, 10) - 1
  const [attempt, setAttempt] = useState({ n: 0, seed: (Number.isFinite(phaseIndex) ? phaseIndex : 0) * 7919 + 13 })
  const [solved, setSolved] = useState(false)

  const phase = game?.phases[phaseIndex]
  const Engine = entry ? ENGINE_COMPONENTS[entry.engine] : null
  const backTo = `/learning/minigames/${gameId}`
  const locked = Number.isInteger(phaseIndex) && phaseIndex > done
  const hasNext = game ? phaseIndex + 1 < game.phases.length : false

  function handleSolved() {
    markPhaseDone(gameId, phaseIndex)
    setSolved(true)
  }

  function retry() {
    setAttempt(prev => ({ n: prev.n + 1, seed: Math.floor(Math.random() * 2147483647) }))
    setSolved(false)
  }

  return (
    <div className="learn-page">
      <div className="learn-container">
        <TerminalTopBar promptPath={`minigames/${gameId}/${phaseNumber}`}>
          <Link to={backTo} className="learn-back-link">{t('mgBackToGame')}</Link>
        </TerminalTopBar>

        {status === 'notfound' && <ErrorNotice>{t('mgNotFound')}</ErrorNotice>}
        {status === 'error' && <ErrorNotice>{t('mgLoadError')}</ErrorNotice>}
        {status === 'loading' && <Spinner label={t('mgLoading')} />}

        {status === 'ready' && game && !phase && <ErrorNotice>{t('mgNotFound')}</ErrorNotice>}

        {status === 'ready' && phase && locked && (
          <div className="learn-panel">
            <p className="learn-feedback learn-feedback--wrong">{t('mgLockedPhase')}</p>
            <div className="learn-panel-actions">
              <button type="button" className="learn-btn" onClick={() => navigate(backTo)}>{t('mgBackToGame')}</button>
            </div>
          </div>
        )}

        {status === 'ready' && phase && !locked && Engine && (
          <>
            <header className="learn-hero">
              <h1 className="learn-hero-title">{ENGINES[entry.engine].icon} {t('mgPhaseLabel', { n: phaseIndex + 1 })} · {phase.title}</h1>
              <p className="learn-hero-subtitle">{entry.title}</p>
            </header>

            <section className="learn-panel learn-mg-panel">
              <p className="learn-intro-body learn-mg-intro">{phase.intro}</p>
              <Engine key={attempt.n} phase={phase} seed={attempt.seed} onSolved={handleSolved} />
            </section>

            {solved ? (
              <section className="learn-panel learn-mg-panel learn-mg-result">
                <p className="learn-feedback learn-feedback--correct">{t('mgSolved')}</p>
                <div className="learn-callout learn-mg-explanation">
                  <p className="learn-mg-note"><strong>{t('mgExplanation')}</strong> {phase.explanation}</p>
                </div>
                {!hasNext && <p className="learn-mg-note">{t('mgAllDone')}</p>}
                <div className="learn-panel-actions">
                  <button type="button" className="learn-btn learn-btn--ghost" onClick={() => navigate(backTo)}>{t('mgBackToGame')}</button>
                  <button type="button" className="learn-btn learn-btn--ghost" onClick={retry}>{t('mgReplayPhase')}</button>
                  {hasNext && (
                    <button
                      type="button"
                      className="learn-btn"
                      onClick={() => navigate(`${backTo}/${phaseIndex + 2}`)}
                    >
                      {t('mgNextPhase')}
                    </button>
                  )}
                </div>
              </section>
            ) : (
              <div className="learn-mg-below">
                <button type="button" className="learn-btn learn-btn--ghost" onClick={retry}>{t('mgTryAgain')}</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

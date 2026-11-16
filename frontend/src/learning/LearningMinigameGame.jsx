import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useLearningT } from './learningI18n'
import { TerminalTopBar, Spinner, ErrorNotice } from './LearningUI'
import { findGame, ENGINES } from './minigames/registry'
import { useGameData } from './minigames/useGameData'
import { useGameDone, resetGame } from './minigames/progress'
import './learning.css'

const STATUS_ICON = { completed: '✓', available: '▶', locked: '🔒' }

// Fases de UM jogo (/learning/minigames/:gameId). As fases seguem em sequência: concluir uma libera
// a próxima. Fase concluída: ao clicar aparece o botão "Tentar novamente" (jogar de novo, sem mexer
// no progresso). Fase bloqueada não abre. Tudo guardado só neste navegador.
export default function LearningMinigameGame({ gameId }) {
  const t = useLearningT()
  const navigate = useNavigate()
  const entry = findGame(gameId)
  const { status, game } = useGameData(entry)
  const done = useGameDone(gameId)
  const [retryOpen, setRetryOpen] = useState(null)
  const [confirming, setConfirming] = useState(false)

  const total = game?.phases.length ?? entry?.phaseCount ?? 0
  const finished = total > 0 && done >= total
  const play = index => navigate(`/learning/minigames/${gameId}/${index + 1}`)

  return (
    <div className="learn-page">
      <div className="learn-container">
        <TerminalTopBar promptPath={`minigames/${gameId}`}>
          <Link to="/learning/minigames" className="learn-back-link">{t('mgBackToList')}</Link>
        </TerminalTopBar>

        {status === 'notfound' && <ErrorNotice>{t('mgNotFound')}</ErrorNotice>}
        {status === 'error' && <ErrorNotice>{t('mgLoadError')}</ErrorNotice>}

        {entry && (
          <header className="learn-hero">
            <h1 className="learn-hero-title">{ENGINES[entry.engine].icon} {entry.title}</h1>
            <p className="learn-hero-subtitle">{entry.summary}</p>
            <p className="learn-install-used">
              {t(ENGINES[entry.engine].labelKey)} · {t('mgPhasesProgress', { done: Math.min(done, total), total })}
            </p>
          </header>
        )}

        {status === 'loading' && <Spinner label={t('mgLoading')} />}

        {status === 'ready' && game && (
          <>
            {finished && <p className="learn-feedback learn-feedback--correct learn-mg-finished">{t('mgAllDone')}</p>}

            <div className="learn-lesson-list">
              {game.phases.map((phase, index) => {
                const phaseStatus = index < done ? 'completed' : index === done ? 'available' : 'locked'
                const goal = phaseStatus === 'locked'
                  ? t('mgPhaseLocked')
                  : phaseStatus === 'completed' ? t('mgPhaseDoneHint') : phase.intro
                const onClick = () => {
                  if (phaseStatus === 'available') play(index)
                  else if (phaseStatus === 'completed') setRetryOpen(open => (open === index ? null : index))
                }
                return (
                  <div key={index} className="learn-mg-phase">
                    <button
                      className={`learn-node learn-node--${phaseStatus}`}
                      onClick={onClick}
                      disabled={phaseStatus === 'locked'}
                      aria-expanded={phaseStatus === 'completed' ? retryOpen === index : undefined}
                    >
                      <span className="learn-node-icon">{STATUS_ICON[phaseStatus]}</span>
                      <span className="learn-node-body">
                        <span className="learn-node-title">{t('mgPhaseLabel', { n: index + 1 })} · {phase.title}</span>
                        <span className="learn-node-goal">{goal}</span>
                      </span>
                    </button>
                    {phaseStatus === 'completed' && retryOpen === index && (
                      <div className="learn-mg-retry">
                        <button type="button" className="learn-btn" onClick={() => play(index)}>
                          {t('mgRetry')}
                        </button>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {done > 0 && (
              <div className="learn-mg-reset">
                {!confirming ? (
                  <button type="button" className="learn-btn learn-btn--ghost" onClick={() => setConfirming(true)}>
                    {t('mgRestartGame')}
                  </button>
                ) : (
                  <>
                    <p className="learn-install-note">{t('mgRestartConfirm')}</p>
                    <div className="learn-panel-actions">
                      <button type="button" className="learn-btn learn-btn--ghost" onClick={() => setConfirming(false)}>
                        {t('mgNo')}
                      </button>
                      <button
                        type="button"
                        className="learn-btn"
                        onClick={() => { resetGame(gameId); setConfirming(false); setRetryOpen(null) }}
                      >
                        {t('mgYes')}
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

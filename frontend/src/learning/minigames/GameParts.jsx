import { useLearningT } from '../learningI18n'
import '../learning.css'

// Peças comuns aos motores de minigame: a barra de ações (verificar / dica / ver solução) e o aviso
// com a explicação. Sem estado próprio — cada motor controla o seu.
export function GameActions({ onCheck, checkDisabled, locked, hint, showHint, onToggleHint, onReveal }) {
  const t = useLearningT()
  return (
    <>
      <div className="learn-panel-actions learn-mg-actions">
        <button type="button" className="learn-btn learn-btn--ghost" onClick={onToggleHint} disabled={locked}>
          {t('mgHint')}
        </button>
        <button type="button" className="learn-btn learn-btn--ghost" onClick={onReveal} disabled={locked}>
          {t('mgShowSolution')}
        </button>
        <button type="button" className="learn-btn" onClick={onCheck} disabled={locked || checkDisabled}>
          {t('mgCheck')}
        </button>
      </div>
      {showHint && !locked && <p className="learn-callout learn-mg-hint">{hint}</p>}
    </>
  )
}

export function Explanation({ text, revealedNote }) {
  const t = useLearningT()
  return (
    <div className="learn-callout learn-mg-explanation">
      {revealedNote && <p className="learn-mg-note">{t('mgSolutionShown')}</p>}
      <p className="learn-mg-note"><strong>{t('mgExplanation')}</strong> {text}</p>
    </div>
  )
}

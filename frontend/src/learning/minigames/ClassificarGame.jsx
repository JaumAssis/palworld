import { useState } from 'react'
import { useLearningT } from '../learningI18n'
import { seededPermutation } from './shuffle'
import { GameActions, Explanation } from './GameParts'
import '../learning.css'

// Motor "Classifique": cada item recebe uma caixa. Os itens aparecem em ordem embaralhada pela
// semente. Verificar marca quais estão certos/errados (sem dizer a caixa certa); a pessoa corrige e
// verifica de novo. Ao acertar tudo (ou ao pedir a solução) aparece, em cada item, o porquê.
export default function ClassificarGame({ phase, seed, onSolved }) {
  const t = useLearningT()
  const count = phase.items.length
  const [displayOrder] = useState(() => seededPermutation(count, seed))
  const [assign, setAssign] = useState(() => Array(count).fill(null))
  const [result, setResult] = useState(null)
  const [showHint, setShowHint] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [solved, setSolved] = useState(false)
  const locked = solved || revealed
  const allAssigned = assign.every(value => value !== null)

  function choose(itemIndex, bucket) {
    if (locked) return
    setAssign(prev => prev.map((value, i) => (i === itemIndex ? (value === bucket ? null : bucket) : value)))
    setResult(null)
  }

  function check() {
    if (!allAssigned) {
      setResult({ incomplete: true })
      return
    }
    const wrongAt = phase.items.map((item, i) => item.bucket !== assign[i])
    const wrong = wrongAt.filter(Boolean).length
    if (wrong === 0) {
      setSolved(true)
      setResult(null)
      onSolved()
    } else {
      setResult({ wrongAt, ok: count - wrong })
    }
  }

  function reveal() {
    setAssign(phase.items.map(item => item.bucket))
    setResult(null)
    setRevealed(true)
  }

  return (
    <div className="learn-mg-game">
      <p className="learn-intro-body">{phase.prompt}</p>
      <p className="learn-mg-instruction">{t('mgClassifyInstruction')}</p>

      <ul className="learn-mg-classify">
        {displayOrder.map(itemIndex => {
          const item = phase.items[itemIndex]
          const state = locked ? 'ok' : result?.wrongAt ? (result.wrongAt[itemIndex] ? 'bad' : 'ok') : ''
          return (
            <li key={itemIndex} className={`learn-mg-classify-item${state ? ` learn-mg-classify-item--${state}` : ''}`}>
              <span className="learn-mg-classify-text">{item.text}</span>
              <span className="learn-mg-buckets" role="group" aria-label={item.text}>
                {phase.buckets.map((name, bucket) => (
                  <button
                    key={bucket}
                    type="button"
                    className={`learn-mg-bucket${assign[itemIndex] === bucket ? ' learn-mg-bucket--on' : ''}`}
                    aria-pressed={assign[itemIndex] === bucket}
                    onClick={() => choose(itemIndex, bucket)}
                    disabled={locked}
                  >
                    {name}
                  </button>
                ))}
              </span>
              {locked && <span className="learn-mg-why">{item.why}</span>}
            </li>
          )
        })}
      </ul>

      {result?.incomplete && <p className="learn-feedback learn-feedback--wrong">{t('mgClassifyNeedAll')}</p>}
      {result?.wrongAt && <p className="learn-feedback learn-feedback--wrong">{t('mgClassifyResult', { ok: result.ok, total: count })}</p>}

      <GameActions
        onCheck={check}
        locked={locked}
        hint={phase.hint}
        showHint={showHint}
        onToggleHint={() => setShowHint(v => !v)}
        onReveal={reveal}
      />

      {revealed && <Explanation text={phase.explanation} revealedNote />}
    </div>
  )
}

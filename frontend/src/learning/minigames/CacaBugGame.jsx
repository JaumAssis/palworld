import { useState } from 'react'
import { useLearningT } from '../learningI18n'
import { seededPermutation } from './shuffle'
import { GameActions, Explanation } from './GameParts'
import '../learning.css'

// Motor "Caça-bug": um trecho curto de código/configuração com UM defeito. Etapa 1: clicar na linha
// com o problema e confirmar. Etapa 2: escolher a correção certa entre as opções (embaralhadas pela
// semente). Errar só mostra uma mensagem (sem revelar a resposta) e deixa tentar de novo.
export default function CacaBugGame({ phase, seed, onSolved }) {
  const t = useLearningT()
  const lines = phase.code.split('\n')
  const [optionOrder] = useState(() => seededPermutation(phase.options.length, seed + 101))
  const [line, setLine] = useState(null)
  const [found, setFound] = useState(false)
  const [fix, setFix] = useState(null)
  const [message, setMessage] = useState(null)
  const [showHint, setShowHint] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [solved, setSolved] = useState(false)
  const locked = solved || revealed
  const correctOption = phase.options.findIndex(option => option.correct)

  function pickLine(number) {
    if (locked || found) return
    setLine(number)
    setMessage(null)
  }

  function check() {
    if (!found) {
      if (line === null) {
        setMessage(t('mgBugPickLine'))
      } else if (line === phase.bugLine) {
        setFound(true)
        setMessage(null)
      } else {
        setMessage(t('mgBugWrongLine'))
      }
      return
    }
    if (fix === null) {
      setMessage(t('mgBugPickFix'))
    } else if (fix === correctOption) {
      setSolved(true)
      setMessage(null)
      onSolved()
    } else {
      setMessage(t('mgBugWrongFix'))
    }
  }

  function reveal() {
    setLine(phase.bugLine)
    setFound(true)
    setFix(correctOption)
    setMessage(null)
    setRevealed(true)
  }

  const showFix = found || locked

  return (
    <div className="learn-mg-game">
      <p className="learn-intro-body">{phase.prompt}</p>
      <p className="learn-mg-instruction">{showFix ? t('mgBugPickFix') : t('mgBugPickLine')}</p>

      <div className="learn-bug-box">
        <span className="learn-bug-lang">{phase.language}</span>
        <ol className="learn-bug-code">
          {lines.map((text, i) => {
            const number = i + 1
            const isBug = locked && number === phase.bugLine
            const cls = isBug || (found && number === phase.bugLine)
              ? 'learn-bug-line--found'
              : line === number ? 'learn-bug-line--picked' : ''
            return (
              <li key={number}>
                <button
                  type="button"
                  className={`learn-bug-line${cls ? ` ${cls}` : ''}`}
                  onClick={() => pickLine(number)}
                  disabled={locked || found}
                  aria-label={`${t('mgLineLabel', { n: number })}: ${text}`}
                  aria-pressed={line === number}
                >
                  <span className="learn-bug-num">{number}</span>
                  <span className="learn-bug-text">{text || ' '}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>

      {showFix && (
        <ul className="learn-mg-fixes">
          {optionOrder.map(optionIndex => {
            const option = phase.options[optionIndex]
            const picked = fix === optionIndex
            const state = locked && option.correct ? ' learn-mg-fix--correct' : picked ? ' learn-mg-fix--picked' : ''
            return (
              <li key={optionIndex}>
                <button
                  type="button"
                  className={`learn-mg-fix${state}`}
                  onClick={() => { if (!locked) { setFix(optionIndex); setMessage(null) } }}
                  aria-pressed={picked}
                  disabled={locked}
                >
                  {option.text}
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {message && <p className="learn-feedback learn-feedback--wrong">{message}</p>}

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

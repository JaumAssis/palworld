import { useState } from 'react'
import { useLearningT } from '../learningI18n'
import { scrambledPermutation } from './shuffle'
import { GameActions, Explanation } from './GameParts'
import '../learning.css'

// Motor "Ordene os passos": os itens chegam embaralhados (de forma reproduzível pela semente) e a
// pessoa os move com as setas até a ordem certa. Verificar mostra quantos estão no lugar certo,
// sem revelar a ordem. Sem tempo, sem penalidade. "Ver solução" mostra a ordem e a explicação, mas
// NÃO conclui a fase (a pessoa precisa resolver por conta própria para liberar a próxima).
export default function OrdenarGame({ phase, seed, onSolved }) {
  const t = useLearningT()
  const total = phase.items.length
  const [order, setOrder] = useState(() => scrambledPermutation(total, seed))
  const [result, setResult] = useState(null)
  const [showHint, setShowHint] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [solved, setSolved] = useState(false)
  const locked = solved || revealed

  function move(position, delta) {
    const target = position + delta
    if (locked || target < 0 || target >= total) return
    const next = [...order]
    ;[next[position], next[target]] = [next[target], next[position]]
    setOrder(next)
    setResult(null)
  }

  function check() {
    const okAt = order.map((itemIndex, position) => itemIndex === position)
    if (okAt.every(Boolean)) {
      setSolved(true)
      setResult(null)
      onSolved()
    } else {
      setResult({ okAt, ok: okAt.filter(Boolean).length })
    }
  }

  function reveal() {
    setOrder(phase.items.map((_, i) => i))
    setResult(null)
    setRevealed(true)
  }

  return (
    <div className="learn-mg-game">
      <p className="learn-intro-body">{phase.prompt}</p>
      <p className="learn-mg-instruction">{t('mgOrderInstruction')}</p>

      <ol className="learn-mg-order">
        {order.map((itemIndex, position) => {
          const state = solved ? 'ok' : result ? (result.okAt[position] ? 'ok' : 'bad') : ''
          return (
            <li key={itemIndex} className={`learn-mg-order-item${state ? ` learn-mg-order-item--${state}` : ''}`}>
              <span className="learn-mg-order-pos">{position + 1}</span>
              <span className="learn-mg-order-text">{phase.items[itemIndex]}</span>
              <span className="learn-mg-order-buttons">
                <button
                  type="button"
                  className="learn-mg-move"
                  onClick={() => move(position, -1)}
                  disabled={locked || position === 0}
                  aria-label={`${t('mgMoveUp')}: ${phase.items[itemIndex]}`}
                >↑</button>
                <button
                  type="button"
                  className="learn-mg-move"
                  onClick={() => move(position, 1)}
                  disabled={locked || position === total - 1}
                  aria-label={`${t('mgMoveDown')}: ${phase.items[itemIndex]}`}
                >↓</button>
              </span>
            </li>
          )
        })}
      </ol>

      {result && <p className="learn-feedback learn-feedback--wrong">{t('mgOrderResult', { ok: result.ok, total })}</p>}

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

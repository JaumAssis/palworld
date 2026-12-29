import { useEffect, useState } from 'react'
import { useIdleText } from './strings'
import Icon from './Icon'

const WAYS = { up: { x: 0, y: -1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 }, down: { x: 0, y: 1 } }
const KEYS = { ArrowUp: 'up', ArrowLeft: 'left', ArrowRight: 'right', ArrowDown: 'down', w: 'up', a: 'left', d: 'right', s: 'down' }
const FIELDS = 'input, textarea, select, [role=dialog]' // ali as teclas já têm outro uso

const sum = (ways) => ways.reduce((to, id) => ({ x: to.x + WAYS[id].x, y: to.y + WAYS[id].y }), { x: 0, y: 0 })

// Setas para andar na base: segurar na tela, ou as setas e WASD do teclado.
export default function WalkPad({ engine }) {
  const { t } = useIdleText()
  const [held, setHeld] = useState(null) // seta apertada na tela

  useEffect(() => {
    const down = new Set()
    const steer = () => engine.walk(down.size ? sum([...down]) : null)
    const keyOf = (e) => KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]
    const press = (e) => {
      const way = keyOf(e)
      if (!way || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.(FIELDS)) return
      e.preventDefault()
      if (down.has(way)) return
      down.add(way)
      steer()
    }
    const release = (e) => { if (down.delete(keyOf(e))) steer() }
    const stop = () => {
      down.clear()
      setHeld(null)
      engine.walk(null)
    }
    window.addEventListener('keydown', press)
    window.addEventListener('keyup', release)
    window.addEventListener('blur', stop)
    return () => {
      window.removeEventListener('keydown', press)
      window.removeEventListener('keyup', release)
      window.removeEventListener('blur', stop)
      engine.walk(null)
    }
  }, [engine])

  function release() {
    setHeld(null)
    engine.walk(null)
  }

  return (
    <div className="ph-pad" role="group" aria-label={t('walk')}>
      {Object.keys(WAYS).map((id) => (
        <button
          key={id}
          className={`ph-btn ph-pad-${id}${held === id ? ' ph-pad-held' : ''}`}
          title={t(`walk_${id}`)}
          aria-label={t(`walk_${id}`)}
          onPointerDown={(e) => {
            if (e.button !== 0) return
            e.currentTarget.setPointerCapture(e.pointerId)
            setHeld(id)
            engine.walk(WAYS[id])
          }}
          onPointerUp={release}
          onPointerCancel={release}
          onContextMenu={(e) => e.preventDefault()}
        >
          <Icon name="arrow" />
        </button>
      ))}
    </div>
  )
}

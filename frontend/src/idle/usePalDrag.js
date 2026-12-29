import { useRef, useState } from 'react'

const START = 6 // px até deixar de ser um clique

const dropAt = (x, y) => document.elementFromPoint(x, y)?.closest('[data-drop]')?.dataset.drop ?? null

// Segurar e arrastar um Pal, com mouse ou toque. Quem recebe tem data-drop; onDrop(pal, de, para)
// é chamado ao soltar em cima dele.
export function usePalDrag(onDrop) {
  const [drag, setDrag] = useState(null) // { pal, x, y, over }
  const startRef = useRef(null)
  const draggedRef = useRef(false)

  const grab = (pal, from) => ({
    onPointerDown(e) {
      if (e.button !== 0) return
      startRef.current = { x: e.clientX, y: e.clientY }
      e.currentTarget.setPointerCapture(e.pointerId)
    },
    onPointerMove(e) {
      const start = startRef.current
      if (!start || (!drag && Math.hypot(e.clientX - start.x, e.clientY - start.y) < START)) return
      setDrag({ pal, x: e.clientX, y: e.clientY, over: dropAt(e.clientX, e.clientY) })
    },
    onPointerUp(e) {
      startRef.current = null
      if (!drag) return
      setDrag(null)
      // O navegador ainda manda um clique depois de soltar: ele não conta.
      draggedRef.current = true
      setTimeout(() => { draggedRef.current = false })
      const over = dropAt(e.clientX, e.clientY)
      if (over !== null) onDrop(pal, from, over)
    },
    onPointerCancel() {
      startRef.current = null
      setDrag(null)
    },
  })

  return { drag, grab, wasDragged: () => draggedRef.current }
}

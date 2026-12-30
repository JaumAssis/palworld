import { useRef, useState } from 'react'

const START = 6 // px até deixar de ser um clique

const dropAt = (x, y) => document.elementFromPoint(x, y)?.closest('[data-drop]')?.dataset.drop ?? null

// Segurar e arrastar um Pal, com mouse ou toque. Quem recebe tem data-drop; onDrop(pal, de, para)
// é chamado ao soltar em cima dele.
export function usePalDrag(onDrop) {
  const [drag, setDrag] = useState(null) // { pal, from, x, y, over }
  const startRef = useRef(null)
  const draggedRef = useRef(false)

  // pick(e) diz qual Pal está embaixo do dedo ou do mouse: { pal, from }, ou nada.
  const handlers = (pick) => ({
    onPointerDown(e) {
      const held = e.button === 0 && pick(e)
      startRef.current = held ? { ...held, x: e.clientX, y: e.clientY } : null
    },
    onPointerMove(e) {
      if (!e.buttons) startRef.current = null // soltou fora daqui, sem avisar
      const start = startRef.current
      if (!start || (!drag && Math.hypot(e.clientX - start.x, e.clientY - start.y) < START)) return
      if (!drag) e.currentTarget.setPointerCapture(e.pointerId) // só agora: antes, o clique deixaria de chegar ao botão
      setDrag({ pal: start.pal, from: start.from, x: e.clientX, y: e.clientY, over: dropAt(e.clientX, e.clientY) })
    },
    onPointerUp(e) {
      startRef.current = null
      if (!drag) return
      setDrag(null)
      // O navegador ainda manda um clique depois de soltar: ele não conta.
      draggedRef.current = true
      setTimeout(() => { draggedRef.current = false })
      const over = dropAt(e.clientX, e.clientY)
      if (over !== null) onDrop(drag.pal, drag.from, over)
    },
    onPointerCancel() {
      startRef.current = null
      setDrag(null)
    },
  })

  return {
    drag,
    grab: (pal, from) => handlers((e) => {
      e.currentTarget.setPointerCapture(e.pointerId) // o botão é pequeno: sem isso, um gesto rápido escaparia dele
      return { pal, from }
    }),
    // Para uma lista grande: um só conjunto de eventos em volta de todos. Cada Pal tem data-pal e data-from.
    grabInside: (find) => ({
      ...handlers((e) => {
        const el = e.target.closest('[data-pal]')
        // Com o dedo, arrastar na lista é rolar a tela: ali valem os botões.
        if (!el || (e.pointerType === 'touch' && el.dataset.from === 'box')) return null
        const pal = find(Number(el.dataset.pal))
        return pal && { pal, from: el.dataset.from }
      }),
      onClickCapture(e) {
        if (draggedRef.current) e.stopPropagation()
      },
    }),
    wasDragged: () => draggedRef.current,
  }
}

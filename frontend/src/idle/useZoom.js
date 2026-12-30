import { useEffect, useState } from 'react'

const MAX = 4
const KEY = 'palidle.zoom.v1'

function load() {
  try {
    const saved = Number(localStorage.getItem(KEY))
    return Number.isInteger(saved) && saved >= 1 && saved <= MAX ? saved : 2
  } catch {
    return 2 // armazenamento bloqueado
  }
}

// Zoom do mapa, lembrado neste navegador. floor: o menor que ainda cobre a tela, avisado pelo SceneCanvas;
// sem ele, em tela grande, um clique em afastar não mudaria nada.
export function useZoom() {
  const [wanted, setWanted] = useState(load)
  const [floor, setFloor] = useState(1)
  const zoom = Math.max(wanted, floor)
  const canIn = zoom < MAX
  const canOut = zoom > floor

  useEffect(() => {
    try {
      localStorage.setItem(KEY, String(wanted))
    } catch {
      // Sem armazenamento, a escolha vale só até fechar a página.
    }
  }, [wanted])

  // way: 1 aproxima e -1 afasta.
  function step(way) {
    if (way > 0 ? canIn : canOut) setWanted(zoom + way)
  }
  return { zoom, canIn, canOut, step, setFloor }
}

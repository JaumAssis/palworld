import { useEffect, useRef } from 'react'
import { WORLD } from './engine'
import { loadMap } from './maps'

const SCALE = 3
// Franja de grama da área anterior caindo sobre a próxima: [grama, luz, sombra].
const FRINGE = { meadow: ['#4a9a54', '#82c862', '#17454a'], woods: ['#286056', '#4c8e64', '#122c40'] }
const DROPS = [3, 5, 8, 6, 4, 7, 9, 5, 3, 4, 6, 8, 5, 3, 6, 4]

// Trecho parado de um mapa do jogo, usado como fundo de seção. x e y: centro do trecho no mapa.
export default function MapBackdrop({ hunt, x, y, after }) {
  const viewRef = useRef(null)
  const canvasRef = useRef(null)

  useEffect(() => {
    const view = viewRef.current
    const canvas = canvasRef.current
    let map = null
    let alive = true

    function paint() {
      const { clientWidth, clientHeight } = view
      if (!map || !clientWidth || !clientHeight) return
      const width = Math.min(WORLD.w, Math.ceil(clientWidth / SCALE))
      const height = Math.min(WORLD.h, Math.ceil(clientHeight / SCALE))
      canvas.width = width
      canvas.height = height
      canvas.style.width = `${width * SCALE}px`
      canvas.style.height = `${height * SCALE}px`
      const left = Math.round(Math.min(WORLD.w - width, Math.max(0, x - width / 2)))
      const top = Math.round(Math.min(WORLD.h - height, Math.max(0, y - height / 2)))
      const ctx = canvas.getContext('2d')
      ctx.drawImage(map.ground, left, top, width, height, 0, 0, width, height)
      for (const prop of map.props) {
        const { x: sx, y: sy, w, h } = prop.frame
        if (prop.left < left + width && prop.left + w > left && prop.top < top + height && prop.top + h > top) {
          ctx.drawImage(map.sheet, sx, sy, w, h, prop.left - left, prop.top - top, w, h)
        }
      }
      if (!after) return
      const [grass, light, shade] = FRINGE[after]
      for (let px = 0; px < width; px++) {
        const drop = DROPS[(px * 7 + (px >> 4)) % DROPS.length] + Math.round(Math.sin(px / 19) * 3) + 4
        ctx.fillStyle = shade
        ctx.fillRect(px, 0, 1, drop + 2)
        ctx.fillStyle = grass
        ctx.fillRect(px, 0, 1, drop)
        ctx.fillStyle = light
        ctx.fillRect(px, drop - 2, 1, 1)
      }
    }

    const observer = new ResizeObserver(paint)
    observer.observe(view)
    loadMap(hunt).then((loaded) => {
      if (!alive) return
      map = loaded
      paint()
    }, () => {}) // sem a imagem, fica a cor de fundo da seção
    return () => {
      alive = false
      observer.disconnect()
    }
  }, [hunt, x, y, after])

  return <div ref={viewRef} className="pl-backdrop" aria-hidden="true"><canvas ref={canvasRef} /></div>
}

import { useEffect, useState } from 'react'
import { trainerUrl } from './sprites'
import { useIdleText } from './strings'

// Linhas da folha: andando para a direita, esquerda, frente e costas.
const ROWS = { right: 0, left: 1, front: 2, back: 3 }

// Personagem do jogador com as cores escolhidas.
export default function TrainerSprite({ trainer, look, size = 96, walking = false, dir = 'front' }) {
  const { t } = useIdleText()
  const [url, setUrl] = useState(null)

  useEffect(() => {
    let alive = true
    trainerUrl(trainer, look).then((next) => { if (alive) setUrl(next) }, () => {}) // sem a imagem, fica vazio
    return () => { alive = false }
  }, [trainer, look])

  return (
    <span
      className={walking ? 'pi-sprite pi-sprite-walk' : 'pi-sprite'}
      style={{ backgroundImage: url ? `url(${url})` : 'none', backgroundPositionY: `calc(var(--size) * -${ROWS[dir] + (walking ? 0 : 4)})`, '--size': `${size}px` }}
      role="img"
      aria-label={t(trainer)}
    />
  )
}

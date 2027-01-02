import { useEffect, useState } from 'react'
import { palFrame } from './palSize'
import { isHumanSkin } from './skins'
import { TRAINER_SHEET, trainerUrl } from './sprites'
import { useIdleText } from './strings'

// Linhas da folha: andando para a direita, esquerda, frente e costas.
const ROWS = { right: 0, left: 1, front: 2, back: 3 }

// Os humanos de arma grande vêm em um quadro maior: a figura cresce para o corpo ficar do tamanho dos outros.
function grown(costume) {
  const times = isHumanSkin(costume) ? palFrame(costume) / TRAINER_SHEET.frame : 1
  return times > 1 ? { scale: `${times}`, transformOrigin: '50% 100%', pointerEvents: 'none' } : null
}

// Personagem do jogador com as cores escolhidas. fit: a figura inteira cabe no quadro, mesmo a de arma grande.
export default function TrainerSprite({ trainer, look, size = 96, walking = false, dir = 'front', fit = false }) {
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
      style={{ backgroundImage: url ? `url(${url})` : 'none', backgroundPositionY: `calc(var(--size) * -${ROWS[dir] + (walking ? 0 : 4)})`, '--size': `${size}px`, ...(!fit && grown(look.costume)) }}
      role="img"
      aria-label={t(trainer)}
    />
  )
}

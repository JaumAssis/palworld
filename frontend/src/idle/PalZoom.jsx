import { useEffect, useState } from 'react'
import { loadImage } from './loadImage'
import { koFrame, spriteUrl } from './sprites'
import { palName, useIdleText } from './strings'
import PalSprite from './PalSprite'

const COLS = 8 // quadros por linha em todas as folhas
const TICK = 100
const KO_LOOP = 5 // segundos: cai, fica com as estrelas e cai de novo

function Fainting({ species, size, label }) {
  const [down, setDown] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setDown((s) => (s + TICK / 1000) % KO_LOOP), TICK)
    return () => clearInterval(timer)
  }, [])
  const { sx, sy } = koFrame({ frame: size }, down)
  return <span className="ph-zoom-ko" role="img" aria-label={label} style={{ width: size, height: size, backgroundImage: `url(${spriteUrl(`${species}_ko`)})`, backgroundSize: `${size * COLS}px ${size * 2}px`, backgroundPosition: `${-sx}px ${-sy}px` }} />
}

// As animações de um Pal de perto. As folhas têm quadros de tamanhos diferentes, mas o pixel da arte é o mesmo:
// todas crescem o mesmo número de vezes, medido pela folha comum.
export default function PalZoom({ pal }) {
  const { t } = useIdleText()
  const { species, kind } = pal
  const [frames, setFrames] = useState(null) // { base, look, ko }: lado do quadro de cada folha
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let gone = false
    const sizeOf = async (id) => (await loadImage(spriteUrl(id))).width / COLS
    Promise.all([sizeOf(species), sizeOf(kind ? `${species}_${kind}` : species), sizeOf(`${species}_ko`)]).then(
      ([base, look, ko]) => { if (!gone) setFrames({ base, look, ko }) },
      () => { if (!gone) setFailed(true) },
    )
    return () => { gone = true }
  }, [species, kind])

  if (failed) return <p className="ph-chat-error" role="alert">{t('offline')}</p>
  if (!frames) return <p>{t('loading')}</p>
  const times = frames.base <= 64 ? 3 : 2
  const name = palName(pal)
  return (
    <>
      <div className="ph-zoom-pair">
        <figure>
          <div><PalSprite id={species} kind={kind} size={frames.look * times} walking label={`${name}: ${t('walkingAnim')}`} /></div>
          <figcaption>{t('walkingAnim')}</figcaption>
        </figure>
        <figure>
          <div><Fainting species={species} size={frames.ko * times} label={`${name}: ${t('faintingAnim')}`} /></div>
          <figcaption>{t('faintingAnim')}</figcaption>
        </figure>
      </div>
      {kind && <p className="ph-note">{t('faintNote')}</p>}
    </>
  )
}

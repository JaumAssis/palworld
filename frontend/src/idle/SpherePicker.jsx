import { useEffect, useRef, useState } from 'react'
import { SPHERE_IDS } from './engine'
import { SPHERE_NAMES, useIdleText } from './strings'
import SphereIcon from './SphereIcon'

// Botão dourado: mostra a esfera ativa e abre a lista para trocar. Só ela é
// arremessada, e é ela que a automação repõe: por isso dá para escolher uma que ainda não se tem.
export default function SpherePicker({ engine, game }) {
  const { t } = useIdleText()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onDown = (e) => { if (!ref.current.contains(e.target)) setOpen(false) }
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const owned = (id) => game.spheres[id] ?? 0
  const label = `${t('activeSphere')}: ${SPHERE_NAMES[game.sphere]} (${owned(game.sphere)}). ${t('changeSphere')}`
  return (
    <div ref={ref} className="ph-picker">
      {open && (
        <div className="ph-panel ph-picker-list" role="group" aria-label={t('changeSphere')}>
          {SPHERE_IDS.map((id) => {
            const name = `${t(id === game.sphere ? 'inUse' : 'use')}: ${SPHERE_NAMES[id]} (${owned(id)})`
            return (
              <button key={id} className="ph-slot" aria-pressed={id === game.sphere} title={name} aria-label={name} onClick={() => { engine.useSphere(id); setOpen(false) }}>
                <SphereIcon id={id} size={36} />
                <strong>{owned(id)}</strong>
              </button>
            )
          })}
        </div>
      )}
      <button className="ph-throw" title={label} aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)}>
        <SphereIcon id={game.sphere} size={48} />
        <strong>{owned(game.sphere)}</strong>
      </button>
    </div>
  )
}

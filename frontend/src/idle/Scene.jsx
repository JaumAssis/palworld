import { useState } from 'react'
import { BODY_SECONDS, HUNTS } from './engine'
import { PAL_NAMES, useIdleText } from './strings'
import Icon from './Icon'
import PalSprite from './PalSprite'
import SceneCanvas from './SceneCanvas'
import SphereIcon from './SphereIcon'

const ZOOMS = [1, 2, 3, 4]

export default function Scene({ engine, game, children }) {
  const { t } = useIdleText()
  const [zoom, setZoom] = useState(1)
  const [lo, hi] = HUNTS[game.hunt].levels
  return (
    <section className="ph-scene">
      <SceneCanvas engine={engine} hunt={game.hunt} zoom={ZOOMS[zoom]} />

      <div className="ph-area" data-tour="area">
        <p className="ph-plate">
          <Icon name="map" />
          <strong>{t(game.hunt)}</strong>
          <span>{t('levelWord')} {game.hunt === 'hills' ? `${lo}+` : `${lo}–${hi}`}</span>
        </p>
        {game.fainted && <p className="ph-tag">{t('recovering')}</p>}
        <div className="ph-bodies" role="group" aria-label={t('bodiesLabel')}>
          {game.bodies.slice(0, 8).map((b) => (
            <button
              key={b.id}
              className="ph-body"
              style={{ '--left': `${(b.left / BODY_SECONDS) * 100}%` }}
              disabled={!game.sphereCount}
              title={`${t('throwSphere')}: ${PAL_NAMES[b.species]}`}
              aria-label={`${t('throwSphere')}: ${PAL_NAMES[b.species]}`}
              onClick={() => engine.throwAt(b.id)}
            >
              <PalSprite id={b.species} size={32} />
            </button>
          ))}
        </div>
      </div>

      <ul className="ph-toasts">
        {game.log.filter((m) => m.key !== 'defeated').slice(-3).map((m) => (
          <li key={m.id} className="ph-tag">{PAL_NAMES[m.species] ?? (game.nick || t(m.species))} {t(`msg_${m.key}`)} {m.value}</li>
        ))}
      </ul>

      <div className="ph-bottom">
        {children}
        <div className="ph-tools" data-tour="throw">
          <button className="ph-throw" disabled={!game.bodies.length || !game.sphereCount} title={t('throwSphere')} aria-label={t('throwSphere')} onClick={() => engine.throwSphere()}><SphereIcon id={game.sphere} size={48} /></button>
          <div className="ph-zoom">
            <button className="ph-btn ph-icon-btn" disabled={zoom === ZOOMS.length - 1} title={t('zoomIn')} aria-label={t('zoomIn')} onClick={() => setZoom((z) => z + 1)}><Icon name="plus" /></button>
            <button className="ph-btn ph-icon-btn" disabled={zoom === 0} title={t('zoomOut')} aria-label={t('zoomOut')} onClick={() => setZoom((z) => z - 1)}><Icon name="minus" /></button>
          </div>
        </div>
      </div>
    </section>
  )
}

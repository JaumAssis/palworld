import { useState } from 'react'
import { HUNTS, LAST_HUNT, SPECIES } from './balance'
import { BASE, BODY_SECONDS } from './engine'
import { PAL_NAMES, SPHERE_NAMES, useIdleText } from './strings'
import Bar from './Bar'
import Elements from './Elements'
import Icon from './Icon'
import PalSprite from './PalSprite'
import SceneCanvas from './SceneCanvas'
import SpherePicker from './SpherePicker'
import WalkPad from './WalkPad'

const ZOOMS = [1, 2, 3, 4]
const over = ({ x, y }, height) => ({ left: `calc(${x}px * var(--scale))`, top: `calc(${y - height}px * var(--scale))` })
const OVER_BENCH = over(BASE.bench, 74)
const OVER_CHEST = over(BASE.chest, 59)
const OVER_CABINET = over(BASE.cabinet, 92)

// Ficam em cima da bancada de medicina, do baú e do armário.
function Stations({ engine, team, onDeposit, onResources }) {
  const { t } = useIdleText()
  const full = team.every((p) => p.hp >= p.maxHp)
  return (
    <>
      <button className="ph-btn ph-station" style={OVER_CHEST} title={t('openDepositHint')} onClick={onDeposit}>
        <Icon name="chest" />{t('openDeposit')}
      </button>
      <button className="ph-btn ph-station" style={OVER_BENCH} disabled={full} title={t(full ? 'teamHealed' : 'healTeamHint')} onClick={engine.healAtBench}>
        <Icon name="cross" />{t(full ? 'teamHealed' : 'healTeam')}
      </button>
      <button className="ph-btn ph-station" style={OVER_CABINET} title={t('tipResources')} onClick={onResources}>
        <Icon name="cabinet" />{t('resources')}
      </button>
    </>
  )
}

export default function Scene({ engine, game, onDeposit, onResources, children }) {
  const { t } = useIdleText()
  const [zoom, setZoom] = useState(1)
  const [lo, hi] = HUNTS[game.hunt].levels
  const { base, battle } = game
  const empty = !game.spheres[game.sphere]
  return (
    <section className="ph-scene">
      <SceneCanvas engine={engine} hunt={game.place} zoom={ZOOMS[zoom]}>
        {base && <Stations engine={engine} team={game.team} onDeposit={onDeposit} onResources={onResources} />}
      </SceneCanvas>
      {base && <WalkPad engine={engine} />}

      <div className="ph-area" data-tour="area">
        {!battle && <p className="ph-plate">
          <Icon name={base ? 'home' : 'map'} />
          <strong>{t(base ? 'base' : game.hunt)}</strong>
          {!base && <span>{t('levelWord')} {game.hunt === LAST_HUNT ? `${lo}+` : `${lo}–${hi}`}</span>}
        </p>}
        {battle && (
          <div className="ph-panel ph-battle">
            <p><strong>{PAL_NAMES[battle.foe.species]} {t('level')} {battle.foe.level}</strong> <Elements ids={SPECIES[battle.foe.species].el} /></p>
            {battle.won
              ? <p role="status">{t(battle.foe.catch ? 'bossDown' : 'raidDown')}</p>
              : <><Bar label={t('hp')} value={battle.hp} max={battle.maxHp} kind="boss" /><p>{t('timeLeft')}: {Math.floor(battle.left / 60)}:{String(battle.left % 60).padStart(2, '0')}</p></>}
            <button className="ph-btn" title={t('tipLeaveBattle')} onClick={() => engine.setHunt(game.hunt)}>{t('leaveBattle')}</button>
          </div>
        )}
        {base && game.rescued && <p className="ph-tag" role="status">{t('rescued')}</p>}
        {base && <button className="ph-btn" title={`${t('tipHunt')}: ${t(game.hunt)}`} onClick={() => engine.setHunt(game.hunt)}><Icon name="map" />{t('backToHunt')}</button>}
        {game.fainted && !base && <p className="ph-tag">{t('recovering')}</p>}
        <div className="ph-bodies" role="group" aria-label={t('bodiesLabel')}>
          {game.bodies.slice(0, 8).map((b) => (
            <button
              key={b.id}
              className="ph-body"
              style={{ '--left': `${(b.left / BODY_SECONDS) * 100}%` }}
              disabled={empty}
              title={empty ? `${t('noSphere')} ${SPHERE_NAMES[game.sphere]}` : `${t('throwSphere')}: ${PAL_NAMES[b.species]}`}
              aria-label={`${t('throwSphere')}: ${PAL_NAMES[b.species]}`}
              onClick={() => engine.throwAt(b.id)}
            >
              <PalSprite id={b.species} kind={b.kind} size={32} />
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
          <SpherePicker engine={engine} game={game} />
          <div className="ph-zoom">
            <button className="ph-btn ph-icon-btn" disabled={zoom === ZOOMS.length - 1} title={t('zoomIn')} aria-label={t('zoomIn')} onClick={() => setZoom((z) => z + 1)}><Icon name="plus" /></button>
            <button className="ph-btn ph-icon-btn" disabled={zoom === 0} title={t('zoomOut')} aria-label={t('zoomOut')} onClick={() => setZoom((z) => z - 1)}><Icon name="minus" /></button>
          </div>
        </div>
      </div>
    </section>
  )
}

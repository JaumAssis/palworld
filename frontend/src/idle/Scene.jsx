import { useState } from 'react'
import { HUNTS, LAST_HUNT } from './balance'
import { BASE, BODY_SECONDS } from './engine'
import { eventValue } from './gearText'
import { PAL_NAMES, SPHERE_NAMES, useIdleText } from './strings'
import Badge from './Badge'
import BattlePanel from './BattlePanel'
import { useSettings } from './preferences'
import { Economy } from './Economy'
import DungeonRun from './DungeonRun'
import Icon from './Icon'
import PartyList from './PartyList'
import PalSprite from './PalSprite'
import SkillBar from './SkillBar'
import SceneCanvas from './SceneCanvas'
import SpherePicker from './SpherePicker'
import WalkPad from './WalkPad'

const ZOOMS = [1, 2, 3, 4]
const over = ({ x, y }, height) => ({ left: `calc(${x}px * var(--scale))`, top: `calc(${y - height}px * var(--scale))` })
const OVER_BENCH = over(BASE.bench, 74)
const OVER_CHEST = over(BASE.chest, 59)
const OVER_CABINET = over(BASE.cabinet, 92)
const OVER_CRAFTER = over(BASE.crafter, 76)
const OVER_INCUBATOR = over(BASE.incubator, 84)

// Ficam em cima das bancadas, do baú, do armário e da incubadora.
function Stations({ engine, team, eggsReady, onDeposit, onResources, onStorage, onCrafting, onIncubator }) {
  const { t } = useIdleText()
  const full = team.every((p) => p.hp >= p.maxHp)
  const upgrade = <button className="ph-btn ph-station-up" title={t('tipSpace')} aria-label={t('tipSpace')} onClick={onStorage}><Icon name="upgrade" /></button>
  return (
    <>
      <div className="ph-station ph-station-left" style={OVER_CHEST}>
        {upgrade}
        <button className="ph-btn" title={t('openDepositHint')} onClick={onDeposit}><Icon name="chest" />{t('openDeposit')}</button>
      </div>
      <button className="ph-btn ph-station" style={OVER_BENCH} disabled={full} title={t(full ? 'teamHealed' : 'healTeamHint')} onClick={engine.healAtBench}>
        <Icon name="cross" />{t(full ? 'teamHealed' : 'healTeam')}
      </button>
      <div className="ph-station ph-station-right" style={OVER_CABINET}>
        <button className="ph-btn" title={t('tipResources')} onClick={onResources}><Icon name="cabinet" />{t('resources')}</button>
        {upgrade}
      </div>
      <button className="ph-btn ph-station" style={OVER_CRAFTER} title={t('tipCrafting')} onClick={onCrafting}>
        <Icon name="craft" />{t('crafting')}
      </button>
      <button className="ph-btn ph-station" style={OVER_INCUBATOR} title={t('tipIncubator')} onClick={onIncubator}>
        <Icon name="egg" />{t('incubator')}<Badge count={eggsReady} label="eggReadyMany" />
      </button>
    </>
  )
}

export default function Scene({ engine, game, onDeposit, onResources, onStorage, onCrafting, onIncubator, onSkills, children }) {
  const { t } = useIdleText()
  const { eco, skillBar, mapNotices } = useSettings()
  const [zoom, setZoom] = useState(1)
  const [lo, hi] = HUNTS[game.hunt].levels
  const { base, battle, dungeon: { run } } = game
  const empty = !game.spheres[game.sphere]
  const stations = base && <Stations engine={engine} team={game.team} eggsReady={game.eggsReady} onDeposit={onDeposit} onResources={onResources} onStorage={onStorage} onCrafting={onCrafting} onIncubator={onIncubator} />
  return (
    <section className="ph-scene">
      {eco ? <Economy game={game}>{stations}</Economy> : <SceneCanvas engine={engine} hunt={game.place} zoom={ZOOMS[zoom]}>{stations}</SceneCanvas>}
      {base && !eco && <WalkPad engine={engine} />}

      <div className="ph-area" data-tour="area">
        {!battle && !run && <p className="ph-plate">
          <Icon name={base ? 'home' : 'map'} />
          <strong>{t(base ? 'base' : game.hunt)}</strong>
          {!base && <span>{t('levelWord')} {game.hunt === LAST_HUNT ? `${lo}+` : `${lo}–${hi}`}</span>}
        </p>}
        {run && <DungeonRun engine={engine} run={run} />}
        {battle && <BattlePanel engine={engine} battle={battle} onLeave={() => engine.setHunt(game.hunt)} />}
        {game.party && <PartyList party={game.party} />}
        {base && game.rescued && <p className="ph-tag" role="status">{t('rescued')}</p>}
        {base && <button className="ph-btn" title={`${t('tipHunt')}: ${t(game.hunt)}`} onClick={() => engine.setHunt(game.hunt)}><Icon name="map" />{t('backToHunt')}</button>}
        {game.fainted && !base && !game.party?.out && <p className="ph-tag">{t('recovering')}</p>}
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

      {mapNotices && <ul className="ph-toasts">
        {game.log.filter((m) => m.key !== 'defeated').slice(-3).map((m) => (
          <li key={m.id} className="ph-tag">{PAL_NAMES[m.species] ?? (game.nick || t(m.species))} {t(`msg_${m.key}`)} {eventValue(m, t)}</li>
        ))}
      </ul>}

      <div className="ph-bottom">
        {!base && skillBar && <SkillBar skills={game.skills} onOpen={onSkills} />}
        {children}
        <div className="ph-tools" data-tour="throw">
          <SpherePicker engine={engine} game={game} />
          {!eco && <div className="ph-zoom">
            <button className="ph-btn ph-icon-btn" disabled={zoom === ZOOMS.length - 1} title={t('zoomIn')} aria-label={t('zoomIn')} onClick={() => setZoom((z) => z + 1)}><Icon name="plus" /></button>
            <button className="ph-btn ph-icon-btn" disabled={zoom === 0} title={t('zoomOut')} aria-label={t('zoomOut')} onClick={() => setZoom((z) => z - 1)}><Icon name="minus" /></button>
          </div>}
        </div>
      </div>
    </section>
  )
}

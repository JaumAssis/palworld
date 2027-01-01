import { memo, useState } from 'react'
import { BIOMES, HUNTS, HUNT_IDS, LAST_HUNT, SPECIES, countersOf } from './balance'
import { raidersOn } from './peopleRules'
import { PAL_NAMES, useIdleText } from './strings'
import Elements from './Elements'
import Icon from './Icon'
import PalSprite from './PalSprite'
import WorldMap from './WorldMap'

// Dupla de um período. Quem o jogador nunca viu aparece só como sombra, igual à Palpédia.
function Pair({ ids, time, seen }) {
  const { t } = useIdleText()
  const known = (id) => seen.includes(id)
  return (
    <span className="ph-pair">
      <Icon name={time === 'night' ? 'moon' : 'sun'} size={18} alt={t(time === 'night' ? 'nightTime' : 'day')} />
      {ids.map((id) => <PalSprite key={id} id={id} size={48} locked={!known(id)} label={known(id) ? undefined : t('neverSeen')} />)}
      <small>{ids.map((id) => (known(id) ? PAL_NAMES[id] : '???')).join(', ')}</small>
    </span>
  )
}

// raiders: os humanos que tomaram a área nesta noite, ou nada.
const Area = memo(function Area({ id, here, going, open, seen, raiders, onGo }) {
  const { t } = useIdleText()
  const { minLevel, levels: [lo, hi], day } = HUNTS[id]
  const night = raiders ? raiders.split(',') : HUNTS[id].night
  const counters = (ids) => countersOf([...new Set(ids.flatMap((s) => SPECIES[s].el))])
  const known = seen.split(',')
  return (
    <button className="ph-card ph-place" title={here ? t('hunting') : going ? t('cancelLeaving') : `${t('tipHunt')}: ${t(id)}`} aria-pressed={here || going} disabled={!open} onClick={() => onGo(id)}>
      <strong>{t(id)}</strong>
      <span>{here ? t('hunting') : going ? t('leaving') : open ? `${t('levelWord')} ${lo}${id === LAST_HUNT ? '+' : `–${hi}`}` : `${t('unlock')} ${minLevel}`}</span>
      <Pair ids={day} time="day" seen={known} />
      <Pair ids={night} time="night" seen={known} />
      {raiders && <span className="ph-raided"><Icon name="camps" size={18} />{t('areaRaided')}</span>}
      <span className="ph-counters">{t('bringDay')} <Elements ids={counters(day)} /> {t('bringNight')} <Elements ids={counters(night)} /></span>
    </button>
  )
})

export default function MapWindow({ engine, game, onClose }) {
  const { t } = useIdleText()
  const [biome, setBiome] = useState(HUNTS[game.hunt].biome)
  const [go] = useState(() => (id) => { engine.setHunt(id); onClose() })
  const best = HUNT_IDS.findLast((id) => HUNTS[id].minLevel <= game.level)
  const next = HUNT_IDS.find((id) => HUNTS[id].minLevel > game.level)
  const raidersOf = (id) => (game.raided.includes(id) ? raidersOn(id, game.gameNight) : null)
  const row = (id) => (
    <Area
      key={id}
      id={id}
      here={id === game.hunt && !game.base && !game.battle}
      going={game.leaving === id}
      open={game.level >= HUNTS[id].minLevel}
      raiders={raidersOf(id)?.join()}
      seen={[...HUNTS[id].day, ...HUNTS[id].night, ...(raidersOf(id) ?? [])].filter((s) => game.seen[s]).join()}
      onGo={go}
    />
  )
  if (game.dungeon.run) return <p className="ph-card">{t('inDungeon')}</p>
  return (
    <>
      <p className="ph-note">{t(!game.base && (game.fighting || game.baseLock > 0) ? 'mapHeld' : 'mapHint')}</p>
      {game.autoTravel && <p className="ph-card ph-auto-warn" role="note">{t('mapAuto')}</p>}
      <h3 className="ph-group">{t('bestArea')}</h3>
      {row(best)}
      {next && <p className="ph-card">{t('nextArea')}: <strong>{t(next)}</strong>, {t('levelWord')} {HUNTS[next].minLevel}</p>}
      {game.raided.length > 0 && (
        <section className="ph-card ph-raided-list">
          <strong>{t('raidedNow')}</strong>
          <p>{t('raidedText')}</p>
          <div>{game.raided.toReversed().map((id) => <button key={id} className="ph-btn" title={`${t('tipHunt')}: ${t(id)}`} onClick={() => go(id)}>{t(id)} ({HUNTS[id].minLevel})</button>)}</div>
        </section>
      )}
      <h3 className="ph-group">{t('worldMap')}</h3>
      <WorldMap biome={biome} here={game.base || game.battle ? null : HUNTS[game.hunt].biome} level={game.level} raided={[...new Set(game.raided.map((id) => HUNTS[id].biome))].join()} onPick={setBiome} />
      <label className="ph-select">{t('environment')}
        <select value={biome} title={t('environment')} onChange={(e) => setBiome(e.target.value)}>
          {BIOMES.map((id) => {
            const ids = HUNT_IDS.filter((h) => HUNTS[h].biome === id)
            return <option key={id} value={id}>{t(id)} · {t('level')} {HUNTS[ids[0]].levels[0]}{ids.includes(LAST_HUNT) ? '+' : `–${HUNTS[ids.at(-1)].levels[1]}`} ({ids.filter((h) => HUNTS[h].minLevel <= game.level).length}/{ids.length})</option>
          })}
        </select>
      </label>
      {HUNT_IDS.filter((id) => HUNTS[id].biome === biome).map(row)}
    </>
  )
}

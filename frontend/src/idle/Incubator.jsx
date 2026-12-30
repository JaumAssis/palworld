import { EGG_KEYS, HATCH_HOURS, NEST_COSTS, eggOf, hatchTime } from './eggRules'
import { eggName } from './gearText'
import { stopwatch } from './clock'
import { useIdleText } from './strings'
import EggIcon from './EggIcon'
import Icon from './Icon'

const rareClass = (egg) => `ph-rare-${eggOf(egg).rare ? 3 : 0}`

// Uma vaga aberta: vazia, com um ovo esquentando ou com ele pronto para chocar.
function Nest({ nest, full, onHatch }) {
  const { t } = useIdleText()
  if (!nest) return <div className="ph-card ph-nest"><span className="ph-nest-free" /><strong>{t('nestFree')}</strong><small>{t('nestFreeHint')}</small></div>
  const { egg, left } = nest
  const total = hatchTime(egg) / 1000
  return (
    <div className={`ph-card ph-nest ${rareClass(egg)}${left > 0 ? '' : ' ph-nest-ready'}`}>
      <EggIcon id={egg} size={64} />
      <strong>{eggName(egg, t)}</strong>
      {left > 0
        ? <div className="ph-bar ph-bar-xp" title={t('nestLeft')}><div style={{ width: `${100 - (left / total) * 100}%` }} /><span>{stopwatch(left)}</span></div>
        : <button className="ph-btn" disabled={full} title={t(full ? 'eggNoRoom' : 'tipHatch')} onClick={onHatch}>{t('hatch')}</button>}
    </div>
  )
}

function LockedNest({ cost, next, doge, onUnlock }) {
  const { t } = useIdleText()
  const why = !next ? 'nestInOrder' : doge < cost ? 'nestPoor' : 'tipUnlockNest'
  return (
    <div className="ph-card ph-nest ph-nest-locked">
      <span className="ph-nest-free" />
      <strong>{t('nestLocked')}</strong>
      <button className="ph-btn" disabled={why !== 'tipUnlockNest'} title={t(why)} onClick={onUnlock}>{t('unlockNest')}: <Icon name="doge" size={18} /> {cost}</button>
    </div>
  )
}

// A incubadora, aberta pela base e pelo Inventário.
export default function Incubator({ engine, game }) {
  const { t, num } = useIdleText()
  const { nests, eggs } = game
  const free = nests.indexOf(null)
  const owned = EGG_KEYS.filter((key) => eggs[key] > 0)
  return (
    <div className="ph-gear-page">
      <p className="ph-card">{t('incubatorNote').replace('{common}', HATCH_HOURS.common).replace('{rare}', HATCH_HOURS.rare)}</p>
      <div className="ph-nests">
        {NEST_COSTS.map((cost, n) => (n < nests.length
          ? <Nest key={n} nest={nests[n]} full={game.crowded} onHatch={() => engine.hatchEgg(n)} />
          : <LockedNest key={n} cost={cost} next={n === nests.length} doge={game.doge} onUnlock={engine.unlockNest} />))}
      </div>
      <h3 className="ph-group">{t('myEggs')}</h3>
      {owned.length === 0 ? <p className="ph-card">{t('noEggs')}</p> : <p>{t(free < 0 ? 'nestsBusy' : 'pickEgg')}</p>}
      <div className="ph-slots">
        {owned.map((egg) => (
          <button key={egg} className={`ph-slot ${rareClass(egg)}`} disabled={free < 0} title={`${eggName(egg, t)}: ${free < 0 ? t('nestsBusy') : `${t('tipIncubate')} (${hatchTime(egg) / 3600000} h)`}`} onClick={() => engine.incubate(free, egg)}>
            <EggIcon id={egg} />
            <strong>{num(eggs[egg])}</strong>
          </button>
        ))}
      </div>
      <p className="ph-note">{t('eggSources')}</p>
    </div>
  )
}

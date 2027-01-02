import { TALENT_MAX, attackBonus, hitEvery, palStats, talentBonus, talentsOf } from './balance'
import { powerOf } from './duelRules'
import { SKY_BONUS, skyBoost } from './sky'
import { lifeOf } from './gearRules'
import { lookOf } from './palSkins'
import { PAL_NAMES, plusText, useIdleText } from './strings'
import Bar from './Bar'
import Icon from './Icon'
import PalSprite from './PalSprite'
import StatRadar from './StatRadar'
import { STAT_IDS, STAT_MAX } from './statScale'
import info from './palInfo.json' // gerado por scripts/palidle_status.py

const share = (value) => `${Math.min(100, (value / STAT_MAX) * 100)}%`

// Os números da espécie, comparados com a média.
function Base({ species, stats }) {
  const { t } = useIdleText()
  return (
    <section className="ph-card">
      <h3>{t('statsBase')}</h3>
      <div className="ph-stats">
        <StatRadar stats={stats} average={info.average} label={`${t('statsBase')}: ${PAL_NAMES[species]}`} />
        <ul className="ph-stat-bars">
          {STAT_IDS.map((id, n) => (
            <li key={id} title={`${t(`stat_${id}`)}: ${stats[n]} (${t('statAverage')}: ${info.average[n]})`}>
              <span>{t(`stat_${id}`)}</span>
              <strong>{stats[n]}</strong>
              <i><b style={{ width: share(stats[n]) }} /><u style={{ left: share(info.average[n]) }} /></i>
            </li>
          ))}
        </ul>
      </div>
      <p className="ph-legend"><span className="ph-legend-pal">{PAL_NAMES[species]}</span><span className="ph-legend-average">{t('statAverage')}</span></p>
      <p className="ph-note">{t('statsNote')}</p>
    </section>
  )
}

// Os números de um Pal agora. sheet: a ficha da espécie, que os humanos não têm.
export function Stats({ pal, sheet, game }) {
  const { t, num } = useIdleText()
  const { power, defense, speed } = palStats(pal, game.caught[pal.species])
  const { bonus, sky } = game
  const boost = skyBoost(sky?.id, pal.species)
  const now = [['fight', num(powerOf(pal, game.caught[pal.species]))], ['hp', lifeOf(pal, bonus)], ['attack', Math.round(power * (1 + bonus.atk / 100) * boost)], ['defense', Math.round(defense * (1 + bonus.def / 100) * boost)], ['speed', speed], ['rate', `${num(Math.round(100 / hitEvery(pal)) / 100)}/s`], ['bonus', `+${attackBonus(game.caught[pal.species])}%`]]
  return (
    <>
      <section className="ph-card">
        <h3>{t('statsNow')}</h3>
        <dl className="ph-tiles">
          {now.map(([id, value]) => <div key={id} title={t(`now_${id}Hint`)}><dt>{t(`now_${id}`)}</dt><dd>{value}</dd></div>)}
        </dl>
        {bonus.hp + bonus.atk + bonus.def > 0 && <p className="ph-note">{t('statsGear')}</p>}
        {boost > 1 && <p className="ph-note">{t('statsSky').replace('{sky}', t(`sky_${sky.id}`)).replace('{n}', SKY_BONUS)}</p>}
      </section>
      <section className="ph-card">
        <h3>{t('talents')}</h3>
        {['hp', 'attack', 'defense'].map((id, n) => <Bar key={id} label={`${t(`talent_${id}`)} (+${num(Math.round(talentBonus(talentsOf(pal)[n]) * 10) / 10)}%)`} value={talentsOf(pal)[n]} max={TALENT_MAX} kind="xp" />)}
        {pal.plus && <p>{plusText(pal, t)}</p>}
        <p className="ph-note">{t('talentsNote')}</p>
      </section>
      {sheet && <Base species={pal.species} stats={sheet.stats} />}
    </>
  )
}

// O Pal, que abre as animações de perto ao clicar.
export function ZoomSprite({ pal, still, onZoom }) {
  const { t } = useIdleText()
  const label = `${t('tipZoom')}: ${PAL_NAMES[pal.species]}`
  return (
    <button className="ph-zoom-btn" title={label} aria-label={label} onClick={() => onZoom({ species: pal.species, kind: lookOf(pal) })}>
      <PalSprite id={pal.species} kind={lookOf(pal)} size={96} walking={!still} />
      <Icon name="plus" size={16} />
    </button>
  )
}

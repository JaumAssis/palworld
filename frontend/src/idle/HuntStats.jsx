import { TALLIES } from './huntRules'
import { decimal } from './numbers'
import { useMobile } from './useMobile'
import { useStoredFlag } from './useStoredFlag'
import { palName, useIdleText } from './strings'
import FoldButton from './FoldButton'

// Os números da caçada nesta área, ao lado do nome dela: o ritmo do Pal em campo e o que já aconteceu ali.
// No celular eles começam fechados, para o mapa aparecer.
export default function HuntStats({ hunting, fighter }) {
  const { t, num } = useIdleText()
  const mobile = useMobile()
  const [closed, close] = useStoredFlag('palidle.foldHunt.v1')
  const [opened, open] = useStoredFlag('palidle.openHunt.v1')
  const [folded, toggle] = mobile ? [!opened, open] : [closed, close]
  const short = (n, digits = 2) => decimal(n, t('locale'), digits)
  const every = (n) => (n > 0 ? t('oneEvery').replace('{n}', short(1 / n, 1)) : '')
  const { rate, kills, xp, safe } = hunting
  const rows = [
    ['killRate', rate === null ? t('measuring') : short(rate), `${t('killRateHint')} ${rate === null ? '' : every(rate)}`],
    ['killForecast', short(kills), `${t('killForecastHint').replace('{pal}', palName(fighter))} ${every(kills)}`],
    ['xpRate', xp < 10 ? short(xp, 1) : num(Math.round(xp)), t('xpRateHint')],
    ...TALLIES.map((key) => [`area_${key}`, num(hunting[key]), t(`area_${key}Hint`)]),
  ]
  return (
    <section className={`ph-hunt${folded ? ' ph-hunt-folded' : ''}`} aria-label={t('huntStats')}>
      <h2><span>{t('huntStats')}</span><FoldButton name={t('huntStats')} folded={folded} onToggle={toggle} /></h2>
      {!folded && <dl>{rows.map(([key, value, hint]) => <div key={key} className={`ph-hunt-${key}`} title={hint.trim()}><dt>{t(key)}</dt><dd>{value}</dd></div>)}</dl>}
      {!folded && !safe && <p title={t('areaDangerHint')}>{t('areaDanger')}</p>}
    </section>
  )
}

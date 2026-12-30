import { useIdleText } from './strings'
import { SORTS, isDown } from './usePalSort'
import Icon from './Icon'

// Os botões que ordenam uma lista de Pals. off: o texto do terceiro clique, que volta para a ordem de sempre.
export default function SortButtons({ sort, off = 'tipSortOff', onChoose }) {
  const { t } = useIdleText()
  return (
    <div className="ph-sorts" role="group" aria-label={t('sortBy')}>
      <span>{t('sortBy')}:</span>
      {SORTS.map((by) => {
        const on = sort?.by === by
        const next = !on ? 'tipSort' : sort.turned ? off : 'tipSortTurn'
        return (
          <button key={by} className={on && isDown(sort) ? 'ph-btn ph-sort-down' : 'ph-btn'} title={`${t(`sort_${by}`)}: ${t(next)}`} aria-pressed={on} onClick={() => onChoose(by)}>
            {t(`sort_${by}`)}{on && <Icon name="arrow" size={12} alt={t(isDown(sort) ? 'sortDown' : 'sortUp')} />}
          </button>
        )
      })}
    </div>
  )
}

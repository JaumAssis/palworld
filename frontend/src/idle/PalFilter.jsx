import { ELEMENTS } from './balance'
import { useIdleText } from './strings'
import { HUMANS_ONLY } from './usePalSort'
import SortButtons from './SortButtons'

// Busca por nome, elemento (ou só os humanos) e ordem de uma lista de Pals. find: { query, el }, o mesmo de filterPals.
export default function PalFilter({ find, sort, off, onFind, onChoose }) {
  const { t } = useIdleText()
  return (
    <>
      <input type="search" value={find.query} maxLength={30} placeholder={t('searchPal')} aria-label={t('searchPal')} onChange={(e) => onFind({ ...find, query: e.target.value })} />
      <select value={find.el} title={t('byElement')} aria-label={t('byElement')} onChange={(e) => onFind({ ...find, el: e.target.value })}>
        <option value="">{t('allElements')}</option>
        {ELEMENTS.map((id) => <option key={id} value={id}>{t(`el_${id}`)}</option>)}
        <option value={HUMANS_ONLY}>{t('group_human')}</option>
      </select>
      <SortButtons sort={sort} off={off} onChoose={onChoose} />
    </>
  )
}

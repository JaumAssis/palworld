import { useMemo, useState } from 'react'
import { byPower } from './duelRules'
import { palName, useIdleText } from './strings'
import { sortPals, typeOf, usePalSort } from './usePalSort'
import Icon from './Icon'
import Paged from './Paged'
import PalSprite from './PalSprite'
import SortButtons from './SortButtons'

const PAGE = 24
const plain = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()

export function Power({ value }) {
  const { t, num } = useIdleText()
  return <span className="ph-power" title={t('combatPower')}><Icon name="swords" size={14} alt={t('combatPower')} />{num(value)}</span>
}

// Escolha de um Pal para uma casa do PvP ou um posto da base, do mais forte ao mais fraco ou na ordem que a pessoa escolher.
// used: { id do Pal: onde ele já está }. draggable: dá para arrastar da lista (quem usa cuida disso, com usePalDrag).
export default function PalPicker({ game, title, note, taken, used, full, draggable, onPick, onClear, onClose }) {
  const { t } = useIdleText()
  // O poder e as medalhas quase não mudam enquanto a lista está aberta.
  const [{ pals, powers, caught }] = useState(() => {
    const list = byPower(game)
    return { pals: list.map(({ pal }) => pal), powers: new Map(list.map(({ pal, power }) => [pal.id, power])), caught: game.caught }
  })
  const [query, setQuery] = useState('')
  const [sort, choose] = usePalSort('palidle.pickSort.v1')
  const found = useMemo(() => {
    const words = plain(query)
    return sortPals(words ? pals.filter((pal) => plain(palName(pal)).includes(words)) : pals, sort, caught, t)
  }, [pals, caught, query, sort, t])
  return (
    <section className="ph-card ph-choose" aria-label={title}>
      <header>
        <h3>{title}</h3>
        {taken && <button className="ph-btn" title={t('tipTakeOut')} onClick={onClear}>{t('takeOut')}</button>}
        <button className="ph-btn" title={t('close')} onClick={onClose}>{t('close')}</button>
      </header>
      {(note || full) && <p className="ph-note">{note || t('arenaFull')}</p>}
      <div className="ph-market-tools">
        <input type="search" value={query} maxLength={30} placeholder={t('searchPal')} aria-label={t('searchPal')} onChange={(e) => setQuery(e.target.value)} />
        <SortButtons sort={sort} off="tipSortPower" onChoose={choose} />
      </div>
      {found.length === 0 && <p className="ph-note" role="status">{t('noneFound')}</p>}
      <Paged key={`${query} ${sort?.by} ${sort?.turned}`} list={found} each={PAGE}>
        {(part) => (
          <div className="ph-slots">
            {part.map((pal) => {
              const name = `${palName(pal)} ${t('level')} ${pal.level}`
              const at = used[pal.id]
              return (
                <button key={pal.id} className="ph-slot ph-slot-pal" data-pal={draggable && pal.id} data-from={draggable && 'box'} aria-pressed={pal.id === taken} disabled={full && !at} title={`${name}${at ? `. ${at}` : ''}`} onClick={() => onPick(pal.id)}>
                  <PalSprite id={pal.species} kind={pal.kind} size={56} />
                  <span>{name}</span>
                  <Power value={powers.get(pal.id)} />
                  {sort?.by === 'type' && <small>{typeOf(pal, t)}</small>}
                  {at && <small className="ph-slot-at">{at}</small>}
                </button>
              )
            })}
          </div>
        )}
      </Paged>
    </section>
  )
}

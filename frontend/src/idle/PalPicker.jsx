import { useMemo, useState } from 'react'
import { SPECIES, isHuman } from './balance'
import { byPower } from './duelRules'
import { lookOf } from './palSkins'
import { palName, useIdleText } from './strings'
import { NO_FILTER, filterPals, sortPals, usePalSort } from './usePalSort'
import CardStats from './CardStats'
import Elements from './Elements'
import Icon from './Icon'
import Paged from './Paged'
import PalFilter from './PalFilter'
import PalSprite from './PalSprite'

const PAGE = 24
const NO_PEOPLE = (pal) => !isHuman(pal.species)

export function Power({ value }) {
  const { t, num } = useIdleText()
  return <span className="ph-power" title={t('combatPower')}><Icon name="swords" size={14} alt={t('combatPower')} />{num(value)}</span>
}

// Escolha de um Pal para uma casa do PvP ou um posto da base, do mais forte ao mais fraco ou na ordem que a pessoa escolher.
// used: { id do Pal: onde ele já está }. draggable: dá para arrastar da lista (quem usa cuida disso, com usePalDrag).
// only: quem entra na lista; sem isso, todos menos os humanos.
export default function PalPicker({ game, title, note, taken, used, full, only = NO_PEOPLE, draggable, onPick, onClear, onClose }) {
  const { t } = useIdleText()
  // O poder e as medalhas quase não mudam enquanto a lista está aberta.
  const [{ pals, powers, caught }] = useState(() => {
    const list = byPower(game).filter(({ pal }) => only(pal))
    return { pals: list.map(({ pal }) => pal), powers: new Map(list.map(({ pal, power }) => [pal.id, power])), caught: game.caught }
  })
  const [find, setFind] = useState(NO_FILTER)
  const [sort, choose] = usePalSort('palidle.pickSort.v1')
  const found = useMemo(() => sortPals(filterPals(pals, find), sort, caught, t), [pals, caught, find, sort, t])
  return (
    <section className="ph-card ph-choose" aria-label={title}>
      <header>
        <h3>{title}</h3>
        {taken && <button className="ph-btn" title={t('tipTakeOut')} onClick={onClear}>{t('takeOut')}</button>}
        <button className="ph-btn" title={t('close')} onClick={onClose}>{t('close')}</button>
      </header>
      {(note || full) && <p className="ph-note">{note || t('arenaFull')}</p>}
      <div className="ph-market-tools">
        <PalFilter find={find} sort={sort} off="tipSortPower" onFind={setFind} onChoose={choose} />
      </div>
      {found.length === 0 && <p className="ph-note" role="status">{t('noneFound')}</p>}
      <Paged key={`${find.query} ${find.el} ${sort?.by} ${sort?.turned}`} list={found} each={PAGE}>
        {(part) => (
          <div className="ph-slots">
            {part.map((pal) => {
              const name = `${palName(pal)} ${t('level')} ${pal.level}`
              const at = used[pal.id]
              return (
                <button key={pal.id} className="ph-slot ph-slot-pal" data-pal={draggable && pal.id} data-from={draggable && 'box'} aria-pressed={pal.id === taken} disabled={full && !at} title={`${name}${at ? `. ${at}` : ''}`} onClick={() => onPick(pal.id)}>
                  <PalSprite id={pal.species} kind={lookOf(pal)} size={56} />
                  <span>{name}</span>
                  <Power value={powers.get(pal.id)} />
                  <span className="ph-slot-els"><Elements ids={SPECIES[pal.species].el} /></span>
                  <CardStats pal={pal} caught={caught} by={sort?.by} />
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

import { useState } from 'react'
import { byPower } from './duelRules'
import { palName, useIdleText } from './strings'
import Icon from './Icon'
import PalSprite from './PalSprite'

const PAGE = 24

export function Power({ value }) {
  const { t, num } = useIdleText()
  return <span className="ph-power" title={t('combatPower')}><Icon name="swords" size={14} alt={t('combatPower')} />{num(value)}</span>
}

// Escolha de um Pal para uma casa do PvP ou um posto da base, do mais forte ao mais fraco. used: { id do Pal: onde ele já está }.
export default function PalPicker({ game, title, taken, used, full, onPick, onClear, onClose }) {
  const { t } = useIdleText()
  const [list] = useState(() => byPower(game)) // o poder quase não muda enquanto a lista está aberta
  const [shown, setShown] = useState(PAGE)
  return (
    <section className="ph-card ph-choose" aria-label={title}>
      <header>
        <h3>{title}</h3>
        {taken && <button className="ph-btn" title={t('tipTakeOut')} onClick={onClear}>{t('takeOut')}</button>}
        <button className="ph-btn" title={t('close')} onClick={onClose}>{t('close')}</button>
      </header>
      {full && <p className="ph-note">{t('arenaFull')}</p>}
      <div className="ph-slots">
        {list.slice(0, shown).map(({ pal, power }) => {
          const name = `${palName(pal)} ${t('level')} ${pal.level}`
          return (
            <button key={pal.id} className="ph-slot ph-slot-pal" aria-pressed={pal.id === taken} disabled={full && !used[pal.id]} title={`${name}${used[pal.id] ? `. ${used[pal.id]}` : ''}`} onClick={() => onPick(pal.id)}>
              <PalSprite id={pal.species} kind={pal.kind} size={56} />
              <span>{name}</span>
              <Power value={power} />
              {used[pal.id] && <small>{used[pal.id]}</small>}
            </button>
          )
        })}
      </div>
      {list.length > shown && <button className="ph-btn" title={t('tipShowMore')} onClick={() => setShown(shown + PAGE)}>{t('showMore')}</button>}
    </section>
  )
}

import { CELLS, COLUMNS, ROWS, rowOf } from './arenaRules'
import { lookOf } from './palSkins'
import { palName, useIdleText } from './strings'
import Icon from './Icon'
import PalSprite from './PalSprite'

// A parte de baixo do desenho do tabuleiro, com as casas de quem joga por cima (as medidas são as de duelDraw.js).
const HEIGHT = 184
const placeOf = (n) => ({ left: `${((50 + 76 * (n % COLUMNS)) / 480) * 100}%`, top: `${((28 + 42 * Math.floor(n / COLUMNS)) / HEIGHT) * 100}%`, width: `${(76 / 480) * 100}%`, height: `${(42 / HEIGHT) * 100}%` })

// O meu lado do tabuleiro, no PvP e na Arena. art: a imagem dele. at: Map de casa -> Pal. spot: a casa escolhida; over: a que está
// embaixo do Pal arrastado.
export default function Board({ art, at, spot, over, disabled, onCell }) {
  const { t } = useIdleText()
  return (
    <div className="ph-formation">
      <ul>
        {ROWS.map((row) => <li key={row}><b>{t(`row_${row}`)}</b><small>{t(`row_${row}Text`)}</small></li>)}
      </ul>
      <div className="ph-board" style={{ backgroundImage: `url(${art})` }}>
        {CELLS.map((cell, n) => {
          const pal = at.get(cell)
          const label = `${t(`row_${rowOf(cell)}`)}, ${(n % COLUMNS) + 1}: ${pal ? `${palName(pal)} ${t('level')} ${pal.level}` : t('freeCell')}`
          return (
            <button key={cell} style={placeOf(n)} data-drop={cell} data-over={over === cell || undefined} data-pal={pal?.id} data-from={pal && 'board'} disabled={disabled} aria-pressed={spot === cell} title={label} aria-label={label} onClick={() => onCell(cell)}>
              {pal ? <PalSprite id={pal.species} kind={lookOf(pal)} size={64} /> : <Icon name="plus" size={16} />}
            </button>
          )
        })}
      </div>
    </div>
  )
}

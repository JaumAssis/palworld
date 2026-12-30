import { HUNTS, SPECIES } from '../balance'
import { GEAR, MATERIALS } from '../gear/gear'
import { PAL_NAMES, moveName } from '../strings'
import Elements from '../Elements'
import ItemIcon from '../ItemIcon'
import PalSprite from '../PalSprite'
import Go from './Go'
import { useWikiText } from './useWikiText'

// Peças pequenas que as páginas da wiki repetem.
export function Table({ head, rows }) {
  return (
    <div className="ph-wiki-table">
      <table>
        <thead><tr>{head.map((cell, n) => <th key={n} scope="col">{cell}</th>)}</tr></thead>
        <tbody>{rows.map(({ key, cells }) => <tr key={key}>{cells.map((cell, n) => (n === 0 ? <th key={n} scope="row">{cell}</th> : <td key={n}>{cell}</td>))}</tr>)}</tbody>
      </table>
    </div>
  )
}

export function Facts({ items }) {
  return <dl className="ph-tiles">{items.filter(Boolean).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
}

export function Filter({ label, options, value, onChange }) {
  return (
    <label className="ph-select">
      {label}
      <select value={value} title={label} onChange={(e) => onChange(e.target.value)}>
        {options.map(([id, text]) => <option key={id} value={id}>{text}</option>)}
      </select>
    </label>
  )
}

export const PalLink = ({ id, note }) => <Go to={`pal:${id}`} title={PAL_NAMES[id]}>{PAL_NAMES[id]}{note && ` (${note})`}</Go>

export function PalCard({ id, note }) {
  return (
    <Go card to={`pal:${id}`} title={PAL_NAMES[id]}>
      <PalSprite id={id} size={56} label="" />
      <strong>{PAL_NAMES[id]}</strong>
      <span className="ph-els"><Elements ids={SPECIES[id].el} /></span>
      {note && <small>{note}</small>}
    </Go>
  )
}

export function ItemCard({ kind, id, note }) {
  const { t } = useWikiText()
  const { icon } = (kind === 'gear' ? GEAR : MATERIALS)[id]
  return (
    <Go card to={`${kind}:${id}`} title={t(`item_${id}`)}>
      <ItemIcon id={id} icon={icon} />
      <strong>{t(`item_${id}`)}</strong>
      {note && <small>{note}</small>}
    </Go>
  )
}

// Quanto de cada material: { ore: 10 }.
export function Needs({ needs }) {
  const { t, num } = useWikiText()
  return (
    <span className="ph-wiki-needs">
      {Object.entries(needs).map(([id, n]) => (
        <Go key={id} to={`mat:${id}`} title={t(`item_${id}`)}><ItemIcon id={id} icon={MATERIALS[id].icon} size={24} />{num(n)}× {t(`item_${id}`)}</Go>
      ))}
    </span>
  )
}

export function AreaLink({ id }) {
  const { t } = useWikiText()
  return <Go to={`area:${id}`} title={t(id)}>{t(id)} ({t('level')} {HUNTS[id].minLevel})</Go>
}

export function MoveLink({ id }) {
  const { lang } = useWikiText()
  return <Go to={`move:${id}`} title={moveName(id, lang)}>{moveName(id, lang)}</Go>
}

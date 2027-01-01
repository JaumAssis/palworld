import { useState } from 'react'
import { ALL_IDS, LEVEL_MAX, PLUS_MAX, SPECIES, TALENT_MAX, palStats } from './balance'
import { useAdminText } from './adminText'
import { PAL_NAMES, useIdleText } from './strings'
import PalSprite from './PalSprite'

const BY_NAME = [...ALL_IDS].sort((a, b) => PAL_NAMES[a].localeCompare(PAL_NAMES[b]))
const STATS = ['hp', 'attack', 'defense']
const EMPTY = { species: BY_NAME[0], level: '50', lucky: false, iv: ['100', '100', '100'], plus: ['0', '0', '0'] }
const inside = (text, min, max) => text !== '' && Number.isInteger(Number(text)) && Number(text) >= min && Number(text) <= max

// Um Pal feito à mão para dar a um jogador: espécie, nível, talentos e quanto a mais ele tem em cada status. Vai como presente.
export default function AdminPalMaker({ busy, onAct }) {
  const { t } = useAdminText()
  const { num } = useIdleText()
  const [draft, setDraft] = useState(EMPTY)
  const [note, setNote] = useState('')
  const { species, level, iv, plus } = draft
  const change = (next) => setDraft({ ...draft, ...next })
  const put = (key, n, value) => change({ [key]: draft[key].map((old, at) => (at === n ? value : old)) })
  const canLucky = SPECIES[species].floor?.[2] > 0
  const lucky = canLucky && draft.lucky
  const valid = inside(level, 1, LEVEL_MAX) && iv.every((n) => inside(n, 0, TALENT_MAX)) && plus.every((n) => inside(n, 0, PLUS_MAX))
  const made = valid && { species, level: Number(level), iv: iv.map(Number), plus: plus.map(Number), ...(lucky && { kind: 'lucky' }) }
  const numbers = (pal) => { const { maxHp, power, defense } = palStats(pal, 0); return [maxHp, Math.round(power), defense] }
  const common = made && numbers({ species, level: made.level, iv: [50, 50, 50] })

  async function submit(e) {
    e.preventDefault()
    if (!made) return
    const item = { kind: 'pal', made: true, species, level: made.level, lucky, iv: made.iv, plus: made.plus }
    if (await onAct('gifts', { items: [item], note })) setNote('')
  }

  return (
    <form className="pa-box" onSubmit={submit}>
      <h3>{t('makePal')}</h3>
      <p>{t('makePalNote')}</p>
      <div className="pa-row">
        <label>{t('kind_pal')}<select value={species} onChange={(e) => change({ species: e.target.value })}>{BY_NAME.map((id) => <option key={id} value={id}>{PAL_NAMES[id]}</option>)}</select></label>
        <label>{t('level')}<input type="number" required min={1} max={LEVEL_MAX} value={level} onChange={(e) => change({ level: e.target.value })} /></label>
        {canLucky && <label className="pa-check"><input type="checkbox" checked={lucky} onChange={(e) => change({ lucky: e.target.checked })} />{t('lucky')}</label>}
      </div>
      <div className="pa-make">
        <span className="pa-make-art"><PalSprite id={species} kind={lucky ? 'lucky' : undefined} size={96} /></span>
        <table>
          <thead><tr><th>{t('makeStat')}</th><th>{t('makeTalent')} (0-{TALENT_MAX})</th><th>{t('makePlus')} (0-{PLUS_MAX})</th><th>{t('makeResult')}</th><th>{t('makeCommon')}</th></tr></thead>
          <tbody>
            {STATS.map((id, n) => (
              <tr key={id}>
                <th>{t(`stat_${id}`)}</th>
                <td><input type="number" required aria-label={`${t('makeTalent')}: ${t(`stat_${id}`)}`} min={0} max={TALENT_MAX} value={iv[n]} onChange={(e) => put('iv', n, e.target.value)} /></td>
                <td><input type="number" required aria-label={`${t('makePlus')}: ${t(`stat_${id}`)}`} min={0} max={PLUS_MAX} value={plus[n]} onChange={(e) => put('plus', n, e.target.value)} /></td>
                <td><strong>{made ? num(numbers(made)[n]) : '-'}</strong></td>
                <td>{made ? num(common[n]) : '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <label>{t('note')}<input value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} /></label>
      <button className="pi-btn pi-btn-main" title={t('tipMakePal')} disabled={busy || !made}>{t('makeSend')}</button>
    </form>
  )
}

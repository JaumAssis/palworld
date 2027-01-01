import { useEffect, useState } from 'react'
import { useAdminText } from './adminText'
import { BONUS_KINDS, BONUS_MAX, BONUS_PLACES, placesFor } from './serverBonus'

const NAME_MAX = 40 // estes iguais aos de backend/idle/bonuses.js
const MINUTES_MAX = 30 * 24 * 60
const UNITS = { minutes: 1, hours: 60, days: 24 * 60 }
const EMPTY = { pt: '', en: '', bonus: {}, places: [], when: 'now', at: '', time: '2', unit: 'hours' }

// Bônus para todos os jogadores de uma vez, sem publicar nada: ligar agora, marcar para depois e encerrar. api é a de Admin.jsx.
export default function AdminBonus({ api, onOut }) {
  const { t, errorText, date } = useAdminText()
  const [list, setList] = useState(null) // { now, open, past }
  const [draft, setDraft] = useState(EMPTY)
  const [asking, ask] = useState(null) // o que está para ser encerrado
  const [error, setError] = useState(null)
  const [done, setDone] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let alive = true
    api('/bonuses').then(
      (data) => { if (alive) setList(data) },
      (err) => {
        if (!alive) return
        if (err.status === 401) onOut()
        else setError(err)
      },
    )
    return () => { alive = false }
  }, [api, onOut])

  async function run(path, body, message) {
    setBusy(true)
    setError(null)
    setDone('')
    ask(null)
    try {
      setList(await api(path, 'POST', body))
      setDone(message)
      return true
    } catch (err) {
      if (err.status === 401) onOut()
      else setError(err)
      return false
    } finally {
      setBusy(false)
    }
  }

  const { pt, en, bonus, places, when, at, time, unit } = draft
  const change = (next) => setDraft({ ...draft, ...next })
  const given = Object.fromEntries(BONUS_KINDS.map((kind) => [kind, Number(bonus[kind] || 0)]).filter(([, n]) => n > 0))
  const minutes = Number(time) * UNITS[unit]
  // Lucky e ovo só existem na caçada: marcados para outro lugar, não fariam nada.
  const nowhere = places.length > 0 && Object.keys(given).some((kind) => !placesFor(kind).some((place) => places.includes(place)))
  const ready = Object.keys(given).length > 0 && !nowhere && (when === 'now' || at !== '')

  async function submit(e) {
    e.preventDefault()
    const startsAt = when === 'now' ? null : new Date(at).getTime()
    if (await run('/bonuses', { pt, en, bonus: given, places, minutes, startsAt }, t(when === 'now' ? 'bonusOn' : 'bonusSet'))) setDraft(EMPTY)
  }

  const stamp = (ms) => date(new Date(ms).toISOString().slice(0, 19).replace('T', ' '))
  const line = (one) => (
    <span>
      <strong>{one[t('titleLang')] || one.pt || t('bonusNoName')}</strong>{' '}
      {BONUS_KINDS.filter((kind) => one.bonus[kind]).map((kind) => `${t(`bonus_${kind}`)} +${one.bonus[kind]}%`).join(' · ')}
      <br />{t('bonusWhere')}: {one.places.length > 0 ? one.places.map((place) => t(`place_${place}`)).join(', ') : t('place_all')}
      <br /><small>{stamp(one.startsAt)} {t('bonusTo')} {stamp(one.endsAt)} · {t('bonusBy')} {one.admin}</small>
    </span>
  )

  return (
    <section className="pa-list">
      <h2>{t('bonuses')}</h2>
      <p>{t('bonusNote')}</p>
      <form className="pa-box" onSubmit={submit}>
        <div className="pa-row">
          {BONUS_KINDS.map((kind) => <label key={kind}>{t(`bonus_${kind}`)} (+%)<input type="number" min={0} max={BONUS_MAX} step={1} placeholder="0" value={bonus[kind] ?? ''} onChange={(e) => change({ bonus: { ...bonus, [kind]: e.target.value } })} /></label>)}
        </div>
        <div className="pa-places" role="group" aria-label={t('bonusWhere')}>
          <strong>{t('bonusWhere')}</strong>
          <button type="button" className="pi-btn pi-btn-small" aria-pressed={places.length === 0} title={t('tipPlaceAll')} onClick={() => change({ places: [] })}>{t('place_all')}</button>
          {BONUS_PLACES.map((place) => <button key={place} type="button" className="pi-btn pi-btn-small" aria-pressed={places.includes(place)} title={`${t('tipPlace')}: ${t(`place_${place}`)}`} onClick={() => change({ places: places.includes(place) ? places.filter((one) => one !== place) : [...places, place] })}>{t(`place_${place}`)}</button>)}
        </div>
        {nowhere && <p className="pi-error" role="status">{t('bonusHuntOnly')}</p>}
        <div className="pa-row">
          <label>{t('bonusName')}<input value={pt} maxLength={NAME_MAX} onChange={(e) => change({ pt: e.target.value })} /></label>
          <label>{t('bonusNameEn')}<input value={en} maxLength={NAME_MAX} onChange={(e) => change({ en: e.target.value })} /></label>
        </div>
        <div className="pa-row">
          <label>{t('bonusWhen')}<select value={when} onChange={(e) => change({ when: e.target.value })}><option value="now">{t('bonusNow')}</option><option value="later">{t('bonusLater')}</option></select></label>
          {when === 'later' && <label>{t('bonusAt')}<input type="datetime-local" required value={at} onChange={(e) => change({ at: e.target.value })} /></label>}
          <label>{t('bonusTime')}<input type="number" required min={1} max={MINUTES_MAX / UNITS[unit]} step={1} value={time} onChange={(e) => change({ time: e.target.value })} /></label>
          <label>{t('bonusUnit')}<select value={unit} onChange={(e) => change({ unit: e.target.value })}>{Object.keys(UNITS).map((one) => <option key={one} value={one}>{t(`unit_${one}`)}</option>)}</select></label>
          <button className="pi-btn pi-btn-main" title={t('tipBonus')} disabled={busy || !ready}>{t(when === 'now' ? 'bonusStart' : 'bonusPlan')}</button>
        </div>
      </form>
      {error && <p className="pi-error" role="alert">{errorText(error)}</p>}
      {done && <p className="pa-done" role="status">{done}</p>}
      {list?.open.length === 0 && <p>{t('noBonus')}</p>}
      <ul className="pa-items">
        {list?.open.map((one) => {
          const on = one.startsAt <= list.now
          const end = t(on ? 'bonusEnd' : 'bonusCancel')
          return (
            <li key={one.id}>
              {line(one)}
              <span className="pa-row">
                <em className={on ? 'pa-tag pa-on' : 'pa-tag pa-soon'}>{t(on ? 'bonusIsOn' : 'bonusIsSet')}</em>
                {asking === one.id
                  ? <button className="pi-btn pi-btn-small pa-danger" title={t('tipBonusEnd')} disabled={busy} onClick={() => run(`/bonuses/${one.id}/end`, {}, t('bonusEnded'))}>{t('bonusSure')}</button>
                  : <button className="pi-btn pi-btn-small" title={end} disabled={busy} onClick={() => ask(one.id)}>{end}</button>}
              </span>
            </li>
          )
        })}
      </ul>
      {list?.past.length > 0 && <details><summary>{t('bonusPast')}</summary><ul className="pa-items">{list.past.map((one) => <li key={one.id}>{line(one)}<button className="pi-btn pi-btn-small" title={t('tipBonusAgain')} onClick={() => setDraft({ ...EMPTY, pt: one.pt, en: one.en === one.pt ? '' : one.en, bonus: one.bonus, places: one.places })}>{t('bonusAgain')}</button></li>)}</ul></details>}
    </section>
  )
}

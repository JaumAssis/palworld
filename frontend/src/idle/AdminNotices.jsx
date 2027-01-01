import { useEffect, useState } from 'react'
import { useAdminText } from './adminText'

const TEXT_MAX = 160 // estes iguais aos de backend/idle/notices.js
const MINUTES_MAX = 30 * 24 * 60
const UNITS = { minutes: 1, hours: 60, days: 24 * 60 }
const EMPTY = { id: null, pt: '', en: '', stay: 'always', time: '2', unit: 'hours' }

// Avisos que passam no letreiro do jogo, para todos: por um tempo ou sempre ativos. api é a de Admin.jsx.
export default function AdminNotices({ api, onOut }) {
  const { t, errorText, date } = useAdminText()
  const [list, setList] = useState(null)
  const [draft, setDraft] = useState(EMPTY)
  const [asking, ask] = useState(null) // o que está para ser apagado
  const [error, setError] = useState(null)
  const [done, setDone] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let alive = true
    api('/notices').then(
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
      setDone(t(message))
      return true
    } catch (err) {
      if (err.status === 401) onOut()
      else setError(err)
      return false
    } finally {
      setBusy(false)
    }
  }

  const { id, pt, en, stay, time, unit } = draft
  const change = (next) => setDraft({ ...draft, ...next })
  const stamp = (ms) => date(new Date(ms).toISOString().slice(0, 19).replace('T', ' '))

  async function submit(e) {
    e.preventDefault()
    const sent = id ? run(`/notices/${id}`, { pt, en }, 'noticeSaved') : run('/notices', { pt, en, minutes: stay === 'always' ? null : Number(time) * UNITS[unit] }, 'noticeAdded')
    if (await sent) setDraft(EMPTY)
  }

  return (
    <section className="pa-list">
      <h2>{t('notices')}</h2>
      <p>{t('noticesNote')}</p>
      <form className="pa-box" onSubmit={submit}>
        <label>{t('noticePt')}<input value={pt} required minLength={2} maxLength={TEXT_MAX} onChange={(e) => change({ pt: e.target.value })} /></label>
        <label>{t('noticeEn')}<input value={en} maxLength={TEXT_MAX} onChange={(e) => change({ en: e.target.value })} /></label>
        <div className="pa-row">
          {!id && <label>{t('noticeStay')}<select value={stay} onChange={(e) => change({ stay: e.target.value })}><option value="always">{t('noticeAlways')}</option><option value="time">{t('noticeTimed')}</option></select></label>}
          {!id && stay === 'time' && (
            <>
              <label>{t('bonusTime')}<input type="number" required min={1} max={MINUTES_MAX / UNITS[unit]} step={1} value={time} onChange={(e) => change({ time: e.target.value })} /></label>
              <label>{t('bonusUnit')}<select value={unit} onChange={(e) => change({ unit: e.target.value })}>{Object.keys(UNITS).map((one) => <option key={one} value={one}>{t(`unit_${one}`)}</option>)}</select></label>
            </>
          )}
          <button className="pi-btn pi-btn-main" title={t(id ? 'titleSave' : 'tipNotice')} disabled={busy || pt.trim().length < 2}>{t(id ? 'titleSave' : 'noticeAdd')}</button>
          {id && <button type="button" className="pi-btn" title={t('titleCancel')} onClick={() => setDraft(EMPTY)}>{t('titleCancel')}</button>}
        </div>
      </form>
      {error && <p className="pi-error" role="alert">{errorText(error)}</p>}
      {done && <p className="pa-done" role="status">{done}</p>}
      {list?.notices.length === 0 && <p>{t('noNotices')}</p>}
      <ul className="pa-items">
        {list?.notices.map((one) => (
          <li key={one.id}>
            <span>
              <em className={one.on ? 'pa-tag pa-on' : 'pa-tag pa-off'}>{t(one.on ? 'noticeIsOn' : 'noticeIsOff')}</em> <strong>{one.pt}</strong>
              {one.en !== one.pt && <><br />{one.en}</>}
              <br /><small>{one.on && `${one.endsAt === null ? t('noticeForever') : `${t('bonusTo')} ${stamp(one.endsAt)}`} · `}{t('bonusBy')} {one.admin}</small>
            </span>
            <span className="pa-row">
              <button className="pi-btn pi-btn-small" title={`${t('titleEdit')}: ${one.pt}`} disabled={busy} onClick={() => setDraft({ ...EMPTY, id: one.id, pt: one.pt, en: one.en === one.pt ? '' : one.en })}>{t('titleEdit')}</button>
              {one.on
                ? <button className="pi-btn pi-btn-small" title={t('tipNoticeOff')} disabled={busy} onClick={() => run(`/notices/${one.id}/off`, {}, 'noticeOffDone')}>{t('noticeOff')}</button>
                : <button className="pi-btn pi-btn-small" title={t('tipNoticeOn')} disabled={busy} onClick={() => run(`/notices/${one.id}/on`, { minutes: null }, 'noticeAdded')}>{t('noticeOn')}</button>}
              {asking === one.id
                ? <button className="pi-btn pi-btn-small pa-danger" title={t('titleSure')} disabled={busy} onClick={async () => { if (await run(`/notices/${one.id}/delete`, {}, 'noticeGone') && id === one.id) setDraft(EMPTY) }}>{t('titleSure')}</button>
                : <button className="pi-btn pi-btn-small" title={`${t('titleDelete')}: ${one.pt}`} disabled={busy} onClick={() => ask(one.id)}>{t('titleDelete')}</button>}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

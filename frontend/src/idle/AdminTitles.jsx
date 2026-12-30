import { useEffect, useState } from 'react'
import { useAdminText } from './adminText'
import { TITLE_COLORS } from './titleRules'
import { BADGE_SHAPES, BADGE_START, BADGE_SYMBOLS } from './badgeArt'
import ChatIcon from './ChatIcon'
import NameTag from './NameTag'

const NAME_MAX = 24 // igual ao de backend/idle/titles.js
const EMPTY = { pt: '', en: '', color: 'gold', icon: '' } // icon vazio, um título; "forma-símbolo", um ícone

export function TitleTag({ title }) {
  const { t } = useAdminText()
  const name = title[t('titleLang')] || title.pt
  if (title.icon) return <span className="pa-badge"><ChatIcon icon={title.icon} color={title.color} size={30} />{name}</span>
  return <NameTag color={TITLE_COLORS[title.color]}>{name}</NameTag>
}

// Os títulos especiais e os ícones do chat: criar, mudar e apagar. Para dar a alguém, é na ficha do jogador. api é a de Admin.jsx.
export default function AdminTitles({ api, titles, onTitles, onOut }) {
  const { t, errorText } = useAdminText()
  const [draft, setDraft] = useState(EMPTY) // com id, é uma mudança
  const [asking, ask] = useState(null) // o que está para ser apagado
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let alive = true
    api('/titles').then(
      (data) => { if (alive) onTitles(data.titles) },
      (err) => {
        if (!alive) return
        if (err.status === 401) onOut()
        else setError(err)
      },
    )
    return () => { alive = false }
  }, [api, onTitles, onOut])

  async function run(path, body) {
    setBusy(true)
    setError(null)
    try {
      onTitles((await api(path, 'POST', body)).titles)
      setDraft(EMPTY)
      ask(null)
    } catch (err) {
      if (err.status === 401) onOut()
      else setError(err)
    } finally {
      setBusy(false)
    }
  }

  const { id, pt, en, color, icon } = draft
  const [shape, symbol] = icon.split('-')
  return (
    <section className="pa-list pa-wide">
      <h2>{t('titles')} ({titles.length})</h2>
      <p>{t('titlesNote')}</p>
      <form className="pa-box" onSubmit={(e) => { e.preventDefault(); run(id ? `/titles/${id}` : '/titles', { pt, en, color, icon }) }}>
        {!id && (
          <div className="pa-row pa-modes" role="group" aria-label={t('titleKind')}>
            {['', BADGE_START].map((start) => <button key={start} type="button" className="pi-btn" aria-pressed={Boolean(start) === Boolean(icon)} title={t(start ? 'tipKindIcon' : 'tipKindTitle')} onClick={() => setDraft({ ...draft, icon: start })}>{t(start ? 'kindIcon' : 'kindTitle')}</button>)}
          </div>
        )}
        <div className="pa-row">
          <label>{t('titlePt')}<input value={pt} minLength={2} maxLength={NAME_MAX} required onChange={(e) => setDraft({ ...draft, pt: e.target.value })} /></label>
          <label>{t('titleEn')}<input value={en} maxLength={NAME_MAX} onChange={(e) => setDraft({ ...draft, en: e.target.value })} /></label>
        </div>
        {icon && [['iconShape', BADGE_SHAPES, shape, (one) => `${one}-${symbol}`], ['iconSymbol', BADGE_SYMBOLS, symbol, (one) => `${shape}-${one}`]].map(([label, list, chosen, join]) => (
          <div key={label} className="pa-colors" role="group" aria-label={t(label)}>
            {list.map((one) => <button key={one} type="button" className="pa-pick" aria-pressed={one === chosen} title={t(`icon_${one}`)} aria-label={t(`icon_${one}`)} onClick={() => setDraft({ ...draft, icon: join(one) })}><ChatIcon icon={join(one)} color={color} size={30} /></button>)}
          </div>
        ))}
        <div className="pa-colors" role="group" aria-label={t('titleColor')}>
          {Object.entries(TITLE_COLORS).map(([key, value]) => <button key={key} type="button" aria-pressed={key === color} title={t(`color_${key}`)} aria-label={t(`color_${key}`)} style={{ background: value }} onClick={() => setDraft({ ...draft, color: key })} />)}
          {pt.trim() && <TitleTag title={draft} />}
        </div>
        <div className="pa-row">
          <button className="pi-btn pi-btn-main" title={t(id ? 'tipTitleSave' : 'tipTitleCreate')} disabled={busy || pt.trim().length < 2}>{t(id ? 'titleSave' : icon ? 'iconCreate' : 'titleCreate')}</button>
          {id && <button type="button" className="pi-btn" title={t('titleCancel')} onClick={() => setDraft(EMPTY)}>{t('titleCancel')}</button>}
        </div>
      </form>
      {error && <p className="pi-error" role="alert">{errorText(error)}</p>}
      {titles.length === 0 && !error && <p>{t('noTitles')}</p>}
      <ul className="pa-items">
        {titles.map((title) => (
          <li key={title.id}>
            <span><TitleTag title={title} /> <small>{title.people} {t(title.people === 1 ? 'titleHolder' : 'titleHolders')}</small></span>
            <span className="pa-row">
              <button className="pi-btn pi-btn-small" title={`${t('titleEdit')}: ${title.pt}`} disabled={busy} onClick={() => setDraft({ id: title.id, pt: title.pt, en: title.en, color: title.color, icon: title.icon })}>{t('titleEdit')}</button>
              {asking === title.id
                ? <button className="pi-btn pi-btn-small pa-danger" title={t('tipTitleSure')} disabled={busy} onClick={() => run(`/titles/${title.id}/delete`, {})}>{t('titleSure')}</button>
                : <button className="pi-btn pi-btn-small" title={`${t('titleDelete')}: ${title.pt}`} disabled={busy} onClick={() => ask(title.id)}>{t('titleDelete')}</button>}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

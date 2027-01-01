import { useEffect, useState } from 'react'
import { apiJson } from '../api'
import { useAdminText } from './adminText'
import AdminBonus from './AdminBonus'
import AdminNotices from './AdminNotices'
import AdminPlayer from './AdminPlayer'
import AdminSuspects from './AdminSuspects'
import AdminTickets from './AdminTickets'
import AdminTitles from './AdminTitles'
import LangButton from './LangButton'
import './admin.css'

// Painel do admin do Palidle. Quem protege é o servidor (backend/idle/admin.js): sem entrar, nenhum dado chega aqui.
const api = (path, method = 'GET', body) => apiJson(`/api/idle/admin${path}`, { method, ...(body && { body: JSON.stringify(body) }) })

function Login({ onEnter }) {
  const { t, errorText } = useAdminText()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const { admin } = await api('/login', 'POST', { username, password })
      onEnter(admin)
    } catch (err) {
      setError(err)
      setPassword('')
      setBusy(false)
    }
  }

  return (
    <form className="pi-login pa-login" onSubmit={submit}>
      <h2 className="pi-login-title">{t('title')}</h2>
      <p>{t('onlyAdmin')}</p>
      <label>{t('name')}<input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" maxLength={24} required /></label>
      <label>{t('password')}<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" maxLength={200} required /></label>
      {error && <p className="pi-error" role="alert">{errorText(error)}</p>}
      <button className="pi-btn pi-btn-main" title={t('tipEnter')} disabled={busy}>{t('enter')}</button>
    </form>
  )
}

const TABS = ['players', 'events', 'notices', 'support', 'suspects', 'titles']

// As telas do painel, uma por aba. Todas ficam montadas: trocar de aba não perde o que estava escrito, e as abas já mostram o que espera.
function Panel({ onOut }) {
  const { t, errorText } = useAdminText()
  const [tab, setTab] = useState('players')
  const [page, setPage] = useState('summary') // a aba da ficha do jogador
  const [tickets, setTickets] = useState(0)
  const [suspects, setSuspects] = useState(0)
  const [draft, setDraft] = useState('')
  const [query, setQuery] = useState({ search: '', page: 0, turn: 0 }) // turn: muda para carregar a lista de novo
  const [list, setList] = useState(null)
  const [player, setPlayer] = useState(null)
  const [titles, setTitles] = useState([])
  const [error, setError] = useState(null)
  const [done, setDone] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let alive = true
    const { search, page } = query
    api(`/players?q=${encodeURIComponent(search)}&page=${page}`).then(
      (data) => { if (alive) setList(data) },
      (err) => {
        if (!alive) return
        if (err.status === 401) onOut()
        else setError(err)
      },
    )
    return () => { alive = false }
  }, [query, onOut])

  // Um pedido por vez. Devolve true se deu certo.
  async function run(request, message = '') {
    setBusy(true)
    setError(null)
    setDone('')
    try {
      const data = await request()
      setPlayer(data.player)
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

  const open = (id) => run(() => api(`/players/${id}`))
  // Vindo de outra aba, a ficha abre no Resumo.
  function visit(id) {
    setTab('players')
    setPage('summary')
    open(id)
  }
  async function act(action, body) {
    const ok = await run(() => api(`/players/${player.id}/${action}`, 'POST', body), t(`done_${action}`))
    if (ok) setQuery((now) => ({ ...now, turn: now.turn + 1 }))
    return ok
  }
  function go(next) {
    setError(null)
    setQuery({ ...query, ...next, turn: query.turn + 1 })
  }

  const pages = list ? Math.ceil(list.total / list.pageSize) : 0
  return (
    <div className="pa-panel">
      <nav className="pa-tabs" aria-label={t('panelTabs')}>
        {TABS.map((id) => {
          const count = { support: tickets, suspects }[id]
          return <button key={id} className="pi-btn" aria-pressed={id === tab} title={t(`tip_${id}`)} onClick={() => setTab(id)}>{t(`tab_${id}`)}{count > 0 && <b className="pa-count">{count}</b>}</button>
        })}
      </nav>
      <div className="pa-tab" hidden={tab !== 'events'}><AdminBonus api={api} onOut={onOut} /></div>
      <div className="pa-tab" hidden={tab !== 'notices'}><AdminNotices api={api} onOut={onOut} /></div>
      <div className="pa-tab" hidden={tab !== 'support'}><AdminTickets api={api} onOpen={visit} onOut={onOut} onCount={setTickets} /></div>
      <div className="pa-tab" hidden={tab !== 'suspects'}><AdminSuspects api={api} onOpen={visit} onOut={onOut} onCount={setSuspects} /></div>
      <div className="pa-tab" hidden={tab !== 'titles'}><AdminTitles api={api} titles={titles} onTitles={setTitles} onOut={onOut} /></div>
      <div className="pa-people" hidden={tab !== 'players'}>
        <section className="pa-list">
          <h2>{t('players')} {list && `(${list.total})`}</h2>
          <form className="pa-row" onSubmit={(e) => { e.preventDefault(); go({ search: draft, page: 0 }) }}>
            <label>{t('search')}<input type="search" value={draft} maxLength={24} onChange={(e) => setDraft(e.target.value)} /></label>
            <button className="pi-btn" title={t('tipFind')}>{t('find')}</button>
          </form>
          {!list && !error && <p>{t('loading')}</p>}
          {!list && error && <button className="pi-btn" title={t('tipRetry')} onClick={() => go({})}>{t('retry')}</button>}
          {list?.players.length === 0 && <p>{t('none')}</p>}
          <ul>
            {list?.players.map((one) => (
              <li key={one.id}>
                <button className="pa-player" title={`${t('open')} ${one.username}`} aria-pressed={one.id === player?.id} disabled={busy} onClick={() => open(one.id)}>
                  <strong>{one.username}</strong>
                  <span>{one.nick || '-'} · {t('level')} {one.level ?? '-'}</span>
                  {one.banned === 1 && <em className="pa-tag">{t('bannedState')}</em>}
                </button>
              </li>
            ))}
          </ul>
          {pages > 1 && (
            <div className="pa-pages">
              <button className="pi-btn" title={t('tipPrev')} disabled={query.page === 0} onClick={() => go({ page: query.page - 1 })}>{t('prev')}</button>
              <span>{query.page + 1}/{pages}</span>
              <button className="pi-btn" title={t('tipNext')} disabled={query.page + 1 >= pages} onClick={() => go({ page: query.page + 1 })}>{t('next')}</button>
            </div>
          )}
        </section>
        <section className="pa-detail">
          {error && <p className="pi-error" role="alert">{errorText(error)}</p>}
          {done && <p className="pa-done" role="status">{done}</p>}
          {player ? <AdminPlayer key={player.id} player={player} titles={titles} tab={page} onTab={setPage} busy={busy} onAct={act} /> : <p>{t('pick')}</p>}
        </section>
      </div>
    </div>
  )
}

export default function Admin() {
  const { t, errorText } = useAdminText()
  const [admin, setAdmin] = useState(undefined) // undefined: ainda conferindo; null: fora
  const [error, setError] = useState(null)
  const [out] = useState(() => () => setAdmin(null))

  useEffect(() => {
    let alive = true
    api('/me').then((data) => { if (alive) setAdmin(data.admin) }, () => { if (alive) setAdmin(null) })
    return () => { alive = false }
  }, [])

  function leave() {
    setError(null)
    api('/logout', 'POST', {}).then(out, (err) => (err.status === 401 ? out() : setError(err)))
  }

  return (
    <main className="pl-page pa-page">
      <header className="pl-top">
        <h1>Palidle · {t('title')}</h1>
        <nav><LangButton />{admin && <button className="pi-btn" title={t('tipLeave')} onClick={leave}>{t('leave')} ({admin})</button>}</nav>
      </header>
      {error && <p className="pi-error" role="alert">{errorText(error)}</p>}
      {admin === undefined && <p>{t('loading')}</p>}
      {admin === null && <Login onEnter={setAdmin} />}
      {admin && <Panel onOut={out} />}
    </main>
  )
}

import { useEffect, useRef, useState } from 'react'
import { NICK_MAX, cleanNick } from './look'
import { changeFriend, errorText, loadFriends } from './social'
import { useIdleText } from './strings'
import Icon from './Icon'
import TrainerSprite from './TrainerSprite'

const REFRESH = 15000

function Friend({ friend, busy, onRemove, onProfile }) {
  const { t } = useIdleText()
  const [asking, setAsking] = useState(false)
  const { nick, level, trainer, look, online } = friend
  return (
    <li className={`ph-card ph-friend${online ? ' ph-friend-on' : ''}`}>
      <TrainerSprite trainer={trainer} look={look} size={48} walking={online} />
      <div>
        <strong>{nick}</strong>
        <small>{t('level')} {level} · <span className="ph-presence">{t(online ? 'onlineState' : 'offlineState')}</span></small>
      </div>
      {asking ? (
        <div className="ph-friend-ask">
          <span>{t('removeAsk')}</span>
          <button className="ph-btn" disabled={busy} title={`${t('removeFriend')}: ${nick}`} onClick={() => onRemove(nick)}>{t('yes')}</button>
          <button className="ph-btn" title={t('keepFriend')} onClick={() => setAsking(false)}>{t('no')}</button>
        </div>
      ) : (
        <>
          <button className="ph-btn" title={`${t('tipProfile')}: ${nick}`} onClick={() => onProfile(friend)}>{t('seeProfile')}</button>
          <button className="ph-btn ph-icon-btn" title={`${t('removeFriend')}: ${nick}`} aria-label={`${t('removeFriend')}: ${nick}`} onClick={() => setAsking(true)}><Icon name="close" /></button>
        </>
      )}
    </li>
  )
}

// Amigos: adicionar pelo nickname, responder convites, abrir o perfil e ver quem está online.
export default function Friends({ onRequests, onProfile }) {
  const { t } = useIdleText()
  const [list, setList] = useState(null)
  const [nick, setNick] = useState('')
  const [message, setMessage] = useState(null) // { key, bad, loading }: loading = a lista não carregou, some quando carregar
  const [busy, setBusy] = useState(false)
  const turn = useRef(0) // só a última resposta pedida vale

  useEffect(() => {
    const refresh = async () => {
      const mine = ++turn.current
      try {
        const next = await loadFriends()
        if (mine !== turn.current) return
        setList(next)
        setMessage((now) => (now?.loading ? null : now))
      } catch (err) {
        if (mine === turn.current) setMessage({ key: errorText(err), bad: true, loading: true })
      }
    }
    refresh()
    const timer = setInterval(refresh, REFRESH)
    return () => {
      clearInterval(timer)
      turn.current = -1
    }
  }, [])

  const waiting = list?.received.length
  useEffect(() => { if (waiting !== undefined) onRequests?.(waiting) }, [waiting, onRequests])

  async function change(action, who) {
    const mine = ++turn.current
    setBusy(true)
    setMessage(null)
    try {
      const next = await changeFriend(action, who)
      if (mine === turn.current) setList(next)
      return next
    } catch (err) {
      setMessage({ key: errorText(err), bad: true })
      return null
    } finally {
      setBusy(false)
    }
  }

  async function handleAdd(e) {
    e.preventDefault()
    if (busy) return
    const clean = cleanNick(nick)
    if (!clean) {
      setMessage({ key: 'nickError', bad: true })
      return
    }
    const before = list?.sent ?? []
    const next = await change('add', clean)
    if (!next) return
    setNick('')
    setMessage({ key: next.sent.some((who) => !before.includes(who)) ? 'inviteSent' : 'friendAdded' })
  }

  const online = list?.friends.filter((friend) => friend.online).length ?? 0
  return (
    <>
      <form className="ph-card ph-friend-add" onSubmit={handleAdd}>
        <label htmlFor="friend-nick">{t('addFriend')}</label>
        <div className="ph-chat-form">
          <input id="friend-nick" value={nick} onChange={(e) => setNick(e.target.value)} maxLength={NICK_MAX} placeholder={t('friendNick')} autoComplete="off" spellCheck="false" />
          <button className="ph-btn" disabled={busy || !nick.trim()} title={t('tipAddFriend')}>{t('add')}</button>
        </div>
        <small>{t('friendsPrivacy')}</small>
      </form>
      {message && <p className={message.bad ? 'ph-chat-error' : 'ph-friend-ok'} role={message.bad ? 'alert' : 'status'}>{t(message.key)}</p>}
      {!list && !message && <p>{t('loading')}</p>}
      {waiting > 0 && (
        <section>
          <h3>{t('invites')} ({waiting})</h3>
          <ul className="ph-friends">
            {list.received.map((who) => (
              <li key={who} className="ph-card ph-friend">
                <strong>{who}</strong>
                <button className="ph-btn" disabled={busy} title={`${t('accept')}: ${who}`} onClick={() => change('accept', who)}>{t('accept')}</button>
                <button className="ph-btn" disabled={busy} title={`${t('decline')}: ${who}`} onClick={() => change('remove', who)}>{t('decline')}</button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {list && (
        <section>
          <h3>{t('friends')}: {online} {t('onlineOf')} {list.friends.length}</h3>
          {list.friends.length === 0 && <p>{t('noFriends')}</p>}
          <ul className="ph-friends">
            {list.friends.map((friend) => <Friend key={friend.nick} friend={friend} busy={busy} onRemove={(who) => change('remove', who)} onProfile={onProfile} />)}
          </ul>
        </section>
      )}
      {list?.sent.length > 0 && (
        <section>
          <h3>{t('sentInvites')} ({list.sent.length})</h3>
          <ul className="ph-friends">
            {list.sent.map((who) => (
              <li key={who} className="ph-card ph-friend">
                <strong>{who}</strong>
                <button className="ph-btn" disabled={busy} title={`${t('cancelInvite')}: ${who}`} onClick={() => change('remove', who)}>{t('cancelInvite')}</button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

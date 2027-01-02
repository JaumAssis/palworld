import { useEffect, useState } from 'react'
import { costOf } from './dungeonRules'
import { LEADERS } from './leaderRules'
import { PARTY_MAX, foeOf } from './partyRules'
import { errorText, loadFriends } from './social'
import { lookOf } from './palSkins'
import { PAL_NAMES, palName, useIdleText } from './strings'
import { DOGE_GAP, givesDoge, isHelp } from './wantedRules'
import Icon from './Icon'
import PalSprite from './PalSprite'
import TrainerSprite from './TrainerSprite'

const REFRESH = 10000

// O nome da luta de uma sala, em texto.
export function RoomFoe({ foe }) {
  const { t } = useIdleText()
  if (foe.which === 'dungeon') return `${t('dungeon')}, ${t('downTo')} ${foe.n}`
  const enemy = foeOf(foe)
  if (!enemy) return t('foeLocked')
  const leader = LEADERS[enemy.leader]
  return `${leader ? `${leader.name} ${t('and')} ` : ''}${PAL_NAMES[enemy.species]} ${t('level')} ${enemy.level}`
}

function Seat({ nick, level, trainer, look, pal, host, state, bad, onKick }) {
  const { t } = useIdleText()
  return (
    <li className={`ph-card ph-seat${bad ? ' ph-seat-bad' : ''}`}>
      <small>{t(host ? 'roomHost' : 'roomGuest')}</small>
      <div className="ph-seat-art">
        <TrainerSprite trainer={trainer} look={look} size={96} walking />
        <PalSprite id={pal.species} kind={lookOf(pal)} size={64} walking />
      </div>
      <strong>{nick}</strong>
      <small>{t('level')} {level}</small>
      <small>{palName(pal)} · {t('level')} {pal.level}</small>
      <em>{state}</em>
      {onKick && <button className="ph-btn ph-seat-kick" title={`${t('tipRoomKick')}: ${nick}`} onClick={() => onKick(nick)}>{t('roomKick')}</button>}
    </li>
  )
}

// Os amigos que estão online, para convidar.
function Invites({ party, members, busy }) {
  const { t } = useIdleText()
  const [friends, setFriends] = useState(null)
  const [error, setError] = useState(null)
  const [invited, setInvited] = useState([])
  useEffect(() => {
    let gone = false
    const refresh = () => loadFriends().then(
      (list) => {
        if (gone) return
        setFriends(list.friends)
        setError(null)
      },
      (err) => { if (!gone) setError(errorText(err)) },
    )
    refresh()
    const timer = setInterval(refresh, REFRESH)
    return () => {
      gone = true
      clearInterval(timer)
    }
  }, [])
  const online = friends?.filter((friend) => friend.online && !members.some(({ nick }) => nick === friend.nick))
  async function invite(nick) {
    if (await party.invite(nick)) setInvited((list) => [...list, nick])
  }
  return (
    <section className="ph-room-friends">
      <h3>{t('inviteFriends')}</h3>
      {error && <p className="ph-chat-error" role="alert">{t(error)}</p>}
      {!friends && !error && <p>{t('loading')}</p>}
      {online?.length === 0 && <p className="ph-note">{t('nobodyOnline')}</p>}
      <ul className="ph-friends">
        {online?.map(({ nick, level, trainer, look }) => (
          <li key={nick} className="ph-card ph-friend ph-friend-on">
            <TrainerSprite trainer={trainer} look={look} size={48} />
            <div><strong>{nick}</strong><small>{t('level')} {level}</small></div>
            <button className="ph-btn" disabled={busy} title={`${t('invite')}: ${nick}`} onClick={() => invite(nick)}>{t(invited.includes(nick) ? 'inviteAgain' : 'invite')}</button>
          </li>
        ))}
      </ul>
    </section>
  )
}

// Deixar a sala aberta para quem procura uma, e procurar a de outra pessoa. Só para quem abriu a sala.
function Opening({ party, state: { room: { open, members }, busy, seeking, only } }) {
  const { t } = useIdleText()
  return (
    <section className="ph-card ph-room-open">
      <span>
        {t('openRoom')}
        <button className="ph-switch" role="switch" aria-checked={open} aria-label={t('openRoom')} disabled={busy} title={t('tipOpenRoom')} onClick={() => party.setOpen(!open)}><i />{t(open ? 'on' : 'off')}</button>
      </span>
      {seeking
        ? <button className="ph-btn" title={t('stopFinding')} onClick={() => party.stopFinding()}>{t('stopFinding')}</button>
        : <button className="ph-btn" disabled={busy || members.length > 0} title={t(members.length > 0 ? 'findAlone' : 'tipFindRoom')} onClick={() => party.find()}><Icon name="friends" size={24} />{t('findRoom')}</button>}
      <button className="ph-btn" aria-pressed={only} title={t('tipOnlyThis')} onClick={() => party.setOnly(!only)}>{t('onlyThis')}</button>
      <p role="status">{t(seeking ? 'finding' : open ? 'roomIsOpen' : 'roomIsClosed')}</p>
    </section>
  )
}

// A sala antes da luta: quem joga, o Pal em campo e três vagas para amigos.
export default function Room({ engine, game, party, state }) {
  const { t } = useIdleText()
  const [inviting, setInviting] = useState(false)
  const { room: { foe, host, members }, ready, busy, message } = state
  const why = engine.whyNot(foe)
  const pal = game.team.find((one) => one.id === game.active)
  const cost = foe.which === 'boss' ? 1 : foe.which === 'dungeon' ? costOf(foe.n) : 0
  const again = foe.which === 'dungeon' ? game.dungeon.again : 0 // quem já entrou hoje paga Dogecoins
  const waiting = members.some((member) => member.why || (!member.host && !member.ready))
  const free = PARTY_MAX - 1 - members.length
  const stateOf = (member) => t(member.why ? `other_${member.why}` : member.host ? 'roomLeads' : member.ready ? 'roomReady' : 'roomNotReady')
  const enemy = foe.which === 'wanted' && foeOf(foe)
  const less = enemy && (isHelp(enemy, game.level) ? t('wantedHelp') : !givesDoge(enemy, game.level) && t('wantedNoDoge').replace('{n}', game.level - DOGE_GAP))
  const blocked = why ? `${t(why)}${why === 'foeLevel' ? `: ${foeOf(foe).level}` : ''}` : null
  return (
    <>
      <p className="ph-card"><strong><RoomFoe foe={foe} /></strong><br />{cost > 0 ? <><Icon name="token" size={18} /> {t('roomCost').replace('{n}', cost)}</> : t('roomFree')}{again > 0 && <><br /><Icon name="doge" size={18} /> {t('roomAgain').replace('{n}', again.toLocaleString(t('locale')))}</>}</p>
      <ul className="ph-seats">
        <Seat nick={game.nick || t(game.trainer)} level={game.level} trainer={game.trainer} look={game.look} pal={pal} host={host} bad={Boolean(why)} state={blocked ?? t(host ? 'roomLeads' : ready ? 'roomReady' : 'roomNotReady')} />
        {members.map((member) => <Seat key={member.nick} {...member} pal={member.live} bad={Boolean(member.why)} state={stateOf(member)} onKick={host && !busy ? party.kick : undefined} />)}
        {Array.from({ length: free }, (_, n) => (
          <li key={`free${n}`} className="ph-seat ph-seat-free">
            {host
              ? <button className="ph-btn" title={t('inviteFriends')} aria-expanded={inviting} onClick={() => setInviting(!inviting)}><Icon name="plus" size={24} />{t('invite')}</button>
              : <span>{t('seatFree')}</span>}
          </li>
        ))}
      </ul>
      {host && <Opening party={party} state={state} />}
      {less && <p className="ph-note">{less}</p>}
      {message && <p className="ph-chat-error" role="alert">{t(message)}</p>}
      {blocked && <p className="ph-note" role="status">{blocked}</p>}
      {why === 'dungeonFromBase' && <button className="ph-btn" title={t('tip_base')} onClick={() => engine.goBase()}><Icon name="base" size={24} />{t('goToBase')}</button>}
      <div className="ph-room-go">
        {host
          ? <button className="ph-btn ph-descend" disabled={Boolean(why) || waiting || busy} title={blocked ?? t(waiting ? 'roomWaiting' : members.length > 0 ? 'startTogether' : 'startAlone')} onClick={() => party.start()}><Icon name="swords" size={24} />{t(members.length > 0 ? 'startTogether' : 'startAlone')}</button>
          : <button className="ph-btn ph-descend" disabled={Boolean(why)} aria-pressed={ready} title={blocked ?? t('tipReady')} onClick={() => party.setReady(!ready)}>{t(ready ? 'notReadyYet' : 'imReady')}</button>}
        <button className="ph-btn" title={t('leaveRoom')} onClick={() => party.leave()}>{t('leaveRoom')}</button>
      </div>
      {host && waiting && <p className="ph-note" role="status">{t('roomWaiting')}</p>}
      {host && inviting && free > 0 && <Invites party={party} members={members} busy={busy} />}
      <p className="ph-note">{t('roomNote')}</p>
    </>
  )
}

import { useCallback, useEffect, useState } from 'react'
import { coinsOf } from './balance'
import {
  ABOUT_MAX, CATCHES_POINT, COINS_POINT, COLORS, DONATE_DAY, DONATIONS, GOALS, GOAL_DOGE, GOAL_KILLS, GOAL_POINTS, GUILD_COST, GUILD_LEVEL, GUILD_TOP, KILLS_POINT, LEADER, LEADER_AWAY, MEMBER, NAME_MAX, NOTICE_MAX, OFFICER,
  PATTERNS, ROLES, SYMBOLS, TAG_MAX, cleanName, cleanTag, coinBonus, levelOf, targetOf,
} from './guildRules'
import { NICK_MAX, cleanNick } from './look'
import { errorText } from './social'
import { useIdleText } from './strings'
import { useServer } from './useServer'
import Badge from './Badge'
import Bar from './Bar'
import GuildEmblem from './GuildEmblem'
import Icon from './Icon'
import TrainerSprite from './TrainerSprite'
import { Coins } from './SellPals'

const plainEmblem = { symbol: 'star', pattern: 'halves', one: 'blue', two: 'purple' }

// Um botão que pergunta antes de fazer.
function Sure({ label, tip, question, disabled, onDo, className = 'ph-btn' }) {
  const { t } = useIdleText()
  const [asking, ask] = useState(false)
  if (!asking) return <button type="button" className={className} disabled={disabled} title={tip} onClick={() => ask(true)}>{label}</button>
  return (
    <span className="ph-friend-ask">
      <span>{question}</span>
      <button type="button" className="ph-btn" disabled={disabled} title={tip} onClick={() => { ask(false); onDo() }}>{t('yes')}</button>
      <button type="button" className="ph-btn" title={t('sacCancel')} onClick={() => ask(false)}>{t('no')}</button>
    </span>
  )
}

function EmblemPicker({ value, onChange }) {
  const { t } = useIdleText()
  return (
    <div className="ph-flag-picker">
      <GuildEmblem emblem={value} size={120} alt />
      <div>
        {[['symbol', SYMBOLS], ['pattern', PATTERNS], ['one', COLORS], ['two', COLORS]].map(([key, list]) => (
          <div key={key} role="group" aria-label={t(`flag_${key}`)}>
            <span>{t(`flag_${key}`)}</span>
            {list.map((id) => (
              <button key={id} type="button" className="ph-flag-pick" aria-pressed={value[key] === id} title={`${t(`flag_${key}`)}: ${t(`flag_${id}`)}`} aria-label={`${t(`flag_${key}`)}: ${t(`flag_${id}`)}`} onClick={() => onChange({ ...value, [key]: id })}>
                <GuildEmblem emblem={key === 'one' || key === 'two' ? { ...value, pattern: 'plain', one: id } : { ...value, [key]: id }} size={28} />
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

function OpenChoice({ value, onChange }) {
  const { t } = useIdleText()
  return (
    <div className="ph-sorts" role="group" aria-label={t('guildWho')}>
      <span>{t('guildWho')}:</span>
      {[true, false].map((open) => <button key={String(open)} type="button" className="ph-btn" title={t(open ? 'tipGuildOpen' : 'tipGuildClosed')} aria-pressed={value === open} onClick={() => onChange(open)}>{t(open ? 'guildOpen' : 'guildClosed')}</button>)}
    </div>
  )
}

// Uma guilda vista de fora.
function Outside({ guild, children }) {
  const { t } = useIdleText()
  return (
    <li className="ph-card ph-guild-row">
      <GuildEmblem emblem={guild.emblem} size={56} />
      <div>
        <strong>{guild.place && <span className="ph-guild-place">{t('guildNth').replace('{n}', guild.place)}</span>} {guild.name} <span className="ph-guild-tag">{guild.tag}</span></strong>
        <small>{t('level')} {guild.level} · {t('guildPeople')}: {guild.people}/{guild.seats} · {t(guild.open ? 'guildOpen' : 'guildClosed')}</small>
        {guild.about && <p>{guild.about}</p>}
      </div>
      <span className="ph-pal-actions">{children}</span>
    </li>
  )
}

// A lista de guildas, da que tem mais pontos à que tem menos. Sem onJoin, é só o ranking.
function GuildList({ guilds, asked = [], busy, onJoin, onCancel }) {
  const { t } = useIdleText()
  const [query, setQuery] = useState('')
  const [list, setList] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let gone = false
    const timer = setTimeout(() => guilds.list(query).then((next) => { if (!gone) { setList(next); setError(null) } }, (err) => { if (!gone) setError(errorText(err)) }), query ? 300 : 0)
    return () => {
      gone = true
      clearTimeout(timer)
    }
  }, [guilds, query])

  return (
    <>
      <div className="ph-market-tools"><input type="search" value={query} maxLength={NAME_MAX} placeholder={t('searchGuild')} aria-label={t('searchGuild')} onChange={(e) => setQuery(e.target.value)} /></div>
      {error && <p className="ph-chat-error" role="alert">{t(error)}</p>}
      {!list && !error && <p>{t('loading')}</p>}
      {list?.length === 0 && <p className="ph-card">{t(query ? 'noGuildFound' : 'noGuilds')}</p>}
      <ul className="ph-listings">
        {list?.map((guild) => {
          const full = guild.people >= guild.seats
          return (
            <Outside key={guild.id} guild={guild}>
              {onJoin && (asked.includes(guild.id)
                ? <button className="ph-btn" disabled={busy} title={t('tipUnask')} onClick={() => onCancel(guild.id)}>{t('unask')}</button>
                : <button className="ph-btn" disabled={busy || full} title={t(full ? 'guild_full' : guild.open ? 'tipJoin' : 'tipAsk')} onClick={() => onJoin(guild.id)}>{t(full ? 'guildFull' : guild.open ? 'guildJoin' : 'guildAsk')}</button>)}
            </Outside>
          )
        })}
      </ul>
    </>
  )
}

function Create({ game, busy, onCreate }) {
  const { t } = useIdleText()
  const [name, setName] = useState('')
  const [tag, setTag] = useState('')
  const [about, setAbout] = useState('')
  const [open, setOpen] = useState(true)
  const [emblem, setEmblem] = useState(plainEmblem)
  const why = game.level < GUILD_LEVEL ? 'guild_level' : game.coins < GUILD_COST ? 'market_poor' : !cleanName(name) ? 'guild_name' : !cleanTag(tag) ? 'guild_tag' : null
  return (
    <form className="ph-card ph-guild-form" onSubmit={(e) => { e.preventDefault(); if (!why && !busy) onCreate({ name: cleanName(name), tag: cleanTag(tag), about, open, emblem }) }}>
      <div className="ph-announce">
        <label>{t('guildName')}<input value={name} maxLength={NAME_MAX} autoComplete="off" onChange={(e) => setName(e.target.value)} /></label>
        <label>{t('guildTag')}<input value={tag} maxLength={TAG_MAX} autoComplete="off" onChange={(e) => setTag(e.target.value.toUpperCase())} /></label>
        <label className="ph-wide">{t('guildAbout')}<input value={about} maxLength={ABOUT_MAX} autoComplete="off" onChange={(e) => setAbout(e.target.value)} /></label>
      </div>
      <EmblemPicker value={emblem} onChange={setEmblem} />
      <OpenChoice value={open} onChange={setOpen} />
      <small>{t('guildPublic')}</small>
      <div className="ph-market-tools">
        <span>{t('guildCost').replace('{n}', GUILD_LEVEL)} <Coins value={GUILD_COST} /></span>
        <button className="ph-btn" disabled={Boolean(why) || busy} title={t(why ?? 'tipCreateGuild').replace('{n}', GUILD_LEVEL)}>{t(busy ? 'loading' : 'createGuild')}</button>
      </div>
      {why && <small>{t(why).replace('{n}', GUILD_LEVEL)}</small>}
    </form>
  )
}

function Member({ one, me, busy, act }) {
  const { t, num } = useIdleText()
  const [managing, setManaging] = useState(false)
  const can = !one.me && me.role > one.role && me.role >= OFFICER
  const { nick } = one
  return (
    <li className={`ph-card ph-friend${one.online ? ' ph-friend-on' : ''}`}>
      <TrainerSprite trainer={one.trainer} look={one.look} size={48} walking={one.online} />
      <div>
        <strong>{nick} <span className={`ph-role ph-role-${ROLES[one.role]}`}>{t(`role_${ROLES[one.role]}`)}</span></strong>
        <small>{t('level')} {one.level} · <span className="ph-presence">{t(one.online ? 'onlineState' : 'offlineState')}</span></small>
        <small>{t('guildWeek')}: <b>{num(one.week)}</b> · {t('guildTotal')}: <b>{num(one.total)}</b></small>
      </div>
      {can && <button className="ph-btn ph-icon-btn" aria-expanded={managing} title={`${t('manage')}: ${nick}`} aria-label={`${t('manage')}: ${nick}`} onClick={() => setManaging(!managing)}><Icon name="gear" /></button>}
      {can && managing && (
        <div className="ph-shrine-row ph-guild-manage">
          {me.role === LEADER && <button className="ph-btn" disabled={busy} title={t(one.role === OFFICER ? 'tipDemote' : 'tipPromote')} onClick={() => act('role', { nick, role: one.role === OFFICER ? MEMBER : OFFICER })}>{t(one.role === OFFICER ? 'demote' : 'promote')}</button>}
          {me.role === LEADER && <Sure label={t('makeLeader')} tip={t('tipMakeLeader')} question={t('makeLeaderAsk')} disabled={busy} onDo={() => act('lead', { nick })} />}
          <Sure label={t('kick')} tip={t('tipKick')} question={t('kickAsk')} disabled={busy} onDo={() => act('kick', { nick })} />
        </div>
      )}
    </li>
  )
}

function Members({ guild, me, busy, act }) {
  const { t } = useIdleText()
  const alone = guild.members.length === 1
  return (
    <>
      <ul className="ph-friends ph-guild-members">{guild.members.map((one) => <Member key={one.nick} one={one} me={me} busy={busy} act={act} />)}</ul>
      <div className="ph-shrine-row">
        {me.canLead && <Sure label={t('takeLead')} tip={t('tipTakeLead').replace('{n}', LEADER_AWAY)} question={t('takeLeadAsk')} disabled={busy} onDo={() => act('takeover')} />}
        {me.role === LEADER && !alone ? <small>{t('guild_leader')}</small> : <Sure label={t('leaveGuild')} tip={t('leaveGuild')} question={t(alone ? 'leaveLastAsk' : 'leaveGuildAsk')} disabled={busy} onDo={() => act('leave')} />}
      </div>
    </>
  )
}

function Goals({ game, guild, me, busy, onPrize }) {
  const { t, num } = useIdleText()
  return (
    <>
      <p>{t('goalsNote').replace('{n}', num(GOAL_POINTS))}</p>
      {GOALS.map((goal) => {
        const target = targetOf(goal, guild.size)
        const got = me.claimed.includes(goal.id)
        const reached = me.reached.includes(goal.id)
        const why = got ? 'guild_claimed' : !reached ? 'guild_goal' : !me.helped ? 'guild_help' : null
        return (
          <section key={goal.id} className="ph-card ph-guild-goal">
            <div>
              <strong>{t(`goal_${goal.id}`)}</strong>
              <Bar label={`${t(`goal_${goal.id}Did`)}: ${num(me[goal.id])}`} value={Math.min(target, guild.week[goal.id])} max={target} kind="xp" />
            </div>
            <div className="ph-listing-do">
              <span className="ph-listing-price"><Coins value={Math.round(coinsOf(game.level) * GOAL_KILLS)} /><Coins value={GOAL_DOGE} kind="doge" /></span>
              <button className="ph-btn" disabled={busy || Boolean(why)} title={t(why ?? 'tipPrize')} onClick={() => onPrize(goal.id)}>{t(got ? 'prizeGot' : 'prizeGet')}</button>
            </div>
          </section>
        )
      })}
      {!me.helped && <p className="ph-card">{t('guild_help')}</p>}
    </>
  )
}

function Donate({ game, me, busy, onDonate }) {
  const { t, num } = useIdleText()
  const left = DONATE_DAY - me.given
  return (
    <>
      <p>{t('donateNote').replace('{coins}', num(COINS_POINT)).replace('{kills}', KILLS_POINT).replace('{catches}', CATCHES_POINT)}</p>
      <Bar label={t('donatedToday')} value={me.given} max={DONATE_DAY} kind="xp" />
      <div className="ph-guild-gifts">
        {DONATIONS.map((points) => {
          const coins = points * COINS_POINT
          const why = points > left ? 'guild_donated' : game.coins < coins ? 'market_poor' : null
          return (
            <section key={points} className="ph-card">
              <Icon name="coin" size={36} />
              <strong><Coins value={coins} /></strong>
              <small>+{points} {t('guildPoints')}</small>
              <button className="ph-btn" disabled={busy || Boolean(why)} title={t(why ?? 'tipDonate')} onClick={() => onDonate(points)}>{t('donate')}</button>
            </section>
          )
        })}
      </div>
    </>
  )
}

function Asks({ guild, busy, act }) {
  const { t } = useIdleText()
  const [nick, setNick] = useState('')
  async function invite(e) {
    e.preventDefault()
    const clean = cleanNick(nick)
    if (clean && !busy && await act('invite', { nick: clean })) setNick('')
  }
  return (
    <>
      <form className="ph-card ph-friend-add" onSubmit={invite}>
        <label htmlFor="guild-nick">{t('guildInvite')}</label>
        <div className="ph-chat-form">
          <input id="guild-nick" value={nick} maxLength={NICK_MAX} placeholder={t('friendNick')} autoComplete="off" spellCheck="false" onChange={(e) => setNick(e.target.value)} />
          <button className="ph-btn" disabled={busy || !cleanNick(nick)} title={t('tipGuildInvite')}>{t('invite')}</button>
        </div>
      </form>
      <h3>{t('guildAsks')} ({guild.asks.length})</h3>
      {guild.asks.length === 0 && <p>{t('noAsks')}</p>}
      <ul className="ph-friends">
        {guild.asks.map((one) => (
          <li key={one.nick} className="ph-card ph-friend">
            <strong>{one.nick} <small>{t('level')} {one.level}</small></strong>
            <button className="ph-btn" disabled={busy} title={`${t('accept')}: ${one.nick}`} onClick={() => act('accept', { nick: one.nick })}>{t('accept')}</button>
            <button className="ph-btn" disabled={busy} title={`${t('decline')}: ${one.nick}`} onClick={() => act('refuse', { nick: one.nick })}>{t('decline')}</button>
          </li>
        ))}
      </ul>
      {guild.invited.length > 0 && (
        <>
          <h3>{t('sentInvites')} ({guild.invited.length})</h3>
          <ul className="ph-friends">
            {guild.invited.map((one) => <li key={one} className="ph-card ph-friend"><strong>{one}</strong><button className="ph-btn" disabled={busy} title={`${t('cancelInvite')}: ${one}`} onClick={() => act('refuse', { nick: one })}>{t('cancelInvite')}</button></li>)}
          </ul>
        </>
      )}
    </>
  )
}

function Edit({ guild, me, busy, act }) {
  const { t } = useIdleText()
  const [notice, setNotice] = useState(guild.notice)
  const [about, setAbout] = useState(guild.about)
  const [open, setOpen] = useState(guild.open)
  const [emblem, setEmblem] = useState(guild.emblem)
  const [confirm, setConfirm] = useState('')
  const [saved, setSaved] = useState(null)
  const send = async (e, action, body) => {
    e.preventDefault()
    setSaved(null)
    if (!busy && await act(action, body)) setSaved(action)
  }
  const done = (action) => saved === action && <span role="status" className="ph-friend-ok">{t('savedNow')}</span>
  return (
    <>
      <form className="ph-card ph-guild-form" onSubmit={(e) => send(e, 'notice', { text: notice })}>
        <div className="ph-announce"><label className="ph-wide">{t('guildNotice')}<input value={notice} maxLength={NOTICE_MAX} autoComplete="off" onChange={(e) => setNotice(e.target.value)} /></label></div>
        <div className="ph-shrine-row"><button className="ph-btn" disabled={busy} title={t('tipNotice')}>{t('saveIt')}</button>{done('notice')}</div>
      </form>
      {me.role === LEADER && (
        <>
          <form className="ph-card ph-guild-form" onSubmit={(e) => send(e, 'edit', { emblem, about, open })}>
            <div className="ph-announce"><label className="ph-wide">{t('guildAbout')}<input value={about} maxLength={ABOUT_MAX} autoComplete="off" onChange={(e) => setAbout(e.target.value)} /></label></div>
            <EmblemPicker value={emblem} onChange={setEmblem} />
            <OpenChoice value={open} onChange={setOpen} />
            <div className="ph-shrine-row"><button className="ph-btn" disabled={busy} title={t('tipSaveGuild')}>{t('saveIt')}</button>{done('edit')}</div>
          </form>
          <form className="ph-card ph-guild-form" onSubmit={(e) => send(e, 'dissolve', { name: confirm })}>
            <strong>{t('dissolve')}</strong>
            <p>{t('dissolveNote')}</p>
            <div className="ph-announce"><label className="ph-wide">{t('dissolveType')} {guild.name}<input value={confirm} maxLength={NAME_MAX} autoComplete="off" onChange={(e) => setConfirm(e.target.value)} /></label></div>
            <button className="ph-btn" disabled={busy || confirm !== guild.name} title={t('dissolve')}>{t('dissolve')}</button>
          </form>
        </>
      )}
    </>
  )
}

function Header({ guild }) {
  const { t, num } = useIdleText()
  const { have, need } = levelOf(guild.points)
  return (
    <section className="ph-guild-head">
      <GuildEmblem emblem={guild.emblem} size={112} alt />
      <div>
        <strong>{guild.name} <span className="ph-guild-tag">{guild.tag}</span></strong>
        <small>{t('level')} {guild.level}/{GUILD_TOP} · {t('guildPeople')}: {guild.people}/{guild.seats} · {t('guildNth').replace('{n}', guild.place)} {t('guildPlace')}</small>
        {need > 0 ? <Bar label={t('guildPoints')} value={have} max={need} kind="xp" /> : <small>{t('guildMax')}: {num(guild.points)} {t('guildPoints')}</small>}
        <small className="ph-friend-ok">{t('guildBonus').replace('{n}', coinBonus(guild.level))}</small>
        {guild.notice && <p className="ph-guild-notice">{guild.notice}</p>}
      </div>
    </section>
  )
}

const OUT_TABS = ['guildFind', 'guildCreate']
const IN_TABS = [['guildMembers', MEMBER], ['guildGoals', MEMBER], ['guildDonate', MEMBER], ['guildAsks', OFFICER], ['guildEdit', OFFICER], ['guildTop', MEMBER]]

// A guilda: criar, achar ou, para quem já tem uma, os membros, as metas da semana, as doações, os pedidos e os ajustes.
export default function Guild({ game, guilds }) {
  const { t } = useIdleText()
  const load = useCallback(() => guilds.load(), [guilds])
  const { data, error, busy, run } = useServer(load)
  const [fresh, setFresh] = useState(null) // a resposta do último pedido
  const [tab, setTab] = useState(null)
  const view = fresh ?? data

  // Devolve true se deu certo. Quando dá errado, a guilda é lida de novo: alguém pode ter mudado algo antes.
  async function change(send) {
    const next = await run(send)
    if (next) setFresh(next)
    else guilds.load().then(setFresh, () => {})
    return Boolean(next)
  }
  const act = (action, body) => change(() => guilds.act(action, body))

  if (!view) {
    return error
      ? <><p className="ph-chat-error" role="alert">{t(error)}</p><button className="ph-btn" title={t('tryAgain')} onClick={() => change(load)}>{t('tryAgain')}</button></>
      : <p>{t('loading')}</p>
  }
  const { full: guild, me } = view
  const tabs = guild ? IN_TABS.filter(([, role]) => me.role >= role).map(([id]) => id) : OUT_TABS
  const current = tabs.includes(tab) ? tab : tabs[0]
  const prizes = guild && me.helped ? me.reached.filter((id) => !me.claimed.includes(id)).length : 0
  const news = { guildGoals: prizes, guildAsks: guild?.asks.length ?? 0 }
  return (
    <div className="ph-market">
      {guild ? <Header guild={guild} /> : <p className="ph-card">{t('guildText')}</p>}
      {error && <p className="ph-chat-error" role="alert">{t(error).replace('{n}', GUILD_LEVEL)}</p>}
      {view.invites?.length > 0 && (
        <section>
          <h3>{t('guildInvites')} ({view.invites.length})</h3>
          <ul className="ph-listings">
            {view.invites.map((one) => (
              <Outside key={one.id} guild={one}>
                <button className="ph-btn" disabled={busy} title={`${t('accept')}: ${one.name}`} onClick={() => act('join', { id: one.id })}>{t('accept')}</button>
                <button className="ph-btn" disabled={busy} title={`${t('decline')}: ${one.name}`} onClick={() => act('decline', { id: one.id })}>{t('decline')}</button>
              </Outside>
            ))}
          </ul>
        </section>
      )}
      <div className="ph-tabs ph-shop-tabs">
        {tabs.map((id) => <button key={id} className="ph-btn" title={t(`tip_${id}`)} aria-pressed={id === current} onClick={() => setTab(id)}>{t(id)}<Badge count={news[id] ?? 0} label="guildNews" /></button>)}
      </div>
      {current === 'guildFind' && <GuildList guilds={guilds} asked={view.asked ?? []} busy={busy} onJoin={(id) => act('join', { id })} onCancel={(id) => act('decline', { id })} />}
      {current === 'guildCreate' && <Create game={game} busy={busy} onCreate={(body) => change(() => guilds.create(body))} />}
      {current === 'guildMembers' && <Members guild={guild} me={me} busy={busy} act={act} />}
      {current === 'guildGoals' && <Goals game={game} guild={guild} me={me} busy={busy} onPrize={(goal) => change(() => guilds.prize(goal))} />}
      {current === 'guildDonate' && <Donate game={game} me={me} busy={busy} onDonate={(points) => change(() => guilds.donate(points))} />}
      {current === 'guildAsks' && <Asks guild={guild} busy={busy} act={act} />}
      {current === 'guildEdit' && <Edit guild={guild} me={me} busy={busy} act={act} />}
      {current === 'guildTop' && <GuildList guilds={guilds} />}
    </div>
  )
}

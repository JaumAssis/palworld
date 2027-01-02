import { useCallback, useState } from 'react'
import { SPECIES } from './balance'
import { stopwatch } from './clock'
import { powerOf } from './duelRules'
import { DEFEAT, MONTH_PRIZES, MONTH_WARS, RAID_HP, RAID_TOP, SQUAD, SURVIVE, WAR_GUILDS, WAR_HOUR, rankBonus, resists, warLevel, warPower, warTeam, weakTo } from './guildWarRules'
import { OFFICER } from './guildRules'
import { lookOf } from './palSkins'
import { PAL_NAMES, palName, useIdleText } from './strings'
import { useCountdown } from './useCountdown'
import { useServer } from './useServer'
import Bar from './Bar'
import Duel from './Duel'
import Elements from './Elements'
import GuildEmblem from './GuildEmblem'
import Icon from './Icon'
import PalSprite from './PalSprite'
import Paged from './Paged'
import { Power } from './PalPicker'
import { Coins } from './SellPals'
import TrainerSprite from './TrainerSprite'

// Quanto falta para a próxima guerra, com os segundos.
export function WarClock({ until }) {
  return <strong className="ph-war-clock">{stopwatch(useCountdown(until))}</strong>
}

const dayText = (days, t) => t(days <= 0 ? 'warLast' : 'warAgo').replace('{n}', days)
const signed = (n) => `+${n}`

// Uma luta da última guerra ou do chefe. O servidor já decidiu: aqui ela só passa de novo.
function Replay({ guilds, id, onWatch, onBack }) {
  const { t, num } = useIdleText()
  const load = useCallback(() => guilds.fight(id), [guilds, id])
  const { data: fight, error } = useServer(load)
  const back = <button className="ph-btn" title={t('back')} onClick={onBack}>{t('back')}</button>
  if (!fight) return <>{back}<p role={error ? 'alert' : undefined}>{t(error ?? 'loading')}</p></>
  const { boss, side, mine, foe, won, taken, setup } = fight
  const me = boss ? mine.nick : `${mine.nick} [${mine.tag}]`
  const other = boss ? PAL_NAMES[setup.units.at(-1).species] : `${foe.nick} [${foe.tag}]`
  return (
    <>
      <div>{back}</div>
      <Duel kind="arena" setup={setup} names={side === 0 ? [me, other] : [other, me]} mine={side} onWatch={onWatch}>
        <strong>{boss ? `${t('raidTook')} ${num(taken)} (${Math.round((taken / RAID_HP) * 100)}%)` : `${t(won ? 'wonAgainst' : 'lostAgainst')} ${other}`}</strong>
        {back}
      </Duel>
    </>
  )
}

// A última guerra, lida do servidor só nesta aba. Com uma luta aberta, ela toma o lugar do resto.
function useWar(guilds) {
  const load = useCallback(() => guilds.war(), [guilds])
  const { data, error } = useServer(load)
  const [watching, setWatching] = useState(null)
  return { data, error, watching, setWatching }
}

function MyTeam({ game, onWindow }) {
  const { t, num } = useIdleText()
  const team = warTeam(game)
  return (
    <section className="ph-card">
      <header className="ph-pvp-head"><h3>{t('warMyTeam')}</h3><Power value={warPower(game)} /><button className="ph-btn" title={t('tipWarTeam')} onClick={() => onWindow('pvp')}>{t('editTeam')}</button></header>
      <p>{t('warMyTeamText')}</p>
      {team.length === 0 && <p>{t('noTeam')}</p>}
      <ul className="ph-war-team">
        {team.map(([cell, pal]) => (
          <li key={cell}>
            <PalSprite id={pal.species} kind={lookOf(pal)} size={64} />
            <strong>{palName(pal)}</strong>
            <small>{t('level')} {num(pal.level)}</small>
            <small className="ph-friend-ok">{t('warCounts').replace('{n}', num(warLevel(pal.level)))}</small>
            <Power value={powerOf({ ...pal, level: warLevel(pal.level) }, game.caught[pal.species])} />
          </li>
        ))}
      </ul>
    </section>
  )
}

const Face = ({ one }) => {
  const { t } = useIdleText()
  return <li className={one.online ? 'ph-friend-on' : undefined} title={`${one.nick}. ${t(one.online ? 'onlineState' : 'offlineState')}`}><TrainerSprite trainer={one.trainer} look={one.look} size={48} walking={one.online} /><small className="ph-presence">{one.nick}</small></li>
}

function Scores() {
  const { t } = useIdleText()
  const nth = (n) => t('guildNth').replace('{n}', n)
  return (
    <section className="ph-card">
      <h3>{t('warScoring')}</h3>
      <ul className="ph-war-rules">
        {['warRule1', 'warRule2', 'warRule3', 'warRule4'].map((id) => <li key={id}>{t(id).replace('{survive}', SURVIVE).replace('{defeat}', DEFEAT).replace('{hour}', WAR_HOUR).replace('{n}', SQUAD).replace('{guilds}', WAR_GUILDS)}</li>)}
      </ul>
      <h3>{t('warPrizes')}</h3>
      <p>{t('warPrizesText').replace('{n}', MONTH_WARS)}</p>
      <ul className="ph-war-prizes">
        {MONTH_PRIZES.map(([last, doge], n) => {
          const first = (MONTH_PRIZES[n - 1]?.[0] ?? 0) + 1
          return <li key={last}><strong>{first === last ? nth(last) : `${nth(first)} – ${nth(last)}`}</strong><span>+{rankBonus(last)}% {t('xpAndCoins')}</span><Coins value={doge} kind="doge" /></li>
        })}
        <li><strong>{nth(MONTH_PRIZES.at(-1)[0] + 1)} +</strong><span>+{rankBonus(Infinity)}% {t('xpAndCoins')}</span></li>
      </ul>
    </section>
  )
}

export function War({ game, guilds, guild, me, busy, act, onWatch, onWindow, onTab }) {
  const { t, num } = useIdleText()
  const { data, error, watching, setWatching } = useWar(guilds)
  const { war } = guild
  const officer = me.role >= OFFICER
  const squad = guild.members.filter((one) => one.squad)
  if (watching) return <Replay key={watching} guilds={guilds} id={watching} onWatch={onWatch} onBack={() => setWatching(null)} />
  const last = war.last?.place ? war.last : null
  const fights = data?.fights.filter(({ boss }) => !boss) ?? []
  return (
    <>
      <section className={`ph-card ph-war-hero${war.enrolled ? ' ph-war-on' : ''}`}>
        <Icon name="swords" size={72} />
        <div>
          <small>{t('warNext')} · {t('warEvery').replace('{hour}', WAR_HOUR)}</small>
          <WarClock key={war.next} until={war.next} />
          <p className={war.enrolled && squad.length > 0 ? 'ph-friend-ok' : 'ph-pain'}>{t(!war.enrolled ? 'warOut' : squad.length === 0 ? 'warNobody' : 'warIn')}</p>
        </div>
        {officer && <button className="ph-btn" disabled={busy} title={t(war.enrolled ? 'tipWarLeave' : 'tipWarJoin')} onClick={() => act('enroll', { on: !war.enrolled })}>{t(war.enrolled ? 'warLeave' : 'warJoin')}</button>}
      </section>
      {last && (
        <section className="ph-card ph-war-last">
          <header className="ph-pvp-head"><h3>{dayText(war.last.days, t)}</h3></header>
          <strong className="ph-war-place">{t('guildNth').replace('{n}', last.place)}<small>{t('ofMany').replace('{n}', last.guilds)}</small></strong>
          <dl>
            {[['warScore', num(Math.round((last.survive + last.defeat) * 10) / 10)], ['warSurvive', num(last.survive)], ['warDefeat', num(last.defeat)], ['warKilled', num(last.killed)], ['warLost', num(last.lost)], ['gp', signed(Math.round(last.survive + last.defeat))]].map(([id, value]) => <div key={id} title={t(`tip_${id}`)}><dt>{t(id)}</dt><dd>{value}</dd></div>)}
          </dl>
        </section>
      )}
      <MyTeam game={game} onWindow={onWindow} />
      <section className="ph-card">
        <header className="ph-pvp-head">
          <h3>{t('warSquad')} <small>{squad.length}/{SQUAD}</small></h3>
          <Power value={war.power} />
          {officer && <button className="ph-btn" disabled={busy} title={t('tipWarFill')} onClick={() => act('fill')}>{t('warFill')}</button>}
          <button className="ph-btn" title={t('tip_guildMembers')} onClick={() => onTab('guildMembers')}>{t(officer ? 'warPick' : 'guildMembers')}</button>
        </header>
        {squad.length === 0 ? <p>{t('warNobody')}</p> : <ul className="ph-war-faces">{squad.map((one) => <Face key={one.nick} one={one} />)}</ul>}
        <small>{t('warSquadText')}</small>
      </section>
      {error && <p className="ph-chat-error" role="alert">{t(error)}</p>}
      {fights.length > 0 && (
        <section className="ph-card">
          <h3>{t('warFights')} ({fights.length})</h3>
          <Paged list={fights} each={10}>
            {(shown) => (
              <ul className="ph-war-fights">
                {shown.map(({ id, mine, foe, won, killed, lost }) => (
                  <li key={id} className={won ? 'ph-war-won' : undefined}>
                    <span><strong>{mine.nick}</strong> × {foe.nick} <span className="ph-guild-tag">{foe.tag}</span></span>
                    <small>{t(won ? 'duelWon' : 'duelLost')} · {t('warKilled')}: {killed} · {t('warLost')}: {lost}</small>
                    <button className="ph-btn" title={`${t('tipWatch')}: ${mine.nick} × ${foe.nick}`} onClick={() => setWatching(id)}>{t('watchFight')}</button>
                  </li>
                ))}
              </ul>
            )}
          </Paged>
        </section>
      )}
      {data?.standings.length > 0 && (
        <section className="ph-card">
          <h3>{t('warStandings')}</h3>
          <Paged list={data.standings} each={10}>
            {(shown) => (
              <ol className="ph-war-table">
                {shown.map(({ name, tag, emblem, place, killed, survive, defeat, mine }) => (
                  <li key={tag} aria-current={mine || undefined}>
                    <b data-place={place}>{place}</b><GuildEmblem emblem={emblem} size={32} /><strong>{name} <span className="ph-guild-tag">{tag}</span></strong>
                    <small>{t('warKilled')}: {num(killed)}</small><span title={t('tip_gp')}>{signed(Math.round(survive + defeat))} {t('gp')}</span>
                  </li>
                ))}
              </ol>
            )}
          </Paged>
        </section>
      )}
      <Scores />
    </>
  )
}

export function GuildBoss({ guilds, guild, me, onWatch }) {
  const { t, num } = useIdleText()
  const { data, error, watching, setWatching } = useWar(guilds)
  const { war } = guild
  if (watching) return <Replay key={watching} guilds={guilds} id={watching} onWatch={onWatch} onBack={() => setWatching(null)} />
  const reserves = guild.members.filter((one) => !one.squad)
  const last = war.last?.boss ? war.last : null
  const fights = (data?.fights.filter(({ boss }) => boss) ?? []).sort((a, b) => b.taken - a.taken)
  return (
    <>
      <section className="ph-card ph-war-hero ph-war-boss">
        <span className="ph-war-beast"><PalSprite id={war.boss} size={128} walking /></span>
        <div>
          <small>{t('raidNext')} · {t('warEvery').replace('{hour}', WAR_HOUR)}</small>
          <strong>{PAL_NAMES[war.boss]} <span className="ph-els"><Elements ids={SPECIES[war.boss].el} /></span></strong>
          <WarClock key={war.next} until={war.next} />
          <p>{t('raidLife').replace('{n}', num(reserves.length)).replace('{hp}', num(RAID_HP)).replace('{total}', num(reserves.length * RAID_HP))}</p>
          <p className="ph-els">{t('weakTo')} <Elements ids={weakTo(war.boss)} /></p>
          {resists(war.boss).length > 0 && <p className="ph-els">{t('resists')} <Elements ids={resists(war.boss)} /></p>}
        </div>
      </section>
      <p>{t('raidText').replace('{n}', RAID_TOP).replace('{share}', 100 / RAID_TOP)}</p>
      {me.squad && <p className="ph-card">{t('raidNotYou')}</p>}
      {last && (
        <section className="ph-card">
          <header className="ph-pvp-head"><h3>{dayText(last.days, t)}: {PAL_NAMES[last.boss] ?? last.boss}</h3><span className="ph-friend-ok">+{last.bonus}% {t('xpAndCoins')}</span></header>
          <Bar label={t('raidTaken')} value={last.taken} max={last.hp} kind="xp" />
          {fights.length > 0 && (
            <Paged list={fights} each={10}>
              {(shown) => (
                <ul className="ph-war-fights">
                  {shown.map(({ id, mine, taken }) => (
                    <li key={id}>
                      <strong>{mine.nick}</strong><small>{t('raidTook')} {num(taken)} ({Math.round((taken / RAID_HP) * 100)}%)</small>
                      <button className="ph-btn" title={`${t('tipWatch')}: ${mine.nick}`} onClick={() => setWatching(id)}>{t('watchFight')}</button>
                    </li>
                  ))}
                </ul>
              )}
            </Paged>
          )}
        </section>
      )}
      {error && <p className="ph-chat-error" role="alert">{t(error)}</p>}
      <section className="ph-card">
        <h3>{t('raidReserves')} ({reserves.length})</h3>
        {reserves.length === 0 ? <p>{t('raidNobody')}</p> : <ul className="ph-war-faces">{reserves.map((one) => <Face key={one.nick} one={one} />)}</ul>}
      </section>
    </>
  )
}

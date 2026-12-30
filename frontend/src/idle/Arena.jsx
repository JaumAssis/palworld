import { useState } from 'react'
import { ARENA_TEAM, CELLS, COLUMNS, PREP_SECONDS, RANKS, ROWS, boardOf, lossPoints, rankOf, rowOf, winPoints } from './arenaRules'
import { SPECIES, talentsOf } from './balance'
import { powerOf, totalPower } from './duelRules'
import { stopwatch } from './clock'
import { loadArena } from './social'
import { palName, talentText, useIdleText } from './strings'
import { useServer } from './useServer'
import boardUrl from './raid/board.png'
import Duel from './Duel'
import Elements from './Elements'
import Icon from './Icon'
import PalPicker, { Power } from './PalPicker'
import PalSprite from './PalSprite'
import { PalRow, Person } from './People'
import PixelText from './PixelText'
import TierIcon from './TierIcon'

// A parte de baixo de board.png, com as casas de quem joga por cima (as medidas são as de duelDraw.js).
const HEIGHT = 184
const placeOf = (n) => ({ left: `${((50 + 76 * (n % COLUMNS)) / 480) * 100}%`, top: `${((28 + 42 * Math.floor(n / COLUMNS)) / HEIGHT) * 100}%`, width: `${(76 / 480) * 100}%`, height: `${(42 / HEIGHT) * 100}%` })

// at: Map de casa -> Pal. spot: a casa escolhida.
function Board({ at, spot, disabled, onCell }) {
  const { t } = useIdleText()
  return (
    <div className="ph-formation">
      <ul>
        {ROWS.map((row) => <li key={row}><b>{t(`row_${row}`)}</b><small>{t(`row_${row}Text`)}</small></li>)}
      </ul>
      <div className="ph-board" style={{ backgroundImage: `url(${boardUrl})` }}>
        {CELLS.map((cell, n) => {
          const pal = at.get(cell)
          const label = `${t(`row_${rowOf(cell)}`)}, ${(n % COLUMNS) + 1}: ${pal ? `${palName(pal)} ${t('level')} ${pal.level}` : t('freeCell')}`
          return (
            <button key={cell} style={placeOf(n)} disabled={disabled} aria-pressed={spot === cell} title={label} aria-label={label} onClick={() => onCell(cell)}>
              {pal ? <PalSprite id={pal.species} kind={pal.kind} size={64} /> : <Icon name="plus" size={16} />}
            </button>
          )
        })}
      </div>
    </div>
  )
}

// Um Pal da equipe: nível, poder, elementos e talentos, para comparar sem abrir a ficha.
function PalCard({ pal, cell, caught }) {
  const { t, num } = useIdleText()
  return (
    <li>
      <span className="ph-lineup-art"><PalSprite id={pal.species} kind={pal.kind} size={64} /></span>
      <strong>{palName(pal)}</strong>
      <small>{t('level')} {num(pal.level)} · {t(`row_${rowOf(cell)}`)}</small>
      <Power value={powerOf(pal, caught)} />
      <span className="ph-els"><Elements ids={SPECIES[pal.species].el} /></span>
      <small className="ph-lineup-tal">{t('talents')}</small>
      <dl title={`${t('talents')}: ${talentText(pal, t)}`}>
        {['hp', 'atk', 'def'].map((stat, n) => <div key={stat}><dt>{t(`card_${stat}`)}</dt><dd className={talentsOf(pal)[n] >= 70 ? 'ph-friend-ok' : undefined}>{talentsOf(pal)[n]}</dd></div>)}
      </dl>
    </li>
  )
}

function Formation({ engine, game, locked }) {
  const { t } = useIdleText()
  const [spot, setSpot] = useState(null)
  const team = boardOf(game)
  const at = new Map(team)
  const rowName = (cell) => t(`row_${rowOf(cell)}`)
  const used = Object.fromEntries(team.map(([cell, pal]) => [pal.id, rowName(cell)]))
  const chosen = locked ? null : spot
  return (
    <section className="ph-card ph-squad">
      <header className="ph-pvp-head">
        <h3>{t('yourFormation')} <small>{team.length}/{ARENA_TEAM}</small></h3>
        <span title={t('powerHint')}><small>{t('combatPower')}</small><Power value={totalPower(game, team.map(([, pal]) => pal))} /></span>
        <button className="ph-btn" disabled={locked} title={t('tipAutoFill')} onClick={() => { setSpot(null); engine.autoPlace('arena') }}>{t('autoFill')}</button>
      </header>
      <Board at={at} spot={chosen} disabled={locked} onCell={(cell) => setSpot(spot === cell ? null : cell)} />
      {chosen && (
        <PalPicker
          key={chosen} game={game} title={`${t('choosePal')}: ${rowName(chosen)}`} taken={at.get(chosen)?.id} used={used} full={team.length >= ARENA_TEAM && !at.has(chosen)}
          onPick={(id) => { engine.place('arena', chosen, id); setSpot(null) }}
          onClear={() => { engine.place('arena', chosen); setSpot(null) }}
          onClose={() => setSpot(null)}
        />
      )}
      <ul className="ph-lineup">
        {team.map(([cell, pal]) => <PalCard key={cell} pal={pal} cell={cell} caught={game.caught[pal.species]} />)}
        {Array.from({ length: ARENA_TEAM - team.length }, (_, n) => <li key={n} className="ph-lineup-free"><Icon name="plus" size={16} /><small>{t('freeCell')}</small></li>)}
      </ul>
    </section>
  )
}

// Um dos lados da partida que vai começar.
function Side({ who, pals, ready, note }) {
  const { t, num } = useIdleText()
  const tier = rankOf(who.rating)
  return (
    <article className="ph-card ph-rival" data-tier={RANKS[tier].id}>
      <Person who={who}><span className="ph-person-rank"><TierIcon tier={tier} size={24} />{num(who.rating)} {t('points')} <Power value={who.power} /></span></Person>
      <PalRow pals={pals} />
      <small className={ready ? 'ph-friend-ok' : undefined}>{note}</small>
    </article>
  )
}

// O oponente apareceu: os dois veem os Pals um do outro e arrumam os seus antes de o tempo acabar.
function Prepare({ duels, me, state: { match, seconds, busy, message } }) {
  const { t } = useIdleText()
  const [arena, setArena] = useState(match.arena)
  const [spot, setSpot] = useState(null)
  const pals = new Map(match.pals.map((pal) => [pal.id, pal]))
  const at = new Map(Object.entries(arena).map(([cell, id]) => [cell, pals.get(id)]))
  // Primeiro clique escolhe o Pal; o segundo, a casa. Se houver outro lá, os dois trocam.
  function choose(cell) {
    if (spot === null) {
      if (arena[cell] !== undefined) setSpot(cell)
      return
    }
    const next = { ...arena }
    delete next[spot]
    delete next[cell]
    if (cell !== spot && arena[cell] !== undefined) next[spot] = arena[cell]
    next[cell] = arena[spot]
    setArena(next)
    setSpot(null)
  }
  const { foe } = match
  return (
    <>
      <div className="ph-versus">
        <Side who={me} pals={match.pals} ready={match.ready} note={t(match.ready ? 'foeReady' : 'foeThinking')} />
        <div className="ph-versus-clock">
          <strong role="status">{t('matchFound')}</strong>
          <b className={seconds <= 10 ? 'ph-pain' : undefined}>{seconds}</b>
          <span className="ph-duel-life" aria-hidden="true"><b style={{ width: `${Math.min(100, (seconds / PREP_SECONDS) * 100)}%` }} /></span>
        </div>
        <Side who={foe} pals={foe.pals} ready={foe.ready} note={t(foe.ready ? 'foeReady' : 'foeThinking')} />
      </div>
      <h3 className="ph-group">{t('yourFormation')}</h3>
      <p className="ph-note">{t(match.ready ? 'waitingFoe' : spot ? 'moveWhere' : 'moveWho')}</p>
      <Board at={at} spot={spot} disabled={match.ready || busy} onCell={choose} />
      {message && <p className="ph-chat-error" role="alert">{t(message)}</p>}
      <div className="ph-room-go">
        <button className="ph-btn ph-descend" disabled={match.ready || busy} title={t('tipDuelReady')} onClick={() => duels.ready(arena)}><Icon name="swords" size={24} />{t(match.ready ? 'waitingFoe' : 'duelReady')}</button>
      </div>
      <p className="ph-note">{t('awayWarning')}</p>
    </>
  )
}

const signed = (n) => (n > 0 ? `+${n}` : String(n))

// O emblema de um tier, grande, com raios na cor dele.
const Emblem = ({ tier }) => <span className="ph-emblem" data-tier={RANKS[tier].id}><TierIcon tier={tier} size={144} /></span>

function Result({ fight: { won, change, rating, counts } }) {
  const { t } = useIdleText()
  const [before, now] = [rankOf(rating - change), rankOf(rating)]
  return (
    <div className={`ph-outcome${won ? ' ph-outcome-won' : ''}`} data-tier={RANKS[now].id}>
      <PixelText>{t(won ? 'duelWon' : 'duelLost')}</PixelText>
      <Emblem tier={now} />
      <strong>{t(`rank_${RANKS[now].id}`)}</strong>
      <p><b className={change < 0 ? 'ph-pain' : 'ph-friend-ok'}>{signed(change)}</b> {t('points')}</p>
      <Progress rating={rating} />
      {now !== before && <p className="ph-outcome-tier">{t(now > before ? 'rankUp' : 'rankDown')}</p>}
      {!counts && <p className="ph-note">{t('duelNoPoints')}</p>}
    </div>
  )
}

// Quanto falta para o próximo tier.
function Progress({ rating }) {
  const { t, num } = useIdleText()
  const tier = rankOf(rating)
  const { at } = RANKS[tier]
  const next = RANKS[tier + 1]
  return (
    <div className="ph-progress">
      <span className="ph-duel-life" role="img" aria-label={`${num(rating)} ${t('points')}`}><b style={{ width: `${next ? ((rating - at) / (next.at - at)) * 100 : 100}%` }} /></span>
      <small><b>{num(rating)}{next && ` / ${num(next.at)}`}</b>{next && <span>{t('toNextRank').replace('{n}', num(next.at - rating)).replace('{tier}', t(`rank_${next.id}`))}</span>}</small>
    </div>
  )
}

const winRate = (wins, losses) => (wins + losses > 0 ? `${Math.round((wins / (wins + losses)) * 100)}%` : '–')

// O tier de agora, os pontos e a conta das partidas.
function Standing({ data: { rating, wins, losses, place } }) {
  const { t, num } = useIdleText()
  const tier = rankOf(rating)
  const stats = [['duelWins', num(wins)], ['duelLosses', num(losses)], ['winRate', winRate(wins, losses)], ['duelPlace', place ? `#${place}` : '–']]
  return (
    <section className="ph-card ph-standing" data-tier={RANKS[tier].id}>
      <Emblem tier={tier} />
      <div>
        <small>{t('yourTier')}</small>
        <strong>{t(`rank_${RANKS[tier].id}`)}</strong>
        <p><b>{num(rating)}</b> {t('points')}</p>
        <Progress rating={rating} />
      </div>
      <dl>{stats.map(([id, value]) => <div key={id}><dt>{t(id)}</dt><dd>{value}</dd></div>)}</dl>
      <ol>{RANKS.map(({ id, at }, n) => <li key={id} data-past={n < tier || undefined} aria-current={n === tier || undefined}><TierIcon tier={n} size={48} /><small>{t(`rank_${id}`)}<br />{num(at)}+</small></li>)}</ol>
    </section>
  )
}

function RankRow({ place, mine, who: { nick, rating, wins, losses } }) {
  const { t, num } = useIdleText()
  const tier = rankOf(rating)
  return (
    <li aria-current={mine || undefined} data-tier={RANKS[tier].id}>
      <b data-place={place}>{place}</b>
      <TierIcon tier={tier} size={48} />
      <span><strong>{nick}{mine && <em>{t('you')}</em>}</strong><small>{t(`rank_${RANKS[tier].id}`)} · {t('winsLosses').replace('{w}', num(wins)).replace('{l}', num(losses))}</small></span>
      <b title={t('points')}>{num(rating)}</b>
    </li>
  )
}

// Quem está fora dos primeiros vê a própria linha no fim da lista.
function Ranking({ data, nick, onReload }) {
  const { t } = useIdleText()
  const { ranking, place } = data
  return (
    <section className="ph-card">
      <header className="ph-pvp-head"><h3>{t('ranking')}</h3><button className="ph-btn" title={t('tipReload')} onClick={onReload}>{t('reloadList')}</button></header>
      {ranking.length === 0 ? <p className="ph-pvp-empty">{t('arenaRankingEmpty')}</p> : (
        <ol className="ph-ranking ph-ladder">{ranking.map((who, n) => <RankRow key={who.nick} place={n + 1} mine={place === n + 1} who={who} />)}</ol>
      )}
      {place > ranking.length && <ol className="ph-ranking ph-ladder ph-ladder-me"><RankRow place={place} mine who={{ ...data, nick }} /></ol>}
      {!place && ranking.length > 0 && <p className="ph-note">{t('playToRank')}</p>}
    </section>
  )
}

const agoText = (minutes, t) => {
  if (minutes < 1) return t('agoNow')
  if (minutes < 60) return t('agoMinutes').replace('{n}', minutes)
  return minutes < 1440 ? t('agoHours').replace('{n}', Math.floor(minutes / 60)) : t('agoDays').replace('{n}', Math.floor(minutes / 1440))
}

function LastDuels({ duels }) {
  const { t } = useIdleText()
  return (
    <section className="ph-card">
      <header className="ph-pvp-head"><h3>{t('lastDuels')}</h3></header>
      {duels.length === 0 ? <p className="ph-pvp-empty">{t('noDuels')}</p> : (
        <ul className="ph-duels">
          {duels.map(({ id, nick, won, change, minutes }) => (
            <li key={id} className={won ? 'ph-duels-won' : undefined}>
              <b title={t(won ? 'duelWon' : 'duelLost')} aria-label={t(won ? 'duelWon' : 'duelLost')}>{t(won ? 'wonLetter' : 'lostLetter')}</b>
              <span><strong>{nick}</strong><small>{agoText(minutes, t)}</small></span>
              <b className={change < 0 ? 'ph-pain' : change > 0 ? 'ph-friend-ok' : undefined} title={t('points')}>{signed(change)}</b>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

// O botão de procurar, ou há quanto tempo está procurando.
function Search({ duels, duel: { phase, message, busy, seconds, count, change }, rating, empty, onSync }) {
  const { t } = useIdleText()
  const queued = phase === 'queue'
  return (
    <section className={`ph-card ph-seek${queued ? ' ph-seek-on' : ''}`}>
      {message && <p className="ph-chat-error" role="alert">{t(message)}{change < 0 && ` (${change} ${t('points')})`}</p>}
      {queued ? (
        <>
          <span className="ph-radar-dot" aria-hidden="true"><Icon name="swords" size={36} /></span>
          <strong role="status">{t('searching')}</strong>
          <b>{stopwatch(seconds)}</b>
          <small>{t('inQueue')}: {count}{count === 1 && ` (${t('onlyYou')})`}</small>
          <button className="ph-btn" title={t('tipLeaveQueue')} onClick={duels.leave}>{t('leaveQueue')}</button>
          <small>{t('queueNote')}</small>
        </>
      ) : (
        <>
          <button className="ph-btn ph-find" disabled={busy || empty} title={t(empty ? 'arena_empty' : 'tipFindMatch')} onClick={() => duels.join(onSync)}><Icon name="swords" size={36} />{t('findMatch')}</button>
          {empty && <small role="status">{t('arena_empty')}</small>}
          {rating !== undefined && <p className="ph-stakes" title={t('stakesHint')}><span>{t('duelWon')} <b className="ph-friend-ok">{signed(winPoints(rating, rating))}</b></span><span>{t('duelLost')} <b className="ph-pain">{signed(-Math.min(rating, lossPoints(rating, rating)))}</b></span></p>}
          <small>{t('arenaRules')}</small>
        </>
      )}
    </section>
  )
}

// Janela do PvP. duels: a fila e a partida (duels.js), que continuam mesmo com a janela fechada.
export default function Arena({ engine, game, onSync, onWatch, duels, duel }) {
  const { t } = useIdleText()
  const { data, error, reload } = useServer(loadArena)
  const team = boardOf(game)
  const { phase, fight } = duel
  const mine = game.nick || t('you')

  if (phase === 'match') {
    const me = { nick: mine, level: game.level, trainer: game.trainer, look: game.look, rating: data?.rating ?? 0, power: totalPower(game, team.map(([, pal]) => pal)) }
    return <Prepare key={duel.match.id} duels={duels} me={me} state={duel} />
  }
  if (phase === 'fight') {
    return (
      <Duel key={fight.setup.seed} kind="arena" setup={fight.setup} mine={fight.side} names={fight.side === 0 ? [mine, fight.foe] : [fight.foe, mine]} onWatch={onWatch}>
        <Result fight={fight} />
        <button className="ph-btn" autoFocus title={t('back')} onClick={() => { duels.close(); reload() }}>{t('back')}</button>
      </Duel>
    )
  }
  return (
    <div className="ph-pvp">
      <div>
        {data ? <Standing data={data} /> : !error && <p>{t('loading')}</p>}
        {error && <p className="ph-chat-error" role="alert">{t(error)}</p>}
        <Formation engine={engine} game={game} locked={phase === 'queue'} />
      </div>
      <div>
        <Search duels={duels} duel={duel} rating={data?.rating} empty={team.length === 0} onSync={onSync} />
        {data && <Ranking data={data} nick={mine} onReload={reload} />}
        {data && <LastDuels duels={data.duels} />}
        <p className="ph-note">{t('arenaPrivacy')}</p>
      </div>
    </div>
  )
}

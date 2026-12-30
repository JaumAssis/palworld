import { useCallback, useState } from 'react'
import { createPortal } from 'react-dom'
import { ARENA_TEAM, AUTO_CELLS, CELLS, COLUMNS, RANKS, ROWS, boardOf, lossPoints, rankOf, rowOf, winPoints } from './arenaRules'
import { SPECIES, talentsOf } from './balance'
import { powerOf, totalPower } from './duelRules'
import { stopwatch } from './clock'
import { setSetting, useSettings } from './preferences'
import { loadArena } from './social'
import { palName, talentText, useIdleText } from './strings'
import { usePalDrag } from './usePalDrag'
import { useServer } from './useServer'
import boardUrl from './raid/board.png'
import Duel from './Duel'
import Elements from './Elements'
import Icon from './Icon'
import PalPicker, { Power } from './PalPicker'
import PalSprite from './PalSprite'
import { Emblem, Progress } from './Tier'
import TierIcon from './TierIcon'

// A parte de baixo de board.png, com as casas de quem joga por cima (as medidas são as de duelDraw.js).
const HEIGHT = 184
const placeOf = (n) => ({ left: `${((50 + 76 * (n % COLUMNS)) / 480) * 100}%`, top: `${((28 + 42 * Math.floor(n / COLUMNS)) / HEIGHT) * 100}%`, width: `${(76 / 480) * 100}%`, height: `${(42 / HEIGHT) * 100}%` })

// at: Map de casa -> Pal. spot: a casa escolhida; over: a que está embaixo do Pal arrastado.
function Board({ at, spot, over, onCell }) {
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
            <button key={cell} style={placeOf(n)} data-drop={cell} data-over={over === cell || undefined} data-pal={pal?.id} data-from={pal && 'board'} aria-pressed={spot === cell} title={label} aria-label={label} onClick={() => onCell(cell)}>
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

function Formation({ engine, game }) {
  const { t } = useIdleText()
  const [spot, setSpot] = useState(null)
  const [editing, setEditing] = useState(false) // a lista fica aberta, para montar o time inteiro
  const team = boardOf(game)
  const at = new Map(team)
  const placeOfPal = Object.fromEntries(team.map(([cell, pal]) => [pal.id, cell]))
  const rowName = (cell) => t(`row_${rowOf(cell)}`)
  const used = Object.fromEntries(team.map(([cell, pal]) => [pal.id, rowName(cell)]))
  const free = [...AUTO_CELLS, ...CELLS].find((cell) => !at.has(cell))
  const { drag, grabInside } = usePalDrag((pal, from, over) => {
    if (!CELLS.includes(over)) return
    if (placeOfPal[pal.id]) engine.swapPlace('arena', placeOfPal[pal.id], over)
    else engine.place('arena', over, pal.id)
  })
  function close() {
    setSpot(null)
    setEditing(false)
  }
  // Com uma casa escolhida, o Pal vai para ela. Sem casa, entra na primeira livre ou, se já está no time, sai.
  function pick(id) {
    if (spot) engine.place('arena', spot, id)
    else if (placeOfPal[id]) engine.place('arena', placeOfPal[id])
    else engine.place('arena', free, id)
    setSpot(null)
  }
  return (
    <section className={`ph-card ph-squad${drag ? ' ph-dragging' : ''}`} {...grabInside((id) => [...game.team, ...game.box].find((pal) => pal.id === id))}>
      <header className="ph-pvp-head">
        <h3>{t('yourFormation')} <small>{team.length}/{ARENA_TEAM}</small></h3>
        <span title={t('powerHint')}><small>{t('combatPower')}</small><Power value={totalPower(game, team.map(([, pal]) => pal))} /></span>
        <button className="ph-btn" aria-pressed={editing} title={t('tipEditTeam')} onClick={() => (editing ? close() : setEditing(true))}>{t(editing ? 'editDone' : 'editTeam')}</button>
        <button className="ph-btn" title={t('tipAutoFill')} onClick={() => { setSpot(null); engine.autoPlace('arena') }}>{t('autoFill')}</button>
      </header>
      <Board at={at} spot={spot} over={drag?.over} onCell={(cell) => setSpot(spot === cell ? null : cell)} />
      {team.length > 0 && <p className="ph-note">{t('boardHint')}</p>}
      {(spot || editing) && (
        <PalPicker
          key={editing ? 'edit' : spot} game={game} title={spot ? `${t('choosePal')}: ${rowName(spot)}` : t('editTeam')} note={editing && !spot ? t('editHint') : null}
          taken={at.get(spot)?.id} used={used} full={team.length >= ARENA_TEAM && !at.has(spot)} draggable
          onPick={pick}
          onClear={() => { engine.place('arena', spot); setSpot(null) }}
          onClose={close}
        />
      )}
      <ul className="ph-lineup">
        {team.map(([cell, pal]) => <PalCard key={cell} pal={pal} cell={cell} caught={game.caught[pal.species]} />)}
        {Array.from({ length: ARENA_TEAM - team.length }, (_, n) => <li key={n} className="ph-lineup-free"><Icon name="plus" size={16} /><small>{t('freeCell')}</small></li>)}
      </ul>
      {/* Fora da janela, que tem transform: dentro dela, a posição fixa sairia do lugar do mouse. */}
      {drag && createPortal(<span className="ph-drag" style={{ left: drag.x, top: drag.y }} aria-hidden="true"><PalSprite id={drag.pal.species} kind={drag.pal.kind} walking /></span>, document.body)}
    </section>
  )
}

const signed = (n) => (n > 0 ? `+${n}` : String(n))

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

// O que acontece quando a fila acha alguém, e se ela continua sozinha depois.
function QueueOptions({ duels, empty }) {
  const { t } = useIdleText()
  const { duelAuto, duelScreen } = useSettings()
  return (
    <div className="ph-seek-options">
      <div>
        <span>{t('autoQueue')}</span>
        <button className="ph-switch" role="switch" aria-checked={duelAuto} aria-label={t('autoQueue')} disabled={empty && !duelAuto} title={t(empty && !duelAuto ? 'arena_empty' : 'tipAutoQueue')} onClick={() => duels.setAuto(!duelAuto)}><i />{t(duelAuto ? 'on' : 'off')}</button>
      </div>
      <div role="group" aria-label={t('whenFound')}>
        <span>{t('whenFound')}</span>
        <button className="ph-btn" aria-pressed={duelScreen} title={t('tipWithScreen')} onClick={() => setSetting('duelScreen', true)}>{t('withScreen')}</button>
        <button className="ph-btn" aria-pressed={!duelScreen} title={t('tipNoScreen')} onClick={() => setSetting('duelScreen', false)}>{t('noScreen')}</button>
      </div>
    </div>
  )
}

// O botão de procurar, ou há quanto tempo está procurando.
function Search({ duels, duel: { phase, message, busy, seconds, count, news }, rating, empty }) {
  const { t } = useIdleText()
  const { duelAuto } = useSettings()
  const queued = phase === 'queue'
  return (
    <section className={`ph-card ph-seek${queued ? ' ph-seek-on' : ''}`}>
      {message && <p className="ph-chat-error" role="alert">{t(message)}</p>}
      {news && <p className={news.won ? 'ph-friend-ok' : 'ph-pain'}>{t(news.won ? 'wonAgainst' : 'lostAgainst')} {news.foe}: {signed(news.change)} {t('points')}</p>}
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
          <button className="ph-btn ph-find" disabled={busy || empty} title={t(empty ? 'arena_empty' : 'tipFindMatch')} onClick={duels.join}><Icon name="swords" size={36} />{t('findMatch')}</button>
          {empty && <small role="status">{t('arena_empty')}</small>}
          {duelAuto && !empty && <small role="status">{t('autoWaiting')}</small>}
          {rating !== undefined && <p className="ph-stakes" title={t('stakesHint')}><span>{t('duelWon')} <b className="ph-friend-ok">{signed(winPoints(rating, rating))}</b></span><span>{t('duelLost')} <b className="ph-pain">{signed(-Math.min(rating, lossPoints(rating, rating)))}</b></span></p>}
          <small>{t('arenaRules')}</small>
        </>
      )}
      <QueueOptions duels={duels} empty={empty} />
    </section>
  )
}

// Depois de cada partida, a tabela e as últimas partidas são buscadas de novo.
function useArena(played) {
  const load = useCallback(() => (played >= 0 ? loadArena() : null), [played])
  return useServer(load)
}

// Janela do PvP. duels: a fila e a luta (duels.js), que continuam mesmo com a janela fechada.
export default function Arena({ engine, game, onWatch, duels, duel }) {
  const { t } = useIdleText()
  const { data, error, reload } = useArena(duel.played)
  const team = boardOf(game)
  const { phase, fight } = duel
  const mine = game.nick || t('you')

  if (phase === 'fight') {
    return <Duel key={fight.setup.seed} kind="arena" setup={fight.setup} mine={fight.side} names={fight.side === 0 ? [mine, fight.foe] : [fight.foe, mine]} onWatch={onWatch} onOver={duels.finish} />
  }
  return (
    <div className="ph-pvp">
      <div>
        {data ? <Standing data={data} /> : !error && <p>{t('loading')}</p>}
        {error && <p className="ph-chat-error" role="alert">{t(error)}</p>}
        <Formation engine={engine} game={game} />
      </div>
      <div>
        <Search duels={duels} duel={duel} rating={data?.rating} empty={team.length === 0} />
        {data && <Ranking data={data} nick={mine} onReload={reload} />}
        {data && <LastDuels duels={data.duels} />}
        <p className="ph-note">{t('arenaPrivacy')}</p>
      </div>
    </div>
  )
}

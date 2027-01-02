import { useCallback } from 'react'
import { PRIZE, draftLoss, draftWin } from './colosseumRules'
import { span, stopwatch } from './clock'
import { giftText } from './giftText'
import { loadColosseum, loadFeats } from './social'
import { useIdleText } from './strings'
import { useServer } from './useServer'
import bannerUrl from './colosseum/banner.png'
import Draft from './Draft'
import Duel from './Duel'
import GiftArt from './GiftArt'
import Icon from './Icon'
import SkinWins from './SkinWins'

const CHAMPION_SKIN = { kind: 'skin', id: 'champion' }
const signed = (n) => (n > 0 ? `+${n}` : String(n))

function Row({ place, mine, who: { nick, points, wins, losses } }) {
  const { t, num } = useIdleText()
  return (
    <li aria-current={mine || undefined} data-tier="gold">
      <b data-place={place}>{place}</b>
      <span><strong>{nick}{mine && <em>{t('you')}</em>}</strong><small>{t('winsLosses').replace('{w}', num(wins)).replace('{l}', num(losses))}</small></span>
      <b title={t('points')}>{num(points)}</b>
    </li>
  )
}

// Quem está fora dos primeiros vê a própria linha no fim da lista.
function Ranking({ data, nick, onReload }) {
  const { t } = useIdleText()
  const { ranking, place } = data
  return (
    <section className="ph-card">
      <header className="ph-pvp-head"><h3>{t('weekRanking')}</h3><button className="ph-btn" title={t('tipReload')} onClick={onReload}>{t('reloadList')}</button></header>
      {ranking.length === 0
        ? <p className="ph-pvp-empty">{t('arenaRankingEmpty')}</p>
        : <ol className="ph-ranking ph-ladder">{ranking.map((who, n) => <Row key={who.nick} place={n + 1} mine={place === n + 1} who={who} />)}</ol>}
      {place > ranking.length && <ol className="ph-ranking ph-ladder ph-ladder-me"><Row place={place} mine who={{ ...data, nick }} /></ol>}
      {!place && ranking.length > 0 && <p className="ph-note">{t('playToRank')}</p>}
    </section>
  )
}

function Search({ drafts, draft: { phase, message, busy, seconds, count }, points }) {
  const { t } = useIdleText()
  const queued = phase === 'queue'
  return (
    <section className={`ph-card ph-seek${queued ? ' ph-seek-on' : ''}`}>
      {message && <p className="ph-chat-error" role="alert">{t(message)}</p>}
      {queued ? (
        <>
          <span className="ph-radar-dot" aria-hidden="true"><Icon name="colosseum" size={36} /></span>
          <strong role="status">{t('searching')}</strong>
          <b>{stopwatch(seconds)}</b>
          <small>{t('inQueue')}: {count}{count === 1 && ` (${t('onlyYou')})`}</small>
          <button className="ph-btn" title={t('tipLeaveQueue')} onClick={drafts.leave}>{t('leaveQueue')}</button>
          <small>{t('draftQueueNote')}</small>
        </>
      ) : (
        <>
          <button className="ph-btn ph-find" disabled={busy} title={t('tipFindDraft')} onClick={drafts.join}><Icon name="colosseum" size={36} />{t('enterArena')}</button>
          {points !== undefined && <p className="ph-stakes" title={t('stakesHint')}><span>{t('duelWon')} <b className="ph-friend-ok">{signed(draftWin(points, points))}</b></span><span>{t('duelLost')} <b className="ph-pain">{signed(-Math.min(points, draftLoss(points, points)))}</b></span></p>}
          <small>{t('draftRules')}</small>
        </>
      )}
    </section>
  )
}

// O evento: a faixa com o tempo que falta, a minha conta da semana, o prêmio e o campeão da semana passada.
function Event({ data }) {
  const { t, num } = useIdleText()
  const { data: feats } = useServer(loadFeats)
  const stats = data && [['points', num(data.points)], ['duelPlace', data.place ? `#${data.place}` : '–'], ['duelWins', num(data.wins)], ['duelLosses', num(data.losses)]]
  return (
    <>
      <section className="ph-arena-top">
        <img src={bannerUrl} width={480} height={150} alt={t('art_colosseum')} />
        <p><Icon name="colosseum" size={36} /><span><strong>{t('weekEvent')}</strong><small>{data ? `${t('weekEnds')} ${span(data.left)}` : t('loading')}</small></span></p>
      </section>
      {stats && <dl className="ph-arena-stats">{stats.map(([id, value]) => <div key={id}><dt>{t(id)}</dt><dd>{value}</dd></div>)}</dl>}
      <section className="ph-card ph-arena-prize">
        <h3>{t('weekPrize')}</h3>
        <ul>{PRIZE.map((item) => <li key={item.kind}><GiftArt item={item} /><span><strong>{giftText(item, t)}</strong>{item.kind === 'boost' && <small>{t('boost_championText')}</small>}</span></li>)}</ul>
        <div className="ph-arena-skin"><GiftArt item={CHAMPION_SKIN} /><div><strong>{giftText(CHAMPION_SKIN, t)}</strong><small>{t('skinFrom_champion')}</small>{feats && <SkinWins id="champion" wins={feats.champion} />}</div></div>
        <p className="ph-note">{t('weekPrizeNote')}</p>
        {data?.champion && <p className="ph-arena-champion"><Icon name="champion" size={36} /><span>{t('lastChampion')}: <strong>{data.champion.nick}</strong> ({num(data.champion.points)} {t('points')})</span></p>}
      </section>
      <section className="ph-card">
        <h3>{t('howItWorks')}</h3>
        <ol className="ph-arena-steps">{['draftStep1', 'draftStep2', 'draftStep3', 'draftStep4'].map((id) => <li key={id}>{t(id)}</li>)}</ol>
      </section>
    </>
  )
}

// Depois de cada partida, o ranking é buscado de novo.
function useColosseum(played) {
  const load = useCallback(() => (played >= 0 ? loadColosseum() : null), [played])
  return useServer(load)
}

// Janela da Arena, o evento da semana. drafts: a fila e a partida (drafts.js), que continuam mesmo com a janela fechada.
export default function Colosseum({ game, onWatch, drafts, draft }) {
  const { t } = useIdleText()
  const { data, error, reload } = useColosseum(draft.played)
  const { phase, fight } = draft
  const mine = game.nick || t('you')

  if (phase === 'fight') {
    return <Duel key={fight.setup.seed} kind="colosseum" setup={fight.setup} mine={fight.side} names={fight.side === 0 ? [mine, fight.foe] : [fight.foe, mine]} onWatch={onWatch} onOver={drafts.finish} />
  }
  if (phase === 'pick' || phase === 'place') return <Draft key={phase} drafts={drafts} draft={draft} mine={mine} />
  return (
    <div className="ph-pvp">
      <div>
        {error && <p className="ph-chat-error" role="alert">{t(error)}</p>}
        <Event data={data} />
      </div>
      <div>
        <Search drafts={drafts} draft={draft} points={data?.points} />
        {data && <Ranking data={data} nick={mine} onReload={reload} />}
        <p className="ph-note">{t('draftPrivacy')}</p>
      </div>
    </div>
  )
}

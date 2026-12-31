import { Suspense, lazy, useState } from 'react'
import { createPortal } from 'react-dom'
import { SPECIES } from './balance'
import { rowOf } from './arenaRules'
import { DRAFT_REPEATS, PICKS, PICK_TIME, PLACE_TIME } from './colosseumRules'
import { powerOf } from './duelRules'
import { palName, useIdleText } from './strings'
import { useCountdown } from './useCountdown'
import { usePalDrag } from './usePalDrag'
import boardUrl from './colosseum/board.png'
import Board from './Board'
import CardStats from './CardStats'
import Elements from './Elements'
import Icon from './Icon'
import { Power } from './PalPicker'
import PalSprite from './PalSprite'

const DraftSheet = lazy(() => import('./DraftSheet')) // traz as fichas de todas as espécies

const HURRY = 10 // segundos em que o relógio fica vermelho

function Timer({ until, total }) {
  const { t } = useIdleText()
  const left = Math.min(total, useCountdown(until))
  return (
    <div className="ph-draft-time" data-hurry={left <= HURRY || undefined}>
      <b role="timer" aria-label={`${t('timeLeft')}: ${left} s`}>{left}</b>
      <i><u style={{ width: `${(left / total) * 100}%` }} /></i>
    </div>
  )
}

// Um Pal da oferta. Escolher é um clique; Detalhes abre a ficha embaixo.
function Offer({ pal, busy, open, onPick, onOpen }) {
  const { t } = useIdleText()
  const name = palName(pal)
  return (
    <li className={open ? 'ph-offer-open' : undefined}>
      <span className="ph-lineup-art"><PalSprite id={pal.species} size={64} /></span>
      <strong>{name}</strong>
      <span className="ph-els"><Elements ids={SPECIES[pal.species].el} /></span>
      <Power value={powerOf(pal)} />
      <CardStats pal={pal} caught={0} />
      <button className="ph-btn" title={`${t('seeStats')}: ${name}`} aria-expanded={open} onClick={onOpen}>{t('seeStats')}</button>
      <button className="ph-btn ph-offer-pick" disabled={busy} title={`${t('draftPick')}: ${name}`} onClick={onPick}>{t('draftPick')}</button>
    </li>
  )
}

function Team({ picks }) {
  const { t } = useIdleText()
  return (
    <ol className="ph-draft-team" aria-label={t('yourFormation')}>
      {Array.from({ length: PICKS }, (_, n) => picks[n]).map((pal, n) => (
        <li key={n} title={pal ? palName(pal) : t('freeCell')} data-next={n === picks.length || undefined}>
          <small>{n + 1}</small>
          {pal ? <PalSprite id={pal.species} size={48} /> : <Icon name="plus" size={16} />}
        </li>
      ))}
    </ol>
  )
}

function Picking({ drafts, match: { picks, offer, foe }, busy }) {
  const { t } = useIdleText()
  const [open, setOpen] = useState(null) // { round, n }: a ficha aberta vale só para a escolha dela
  const shown = open?.round === picks.length ? open.n : null
  return (
    <>
      <section className="ph-card">
        <h3>{t('yourFormation')}</h3>
        <Team picks={picks} />
      </section>
      {offer ? (
        <section className="ph-card">
          <h3>{t('draftChoose').replace('{n}', picks.length + 1).replace('{max}', PICKS)}</h3>
          <ul className="ph-offers">
            {offer.map((pal, n) => <Offer key={`${picks.length} ${n}`} pal={pal} busy={busy} open={shown === n} onPick={() => drafts.pick(n)} onOpen={() => setOpen(shown === n ? null : { round: picks.length, n })} />)}
          </ul>
          <p className="ph-note">{t('draftSame')}</p>
        </section>
      ) : <p className="ph-card ph-draft-wait" role="status">{t('draftWait').replace('{name}', foe)}</p>}
      {offer && shown !== null && (
        <section className="ph-card ph-draft-sheet" aria-label={palName(offer[shown])}>
          <h3>{palName(offer[shown])} · {t('level')} {offer[shown].level}</h3>
          <Suspense fallback={<p>{t('loading')}</p>}><DraftSheet key={offer[shown].species} pal={offer[shown]} /></Suspense>
        </section>
      )}
    </>
  )
}

function Placing({ drafts, match: { picks, cells, ready, foe }, busy }) {
  const { t } = useIdleText()
  const [spot, setSpot] = useState(null)
  const team = picks.map((pal, id) => ({ ...pal, id }))
  const at = new Map(team.map((pal) => [cells[pal.id], pal]))
  // Quem estava na casa de destino vai para a de origem.
  function move(from, to) {
    if (from !== to && cells.includes(from)) drafts.place(cells.map((cell) => (cell === from ? to : cell === to ? from : cell)))
  }
  const { drag, grabInside } = usePalDrag((pal, _from, over) => { if (!ready) move(cells[pal.id], over) })
  function click(cell) {
    if (!spot) {
      if (at.has(cell)) setSpot(cell)
      return
    }
    move(spot, cell)
    setSpot(null)
  }
  return (
    <section className={`ph-card ph-squad${drag ? ' ph-dragging' : ''}`} {...grabInside((id) => (ready ? null : team[id]))}>
      <header className="ph-pvp-head">
        <h3>{t('draftPlace')}</h3>
        <button className="ph-btn ph-offer-pick" disabled={ready || busy} title={t('tipDraftReady')} onClick={drafts.ready}>{t('draftReady')}</button>
      </header>
      <Board art={boardUrl} at={at} spot={ready ? null : spot} over={drag?.over} disabled={ready} onCell={click} />
      <p className="ph-note" role="status">{ready ? t('draftWait').replace('{name}', foe) : t('draftPlaceHint')}</p>
      <ul className="ph-lineup">
        {team.map((pal) => (
          <li key={pal.id}>
            <span className="ph-lineup-art"><PalSprite id={pal.species} size={64} /></span>
            <strong>{palName(pal)}</strong>
            <small>{t(`row_${rowOf(cells[pal.id])}`)}</small>
            <Power value={powerOf(pal)} />
            <span className="ph-els"><Elements ids={SPECIES[pal.species].el} /></span>
          </li>
        ))}
      </ul>
      {drag && createPortal(<span className="ph-drag" style={{ left: drag.x, top: drag.y }} aria-hidden="true"><PalSprite id={drag.pal.species} walking /></span>, document.body)}
    </section>
  )
}

// A partida da Arena antes da luta: as cinco escolhas e o tabuleiro. Do oponente só se vê o quanto ele já andou.
export default function Draft({ drafts, draft: { match, until, busy, message }, mine }) {
  const { t } = useIdleText()
  const picking = match.phase === 'pick'
  const Step = picking ? Picking : Placing
  return (
    <div className="ph-draft">
      <header className="ph-card ph-draft-head">
        <div><strong>{mine}</strong><small>{picking ? `${match.picks.length}/${PICKS}` : t(match.ready ? 'draftIsReady' : 'draftPlacing')}</small></div>
        <Timer key={`${match.phase} ${Math.round(until / 2000)}`} until={until} total={picking ? PICK_TIME : PLACE_TIME} />
        <div><strong>{match.foe}</strong><small>{picking ? `${match.foePicks}/${PICKS}` : t(match.foeReady ? 'draftIsReady' : 'draftPlacing')}</small></div>
      </header>
      {match.counts === false && <p className="ph-note" role="status">{t('draftNoStakes').replace('{n}', DRAFT_REPEATS)}</p>}
      {message && <p className="ph-chat-error" role="alert">{t(message)}</p>}
      <Step drafts={drafts} match={match} busy={busy} />
    </div>
  )
}

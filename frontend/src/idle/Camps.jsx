import { useState } from 'react'
import { countersOf } from './balance'
import { CAMPS, CAMPS_AT_ONCE, CAMP_HOURS, CAMP_TOP, SQUAD, campChance, campLevel, campPower, campPrize, hasEdge } from './campRules'
import { powerOf } from './duelRules'
import { giftText } from './giftText'
import { duration } from './duration'
import { lookOf } from './palSkins'
import { palName, useIdleText } from './strings'
import Elements from './Elements'
import GiftArt from './GiftArt'
import Icon from './Icon'
import PalPicker, { Power } from './PalPicker'
import PalSprite from './PalSprite'

const FREE = { wins: 0, away: false, pals: [], left: 0 }

function Camp({ camp: { id, open, el, people }, engine, game, away, busy }) {
  const { t, num } = useIdleText()
  const [squad, setSquad] = useState(null) // os ids escolhidos, com a lista aberta
  const { wins, away: out, pals, left } = game.camps[id] ?? FREE
  const closed = game.level < open
  const level = campLevel(id, wins)
  const chosen = (squad ?? []).flatMap((pal) => game.box.find((one) => one.id === pal && one.kept) ?? [])
  const chance = Math.round(campChance(id, wins, chosen, game.caught, game.sky.id) * 100)
  const sent = pals.flatMap((pal) => game.box.find((one) => one.id === pal) ?? [])
  const toggle = (pal) => setSquad((now) => (now.includes(pal) ? now.filter((one) => one !== pal) : now.length < SQUAD ? [...now, pal] : now))
  const full = chosen.length === SQUAD
  function send() {
    engine.sendSquad(id, chosen.map((pal) => pal.id))
    setSquad(null)
  }
  return (
    <article className={`ph-card ph-camp${closed ? ' ph-camp-shut' : ''}`}>
      <header>
        <div className="ph-camp-people">{people.slice(0, 3).map((one) => <PalSprite key={one} id={one} size={64} />)}</div>
        <div>
          <strong>{t(`camp_${id}`)}</strong>
          <small>{closed ? `${t('unlock')} ${open}` : `${t('level')} ${num(level)} · ${t('campWins')}: ${num(wins)}`}</small>
          <span className="ph-els">{t('campUses')} <Elements ids={[el]} /> {t('bring')} <Elements ids={countersOf([el])} /></span>
        </div>
      </header>
      {!closed && (
        <ul className="ph-leader-prizes" aria-label={t('rewards')}>
          {campPrize(id, wins, true).map((item) => <li key={item.id ?? item.kind} title={giftText(item, t)}><GiftArt item={item} /><span>{giftText(item, t)}</span></li>)}
        </ul>
      )}
      {out && <div className="ph-camp-squad">{sent.map((pal) => <PalSprite key={pal.id} id={pal.species} kind={lookOf(pal)} size={56} walking={left > 0} label={palName(pal)} />)}</div>}
      {out && (left > 0
        ? <p role="status">{t('campAway')} <b>{duration(Math.ceil(left / 60))}</b></p>
        : <button className="ph-btn" title={t('tipMeetSquad')} onClick={() => engine.meetSquad(id)}>{t('meetSquad')}</button>)}
      {!closed && !out && squad === null && <button className="ph-btn" disabled={busy} title={t(busy ? 'campsBusy' : 'tipPickSquad').replace('{n}', CAMPS_AT_ONCE)} onClick={() => setSquad([])}>{t('pickSquad')}</button>}
      {squad !== null && !out && (
        <>
          <div className="ph-camp-squad">
            {Array.from({ length: SQUAD }, (_, n) => {
              const pal = chosen[n]
              if (!pal) return <span key={n} className="ph-post-free"><Icon name="plus" size={20} alt={t('freeSlot')} /></span>
              return (
                <button key={pal.id} className="ph-slot ph-slot-pal" title={`${t('takeOut')}: ${palName(pal)}`} onClick={() => toggle(pal.id)}>
                  <PalSprite id={pal.species} kind={lookOf(pal)} size={56} />
                  <Power value={powerOf(pal, game.caught[pal.species])} />
                  {hasEdge(id, pal) && <small className="ph-friend-ok">{t('campEdge')}</small>}
                </button>
              )
            })}
            <p>{t('campChance')}: <b>{chance}%</b><br /><small>{t('campPower')}: {num(Math.round(campPower(id, wins, game.sky.id)))}</small></p>
          </div>
          <div className="ph-room-go">
            <button className="ph-btn" disabled={chosen.length === 0 || busy} title={t(chosen.length === 0 ? 'squadEmpty' : 'tipSendSquad').replace('{n}', CAMP_HOURS)} onClick={send}><Icon name="camps" size={24} />{t('sendSquad')}</button>
          </div>
          <PalPicker
            game={game} title={t('pickSquad')} note={t('squadNote')} used={Object.fromEntries(chosen.map((pal) => [pal.id, t('inSquad')]))} full={full}
            only={(pal) => pal.slot === undefined && Boolean(pal.kept) && !away.has(pal.id)} onPick={toggle} onClose={() => setSquad(null)}
          />
        </>
      )}
    </article>
  )
}

// Janela dos Acampamentos: um por facção. O esquadrão sai da coleção e volta sozinho, mesmo com o jogo fechado.
export default function Camps({ engine, game }) {
  const { t } = useIdleText()
  const out = Object.values(game.camps).filter((camp) => camp.away)
  const away = new Set(out.flatMap((camp) => camp.pals))
  return (
    <>
      <p className="ph-card">{t('campRules').replace('{squad}', SQUAD).replace('{hours}', CAMP_HOURS).replace('{top}', CAMP_TOP)}</p>
      <p className="ph-dex-total"><span>{t('squadsOut')}: <b>{out.length}/{CAMPS_AT_ONCE}</b></span></p>
      <div className="ph-camps">{CAMPS.map((camp) => <Camp key={camp.id} camp={camp} engine={engine} game={game} away={away} busy={out.length >= CAMPS_AT_ONCE} />)}</div>
    </>
  )
}

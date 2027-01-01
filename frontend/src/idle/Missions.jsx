import { useState } from 'react'
import { giftText } from './giftText'
import { MISSION_TYPES } from './missionRules'
import { RAID_LEVEL } from './raidRules'
import { SKIES } from './sky'
import { useIdleText } from './strings'
import { span } from './clock'
import Badge from './Badge'
import Bar from './Bar'
import Elements from './Elements'
import GiftArt from './GiftArt'
import Icon from './Icon'
import PotionIcon from './PotionIcon'
import SphereIcon from './SphereIcon'

const TYPE_ICON = { hunt: 'quests', pvp: 'pvp' }
const KIND_ICON = { defeat: 'swords', night: 'moon', day: 'sun', rare: 'event', best: 'map', tower: 'tower', daily: 'quests', duel: 'pvp', duelWin: 'champion', down: 'boss', raid: 'raid', raidWin: 'raid', skyWin: 'rain', mixWin: 'rainbow' }
const GROUPS = ['daily', 'weekly']
const isReady = ({ count, goal, claimed }) => count >= goal && !claimed
const isDone = ({ count, goal }) => count >= goal

function KindIcon({ kind }) {
  if (kind === 'throw') return <SphereIcon id="pal" size={30} />
  if (kind === 'potion') return <PotionIcon id="full" />
  return <Icon name={KIND_ICON[kind]} size={30} />
}

function Mission({ mission, sky, onClaim }) {
  const { t, num } = useIdleText()
  const { id, kind, goal, hard, count, claimed, reward } = mission
  const ready = isReady(mission)
  const prize = reward.map((item) => giftText(item.kind === 'coins' ? { ...item, amount: num(item.amount) } : item, t)).join(' + ')
  return (
    <li className={`ph-quest${claimed ? ' ph-quest-done' : ready ? ' ph-quest-ready' : ''}`}>
      <span className="ph-quest-kind"><KindIcon kind={kind} /></span>
      <div>
        <strong>{t(`mission_${kind}`).replace('{n}', num(goal))}{kind === 'skyWin' && <> <Elements ids={[SKIES[sky]]} /></>}{hard && <em>{t('hardest')}</em>}</strong>
        <Bar label="" value={count} max={goal} kind="xp" />
        <small>{t('prize')}: {prize}{kind.startsWith('raid') && ` · ${t('fromLevel').replace('{n}', RAID_LEVEL)}`}</small>
      </div>
      <div className="ph-quest-prize">
        <span className="ph-prize">{reward.map((item, n) => <GiftArt key={n} item={item} />)}</span>
        {claimed
          ? <b className="ph-quest-stamp">{t('claimed')}</b>
          : <button className="ph-btn" disabled={!ready} title={`${t(ready ? 'tipClaim' : 'notReady')}: ${prize}`} onClick={() => onClaim(id)}>{t('claim')}</button>}
      </div>
    </li>
  )
}

// Um pergaminho: o caminho pontilhado tem um ponto por missão e um X em cada uma já completa.
function Scroll({ group, list, left, sky, onClaim }) {
  const { t } = useIdleText()
  const done = list.filter(isDone).length
  return (
    <section className={`ph-parchment ph-parchment-${group}`}>
      <header>
        <h3>{t(`missions_${group}`)}</h3>
        <small>{t('renews')} {span(left)}</small>
      </header>
      <div className="ph-trail" role="img" aria-label={`${done}/${list.length}`} title={`${done}/${list.length}`}>
        {list.map((mission) => <i key={mission.id} data-done={isDone(mission) || undefined}>{isDone(mission) ? '✕' : ''}</i>)}
        <b>{done}/{list.length}</b>
      </div>
      <ul>{list.map((mission) => <Mission key={mission.id} mission={mission} sky={sky} onClaim={onClaim} />)}</ul>
    </section>
  )
}

// Missões do dia e da semana, de caçada ou de PvP. O prêmio é resgatado aqui; se a pessoa esquecer, chega sozinho na virada.
export default function Missions({ engine, game }) {
  const { t } = useIdleText()
  const { list, left, ready } = game.quests
  const [type, setType] = useState('hunt')
  const of = (one, group) => list.filter((mission) => mission.type === one && (!group || mission.group === group))
  const short = (one) => GROUPS.map((group) => {
    const some = of(one, group)
    return `${t(`missions_${group}`)} ${some.filter(isDone).length}/${some.length}`
  }).join(' · ')
  return (
    <>
      <nav className="ph-quest-tabs" aria-label={t('missions')}>
        {MISSION_TYPES.map((one) => (
          <button key={one} className="ph-btn" aria-pressed={one === type} title={t(`tip_missions_${one}`)} onClick={() => setType(one)}>
            <Icon name={TYPE_ICON[one]} size={36} />
            <span><strong>{t(`missions_${one}`)}</strong><small>{short(one)}</small></span>
            <Badge count={of(one).filter(isReady).length} />
          </button>
        ))}
      </nav>
      <div className="ph-quest-bar">
        <p title={t('tokensHint')}><Icon name="token" size={24} /> {t('tokens')}: <strong>{game.tokens}</strong></p>
        <button className="ph-btn" disabled={ready === 0} title={t(ready > 0 ? 'tipClaimAll' : 'notReady')} onClick={engine.claimAll}>{t('claimAll')}</button>
      </div>
      <p className="ph-note">{t(`missionsNote_${type}`)}</p>
      <div className="ph-parchments">
        {GROUPS.map((group) => <Scroll key={`${type}${group}`} group={group} list={of(type, group)} left={left[group]} sky={game.sky.id} onClaim={engine.claim} />)}
      </div>
    </>
  )
}

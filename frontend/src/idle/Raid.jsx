import { useState } from 'react'
import { MATERIALS } from './gear/gear'
import { isHuman } from './balance'
import { powerOf, totalPower } from './duelRules'
import { DEFENDER, DEFENDERS_MAX } from './peopleRules'
import { FORT, FORT_MAX, POSTS, RAID_DAILY, RAID_LEVEL, SHIELD_HOURS, STEAL, THIEF, TIERS, canUpgrade, fortCost, fortLevel, guardOf, postKind, raidSetup, raidersOf, tierOf, towerBonus, vaultSafe, wallBonus } from './raidRules'
import { duration } from './duration'
import { invade, loadRaid } from './social'
import { lookOf } from './palSkins'
import { palName, useIdleText } from './strings'
import { useServer } from './useServer'
import Duel, { DuelCanvas } from './Duel'
import Icon from './Icon'
import ItemIcon from './ItemIcon'
import PalPicker, { Power } from './PalPicker'
import PalSprite from './PalSprite'
import PixelText from './PixelText'
import { PalRow, Person } from './People'

const TABS = ['invade', 'defense', 'raids']
const percent = (part) => Math.round(part * 100)
const minutes = (ms) => duration(Math.ceil(ms / 60000))
const postName = (post, t) => `${t(`post_${postKind(post)}`)}${/\d/.test(post) ? ` ${post.at(-1)}` : ''}`

// O que o próximo nível de cada melhoria muda, por extenso.
const EFFECTS = {
  wall: (level, t) => t('fort_wallText').replace('{n}', percent(wallBonus(level) - 1)).replace('{tier}', t(`tier_${TIERS[tierOf(level)]}`)),
  tower: (level, t) => t('fort_towerText').replace('{n}', percent(towerBonus(level) - 1)),
  vault: (level, t) => t('fort_vaultText').replace('{n}', percent(vaultSafe(level))).replace('{left}', (percent(STEAL * (1 - vaultSafe(level)) * 10) / 10).toLocaleString(t('locale'))),
}

function Upgrade({ engine, game, id }) {
  const { t, num } = useIdleText()
  const level = fortLevel(game, id)
  const cost = fortCost(id, level)
  const closed = game.level < RAID_LEVEL
  const ready = canUpgrade(game, id) && !closed
  const why = !cost ? 'max' : closed ? 'fortClosed' : ready ? null : 'fortMissing'
  return (
    <article className="ph-card ph-fort">
      <strong>{t(`fort_${id}`)}<small>{t('level')} {level}/{FORT_MAX}</small></strong>
      <p>{EFFECTS[id](level, t)}</p>
      {cost && <p className="ph-note">{t('nextLevel')}: {EFFECTS[id](level + 1, t)}</p>}
      {cost && (
        <ul className="ph-needs">
          <li className={game.coins >= cost.coins ? '' : 'ph-need-low'}><span><Icon name="coin" /> <b>{num(cost.coins)}</b> {t('coins')}</span></li>
          {Object.entries(cost.needs).map(([one, n]) => (
            <li key={one} className={(game.mats[one] ?? 0) >= n ? '' : 'ph-need-low'}><span><ItemIcon id={one} icon={MATERIALS[one].icon} size={24} />{t(`item_${one}`)} <b>{num(game.mats[one] ?? 0)}/{num(n)}</b></span></li>
          ))}
        </ul>
      )}
      {cost && why && <p className="ph-note" role="status">{t(why).replace('{n}', RAID_LEVEL)}</p>}
      <button className="ph-btn" disabled={!ready} title={why ? t(why).replace('{n}', RAID_LEVEL) : `${t('upgrade')}: ${t(`fort_${id}`)}`} onClick={() => engine.upgradeFort(id)}>{t(cost ? 'upgrade' : 'max')}</button>
    </article>
  )
}

function Defense({ engine, game }) {
  const { t, num } = useIdleText()
  const [spot, setSpot] = useState(null)
  const guards = guardOf(game)
  const at = new Map(guards)
  const humans = guards.filter(([post, pal]) => post !== spot && isHuman(pal.species)).length // sem contar quem sairia deste posto
  const used = Object.fromEntries(guards.map(([post, pal]) => [pal.id, postName(post, t)]))
  return (
    <>
      {game.unguarded && <p className="ph-card ph-warn" role="status"><Icon name="raid" size={36} />{t('raidUnguarded')}</p>}
      <DuelCanvas kind="raid" setup={raidSetup(null, game, 1, game.sky.id)} mine={1} label={t('yourBase')} />
      <h3 className="ph-group">{t('guards')}<small>{t('combatPower')}: {num(totalPower(game, guards.map(([, pal]) => pal)))}</small></h3>
      <p className="ph-note">{t('guardsNote')} {t('guardsHumans').replace('{max}', DEFENDERS_MAX).replace('{n}', DEFENDER)}</p>
      <div className="ph-posts">
        {POSTS.map((post) => {
          const pal = at.get(post)
          const label = `${postName(post, t)}: ${pal ? `${palName(pal)} ${t('level')} ${pal.level}` : t('freeCell')}`
          return (
            <button key={post} className="ph-slot ph-slot-pal" aria-pressed={spot === post} title={`${label}. ${t(`post_${postKind(post)}Text`)}`} onClick={() => setSpot(spot === post ? null : post)}>
              <strong>{postName(post, t)}</strong>
              {pal ? <PalSprite id={pal.species} kind={lookOf(pal)} size={64} /> : <span className="ph-post-free"><Icon name="plus" size={24} /></span>}
              <span>{pal ? `${palName(pal)} ${t('level')} ${pal.level}` : t('freeCell')}</span>
              {pal && <Power value={powerOf(pal, game.caught[pal.species])} />}
              <small>{t(`post_${postKind(post)}${pal && isHuman(pal.species) ? 'Human' : 'Text'}`)}</small>
            </button>
          )
        })}
      </div>
      <div className="ph-room-go"><button className="ph-btn" title={t('tipAutoFill')} onClick={() => { setSpot(null); engine.autoPlace('guard') }}>{t('autoFill')}</button></div>
      {spot && (
        <PalPicker
          key={spot} game={game} title={`${t('choosePal')}: ${postName(spot, t)}`} taken={at.get(spot)?.id} used={used}
          only={(pal) => !isHuman(pal.species) || humans < DEFENDERS_MAX} note={humans < DEFENDERS_MAX ? undefined : t('humansFull').replace('{max}', DEFENDERS_MAX)}
          onPick={(id) => { engine.place('guard', spot, id); setSpot(null) }}
          onClear={() => { engine.place('guard', spot); setSpot(null) }}
          onClose={() => setSpot(null)}
        />
      )}
      <h3 className="ph-group">{t('fortUpgrades')}</h3>
      <div className="ph-forts">{FORT.map((id) => <Upgrade key={id} engine={engine} game={game} id={id} />)}</div>
    </>
  )
}

function Invade({ game, state: { data, error, busy, reload }, onInvade }) {
  const { t, num } = useIdleText()
  const why = game.level < RAID_LEVEL ? 'raid_closed' : data?.left === 0 ? 'raid_daily' : null
  return (
    <>
      <p className="ph-card">{t('invasionRules').replace('{steal}', percent(STEAL)).replace('{loss}', THIEF.loss).replace('{hours}', THIEF.hours)}</p>
      <dl className="ph-tiles">
        <div title={t('raidTeamHint')}><dt>{t('teamPower')}</dt><dd>{num(totalPower(game, raidersOf(game)))}</dd></div>
        <div><dt>{t('raidsLeft')}</dt><dd>{data ? `${data.left}/${RAID_DAILY}` : '…'}</dd></div>
        <div title={t('shieldHint').replace('{n}', SHIELD_HOURS)}><dt>{t('shield')}</dt><dd>{game.level < RAID_LEVEL ? `${t('until')} ${t('level')} ${RAID_LEVEL}` : data ? (data.shield > 0 ? minutes(data.shield) : t('noShield')) : '…'}</dd></div>
      </dl>
      <h3 className="ph-group">{t('bases')}<button className="ph-btn" disabled={busy} title={t('tipBases')} onClick={reload}>{t('otherBases')}</button></h3>
      {error && <p className="ph-chat-error" role="alert">{t(error)}</p>}
      {why && <p className="ph-card" role="status">{t(why)}</p>}
      {!data && !error && <p>{t('loading')}</p>}
      {data && !why && data.targets.length === 0 && <p className="ph-card">{t('noBases')}</p>}
      <div className="ph-rivals">
        {data?.targets.map((who) => (
          <article key={who.nick} className="ph-card ph-rival">
            <Person who={who}><Power value={who.power} /></Person>
            {who.pals.length > 0 ? <PalRow pals={who.pals} /> : <p className="ph-pain">{t('noGuards')}</p>}
            <small>{t('fort_wall')} {who.wall} · {t('fort_tower')} {who.tower}</small>
            <small>{t('raidLoot').replace('{n}', num(who.loot))}</small>
            <button className="ph-btn" disabled={busy || Boolean(why)} title={why ? t(why) : `${t('invade')}: ${who.nick}`} onClick={() => onInvade(who.nick)}><Icon name="raid" size={24} />{t('invade')}</button>
          </article>
        ))}
      </div>
      <p className="ph-note">{t('raidPrivacy')}</p>
    </>
  )
}

const RESULTS = { mine: ['raidLogLost', 'raidLogWon'], theirs: ['raidLogHeld', 'raidLogRobbed'] }
function History({ state: { data, error, busy }, onInvade }) {
  const { t, num } = useIdleText()
  if (error) return <p className="ph-chat-error" role="alert">{t(error)}</p>
  if (!data) return <p>{t('loading')}</p>
  if (data.history.length === 0) return <p className="ph-card">{t('noRaids')}</p>
  const blocked = busy || data.left === 0
  return (
    <ul className="ph-raids">
      {data.history.map(({ id, at, mine, won, nick, items, revenge }) => (
        <li key={id} className={`ph-card${won === mine ? ' ph-raid-good' : ''}`}>
          <div>
            <strong>{t(RESULTS[mine ? 'mine' : 'theirs'][won ? 1 : 0]).replace('{n}', nick)}</strong>
            <small>{new Date(at).toLocaleString(t('locale'), { dateStyle: 'short', timeStyle: 'short' })}</small>
            {Object.keys(items).length > 0 && <small>{Object.entries(items).map(([one, n]) => `${num(n)}× ${t(`item_${one}`)}`).join(', ')}</small>}
          </div>
          {revenge && <button className="ph-btn" disabled={blocked} title={t('tipRevenge')} onClick={() => onInvade(nick)}>{t('revenge')}</button>}
        </li>
      ))}
    </ul>
  )
}

// Janela da Invasão: as bases que dá para invadir, a defesa da própria base e o que já aconteceu.
export default function Raid({ engine, game, startTab, onSync, onWatch }) {
  const { t } = useIdleText()
  const state = useServer(loadRaid, onSync)
  const [tab, setTab] = useState(startTab ?? (game.unguarded || game.level < RAID_LEVEL ? 'defense' : 'invade'))
  const [raid, setRaid] = useState(null)

  if (raid) {
    return (
      <Duel kind="raid" setup={raid.setup} names={[game.nick || t('you'), raid.nick]} onWatch={onWatch}>
        <PixelText>{t(raid.won ? 'raidWonTitle' : 'raidLostTitle')}</PixelText>
        <p>{raid.won ? t(Object.keys(raid.loot).length > 0 ? 'raidWonText' : 'raidWonEmpty') : t('raidLostText').replace('{loss}', THIEF.loss).replace('{hours}', THIEF.hours)}</p>
        <button className="ph-btn" autoFocus title={t('back')} onClick={() => { setRaid(null); state.reload() }}>{t('back')}</button>
      </Duel>
    )
  }
  async function start(nick) {
    const answer = await state.run(() => invade(nick))
    if (answer) setRaid(answer)
  }
  return (
    <>
      <div className="ph-tabs ph-shop-tabs">
        {TABS.map((id) => <button key={id} className="ph-btn" title={t(`tip_${id}`)} aria-pressed={id === tab} onClick={() => setTab(id)}>{t(id)}</button>)}
      </div>
      {tab === 'invade' && <Invade game={game} state={state} onInvade={start} />}
      {tab === 'defense' && <Defense engine={engine} game={game} />}
      {tab === 'raids' && <History state={state} onInvade={start} />}
    </>
  )
}

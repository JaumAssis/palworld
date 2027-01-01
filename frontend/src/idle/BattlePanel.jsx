import { SPECIES } from './balance'
import { LEADERS, ORDER } from './leaderRules'
import { MOVES } from './moves'
import { PAL_NAMES, moveName, useIdleText } from './strings'
import Bar from './Bar'
import Elements from './Elements'
import { LeaderFace } from './LeaderArt'

// O golpe que o líder mandou usar e o botão de esquivar. A barra mostra quanto falta para ele chegar.
function Order({ order, leader, onDodge }) {
  const { t, lang } = useIdleText()
  const { el } = MOVES[order.id]
  return (
    <div className={`ph-order${order.dodged ? ' ph-order-dodged' : ''}`}>
      <LeaderFace id={leader.id} />
      <p role="status"><strong>{leader.name}: {moveName(order.id, lang)}!</strong> <Elements ids={[el]} /></p>
      <button className="ph-btn" disabled={order.dodged} title={t('tipDodge')} onClick={onDodge}>{t(order.dodged ? 'dodged' : 'dodge')}</button>
      <div className="ph-order-time" aria-hidden="true"><div style={{ width: `${(order.left / ORDER.warning) * 100}%` }} /></div>
    </div>
  )
}

// Quadro do alto durante a luta contra um chefe ou um líder.
export default function BattlePanel({ engine, battle, onLeave }) {
  const { t } = useIdleText()
  const { foe, won, left, order, spinning } = battle
  const leader = LEADERS[foe.leader]
  return (
    <div className="ph-panel ph-battle">
      <p><strong>{leader && `${leader.name} ${t('and')} `}{PAL_NAMES[foe.species]} {t('level')} {foe.level}</strong> <Elements ids={SPECIES[foe.species].el} /></p>
      {won
        ? <p role="status">{t(spinning ? 'sphereSpins' : leader ? (battle.spoils.person && battle.spoils.caught === undefined ? 'leaderYields' : 'leaderDown') : foe.group === 'wanted' ? 'wantedDown' : foe.catch ? 'bossDown' : 'raidDown').replace('{name}', leader?.name)}</p>
        : <><Bar label={t('hp')} value={battle.hp} max={battle.maxHp} kind="boss" /><p>{t('timeLeft')}: {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</p></>}
      {order && <Order order={order} leader={leader} onDodge={engine.dodge} />}
      <button className="ph-btn" title={t('tipLeaveBattle')} onClick={onLeave}>{t('leaveBattle')}</button>
    </div>
  )
}

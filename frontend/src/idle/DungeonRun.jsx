import { useState } from 'react'
import { isBossFloor } from './dungeonRules'
import { PAL_NAMES, useIdleText } from './strings'
import { stopwatch } from './clock'
import Bar from './Bar'

// Painel da descida, em cima do mapa: o andar, quantos faltam e o tempo.
export default function DungeonRun({ engine, run }) {
  const { t } = useIdleText()
  const [asking, setAsking] = useState(false)
  const { id, floor, goal, kills, need, time, bosses } = run
  return (
    <div className="ph-panel ph-battle">
      <p><strong>{t(`dungeon_${id}`)}</strong></p>
      <p>{t('floor')} <strong>{floor}</strong> {t('of')} {goal} · {stopwatch(time)}</p>
      {isBossFloor(floor)
        ? bosses.map((boss) => <Bar key={boss.id} label={`${PAL_NAMES[boss.species]} ${t('level')} ${boss.level}`} value={boss.hp} max={boss.max} kind="boss" />)
        : <Bar label={t('defeatedHere')} value={kills} max={need} kind="xp" />}
      {asking ? (
        <div className="ph-ask" role="group" aria-label={t('giveUpAsk')}>
          <p>{t('giveUpAsk')}</p>
          <button className="ph-btn" title={t('tipGiveUp')} onClick={() => engine.leaveDungeon()}>{t('yes')}</button>
          <button className="ph-btn" title={t('keepGoing')} onClick={() => setAsking(false)}>{t('no')}</button>
        </div>
      ) : <button className="ph-btn" title={t('tipGiveUp')} onClick={() => setAsking(true)}>{t('giveUp')}</button>}
    </div>
  )
}

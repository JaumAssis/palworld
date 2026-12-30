import { memo } from 'react'
import { BOSSES, FIRST_CLEAR, FLOORS, SPECIES, coinsOf, countersOf, rarityBonus, underLevel } from './balance'
import { PAL_NAMES, useIdleText } from './strings'
import Elements from './Elements'
import Icon from './Icon'
import PalSprite from './PalSprite'

const duration = (minutes) => (minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`)

const Foe = memo(function Foe({ foe, wait, locked, cleared, chance, pain, low, broke, blocked, onFight }) {
  const { t, num } = useIdleText()
  const { species, level, floor, realm } = foe
  const { el } = SPECIES[species]
  const first = floor && !cleared
  const coins = Math.round(coinsOf(level) * foe.reward * rarityBonus(species) * (first ? FIRST_CLEAR : 1))
  const why = locked ? 'floorLocked' : low ? 'foeLevel' : wait > 0 ? 'foeResting' : broke ? 'noToken' : blocked
  return (
    <div className="ph-card ph-entry ph-foe">
      <PalSprite id={species} size={80} walking={!locked} locked={locked} label={locked ? t('neverSeen') : undefined} />
      <div>
        {floor && <small>{t('floor')} {floor} · {realm}{cleared ? ` · ${t('floorCleared')}` : ''}</small>}
        <strong>{locked ? '???' : PAL_NAMES[species]} {t('level')} {level}</strong>
        <span className="ph-els"><Elements ids={el} /> {t('bring')} <Elements ids={countersOf(el)} /></span>
        <small><Icon name="coin" size={14} alt={t('coins')} /> {num(coins)}{first ? ` (${t('firstClear')})` : ''} · {chance}</small>
        {pain > 1 && !locked && <small className="ph-pain">{t('painTaken')} ×{num(pain)} {t('painTimes')}</small>}
      </div>
      <button className="ph-btn" disabled={Boolean(why)} title={low && !locked ? `${t(why)}: ${level}` : why ? t(why) : `${t('fight')}: ${PAL_NAMES[species]}`} onClick={() => onFight(foe)}>
        <Icon name="swords" size={18} />{low && !locked ? `${t('levelWord')} ${level}` : wait > 0 ? duration(wait) : t('fight')}{!floor && <><Icon name="token" size={16} alt={t('token')} />1</>}
      </button>
    </div>
  )
})

// Janela do Boss (lendários e chefes de raid) e a da Torre (Reinos Selados), conforme o id.
export default function Battles({ id, engine, game, onClose }) {
  const { t } = useIdleText()
  const list = id === 'tower' ? FLOORS : BOSSES
  const blocked = game.dungeon.run ? 'inDungeon' : game.battle ? 'inBattle' : game.hp <= 0 ? 'swapFainted' : undefined
  const chance = (foe) => (foe.catch ? `${t('chanceNow')}: ${Math.round(engine.chanceOf(foe.species, game.sphere, foe.catch) * 100)}%` : `${t('eggChance')}: ${foe.egg * 100}%`)
  function fight(foe) {
    if (engine.fight(id, list.indexOf(foe))) onClose()
  }
  const fighter = game.team.find((pal) => pal.id === game.active)
  const row = (foe) => (
    <Foe key={foe.key} foe={foe} wait={game.waits[foe.key] ?? 0} locked={foe.floor > game.tower + 1} cleared={foe.floor <= game.tower} chance={chance(foe)} broke={!foe.floor && game.tokens < 1} pain={Math.round(underLevel(foe, fighter) * 10) / 10} low={!foe.floor && game.level < foe.level} blocked={blocked} onFight={fight} />
  )
  if (id === 'tower') {
    return (
      <>
        <p className="ph-card">{t('towerRules')}</p>
        <p className="ph-dex-total"><span>{t('floorsDone')}: <b>{game.tower}/{FLOORS.length}</b></span></p>
        {FLOORS.map(row)}
      </>
    )
  }
  return (
    <>
      <p className="ph-card">{t('bossRules')}</p>
      <p className="ph-dex-total"><span><Icon name="token" size={20} /> {t('tokens')}: <b>{game.tokens}</b></span></p>
      {['legendary', 'raid'].map((group) => (
        <section key={group} className="ph-foes">
          <h3 className="ph-group">{t(`group_${group}`)}</h3>
          <p className="ph-note">{t(`${group}Rules`)}</p>
          {BOSSES.filter((foe) => foe.group === group).map(row)}
        </section>
      ))}
    </>
  )
}

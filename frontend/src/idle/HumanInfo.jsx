import { useState } from 'react'
import { DEFENDER, DEFENDERS_MAX } from './peopleRules'
import { TEAM_MAX } from './engine'
import { lifeOf } from './gearRules'
import { spaceOf } from './storageRules'
import { xpToNext } from './balance'
import { palName, useIdleText } from './strings'
import Bar from './Bar'
import { Stats, ZoomSprite } from './PalSheet'
import { bornOf, valueOf } from './marketRules'
import { Coins, Quality } from './SellPals'

// Ficha de um humano capturado. Ele não luta: vai para o time ganhar XP e para a defesa da base, com a passiva Defensor.
export default function HumanInfo({ engine, game, pal, inTeam, teamLocked, onZoom }) {
  const { t } = useIdleText()
  const [sure, setSure] = useState(false)
  const noRoom = game.box.length >= spaceOf(game, 'box')
  const camping = Object.values(game.camps).some(({ pals }) => pals.includes(pal.id))
  const full = game.team.length >= TEAM_MAX
  return (
    <>
      <section className="ph-card ph-pal-head">
        <ZoomSprite pal={pal} still={pal.hp <= 0} onZoom={onZoom} />
        <div>
          <strong>{palName(pal)} {t('level')} {pal.level}</strong>
          <small>{t('humanKind')}</small>
          <p className="ph-worth" title={t('npcPaysHint')}><Quality pal={pal} /> {t('bornAt').replace('{n}', bornOf(pal))} · {t('npcPays')}: <Coins value={valueOf(pal)} /></p>
          <Bar label={t('hp')} value={pal.hp} max={lifeOf(pal, game.bonus)} kind="hp" />
          <Bar label={t('xp')} value={pal.xp} max={xpToNext(pal.level)} kind="xp" />
        </div>
        <span className="ph-pal-actions">
          {inTeam
            ? !teamLocked && <button className="ph-btn" disabled={noRoom} title={t(noRoom ? 'storageFull' : 'tipStore')} onClick={() => engine.store(pal.id)}>{t('toDeposit')}</button>
            : (
              <>
                <button className="ph-btn" disabled={camping} title={t(camping ? 'atCamp' : pal.kept ? 'tipToBox' : 'tipToCollection')} onClick={() => engine.collect(pal.id, !pal.kept)}>{t(pal.kept ? 'toBox' : 'toCollection')}</button>
                <button className="ph-btn" disabled={teamLocked || full || camping} title={t(camping ? 'atCamp' : teamLocked ? 'teamAtChest' : full ? 'teamFull' : 'toTeam')} onClick={() => engine.recruit(pal.id)}>{t('toTeam')}</button>
                <button className="ph-btn" disabled={camping} title={t(camping ? 'atCamp' : 'tipDismiss')} onClick={() => (sure ? engine.dismiss(pal.id) : setSure(true))}>{t(sure ? 'dismissSure' : 'dismiss')}</button>
              </>
            )}
        </span>
      </section>
      <section className="ph-card">
        <h3>{t('passives')}: {t('defender')}</h3>
        <p>{t('defenderText').replace('{n}', DEFENDER).replace('{max}', DEFENDERS_MAX)}</p>
        <p className="ph-note">{t('humanNote')}</p>
      </section>
      <Stats pal={pal} game={game} />
    </>
  )
}

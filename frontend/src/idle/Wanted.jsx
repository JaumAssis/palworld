import { useState } from 'react'
import { SPECIES, coinsOf, countersOf, rarityBonus, underLevel } from './balance'
import { BOUNTY, WANTED_KINDS, WANTED_LEVELS, wantedFoe } from './wantedRules'
import { giftText } from './giftText'
import { PAL_NAMES, useIdleText } from './strings'
import Elements from './Elements'
import GiftArt from './GiftArt'
import Icon from './Icon'
import PalSprite from './PalSprite'

// O cartaz de um procurado: o do dia (grade 0) ou o chefão da semana (1), no nível que a pessoa escolher entre os que já alcançou.
function Poster({ grade, game, fighter, blocked, onFight }) {
  const { t, num } = useIdleText()
  const top = WANTED_LEVELS.findLastIndex((level) => level <= game.level)
  const [rank, setRank] = useState(Math.max(0, top))
  const foe = wantedFoe(rank, grade, game.wantedNow[grade])
  const { species, level } = foe
  const { el } = SPECIES[species]
  const done = game.wantedDone[grade]
  const pain = Math.round(underLevel(foe, fighter) * 10) / 10
  const why = game.level < level ? 'foeLevel' : done ? (grade === 1 ? 'wantedWeek' : 'wantedDay') : blocked
  const reason = why && `${t(why)}${why === 'foeLevel' ? `: ${level}` : ''}`
  return (
    <article className={`ph-card ph-poster${done ? ' ph-lair-done' : ''}`}>
      <h3>{t(`wanted_${WANTED_KINDS[grade]}`)}</h3>
      <div className="ph-poster-art"><PalSprite id={species} kind="predator" size={160} walking={!done} /></div>
      <strong>{PAL_NAMES[species]}</strong>
      <span className="ph-els"><Elements ids={el} /> {t('bring')} <Elements ids={countersOf(el)} /></span>
      <label className="ph-select">{t('wantedLevel')}
        <select value={rank} title={t('tipWantedLevel')} disabled={top < 0} onChange={(e) => setRank(Number(e.target.value))}>
          {WANTED_LEVELS.slice(0, Math.max(1, top + 1)).map((one, n) => <option key={one} value={n}>{t('level')} {num(one)}</option>)}
        </select>
      </label>
      <small><Icon name="coin" size={14} alt={t('coins')} /> {num(Math.round(coinsOf(level) * foe.reward * rarityBonus(species)))} · {foe.seconds / 60} min</small>
      {pain > 1 && <small className="ph-pain">{t('painTaken')} ×{num(pain)} {t('painTimes')}</small>}
      <ul className="ph-leader-prizes" aria-label={t('rewards')}>
        {foe.prizes.map((item) => <li key={item.kind} title={giftText(item, t)}><GiftArt item={item} /><span>{giftText(item, t)}</span></li>)}
        <li><Icon name="wanted" size={36} /><span>{t('bounty')}, {BOUNTY.hours[grade]} {t('hours')}</span></li>
      </ul>
      {why && <p className="ph-note" role="status">{reason}</p>}
      <button className="ph-btn" disabled={Boolean(why)} title={reason ?? `${t('fight')}: ${PAL_NAMES[species]}`} onClick={() => onFight(rank, grade)}><Icon name="swords" size={18} />{t('fight')} ({t('levelWord')} {num(level)})</button>
    </article>
  )
}

// Janela dos Procurados. Quem é o procurado muda por dia e por semana, igual para todos.
export default function Wanted({ game, onRoom }) {
  const { t } = useIdleText()
  const blocked = game.dungeon.run ? 'inDungeon' : game.battle ? 'inBattle' : game.hp <= 0 ? 'swapFainted' : undefined
  const fighter = game.team.find((pal) => pal.id === game.active)
  return (
    <>
      <p className="ph-card">{t('wantedRules')}</p>
      <p className="ph-card">{t('bountyRules').replace('{coins}', BOUNTY.coins).replace('{loot}', BOUNTY.loot).replace('{max}', BOUNTY.max)}</p>
      <div className="ph-posters">
        {WANTED_KINDS.map((kind, grade) => <Poster key={`${kind} ${game.wantedNow[grade]}`} grade={grade} game={game} fighter={fighter} blocked={blocked} onFight={(n, one) => onRoom({ which: 'wanted', n, grade: one })} />)}
      </div>
    </>
  )
}

import { memo, useState } from 'react'
import { FIRST_CLEAR, SPECIES, coinsOf, countersOf, rarityBonus, underLevel } from './balance'
import { GRADES, GUEST_CATCH, KEYS, LEADERS, LEADER_FOES, ORDER, keysOf, lockOf } from './leaderRules'
import { MOVES } from './moves'
import { duration } from './duration'
import { giftText } from './giftText'
import { PAL_NAMES, useIdleText } from './strings'
import Elements from './Elements'
import GiftArt from './GiftArt'
import Icon from './Icon'
import { LeaderFace, LeaderKey } from './LeaderArt'
import Mystery from './Mystery'
import PalSprite from './PalSprite'
import TrainerSprite from './TrainerSprite'

const LOCKS = { keys: 'leaderNeedsKeys', before: 'leaderBefore', grade: 'leaderGrade' }

// all são todos os líderes vencidos; waits, os minutos que faltam em cada dificuldade, e chances, a de capturar em cada uma, em texto para o memo valer. home: já está na base.
const Leader = memo(function Leader({ n, all, waits, chances, home, level, fighter, blocked, onFight }) {
  const { t, num } = useIdleText()
  const { id, name, species, trainer, look } = LEADERS[n]
  const won = all[id] ?? 0
  const [grade, setGrade] = useState(() => Math.min(won, LEADER_FOES[n].length - 1))
  const wait = Number(waits.split(' ')[grade])
  const closed = lockOf(all, n, grade)
  const foe = LEADER_FOES[n][grade]
  const { el } = SPECIES[species]
  const first = won <= grade
  const coins = Math.round(coinsOf(foe.level) * foe.reward * rarityBonus(species) * (first ? FIRST_CLEAR : 1))
  const low = level < foe.level
  const lock = LOCKS[closed]
  const why = lock ?? (low ? 'foeLevel' : wait > 0 ? 'foeResting' : blocked)
  const pain = Math.round(underLevel(foe, { level: fighter }) * 10) / 10
  const pair = `${name} ${t('and')} ${PAL_NAMES[species]}`
  const orderElements = [...new Set(foe.orders.map((move) => MOVES[move].el))]
  return (
    <article className={`ph-card ph-leader${won > 0 ? ' ph-lair-done' : ''}`}>
      <header>
        <LeaderFace id={id} size={96} />
        <div>
          <strong>{pair}</strong>
          <small>{t(`leader_${id}`)}</small>
          <span className="ph-els"><Elements ids={el} /> {t('bring')} <Elements ids={countersOf(el)} /></span>
        </div>
        {n < KEYS
          ? <div className="ph-leader-pair"><TrainerSprite trainer={trainer} look={look} size={96} dir="right" /><PalSprite id={species} size={96} walking={!lock} /></div>
          : <Mystery label={`${pair}: ${t('mystery')}`} width={168} height={96} />}
      </header>
      <div className="ph-sorts" role="group" aria-label={t('leaderGrades')}>
        {LEADER_FOES[n].map((_, one) => (
          <button key={GRADES[one]} className="ph-btn" aria-pressed={grade === one} title={`${t('tipGrade')}: ${t(`grade_of_${GRADES[one]}`)}`} onClick={() => setGrade(one)}>{t(`grade_of_${GRADES[one]}`)}{won > one ? ' ✓' : ''}</button>
        ))}
      </div>
      <p className="ph-els">{t('ordersOf')} <Elements ids={orderElements} /></p>
      <small><Icon name="coin" size={14} alt={t('coins')} /> {num(coins)}{first ? ` (${t('firstClear')})` : ''}</small>
      <small className={home ? 'ph-friend-ok' : undefined}>{home ? t('guestHome') : `${t('guestChance')}: ${chances.split(' ')[grade]}%`}</small>
      {pain > 1 && <small className="ph-pain">{t('painTaken')} ×{num(pain)} {t('painTimes')}</small>}
      {first && (
        <ul className="ph-leader-prizes" aria-label={t('firstPrizes')}>
          {foe.prizes.map((item) => <li key={`${item.kind}${item.id ?? ''}`} title={giftText(item, t)}><GiftArt item={item} /><span>{giftText(item, t)}</span></li>)}
        </ul>
      )}
      <button className="ph-btn" disabled={Boolean(why)} title={why ? `${t(why)}${why === 'foeLevel' ? `: ${foe.level}` : ''}`.replace('{name}', closed === 'before' ? LEADERS[n - 1].name : name) : `${t('fight')}: ${pair}`} onClick={() => onFight(n, grade)}>
        <Icon name="swords" size={18} />{!lock && wait > 0 ? duration(wait) : `${t('fight')} (${t('levelWord')} ${foe.level})`}
      </button>
      {lock && <p className="ph-note">{t(lock).replace('{name}', closed === 'before' ? LEADERS[n - 1].name : name)}</p>}
    </article>
  )
})

// Janela dos Líderes: as chaves já ganhas e os nove, na ordem.
export default function Leaders({ engine, game, onRoom }) {
  const { t, num } = useIdleText()
  const blocked = game.dungeon.run ? 'inDungeon' : game.battle ? 'inBattle' : game.hp <= 0 ? 'swapFainted' : undefined
  const fighter = game.team.find((pal) => pal.id === game.active)
  const won = game.leaders
  const fight = (n, grade) => onRoom({ which: 'leaders', n, grade })
  return (
    <>
      <p className="ph-card">{t('leaderRules')}</p>
      <p className="ph-card">{t('guestRules')}</p>
      <p className="ph-card">{t('orderRules').replace('{n}', ORDER.warning)}</p>
      <section className="ph-card">
        <strong>{t('leaderKeys')}: {keysOf(won)}/{KEYS}</strong>
        <div className="ph-keys">{LEADERS.slice(0, KEYS).map(({ id }) => <LeaderKey key={id} id={id} missing={!won[id]} />)}</div>
      </section>
      <div className="ph-leaders">
        {LEADERS.map(({ id }, n) => (
          <Leader
            key={id} n={n} all={won} level={game.level} fighter={fighter.level} blocked={blocked} onFight={fight}
            home={Boolean(game.guests[id])} chances={LEADER_FOES[n].map(({ species }, grade) => num(Math.round(engine.chanceOf(species, game.sphere, GUEST_CATCH[grade]) * 1000) / 10)).join(' ')}
            waits={LEADER_FOES[n].map(({ key }) => game.waits[key] ?? 0).join(' ')}
          />
        ))}
      </div>
    </>
  )
}

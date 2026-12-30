import { RANKS, rankOf } from './arenaRules'
import { useIdleText } from './strings'
import TierIcon from './TierIcon'

// O emblema de um tier, grande, com raios na cor dele.
export const Emblem = ({ tier }) => <span className="ph-emblem" data-tier={RANKS[tier].id}><TierIcon tier={tier} size={144} /></span>

// Quanto falta para o próximo tier.
export function Progress({ rating }) {
  const { t, num } = useIdleText()
  const tier = rankOf(rating)
  const { at } = RANKS[tier]
  const next = RANKS[tier + 1]
  return (
    <div className="ph-progress">
      <span className="ph-duel-life" role="img" aria-label={`${num(rating)} ${t('points')}`}><b style={{ width: `${next ? ((rating - at) / (next.at - at)) * 100 : 100}%` }} /></span>
      <small><b>{num(rating)}{next && ` / ${num(next.at)}`}</b>{next && <span>{t('toNextRank').replace('{n}', num(next.at - rating)).replace('{tier}', t(`rank_${next.id}`))}</span>}</small>
    </div>
  )
}

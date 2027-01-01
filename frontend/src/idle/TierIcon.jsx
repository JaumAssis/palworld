import { memo } from 'react'
import { RANKS } from './arenaRules'
import { useIdleText } from './strings'
import tiersUrl from './raid/tiers.png' // gerado por scripts/palidle_tiers.py

// Emblema de um tier do PvP. tier é a posição dele em RANKS.
export default memo(function TierIcon({ tier, size = 48 }) {
  const { t } = useIdleText()
  const name = t(`rank_${RANKS[tier].id}`)
  return <span className={`ph-tier${size < 48 ? ' ph-tier-small' : ''}`} role="img" title={name} aria-label={name} style={{ width: size, height: size, backgroundImage: `url(${tiersUrl})`, backgroundSize: `${size * RANKS.length}px ${size}px`, backgroundPosition: `${-tier * size}px 0` }} />
})

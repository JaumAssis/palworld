import { memo } from 'react'
import { TIER_MAX } from './blessRules'
import { useIdleText } from './strings'

export default memo(function Stars({ tier, max = TIER_MAX }) {
  const { t } = useIdleText()
  return <span className="ph-stars" role="img" aria-label={`${tier} ${t(tier === 1 ? 'starOne' : 'starMany')}`}>{'★'.repeat(tier)}<i>{'★'.repeat(max - tier)}</i></span>
})

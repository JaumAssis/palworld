import { memo } from 'react'
import { useIdleText } from './strings'

export default memo(function Bar({ label, value, max, kind }) {
  const { num } = useIdleText()
  return (
    <div className={`ph-bar ph-bar-${kind}`}>
      <div style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
      <span>{num(value)} / {num(max)} {label}</span>
    </div>
  )
})

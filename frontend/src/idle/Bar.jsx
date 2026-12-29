export default function Bar({ label, value, max, kind }) {
  return (
    <div className={`ph-bar ph-bar-${kind}`}>
      <div style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
      <span>{value} / {max} {label}</span>
    </div>
  )
}

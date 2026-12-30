import { useIdleText } from './strings'

export default function Badge({ count, label = 'unread' }) {
  const { t } = useIdleText()
  return count > 0 && <b className="ph-badge">+{Math.min(99, count)}<span className="ph-sr"> {t(label)}</span></b>
}

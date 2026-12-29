import { useIdleText } from './strings'

export default function Badge({ count }) {
  const { t } = useIdleText()
  return count > 0 && <b className="ph-badge">+{Math.min(99, count)}<span className="ph-sr"> {t('unread')}</span></b>
}

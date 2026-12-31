import { DRAFT_REPEATS } from './colosseumRules'
import { useIdleText } from './strings'
import Icon from './Icon'
import PixelText from './PixelText'

// O fim de uma partida da Arena: a luta já fechou.
export default function DraftResult({ fight: { won, change, points, counts, foe }, onClose }) {
  const { t, num } = useIdleText()
  return (
    <div className="ph-panel ph-window ph-window-gift ph-duel-result" role="dialog" aria-label={`${t(won ? 'wonAgainst' : 'lostAgainst')} ${foe}`}>
      <div className={`ph-outcome${won ? ' ph-outcome-won' : ''}`} data-tier="gold">
        <PixelText>{t(won ? 'duelWon' : 'duelLost')}</PixelText>
        <span>{t('against')} <b>{foe}</b></span>
        <Icon name="colosseum" size={56} />
        <p><b className={change < 0 ? 'ph-pain' : 'ph-friend-ok'}>{change > 0 ? `+${change}` : change}</b> {t('points')}</p>
        <p>{t('draftTotal')}: <b>{num(points)}</b></p>
        {!counts && <p className="ph-note">{t('draftNoPoints').replace('{n}', DRAFT_REPEATS)}</p>}
        <button className="ph-btn" autoFocus title={t('close')} onClick={onClose}>{t('keepPlaying')}</button>
      </div>
    </div>
  )
}

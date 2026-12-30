import { useEffect } from 'react'
import { RANKS, rankOf } from './arenaRules'
import { useSettings } from './preferences'
import { useIdleText } from './strings'
import { Emblem, Progress } from './Tier'
import Icon from './Icon'
import PixelText from './PixelText'

const AUTO_CLOSE = 10000 // com a fila automática, o resultado sai sozinho
const signed = (n) => (n > 0 ? `+${n}` : String(n))

// O fim de uma partida do PvP que passou na tela: a luta já fechou.
export default function DuelResult({ fight: { won, change, rating, counts, foe }, onClose }) {
  const { t } = useIdleText()
  const { duelAuto } = useSettings()
  const [before, now] = [rankOf(rating - change), rankOf(rating)]
  useEffect(() => {
    if (!duelAuto) return undefined
    const timer = setTimeout(onClose, AUTO_CLOSE)
    return () => clearTimeout(timer)
  }, [duelAuto, onClose])
  return (
    <div className="ph-panel ph-window ph-window-gift ph-duel-result" role="dialog" aria-label={`${t(won ? 'wonAgainst' : 'lostAgainst')} ${foe}`}>
      <div className={`ph-outcome${won ? ' ph-outcome-won' : ''}`} data-tier={RANKS[now].id}>
        <PixelText>{t(won ? 'duelWon' : 'duelLost')}</PixelText>
        <span>{t('against')} <b>{foe}</b></span>
        <Emblem tier={now} />
        <strong>{t(`rank_${RANKS[now].id}`)}</strong>
        <p><b className={change < 0 ? 'ph-pain' : 'ph-friend-ok'}>{signed(change)}</b> {t('points')}</p>
        <Progress rating={rating} />
        {now !== before && <p className="ph-outcome-tier">{t(now > before ? 'rankUp' : 'rankDown')}</p>}
        {!counts && <p className="ph-note">{t('duelNoPoints')}</p>}
        <button className="ph-btn" autoFocus title={t('close')} onClick={onClose}>{t('keepPlaying')}</button>
        {duelAuto && <small>{t('autoGoesOn')}</small>}
      </div>
    </div>
  )
}

// A partida que foi sem tela: um aviso no celular, que some sozinho.
export function DuelNews({ news: { won, change, foe }, onOpen }) {
  const { t } = useIdleText()
  return (
    <button className={`ph-duel-news${won ? ' ph-duel-news-won' : ''}`} title={t('tip_pvp')} onClick={onOpen}>
      <Icon name="pvp" size={28} />
      <span role="status">{t(won ? 'wonAgainst' : 'lostAgainst')} <strong>{foe}</strong><b>{signed(change)} {t('points')}</b></span>
    </button>
  )
}

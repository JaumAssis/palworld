import { timeLeft } from './duration'
import { useIdleText } from './strings'
import Badge from './Badge'
import Icon from './Icon'

// O botão do alto da tela: abre a janela que explica o voto (Vote.jsx), de onde se vai ao IdleHub.
export default function VoteLink({ wait, count, open, onOpen }) {
  const { t } = useIdleText()
  const label = [wait > 0 ? t('voteAgain').replace('{time}', timeLeft(wait)) : t('tipVote'), count > 0 && t('voteHalf')].filter(Boolean).join(' ')
  return (
    <button className={`ph-chip ph-gift ph-vote${wait > 0 ? '' : ' ph-gift-ready'}`} title={label} aria-label={`${t('vote')}. ${label}`} aria-pressed={open} onClick={onOpen}>
      <Icon name="orb" size={27} /><span>{wait > 0 ? timeLeft(wait) : t('vote')}</span><Badge count={wait > 0 ? 0 : 1} label="voteReady" />
    </button>
  )
}

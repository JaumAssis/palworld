import { VOTE } from './links'
import { timeLeft } from './duration'
import { useIdleText } from './strings'
import Badge from './Badge'
import Icon from './Icon'

// Abre a votação no IdleHub, em outra aba. Só o nickname vai junto. O prêmio chega pelo servidor (backend/idle/idlehub.js).
export default function VoteLink({ nick, wait, count }) {
  const { t } = useIdleText()
  const label = [wait > 0 ? t('voteAgain').replace('{time}', timeLeft(wait)) : t('tipVote'), count > 0 && t('voteHalf'), t('voteNick')].filter(Boolean).join(' ')
  return (
    <a className={`ph-chip ph-gift ph-vote${wait > 0 ? '' : ' ph-gift-ready'}`} href={`${VOTE}${encodeURIComponent(nick)}`} target="_blank" rel="noopener noreferrer" title={label} aria-label={`${t('vote')}. ${label}`}>
      <Icon name="orb" size={27} /><span>{wait > 0 ? timeLeft(wait) : t('vote')}</span><Badge count={wait > 0 ? 0 : 1} label="voteReady" />
    </a>
  )
}

import { VOTE } from './links'
import { loadVotes } from './social'
import { useServer } from './useServer'
import { timeLeft } from './duration'
import { useIdleText } from './strings'
import Icon from './Icon'

const NEEDED = 2 // votos para cada Orbe: VOTES_NEEDED, em backend/idle/idlehub.js

// O que a pessoa já votou e ganhou. Quem usa troca a key quando chega um voto, para buscar de novo.
function Totals() {
  const { t, num } = useIdleText()
  const { data, error } = useServer(loadVotes)
  const total = (key) => (data ? num(data[key]) : error ? '-' : '…')
  return (
    <dl className="ph-vote-totals">
      <div className="ph-card"><dt>{t('votesTotal')}</dt><dd>{total('votes')}</dd></div>
      <div className="ph-card"><dt>{t('orbsTotal')}</dt><dd><Icon name="orb" size={18} /> {total('orbs')}</dd></div>
    </dl>
  )
}

// Vote e Ganhe: o que o voto dá, quanto falta e como se faz. Só o nickname vai para o IdleHub, e só ao clicar em votar.
export default function Vote({ game: { nick, voteWait, voteCount } }) {
  const { t } = useIdleText()
  const left = NEEDED - voteCount
  return (
    <div className="ph-votes">
      <p>{t('voteLead')}</p>
      <div className="ph-card ph-vote-prize"><Icon name="orb" size={45} /><strong>1</strong><p>{t('voteRule')}</p></div>
      <p className="ph-card ph-vote-dots" role="status">
        {Array.from({ length: NEEDED }, (_, n) => <i key={n} data-on={n < voteCount || undefined} aria-hidden="true" />)}
        <span>{t(left === 1 ? 'voteLeftOne' : 'voteLeft').replace('{n}', left)}</span>
      </p>
      <p className="ph-card ph-vote-next">{voteWait > 0 ? <>{t('voteNext')} <b>{timeLeft(voteWait)}</b></> : <b className="ph-friend-ok">{t('voteNow')}</b>}</p>
      <a className="ph-btn ph-vote-go" href={`${VOTE}${encodeURIComponent(nick)}`} target="_blank" rel="noopener noreferrer" title={t('voteNick')}>{t('voteGo')}</a>
      <Totals key={`${voteCount} ${voteWait > 0}`} />
      <small>{t('voteDays')}</small>
      <h3 className="ph-group">{t('voteHow')}</h3>
      <ol>
        <li>{t('voteStep1')}</li>
        <li>{t('voteStep2')} <b>{nick}</b>. {t('voteStep2b')}</li>
        <li>{t('voteStep3')}</li>
      </ol>
      <p className="ph-note">{t('voteGoogle')}</p>
    </div>
  )
}

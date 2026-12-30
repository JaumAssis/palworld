import { giftText } from './giftText'
import { useIdleText } from './strings'
import Bar from './Bar'
import GiftArt from './GiftArt'
import Icon from './Icon'

const span = (minutes) => {
  const hours = Math.floor(minutes / 60)
  return hours >= 24 ? `${Math.floor(hours / 24)} d ${hours % 24} h` : `${hours} h ${minutes % 60} min`
}

// Missões do dia e da semana. O prêmio é resgatado aqui; se a pessoa esquecer, chega sozinho na virada.
export default function Missions({ engine, game }) {
  const { t, num } = useIdleText()
  const { list, left, full } = game.quests
  return (
    <>
      <p className="ph-card ph-tokens"><Icon name="token" size={30} /><span>{t('tokens')}: <strong>{game.tokens}</strong><small>{t('tokensHint')}</small></span></p>
      {['daily', 'weekly'].map((group) => (
        <section key={group} className="ph-foes">
          <h3 className="ph-group">{t(`missions_${group}`)}</h3>
          <p className="ph-note">{t('renews')} {span(left[group])}</p>
          {list.filter((mission) => mission.group === group).map(({ id, kind, goal, hard, count, claimed, reward }) => {
            const crowded = full && reward.some((item) => item.kind === 'egg')
            const ready = count >= goal && !claimed && !crowded
            const text = t(`mission_${kind}`).replace('{n}', goal.toLocaleString(t('locale')))
            const prize = reward.map((item) => giftText(item.kind === 'coins' ? { ...item, amount: num(item.amount) } : item, t)).join(' + ')
            return (
              <div key={id} className={`ph-card ph-mission${hard ? ' ph-mission-hard' : ''}${claimed ? ' ph-mission-done' : ''}`}>
                <strong>{text}{hard && <em>{t('hardest')}</em>}</strong>
                <button className="ph-btn" disabled={!ready} title={t(claimed ? 'claimed' : ready ? 'tipClaim' : crowded ? 'eggNoRoom' : 'notReady')} onClick={() => engine.claim(id)}>{t(claimed ? 'claimed' : 'claim')}</button>
                <Bar label="" value={count} max={goal} kind="xp" />
                <small className="ph-prize">{reward.map((item, n) => <GiftArt key={n} item={item} />)} {prize}</small>
              </div>
            )
          })}
        </section>
      ))}
    </>
  )
}

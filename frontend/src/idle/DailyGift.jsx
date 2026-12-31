import { GIFT_DAYS, rewardOf } from './missionRules'
import { giftText } from './giftText'
import { useIdleText } from './strings'
import { span } from './clock'
import GiftArt from './GiftArt'
import Icon from './Icon'

// O presente de cada dia: sete em sequência, e depois recomeça. Quem falta um dia continua de onde parou.
export default function DailyGift({ engine, game }) {
  const { t, num } = useIdleText()
  const { done, ready } = game.gift
  return (
    <>
      <p className="ph-card ph-tokens"><Icon name="gift" size={54} /><span>{t('dailyGiftText')}<small role="status">{ready ? t('dailyGiftReady') : `${t('dailyGiftNext')} ${span(game.quests.left.daily)}`}</small></span></p>
      <ol className="ph-gift-days">
        {GIFT_DAYS.map((day, n) => {
          const today = ready && n === done
          const state = n < done ? 'claimed' : today ? 'giftToday' : 'giftSoon'
          return (
            <li key={n} className={`ph-card${n < done ? ' ph-gift-done' : ''}${today ? ' ph-gift-today' : ''}`} aria-current={today || undefined}>
              <strong>{t('giftDay')} {n + 1}</strong>
              <ul>
                {rewardOf(day, game.level).map((item, i) => (
                  <li key={i}><GiftArt item={item} /><span>{giftText(item.kind === 'coins' ? { ...item, amount: num(item.amount) } : item, t)}</span></li>
                ))}
              </ul>
              {today
                ? <button className="ph-btn ph-gift-take" title={t('tipGiftTake')} onClick={engine.takeGift}>{t('giftTake')}</button>
                : <small>{t(state)}</small>}
            </li>
          )
        })}
      </ol>
    </>
  )
}

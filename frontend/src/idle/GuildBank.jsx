import { useState } from 'react'
import { timeLeft } from './duration'
import { BANK, BANK_COINS, BANK_DAY, BANK_DAYS, BANK_GIFTS, BANK_XP } from './guildWarRules'
import { useIdleText } from './strings'
import Bar from './Bar'
import Icon from './Icon'

const agoText = (minutes, t) => (minutes < 1 ? t('agoNow') : t('agoTime').replace('{time}', minutes < 2880 ? timeLeft(minutes * 60) : `${Math.floor(minutes / 1440)} d`))

// O cofre: os membros juntam pontos, com Orbes ou moedas, e, quando enche, a guilda inteira ganha XP a mais. Doar pede confirmação, porque nada volta. given: pontos que a pessoa já deu hoje.
export default function GuildBank({ game, bank, given, boostLeft, busy, onDonate }) {
  const { t, num } = useIdleText()
  const left = BANK - bank.orbs
  const today = Math.max(0, BANK_DAY - given)
  const top = Math.max(1, Math.min(left, today)) // o máximo que dá para escolher
  const [pay, setPay] = useState('orb')
  const coins = pay === 'coin'
  const have = coins ? Math.floor(game.coins / BANK_COINS) : game.orbs // em pontos
  const costOf = (points) => num(coins ? points * BANK_COINS : points)
  const [wanted, setWanted] = useState(BANK_GIFTS[0])
  const [asking, setAsking] = useState(false)
  const points = Math.min(wanted, top)
  const why = today < 1 ? 'guild_bankDay' : have < points ? (coins ? 'market_poor' : 'guild_orbs') : null
  const choose = (n) => {
    setWanted(Math.min(top, Math.max(1, Math.floor(n) || 1)))
    setAsking(false)
  }
  async function give() {
    setAsking(false)
    await onDonate(points, coins)
  }
  return (
    <>
      <section className={`ph-card ph-war-hero${boostLeft > 0 ? ' ph-war-on' : ''}`}>
        <Icon name="orb" size={72} />
        <div>
          <small>{t(boostLeft > 0 ? 'boostOn' : 'boostOff')}</small>
          <strong>{boostLeft > 0 ? timeLeft(boostLeft) : t('boostWaits')}</strong>
          <p>{t('boostText').replace('{xp}', BANK_XP).replace('{days}', BANK_DAYS)}</p>
          {boostLeft > 0 && bank.banker && <p>{t('boostBy')} <b>{bank.banker}</b></p>}
        </div>
      </section>
      <section className="ph-card ph-bank">
        <header className="ph-pvp-head"><h3>{t('guildBank')} <small>{t('bankNth').replace('{n}', num(bank.banks + 1))}</small></h3><span><Icon name="orb" size={18} /> <b>{num(bank.orbs)}</b> / {num(BANK)}</span></header>
        <Bar label={t('bankPoints')} value={bank.orbs} max={BANK} kind="xp" />
        <p>{t('bankLeft').replace('{n}', num(left)).replace('{days}', BANK_DAYS)}</p>
        <p>{t('bankToday').replace('{n}', num(given)).replace('{max}', num(BANK_DAY))}</p>
        <div className="ph-sorts" role="group" aria-label={t('bankPay')}>
          {[['orb', 'orbs', t('bankOrb')], ['coin', 'coins', t('bankCoin').replace('{n}', num(BANK_COINS))]].map(([id, label, price]) => (
            <button key={id} type="button" className="ph-btn" aria-pressed={pay === id} title={price} onClick={() => { setPay(id); setAsking(false) }}><Icon name={id} size={16} /> {t(label)}</button>
          ))}
          <small>{coins ? t('bankCoin').replace('{n}', num(BANK_COINS)) : t('bankOrb')}</small>
        </div>
        <div className="ph-sorts" role="group" aria-label={t('bankAmount')}>
          {BANK_GIFTS.filter((n) => n <= top).map((n) => <button key={n} type="button" className="ph-btn" aria-pressed={points === n} title={t('tipBankPick').replace('{n}', n)} onClick={() => choose(n)}>{n}</button>)}
          {left <= today && <button type="button" className="ph-btn" aria-pressed={points === left} title={t('tipBankPick').replace('{n}', left)} onClick={() => choose(left)}>{t('bankFill')} {num(left)}</button>}
        </div>
        <div className="ph-bank-give">
          <button type="button" className="ph-btn ph-icon-btn" disabled={points <= 1} title={t('less')} aria-label={t('less')} onClick={() => choose(points - 1)}>−</button>
          <input type="number" min="1" max={top} value={points} aria-label={t('bankAmount')} onChange={(e) => choose(Number(e.target.value))} />
          <button type="button" className="ph-btn ph-icon-btn" disabled={points >= top} title={t('more_')} aria-label={t('more_')} onClick={() => choose(points + 1)}>+</button>
          <small>{t('bankMine').replace('{n}', num(coins ? game.coins : game.orbs)).replace('{max}', num(Math.min(left, today, have)))}</small>
          {asking ? (
            <span className="ph-friend-ask">
              <span>{t('bankAsk').replace('{n}', `${costOf(points)} ${t(coins ? 'coins' : 'orbs')}`)}</span>
              <button type="button" className="ph-btn" disabled={busy} title={t('tipBankGive')} onClick={give}>{t('yes')}</button>
              <button type="button" className="ph-btn" title={t('sacCancel')} onClick={() => setAsking(false)}>{t('no')}</button>
            </span>
          ) : <button type="button" className="ph-btn" disabled={busy || Boolean(why)} title={t(why ?? 'tipBankGive')} onClick={() => setAsking(true)}>{t('donate')} <Icon name={pay} size={16} /> {costOf(points)}</button>}
        </div>
        <small>{t('bankNote')}</small>
      </section>
      <section className="ph-card">
        <h3>{t('bankDonors')}</h3>
        {bank.donors.length === 0 ? <p>{t('bankNobody')}</p> : (
          <ol className="ph-bank-list">{bank.donors.map(({ nick, amount }, n) => <li key={`${nick}${n}`}><b>{n + 1}</b><strong>{nick}</strong><span>{num(amount)} {t('bankPoints')}</span></li>)}</ol>
        )}
      </section>
      {bank.history.length > 0 && (
        <section className="ph-card">
          <h3>{t('bankHistory')}</h3>
          <ul className="ph-bank-list">
            {bank.history.map(({ id, nick, amount, coins: paid, full, minutes }) => (
              <li key={id} className={full ? 'ph-bank-full' : undefined}><strong>{nick}</strong><span>{full ? t('bankFull').replace('{days}', BANK_DAYS) : null} <Icon name={paid ? 'coin' : 'orb'} size={14} /> {num(paid ? amount * BANK_COINS : amount)}</span><small>{agoText(minutes, t)}</small></li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

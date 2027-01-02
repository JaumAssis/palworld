import { useState } from 'react'
import { useIdleText } from './strings'
import Icon from './Icon'

const ICONS = { orbs: 'orb', doge: 'doge' }

// Gasta uma moeda rara: o primeiro clique pergunta, o segundo compra. coin: orbs ou doge; has: quantos a pessoa tem; why: outro motivo para não dar.
// Quem usa troca a key quando o item muda, para a pergunta recomeçar.
export default function OrbBuy({ name, coin = 'orbs', cost, has, why, onBuy }) {
  const { t, num } = useIdleText()
  const [sure, setSure] = useState(false)
  const short = has < cost ? t(`short_${coin}`).replace('{n}', num(cost - has)) : null
  const blocked = why ?? short
  const label = blocked ?? `${t(sure ? 'skinSure' : 'buy')}: ${name}, ${num(cost)} ${t(coin)}`
  const click = () => {
    if (sure) onBuy()
    setSure(!sure)
  }
  return (
    <span className="ph-orb-buy">
      <button className="ph-btn" disabled={Boolean(blocked)} title={label} onClick={click}>{t(sure ? 'skinSure' : 'buy')} <Icon name={ICONS[coin]} size={18} /> {num(cost)}</button>
      {blocked && <small>{blocked}</small>}
    </span>
  )
}

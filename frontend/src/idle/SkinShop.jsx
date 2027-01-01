import { useState } from 'react'
import { PRIZE_SKINS, SHOP_SKINS, SKIN_PRICES } from './skins'
import { useIdleText } from './strings'
import Icon from './Icon'
import SkinArt from './SkinArt'

const TABS = { skinsToBuy: SHOP_SKINS, skinsToWin: PRIZE_SKINS }

// Gasta a moeda rara: o primeiro clique pergunta, o segundo compra.
function Buy({ id, orbs, onBuy }) {
  const { t, num } = useIdleText()
  const [sure, setSure] = useState(false)
  const price = SKIN_PRICES[id]
  const short = orbs < price
  const label = short ? t('skinShort').replace('{n}', num(price - orbs)) : `${t(sure ? 'skinSure' : 'buy')}: ${t(`skin_${id}`)}, ${price} ${t('orbs')}`
  return (
    <>
      <button className="ph-btn" disabled={short} title={label} onClick={() => (sure ? onBuy(id) : setSure(true))}>{t(sure ? 'skinSure' : 'buy')} <Icon name="orb" size={18} /> {num(price)}</button>
      {short && <small>{label}</small>}
    </>
  )
}

// A loja de skins, no celular: as que se compram com Orbes e as que se ganham. Vestir é no Inventário.
export default function SkinShop({ engine, game }) {
  const { t, num } = useIdleText()
  const [tab, setTab] = useState('skinsToBuy')
  return (
    <>
      <div className="ph-tabs ph-shop-tabs">
        {Object.keys(TABS).map((id) => <button key={id} className="ph-btn" title={t(`tip_${id}`)} aria-pressed={id === tab} onClick={() => setTab(id)}>{t(id)}</button>)}
      </div>
      <p className="ph-skin-purse"><Icon name="orb" size={18} /> {t('orbs')}: <b>{num(game.orbs)}</b></p>
      {TABS[tab].map((id) => {
        const has = game.skins.includes(id)
        return (
          <section key={id} className="ph-card ph-skin-card">
            <SkinArt id={id} trainer={game.trainer} size={128} />
            <div>
              <strong>{t(`skin_${id}`)}</strong>
              <p>{t(`skinFrom_${id}`)}</p>
              {has ? <p className="ph-friend-ok">{t('skinOwned')}</p> : SKIN_PRICES[id] && <Buy id={id} orbs={game.orbs} onBuy={engine.buySkin} />}
            </div>
          </section>
        )
      })}
      <p className="ph-note">{t('skinShopNote')}</p>
    </>
  )
}

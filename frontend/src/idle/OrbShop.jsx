import { useState } from 'react'
import { ORB_BOOSTS, ORB_GOODS, ORB_PACKS, ORB_SPHERE, ORB_SPHERES, PACK_BOOSTS, SURE, SUPPLY, VIP_AUTOMATIONS, VIP_PLANS, VIP_XP, apartOf, offOf } from './orbRules'
import { VIP_SKINS } from './skins'
import { skinName } from './skinText'
import { SPHERE_NAMES, useIdleText } from './strings'
import { timeLeft } from './duration'
import { useSale } from './sale'
import BoostArt from './BoostArt'
import BoostIcon from './BoostIcon'
import Icon from './Icon'
import OrbBuy from './OrbBuy'
import OrbSale from './OrbSale'
import SkinArt from './SkinArt'
import SphereIcon from './SphereIcon'

const SECTIONS = { vip: Vip, packs: Packs, boosts: Boosts, spheres: Spheres }
const DRAWN = ['playerXp', 'palXp'] // os que têm figura própria em BoostArt

// Uma linha de opções, como as durações: cada uma com o nome e o preço.
function Options({ label, list, chosen, onChoose }) {
  const { num } = useIdleText()
  return (
    <div className="ph-orb-options" role="group" aria-label={label}>
      {list.map(({ id, name, cost }) => (
        <button key={id} className="ph-btn" aria-pressed={id === chosen} title={`${label}: ${name}`} onClick={() => onChoose(id)}>{name}<span><Icon name="orb" size={16} />{num(cost)}</span></button>
      ))}
    </div>
  )
}

function Vip({ engine, game }) {
  const { t } = useIdleText()
  const [days, setDays] = useState(VIP_PLANS[0][0])
  const good = `vip_${days}`
  const nameOf = (n) => `${n} ${t('daysLong')}`
  return (
    <section className="ph-card ph-orb-card">
      <h3>VIP</h3>
      {game.vipLeft > 0 ? <p className="ph-friend-ok">{t('vipOn').replace('{time}', timeLeft(game.vipLeft))}</p> : <p>{t('vipOff')}</p>}
      <ul>
        <li>{t('vipXp').replace('{n}', VIP_XP * 100)}</li>
        <li>{t('vipAuto')} {[...VIP_AUTOMATIONS, 'autoQueue'].map((key) => t(key)).join(', ')}.</li>
        <li>{t('vipSkins')}</li>
        <li>{t('vipTime')}</li>
      </ul>
      <div className="ph-orb-skins">{VIP_SKINS.map((id) => <figure key={id}><SkinArt id={id} trainer={game.trainer} size={128} /><figcaption>{skinName(id, t)}</figcaption></figure>)}</div>
      <Options label="VIP" list={VIP_PLANS.map(([n, cost]) => ({ id: n, name: nameOf(n), cost }))} chosen={days} onChoose={setDays} />
      <OrbBuy key={good} name={`VIP, ${nameOf(days)}`} cost={ORB_GOODS[good].cost} has={game.orbs} onBuy={() => engine.buyGood(good)} />
    </section>
  )
}

// Quanto tempo se compra de cada vez, com o preço e o botão.
function Times({ engine, game, id, name, times, children }) {
  const { t } = useIdleText()
  const [hours, setHours] = useState(times[0][0])
  const good = `${id}_${hours}`
  const nameOf = (n) => (n >= 48 ? `${n / 24} ${t('daysLong')}` : n === 24 ? `24 ${t('hours')}` : n === 1 ? t('hourOne') : `${n} ${t('hours')}`)
  return (
    <>
      <Options label={name} list={times.map(([n, cost]) => ({ id: n, name: nameOf(n), cost }))} chosen={hours} onChoose={setHours} />
      {children?.(hours)}
      <OrbBuy key={good} name={`${name}, ${nameOf(hours)}`} cost={ORB_GOODS[good].cost} has={game.orbs} onBuy={() => engine.buyGood(good)} />
    </>
  )
}

function Active({ seconds }) {
  const { t } = useIdleText()
  return seconds > 0 && <small className="ph-boost-on">{t('active')}: {timeLeft(seconds)}</small>
}

function Sure() {
  const { t } = useIdleText()
  return <p className="ph-friend-ok">{t('sure').replace('{n}', SURE.amount)}</p>
}

function Boost({ id, ...props }) {
  const { t } = useIdleText()
  const name = t(`boost_${id}`)
  return (
    <section className="ph-card ph-orb-card">
      <div className="ph-orb-head">
        {DRAWN.includes(id) ? <BoostArt id={id} /> : <span className="ph-boost-art"><BoostIcon id={id} size={50} /></span>}
        <div><strong>{name}</strong><small>{t(`boost_${id}Text`)}</small><Active seconds={props.game.boosts[id]} /></div>
      </div>
      {id === 'lucky' && <Sure />}
      <Times id={id} name={name} times={ORB_BOOSTS[id]} {...props} />
    </section>
  )
}

function Boosts(props) {
  const { t } = useIdleText()
  return <><p className="ph-card">{t('boostNote')}</p>{Object.keys(ORB_BOOSTS).map((id) => <Boost key={id} id={id} {...props} />)}</>
}

// Um pacote mostra cada boost que vem nele.
function Pack({ id, ...props }) {
  const { t, num } = useIdleText()
  const name = t(`pack_${id}`)
  return (
    <section className="ph-card ph-orb-card">
      <h3>{name}</h3>
      <ul className="ph-pack-list">
        {PACK_BOOSTS[id].map((one) => <li key={one}><BoostIcon id={one} size={28} /><span><strong>{t(`boost_${one}`)}</strong>: {t(`boost_${one}Text`)}</span><Active seconds={props.game.boosts[one]} /></li>)}
      </ul>
      {PACK_BOOSTS[id].includes('lucky') && <Sure />}
      <Times id={id} name={name} times={ORB_PACKS[id]} {...props}>{(hours) => <small>{t('apart').replace('{n}', num(apartOf(id, hours)))}</small>}</Times>
    </section>
  )
}

function Packs(props) {
  const { t } = useIdleText()
  return <><p className="ph-card">{t('boostNote')}</p>{Object.keys(ORB_PACKS).map((id) => <Pack key={id} id={id} {...props} />)}</>
}

function Spheres({ engine, game }) {
  const { t, num } = useIdleText()
  const name = SPHERE_NAMES[ORB_SPHERE]
  const packs = [{ good: 'supply', amount: SUPPLY.amount, title: t('supply'), note: t('supplyText') }, ...ORB_SPHERES.map(([amount, cost]) => ({ good: `spheres_${amount}`, amount, title: null, note: offOf(amount, cost) > 0 ? t('packOff').replace('{n}', num(offOf(amount, cost))) : null }))]
  return (
    <>
      <p className="ph-card">{name}: {t('owned')} <b>{num(game.spheres[ORB_SPHERE] ?? 0)}</b></p>
      {packs.map(({ good, amount, title, note }) => (
        <div key={good} className="ph-card ph-entry">
          <SphereIcon id={ORB_SPHERE} size={44} />
          <div><strong>{title ?? `${num(amount)}× ${name}`}</strong>{title && <small>{num(amount)}× {name}</small>}{note && <small>{note}</small>}</div>
          <OrbBuy name={`${title ?? ''} ${num(amount)}× ${name}`.trim()} cost={ORB_GOODS[good].cost} has={game.orbs} why={good === 'supply' && !game.supplyReady ? t('supplyDone') : undefined} onBuy={() => engine.buyGood(good)} />
        </div>
      ))}
    </>
  )
}

// A loja de Orbes de Dragão Valiosos, dentro da Loja: o VIP, os boosts por tempo e a última esfera em pacotes. A aba de comprar
// Orbes só aparece com a venda ligada no servidor, ou para quem já comprou.
export default function OrbShop({ engine, game }) {
  const { t, num } = useIdleText()
  const [open, setOpen] = useState('vip')
  const { buy, ...state } = useSale()
  const sells = state.sale !== null && (state.sale.on || state.sale.orders.length > 0)
  const Goods = SECTIONS[open]
  return (
    <>
      <p className="ph-skin-purse"><Icon name="orb" size={18} /> {t('orbs')}: <b>{num(game.orbs)}</b></p>
      <div className="ph-tabs">{[...Object.keys(SECTIONS), ...(sells ? ['buy'] : [])].map((id) => <button key={id} className="ph-btn" title={t(`tipOrb_${id}`)} aria-pressed={id === open} onClick={() => setOpen(id)}>{t(`orb_${id}`)}</button>)}</div>
      {Goods ? <><Goods engine={engine} game={game} /><p className="ph-note">{t('orbNote')}</p></> : <OrbSale {...state} onBuy={buy} has={game.orbs} />}
    </>
  )
}

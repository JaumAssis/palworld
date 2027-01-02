import { useState } from 'react'
import { PAL_SKINS, PAL_SKIN_IDS, isPalSkin } from './palSkins'
import { PRIZE_SKINS, SKIN_GROUPS, SKIN_PRICES, VIP_SKINS, winsFor } from './skins'
import { skinFrom, skinName } from './skinText'
import { loadFeats } from './social'
import { useIdleText } from './strings'
import { useServer } from './useServer'
import Icon from './Icon'
import OrbBuy from './OrbBuy'
import PalSkinUse from './PalSkinUse'
import SkinArt from './SkinArt'
import SkinTabs from './SkinTabs'
import SkinWins from './SkinWins'

const TABS = ['skinsToBuy', 'skinsToWin', 'skinsVip']

// A loja de skins, no celular: as do personagem e as dos Pals, cada uma com as que se compram, as que se ganham e as do VIP.
// Vestir é no Inventário; a de um Pal também se põe aqui e na ficha dele.
export default function SkinShop({ engine, game }) {
  const { t, num } = useIdleText()
  const [who, setWho] = useState('skinsPerson')
  const [tab, setTab] = useState(TABS[0])
  const [group, setGroup] = useState('wanted')
  const { data: feats, error } = useServer(loadFeats)
  const mine = who === 'skinsPerson'
  const list = mine ? { skinsToBuy: SKIN_GROUPS[group], skinsToWin: PRIZE_SKINS, skinsVip: VIP_SKINS }[tab] : PAL_SKIN_IDS.filter((id) => PAL_SKINS[id].group === tab)
  return (
    <>
      <SkinTabs who={who} onChange={setWho} />
      <div className="ph-tabs ph-shop-tabs">
        {TABS.map((id) => <button key={id} className="ph-btn" title={t(`tip_${id}`)} aria-pressed={id === tab} onClick={() => setTab(id)}>{t(id)}</button>)}
      </div>
      <p className="ph-skin-purse"><Icon name="orb" size={18} /> {t('orbs')}: <b>{num(game.orbs)}</b> <Icon name="doge" size={18} /> {t('doge')}: <b>{num(game.doge)}</b></p>
      {mine && tab === 'skinsToBuy' && (
        <label className="ph-select">{t('show')}
          <select value={group} title={t('show')} onChange={(e) => setGroup(e.target.value)}>
            {Object.entries(SKIN_GROUPS).map(([id, ids]) => <option key={id} value={id}>{t(`skinGroup_${id}`)} ({ids.filter((one) => game.skins.includes(one)).length}/{ids.length})</option>)}
          </select>
        </label>
      )}
      {mine && tab === 'skinsToWin' && <p className="ph-note">{t('skinWinNote')}</p>}
      {mine && tab === 'skinsToWin' && error && <p className="ph-chat-error" role="alert">{t(error)}</p>}
      {mine && tab === 'skinsVip' && <p className="ph-note">{t(game.vipLeft > 0 ? 'skinVipOn' : 'skinVipNote')}</p>}
      {list.length === 0 && <p className="ph-card">{t('palSkinsSoon')}</p>}
      {list.map((id) => {
        const has = game.skins.includes(id)
        const price = SKIN_PRICES[id]
        return (
          <section key={id} className="ph-card ph-skin-card">
            <span className="ph-skin-stage"><SkinArt id={id} trainer={game.trainer} size={128} /></span>
            <div>
              <strong>{skinName(id, t)}</strong>
              <p>{skinFrom(id, t)}</p>
              {has ? <p className="ph-friend-ok">{t('skinOwned')}</p> : price && <OrbBuy name={skinName(id, t)} coin={price.coin} cost={price.cost} has={game[price.coin]} onBuy={() => engine.buySkin(id)} />}
              {has && isPalSkin(id) && <PalSkinUse engine={engine} game={game} id={id} />}
              {!has && feats && winsFor(id) > 0 && <SkinWins id={id} wins={feats[id]} />}
            </div>
          </section>
        )
      })}
      <p className="ph-note">{t(mine ? 'skinShopNote' : 'palSkinNote')}</p>
    </>
  )
}

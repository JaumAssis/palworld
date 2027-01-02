import { useCallback, useMemo, useState } from 'react'
import { LEVEL_OVER, LISTINGS_MAX, LISTING_DAYS, PRICE_MAX, bornOf, canTrade, priceOk, qualityOf, valueOf } from './marketRules'
import { palName, talentText, useIdleText } from './strings'
import { useServer } from './useServer'
import PalSprite from './PalSprite'
import SellPals, { Coins, PalCards, Quality } from './SellPals'
import merchantArt from './market/merchant.png' // de scripts/palidle_merchant.py

const TABS = ['marketBuy', 'marketMine', 'marketSell']
const SHOWN = 30
const ORDERS = {
  newest: (a, b) => b.id - a.id,
  cheap: (a, b) => a.doge - b.doge || a.coins - b.coins,
  levels: (a, b) => b.level - a.level,
  best: (a, b) => qualityOf(b) - qualityOf(a) || valueOf(b) - valueOf(a),
}

function Price({ coins, doge }) {
  return <span className="ph-listing-price">{coins > 0 && <Coins value={coins} />}{doge > 0 && <Coins value={doge} kind="doge" />}</span>
}

// Um anúncio. O botão pergunta antes: no primeiro clique vira "confirmar".
function Listing({ pal, block, action, onDo }) {
  const { t, num } = useIdleText()
  const [asking, ask] = useState(false)
  const name = palName(pal)
  return (
    <li className={`ph-card ph-listing${pal.kind ? ' ph-lucky' : ''}`}>
      <PalSprite id={pal.species} kind={pal.kind} size={72} />
      <div>
        <strong>{name} {t('level')} {pal.level}</strong>
        <span><Quality pal={pal} /> <small>{t('bornAt').replace('{n}', bornOf(pal))}</small></span>
        <small>{talentText(pal, t)}</small>
        <small>{t('npcPays')}: {num(valueOf(pal))} · {t('daysLeft').replace('{n}', pal.days)}</small>
      </div>
      <div className="ph-listing-do">
        <Price {...pal} />
        {asking && !block ? (
          <span className="ph-shrine-row">
            <button className="ph-btn" title={`${t(`tip_${action}`)}: ${name}`} onClick={() => { ask(false); onDo(pal) }}>{t('confirm')}</button>
            <button className="ph-btn" title={t('sacCancel')} onClick={() => ask(false)}>{t('sacCancel')}</button>
          </span>
        ) : <button className="ph-btn" disabled={Boolean(block)} title={`${t(block || `tip_${action}`).replace('{n}', LEVEL_OVER)}: ${name}`} onClick={() => ask(true)}>{t(action)}</button>}
        {block && block !== 'loading' && <small>{t(block).replace('{n}', LEVEL_OVER)}</small>}
      </div>
    </li>
  )
}

function Buy({ game, listings, busy, onBuy }) {
  const { t } = useIdleText()
  const [query, setQuery] = useState('')
  const [order, setOrder] = useState('newest')
  const [shown, setShown] = useState(SHOWN)
  const found = useMemo(() => listings.filter((pal) => !pal.mine && palName(pal).toLowerCase().includes(query.trim().toLowerCase())).sort(ORDERS[order]), [listings, query, order])
  const blockOf = (pal) => {
    if (busy) return 'loading'
    if (pal.level > game.level + LEVEL_OVER) return 'market_level'
    if (game.coins < pal.coins || game.doge < pal.doge) return 'market_poor'
    return game.crowded && 'storageFull'
  }
  return (
    <>
      <div className="ph-market-tools">
        <input type="search" value={query} maxLength={30} placeholder={t('searchPal')} aria-label={t('searchPal')} onChange={(e) => setQuery(e.target.value)} />
        <div className="ph-sorts" role="group" aria-label={t('sortBy')}>
          {Object.keys(ORDERS).map((id) => <button key={id} className="ph-btn" title={`${t('sortBy')}: ${t(`order_${id}`)}`} aria-pressed={id === order} onClick={() => setOrder(id)}>{t(`order_${id}`)}</button>)}
        </div>
      </div>
      {found.length === 0 && <p className="ph-card">{t(query ? 'noneFound' : 'marketEmpty')}</p>}
      <ul className="ph-listings">{found.slice(0, shown).map((pal) => <Listing key={pal.id} pal={pal} block={blockOf(pal)} action="buyPal" onDo={onBuy} />)}</ul>
      {found.length > shown && <button className="ph-btn" title={t('tipShowMore')} onClick={() => setShown(shown + SHOWN)}>{t('showMore')}</button>}
    </>
  )
}

function Mine({ game, listings, busy, onAnnounce, onCancel }) {
  const { t } = useIdleText()
  const [adding, setAdding] = useState(false)
  const [picked, setPicked] = useState(null)
  const [price, setPrice] = useState({ coins: '', doge: '' })
  const [toggle] = useState(() => (id) => setPicked((old) => (old === id ? null : id)))
  const own = listings.filter((pal) => pal.mine)
  const full = own.length >= LISTINGS_MAX
  const { box, pet } = game
  const pals = useMemo(() => box.filter((pal) => pal.id !== pet && canTrade(pal)).sort((a, b) => valueOf(b) - valueOf(a) || a.id - b.id), [box, pet])
  const chosen = useMemo(() => (picked === null ? [] : [picked]), [picked])
  const pal = pals.find(({ id }) => id === picked)
  const [coins, doge] = [Number(price.coins), Number(price.doge)]
  const ready = Boolean(pal) && priceOk(coins, doge)

  async function announce(e) {
    e.preventDefault()
    if (!ready || busy || !await onAnnounce(pal, { coins, doge })) return
    setAdding(false)
    setPicked(null)
    setPrice({ coins: '', doge: '' })
  }

  if (adding && !full) {
    return (
      <>
        <button className="ph-btn ph-bag-back" title={t('tipBackMine')} onClick={() => setAdding(false)}>‹ {t('marketMine')}</button>
        <form className="ph-card ph-announce" onSubmit={announce}>
          <p>{pal ? <><strong>{palName(pal)} {t('level')} {pal.level}</strong> · {t('npcPays')}: <Coins value={valueOf(pal)} /></> : t('pickToAnnounce')}</p>
          {['coins', 'doge'].map((kind) => (
            <label key={kind}>{t(`price_${kind}`)}<input inputMode="numeric" autoComplete="off" placeholder="0" value={price[kind]} maxLength={String(PRICE_MAX).length} onChange={(e) => setPrice({ ...price, [kind]: e.target.value.replace(/\D/g, '') })} /></label>
          ))}
          <button className="ph-btn" disabled={!ready || busy} title={t(ready ? 'tipAnnounce' : 'announceMissing')}>{t(busy ? 'loading' : 'announce')}</button>
          <small>{t('announceNote').replace('{days}', LISTING_DAYS)}</small>
        </form>
        {pals.length === 0 ? <p className="ph-card">{t('emptyBox')}</p> : <PalCards pals={pals} picked={chosen} hint="tipPickPal" onToggle={toggle} />}
      </>
    )
  }
  return (
    <>
      <div className="ph-market-tools">
        <span>{t('myListings')}: <b>{own.length}/{LISTINGS_MAX}</b></span>
        <button className="ph-btn" disabled={full} title={t(full ? 'market_full' : 'tipNewSale').replace('{n}', LISTINGS_MAX)} onClick={() => setAdding(true)}>+ {t('newSale')}</button>
      </div>
      {own.length === 0 && <p className="ph-card">{t('noListings')}</p>}
      <ul className="ph-listings">{own.map((one) => <Listing key={one.id} pal={one} block={busy ? 'loading' : game.crowded && 'storageFull'} action="cancelSale" onDo={onCancel} />)}</ul>
    </>
  )
}

// O Mercado Clandestino: Pals anunciados por outros jogadores, os anúncios da pessoa e a venda direta ao mercador.
export default function Market({ game, market }) {
  const { t } = useIdleText()
  const [tab, setTab] = useState('marketBuy')
  const [line, setLine] = useState('merchantHello') // o que o mercador diz
  const load = useCallback(() => market.load(), [market])
  const { data, error, busy, run } = useServer(load)
  const [fresh, setFresh] = useState(null) // a lista depois do último negócio
  const listings = fresh ?? data

  // Depois de cada negócio, dando certo ou não, a lista é lida de novo.
  async function deal(act, thanks) {
    const done = await run(act)
    if (done) setLine(thanks)
    market.load().then(setFresh, () => {})
    return Boolean(done)
  }
  async function reload() {
    const next = await run(load)
    if (next) setFresh(next)
  }

  return (
    <div className="ph-market">
      <section className="ph-merchant">
        <img src={merchantArt} width="192" height="192" alt={t('art_merchant')} />
        <p aria-live="polite">{t(line)}</p>
      </section>
      <div className="ph-tabs ph-shop-tabs">
        {TABS.map((id) => <button key={id} className="ph-btn" title={t(`tip_${id}`)} aria-pressed={id === tab} onClick={() => setTab(id)}>{t(id)}</button>)}
      </div>
      {tab === 'marketSell' ? <SellPals game={game} market={market} onSold={() => setLine('merchantSold')} /> : (
        <>
          {error && <p className="ph-chat-error" role="alert">{t(error).replace('{n}', error === 'market_full' ? LISTINGS_MAX : LEVEL_OVER)}</p>}
          {!listings ? (busy ? <p className="ph-card">{t('loading')}</p> : <button className="ph-btn" title={t('tryAgain')} onClick={reload}>{t('tryAgain')}</button>)
            : tab === 'marketBuy' ? <Buy game={game} listings={listings} busy={busy} onBuy={(pal) => deal(() => market.buy(pal), 'merchantBought')} />
              : <Mine game={game} listings={listings} busy={busy} onAnnounce={(pal, price) => deal(() => market.announce(pal, price), 'merchantListed')} onCancel={(pal) => deal(() => market.cancel(pal), 'merchantBack')} />}
        </>
      )}
    </div>
  )
}

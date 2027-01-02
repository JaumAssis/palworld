import { useState } from 'react'
import { ORB_SALES, SALE_MAX, SALE_MIN, saleCents } from './orbRules'
import { useIdleText } from './strings'
import Icon from './Icon'

const EACH = ORB_SALES[0][1] / ORB_SALES[0][0] // centavos por Orbe no menor pacote
const offOf = ([orbs, cents]) => Math.round((1 - cents / orbs / EACH) * 100)

const amountText = (orbs, t, num) => t('payOrbs').replace('{n}', num(orbs))

function Order({ order: { orbs, status, at, url }, price }) {
  const { t, num } = useIdleText()
  return (
    <li className="ph-card ph-entry">
      <Icon name="orb" size={32} />
      <div>
        <strong>{amountText(orbs, t, num)} · {price}</strong>
        <small>{new Date(at).toLocaleString(t('locale'), { dateStyle: 'short', timeStyle: 'short' })} · {t(`pay_${status}`)}</small>
      </div>
      {url && <a className="ph-btn ph-vote-go" href={url} target="_blank" rel="noopener noreferrer" title={t('payGoTip')}>{t('payGo')}</a>}
    </li>
  )
}

// Comprar Orbes por Pix. Escolher um pacote ou escrever a quantidade, conferir e aceitar os Termos; o servidor cria o pedido e devolve o endereço da página do Mercado Pago, que
// abre em outra aba. Os Orbes chegam como um presente.
export default function OrbSale({ sale, error, busy, onBuy, has }) {
  const { t, num } = useIdleText()
  const [written, setWritten] = useState(String(ORB_SALES[0][0])) // o que está no campo; os pacotes escrevem nele
  const [agree, setAgree] = useState(false)
  const orbs = /^\d+$/.test(written) ? Number(written) : 0
  const cents = saleCents(orbs)
  const ready = agree && cents !== null
  const money = (cents) => (cents / 100).toLocaleString(t('locale'), { style: 'currency', currency: 'BRL' })
  const submit = async (e) => {
    e.preventDefault()
    if (ready && await onBuy(orbs)) setAgree(false)
  }
  return (
    <>
      {sale.test && <p className="ph-card ph-friend-ok" role="status">{t('payTest')}</p>}
      {sale.on ? (
        <form className="ph-card ph-orb-card" onSubmit={submit}>
          <h3>{t('orb_buy')}</h3>
          <p>{t('payLead')}</p>
          <p>{t('payHas')}: <b>{num(has)}</b> <Icon name="orb" size={18} /></p>
          <div className="ph-orb-options" role="group" aria-label={t('orb_buy')}>
            {ORB_SALES.map((one) => (
              <button key={one[0]} type="button" className="ph-btn ph-sale" aria-pressed={one[0] === orbs} title={`${amountText(one[0], t, num)}: ${money(one[1])}`} onClick={() => setWritten(String(one[0]))}>
                <span><Icon name="orb" size={20} /> {num(one[0])}</span>
                <b>{money(one[1])}</b>
                <small>{offOf(one) > 0 ? `-${offOf(one)}%` : '\u00a0'}</small>
              </button>
            ))}
          </div>
          <label className="ph-sale-amount">
            <span>{t('payOther')}</span>
            <input type="number" inputMode="numeric" min={SALE_MIN} max={SALE_MAX} step="1" value={written} onChange={(e) => setWritten(e.target.value)} />
          </label>
          {cents === null ? <p role="status">{t('payRange').replace('{min}', SALE_MIN).replace('{n}', num(SALE_MAX))}</p> : (
            <dl className="ph-sale-sum" aria-live="polite">
              <div><dt>{t('payYou')}</dt><dd className="ph-friend-ok">{money(cents)}</dd></div>
              <div><dt>{t('payGet')}</dt><dd><Icon name="orb" size={22} /> {num(orbs)}</dd></div>
            </dl>
          )}
          <label className="ph-sale-agree">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span>{t('payAgree')} <a href="/idle/termos" target="_blank" rel="noopener noreferrer" title={t('legal_terms')}>{t('payTerms')}</a>.</span>
          </label>
          <button className="ph-btn ph-vote-go" disabled={!ready || busy} title={ready ? `${t('payMake')}: ${amountText(orbs, t, num)}, ${money(cents)}` : t(cents === null ? 'payRange' : 'payFirst').replace('{min}', SALE_MIN).replace('{n}', num(SALE_MAX))}>{t('payMake')}{cents !== null && ` · ${money(cents)}`}</button>
          {error && <p role="alert">{t(error)}</p>}
          <small>{t('payBack')}</small>
        </form>
      ) : <p className="ph-card">{t('payOff')}</p>}
      {sale.orders.length > 0 && (
        <section>
          <h3 className="ph-group">{t('payList')}</h3>
          {sale.orders.some(({ status }) => status === 'open') && <p className="ph-note" role="status">{t('payWait')}</p>}
          <ul className="ph-sale-list">{sale.orders.map((order) => <Order key={order.id} order={order} price={money(order.cents)} />)}</ul>
        </section>
      )}
    </>
  )
}

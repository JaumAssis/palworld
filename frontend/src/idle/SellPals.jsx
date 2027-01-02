import { memo, useMemo, useState } from 'react'
import { SPECIES, TALENT_MAX } from './balance'
import { QUALITIES, averageOf, bornOf, canSell, qualityOf, valueOf } from './marketRules'
import { errorText } from './social'
import { lookOf } from './palSkins'
import { palName, talentText, useIdleText } from './strings'
import { NO_FILTER, filterPals, sortPals, usePalSort } from './usePalSort'
import Elements from './Elements'
import Icon from './Icon'
import Paged from './Paged'
import PalFilter from './PalFilter'
import PalSprite from './PalSprite'

export function Quality({ pal }) {
  const { t } = useIdleText()
  const { id } = QUALITIES[qualityOf(pal)]
  return <span className={`ph-quality ph-quality-${id}`} title={`${t('qualityHint')}: ${Math.round(averageOf(pal))}/${TALENT_MAX}`}>{t(`quality_${id}`)}</span>
}

export function Coins({ value, kind = 'coin' }) {
  const { num } = useIdleText()
  return <span className="ph-price"><Icon name={kind} size={16} />{num(value)}</span>
}

// Pals da caixa com quanto o mercador paga por cada um. memo: o jogo redesenha 20 vezes por segundo.
export const PalCards = memo(function PalCards({ pals, picked, hint, onToggle }) {
  const { t } = useIdleText()
  return (
    <Paged list={pals}>{(part) => <div className="ph-slots ph-market-pals">
      {part.map((pal) => (
        <button key={pal.id} className={`ph-slot ph-slot-pal${pal.kind ? ' ph-lucky' : ''}`} aria-pressed={picked.includes(pal.id)} title={`${palName(pal)}: ${t(hint)}. ${talentText(pal, t)}`} onClick={() => onToggle(pal.id)}>
          <PalSprite id={pal.species} kind={lookOf(pal)} />
          <strong>{t('level')} {pal.level}</strong>
          <span className="ph-slot-name">{palName(pal)}</span>
          <span className="ph-slot-els"><Elements ids={SPECIES[pal.species].el} /></span>
          <Quality pal={pal} />
          <small>{t('bornAt').replace('{n}', bornOf(pal))}</small>
          <Coins value={valueOf(pal)} />
        </button>
      ))}
    </div>}</Paged>
  )
})

// Vender ao mercador: escolhe vários da caixa, vê o total e confirma. onSold(moedas) avisa a tela do mercado.
export default function SellPals({ game: { box, caught, pet }, market, onSold }) {
  const { t, num } = useIdleText()
  const [chosen, setChosen] = useState([])
  const [asking, ask] = useState(false)
  const [busy, setBusy] = useState(false)
  const [news, setNews] = useState(null) // { text } ou { error }
  const pals = useMemo(() => box.filter((pal) => pal.id !== pet && canSell(pal)).sort((a, b) => valueOf(b) - valueOf(a) || a.id - b.id), [box, pet])
  const [medals] = useState(caught) // o objeto é outro a cada desenho, e quase não muda com a lista aberta
  const [find, setFind] = useState(NO_FILTER)
  const [sort, order] = usePalSort('palidle.sellSort.v1')
  const shown = useMemo(() => sortPals(filterPals(pals, find), sort, medals, t), [pals, find, sort, medals, t])
  const picked = useMemo(() => { const ids = new Set(chosen); return pals.filter(({ id }) => ids.has(id)) }, [pals, chosen]) // um escolhido pode ter saído da caixa
  const ids = useMemo(() => picked.map(({ id }) => id), [picked])
  const total = picked.reduce((sum, pal) => sum + valueOf(pal), 0)

  const [choose] = useState(() => (next) => { setChosen(next); ask(false); setNews(null) })
  const [toggle] = useState(() => (id) => choose((old) => (old.includes(id) ? old.filter((one) => one !== id) : [...old, id])))

  async function sell() {
    setBusy(true)
    ask(false)
    try {
      const { coins } = await market.sell(picked)
      setChosen([])
      setNews({ text: t('soldFor').replace('{n}', num(coins)) })
      onSold?.()
    } catch (err) {
      setNews({ error: errorText(err) })
    }
    setBusy(false)
  }

  if (pals.length === 0) return <><p className="ph-card">{t('nothingToSell')}</p>{news?.text && <p role="status" className="ph-friend-ok">{news.text}</p>}</>
  return (
    <div className="ph-market-sell">
      <p>{t('sellHint')}</p>
      <div className="ph-sorts" role="group" aria-label={t('pickMany')}>
        <span>{t('pickMany')}:</span>
        {QUALITIES.slice(0, 3).map(({ id }, n) => {
          // Lucky nunca entra na escolha em grupo.
          const group = shown.filter((pal) => !pal.kind && qualityOf(pal) <= n)
          return <button key={id} className="ph-btn" disabled={busy || group.length === 0} title={t('tipPickMany')} onClick={() => choose(group.map((pal) => pal.id))}>{t(n === 0 ? 'only' : 'upTo')} {t(`quality_${id}`)} ({group.length})</button>
        })}
        <button className="ph-btn" disabled={busy || ids.length === 0} title={t('tipPickNone')} onClick={() => choose([])}>{t('pickNone')}</button>
      </div>
      <div className="ph-market-tools"><PalFilter find={find} sort={sort} off="tipSortValue" onFind={setFind} onChoose={order} /></div>
      {shown.length === 0 && <p className="ph-note" role="status">{t('noneFound')}</p>}
      <PalCards key={`${find.query} ${find.el} ${sort?.by} ${sort?.turned}`} pals={shown} picked={ids} hint="tipPickPal" onToggle={toggle} />
      <div className="ph-market-bar" aria-live="polite">
        {news && <p className={news.error ? 'ph-chat-error' : 'ph-friend-ok'} role="status">{news.text ?? t(news.error)}</p>}
        <span>{t('chosenPals')}: <b>{ids.length}</b> · <Coins value={total} /></span>
        {asking && ids.length > 0 ? (
          <>
            <span>{t('sellSure')}</span>
            <button className="ph-btn" title={t('tipSellNow')} onClick={sell}>{t('sellNow')}</button>
            <button className="ph-btn" title={t('sacCancel')} onClick={() => ask(false)}>{t('sacCancel')}</button>
          </>
        ) : <button className="ph-btn" disabled={busy || ids.length === 0} title={t('tipSellNow')} onClick={() => ask(true)}>{t(busy ? 'loading' : 'sellNow')}</button>}
      </div>
    </div>
  )
}

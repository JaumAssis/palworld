import { useEffect, useRef, useState } from 'react'
import { BLESSINGS, BLESS_COST, BLESS_HOURS, TIER_MAX, TIER_ODDS } from './blessRules'
import { CLAIM_HOUR } from './missionRules'
import { statLine } from './gearText'
import { span } from './clock'
import { useIdleText } from './strings'
import Icon from './Icon'
import Stars from './Stars'
// Arte gerada por scripts/palidle_statues.py; para mudar, edite o script e rode de novo.
import jetragonUrl from './bag/jetragon_statue.png'

// O quadro amarelo pula HOPS vezes pela tabela, cada vez mais devagar, e o último pulo é o do sorteio de verdade.
const HOPS = 22
const waitAt = (hop) => 50 * 1.12 ** hop // ms; uns 5 segundos ao todo
const STATS = Object.keys(BLESSINGS)
function hopFrom({ stat, tier, hop }) {
  for (;;) {
    const next = { stat: STATS[Math.floor(Math.random() * STATS.length)], tier: 1 + Math.floor(Math.random() * TIER_MAX), hop: hop + 1 }
    if (next.stat !== stat || next.tier !== tier) return next
  }
}

// A estátua de Jetragon, dentro do Inventário: sorteia um bônus de 1 a 5 estrelas.
export default function Bless({ engine, game }) {
  const { t } = useIdleText()
  const [asking, ask] = useState(false)
  const [spin, setSpin] = useState(null) // o quadro que está aceso durante o sorteio: { stat, tier, hop }
  const table = useRef(null)
  const { stat, tier, left, cost } = game.bless
  const lit = spin ?? { stat, tier }

  // Só o fim da animação sorteia e cobra: quem fecha a janela antes não gasta nada.
  useEffect(() => {
    if (!spin) return undefined
    const timer = setTimeout(() => {
      if (spin.hop < HOPS) {
        setSpin(hopFrom(spin))
        return
      }
      engine.drawBless()
      setSpin(null)
    }, waitAt(spin.hop))
    return () => clearTimeout(timer)
  }, [spin, engine])
  const poor = game.doge < cost
  const price = cost === 0 ? t('blessFree') : <><Icon name="doge" size={18} /> {cost}</>
  function draw() {
    ask(false)
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      engine.drawBless()
      return
    }
    table.current.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' })
    setSpin(hopFrom({ hop: 0 }))
  }
  return (
    <div className="ph-gear-page">
      <div className="ph-card ph-shrine">
        <span className={tier > 0 && !spin ? 'ph-idol ph-aura' : 'ph-idol'}><img src={jetragonUrl} alt={t('art_jetragonStatue')} width={276} height={288} /></span>
        <div aria-live="polite">
          {spin ? <strong className="ph-drawing">{t('blessDrawing')}</strong> : tier > 0 ? (
            <div key={game.bless.until} className="ph-blessing">
              <Stars tier={tier} />
              <strong>{statLine(stat, BLESSINGS[stat][tier - 1], t)}</strong>
              <small>{t('blessEnds')} {span(Math.ceil(left / 60))}</small>
            </div>
          ) : <p>{t('blessNone')}</p>}
          {spin ? null : asking ? (
            <>
              <p>{t('blessSwap')}</p>
              <div className="ph-shrine-row">
                <button className="ph-btn" title={t('tipBless')} disabled={poor} onClick={draw}>{t('blessSwapDo')}: {price}</button>
                <button className="ph-btn" title={t('blessKeep')} onClick={() => ask(false)}>{t('blessKeep')}</button>
              </div>
            </>
          ) : <button className="ph-btn" title={t(poor ? 'nestPoor' : 'tipBless')} disabled={poor} onClick={tier > 0 ? () => ask(true) : draw}>{t('blessDraw')}: {price}</button>}
          {!spin && cost > 0 && <small>{t('blessNext')} {span(game.quests.left.daily)}</small>}
        </div>
      </div>
      <div ref={table} className={`ph-card ph-wiki-table${spin ? ' ph-spinning' : ''}`}>
        <table>
          <thead><tr><th scope="col">{t('blessPrize')}</th>{TIER_ODDS.map((odds, n) => <th key={n} scope="col"><Stars tier={n + 1} max={n + 1} /><small>{odds}%</small></th>)}</tr></thead>
          <tbody>{Object.entries(BLESSINGS).map(([id, values]) => <tr key={id}><th scope="row">{t(`buff_${id}`)}</th>{values.map((value, n) => <td key={n} className={lit.stat === id && lit.tier === n + 1 ? 'ph-blessed' : undefined}>+{value}%</td>)}</tr>)}</tbody>
        </table>
      </div>
      <p className="ph-card">{t('blessNote').replace('{hours}', BLESS_HOURS).replace('{cost}', BLESS_COST).replace('{hour}', CLAIM_HOUR)}</p>
    </div>
  )
}

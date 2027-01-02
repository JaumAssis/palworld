import { memo, useEffect, useMemo, useState } from 'react'
import { MATERIALS } from './gear/gear'
import { BUTCHER, FRIGHT, HEADS_MAX, HEADS_MIN, ITEMS_EACH, OUTCOMES, PAUSE_MS, RITUAL_HOURS, SPIN_MS, canOffer, itemsFrom, oddsOf } from './sacrificeRules'
import { PAL_NAMES, talentText, useIdleText } from './strings'
import ItemIcon from './ItemIcon'
import Paged from './Paged'
import PalSprite from './PalSprite'
import Wheel from './Wheel'

const talents = ({ iv }) => iv.reduce((sum, value) => sum + value, 0)
const weakestFirst = (a, b) => a.level - b.level || talents(a) - talents(b) || a.id - b.id

// Escolher os Pals: primeiro a espécie, depois quais dela. memo: o jogo redesenha 20 vezes por segundo.
const Species = memo(function Species({ groups, onChoose }) {
  const { t } = useIdleText()
  if (groups.length === 0) return <p className="ph-card">{t('sacNone').replace('{min}', HEADS_MIN)}</p>
  return (
    <div className="ph-slots">
      {groups.map(([species, pals]) => (
        <button key={species} className="ph-slot ph-slot-pal" title={`${PAL_NAMES[species]}: ${t('sacPick')}`} onClick={() => onChoose(species)}>
          <PalSprite id={species} />
          <strong>x{pals.length}</strong>
          <span className="ph-slot-name">{PAL_NAMES[species]}</span>
        </button>
      ))}
    </div>
  )
})
const Heads = memo(function Heads({ pals, picked, onToggle }) {
  const { t } = useIdleText()
  return (
    <Paged list={pals}>{(part) => <div className="ph-slots">
      {part.map((pal) => {
        const on = picked.includes(pal.id)
        const full = !on && picked.length >= HEADS_MAX
        return (
          <button key={pal.id} className="ph-slot ph-slot-pal" aria-pressed={on} disabled={full} title={`${t(full ? 'sacFull' : on ? 'sacTakeOut' : 'sacPutIn')}. ${talentText(pal, t)}`} onClick={() => onToggle(pal.id)}>
            <PalSprite id={pal.species} />
            <strong>{t('level')} {pal.level}</strong>
            <small>{pal.iv.join(' / ')}</small>
          </button>
        )
      })}
    </div>}</Paged>
  )
})

function effectText(id, heads, t) {
  if (id === 'items') return t('sacItemsText').replace('{n}', heads * ITEMS_EACH)
  if (id === 'fright') return t('sacFrightText').replace('{loss}', FRIGHT.loss).replace('{time}', FRIGHT.minutes)
  return t('sacButcherText').replace('{atk}', BUTCHER.atk).replace('{xp}', BUTCHER.xp).replace('{time}', BUTCHER.minutes)
}

// O altar do Sacrifício, dentro do Inventário: 4 a 10 Pals iguais da caixa por um giro da roleta.
export default function Sacrifice({ engine, game }) {
  const { t } = useIdleText()
  const [species, setSpecies] = useState(null)
  const [chosen, setChosen] = useState([])
  const [asking, ask] = useState(false)
  const [turn, setTurn] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [stopped, setStopped] = useState(false) // já parou, mas o resultado ainda não apareceu
  const [result, setResult] = useState(null) // o do último giro; enquanto gira, ainda não aparece

  const { box, pet } = game
  const groups = useMemo(() => {
    const bySpecies = {}
    for (const pal of box.filter((one) => one.id !== pet && canOffer(one))) (bySpecies[pal.species] ??= []).push(pal)
    return Object.entries(bySpecies).filter(([, pals]) => pals.length >= HEADS_MIN).sort((a, b) => b[1].length - a[1].length || PAL_NAMES[a[0]].localeCompare(PAL_NAMES[b[0]]))
  }, [box, pet])
  const pals = useMemo(() => box.filter((pal) => pal.species === species && pal.id !== pet && canOffer(pal)).sort(weakestFirst), [box, species, pet])
  // Um escolhido pode ter saído da caixa nesse meio-tempo.
  const picked = useMemo(() => chosen.filter((id) => pals.some((pal) => pal.id === id)), [chosen, pals])

  useEffect(() => {
    if (!spinning) return undefined
    // Quem manda é o fim da animação na tela, que pode atrasar; o prazo maior é só para o caso de ela não avisar.
    const timer = setTimeout(() => setSpinning(false), stopped ? PAUSE_MS : SPIN_MS + 3000)
    return () => clearTimeout(timer)
  }, [spinning, stopped])

  const [choose] = useState(() => (id) => { setSpecies(id); setChosen([]); setResult(null) })
  const [toggle] = useState(() => (id) => {
    setChosen((old) => (old.includes(id) ? old.filter((one) => one !== id) : [...old, id]))
    ask(false)
    setResult(null)
  })
  const pickWeakest = (n) => { setChosen(pals.slice(0, n).map((pal) => pal.id)); ask(false); setResult(null) }

  function spin() {
    ask(false)
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const got = engine.sacrifice(picked, still ? 0 : SPIN_MS + PAUSE_MS)
    if (!got) return
    setChosen([])
    setResult(got)
    setTurn(Math.ceil(turn / 360) * 360 + 360 * 7 - got.at * 3.6)
    setStopped(false)
    setSpinning(!still)
  }

  const heads = result ? result.heads : picked.length
  const odds = oddsOf(heads)
  const ready = picked.length >= HEADS_MIN
  const own = itemsFrom(species)
  return (
    <div className="ph-gear-page">
      <div className="ph-card ph-shrine ph-altar">
        <Wheel heads={heads} turn={turn} onStop={() => setStopped(true)} />
        <div>
          <ul className="ph-odds">
            {OUTCOMES.map((id) => (
              <li key={id} className={`ph-odds-${id}`}><b>{heads < HEADS_MIN ? '–' : `${odds[id]}%`}</b><span><strong>{t(`sac_${id}`)}</strong><small>{effectText(id, Math.max(HEADS_MIN, heads), t)}</small></span></li>
            ))}
          </ul>
          <div aria-live="polite" className="ph-altar-do">
            {spinning ? <strong className="ph-drawing">{t('sacSpinning')}</strong> : result ? (
              <div className="ph-blessing">
                <strong>{t(`sacGot_${result.outcome}`)}</strong>
                {result.item
                  ? <span className="ph-altar-prize"><ItemIcon id={result.item} icon={MATERIALS[result.item].icon} /> {result.amount}x {t(`item_${result.item}`)}</span>
                  : <small>{effectText(result.outcome, result.heads, t)}</small>}
              </div>
            ) : asking && ready ? (
              <>
                <p>{t('sacSure').replace('{n}', picked.length).replace('{pal}', PAL_NAMES[species])}</p>
                <div className="ph-shrine-row">
                  <button className="ph-btn" title={t('tipSac')} onClick={spin}>{t('sacDo')}</button>
                  <button className="ph-btn" title={t('sacCancel')} onClick={() => ask(false)}>{t('sacCancel')}</button>
                </div>
              </>
            ) : <button className="ph-btn" disabled={!ready} title={ready ? t('tipSac') : t('sacMissing').replace('{min}', HEADS_MIN)} onClick={() => ask(true)}>{t('sacDo')} ({picked.length}/{HEADS_MAX})</button>}
          </div>
        </div>
      </div>
      {!spinning && (species && pals.length > 0 ? (
        <>
          <div className="ph-shrine-row">
            <button className="ph-btn" title={t('sacOther')} onClick={() => choose(null)}>‹ {t('sacOther')}</button>
            {pals.length >= HEADS_MIN && [HEADS_MIN, HEADS_MAX].filter((n, i) => i === 0 || pals.length > HEADS_MIN).map((n) => {
              const many = Math.min(n, pals.length)
              const label = t('sacWeakest').replace('{n}', many)
              return <button key={n} className="ph-btn" title={t('tipWeakest')} onClick={() => pickWeakest(many)}>{label}</button>
            })}
          </div>
          <div className="ph-card">
            {t(own.length > 0 ? 'sacCanGive' : 'sacGivesAny').replace('{pal}', PAL_NAMES[species])}
            {own.length > 0 && <ul className="ph-needs">{own.map((id) => <li key={id}><span><ItemIcon id={id} icon={MATERIALS[id].icon} size={24} />{t(`item_${id}`)}</span></li>)}</ul>}
          </div>
          <Heads pals={pals} picked={picked} onToggle={toggle} />
        </>
      ) : (
        <>
          <h3 className="ph-group">{t('sacPick')}</h3>
          <Species groups={groups} onChoose={choose} />
        </>
      ))}
      <p className="ph-card">{t('sacNote').replace('{min}', HEADS_MIN).replace('{max}', HEADS_MAX).replace('{each}', ITEMS_EACH).replace('{hours}', RITUAL_HOURS)}</p>
    </div>
  )
}

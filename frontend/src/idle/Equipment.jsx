import { memo, useEffect, useMemo, useState } from 'react'
import { KINDS, RARITIES, SLOTS, canWear, extraOf, kindOf, pieceOf, priceOf, spareOf, totalOf } from './gearRules'
import { bonusLines, gearName, oddsText, sourceOf } from './gearText'
import { GEAR } from './gear/gear'
import { useIdleText } from './strings'
import Badge from './Badge'
import Icon from './Icon'
import ItemIcon from './ItemIcon'
import SkinPicker from './SkinPicker'
import TitlePicker from './TitlePicker'
import { useTitles } from './specialTitles'
import TrainerSprite from './TrainerSprite'

const COLUMNS = [SLOTS.slice(0, 4), SLOTS.slice(4)]
const TURNS = ['front', 'right', 'back', 'left']

function Slot({ slot, piece, chosen, onChoose }) {
  const { t } = useIdleText()
  const label = `${t(`slot_${kindOf(slot)}`)}: ${piece ? gearName(piece.key, t) : t('slotEmpty')}`
  return (
    <button className={`ph-slot ph-doll-slot${piece ? ` ph-rare-${piece.rarity}` : ''}`} aria-pressed={chosen} title={label} aria-label={label} onClick={() => onChoose(slot)}>
      {piece ? <ItemIcon id={piece.id} icon={piece.icon} size={48} /> : <small>{t(`slot_${kindOf(slot)}`)}</small>}
    </button>
  )
}

// fresh: as que ainda não foram clicadas; first: as que estavam assim quando a janela abriu, que ficam no começo
// da lista (e continuam lá depois do clique, para nada mudar de lugar).
// A mochila ou, com all, o catálogo de tudo o que existe (uma vez cada peça; as que faltam ficam apagadas).
// memo: o jogo redesenha 20 vezes por segundo, e aqui pode haver centenas de peças paradas.
const Bag = memo(function Bag({ gear, worn, kind, all, chosen, fresh, first, onChoose }) {
  const { t } = useIdleText()
  const pieces = useMemo(() => {
    const owned = Object.keys(gear).map(pieceOf)
    const keep = ({ slot }) => !kind || slot === kind
    if (!all) return owned.filter(keep).sort((a, b) => first.includes(b.key) - first.includes(a.key) || b.level - a.level || b.rarity - a.rarity || a.id.localeCompare(b.id))
    const bestOf = (id, rars) => rars.findLast((r) => gear[`${id}_${r}`] > 0) ?? rars[0]
    return Object.entries(GEAR).filter(([, piece]) => keep(piece)).map(([id, { rars }]) => pieceOf(`${id}_${bestOf(id, rars)}`)).sort((a, b) => a.level - b.level)
  }, [gear, kind, all, first])
  if (pieces.length === 0) return <p className="ph-card">{t(kind ? 'gearNoneKind' : 'gearNone')}</p>
  return (
    <>
      {all && <p>{t('gearFoundCount')}: {pieces.filter(({ key }) => gear[key] > 0).length}/{pieces.length}</p>}
      <div className="ph-slots ph-bag-gear">
        {pieces.map((piece) => {
          const wearing = Object.values(worn).includes(piece.key)
          const count = gear[piece.key] ?? 0
          const isNew = fresh.includes(piece.key)
          const label = `${isNew ? `${t('gearNew')}! ` : ''}${gearName(piece.key, t)}. ${bonusLines(piece.bonus, t).join(', ')}${wearing ? `. ${t('wearing')}` : ''}`
          return (
            <button key={piece.key} className={`ph-slot ph-rare-${piece.rarity}${count ? '' : ' ph-missing'}`} aria-pressed={piece.key === chosen} title={label} aria-label={label} onClick={() => onChoose(piece.key)}>
              <ItemIcon id={piece.id} icon={piece.icon} size={48} />
              {count > 1 && <strong>{count}</strong>}
              {wearing && <em>{t('wearingShort')}</em>}
              {isNew && <i>{t('gearNew')}</i>}
            </button>
          )
        })}
      </div>
    </>
  )
})

function Detail({ engine, game, piece, slot }) {
  const { t, num } = useIdleText()
  const { key, rarity, level, bonus } = piece
  const count = game.gear[key] ?? 0
  const at = SLOTS.find((one) => game.worn[one] === key && (one === slot || !slot)) ?? SLOTS.find((one) => game.worn[one] === key)
  const free = canWear(game, slot, key)
  const why = game.level < level ? 'gearLevelLow' : free ? 'tipWear' : 'gearAllWorn'
  const spare = spareOf(game, key)
  const { text, places, odds } = sourceOf(piece, t)
  return (
    <section className={`ph-card ph-gear-detail ph-rare-${rarity}`} aria-live="polite">
      <ItemIcon id={piece.id} icon={piece.icon} size={96} />
      <div>
        <strong>{t(`item_${piece.id}`)}</strong>
        <small><b className="ph-rare-text">{t(`grade_${RARITIES[rarity]}`)}</b> · {t(`slot_${piece.slot}`)} · {t('level')} {level}</small>
        <ul className="ph-tags">{bonusLines(bonus, t).map((line) => <li key={line}>{line}</li>)}</ul>
        <p>{text}{places.length > 0 && `: ${places.join(', ')}`}. <span title={t('tipOdds')}>{oddsText(odds, t)}.</span></p>
      </div>
      <div className="ph-pal-actions">
        {count === 0 && <span>{t('gearMissing')}</span>}
        {at && <button className="ph-btn" title={t('tipTakeOff')} onClick={() => engine.wear(at)}>{t('takeOff')}</button>}
        {count > 0 && (!at || (free && slot !== at)) && <button className="ph-btn" disabled={!free} title={t(why)} onClick={() => engine.wear(slot, key)}>{t(game.level < level ? 'gearLevelLow' : 'wear')}</button>}
        {count > 0 && <button className="ph-btn" disabled={spare < 1} title={t(spare < 1 ? 'gearSellWorn' : 'tipSell')} onClick={() => engine.sellGear(key)}>{t('sell')} <Icon name="coin" size={18} /> {num(priceOf(key))}</button>}
      </div>
    </section>
  )
}

// Vaga em que uma peça entra: a escolhida, se for do tipo dela; senão a primeira livre, ou a primeira.
function slotFor(kind, picked, worn) {
  const fits = SLOTS.filter((slot) => kindOf(slot) === kind)
  return fits.includes(picked) ? picked : fits.find((slot) => !worn[slot]) ?? fits[0]
}

export default function Equipment({ engine, game }) {
  const { showTitle } = useTitles()
  const title = showTitle(game.title)
  const { t, num } = useIdleText()
  const [picked, pick] = useState(null) // vaga escolhida
  const [kind, setKind] = useState(null)
  const [chosen, choose] = useState(null)
  const [all, setAll] = useState(false)
  const [turn, setTurn] = useState(0)
  const { gear, worn, newGear } = game
  const [first] = useState(newGear)
  const [onLook] = useState(() => (key) => { // clicar na peça já conta como ver
    choose(key)
    if (key) engine.seePiece(key)
  })
  const piece = chosen && pieceOf(chosen)
  const total = bonusLines(totalOf(worn), t)
  const extras = Object.keys(gear).filter((key) => pieceOf(key).rarity < 4).map((key) => extraOf(game, key) * priceOf(key)).reduce((a, b) => a + b, 0)

  // Com a janela aberta, o que chega já foi visto.
  useEffect(() => { if (game.freshGear > 0) engine.seeGear() }, [engine, game.freshGear])

  function openSlot(slot) {
    pick(slot)
    setKind(kindOf(slot))
    onLook(worn[slot] ?? null)
  }
  function showKind(next) {
    pick(null)
    setKind(next)
  }

  return (
    <div className="ph-gear-page">
      <section className="ph-card ph-doll">
        {COLUMNS.map((slots, n) => (
          <div key={n} className={n ? 'ph-doll-right' : 'ph-doll-left'}>
            {slots.map((slot) => <Slot key={slot} slot={slot} piece={worn[slot] ? pieceOf(worn[slot]) : null} chosen={slot === picked} onChoose={openSlot} />)}
          </div>
        ))}
        <div className="ph-doll-body">
          <span className="ph-doll-title" style={{ color: title?.color }}>{title?.text}</span>
          <TrainerSprite trainer={game.trainer} look={game.look} size={192} walking dir={TURNS[turn]} />
          <button className="ph-btn" title={t('tipTurn')} onClick={() => setTurn((turn + 1) % TURNS.length)}>{t('turnAround')}</button>
        </div>
      </section>
      <TitlePicker record={game.dungeon.record} won={game.leaders} title={game.title} onChoose={engine.setTitle} />
      <SkinPicker owned={game.skins} worn={game.look.costume} trainer={game.trainer} onChoose={engine.setSkin} />
      <section className="ph-card">
        <strong>{t('gearTotal')}</strong>
        {total.length === 0 ? <p>{t('gearTotalNone')}</p> : <ul className="ph-tags">{total.map((line) => <li key={line}>{line}</li>)}</ul>}
      </section>
      {piece && <Detail engine={engine} game={game} piece={piece} slot={slotFor(piece.slot, picked, worn)} />}
      <div className="ph-tabs ph-shop-tabs">
        {[false, true].map((mode) => <button key={String(mode)} className="ph-btn" title={t(mode ? 'tipGearAll' : 'tipGearBag')} aria-pressed={mode === all} onClick={() => setAll(mode)}>{t(mode ? 'gearAll' : 'gearBag')}</button>)}
      </div>
      <div className="ph-sorts" role="group" aria-label={t('gearKind')}>
        {[null, ...KINDS].map((id) => <button key={id ?? 'any'} className="ph-btn" title={t(id ? `slot_${id}` : 'slot_any')} aria-pressed={id === kind} onClick={() => showKind(id)}>{t(id ? `slot_${id}` : 'slot_any')}{!all && <Badge count={newGear.filter((key) => !id || pieceOf(key).slot === id).length} label="gearNew" />}</button>)}
        {newGear.length > 0 && !all && <button className="ph-btn" title={t('tipSeenAll')} onClick={() => engine.seePiece()}>{t('seenAll')}</button>}
        {extras > 0 && !all && <button className="ph-btn" title={t('tipSellExtras')} onClick={engine.sellExtras}>{t('sellExtras')} <Icon name="coin" size={18} /> {num(extras)}</button>}
      </div>
      <Bag gear={gear} worn={worn} kind={kind} all={all} chosen={chosen} fresh={newGear} first={first} onChoose={onLook} />
    </div>
  )
}

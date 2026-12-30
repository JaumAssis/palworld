import { memo, useMemo, useState } from 'react'
import { MATERIALS } from './gear/gear'
import { MADE, RECIPES } from './gear/recipes'
import { KINDS, RARITIES, pieceOf, spareOf } from './gearRules'
import { canCraft, recipeOf, timesFor } from './craftRules'
import { spaceOf } from './storageRules'
import { bonusLines, gearName, materialSource } from './gearText'
import { useIdleText } from './strings'
import Icon from './Icon'
import ItemIcon from './ItemIcon'

const PIECES = Object.entries(RECIPES).map(([id, steps]) => ({ id, keys: Object.keys(steps).map((rarity) => `${id}_${rarity}`), ...pieceOf(`${id}_${Object.keys(steps)[0]}`) })).sort((a, b) => a.level - b.level)
const PARTS = Object.keys(MADE).sort((a, b) => MATERIALS[a].rarity - MATERIALS[b].rarity || MATERIALS[a].price - MATERIALS[b].price)

// Tudo o que a bancada faz; o que dá para fazer agora vem aceso e marcado. memo: ver Bag, em Equipment.jsx.
const Shelf = memo(function Shelf({ gear, worn, mats, level, coins, parts, kind, ready, chosen, onChoose }) {
  const { t, num } = useIdleText()
  const list = useMemo(() => {
    const state = { gear, worn, mats, level, coins }
    const all = parts
      ? PARTS.map((id) => ({ id, name: `item_${id}`, icon: MATERIALS[id].icon, rarity: MATERIALS[id].rarity, can: timesFor(mats, id) > 0, count: mats[id] ?? 0 }))
      : PIECES.filter(({ slot }) => !kind || slot === kind).map(({ id, keys, icon, rarity }) => ({ id, name: `item_${id}`, icon, rarity, can: keys.some((key) => canCraft(state, key)), count: 0 }))
    return ready ? all.filter(({ can }) => can) : all
  }, [gear, worn, mats, level, coins, parts, kind, ready])
  if (list.length === 0) return <p className="ph-card">{t('craftNone')}</p>
  return (
    <div className="ph-slots ph-bag-gear">
      {list.map(({ id, name, icon, rarity, can, count }) => {
        const label = `${t(name)}${can ? `. ${t('craftReady')}` : ''}`
        return (
          <button key={id} className={`ph-slot ph-rare-${rarity}${can ? '' : ' ph-missing'}`} aria-pressed={id === chosen} title={label} aria-label={label} onClick={() => onChoose(id)}>
            <ItemIcon id={id} icon={icon} size={48} />
            {count > 0 && <strong>{num(count)}</strong>}
            {can && <em>✓</em>}
          </button>
        )
      })}
    </div>
  )
})

// O que a receita gasta: tem/precisa. Clicar em um material mostra como consegui-lo.
function Needs({ game, needs, from, coins, onPart }) {
  const { t, num } = useIdleText()
  return (
    <ul className="ph-needs">
      {from && (
        <li className={spareOf(game, from) > 0 ? '' : 'ph-need-low'}>
          <span><ItemIcon id={pieceOf(from).id} icon={pieceOf(from).icon} />{gearName(from, t)} <b>{num(Math.max(0, spareOf(game, from)))}/1</b></span>
        </li>
      )}
      {coins && <li className={game.coins >= coins ? '' : 'ph-need-low'}><span><Icon name="coin" /> <b>{num(coins)}</b> {t('coins')}</span></li>}
      {Object.entries(needs).map(([id, n]) => (
        <li key={id} className={(game.mats[id] ?? 0) >= n ? '' : 'ph-need-low'}>
          <button title={`${t(`item_${id}`)}: ${t('tipNeed')}`} onClick={() => onPart(id)}><ItemIcon id={id} icon={MATERIALS[id].icon} />{t(`item_${id}`)} <b>{num(game.mats[id] ?? 0)}/{num(n)}</b></button>
        </li>
      ))}
    </ul>
  )
}

function PieceDetail({ engine, game, id, rarity, onRarity, onPart, onMade }) {
  const { t } = useIdleText()
  const { keys } = PIECES.find((piece) => piece.id === id)
  const key = keys.find((one) => pieceOf(one).rarity === rarity) ?? keys[0]
  const piece = pieceOf(key)
  const { needs, from, coins } = recipeOf(key)
  const low = game.level < piece.level
  const can = canCraft(game, key)
  return (
    <section className={`ph-card ph-gear-detail ph-rare-${piece.rarity}`} aria-live="polite">
      <ItemIcon id={id} icon={piece.icon} size={96} />
      <div>
        <strong>{t(`item_${id}`)}</strong>
        <small>{t(`slot_${piece.slot}`)} · {t('level')} {piece.level} · {t('owned')}: {game.gear[key] ?? 0}</small>
        <div className="ph-sorts" role="group" aria-label={t('gearGrade')}>
          {keys.map((one) => {
            const { rarity: grade } = pieceOf(one)
            return <button key={one} className={`ph-btn ph-rare-${grade}`} title={gearName(one, t)} aria-pressed={one === key} onClick={() => onRarity(grade)}>{t(`grade_${RARITIES[grade]}`)}</button>
          })}
        </div>
        <ul className="ph-tags">{bonusLines(piece.bonus, t).map((line) => <li key={line}>{line}</li>)}</ul>
        <Needs game={game} needs={needs} from={from} coins={coins} onPart={onPart} />
        {from && <p>{t('craftUpgrade')}</p>}
      </div>
      <div className="ph-pal-actions">
        <button className="ph-btn" disabled={!can} title={t(low ? 'gearLevelLow' : can ? 'tipCraft' : 'craftMissing')} onClick={() => { if (engine.craft(key)) onMade(gearName(key, t)) }}>{t(low ? 'gearLevelLow' : 'craftDo')}</button>
      </div>
    </section>
  )
}

function PartDetail({ engine, game, id, onPart, onMade }) {
  const { t, num } = useIdleText()
  const { icon, rarity } = MATERIALS[id]
  const recipe = Object.hasOwn(MADE, id) ? MADE[id] : null
  const max = timesFor(game.mats, id, spaceOf(game, 'mats'))
  const missing = max === 0 && timesFor(game.mats, id) > 0 ? 'matFull' : 'craftMissing' // há material, mas não lugar
  const source = materialSource(id, t)
  return (
    <section className={`ph-card ph-gear-detail ph-rare-${rarity}`} aria-live="polite">
      <ItemIcon id={id} icon={icon} size={96} />
      <div>
        <strong>{t(`item_${id}`)}</strong>
        <small>{t('owned')}: {num(game.mats[id] ?? 0)}{recipe?.gives > 1 && ` · ${t('craftGives').replace('{n}', recipe.gives)}`}</small>
        {recipe && <Needs game={game} needs={recipe.needs} onPart={onPart} />}
        {source && <p>{source}</p>}
      </div>
      {recipe && (
        <div className="ph-pal-actions">
          {[1, 10, max].filter((n, at, list) => n > 0 && list.indexOf(n) === at).map((n) => (
            <button key={n} className="ph-btn" disabled={max < n} title={t(max < n ? missing : 'tipCraft')} onClick={() => { if (engine.craftMaterial(id, n)) onMade(`${num(n * recipe.gives)} ${t(`item_${id}`)}`) }}>
              {t('craftDo')} {n === max && n > 1 ? `${t('craftMax')} (${num(n * recipe.gives)})` : num(n * recipe.gives)}
            </button>
          ))}
        </div>
      )}
    </section>
  )
}

// A bancada de criação da base: peças de equipamento e os materiais que elas pedem.
export default function Crafting({ engine, game }) {
  const { t } = useIdleText()
  const [parts, setParts] = useState(false)
  const [kind, setKind] = useState(null)
  const [ready, setReady] = useState(false)
  const [piece, setPiece] = useState(null)
  const [rarity, setRarity] = useState(0)
  const [part, setPart] = useState(null)
  const [made, setMade] = useState('')
  const [choose] = useState(() => (id) => (Object.hasOwn(RECIPES, id) ? setPiece(id) : setPart(id)))

  function show(tab) {
    setParts(tab)
    setMade('')
  }
  // Da receita para o material; a peça continua escolhida na outra aba.
  function openPart(id) {
    show(true)
    setPart(id)
  }

  return (
    <div className="ph-gear-page">
      <p className="ph-card">{t('craftNote')}</p>
      <div className="ph-tabs ph-shop-tabs">
        {[false, true].map((tab) => <button key={String(tab)} className="ph-btn" title={t(tab ? 'tipCraftParts' : 'tipCraftPieces')} aria-pressed={tab === parts} onClick={() => show(tab)}>{t(tab ? 'craftParts' : 'craftPieces')}</button>)}
      </div>
      {!parts && piece && <PieceDetail engine={engine} game={game} id={piece} rarity={rarity} onRarity={setRarity} onPart={openPart} onMade={setMade} />}
      {parts && part && <PartDetail engine={engine} game={game} id={part} onPart={openPart} onMade={setMade} />}
      {parts && piece && <button className="ph-btn" title={t('tipCraftPieces')} onClick={() => show(false)}>{t('craftBack')}: {t(`item_${piece}`)}</button>}
      <p className="ph-made" role="status">{made && `${t('craftDone')}: ${made}`}</p>
      <div className="ph-sorts" role="group" aria-label={t('gearKind')}>
        {!parts && [null, ...KINDS].map((id) => <button key={id ?? 'any'} className="ph-btn" title={t(id ? `slot_${id}` : 'slot_any')} aria-pressed={id === kind} onClick={() => setKind(id)}>{t(id ? `slot_${id}` : 'slot_any')}</button>)}
        <button className="ph-btn" title={t('tipCraftReady')} aria-pressed={ready} onClick={() => setReady(!ready)}>{t('craftOnlyReady')}</button>
      </div>
      <Shelf gear={game.gear} worn={game.worn} mats={game.mats} level={game.level} coins={game.coins} parts={parts} kind={kind} ready={ready} chosen={parts ? part : piece} onChoose={choose} />
    </div>
  )
}

import { Suspense, lazy, memo, useState } from 'react'
import { xpToNext } from './balance'
import { BOX_MAX, POTIONS, POTION_IDS, SPHERE_IDS, TEAM_MAX } from './engine'
import { SPHERE_NAMES, palName, talentText, useIdleText } from './strings'
import Icon from './Icon'
import PalSprite from './PalSprite'
import PotionIcon from './PotionIcon'
import SphereIcon from './SphereIcon'
// Arte gerada por scripts/palidle_bag.py; para mudar, edite o script e rode de novo.
import blessArt from './bag/bless.png'
import chestArt from './bag/chest.png'
import hatcheryArt from './bag/hatchery.png'
import itemsArt from './bag/items.png'
import sacrificeArt from './bag/sacrifice.png'

const PalInfo = lazy(() => import('./PalInfo'))

function Items({ engine, game, spheres, potions }) {
  const { t } = useIdleText()
  if (spheres.length + potions.length === 0) return <p>{t('emptyBag')}</p>
  const blocked = game.fainted ? 'potionFainted' : game.hp >= game.maxHp && 'potionFull'
  return (
    <>
      {spheres.length > 0 && <p>{t('inUse')}: {SPHERE_NAMES[game.sphere]}. {t('bagHint')}</p>}
      <div className="ph-slots">
        {spheres.map((id) => (
          <button key={id} className="ph-slot" aria-pressed={id === game.sphere} title={`${t(id === game.sphere ? 'inUse' : 'use')}: ${SPHERE_NAMES[id]}`} onClick={() => engine.useSphere(id)}>
            <SphereIcon id={id} size={44} />
            <strong>{game.spheres[id]}</strong>
          </button>
        ))}
      </div>
      {potions.length > 0 && <p>{t(blocked || 'potionHint')}</p>}
      <div className="ph-slots">
        {potions.map((id) => (
          <button key={id} className="ph-slot" disabled={Boolean(blocked)} title={`${t('use')}: ${t(`potion_${id}`)} (+${POTIONS[id].heal * 100}% ${t('ofHp')})`} onClick={() => engine.usePotion(id)}>
            <PotionIcon id={id} />
            <strong>{game.potions[id]}</strong>
          </button>
        ))}
      </div>
    </>
  )
}

// Com onMove, tem a seta que passa o Pal da caixa para a coleção, ou de volta, sem abrir a ficha.
function PalSlot({ pal, focus, onInfo, onMove }) {
  const { t } = useIdleText()
  const move = t(pal.kept ? 'tipToBox' : 'tipToCollection')
  return (
    <div className="ph-slot-wrap">
      <button className={`ph-slot ph-slot-pal${pal.kind ? ' ph-lucky' : ''}`} autoFocus={focus} title={`${palName(pal)}. ${talentText(pal, t)}. ${t('seeInfo')}`} onClick={() => onInfo(pal.id)}>
        <PalSprite id={pal.species} kind={pal.kind} />
        <strong>{t('level')} {pal.level}</strong>
        <span>{palName(pal)}</span>
      </button>
      {onMove && (
        <button className={`ph-btn ph-slot-move${pal.kept ? ' ph-slot-back' : ''}`} title={move} aria-label={`${move}: ${palName(pal)}`} onClick={() => onMove(pal.id, !pal.kept)}>
          <Icon name="arrow" size={16} />
        </button>
      )}
    </div>
  )
}

// Os Pals guardados: os da caixa ou, com kept, os da coleção.
// memo: o jogo redesenha 20 vezes por segundo, e aqui pode haver centenas de Pals parados.
// last é o Pal da última ficha aberta: ao voltar, o foco e a rolagem param nele.
const Stored = memo(function Stored({ box, kept, last, onInfo, onMove }) {
  const { t } = useIdleText()
  const pals = box.filter((pal) => Boolean(pal.kept) === kept)
  if (pals.length === 0) return <p className="ph-card">{t(kept ? 'emptyCollection' : 'emptyBox')}</p>
  return <div className="ph-slots">{pals.map((pal) => <PalSlot key={pal.id} pal={pal} focus={pal.id === last} onInfo={onInfo} onMove={onMove} />)}</div>
})

// Depósito em duas partes. A equipe faz parte da coleção.
function Box({ engine, game, shelf, onShelf, last, onInfo }) {
  const { t } = useIdleText()
  const { team, box } = game
  const kept = box.filter((pal) => pal.kept).length
  const count = { boxed: box.length - kept, collection: kept + team.length }
  return (
    <>
      <div className="ph-tabs ph-shelves">
        {['boxed', 'collection'].map((id) => <button key={id} className="ph-btn" title={t(`tip_${id}`)} aria-pressed={id === shelf} onClick={() => onShelf(id)}>{t(id)} ({count[id]})</button>)}
      </div>
      <p>{t(`${shelf}Hint`)} {t('depositCount')}: {box.length}/{BOX_MAX}.</p>
      {shelf === 'collection' && (
        <>
          <h3 className="ph-group">{t('squad')}</h3>
          <div className="ph-slots">{team.map((pal) => <PalSlot key={pal.id} pal={pal} focus={pal.id === last} onInfo={onInfo} />)}</div>
          <h3 className="ph-group">{t('keptPals')}</h3>
        </>
      )}
      <Stored box={box} kept={shelf === 'collection'} last={last} onInfo={onInfo} onMove={engine.collect} />
    </>
  )
}

function TeamList({ engine, game }) {
  const { t } = useIdleText()
  return Array.from({ length: TEAM_MAX }, (_, n) => {
    const pal = game.team.find((p) => p.slot === n)
    if (!pal) return <p key={`free${n}`} className="ph-card ph-free">{t('freeSlot')}</p>
    const active = pal.id === game.active
    return (
      <div key={pal.id} className="ph-card ph-entry" aria-current={active || undefined}>
        <PalSprite id={pal.species} kind={pal.kind} walking={active} />
        <div>
          <strong>{palName(pal)} {t('level')} {pal.level}</strong>
          <small>{active ? t('inField') : pal.hp <= 0 ? t('faintedState') : `${pal.xp} / ${xpToNext(pal.level)} ${t('xp')}`}</small>
        </div>
        {!active && <button className="ph-btn" title={pal.hp > 0 ? `${t('swapHint')}: ${palName(pal)}` : t('swapFainted')} disabled={pal.hp <= 0} onClick={() => engine.setActive(pal.id)}>{t('swapHint')}</button>}
        {!active && <button className="ph-btn" title={`${t('tipStore')}: ${palName(pal)}`} disabled={game.box.length >= BOX_MAX} onClick={() => engine.store(pal.id)}>{t('toDeposit')}</button>}
      </div>
    )
  })
}

// A janela do baú da base. Aberta pelo Inventário (locked), não deixa mexer no time.
export function Pals({ engine, game, locked = false }) {
  const { t } = useIdleText()
  const [tab, setTab] = useState('deposit')
  const [shelf, setShelf] = useState('boxed')
  const [palId, setPalId] = useState(null) // de quem é a ficha aberta, ou a última
  const [reading, setReading] = useState(false)
  const [openInfo] = useState(() => (id) => { setPalId(id); setReading(true) })
  if (reading) {
    return (
      <>
        <button className="ph-btn ph-bag-back" autoFocus title={t('tipBackDeposit')} onClick={() => setReading(false)}>‹ {t('deposit')}</button>
        <Suspense fallback={<p>{t('loading')}</p>}><PalInfo engine={engine} game={game} palId={palId} teamLocked={locked} /></Suspense>
      </>
    )
  }
  return (
    <>
      <div className="ph-tabs ph-shop-tabs">
        <button className="ph-btn" title={t('tip_deposit')} aria-pressed={tab === 'deposit'} onClick={() => setTab('deposit')}>{t('deposit')}</button>
        <button className="ph-btn" title={t(locked ? 'teamAtChest' : 'tip_squad')} aria-pressed={tab === 'squad'} disabled={locked} onClick={() => setTab('squad')}>{t('squad')}</button>
      </div>
      {locked && <p className="ph-note">{t('teamAtChest')}</p>}
      {tab === 'deposit' ? <Box engine={engine} game={game} shelf={shelf} onShelf={setShelf} last={palId} onInfo={openInfo} /> : <TeamList engine={engine} game={game} />}
    </>
  )
}

function Pocket({ id, art, count, onOpen }) {
  const { t } = useIdleText()
  return (
    <button className={`ph-pocket ph-pocket-${id}`} title={onOpen ? t(`${id}Text`) : `${t(id)}: ${t('bagSoon')}`} disabled={!onOpen} onClick={onOpen}>
      <span className="ph-pocket-art"><img src={art} alt={t(`art_${id}`)} /></span>
      <strong>{t(id)}</strong>
      <small>{t(`${id}Text`)}</small>
      <em>{count ?? t('bagSoon')}</em>
    </button>
  )
}

export default function Inventory({ engine, game }) {
  const { t } = useIdleText()
  const [open, setOpen] = useState(null)
  const spheres = SPHERE_IDS.filter((id) => game.spheres[id] > 0)
  const potions = POTION_IDS.filter((id) => game.potions[id] > 0)
  const itemCount = game.sphereCount + potions.reduce((sum, id) => sum + game.potions[id], 0)

  if (open) {
    return (
      <>
        <button className="ph-btn ph-bag-back" title={t('tipBackBag')} onClick={() => setOpen(null)}>‹ {t('inventory')}</button>
        {open === 'items' ? <Items engine={engine} game={game} spheres={spheres} potions={potions} /> : <Pals engine={engine} game={game} locked />}
      </>
    )
  }

  const quantity = (n, one, many) => `${n} ${t(n === 1 ? one : many)}`
  return (
    <>
      <div className="ph-card ph-bag-top"><Icon name="bag" size={54} /><div><strong>{t('inventory')}</strong><small>{t('pickPocket')}</small></div></div>
      <div className="ph-pockets">
        <Pocket id="items" art={itemsArt} count={quantity(itemCount, 'itemOne', 'itemMany')} onOpen={() => setOpen('items')} />
        <Pocket id="hatchery" art={hatcheryArt} />
        <Pocket id="pals" art={chestArt} count={quantity(game.team.length + game.box.length, 'palOne', 'palMany')} onOpen={() => setOpen('pals')} />
        <Pocket id="sacrifice" art={sacrificeArt} />
        <Pocket id="bless" art={blessArt} />
      </div>
    </>
  )
}

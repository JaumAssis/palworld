import { memo, useState } from 'react'
import { createPortal } from 'react-dom'
import { NEST_MAX } from './eggRules'
import { POTIONS, POTION_COSTS, POTION_IDS, SIN_POTION, SPHERE_IDS, TEAM_MAX } from './engine'
import { SPECIES } from './balance'
import { SPHERE_NAMES, palName, talentText, useIdleText } from './strings'
import { HEADS_MIN, canOffer } from './sacrificeRules'
import { offersOf } from './statueRules'
import { spaceOf } from './storageRules'
import { statLine } from './gearText'
import { BLESSINGS } from './blessRules'
import Bless from './Bless'
import Statue from './Statue'
import Stars from './Stars'
import CardStats from './CardStats'
import Elements from './Elements'
import Icon from './Icon'
import Incubator from './Incubator'
import Paged from './Paged'
import PalSprite from './PalSprite'
import Resources from './Resources'
import Sacrifice from './Sacrifice'
import SellPals from './SellPals'
import SkinOver from './SkinOver'
import SkinPicker from './SkinPicker'
import PalFilter from './PalFilter'
import PotionIcon from './PotionIcon'
import SphereIcon from './SphereIcon'
import { usePalDrag } from './usePalDrag'
import { NO_FILTER, filterPals, sortPals, usePalSort } from './usePalSort'
// Arte gerada por scripts/palidle_bag.py; para mudar, edite o script e rode de novo.
import anubisArt from './bag/anubis.png' // de palidle_statues.py
import blessArt from './bag/bless.png'
import chestArt from './bag/chest.png'
import incubatorArt from './bag/hatchery.png'
import itemsArt from './bag/items.png'
import sacrificeArt from './bag/sacrifice.png'
import wardrobeArt from './bag/wardrobe.png'

function Items({ engine, game, spheres, potions, stocked }) {
  const { t } = useIdleText()
  const [cured, setCured] = useState(null) // o debuff que a última Poção dos pecados tirou
  const heals = potions.filter((id) => POTION_IDS.includes(id))
  const clean = game.debuffs.length === 0
  if (spheres.length + potions.length === 0 && !stocked && !cured) return <p>{t('emptyBag')}</p>
  const blocked = game.dungeon.run ? 'noPotionHere' : game.fainted ? 'potionFainted' : game.hp >= game.maxHp && 'potionFull'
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
      {heals.length > 0 && <p>{t(blocked || 'potionHint')}</p>}
      <div className="ph-slots">
        {heals.map((id) => (
          <button key={id} className="ph-slot" disabled={Boolean(blocked)} title={`${t('use')}: ${t(`potion_${id}`)} (+${POTIONS[id].heal * 100}% ${t('ofHp')})`} onClick={() => engine.usePotion(id)}>
            <PotionIcon id={id} />
            <strong>{game.potions[id]}</strong>
          </button>
        ))}
      </div>
      {(potions.includes(SIN_POTION) || cured) && <p role="status">{cured && clean ? t(`sinDone_${cured}`) : cured ? `${t(`sinDone_${cured}`)} ${t('sinHint')}` : t(clean ? 'sinNone' : 'sinHint')}</p>}
      {potions.includes(SIN_POTION) && (
        <div className="ph-slots">
          <button className="ph-slot" disabled={clean} title={`${t(`potion_${SIN_POTION}`)}: ${t(clean ? 'sinNone' : 'sinText')}`} onClick={() => setCured(engine.useSinPotion())}>
            <PotionIcon id={SIN_POTION} />
            <strong>{game.potions[SIN_POTION]}</strong>
          </button>
        </div>
      )}
      {stocked && (
        <>
          <h3 className="ph-group">{t('resources')}</h3>
          <p>{t('stockHint')}</p>
          <Resources engine={engine} game={game} owned />
        </>
      )}
    </>
  )
}

// Com onMove, tem a seta que passa o Pal da caixa para a coleção, ou de volta. Com onTeam, o botão que coloca no time.
// from: de onde ele sai quando é arrastado; sem isso, não dá para arrastar.
function PalSlot({ pal, away, caught, by, from, teamFull, onInfo, onMove, onTeam, children }) {
  const { t } = useIdleText()
  const move = t(pal.kept ? 'tipToBox' : 'tipToCollection')
  const join = t(teamFull ? 'teamFull' : 'toTeam')
  return (
    <div className="ph-slot-wrap" data-pal={from && pal.id} data-from={from}>
      <button className={`ph-slot ph-slot-pal${pal.kind ? ' ph-lucky' : ''}`} title={`${palName(pal)}. ${talentText(pal, t)}. ${t('seeInfo')}`} onClick={() => onInfo(pal.id)}>
        <PalSprite id={pal.species} kind={pal.kind} />
        <strong>{t('level')} {pal.level}</strong>
        <span className="ph-slot-name">{palName(pal)}</span>
        <span className="ph-slot-els"><Elements ids={SPECIES[pal.species].el} /></span>
        <CardStats pal={pal} caught={caught} by={by} />
        {away && <small className="ph-slot-at">{t('atCamp')}</small>}
      </button>
      {onTeam && !away && (
        <button className="ph-btn ph-slot-move ph-slot-join" disabled={teamFull} title={join} aria-label={`${join}: ${palName(pal)}`} onClick={() => onTeam(pal.id)}>
          <Icon name="plus" size={16} />
        </button>
      )}
      {onMove && !away && (
        <button className={`ph-btn ph-slot-move${pal.kept ? ' ph-slot-back' : ''}`} title={move} aria-label={`${move}: ${palName(pal)}`} onClick={() => onMove(pal.id, !pal.kept)}>
          <Icon name="arrow" size={16} />
        </button>
      )}
      {children}
    </div>
  )
}

// Os Pals guardados: os da caixa ou, com kept, os da coleção.
// memo: o jogo redesenha 20 vezes por segundo, e aqui pode haver centenas de Pals parados.
// caught vem como texto porque o objeto é outro a cada desenho.
const Stored = memo(function Stored({ box, away, kept, find, sort, caught, teamFull, onInfo, onMove, onTeam }) {
  const { t } = useIdleText()
  const pals = box.filter((pal) => Boolean(pal.kept) === kept)
  if (pals.length === 0) return <p className="ph-card">{t(kept ? 'emptyCollection' : 'emptyBox')}</p>
  const found = filterPals(pals, find)
  if (found.length === 0) return <p className="ph-note" role="status">{t('noneFound')}</p>
  const counts = JSON.parse(caught)
  const gone = new Set(away.split(',').map(Number))
  return (
    <Paged key={`${kept} ${find.query} ${find.el} ${sort?.by} ${sort?.turned}`} list={sortPals(found, sort, counts, t)}>
      {(part) => (
        <div className="ph-slots">
          {part.map((pal) => (
            <PalSlot key={pal.id} pal={pal} away={gone.has(pal.id)} caught={counts} by={sort?.by} from={onTeam && 'box'} teamFull={teamFull} onInfo={onInfo} onMove={onMove} onTeam={onTeam} />
          ))}
        </div>
      )}
    </Paged>
  )
})

// As 5 vagas do time, sempre à vista em cima do depósito. Cada uma recebe um Pal arrastado.
function TeamStrip({ engine, game, over, onInfo }) {
  const { t } = useIdleText()
  const noRoom = game.box.length >= spaceOf(game, 'box')
  return (
    <section className="ph-strip">
      <h3 className="ph-group">{t('squad')} ({game.team.length}/{TEAM_MAX})</h3>
      <div>
        {Array.from({ length: TEAM_MAX }, (_, n) => {
          const pal = game.team.find((p) => p.slot === n)
          const active = pal?.id === game.active
          const why = active ? 'activeStays' : noRoom ? 'storageFull' : 'tipStore'
          return (
            <div key={n} data-drop={n} data-over={over === String(n) || undefined} aria-current={active || undefined}>
              {pal ? (
                <PalSlot pal={pal} caught={game.caught} from="team" onInfo={onInfo}>
                  <button className="ph-btn ph-slot-move ph-slot-out" disabled={active || noRoom} title={t(why)} aria-label={`${t(why)}: ${palName(pal)}`} onClick={() => engine.store(pal.id)}>
                    <Icon name="minus" size={16} />
                  </button>
                </PalSlot>
              ) : <span className="ph-strip-free">{t('freeSlot')}</span>}
            </div>
          )
        })}
      </div>
    </section>
  )
}

// O depósito em duas partes: a caixa e a coleção, da qual a equipe faz parte. Aberto pelo Inventário (locked), não
// deixa mexer no time; pelo baú da base, mostra as vagas dele para arrastar ou usar os botões.
export function Pals({ engine, game, market, locked = false, onInfo }) {
  const { t, num } = useIdleText()
  const { team, box } = game
  const [shelf, setShelf] = useState('boxed')
  const [selling, setSelling] = useState(false)
  const [sort, choose] = usePalSort()
  const [find, setFind] = useState(NO_FILTER)
  const [join] = useState(() => (id) => engine.recruit(id))
  const { drag, grabInside } = usePalDrag((pal, from, over) => {
    const slot = over === 'field' ? team.find((p) => p.id === game.active)?.slot : Number(over)
    if (from === 'box') engine.recruit(pal.id, slot) // soltar na própria lista dá NaN, que o motor ignora
    else if (over === 'box') engine.store(pal.id)
    else if (over === 'field') engine.setActive(pal.id)
    else engine.moveInTeam(pal.id, slot)
  })
  const kept = box.filter((pal) => pal.kept).length
  const count = { boxed: box.length - kept, collection: kept + team.length }
  const over = drag?.over ?? null
  if (selling) {
    return (
      <div className="ph-storage">
        <button className="ph-btn ph-bag-back" title={t('tipBackBox')} onClick={() => setSelling(false)}>‹ {t('boxed')}</button>
        <SellPals game={game} market={market} />
      </div>
    )
  }
  return (
    <div className={`ph-storage${drag ? ' ph-dragging' : ''}`} {...(!locked && grabInside((id) => team.find((p) => p.id === id) ?? box.find((p) => p.id === id)))}>
      {locked ? <p className="ph-note">{t('teamAtChest')}</p> : <TeamStrip engine={engine} game={game} over={over} onInfo={onInfo} />}
      <div className="ph-tabs ph-shelves">
        {['boxed', 'collection'].map((id) => <button key={id} className="ph-btn" title={t(`tip_${id}`)} aria-pressed={id === shelf} onClick={() => setShelf(id)}>{t(id)} ({count[id]})</button>)}
      </div>
      <p>{t(`${shelf}Hint`)} {!locked && `${t('dragHint')} `}{t('depositCount')}: {num(box.length)}/{num(spaceOf(game, 'box'))}.{box.length >= spaceOf(game, 'box') && ` ${t('boxFull')}`}</p>
      {locked && shelf === 'collection' && (
        <>
          <h3 className="ph-group">{t('squad')}</h3>
          <div className="ph-slots">{team.map((pal) => <PalSlot key={pal.id} pal={pal} caught={game.caught} onInfo={onInfo} />)}</div>
          <h3 className="ph-group">{t('keptPals')}</h3>
        </>
      )}
      {(shelf === 'boxed' ? count.boxed : kept) > 0 && (
        <div className="ph-market-tools">
          <PalFilter find={find} sort={sort} onFind={setFind} onChoose={choose} />
          {shelf === 'boxed' && <button className="ph-btn" title={t('tipSellBox')} onClick={() => setSelling(true)}><Icon name="coin" size={16} />{t('sellBox')}</button>}
        </div>
      )}
      <div className="ph-stored" data-drop={locked ? undefined : 'box'} data-over={(over === 'box' && drag.from === 'team') || undefined}>
        <Stored box={box} away={Object.values(game.camps).flatMap(({ pals }) => pals).join()} kept={shelf === 'collection'} find={find} sort={sort} caught={JSON.stringify(game.caught)} teamFull={team.length >= TEAM_MAX} onInfo={onInfo} onMove={engine.collect} onTeam={locked ? undefined : join} />
      </div>
      {/* Fora da janela, que tem transform: dentro dela, a posição fixa sairia do lugar do mouse. */}
      {drag && createPortal(<span className="ph-drag" style={{ left: drag.x, top: drag.y }} aria-hidden="true"><PalSprite id={drag.pal.species} kind={drag.pal.kind} walking /></span>, document.body)}
    </div>
  )
}

// Quantas espécies já têm Pals bastantes na caixa para um sacrifício.
function herdsOf(box) {
  const count = {}
  for (const pal of box) if (canOffer(pal)) count[pal.species] = (count[pal.species] ?? 0) + 1
  return Object.values(count).filter((n) => n >= HEADS_MIN).length
}

function Pocket({ id, art, count, onOpen }) {
  const { t } = useIdleText()
  return (
    <button className={`ph-pocket ph-pocket-${id}`} title={t(`${id}Text`)} onClick={onOpen}>
      <span className="ph-pocket-art"><img src={art} alt={t(`art_${id}`)} /></span>
      <strong>{t(id)}</strong>
      <small>{t(`${id}Text`)}</small>
      <em>{count}</em>
    </button>
  )
}

export default function Inventory({ engine, game, market, onInfo }) {
  const { t } = useIdleText()
  const [open, setOpen] = useState(null)
  const spheres = SPHERE_IDS.filter((id) => game.spheres[id] > 0)
  const potions = Object.keys(POTION_COSTS).filter((id) => game.potions[id] > 0)
  const stock = Object.values(game.mats).reduce((sum, n) => sum + n, 0)
  const itemCount = game.sphereCount + stock + potions.reduce((sum, id) => sum + game.potions[id], 0)

  if (open) {
    return (
      <>
        <button className="ph-btn ph-bag-back" title={t('tipBackBag')} onClick={() => setOpen(null)}>‹ {t('inventory')}</button>
        {open === 'items' && <Items engine={engine} game={game} spheres={spheres} potions={potions} stocked={stock > 0} />}
        {open === 'incubator' && <Incubator engine={engine} game={game} />}
        {open === 'bless' && <Bless engine={engine} game={game} />}
        {open === 'sacrifice' && <Sacrifice engine={engine} game={game} />}
        {open === 'skins' && <SkinPicker owned={game.closet} worn={game.look.costume} trainer={game.trainer} onChoose={engine.setSkin} />}
        {open === 'skins' && game.closet.length > 0 && <SkinOver engine={engine} game={game} />}
        {open === 'statue' && <Statue engine={engine} game={game} />}
        {open === 'pals' && <Pals engine={engine} game={game} market={market} locked onInfo={onInfo} />}
      </>
    )
  }

  const { tier, stat, cost } = game.bless
  const blessCount = tier > 0 ? <><Stars tier={tier} max={tier} /> {statLine(stat, BLESSINGS[stat][tier - 1], t)}</> : t(cost === 0 ? 'blessWaiting' : 'blessNone')
  const offers = offersOf(game)
  const herds = herdsOf(game.box)
  const quantity = (n, one, many) => `${n} ${t(n === 1 ? one : many)}`
  return (
    <>
      <div className="ph-card ph-bag-top"><Icon name="bag" size={54} /><div><strong>{t('inventory')}</strong><small>{t('pickPocket')}</small></div></div>
      <div className="ph-pockets">
        <Pocket id="items" art={itemsArt} count={quantity(itemCount, 'itemOne', 'itemMany')} onOpen={() => setOpen('items')} />
        <Pocket id="incubator" art={incubatorArt} count={game.eggsReady > 0 ? quantity(game.eggsReady, 'eggReadyOne', 'eggReadyMany') : `${game.nests.filter(Boolean).length}/${NEST_MAX} ${t('incubating')}`} onOpen={() => setOpen('incubator')} />
        <Pocket id="pals" art={chestArt} count={quantity(game.team.length + game.box.length, 'palOne', 'palMany')} onOpen={() => setOpen('pals')} />
        <Pocket id="sacrifice" art={sacrificeArt} count={herds > 0 ? quantity(herds, 'herdOne', 'herdMany') : t('sacNothing')} onOpen={() => setOpen('sacrifice')} />
        <Pocket id="bless" art={blessArt} count={blessCount} onOpen={() => setOpen('bless')} />
        <Pocket id="statue" art={anubisArt} count={offers > 0 ? quantity(offers, 'offerOne', 'offerMany') : t('nothingToOffer')} onOpen={() => setOpen('statue')} />
        <Pocket id="skins" art={wardrobeArt} count={game.skins.length > 0 ? quantity(game.skins.length, 'skinCount', 'skinsCount') : t('noSkinYet')} onOpen={() => setOpen('skins')} />
      </div>
    </>
  )
}

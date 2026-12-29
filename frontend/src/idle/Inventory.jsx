import { memo, useState } from 'react'
import { BOX_MAX, POTIONS, POTION_IDS, SPHERE_IDS, TEAM_MAX, xpToNext } from './engine'
import { PAL_NAMES, SPHERE_NAMES, useIdleText } from './strings'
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

// memo: o jogo redesenha 20 vezes por segundo, e aqui pode haver centenas de Pals parados.
const Box = memo(function Box({ engine, box, full }) {
  const { t } = useIdleText()
  return (
    <>
      <p>{t('depositCount')}: {box.length}/{BOX_MAX}. {t(full ? 'teamFull' : 'depositHint')}</p>
      {box.length === 0 ? <p className="ph-card">{t('emptyDeposit')}</p> : (
        <div className="ph-slots">
          {box.map((pal) => (
            <button key={pal.id} className="ph-slot ph-slot-pal" disabled={full} title={`${t('toTeam')}: ${PAL_NAMES[pal.species]}`} onClick={() => engine.recruit(pal.id)}>
              <PalSprite id={pal.species} />
              <strong>{t('level')} {pal.level}</strong>
              <span>{PAL_NAMES[pal.species]}</span>
            </button>
          ))}
        </div>
      )}
    </>
  )
})

function TeamList({ engine, game }) {
  const { t } = useIdleText()
  return Array.from({ length: TEAM_MAX }, (_, n) => {
    const pal = game.team.find((p) => p.slot === n)
    if (!pal) return <p key={`free${n}`} className="ph-card ph-free">{t('freeSlot')}</p>
    const active = pal.id === game.active
    return (
      <div key={pal.id} className="ph-card ph-entry" aria-current={active || undefined}>
        <PalSprite id={pal.species} walking={active} />
        <div>
          <strong>{PAL_NAMES[pal.species]} {t('level')} {pal.level}</strong>
          <small>{active ? t('inField') : pal.hp <= 0 ? t('faintedState') : `${pal.xp} / ${xpToNext(pal.level)} ${t('xp')}`}</small>
        </div>
        {!active && <button className="ph-btn" title={pal.hp > 0 ? `${t('swapHint')}: ${PAL_NAMES[pal.species]}` : t('swapFainted')} disabled={pal.hp <= 0} onClick={() => engine.setActive(pal.id)}>{t('swapHint')}</button>}
        {!active && <button className="ph-btn" title={`${t('tipStore')}: ${PAL_NAMES[pal.species]}`} disabled={game.box.length >= BOX_MAX} onClick={() => engine.store(pal.id)}>{t('toDeposit')}</button>}
      </div>
    )
  })
}

// Também é a janela do baú da base.
export function Pals({ engine, game }) {
  const { t } = useIdleText()
  const [tab, setTab] = useState('deposit')
  return (
    <>
      <div className="ph-tabs ph-shop-tabs">
        {['deposit', 'squad'].map((id) => <button key={id} className="ph-btn" title={t(`tip_${id}`)} aria-pressed={id === tab} onClick={() => setTab(id)}>{t(id)}</button>)}
      </div>
      {tab === 'deposit' ? <Box engine={engine} box={game.box} full={game.team.length >= TEAM_MAX} /> : <TeamList engine={engine} game={game} />}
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
        {open === 'items' ? <Items engine={engine} game={game} spheres={spheres} potions={potions} /> : <Pals engine={engine} game={game} />}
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

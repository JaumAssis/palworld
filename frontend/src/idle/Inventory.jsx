import { memo, useState } from 'react'
import { BOX_MAX, SPHERE_IDS, TEAM_MAX, xpToNext } from './engine'
import { PAL_NAMES, SPHERE_NAMES, useIdleText } from './strings'
import Icon from './Icon'
import PalSprite from './PalSprite'
import SphereIcon from './SphereIcon'
// Arte gerada por scripts/palidle_bag.py; para mudar, edite o script e rode de novo.
import blessArt from './bag/bless.png'
import chestArt from './bag/chest.png'
import hatcheryArt from './bag/hatchery.png'
import itemsArt from './bag/items.png'
import sacrificeArt from './bag/sacrifice.png'

function Items({ engine, game, ids }) {
  const { t } = useIdleText()
  if (ids.length === 0) return <p>{t('emptyBag')}</p>
  return (
    <>
      <div className="ph-slots">
        {ids.map((id) => (
          <button key={id} className="ph-slot" aria-pressed={id === game.sphere} title={SPHERE_NAMES[id]} onClick={() => engine.useSphere(id)}>
            <SphereIcon id={id} size={44} />
            <strong>{game.spheres[id]}</strong>
            <span className="ph-sr">{SPHERE_NAMES[id]}</span>
          </button>
        ))}
      </div>
      <p>{t('inUse')}: {SPHERE_NAMES[game.sphere]}. {t('bagHint')}</p>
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
            <button key={pal.id} className="ph-slot ph-slot-pal" disabled={full} title={t('toTeam')} onClick={() => engine.recruit(pal.id)}>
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
    const pal = game.team[n]
    if (!pal) return <p key={`free${n}`} className="ph-card ph-free">{t('freeSlot')}</p>
    const active = pal.id === game.active
    return (
      <div key={pal.id} className="ph-card ph-entry" aria-current={active || undefined}>
        <PalSprite id={pal.species} walking={active} />
        <div>
          <strong>{PAL_NAMES[pal.species]} {t('level')} {pal.level}</strong>
          <small>{active ? t('inField') : `${pal.xp} / ${xpToNext(pal.level)} ${t('xp')}`}</small>
        </div>
        {!active && <button className="ph-btn" onClick={() => engine.setActive(pal.id)}>{t('swapHint')}</button>}
        {!active && <button className="ph-btn" disabled={game.box.length >= BOX_MAX} onClick={() => engine.store(pal.id)}>{t('toDeposit')}</button>}
      </div>
    )
  })
}

function Pals({ engine, game }) {
  const { t } = useIdleText()
  const [tab, setTab] = useState('deposit')
  return (
    <>
      <div className="ph-tabs ph-shop-tabs">
        {['deposit', 'squad'].map((id) => <button key={id} className="ph-btn" aria-pressed={id === tab} onClick={() => setTab(id)}>{t(id)}</button>)}
      </div>
      {tab === 'deposit' ? <Box engine={engine} box={game.box} full={game.team.length >= TEAM_MAX} /> : <TeamList engine={engine} game={game} />}
    </>
  )
}

function Pocket({ id, art, count, onOpen }) {
  const { t } = useIdleText()
  return (
    <button className={`ph-pocket ph-pocket-${id}`} disabled={!onOpen} onClick={onOpen}>
      <span className="ph-pocket-art"><img src={art} alt="" /></span>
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

  if (open) {
    return (
      <>
        <button className="ph-btn ph-bag-back" onClick={() => setOpen(null)}>‹ {t('inventory')}</button>
        {open === 'items' ? <Items engine={engine} game={game} ids={spheres} /> : <Pals engine={engine} game={game} />}
      </>
    )
  }

  const quantity = (n, one, many) => `${n} ${t(n === 1 ? one : many)}`
  return (
    <>
      <div className="ph-card ph-bag-top"><Icon name="bag" size={54} /><div><strong>{t('inventory')}</strong><small>{t('pickPocket')}</small></div></div>
      <div className="ph-pockets">
        <Pocket id="items" art={itemsArt} count={quantity(game.sphereCount, 'itemOne', 'itemMany')} onOpen={() => setOpen('items')} />
        <Pocket id="hatchery" art={hatcheryArt} />
        <Pocket id="pals" art={chestArt} count={quantity(game.team.length + game.box.length, 'palOne', 'palMany')} onOpen={() => setOpen('pals')} />
        <Pocket id="sacrifice" art={sacrificeArt} />
        <Pocket id="bless" art={blessArt} />
      </div>
    </>
  )
}

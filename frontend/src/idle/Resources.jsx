import { memo, useState } from 'react'
import { MATERIALS } from './gear/gear'
import { MADE } from './gear/recipes'
import { materialSource } from './gearText'
import { spaceOf } from './storageRules'
import { useIdleText } from './strings'
import Icon from './Icon'
import ItemIcon from './ItemIcon'

const IDS = Object.keys(MATERIALS).sort((a, b) => MATERIALS[a].rarity - MATERIALS[b].rarity || MATERIALS[a].price - MATERIALS[b].price)

// Todos os materiais, com os que a pessoa ainda não tem apagados; com owned, só os que ela tem. memo: ver Bag, em Equipment.jsx.
const Shelf = memo(function Shelf({ mats, limit, owned, chosen, onChoose }) {
  const { t, num } = useIdleText()
  return (
    <div className="ph-slots ph-bag-gear">
      {(owned ? IDS.filter((id) => mats[id] > 0) : IDS).map((id) => (
        <button key={id} className={`ph-slot ph-rare-${MATERIALS[id].rarity}${mats[id] ? '' : ' ph-missing'}${mats[id] >= limit ? ' ph-slot-full' : ''}`} aria-pressed={id === chosen} title={`${t(`item_${id}`)}: ${num(mats[id] ?? 0)}${mats[id] >= limit ? ` (${t('matFull')})` : ''}`} onClick={() => onChoose(id)}>
          <ItemIcon id={id} icon={MATERIALS[id].icon} />
          <strong>{num(mats[id] ?? 0)}</strong>
        </button>
      ))}
    </div>
  )
})

// O armário da base: o que os Pals deixam ao cair. owned: só o que há em estoque, para o Inventário.
export default function Resources({ engine, game, owned = false }) {
  const { t, num } = useIdleText()
  const [chosen, choose] = useState(null)
  const limit = spaceOf(game, 'mats')
  const count = game.mats[chosen] ?? 0
  const item = chosen && (count > 0 || !owned) && MATERIALS[chosen]
  return (
    <>
      {!owned && <p className="ph-card">{t('resourcesNote')} {Number.isFinite(limit) ? t('cabinetHolds').replace('{n}', num(limit)) : t('cabinetEndless')}</p>}
      {item && (
        <section className={`ph-card ph-gear-detail ph-rare-${item.rarity}`} aria-live="polite">
          <ItemIcon id={chosen} icon={item.icon} size={96} />
          <div>
            <strong>{t(`item_${chosen}`)}</strong>
            <small>{t('owned')}: {num(count)}{Number.isFinite(limit) && `/${num(limit)}`} · {num(item.price)} {t('coins')}</small>
            <p>{materialSource(chosen, t)}{Object.hasOwn(MADE, chosen) && ` ${t('madeAtBench')}`}</p>
          </div>
          <div className="ph-pal-actions">
            {[1, 10, count].filter((n, at, list) => n > 0 && list.indexOf(n) === at).map((n) => (
              <button key={n} className="ph-btn" disabled={count < n} title={`${t('sell')} ${n}: ${num(n * item.price)} ${t('coins')}`} onClick={() => engine.sellMaterial(chosen, n)}>
                {t('sell')} {n === count && n > 1 ? t('sellAll') : n} <Icon name="coin" size={18} /> {num(n * item.price)}
              </button>
            ))}
          </div>
        </section>
      )}
      <Shelf mats={game.mats} limit={limit} owned={owned} chosen={chosen} onChoose={choose} />
    </>
  )
}

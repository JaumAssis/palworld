import { MATERIALS } from './gear/gear'
import { SPACE, SPACES, canExpand, spaceCost, spaceLevel, spaceOf, spaceTop } from './storageRules'
import { useIdleText } from './strings'
import Icon from './Icon'
import ItemIcon from './ItemIcon'

const ICONS = { box: 'chest', mats: 'cabinet' }

function Expand({ engine, game, id }) {
  const { t, num } = useIdleText()
  const level = spaceLevel(game, id)
  const cost = spaceCost(id, level)
  const ready = canExpand(game, id)
  const size = (n) => (Number.isFinite(n) ? num(n) : t('noLimit'))
  return (
    <article className="ph-card ph-fort">
      <strong><span className="ph-space-name"><Icon name={ICONS[id]} size={32} />{t(`space_${id}`)}</span><small>{t('level')} {level + 1}/{spaceTop(id) + 1}</small></strong>
      <p>{t(`space_${id}Text`)}</p>
      <p className="ph-space-sizes">
        <b>{size(spaceOf(game, id))}</b>
        {cost && <><span className="ph-space-to"><Icon name="arrow" size={16} alt={t('nextLevel')} /></span><b className="ph-space-next">{size(SPACE[id][level + 1])}</b></>}
      </p>
      {id === 'box' && <p className="ph-note">{t('depositCount')}: {num(game.box.length)}/{num(spaceOf(game, id))}</p>}
      {cost && (
        <ul className="ph-needs">
          <li className={game.coins >= cost.coins ? '' : 'ph-need-low'}><span><Icon name="coin" /> <b>{num(cost.coins)}</b> {t('coins')}</span></li>
          {Object.entries(cost.needs).map(([one, n]) => (
            <li key={one} className={(game.mats[one] ?? 0) >= n ? '' : 'ph-need-low'}><span><ItemIcon id={one} icon={MATERIALS[one].icon} size={24} />{t(`item_${one}`)} <b>{num(game.mats[one] ?? 0)}/{num(n)}</b></span></li>
          ))}
        </ul>
      )}
      <button className="ph-btn" disabled={!ready} title={!cost ? t('max') : ready ? `${t('upgrade')}: ${t(`space_${id}`)}` : t('fortMissing')} onClick={() => engine.expand(id)}>{t(cost ? 'upgrade' : 'max')}</button>
    </article>
  )
}

// Aberta pelos botões ao lado do baú e do armário da base: aumentar quanto cabe em cada um.
export default function Storage({ engine, game }) {
  const { t } = useIdleText()
  return (
    <>
      <p className="ph-card">{t('spaceNote')}</p>
      <div className="ph-forts">{SPACES.map((id) => <Expand key={id} engine={engine} game={game} id={id} />)}</div>
    </>
  )
}

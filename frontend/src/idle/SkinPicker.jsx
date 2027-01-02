import { skinName } from './skinText'
import { useIdleText } from './strings'
import SkinArt from './SkinArt'

// O armário, no Inventário: só as skins que a pessoa pode vestir agora: as dela e, com o VIP, as do VIP. As outras estão no app Skins (SkinShop.jsx).
export default function SkinPicker({ owned, worn, trainer, onChoose }) {
  const { t } = useIdleText()
  if (owned.length === 0) return <p className="ph-card">{t('wardrobeEmpty')}</p>
  return (
    <section className="ph-card ph-skins" aria-label={t('skins')}>
      <p>{t('skinNote')}</p>
      <div className="ph-skin-list">
        <button className="ph-btn" title={t('tipNoSkin')} aria-pressed={!worn} onClick={() => onChoose('')}><span><strong>{t('noSkin')}</strong><small>{t('tipNoSkin')}</small></span></button>
        {owned.map((id) => (
          <button key={id} className="ph-btn" title={t('tipSkin')} aria-pressed={worn === id} onClick={() => onChoose(id)}>
            <SkinArt id={id} trainer={trainer} size={96} />
            <span><strong>{skinName(id, t)}</strong><small>{t(worn === id ? 'skinOn' : 'tipSkin')}</small></span>
          </button>
        ))}
      </div>
    </section>
  )
}

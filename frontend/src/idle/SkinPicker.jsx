import { SKIN_IDS } from './skins'
import { useIdleText } from './strings'
import SkinArt from './SkinArt'

// Escolher a skin. As que faltam aparecem apagadas, com o jeito de ganhar.
export default function SkinPicker({ owned, worn, trainer, onChoose }) {
  const { t } = useIdleText()
  return (
    <section className="ph-card ph-skins" aria-label={t('skins')}>
      <div className="ph-sorts">
        <strong>{t('skins')}</strong>
        <button className="ph-btn" title={t('tipNoSkin')} aria-pressed={!worn} onClick={() => onChoose('')}>{t('noSkin')}</button>
      </div>
      <p>{t('skinNote')}</p>
      <div className="ph-skin-list">
        {SKIN_IDS.map((id) => {
          const has = owned.includes(id)
          return (
            <button key={id} className={`ph-btn${has ? '' : ' ph-missing'}`} disabled={!has} title={t(has ? 'tipSkin' : `skinFrom_${id}`)} aria-pressed={worn === id} onClick={() => onChoose(id)}>
              <SkinArt id={id} trainer={trainer} size={96} />
              <span><strong>{t(`skin_${id}`)}</strong><small>{has ? t(worn === id ? 'skinOn' : 'skinOwned') : t(`skinFrom_${id}`)}</small></span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

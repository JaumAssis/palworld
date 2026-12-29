import { giftText } from './giftText'
import { useIdleText } from './strings'
import Icon from './Icon'
import PalSprite from './PalSprite'
import PixelText from './PixelText'
import PotionIcon from './PotionIcon'
import SphereIcon from './SphereIcon'

function Art({ item: { kind, id, species, lucky } }) {
  if (kind === 'pal') return <PalSprite id={species} kind={lucky ? 'lucky' : undefined} size={48} />
  if (kind === 'sphere' || id === 'capture') return <SphereIcon id={kind === 'sphere' ? id : 'pal'} size={36} />
  if (kind === 'potion') return <PotionIcon id={id} />
  return <Icon name={{ coins: 'coin', doge: 'doge' }[kind] ?? id} size={36} />
}

// Presentes que o admin mandou. Já estão com a pessoa quando a janela abre: ela só mostra.
export default function GiftWindow({ gifts, onClose }) {
  const { t } = useIdleText()
  return (
    <div className="ph-panel ph-window ph-window-gift" role="dialog" aria-label={t('giftTitle')}>
      <h2 className="ph-title"><PixelText>{t('giftTitle')}</PixelText></h2>
      <div className="ph-scroll">
        <p>{t('giftText')}</p>
        {gifts.map(({ id, items, note }) => (
          <section key={id} className="ph-card">
            {note && <p>{note}</p>}
            <ul>{items.map((item, n) => <li key={n}><Art item={item} /> <strong>{giftText(item, t)}</strong></li>)}</ul>
          </section>
        ))}
        <button className="ph-btn" autoFocus title={t('tipGiftOk')} onClick={onClose}>{t('giftOk')}</button>
      </div>
    </div>
  )
}

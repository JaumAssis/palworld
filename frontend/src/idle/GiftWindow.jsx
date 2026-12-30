import { giftText } from './giftText'
import { useIdleText } from './strings'
import GiftArt from './GiftArt'
import PixelText from './PixelText'

// Presentes que o admin mandou e prêmios de missões que ficaram sem resgatar (noteKey). Já estão com a pessoa quando a janela abre: ela só mostra.
export default function GiftWindow({ gifts, onClose }) {
  const { t } = useIdleText()
  return (
    <div className="ph-panel ph-window ph-window-gift" role="dialog" aria-label={t('giftTitle')}>
      <h2 className="ph-title"><PixelText>{t('giftTitle')}</PixelText></h2>
      <div className="ph-scroll">
        <p>{t('giftText')}</p>
        {gifts.map(({ id, items, note, noteKey }) => (
          <section key={id} className="ph-card">
            {(note || noteKey) && <p>{note || t(noteKey)}</p>}
            <ul>{items.map((item, n) => <li key={n}><GiftArt item={item} /> <strong>{giftText(item, t)}</strong></li>)}</ul>
          </section>
        ))}
        <button className="ph-btn" autoFocus title={t('tipGiftOk')} onClick={onClose}>{t('giftOk')}</button>
      </div>
    </div>
  )
}

import { giftText } from './giftText'
import { useIdleText } from './strings'
import GiftArt from './GiftArt'
import PixelText from './PixelText'

// Presentes que o admin mandou, prêmios de missões que ficaram sem resgatar e o fim de uma descida nas Masmorras (noteKey). Já estão com a pessoa quando a janela abre: ela só mostra.
export default function GiftWindow({ gifts, onClose }) {
  const { t } = useIdleText()
  const title = t(gifts.every(({ noteKey }) => noteKey?.startsWith('dungeon')) ? 'dungeon' : 'giftTitle')
  const full = gifts.some(({ items }) => items.length > 0)
  return (
    <div className="ph-panel ph-window ph-window-gift" role="dialog" aria-label={title}>
      <h2 className="ph-title"><PixelText>{title}</PixelText></h2>
      <div className="ph-scroll">
        {full && <p>{t('giftText')}</p>}
        {gifts.map(({ id, items, note, noteKey, value }) => (
          <section key={id} className="ph-card">
            {(note || noteKey) && <p>{note || t(noteKey).replace('{n}', value)}</p>}
            <ul>{items.map((item, n) => <li key={n}><GiftArt item={item} /> <strong>{giftText(item, t)}</strong></li>)}</ul>
          </section>
        ))}
        <button className="ph-btn" autoFocus title={t('tipGiftOk')} onClick={onClose}>{t(full ? 'giftOk' : 'close')}</button>
      </div>
    </div>
  )
}

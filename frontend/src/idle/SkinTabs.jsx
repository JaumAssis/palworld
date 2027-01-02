import { useIdleText } from './strings'

const WHO = ['skinsPerson', 'skinsPals']

// De quem são as skins que aparecem embaixo: do personagem ou dos Pals.
export default function SkinTabs({ who, onChange }) {
  const { t } = useIdleText()
  return (
    <div className="ph-tabs ph-shop-tabs">
      {WHO.map((id) => <button key={id} className="ph-btn" title={t(`tip_${id}`)} aria-pressed={id === who} onClick={() => onChange(id)}>{t(id)}</button>)}
    </div>
  )
}

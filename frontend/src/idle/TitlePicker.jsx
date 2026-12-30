import { useEffect, useRef, useState } from 'react'
import { earnedTitles } from './titleRules'
import { useIdleText } from './strings'
import { useTitles } from './specialTitles'

// Lista só com os títulos que a pessoa já ganhou. Fecha no X, no Esc, clicando fora ou escolhendo um.
function TitleList({ record, won, title, onChoose, onClose }) {
  const { t } = useIdleText()
  const ref = useRef(null)
  const { special, showTitle } = useTitles()
  const earned = [...special, ...earnedTitles(record, won)] // os especiais, dados pelo admin, vêm primeiro

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal()
  }, [])

  function choose(id) {
    onChoose(id)
    ref.current.close()
  }

  return (
    <dialog
      ref={ref} className="ph-dialog" aria-label={t('yourTitles')} onClose={onClose}
      onKeyDown={(e) => { if (e.key === 'Escape') e.stopPropagation() }} // o Esc fecha só a lista, não a janela de baixo
      onMouseDown={(e) => { if (e.target === e.currentTarget) ref.current.close() }}
    >
      <div className="ph-panel ph-title-list">
        <header>
          <strong>{t('yourTitles')}</strong>
          <button className="ph-btn" title={t('close')} aria-label={t('close')} onClick={() => ref.current.close()}>×</button>
        </header>
        {earned.length === 0 && <p>{t('noTitlesYet')}</p>}
        {earned.map(({ id }) => (
          <button key={id} className="ph-btn" title={t('tipTitle')} aria-pressed={title === id} style={{ color: title === id ? undefined : showTitle(id).color }} onClick={() => choose(id)}>{showTitle(id).text}</button>
        ))}
      </div>
    </dialog>
  )
}

// O título em uso: "Nenhum" e, ao lado, o escolhido, que abre a lista para trocar.
export default function TitlePicker({ record, won, title, onChoose }) {
  const { t } = useIdleText()
  const { showTitle } = useTitles()
  const worn = showTitle(title)
  const [open, setOpen] = useState(false)
  return (
    <div className="ph-sorts" role="group" aria-label={t('titlePick')}>
      <span>{t('titlePick')}:</span>
      <button className="ph-btn" title={t('tipNoTitle')} aria-pressed={!worn} onClick={() => onChoose('')}>{t('noTitle')}</button>
      <button className="ph-btn" title={t('tipPickTitle')} aria-pressed={Boolean(worn)} aria-haspopup="dialog" onClick={() => setOpen(true)}>{worn ? worn.text : t('pickTitle')}</button>
      {open && <TitleList record={record} won={won} title={title} onChoose={onChoose} onClose={() => setOpen(false)} />}
    </div>
  )
}

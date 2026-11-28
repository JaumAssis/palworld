import { useState } from 'react'
import { useLearningT } from './learningI18n'
import './learning.css'

// Filtro por tema (curso) das listas de Instalação e Minigames: só o botão "Filtros por tema" e o
// painel de chips (Lógica, Python, Rust...), sem barra de pesquisa. Seleção múltipla = união.
// O estado vem de useCourseFilter.js (URL ?temas=a,b). `courses` = [{ id, titleKey }].

export default function CourseFilter({ courses, selected, onChange }) {
  const t = useLearningT()
  const [open, setOpen] = useState(selected.length > 0)

  const toggle = id => onChange(selected.includes(id) ? selected.filter(x => x !== id) : [...selected, id])

  return (
    <>
      <div className="learn-catalog-tools">
        <button
          type="button"
          className="learn-btn learn-btn--ghost learn-filter-toggle"
          onClick={() => setOpen(value => !value)}
          aria-expanded={open}
          aria-controls="learn-filter-panel"
        >
          {t('catalogFiltersButton')}
          {selected.length > 0 && <span className="learn-filter-badge">{selected.length}</span>}
        </button>
      </div>

      {open && (
        <div id="learn-filter-panel" className="learn-filter-panel" role="group" aria-label={t('catalogFiltersTitle')}>
          {courses.map(course => {
            const on = selected.includes(course.id)
            return (
              <button
                key={course.id}
                type="button"
                className={`learn-chip${on ? ' learn-chip--on' : ''}`}
                aria-pressed={on}
                onClick={() => toggle(course.id)}
              >
                {t(course.titleKey)}
              </button>
            )
          })}
          {selected.length > 0 && (
            <button type="button" className="learn-chip-clear" onClick={() => onChange([])}>
              {t('catalogFiltersClear')}
            </button>
          )}
        </div>
      )}
    </>
  )
}

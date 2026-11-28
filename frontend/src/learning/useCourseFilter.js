import { useSearchParams } from 'react-router-dom'

// Estado do filtro por tema (curso) das listas de Instalação e Minigames (ver CourseFilter.jsx).
// Fica na URL (?temas=a,b); ids desconhecidos são ignorados. `courses` = [{ id }].
export function useCourseFilter(courses) {
  const [params, setParams] = useSearchParams()
  const valid = new Set(courses.map(course => course.id))
  const selected = (params.get('temas') ?? '').split(',').filter(id => valid.has(id))

  function setSelected(ids) {
    const next = new URLSearchParams(params)
    if (ids.length > 0) next.set('temas', ids.join(',')); else next.delete('temas')
    setParams(next, { replace: true })
  }

  return { selected, setSelected, isActive: selected.length > 0 }
}

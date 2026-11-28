import { Link, useNavigate } from 'react-router-dom'
import { useLearningT } from './learningI18n'
import { TerminalTopBar } from './LearningUI'
import { GUIDES, COURSES_IN_ORDER } from './guides/registry'
import CourseFilter from './CourseFilter'
import { useCourseFilter } from './useCourseFilter'
import './learning.css'

// Lista de guias de instalação (/learning/instalacao): primeiro os que servem para todos os cursos
// (terminal, editor, Git, WSL2), depois uma seção por curso do catálogo com as ferramentas dele.
// Um mesmo guia aparece em todos os cursos que o usam (ex.: Docker). Só metadados — o texto do guia
// é carregado quando a pessoa abre (ver guides/registry.js).
function GuideNode({ guide, onOpen }) {
  return (
    <button className="learn-node learn-node--available" onClick={() => onOpen(guide.id)}>
      <span className="learn-node-icon">{guide.icon}</span>
      <span className="learn-node-body">
        <span className="learn-node-title">{guide.title}</span>
        <span className="learn-node-goal">{guide.summary}</span>
      </span>
    </button>
  )
}

export default function LearningInstallList() {
  const t = useLearningT()
  const navigate = useNavigate()
  const open = id => navigate(`/learning/instalacao/${id}`)

  const baseGuides = GUIDES.filter(g => g.group === 'base')
  const allCourseSections = COURSES_IN_ORDER
    .map(course => ({ course, guides: GUIDES.filter(g => g.courseIds.includes(course.id)) }))
    .filter(section => section.guides.length > 0)
  const filter = useCourseFilter(allCourseSections.map(section => section.course))
  // Com filtro ativo, só as seções dos cursos marcados (a seção "para todos" volta ao limpar).
  const courseSections = filter.isActive ? allCourseSections.filter(section => filter.selected.includes(section.course.id)) : allCourseSections

  return (
    <div className="learn-page">
      <div className="learn-container">
        <TerminalTopBar promptPath="instalacao">
          <Link to="/learning" className="learn-back-link">{t('backToLandingButton')}</Link>
        </TerminalTopBar>

        <header className="learn-hero">
          <h1 className="learn-hero-title">{t('installListTitle')}</h1>
          <p className="learn-hero-subtitle">{t('installListSubtitle')}</p>
        </header>

        <p className="learn-install-note">{t('installListNote')}</p>

        <CourseFilter courses={allCourseSections.map(section => section.course)} selected={filter.selected} onChange={filter.setSelected} />

        {!filter.isActive && (
          <section className="learn-module" style={{ '--module-accent': '#38bdf8' }}>
            <div className="learn-module-header">
              <h2 className="learn-module-title">{t('installBaseSection')}</h2>
            </div>
            <div className="learn-lesson-list">
              {baseGuides.map(guide => <GuideNode key={guide.id} guide={guide} onOpen={open} />)}
            </div>
          </section>
        )}

        <h2 className="learn-install-heading">{t('installCourseSection')}</h2>
        {courseSections.map(({ course, guides }) => (
          <section key={course.id} className="learn-module" style={{ '--module-accent': '#00e5a0' }}>
            <div className="learn-module-header">
              <h3 className="learn-module-title">{t(course.titleKey)}</h3>
            </div>
            <div className="learn-lesson-list">
              {guides.map(guide => <GuideNode key={guide.id} guide={guide} onOpen={open} />)}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}

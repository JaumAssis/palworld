import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLearningT } from './learningI18n'
import { TerminalTopBar, Spinner, ErrorNotice } from './LearningUI'
import { RichText, CopyableCode, StepList } from './InstallParts'
import { findGuide, COURSES_IN_ORDER } from './guides/registry'
import './learning.css'

// Um guia de instalação (/learning/instalacao/:toolId). O conteúdo vem de guides/<id>.js, carregado
// só quando a página abre. Formato do arquivo de guia (export default):
//   { intro, requirements[], os: { windows|macos|linux|todos: { note?, steps: [{ title, body, code? }] } },
//     verify: { body, code?, expected? }, firstSteps[], troubleshooting: [{ problem, fix }],
//     safety[], links: [{ label, url }] }
// A aba do sistema operacional é escolhida pelo navegador (e a pessoa pode trocar). Links só são
// exibidos se começarem com https:// (e abrem com noopener noreferrer).
const OS_ORDER = ['windows', 'macos', 'linux', 'todos']

function detectOs() {
  const source = String(
    (typeof navigator !== 'undefined' && (navigator.userAgentData?.platform || navigator.platform || navigator.userAgent)) || ''
  ).toLowerCase()
  if (/mac|iphone|ipad/.test(source)) return 'macos'
  if (/windows|^win/.test(source)) return 'windows'
  if (/linux|x11|cros|android/.test(source)) return 'linux'
  return 'windows'
}

export default function LearningInstallGuide({ toolId }) {
  const t = useLearningT()
  const entry = findGuide(toolId)
  const [state, setState] = useState({ status: entry ? 'loading' : 'notfound', guide: null })
  const [chosenOs, setChosenOs] = useState(null)

  useEffect(() => {
    if (!entry) return
    let cancelled = false
    entry.load()
      .then(mod => { if (!cancelled) setState({ status: 'ready', guide: mod.default }) })
      .catch(() => { if (!cancelled) setState({ status: 'error', guide: null }) })
    return () => { cancelled = true }
  }, [entry])

  const guide = state.guide
  const osKeys = guide ? OS_ORDER.filter(k => guide.os?.[k]) : []
  const detected = detectOs()
  const activeOs = chosenOs && osKeys.includes(chosenOs)
    ? chosenOs
    : (osKeys.includes(detected) ? detected : osKeys[0])
  const osBlock = guide && activeOs ? guide.os[activeOs] : null
  const courses = entry ? COURSES_IN_ORDER.filter(c => entry.courseIds.includes(c.id)) : []
  const safeLinks = guide ? (guide.links ?? []).filter(l => typeof l.url === 'string' && l.url.startsWith('https://')) : []

  return (
    <div className="learn-page">
      <div className="learn-container">
        <TerminalTopBar promptPath={`instalacao/${toolId}`}>
          <Link to="/learning/instalacao" className="learn-back-link">{t('installBackToList')}</Link>
        </TerminalTopBar>

        {state.status === 'notfound' && <ErrorNotice>{t('installNotFound')}</ErrorNotice>}
        {state.status === 'error' && <ErrorNotice>{t('installLoadError')}</ErrorNotice>}

        {entry && (
          <header className="learn-hero">
            <h1 className="learn-hero-title">{entry.icon} {entry.title}</h1>
            <p className="learn-hero-subtitle">{entry.summary}</p>
            {courses.length > 0 && (
              <p className="learn-install-used">
                {t('installUsedIn')}{' '}
                {courses.map((c, i) => (
                  <span key={c.id}>
                    {i > 0 && ', '}
                    <Link to={`/learning/${c.id}`} className="learn-install-course-link">{t(c.titleKey)}</Link>
                  </span>
                ))}
              </p>
            )}
          </header>
        )}

        {state.status === 'loading' && <Spinner label={t('installLoading')} />}

        {state.status === 'ready' && guide && (
          <>
            <section className="learn-panel learn-install-panel">
              <h2 className="learn-install-title">{t('installIntroTitle')}</h2>
              <RichText text={guide.intro} />
            </section>

            <section className="learn-panel learn-install-panel">
              <h2 className="learn-install-title">{t('installRequirementsTitle')}</h2>
              <ul className="learn-install-list">
                {guide.requirements.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </section>

            <section className="learn-panel learn-install-panel">
              <h2 className="learn-install-title">{t('installStepsTitle')}</h2>
              {osKeys.length > 1 && (
                <div className="learn-os-tabs" role="tablist" aria-label={t('installOsLabel')}>
                  {osKeys.map(k => (
                    <button
                      key={k}
                      type="button"
                      role="tab"
                      aria-selected={k === activeOs}
                      className={`learn-os-tab${k === activeOs ? ' learn-os-tab--active' : ''}`}
                      onClick={() => setChosenOs(k)}
                    >
                      {t(`osName_${k}`)}
                    </button>
                  ))}
                </div>
              )}
              {osBlock?.note && <p className="learn-callout">{osBlock.note}</p>}
              {osBlock && <StepList steps={osBlock.steps} copyLabel={t('installCopy')} copiedLabel={t('installCopied')} />}
            </section>

            <section className="learn-panel learn-install-panel">
              <h2 className="learn-install-title">{t('installVerifyTitle')}</h2>
              <RichText text={guide.verify.body} />
              {guide.verify.code && <CopyableCode code={guide.verify.code} copyLabel={t('installCopy')} copiedLabel={t('installCopied')} />}
              {guide.verify.expected && (
                <p className="learn-install-expected"><strong>{t('installExpectedLabel')}</strong> {guide.verify.expected}</p>
              )}
            </section>

            <section className="learn-panel learn-install-panel">
              <h2 className="learn-install-title">{t('installFirstStepsTitle')}</h2>
              <StepList steps={guide.firstSteps} copyLabel={t('installCopy')} copiedLabel={t('installCopied')} />
            </section>

            <section className="learn-panel learn-install-panel">
              <h2 className="learn-install-title">{t('installTroubleTitle')}</h2>
              {guide.troubleshooting.map((item, i) => (
                <details key={i} className="learn-details">
                  <summary>{item.problem}</summary>
                  <RichText text={item.fix} className="learn-step-text" />
                </details>
              ))}
            </section>

            <section className="learn-panel learn-install-panel learn-install-panel--safety">
              <h2 className="learn-install-title">{t('installSafetyTitle')}</h2>
              <ul className="learn-install-list">
                {guide.safety.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </section>

            {safeLinks.length > 0 && (
              <section className="learn-panel learn-install-panel">
                <h2 className="learn-install-title">{t('installLinksTitle')}</h2>
                <ul className="learn-install-list">
                  {safeLinks.map((l, i) => (
                    <li key={i}>
                      <a href={l.url} target="_blank" rel="noopener noreferrer" className="learn-install-link">{l.label}</a>
                    </li>
                  ))}
                </ul>
                <p className="learn-install-note">{t('installOfficialNote')}</p>
              </section>
            )}

            {courses.length > 0 && (
              <div className="learn-install-actions">
                {courses.map(c => (
                  <Link key={c.id} to={`/learning/${c.id}`} className="learn-btn learn-btn--ghost">
                    {t('installGoToCourse', { title: t(c.titleKey) })}
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

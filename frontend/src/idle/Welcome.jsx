import { useState } from 'react'
import { Link } from 'react-router-dom'
import { STARTERS } from './balance'
import { TRAINERS } from './engine'
import { COLORS, NICK_MAX, ORIGINAL, PARTS, cleanNick, swatch } from './look'
import { PAL_NAMES, useIdleText } from './strings'
import LangButton from './LangButton'
import MapBackdrop from './MapBackdrop'
import PalSprite from './PalSprite'
import PixelText from './PixelText'
import PixelTitle from './PixelTitle'
import TrainerSprite from './TrainerSprite'

function Creator({ profile, onChange, onNext }) {
  const { t } = useIdleText()
  const { trainer, look, nick } = profile
  const [failed, setFailed] = useState(false)

  function handleSubmit(e) {
    e.preventDefault()
    const clean = cleanNick(nick)
    if (!clean) {
      setFailed(true)
      return
    }
    onChange({ ...profile, nick: clean })
    onNext()
  }

  return (
    <form className="pi-creator" onSubmit={handleSubmit}>
      <div className="pi-creator-stage">
        <TrainerSprite trainer={trainer} look={look} size={192} walking />
        <div>
          {['left', 'back', 'right'].map((dir) => <TrainerSprite key={dir} trainer={trainer} look={look} dir={dir} walking />)}
        </div>
      </div>
      <div className="pi-creator-form">
        <label className="pi-nick">
          {t('nick')}
          <input
            value={nick}
            onChange={(e) => { onChange({ ...profile, nick: e.target.value }); setFailed(false) }}
            maxLength={NICK_MAX}
            autoComplete="off"
            spellCheck="false"
            aria-invalid={failed}
            aria-describedby="nick-hint"
          />
        </label>
        <p id="nick-hint" className={failed ? 'pi-hint pi-hint-error' : 'pi-hint'} role={failed ? 'alert' : undefined}>{t(failed ? 'nickError' : 'nickHint')}</p>
        <div className="pi-choice" role="group" aria-label={t('character')}>
          {TRAINERS.map((id) => (
            <button key={id} type="button" title={`${t('tipTrainer')}: ${t(id)}`} aria-pressed={id === trainer} onClick={() => onChange({ ...profile, trainer: id })}>{t(id)}</button>
          ))}
        </div>
        {PARTS.map((part) => (
          <div key={part} className="pi-colors" role="group" aria-label={t(part)}>
            <span>{t(part)}</span>
            {['original', ...Object.keys(COLORS[part])].map((id, n) => (
              <button
                key={id}
                type="button"
                style={{ background: swatch(trainer, part, id) }}
                aria-pressed={look[part] === id}
                title={`${t(part)} ${n + 1}`}
                aria-label={`${t(part)} ${n + 1}`}
                onClick={() => onChange({ ...profile, look: { ...look, [part]: id } })}
              />
            ))}
          </div>
        ))}
        <button className="pl-cta pl-cta-small" title={t('tipNext')}>{t('next')}</button>
      </div>
    </form>
  )
}

// Primeira vez no jogo: a pessoa cria o personagem e escolhe o primeiro Pal. A apresentação da
// tela (Tour) vem em seguida, já com o jogo aberto.
export default function Welcome({ engine }) {
  const { t } = useIdleText()
  const [step, setStep] = useState('look')
  const [profile, setProfile] = useState({ trainer: TRAINERS[0], look: ORIGINAL, nick: '' })
  return (
    <main className="pl-page pi-start">
      <MapBackdrop hunt="meadow" x={1180} y={760} />
      <header className="pi-start-top">
        <Link to="/idle" aria-label={t('home')}><PixelTitle /></Link>
        <LangButton />
      </header>
      <section className="pl-panel pi-starter">
        {step === 'look' ? (
          <>
            <h2><PixelText>{t('createTitle')}</PixelText></h2>
            <Creator profile={profile} onChange={setProfile} onNext={() => setStep('pal')} />
          </>
        ) : (
          <>
            <h2><PixelText>{t('chooseStarter')}</PixelText></h2>
            <p className="pi-hint">{t('starterHint')}</p>
            <div className="pi-starter-list">
              {STARTERS.map((id) => (
                <button key={id} className="pi-starter-option" title={`${t('tipStarter')} ${PAL_NAMES[id]}`} onClick={() => engine.chooseStarter(id, profile)}>
                  <PalSprite id={id} size={128} walking />
                  {PAL_NAMES[id]}
                </button>
              ))}
            </div>
            <button className="pi-back" title={t('tipBackLook')} onClick={() => setStep('look')}>‹ {t('back')}</button>
          </>
        )}
      </section>
    </main>
  )
}

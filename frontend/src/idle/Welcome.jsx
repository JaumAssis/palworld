import { useState } from 'react'
import { Link } from 'react-router-dom'
import { STARTERS, STARTER_LEVEL } from './balance'
import { TRAINERS } from './engine'
import { COLORS, ORIGINAL, PARTS, swatch } from './look'
import { reserveNick } from './social'
import { PAL_NAMES, useIdleText } from './strings'
import LangButton from './LangButton'
import MapBackdrop from './MapBackdrop'
import NickField from './NickField'
import PalSprite from './PalSprite'
import PixelText from './PixelText'
import PixelTitle from './PixelTitle'
import TrainerSprite from './TrainerSprite'

function Creator({ profile, onChange, onNext }) {
  const { t } = useIdleText()
  const { trainer, look, nick } = profile
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  // O nickname é reservado no servidor antes de seguir: dois jogadores nunca ficam com o mesmo.
  async function handleSubmit(e) {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    const result = await reserveNick(nick)
    setBusy(false)
    if (!result.nick) {
      setError(result.error)
      return
    }
    onChange((now) => ({ ...now, nick: result.nick })) // a cor pode ter mudado durante a espera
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
        <NickField value={nick} error={error} onChange={(next) => { onChange({ ...profile, nick: next }); setError(null) }} />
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
        <button className="pl-cta pl-cta-small" disabled={busy} title={t('tipNext')}>{t(busy ? 'checking' : 'next')}</button>
      </div>
    </form>
  )
}

// Primeira vez no jogo: a pessoa cria o personagem e escolhe o primeiro Pal. A apresentação da
// tela (Tour) vem em seguida, já com o jogo aberto.
export default function Welcome({ engine, nick = '' }) {
  const { t } = useIdleText()
  const [step, setStep] = useState('look')
  const [profile, setProfile] = useState({ trainer: TRAINERS[0], look: ORIGINAL, nick })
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
                  <small>{t('level')} {STARTER_LEVEL}</small>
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

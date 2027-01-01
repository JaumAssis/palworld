import { useId, useState } from 'react'
import { CHOICES, SOUNDS, setSetting, useAutoSize, useSettings } from './preferences'
import { SIGN_DAYS } from './signs'
import { playSound } from './sounds'
import { useIdleText } from './strings'
import { useMobile } from './useMobile'
import Accounts from './Accounts'
import Icon from './Icon'
import Support from './Support'

// Uma linha: o nome, o ? que abre a explicação e, à direita, o que dá para escolher.
function Row({ id, children }) {
  const { t } = useIdleText()
  const [open, setOpen] = useState(false)
  const hint = useId()
  return (
    <div className="ph-card ph-option">
      <strong>{t(`set_${id}`)}</strong>
      <button className="ph-hint" title={t('whatIsIt')} aria-label={`${t('whatIsIt')} ${t(`set_${id}`)}`} aria-expanded={open} aria-controls={hint} onClick={() => setOpen(!open)}>?</button>
      <div className="ph-choices">{children}</div>
      {open && <p id={hint}>{t(`set_${id}Text`)}</p>}
    </div>
  )
}

function Switch({ id, onChange }) {
  const { t } = useIdleText()
  const on = useSettings()[id]
  const change = () => {
    setSetting(id, !on)
    onChange?.(!on)
  }
  return (
    <Row id={id}>
      <button className="ph-switch" role="switch" aria-checked={on} aria-label={t(`set_${id}`)} title={t(on ? 'turnOff' : 'turnOn')} onClick={change}><i />{t(on ? 'on' : 'off')}</button>
    </Row>
  )
}

function Choice({ id, name, onChange }) {
  const { t } = useIdleText()
  const now = useSettings()[id]
  return (
    <Row id={id}>
      {CHOICES[id].map((value) => (
        <button key={value} className="ph-btn" aria-pressed={value === now} title={`${t(`set_${id}`)}: ${name(value)}`} onClick={() => { setSetting(id, value); onChange?.() }}>{name(value)}</button>
      ))}
    </Row>
  )
}

function Audio() {
  const { t } = useIdleText()
  return (
    <>
      <Choice id="volume" name={(value) => t(`volume_${value}`)} onChange={() => playSound('capture')} />
      {SOUNDS.map((id) => <Switch key={id} id={`sound_${id}`} onChange={(on) => { if (on) playSound(id) }} />)}
    </>
  )
}

function Interaction({ onClose }) {
  return (
    <>
      <Switch id="immersive" onChange={onClose} />
      {['seeThrough', 'daylight', 'skyFx', 'hotkeys'].map((id) => <Switch key={id} id={id} />)}
    </>
  )
}

function Panels() {
  const { t } = useIdleText()
  const auto = useAutoSize()
  const mobile = useMobile() // ali os painéis já ocupam a tela inteira
  return (
    <>
      {!mobile && <Choice id="size" name={(value) => (value === 'auto' ? `${t('automatic')} (${auto}%)` : `${value}%`)} />}
      {['skillBar', 'mapNotices', 'chatTags', 'darkPanels'].map((id) => <Switch key={id} id={id} />)}
    </>
  )
}

const Performance = () => ['light', 'eco', 'ultra'].map((id) => <Switch key={id} id={id} />)

// As regras de jogo justo e o que o jogo conta para cumpri-las. A versão completa está na wiki (página fair).
function Security() {
  const { t } = useIdleText()
  return ['fairRules', 'fairSigns', 'fairPassword'].map((id) => <div key={id} className="ph-card"><strong>{t(id)}</strong><p>{t(`${id}Text`).replace('{days}', SIGN_DAYS)}</p></div>)
}

const TABS = { audio: ['sound', Audio], interaction: ['pointer', Interaction], panels: ['screen', Panels], performance: ['gauge', Performance], accounts: ['person', Accounts], security: ['shield', Security], support: ['ticket', Support] }

export default function Settings({ onClose, onAnswers, answers, returned }) {
  const { t } = useIdleText()
  const [tab, setTab] = useState(returned ? 'accounts' : answers > 0 ? 'support' : 'audio')
  const Content = TABS[tab][1]
  return (
    <div className="ph-settings">
      <nav aria-label={t('settings')}>
        {Object.entries(TABS).map(([id, [icon]]) => (
          <button key={id} className="ph-btn" aria-pressed={id === tab} title={t(`tab_${id}`)} onClick={() => setTab(id)}><Icon name={icon} size={20} />{t(`tab_${id}`)}</button>
        ))}
      </nav>
      <section aria-label={t(`tab_${tab}`)}>
        <h3 className="ph-group">{t(`tab_${tab}`)}</h3>
        <Content onClose={onClose} onAnswers={onAnswers} returned={returned} />
      </section>
    </div>
  )
}

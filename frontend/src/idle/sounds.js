import { CAPTURE_EVENTS } from './engine'
import { getSettings } from './preferences'

// Sons curtos feitos na hora pelo navegador, sem arquivo. Cada nota: [frequência, quando começa, quanto dura], em segundos.
const NOTES = {
  lucky: [[988, 0, 0.12], [1319, 0.1, 0.12], [1568, 0.2, 0.12], [1976, 0.3, 0.35]],
  capture: [[523, 0, 0.1], [784, 0.09, 0.18]],
  boss: [[392, 0, 0.14], [523, 0.13, 0.14], [659, 0.26, 0.14], [784, 0.39, 0.4]],
  mission: [[659, 0, 0.1], [880, 0.1, 0.25]],
  friend: [[784, 0, 0.09], [784, 0.14, 0.16]],
}
const VOLUME = { low: 0.03, medium: 0.08, high: 0.18 }

let audio = null
export function playSound(id) {
  const settings = getSettings()
  const Audio = window.AudioContext
  if (!settings[`sound_${id}`] || !Audio) return
  audio ??= new Audio()
  audio.resume().catch(() => {}) // o navegador só libera som depois do primeiro clique na página
  if (audio.state === 'suspended' && !navigator.userActivation?.hasBeenActive) return
  for (const [frequency, at, length] of NOTES[id]) {
    const start = audio.currentTime + at
    const note = audio.createOscillator()
    const gain = audio.createGain()
    note.type = 'triangle'
    note.frequency.value = frequency
    gain.gain.setValueAtTime(VOLUME[settings.volume], start)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
    note.connect(gain).connect(audio.destination)
    note.start(start)
    note.stop(start + length)
  }
}

const EVENTS = { luckySeen: 'lucky', bossWon: 'boss', guestJoined: 'lucky', predatorWon: 'boss', ...Object.fromEntries(CAPTURE_EVENTS.filter((key) => ['captured', 'stored', 'autoKept'].includes(key)).map((key) => [key, 'capture'])) }

// Toca conforme o jogo avisa. Devolve a função que para de ouvir.
export function listenGame(engine) {
  let seen = engine.getSnapshot().log.at(-1)?.id ?? 0
  let ready = engine.getSnapshot().quests.ready
  return engine.subscribe(() => {
    const { log, quests } = engine.getSnapshot()
    const fresh = log.filter((entry) => entry.id > seen).map((entry) => EVENTS[entry.key])
    seen = log.at(-1)?.id ?? seen
    new Set(fresh.filter(Boolean)).forEach(playSound)
    if (quests.ready > ready) playSound('mission')
    ready = quests.ready
  })
}
export function listenRequests(store) {
  let before = store.getRequests()
  return store.subscribe(() => {
    const now = store.getRequests()
    if (now > before) playSound('friend')
    before = now
  })
}

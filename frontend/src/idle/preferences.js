import { useSyncExternalStore } from 'react'

// Configurações deste aparelho: ficam no navegador, e não na conta, porque som, tamanho e desempenho mudam de um para outro.
const KEY = 'palidle.settings.v1'
export const SOUNDS = ['lucky', 'capture', 'boss', 'mission', 'friend']
export const CHOICES = { volume: ['low', 'medium', 'high'], size: ['auto', '100', '90', '80', '70'] }
const DEFAULTS = {
  ...Object.fromEntries(SOUNDS.map((id) => [`sound_${id}`, true])), volume: 'medium',
  immersive: false, seeThrough: true, daylight: true, hotkeys: true,
  size: 'auto', skillBar: true, mapNotices: true, chatTags: true, darkPanels: false,
  light: false, eco: false, ultra: false,
  duelAuto: false, duelScreen: true, // PvP: ficar sempre na fila, e mostrar a luta (duels.js)
}

// Só passa o que existe e tem um valor conhecido.
const valid = (key, value) => (CHOICES[key] ? CHOICES[key].includes(value) : typeof value === 'boolean')
function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY))
    return Object.fromEntries(Object.entries(DEFAULTS).map(([key, value]) => [key, valid(key, raw?.[key]) ? raw[key] : value]))
  } catch {
    return DEFAULTS // nada guardado, estragado ou bloqueado
  }
}

let settings = null
const listeners = new Set()
export const getSettings = () => (settings ??= load())

export function setSetting(key, value) {
  if (!Object.hasOwn(DEFAULTS, key) || !valid(key, value)) return
  settings = { ...getSettings(), [key]: value }
  try {
    localStorage.setItem(KEY, JSON.stringify(settings))
  } catch {
    // Sem armazenamento, a escolha vale só até fechar a página.
  }
  listeners.forEach((fn) => fn())
}

function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
export const useSettings = () => useSyncExternalStore(subscribe, getSettings)

// Tamanho da interface no automático: diminui quando a tela é baixa, para os painéis caberem. Na tela
// estreita a página rola (hud.css, 1100px), então não precisa.
const height = () => (window.innerWidth <= 1100 ? Infinity : window.innerHeight)
function onResize(fn) {
  window.addEventListener('resize', fn)
  return () => window.removeEventListener('resize', fn)
}
export function useAutoSize() {
  const tall = useSyncExternalStore(onResize, height)
  return tall >= 700 ? 100 : tall >= 620 ? 90 : 80
}

import { useSyncExternalStore } from 'react'

// Progresso dos minigames (/learning/minigames): guardado SÓ neste navegador (localStorage), sem conta
// e sem nada enviado ao servidor. Para cada jogo guarda UM número: quantas fases, em sequência a
// partir da primeira, já foram concluídas. A fase `n` (0-based) está concluída se n < feito, é a
// "próxima" se n === feito e está bloqueada se n > feito. Jogar de novo uma fase já concluída não
// altera esse número. Se o navegador não permitir localStorage, o progresso vale só até recarregar.
const KEY = 'learning.minigames.v1'
const EMPTY = Object.freeze({})
const listeners = new Set()
let cache = null

function read() {
  if (cache) return cache
  const parsed = {}
  try {
    const raw = localStorage.getItem(KEY)
    const obj = raw ? JSON.parse(raw) : null
    if (obj && typeof obj === 'object') {
      for (const [id, n] of Object.entries(obj)) {
        if (Number.isInteger(n) && n >= 0 && n <= 99) parsed[id] = n
      }
    }
  } catch {
    // armazenamento indisponível ou conteúdo inválido: começa vazio
  }
  cache = parsed
  return cache
}

function write(next) {
  cache = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // sem permissão para gravar: o progresso fica só em memória
  }
  listeners.forEach(listener => listener())
}

export function getDone(gameId) {
  return read()[gameId] ?? 0
}

// Só avança quando a fase concluída é exatamente a próxima da fila (refazer fase antiga não conta).
export function markPhaseDone(gameId, phaseIndex) {
  const done = getDone(gameId)
  if (phaseIndex === done) write({ ...read(), [gameId]: done + 1 })
}

export function resetGame(gameId) {
  const next = { ...read() }
  delete next[gameId]
  write(next)
}

export function resetAll() {
  write({})
}

function subscribe(listener) {
  listeners.add(listener)
  // outra aba mexeu no progresso: relê do armazenamento
  const onStorage = event => {
    if (event.key === KEY || event.key === null) {
      cache = null
      listener()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

export function useGameDone(gameId) {
  return useSyncExternalStore(subscribe, () => getDone(gameId), () => 0)
}

export function useAllProgress() {
  return useSyncExternalStore(subscribe, read, () => EMPTY)
}

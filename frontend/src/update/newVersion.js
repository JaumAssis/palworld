import { socket } from '../socket'

// Descobre se o site foi atualizado depois que esta aba abriu. O build põe um código no nome dos
// arquivos (index-pZ_v4qK8.js): se a página publicada já não cita os desta aba, há versão nova.
// Não precisa de nada no deploy, e reiniciar o servidor sem mudar o site não gera aviso.
const CHECK_EVERY = 5 * 60 * 1000
const ASSETS = 'script[src*="/assets/"], link[rel="stylesheet"][href*="/assets/"]'

// Lido ao carregar, antes de outras telas acrescentarem os próprios arquivos. Vazio no `npm run dev`.
const mine = [...document.querySelectorAll(ASSETS)].map((el) => new URL(el.src || el.href).pathname)

let found = false
let checking = false
const listeners = new Set()

async function check() {
  if (found || checking) return
  checking = true
  try {
    const res = await fetch('/', { cache: 'no-store' })
    const html = res.ok ? await res.text() : ''
    // Sem nenhum arquivo do build, é página de erro ou publicação pela metade: tenta depois.
    if (html.includes('/assets/index-') && !mine.every((path) => html.includes(path))) {
      found = true
      listeners.forEach((fn) => fn())
    }
  } catch {
    // Sem conexão: a próxima verificação resolve.
  } finally {
    checking = false
  }
}

if (mine.length > 0) {
  socket.on('connect', check) // o deploy reinicia o servidor, e as abas reconectam em seguida
  setInterval(() => { if (!document.hidden) check() }, CHECK_EVERY)
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check() })
  window.addEventListener('vite:preloadError', check) // tela que ainda não tinha sido baixada e já saiu do ar
}

export const newVersion = {
  subscribe(fn) {
    listeners.add(fn)
    return () => listeners.delete(fn)
  },
  get: () => found,
}

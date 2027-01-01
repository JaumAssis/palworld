import { useEffect } from 'react'
import { PAGE, SITE } from './page'

// Quem chega à /idle por dentro do site ainda está no index.html, que fala do jogo de cartas. Enquanto o Palidle está aberto, o título e o ícone da aba e
// o que os buscadores leem passam a ser os dele; ao sair, tudo volta.
export function usePageMeta({ title, description, path }) {
  useEffect(() => {
    const url = `${SITE}${path}`
    const changes = [
      ['meta[name="description"]', 'content', description], ['link[rel="canonical"]', 'href', url],
      ['meta[property="og:title"]', 'content', title], ['meta[property="og:description"]', 'content', description], ['meta[property="og:url"]', 'content', url],
      ['link[rel="icon"]', 'type', 'image/png'], ['link[rel="icon"]', 'href', PAGE.icon],
    ].flatMap(([selector, name, value]) => {
      const tag = document.head.querySelector(selector)
      return tag ? [{ tag, name, value, old: tag.getAttribute(name) }] : []
    })
    const oldTitle = document.title
    document.title = title
    changes.forEach(({ tag, name, value }) => tag.setAttribute(name, value))
    return () => {
      document.title = oldTitle
      changes.forEach(({ tag, name, old }) => tag.setAttribute(name, old))
    }
  }, [title, description, path])
}

import Go from './Go'
import { fill } from './facts'
import { VIEWS } from './registry'

// Mostra os textos de pages.js: só as marcas explicadas lá, sempre como texto, nunca como HTML.
function Words({ text }) {
  return text.split(/(\*\*.+?\*\*|\[\[[^\]]+\]\]|https:\/\/[\w./-]*\w)/g).map((part, n) => {
    if (part.startsWith('[[')) {
      const [to, label] = part.slice(2, -2).split('|')
      return <Go key={n} to={to} title={label}>{label}</Go>
    }
    if (part.startsWith('https://')) return <a key={n} className="ph-wiki-link" href={part} target="_blank" rel="noopener noreferrer" title={part}>{part.slice(8)}</a>
    return part.startsWith('**') ? <strong key={n}><Words text={part.slice(2, -2)} /></strong> : part
  })
}

const KINDS = [['heading', /^## /], ['bullet', /^- /], ['step', /^\d+\. /], ['view', /^@/], ['text', /^/]]
// As linhas viram blocos; itens seguidos da mesma lista ficam juntos.
function blocksOf(body) {
  const blocks = []
  for (const line of body.split('\n').filter(Boolean)) {
    const [kind, mark] = KINDS.find(([, pattern]) => pattern.test(line))
    const text = line.replace(mark, '')
    const last = blocks.at(-1)
    if ((kind === 'bullet' || kind === 'step') && last?.kind === kind) last.lines.push(text)
    else blocks.push({ kind, lines: [text] })
  }
  return blocks
}

export default function Markup({ body, locale, filter, onFilter }) {
  return blocksOf(fill(body, locale)).map(({ kind, lines }, n) => {
    const View = VIEWS[lines[0]]
    if (kind === 'view') return <View key={n} filter={filter} onFilter={onFilter} />
    if (kind === 'heading') return <h3 key={n}>{lines[0]}</h3>
    if (kind === 'text') return <p key={n}><Words text={lines[0]} /></p>
    const Tag = kind === 'step' ? 'ol' : 'ul'
    return <Tag key={n} className="ph-wiki-points">{lines.map((line) => <li key={line}><Words text={line} /></li>)}</Tag>
  })
}

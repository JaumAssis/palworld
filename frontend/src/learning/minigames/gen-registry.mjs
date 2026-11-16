// Gera minigames/registry.js a partir dos arquivos de dados em minigames/games/.
// Uso (na raiz do frontend):  node src/learning/minigames/gen-registry.mjs
// Cada arquivo games/<curso>-<motor>.js exporta { title, summary, phases }. O registro guarda só o
// que a lista precisa (título, resumo, nº de fases) e um carregador preguiçoso: o texto das fases
// só é baixado quando a pessoa abre o jogo. Rode de novo ao adicionar/remover/renomear um jogo.
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'
import { COURSES_IN_ORDER } from '../guides/registry.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const gamesDir = path.join(here, 'games')
const ENGINE_ORDER = ['ordenar', 'classificar', 'cacabug']
const NAME_RE = /^([a-z]+)-(ordenar|classificar|cacabug)\.js$/

const courseRank = Object.fromEntries(COURSES_IN_ORDER.map((c, i) => [c.id, i]))
const games = []
for (const file of fs.readdirSync(gamesDir).filter(f => NAME_RE.test(f))) {
  const [, courseId, engine] = NAME_RE.exec(file)
  if (!(courseId in courseRank)) throw new Error(`curso desconhecido em ${file}`)
  const src = fs.readFileSync(path.join(gamesDir, file), 'utf8')
  const box = { module: { exports: {} } }
  vm.runInNewContext(src.replace(/^export default/m, 'module.exports ='), box, { timeout: 2000 })
  const g = box.module.exports
  if (!g.title || !g.summary || !Array.isArray(g.phases)) throw new Error(`${file}: faltam title/summary/phases`)
  games.push({ id: `${courseId}-${engine}`, courseId, engine, title: g.title, summary: g.summary, phaseCount: g.phases.length, file })
}
games.sort((a, b) =>
  courseRank[a.courseId] - courseRank[b.courseId] || ENGINE_ORDER.indexOf(a.engine) - ENGINE_ORDER.indexOf(b.engine))

const lines = games.map(g =>
  `  { id: ${JSON.stringify(g.id)}, courseId: ${JSON.stringify(g.courseId)}, engine: ${JSON.stringify(g.engine)}, title: ${JSON.stringify(g.title)}, summary: ${JSON.stringify(g.summary)}, phaseCount: ${g.phaseCount}, load: () => import('./games/${g.file}') }`)

const out = `// ARQUIVO GERADO por minigames/gen-registry.mjs — não edite à mão (rode o gerador de novo).
// Registro dos minigames do /learning: metadados para a lista e carregador preguiçoso de cada jogo.

export const ENGINES = {
  ordenar: { icon: '🔢', labelKey: 'mgEngine_ordenar' },
  classificar: { icon: '🗂️', labelKey: 'mgEngine_classificar' },
  cacabug: { icon: '🐞', labelKey: 'mgEngine_cacabug' }
}

export const GAMES = [
${lines.join(',\n')}
]

export function findGame(id) {
  return GAMES.find(g => g.id === id) ?? null
}
`
fs.writeFileSync(path.join(here, 'registry.js'), out)
console.log(`registry.js gerado com ${games.length} jogo(s)`)

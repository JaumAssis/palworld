import { HUNTS, HUNT_IDS, LAST_HUNT, SPECIES_IDS } from '../balance'
import { GEAR, MATERIALS } from '../gear/gear'
import { LEARNS, MOVES } from '../moves'
import { PAL_NAMES, moveName } from '../strings'
import { GROUPS, PAGES, PAGE_IDS } from './pages'
import { fill } from './facts'

export function levelsText(id) {
  const [low, high] = HUNTS[id].levels
  return id === LAST_HUNT ? `${low}+` : `${low}–${high}`
}

export const catchText = (chance, t) => `${(chance * 100).toLocaleString(t('locale'), { maximumFractionDigits: 1 })}%`

// Quem aprende um golpe: [espécie, nível], de quem aprende mais cedo ao mais tarde.
export const learnersOf = (move) => SPECIES_IDS.flatMap((id) => LEARNS[id].filter(([one]) => one === move).map(([, level]) => [id, level])).sort((a, b) => a[1] - b[1])

const TABLES = { pal: Object.fromEntries(SPECIES_IDS.map((id) => [id, id])), gear: GEAR, mat: MATERIALS, move: MOVES, area: HUNTS }
// Cada tipo de página de uma coisa só, com a página que tem a lista dela.
export const LIST_OF = { pal: 'pals', gear: 'pieces', mat: 'materials', move: 'moves', area: 'areas' }

export const splitAddress = (address) => (address.includes(':') ? address.split(':') : [null, address])
export function pageExists(address) {
  const [kind, id] = splitAddress(address)
  return kind ? Object.hasOwn(TABLES, kind) && Object.hasOwn(TABLES[kind], id) : id === 'home' || Object.hasOwn(PAGES, id)
}

export function titleOf(address, t, lang) {
  const [kind, id] = splitAddress(address)
  if (kind === 'pal') return PAL_NAMES[id]
  if (kind === 'move') return moveName(id, lang)
  if (kind === 'area') return t(id)
  if (kind) return t(`item_${id}`)
  return id === 'home' ? t('wk_home') : PAGES[id][lang][0]
}

export const plain = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

// Tudo o que a busca encontra: as páginas, com o texto inteiro, e cada Pal, peça, material, golpe e área, pelo nome.
export function buildIndex(t, lang) {
  const strip = (text) => fill(text, t('locale')).replace(/\[\[[^|\]]+\|([^\]]+)\]\]/g, '$1').replace(/^(##|-|\d+\.|@\w+)\s*/gm, '').replaceAll('**', '')
  const groupName = Object.fromEntries(GROUPS.flatMap(({ id, pages }) => pages.map((page) => [page, t(`wg_${id}`)])))
  const lists = { pal: SPECIES_IDS, area: HUNT_IDS, gear: Object.keys(GEAR), mat: Object.keys(MATERIALS), move: Object.keys(MOVES) }
  const entries = [
    ...PAGE_IDS.map((id) => ({ to: id, kind: groupName[id], text: strip(PAGES[id][lang][1]) })),
    ...Object.entries(lists).flatMap(([kind, ids]) => ids.map((id) => ({ to: `${kind}:${id}`, kind: t(`wk_kind_${kind}`), text: '' }))),
  ].map((entry) => ({ ...entry, title: titleOf(entry.to, t, lang) }))
  return entries.map((entry) => ({ ...entry, name: plain(entry.title), body: plain(entry.text) }))
}

// Primeiro quem começa com o que foi escrito, depois quem tem no nome, e por fim quem só fala disso, de quem fala mais a quem fala menos.
export function search(index, query) {
  const words = plain(query).split(/\s+/).filter(Boolean)
  if (words.length === 0) return []
  const has = (text) => words.every((word) => text.includes(word))
  const rank = ({ name, body }) => (name.startsWith(words.join(' ')) ? 0 : has(name) ? 1 : has(`${name} ${body}`) ? 2 : 3)
  const times = ({ body }) => words.reduce((sum, word) => sum + body.split(word).length, 0)
  return index.map((entry) => ({ entry, rank: rank(entry), times: times(entry) })).filter((one) => one.rank < 3)
    .sort((a, b) => a.rank - b.rank || b.times - a.times).map(({ entry }) => entry)
}

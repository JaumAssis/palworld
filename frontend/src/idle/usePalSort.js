import { useState } from 'react'
import { SPECIES, defenseOf, isHuman, maxHpOf, palStats, talentsOf } from './balance'
import { PAL_NAMES, palName } from './strings'

// true = começa do maior para o menor.
const DOWN = { name: false, level: true, type: false, attack: true, hp: true, defense: true, talent: true }
export const SORTS = Object.keys(DOWN)
const KEY = 'palidle.boxSort.v1'

function load(key) {
  try {
    const [by, turned] = localStorage.getItem(key)?.split(',') ?? []
    return SORTS.includes(by) ? { by, turned: turned === '1' } : null
  } catch {
    return null // armazenamento bloqueado
  }
}

// Ordem de uma lista de Pals, lembrada neste navegador pela chave. null = a ordem de sempre dela (na caixa, a de captura).
export function usePalSort(key = KEY) {
  const [sort, setSort] = useState(() => load(key))
  // Primeiro clique ordena, o segundo inverte e o terceiro volta para a de sempre.
  function choose(by) {
    const next = sort?.by !== by ? { by, turned: false } : sort.turned ? null : { by, turned: true }
    setSort(next)
    try {
      localStorage.setItem(key, next ? `${next.by},${next.turned ? 1 : 0}` : '')
    } catch {
      // Sem armazenamento, a escolha vale só até fechar a janela.
    }
  }
  return [sort, choose]
}

export const isDown = ({ by, turned }) => DOWN[by] !== turned
const typeOf = (pal, t) => SPECIES[pal.species].el.map((id) => t(`el_${id}`)).join(' / ')
// O mesmo número da ficha, já com as medalhas. caught: quantos de cada espécie a pessoa capturou.
export const attackOf = (pal, caught) => Math.round(palStats(pal, caught[pal.species]).power)

// Média dos três talentos.
export const talentOf = (pal) => {
  const talents = talentsOf(pal)
  return talents.reduce((a, b) => a + b, 0) / talents.length
}

const plain = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
export const NO_FILTER = { query: '', el: '' }
export const HUMANS_ONLY = 'human' // no lugar de um elemento, em find.el
export function filterPals(pals, { query, el }) {
  const words = plain(query)
  return pals.filter((pal) => (!words || plain(palName(pal)).includes(words)) && (!el || (el === HUMANS_ONLY ? isHuman(pal.species) : SPECIES[pal.species].el.includes(el))))
}

// Empate: o de nível maior primeiro e, depois, por nome.
export function sortPals(pals, sort, caught, t) {
  if (!sort) return pals
  const value = {
    name: (pal) => PAL_NAMES[pal.species],
    level: (pal) => pal.level,
    type: (pal) => typeOf(pal, t),
    attack: (pal) => attackOf(pal, caught),
    hp: maxHpOf,
    defense: defenseOf,
    talent: talentOf,
  }[sort.by]
  const compare = (a, b) => (typeof a === 'string' ? a.localeCompare(b) : a - b)
  const way = isDown(sort) ? -1 : 1
  return pals
    .map((pal) => ({ pal, key: value(pal) }))
    .sort((a, b) => way * compare(a.key, b.key) || b.pal.level - a.pal.level || compare(PAL_NAMES[a.pal.species], PAL_NAMES[b.pal.species]) || a.pal.id - b.pal.id)
    .map(({ pal }) => pal)
}

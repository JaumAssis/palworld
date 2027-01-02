import { MEDALS } from './balance.js'

// Efígies e a estátua de Anubis: só as regras. Os tipos, os níveis e os custos são os de todos/Efiges/estatuetas.md; os
// efeitos que não fazem sentido aqui (nado, salto, fome...) viraram bônus que o jogo tem.
// stat: o bônus, em %, com os nomes de totalOf (gearRules.js); each: quanto cada nível dá; costs: efígies que cada nível pede.
const same = (levels, cost = 1) => Array(levels).fill(cost)
export const EFFIGIES = { // na ordem dos quadros de bag/effigies.png (scripts/palidle_statues.py)
  lifmunk: { stat: 'catch', each: 1, costs: [1, 2, 3, 4, 5, 6, 7, ...same(8, 9)] },
  lamball: { stat: 'potion', each: 2.5, costs: same(20) },
  pengullet: { stat: 'coins', each: 1, costs: same(20) },
  munchill: { stat: 'boost', each: 2.5, costs: same(20) },
  rooby: { stat: 'atk', each: 0.5, costs: same(20) },
  herbil: { stat: 'loot', each: 1, costs: same(20) },
  tanzee: { stat: 'def', each: 0.5, costs: same(20) },
  depresso: { stat: 'climate', each: 2.5, costs: same(20) },
  cattiva: { stat: 'hp', each: 0.5, costs: same(20) },
  lunaris: { stat: 'sphere', each: 10, costs: same(4), rare: true },
  relaxaurus: { stat: 'xp', each: 2.5, costs: same(4), rare: true },
  yakumo: { stat: 'talent', each: 5, costs: same(4), rare: true },
  mimog: { stat: 'speed', each: 0.25, costs: [1, ...same(78, 3), ...same(13, 4)], rare: true },
}
export const EFFIGY_IDS = Object.keys(EFFIGIES)
const sum = (list) => list.reduce((a, b) => a + b, 0)
export const needAll = (id) => sum(EFFIGIES[id].costs)
const spent = (id, level) => sum(EFFIGIES[id].costs.slice(0, level))
export const effigyBonus = (id, level) => EFFIGIES[id].each * level

// A efígie de Mimog não cai: vem uma de cada espécie, junto com a primeira medalha dela.
export const MIMOG_AT = MEDALS[0].at

// Onde cada uma cai. A de Lifmunk cai em todos os ambientes, porque o máximo dela pede 100.
export const FOUND = {
  meadow: ['lamball', 'cattiva', 'rooby'],
  bamboo: ['tanzee', 'lamball'],
  beach: ['pengullet', 'cattiva', 'relaxaurus'],
  woods: ['tanzee', 'depresso', 'munchill'],
  reserve: ['depresso', 'herbil'],
  volcano: ['rooby', 'herbil'],
  desert: ['herbil', 'rooby', 'lunaris'],
  snow: ['pengullet', 'munchill', 'lunaris'],
  sakura: ['tanzee', 'munchill', 'relaxaurus'],
  fallen: ['depresso', 'cattiva', 'yakumo'],
  sky: ['pengullet', 'herbil', 'yakumo'],
  worldtree: ['lamball', 'tanzee', 'cattiva'],
}
export const biomesOf = (id) => Object.keys(FOUND).filter((biome) => id === 'lifmunk' || FOUND[biome].includes(id))
export const EFFIGY_CHANCE = 1 / 2500 // por derrotado nas áreas: 0,04%
export const RARE_CHANCE = 1 / 25000 // das três raras, sorteada à parte
const LIFMUNK_SHARE = 0.4 // das comuns que caem, quantas são de Lifmunk

// state é o progresso: { effigies, statue, caught }.
export const haveOf = ({ effigies, statue, caught }, id) => (id === 'mimog'
  ? Math.max(0, Object.values(caught).filter((n) => n >= MIMOG_AT).length - spent(id, statue.mimog ?? 0))
  : effigies[id] ?? 0)
const complete = (state, id) => haveOf(state, id) + spent(id, state.statue[id] ?? 0) >= needAll(id)
// As que um selvagem deixou. Uma efígie de que a pessoa já tem o bastante para o máximo não cai mais.
export function wildEffigies(biome, state, random) {
  const found = []
  if (random() < EFFIGY_CHANCE) {
    const wanted = FOUND[biome].filter((id) => !EFFIGIES[id].rare && !complete(state, id))
    const lifmunk = !complete(state, 'lifmunk') && (wanted.length === 0 || random() < LIFMUNK_SHARE)
    if (lifmunk) found.push('lifmunk')
    else if (wanted.length > 0) found.push(wanted[Math.floor(random() * wanted.length)])
  }
  const rare = FOUND[biome].find((id) => EFFIGIES[id].rare)
  if (rare && random() < RARE_CHANCE && !complete(state, rare)) found.push(rare)
  return found
}

// Até que nível dá para chegar com o que a pessoa tem, e quanto isso gasta.
export function offerOf(state, id) {
  const { costs } = EFFIGIES[id]
  let level = state.statue[id] ?? 0
  let cost = 0
  while (level < costs.length && cost + costs[level] <= haveOf(state, id)) cost += costs[level++]
  return { level, cost }
}
// Quantos tipos já dá para entregar.
export const offersOf = (state) => EFFIGY_IDS.filter((id) => offerOf(state, id).cost > 0).length
export const statueBonuses = (statue) => Object.entries(statue).map(([id, level]) => ({ [EFFIGIES[id].stat]: effigyBonus(id, level) }))

// Progresso salvo. effigies: as que ainda não foram entregues; statue: o nível de cada uma na estátua.
const clean = (raw, top) => Object.fromEntries(EFFIGY_IDS.map((id) => [id, Number.isFinite(raw?.[id]) ? Math.min(top(id), Math.floor(raw[id])) : 0]).filter(([, n]) => n > 0))
export const loadStatue = (raw) => clean(raw, (id) => EFFIGIES[id].costs.length)
export const loadEffigies = (raw) => clean(raw, needAll)

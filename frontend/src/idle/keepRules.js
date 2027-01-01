import { SPECIES, isHuman, talentsOf } from './balance.js'
import { QUALITIES, canSell, qualityOf } from './marketRules.js'

// Auto Coleção e Auto Venda: o que acontece com um Pal na hora da captura, quando o time está cheio.
export const RARITY_STEPS = [5, 7, 9, 10]
export const QUALITY_STEPS = [1, 2, 3, 4] // posições em QUALITIES
export const TALENT_KEYS = ['hp', 'attack', 'defense'] // na ordem dos talentos do Pal
export const KEEP_RULES = ['boss', 'lucky', 'fresh', 'rarity', 'quality', 'talents'] // basta passar em uma
const PERFECT = QUALITIES.length - 1

// 1 ou 0 em cada regra, e o valor mínimo das três últimas. Um talento em 0 não conta.
export const newKeep = () => ({ boss: 1, lucky: 1, fresh: 1, rarity: 0, quality: 1, talents: 0, minRarity: 7, minQuality: 3, hp: 0, attack: 0, defense: 0 })

export function loadKeep(raw) {
  const keep = newKeep()
  for (const id of KEEP_RULES) if (raw?.[id] === 0 || raw?.[id] === 1) keep[id] = raw[id]
  if (RARITY_STEPS.includes(raw?.minRarity)) keep.minRarity = raw.minRarity
  if (QUALITY_STEPS.includes(raw?.minQuality)) keep.minQuality = raw.minQuality
  for (const id of TALENT_KEYS) if (Number.isInteger(raw?.[id]) && raw[id] >= 0 && raw[id] <= 100) keep[id] = raw[id]
  return keep
}

// As regras ligadas que podem guardar alguém: a dos talentos sem nenhum mínimo não faz nada.
export const activeRules = (keep) => KEEP_RULES.filter((id) => keep[id] && (id !== 'talents' || TALENT_KEYS.some((key) => keep[key] > 0)))

const PASSES = {
  boss: (_pal, _keep, { boss }) => Boolean(boss),
  lucky: (pal) => pal.kind === 'lucky',
  fresh: (_pal, _keep, { fresh }) => Boolean(fresh),
  rarity: (pal, { minRarity }) => SPECIES[pal.species].rarity >= minRarity,
  quality: (pal, { minQuality }) => qualityOf(pal) >= minQuality,
  talents: (pal, keep) => TALENT_KEYS.every((key, n) => talentsOf(pal)[n] >= keep[key]),
}
// caught: { boss, veio de um chefe; fresh, é o primeiro da espécie }. De um Pal que já está na caixa não se sabe nenhum dos dois.
export const keepsPal = (pal, keep, caught = {}) => activeRules(keep).some((id) => PASSES[id](pal, keep, caught))

// Estes a Auto Venda nunca vende, com ou sem regras. guard.js conta com isso.
export const autoSells = (pal, { boss, fresh } = {}) => !boss && !fresh && !isHuman(pal.species) && pal.kind !== 'lucky' && qualityOf(pal) < PERFECT && canSell(pal)

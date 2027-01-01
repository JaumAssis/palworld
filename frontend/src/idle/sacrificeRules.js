import { isHuman } from './balance.js'
import { MATERIALS } from './gear/gear.js'
import { MADE, RECIPES } from './gear/recipes.js'
import { materialsOf } from './gearRules.js'

// Sacrifício: Pals repetidos da caixa, todos da mesma espécie, por um giro da roleta. Só regras; o estado é de engine.js.
export const HEADS_MIN = 4
export const HEADS_MAX = 10
export const ITEMS_EACH = 3 // itens por cabeça
export const SPIN_MS = 6000 // quanto a roleta gira
export const PAUSE_MS = 800 // parada, antes de o resultado aparecer e o efeito começar
// O que cada resultado faz. O tempo é real e passa com o jogo fechado, como o do Bless.
export const FRIGHT = { minutes: 60, loss: 5, max: 10 } // Pals espantados: % de dano a menos por vez, e quantas vezes somam
export const BUTCHER = { minutes: 30, atk: 10, xp: 20 } // Açougueiro: % a mais
export const RITUAL_HOURS = 10 // o tempo dos dois soma, até aqui, como nos reforços da Loja
const LASTS = { fright: FRIGHT.minutes * 60000, butcher: BUTCHER.minutes * 60000 }
const LONGEST = RITUAL_HOURS * 3600000
export const OUTCOMES = ['fright', 'butcher', 'items'] // na ordem em que ficam na roleta

// % de cada fatia com HEADS_MIN cabeças, e quanto muda a cada uma a mais.
const FIRST = { fright: 34, butcher: 43, items: 23 }
const MORE = { fright: -4, butcher: 2, items: 2 }
export function oddsOf(heads) {
  const more = Math.min(HEADS_MAX, Math.max(HEADS_MIN, heads)) - HEADS_MIN
  return Object.fromEntries(OUTCOMES.map((id) => [id, FIRST[id] + MORE[id] * more]))
}

// Só os da caixa: quem está na coleção, no time ou é Lucky nunca entra.
export const canOffer = (pal) => !pal.kept && !pal.kind && !isHuman(pal.species)

const used = new Set([...Object.values(RECIPES).flatMap((byRarity) => Object.values(byRarity)), ...Object.values(MADE).map(({ needs }) => needs)].flatMap((needs) => Object.keys(needs)))
// Para as espécies que não deixam nada que a bancada use: qualquer um que ela use e que saia de selvagens ou do cenário.
const ANY = Object.keys(MATERIALS).filter((id) => used.has(id) && (MATERIALS[id].found || Object.keys(MATERIALS[id].pals ?? {}).length > 0)).map((id) => ({ id, chance: 1 }))
const ownOf = (species) => materialsOf(species).filter(({ id }) => used.has(id))
// Os materiais da própria espécie que podem sair. Vazio: sai qualquer um.
export const itemsFrom = (species) => ownOf(species).map(({ id }) => id)

function drawItem(species, random) {
  const own = ownOf(species)
  const list = own.length > 0 ? own : ANY
  let left = random() * list.reduce((sum, { chance }) => sum + chance, 0)
  return (list.find(({ chance }) => (left -= chance) < 0) ?? list[0]).id
}

// at é o ponto da roleta onde a seta para, de 0 a 100.
export function spinWheel(species, heads, random) {
  const at = random() * 100
  const odds = oddsOf(heads)
  let left = at
  const outcome = OUTCOMES.find((id) => (left -= odds[id]) < 0) ?? OUTCOMES.at(-1)
  return { at, outcome, heads, ...(outcome === 'items' && { item: drawItem(species, random), amount: heads * ITEMS_EACH }) }
}

// Progresso salvo: até quando vale cada efeito, em ms.
// scares: quantas vezes o susto pegou sem ter passado.
export const newRitual = () => ({ fright: 0, butcher: 0, scares: 0 })
// Quando acaba um efeito que saiu agora; wait: quanto falta para a roleta parar. Sair de novo soma o tempo, até o máximo.
export const endOf = (ritual, outcome, now, wait) => {
  const start = now + wait
  return Math.min(start + LONGEST, Math.max(start, ritual[outcome]) + LASTS[outcome])
}
// O ritual depois de sair um efeito. O susto soma também a perda.
export const struck = (ritual, outcome, now, wait) => ({
  ...ritual,
  [outcome]: endOf(ritual, outcome, now, wait),
  ...(outcome === 'fright' && { scares: ritual.fright > now + wait ? Math.min(FRIGHT.max, Math.max(1, ritual.scares) + 1) : 1 })
})
export function ritualLeft(ritual, id, now) {
  return Math.max(0, ritual[id] - now)
}
export const ritualBonus = (ritual, now) => (ritualLeft(ritual, 'butcher', now) > 0 ? { atk: BUTCHER.atk, xp: BUTCHER.xp } : {})
export const frightLoss = (ritual, now) => (ritualLeft(ritual, 'fright', now) > 0 ? FRIGHT.loss * Math.max(1, ritual.scares) : 0)
export function loadRitual(raw, now) {
  const ends = Object.fromEntries(Object.keys(LASTS).map((id) => [id, Number.isFinite(raw?.[id]) && raw[id] > now ? Math.min(Math.floor(raw[id]), now + LONGEST) : 0]))
  const scares = Number.isFinite(raw?.scares) ? Math.floor(raw.scares) : 1
  return { ...ends, scares: ends.fright > 0 ? Math.min(FRIGHT.max, Math.max(1, scares)) : 0 }
}

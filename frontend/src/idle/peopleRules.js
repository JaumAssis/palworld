import { HUMANS, HUNTS, HUNT_IDS, gameClock } from './balance.js'

// Os humanos do Palidle. Em algumas noites, caçadores clandestinos ou mercenários tomam uma área e aparecem no lugar dos Pals dela. Dá para
// capturá-los, mas eles não lutam: servem para o time, onde ganham XP passiva, e para a defesa da base, com a passiva Defensor.
export const RAID_ODDS = 0.08 // chance de cada área, em cada noite do jogo
const MERCENARY_SHARE = 0.25 // destas, quantas são de mercenários e domadores
export const DEFENDER = 10 // pontos de % a mais no efeito do posto em que o humano está
export const DEFENDERS_MAX = 2 // quantos humanos podem defender a base ao mesmo tempo
export const NIGHT_MS = 2 * 60 * 60 * 1000 // de uma noite do jogo à outra, em tempo real

const only = (test) => Object.keys(HUMANS).filter((id) => HUMANS[id].from === 'human' && test(id)).sort((a, b) => HUMANS[a].rarity - HUMANS[b].rarity)
export const HUNTERS = only((id) => id.startsWith('cacador_')) // do mais comum ao mais raro
export const MERCENARIES = only((id) => !id.startsWith('cacador_'))
export const CATCHABLE = [...HUNTERS, ...MERCENARIES]

// O número da noite: começa ao meio-dia do jogo, para uma noite não mudar de número à meia-noite.
export const nightOf = (now) => Math.floor(now / NIGHT_MS - 0.5)

// Sorteio com semente, igual para todo mundo.
function draw(night, area, salt) {
  let n = Math.imul(night + 1, 0x9e3779b1) ^ Math.imul(area + 7, 0x85ebca6b) ^ Math.imul(salt + 3, 0xc2b2ae35)
  n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d)
  n = Math.imul(n ^ (n >>> 12), 0x297a2d39)
  return ((n ^ (n >>> 15)) >>> 0) / 4294967296
}

// Quem toma a área naquela noite: [comum, raro], ou null. Quanto mais forte a área, mais fortes os caçadores.
export function raidersOn(hunt, night) {
  const area = HUNT_IDS.indexOf(hunt)
  if (draw(night, area, 0) >= RAID_ODDS) return null
  if (draw(night, area, 1) < MERCENARY_SHARE) return [MERCENARIES[0], MERCENARIES[1 + Math.floor(draw(night, area, 2) * (MERCENARIES.length - 1))]]
  const top = HUNTERS.length - 1
  const from = Math.round((area / (HUNT_IDS.length - 1)) * (top - 5))
  const common = from + Math.floor(draw(night, area, 2) * 3)
  return [HUNTERS[common], HUNTERS[common + 1 + Math.floor(draw(night, area, 3) * Math.min(3, top - common))]]
}

// A dupla da área agora: a do dia, a da noite ou, numa noite tomada, a dos humanos.
export function pairAt(hunt, now) {
  const { night } = gameClock(now)
  return (night && raidersOn(hunt, nightOf(now))) || HUNTS[hunt][night ? 'night' : 'day']
}
// As áreas tomadas agora, até o nível dado.
export const raidedAt = (now, level) => (gameClock(now).night ? HUNT_IDS.filter((id) => HUNTS[id].minLevel <= level && raidersOn(id, nightOf(now))) : [])

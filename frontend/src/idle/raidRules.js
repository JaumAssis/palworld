import { isHuman } from './balance.js'
import { fighterOf, placed, vigor } from './duelRules.js'
import { DEFENDER, DEFENDERS_MAX } from './peopleRules.js'

// Invasão: o time de alguém contra a base de outra pessoa. A luta em si está em duelRules.js.
export const RAID_LEVEL = 50 // até lá ninguém invade nem é invadido
export const RAID_DAILY = 3
export const RAID_TIME = 120
export const STEAL = 0.2 // parte de cada material que o invasor leva
export const THIEF = { hours: 2, loss: 10, max: 5 } // quem perde a invasão: % a menos de itens por vez, e quantas vezes somam
const THIEF_MS = THIEF.hours * 3600000
export const thiefEnd = (now) => now + THIEF.max * THIEF_MS // o mais longe que pode ir
const thiefTimes = (times) => Math.min(THIEF.max, Math.max(1, Math.floor(times) || 1))
// Perder outra invasão ainda sendo Ladrão soma o tempo e a perda.
export const thiefAgain = ({ until, times }, now) => (until > now
  ? { until: Math.min(thiefEnd(now), until + THIEF_MS), times: thiefTimes(thiefTimes(times) + 1) }
  : { until: now + THIEF_MS, times: 1 })
export const thiefLoss = ({ until, times }, now = 0) => (until > now ? THIEF.loss * thiefTimes(times) : 0)
export const SHIELD_HOURS = 8 // depois de roubada, a base descansa
export const REVENGE_DAYS = 3
export const HISTORY_DAYS = 30

export const POSTS = ['wall1', 'wall2', 'tower1', 'tower2', 'patrol']
export const postKind = (post) => post.replace(/\d/, '')
export const FORT = ['wall', 'tower', 'vault'] // o que se melhora
export const FORT_MAX = 10
export const TIERS = ['wood', 'stone', 'metal']
export const tierOf = (level) => (level >= 8 ? 2 : level >= 4 ? 1 : 0)
export const WALL_WEAK = ['fire', 'ground', 'electric'] // o elemento que mais fere o muro de cada material
export const GUARD_TAKEN = 0.9 // quem está na muralha recebe menos dano
const RAIDER_TAKEN = 0.79 // sem isso, quem se defende em casa quase nunca perderia
export const PATROL_SLOW = 0.7 // velocidade dos invasores enquanto a patrulha está de pé
const WALL_EACH = 0.6
const TOWER_EACH = 0.05
const VAULT_EACH = 0.04
export const wallBonus = (level) => 1 + WALL_EACH * level
export const towerBonus = (level) => 1 + TOWER_EACH * level
export const vaultSafe = (level) => VAULT_EACH * level // parte do que seria roubado que o cofre guarda

// O que cada nível custa. Os materiais mudam com o nível: madeira, pedra e, no fim, metal. Caçando sem parar caem perto de 150 madeiras e
// 150 pedras por hora, e no nível 50 entram uns 170 mil de moedas: o primeiro nível leva umas 4 horas, e cada um demora mais que o anterior.
const COSTS = {
  wall: [{ wood: 600 }, { wood: 1000, nail: 100 }, { wood: 1400, nail: 200 }, { stone: 1500, cement: 60 }, { stone: 2000, cement: 120 }, { stone: 2600, cement: 200 }, { stone: 3500, cement: 300 }, { ingot: 500, cement: 450 }, { refined_ingot: 600 }, { plasteel: 450 }],
  tower: [{ wood: 500, fiber: 250 }, { wood: 900, fiber: 500 }, { wood: 1300, nail: 150 }, { stone: 1300, wood: 600 }, { stone: 1700, wood: 900 }, { stone: 2200, gunpowder: 120 }, { stone: 3000, gunpowder: 200 }, { ingot: 400, gunpowder: 300 }, { refined_ingot: 500, polymer: 100 }, { plasteel: 400, polymer: 180 }],
  vault: [{ wood: 700, nail: 100 }, { wood: 1100, nail: 180 }, { wood: 1500, nail: 280 }, { stone: 1500, ingot: 100 }, { stone: 2000, ingot: 160 }, { stone: 2700, ingot: 240 }, { stone: 3500, ingot: 350 }, { ingot: 600, cement: 350 }, { refined_ingot: 650 }, { plasteel: 500 }],
}
const COINS = [50000, 100000, 200000, 350000, 600000, 1000000, 1600000, 2500000, 4000000, 7000000]
// { needs, coins } do próximo nível, ou null no máximo.
export const fortCost = (id, level) => (level >= FORT_MAX ? null : { needs: COSTS[id][level], coins: COINS[level] })
export const fortLevel = (save, id) => Math.min(FORT_MAX, Math.max(0, Math.floor(save.fort?.[id] ?? 0)))
export function canUpgrade(save, id) {
  const cost = fortCost(id, fortLevel(save, id))
  return Boolean(cost) && save.coins >= cost.coins && Object.entries(cost.needs).every(([material, n]) => (save.mats[material] ?? 0) >= n)
}

// Quem defende: no máximo DEFENDERS_MAX humanos; os que passarem disso não contam.
export function guardOf(save) {
  let humans = 0
  return placed(save, POSTS, save.guard).filter(([, pal]) => !isHuman(pal.species) || (humans += 1) <= DEFENDERS_MAX)
}
// O time que invade: humano não ataca.
export const raidersOf = (save) => (save?.team ?? []).filter((pal) => !isHuman(pal.species))
export const needsGuard = (save) => save.level >= RAID_LEVEL && guardOf(save).length === 0

// A vida do muro cresce com o nível do dono, com o do muro e com quem está nele.
function wallHp(save) {
  const guards = guardOf(save).filter(([post]) => postKind(post) === 'wall').map(([, pal]) => fighterOf(pal))
  return Math.round(vigor(40 + 10 * save.level) * 0.2 * wallBonus(fortLevel(save, 'wall')) + guards.reduce((sum, { hp, def }) => sum + hp * def, 0) * 0.15)
}

// O cenário vai de 0, a torre, a 20, de onde vêm os invasores. y é a distância da câmera.
const SPOTS = { wall1: [7.2, -0.6], wall2: [7.6, 0.7], tower1: [1.4, -0.4], tower2: [2.6, 0.6], patrol: [9.4, 0.1] }
export const WALL_AT = 4.6
export function raidSetup(raider, owner, seed, sky) {
  const wall = fortLevel(owner, 'wall')
  const guards = guardOf(owner)
  const patrol = guards.find(([post]) => post === 'patrol')?.[1]
  // O Defensor soma DEFENDER pontos ao efeito do posto.
  const more = (pal) => (isHuman(pal.species) ? DEFENDER / 100 : 0)
  const cents = (n) => Math.round(n * 100) / 100
  const extra = {
    wall: (pal) => ({ still: true, taken: cents(GUARD_TAKEN - more(pal)) }),
    tower: (pal) => ({ still: true, far: true, dealt: cents(towerBonus(fortLevel(owner, 'tower')) + more(pal)) }),
    patrol: () => ({}),
  }
  return {
    seed, limit: RAID_TIME, holds: 1, sky, tower: tierOf(fortLevel(owner, 'tower')), wall: tierOf(wall),
    units: [
      ...raidersOf(raider).map((pal, n) => ({ ...fighterOf(pal, raider.caught?.[pal.species], sky), side: 0, taken: RAIDER_TAKEN, x: 16.5 + (n % 2) * 1.4 + n * 0.3, y: [0, -0.8, 0.8, -0.4, 0.4][n], ...(patrol && { pace: cents(PATROL_SLOW - more(patrol)) }) })),
      { wall: true, side: 1, x: WALL_AT, y: 0, hp: wallHp(owner), atk: 0, def: 1, moves: [], weak: WALL_WEAK[tierOf(wall)] },
      ...guards.map(([post, pal]) => ({ ...fighterOf(pal, owner.caught?.[pal.species], sky), ...extra[postKind(post)](pal), post, side: 1, x: SPOTS[post][0], y: SPOTS[post][1] })),
    ],
  }
}

// O que sai do armário: { material: quantidade }. taken é o que já foi roubado e o jogo da pessoa ainda não descontou.
export function lootOf(save, taken = {}) {
  const share = STEAL * (1 - vaultSafe(fortLevel(save, 'vault')))
  return Object.fromEntries(Object.entries(save.mats ?? {}).map(([id, n]) => [id, Math.floor(Math.max(0, n - (taken[id] ?? 0)) * share)]).filter(([, n]) => n > 0))
}

import { BOSSES, FLOORS } from './balance.js'
import { LEADER_FOES } from './leaderRules.js'
import { periodOf, wantedFoe } from './wantedRules.js'

// Lutas em grupo: até 4 pessoas contra o mesmo chefe. Cada um roda a sua luta, e o que todos fizeram é somado (engine.js).
export const PARTY_MAX = 4

// O inimigo de uma sala. which: boss, tower, leaders, wanted ou dungeon; n: a posição na lista ou, nas Masmorras, o andar escolhido; grade: a
// dificuldade do líder ou, nos Procurados, 0 para o do dia e 1 para o da semana. As Masmorras não têm um inimigo só: undefined.
export function foeOf({ which, n, grade = 0 }, now = Date.now()) {
  if (which === 'leaders') return LEADER_FOES[n]?.[grade]
  if (which === 'wanted') return wantedFoe(n, grade, periodOf(now, grade))
  return { boss: BOSSES, tower: FLOORS }[which]?.[n]
}

// A mesma luta em duas salas. Nos Procurados, o nível é o de quem abriu, então só conta se é o do dia ou o da semana.
export const sameFight = (a, b) => a.which === b.which && (a.which === 'wanted' || a.n === b.n) && (a.grade ?? 0) === (b.grade ?? 0)

// Quanto a luta cresce com o tamanho do grupo. A vida, e quantos Pals derrotar em um andar comum, acompanham o número de pessoas e mais
// um pouco; o dano sobe de leve. De propósito não aparece na tela nem na wiki: o dono do jogo quer que só se sinta.
const EXTRA = { hp: 0.1, atk: 0.08 }
export const partyForce = (size) => ({ hp: size * (1 + EXTRA.hp * (size - 1)), atk: 1 + EXTRA.atk * (size - 1) })

import { boardOf, ROWS, ROW_BONUS, CELLS, COLUMNS } from './arenaRules.js'
import { BOSSES, SPECIES, isHuman, typeMult } from './balance.js'
import { createDuel, fighterOf, totalPower } from './duelRules.js'

// O cofre, a guerra de todo dia e o chefe das reservas. Só regras; quem guarda é backend/idle/guilds.js, e quem roda as lutas, guildWar.js.
const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR

// ---- O cofre: os membros doam Orbes ou moedas e, quando enche, todos ganham XP a mais por uns dias.
export const BANK = 500 // pontos: cada Orbe vale 1
export const BANK_COINS = 50000 // moedas que valem 1 ponto
export const BANK_DAY = 100 // pontos por pessoa e por dia, somando os dois, para uma pessoa só não encher tudo
export const BANK_DAYS = 7
export const BANK_XP = 10 // % de XP, do jogador e dos Pals
export const BANK_GIFTS = [1, 10, 50, 100]
export const HISTORY_DAYS = 30

// ---- A guerra: todo dia, às 19:00 de Brasília.
const WAR_AT = 22 * HOUR // em UTC
export const WAR_HOUR = 19
export const warDay = (now) => Math.floor((now - WAR_AT) / DAY) // muda na hora da guerra
export const warLeft = (now) => (warDay(now) + 1) * DAY + WAR_AT - now // ms até a próxima
export const monthOf = (now) => { const day = new Date(now - 3 * HOUR); return day.getUTCFullYear() * 12 + day.getUTCMonth() } // pelo horário de Brasília
export const SQUAD = 10 // quantos de cada guilda vão à guerra
export const WAR_GUILDS = 64
export const WAR_MIN = 2 // com menos guildas, não há guerra
const WAR_TIME = 60 // segundos de cada luta

// Os níveis se aproximam: o 150 conta como 150, o 1.000 como 219 e o 50 como 120. Assim quem começou agora também ajuda.
export const warLevel = (level) => Math.round(55 * level ** 0.2)

// Sobreviver vale até 60, e derrubar Pals, até 40: cada parte cai com a raiz da posição.
export const SURVIVE = 60
export const DEFEAT = 40
const tenth = (n) => Math.round(n * 10) / 10
export const surviveScore = (place) => tenth(SURVIVE / Math.sqrt(place))
export const defeatScore = (place, downed) => (downed > 0 ? tenth(DEFEAT / Math.sqrt(place)) : 0)

// O ranking do mês, pelos pontos de guerra (PG): o bônus de XP e de moedas de quem está no time, até a guerra seguinte.
const RANK_BONUS = [[1, 5], [3, 3], [10, 2]]
export const rankBonus = (place) => RANK_BONUS.find(([last]) => place <= last)?.[1] ?? 1
// E o prêmio da virada do mês, para quem lutou pelo menos MONTH_WARS guerras no time.
export const MONTH_PRIZES = [[1, 30], [2, 20], [3, 10], [10, 5]] // até que lugar, Dogecoins
export const MONTH_WARS = 3
export const monthPrize = (place) => MONTH_PRIZES.find(([last]) => place <= last)?.[1] ?? 0

// A equipe de alguém para a guerra é a formação do PvP. Sem ela, vão os Pals da equipe, em fila.
const SPARE = ['c1', 'c3', 'c2', 'c11', 'c13']
export function warTeam(save) {
  const board = boardOf(save)
  if (board.length > 0) return board
  return (save.team ?? []).filter(({ species }) => Object.hasOwn(SPECIES, species) && !isHuman(species)).slice(0, SPARE.length).map((pal, n) => [SPARE[n], pal])
}
const inWar = ([cell, pal]) => [cell, { ...pal, level: warLevel(pal.level) }]
export const warPower = (save) => totalPower(save, warTeam(save).map(inWar).map(([, pal]) => pal))
// As unidades de alguém, prontas para várias lutas: a vida que sobra de uma vai para a seguinte.
export const warUnits = (save, sky) => warTeam(save).map(inWar).map(([cell, pal]) => {
  const unit = fighterOf(pal, save.caught?.[pal.species], sky)
  const at = CELLS.indexOf(cell)
  return { ...unit, maxHp: unit.hp, ...ROW_BONUS[ROWS[Math.floor(at / COLUMNS)]], column: at % COLUMNS, row: Math.floor(at / COLUMNS) }
})
const placeOn = (side) => ({ column, row, ...unit }) => ({ ...unit, side, x: side === 0 ? column : COLUMNS - 1 - column, y: side === 0 ? 4 + row : 2 - row })
export const warSetup = (a, b, seed, sky) => ({ seed, limit: WAR_TIME, sky, units: [...a.map(placeOn(0)), ...b.map(placeOn(1))] })

// Roda a luta até o fim: { winner, hp: a vida que sobrou de cada unidade, na ordem de setup.units }.
export function runWar(setup) {
  const duel = createDuel(setup)
  while (duel.winner === null) duel.step()
  return { winner: duel.winner, hp: duel.units.map(({ hp }) => hp) }
}

// ---- O chefe das reservas: na hora da guerra, quem está fora do time luta contra ele, um de cada vez.
export const RAID_HP = 50000 // vida que cada reserva soma ao chefe
export const RAID_TOP = 5 // % de XP e de moedas para a guilda inteira, pela vida tirada
const RAID_ATK = 450
const RAID_DEF = 4
const RAID_TIME = 60
export const RAID_BOSSES = BOSSES.map(({ species }) => species) // um por dia
export const raidBossOf = (day) => RAID_BOSSES[((day * 5) % RAID_BOSSES.length + RAID_BOSSES.length) % RAID_BOSSES.length]
export const raidBonus = (taken, hp) => (taken <= 0 ? 0 : Math.min(RAID_TOP, Math.ceil((taken / hp) * RAID_TOP)))
export function raidSetupOf(units, species, seed, sky) {
  const boss = { ...fighterOf({ species, level: 200, iv: [50, 50, 50] }), hp: RAID_HP, maxHp: RAID_HP, atk: RAID_ATK, def: RAID_DEF, big: true, side: 1, x: 2, y: 1.2 }
  return { seed, limit: RAID_TIME, holds: 1, sky, units: [...units.map(placeOn(0)), boss] }
}
const ELEMENTS = [...new Set(Object.values(SPECIES).flatMap(({ el }) => el))]
// O que fere mais o chefe, e o que o fere menos.
export const weakTo = (species) => ELEMENTS.filter((el) => typeMult([el], SPECIES[species].el) > 1)
export const resists = (species) => ELEMENTS.filter((el) => typeMult([el], SPECIES[species].el) < 1)

// ---- Os bônus de guilda que valem agora, em %. perks: { level, boost, rank, raid, raidUntil }, com as horas em ms.
export const perksAt = (perks, now) => {
  const ranked = (perks?.rank ?? 0) + (perks?.raidUntil > now ? perks.raid : 0)
  return { xp: ranked + (perks?.boost > now ? BANK_XP : 0), coins: ranked }
}

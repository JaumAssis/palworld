import { strength } from './balance.js'
import { claimDayOf } from './missionRules.js'

// Masmorras: só as regras. Quem conduz a descida é engine.js. As espécies vêm de todos/masmorras.md.
// Em cada andar é preciso derrotar todos os Pals, e o nível deles sobe até o do chefe, no 10º andar de cada dezena.
export const DEPTH = 100
const BLOCK = 10
export const isBossFloor = (floor) => floor % BLOCK === 0
const PER_FLOOR = 10 // Pals a mais a cada andar: 10, 20, 30... até o chefe, e recomeça depois dele

// Até onde descer, e quantas fichas de chefe a entrada custa.
export const GOALS = [10, 20, 30, 40, 50, 60, DEPTH]
export const costOf = (goal) => goal / BLOCK
// A primeira entrada do dia não pede mais nada. As outras custam Dogecoins também, cada uma mais que a anterior: sempre acima do que uma descida
// inteira devolve nos baús, para ela não se pagar. n: qual das entradas a mais é.
export const AGAIN = 50
export const againCost = (n) => AGAIN * n

// Nível dos chefes, um por dezena. O primeiro número é onde o andar 1 começa.
const LEVELS = [3, 40, 128, 216, 392, 568, 744, 986, 1228, 1470, 2000]
// depth pode ser quebrado: 4.5 é a metade do andar 5.
export function levelAt(depth) {
  const n = Math.min(LEVELS.length - 2, Math.floor(depth / BLOCK))
  return Math.round(LEVELS[n] + (LEVELS[n + 1] - LEVELS[n]) * (depth / BLOCK - n))
}

// Cada cenário junta as masmorras do Palworld que combinam com ele, da mais fácil para a mais difícil.
// to: até que andar vale aquela parte.
const list = (names) => names.split(' ')
export const DUNGEONS = {
  cave: [
    { to: 20, commons: list('killamari daedream mau turtacle'), bosses: list('caprity cattiva celaray clovee daedream dinossom direhowl eikthyrdeer foxparks fuack gumoss hoocrates jolthog melpaca pengullet rooby rushoar tanzee tombat vixy') },
    { to: 40, commons: list('nox daedream mau turtacle'), bosses: list('arsox galeclaw hangyu jellroy kelpsea mozzarina nox ribbuny surfent sweepa tocotoco univolt woolipop') },
    { to: 70, commons: list('loupmoon katress felbat grintale beegarde'), bosses: list('bristla cinnamoth felbat flopie gobfin gorirat grintale herbil katress loupmoon mossanda muffly robinquill') },
    { to: DEPTH, commons: list('reptyro_cryst lunaris maraith tombat sibelyx whalaska'), bosses: list('cryolinx elphidran frostplume icelyn lunaris mammorest_cryst maraith quivern reindrix reptyro_cryst sibelyx suzaku_aqua vanwyrm_ice wumpo') },
  ],
  mine: [
    { to: 20, commons: list('fuddler leezpunk cawgnito tocotoco'), bosses: list('fuddler digtoise dumud cawgnito dazzi hangyu leezpunk tocotoco') },
    { to: 50, commons: list('fuddler leezpunk lovander mossanda_lux finsider'), bosses: list('beakon dinossom_lux finsider lovander nitewing rayhound robinquill_terra surfent_terra') },
    { to: DEPTH, commons: list('pyrin_dark blazehowl_noct leezpunk_fire incineram gloopie'), bosses: list('blazehowl blazehowl_noct bushi fenglope flambelle gobfin_ignis incineram kelpsea_ignis pyrin pyrin_dark ragnahawk reptyro vanwyrm wixen') },
  ],
  growth: [
    { to: 30, commons: list('shroomer shroomer_noct killamari_primo starryon herbil'), bosses: list('shroomer shroomer_noct icelyn jellroy tombat herbil dazzi dumud_gild') },
    { to: 60, commons: list('shroomer maraith bushi_noct wixen_noct katress_ignis kikit'), bosses: list('braloha bushi_noct chillet_ignis croajiro dazemu dogen ghangler gorirat_terra helzephyr_lux katress_ignis lullu palumba quivern_botan sootseer wixen_noct yakumo') },
    { to: DEPTH, commons: list('shroomer_noct splatterina nyafia tarantriss starryon smokie'), bosses: list('caprity_noct cryolinx_terra dazzi_noct faleris_aqua foxparks_cryst gildane kitsun_noct loupmoon_cryst nitemary nyafia omascul prunelia ribbuny_botan smokie splatterina starryon tarantriss warsect_ground') },
  ],
}
export const DUNGEON_IDS = Object.keys(DUNGEONS)
// Uma por dia, igual para todo mundo; muda junto com as missões (claimDayOf).
export const dungeonOn = (day) => DUNGEON_IDS[day % DUNGEON_IDS.length]
const partOf = (day, floor) => DUNGEONS[dungeonOn(day)].find(({ to }) => floor <= to)

// Os chefes de um dia: { 10: ['caprity'], ..., 40: ['nox', 'surfent'], ... }. Do andar PAIR_FROM em diante são dois.
export const PAIR_FROM = 40
function drawBosses(day) {
  let seed = (day * 7919 + 17) % 2147483647
  const next = (n) => {
    seed = (seed * 48271) % 2147483647
    return seed % n
  }
  const used = []
  return Object.fromEntries(Array.from({ length: DEPTH / BLOCK }, (_, n) => {
    const floor = (n + 1) * BLOCK
    const pair = Array.from({ length: floor < PAIR_FROM ? 1 : 2 }, () => {
      const left = partOf(day, floor).bosses.filter((id) => !used.includes(id))
      used.push(left[next(left.length)])
      return used.at(-1)
    })
    return [floor, pair]
  }))
}
const drawn = new Map()
export function bossesOn(day) {
  if (!drawn.has(day)) drawn.set(day, drawBosses(day))
  return drawn.get(day)
}

// Quantos Pals derrotar no andar.
export const needOn = (day, floor) => (isBossFloor(floor) ? bossesOn(day)[floor].length : PER_FLOOR * (floor % BLOCK))

// O próximo Pal do andar: n é quantos já apareceram nele. Vai para makeWild, em engine.js. Lá dentro não há cura,
// então os comuns batem fraco: o que derruba a equipe é a soma dos andares.
const COMMON = { hp: 0.6, atk: 0.25 }
const BOSS = { hp: 9, atk: 1 }
const PAIR = 0.6 // cada um de uma dupla
export function foeOn(day, floor, n, random) {
  const reward = 3 + (5 * floor) / DEPTH // o bônus de XP do Palworld: de 3 a 8 vezes
  if (isBossFloor(floor)) {
    const bosses = bossesOn(day)[floor]
    const part = bosses.length > 1 ? PAIR : 1
    return { species: bosses[n], level: levelAt(floor), ...strength(bosses[n], BOSS.hp * part, BOSS.atk * part), reward: reward * 5 * part, boss: true }
  }
  const { commons } = partOf(day, floor)
  const species = commons[Math.floor(random() * commons.length)]
  return { species, level: levelAt(floor - 1 + n / needOn(day, floor)), ...strength(species, COMMON.hp, COMMON.atk), reward }
}

// O baú de cada chefe, no formato dos prêmios de missão. kills: moedas de quantos Pals daquele nível.
const CHESTS = [
  [{ kind: 'sphere', id: 'mega', amount: 10 }, { kind: 'potion', id: 'medium', amount: 3 }],
  [{ kind: 'sphere', id: 'giga', amount: 10 }, { kind: 'potion', id: 'large', amount: 3 }],
  [{ kind: 'sphere', id: 'giga', amount: 15 }, { kind: 'boost', id: 'capture', amount: 30 }],
  [{ kind: 'sphere', id: 'hyper', amount: 10 }, { kind: 'doge', amount: 1 }],
  [{ kind: 'egg', amount: 1 }, { kind: 'sphere', id: 'hyper', amount: 15 }],
  [{ kind: 'boost', id: 'palXp', amount: 60 }, { kind: 'doge', amount: 2 }],
  [{ kind: 'egg', rare: true, amount: 1 }, { kind: 'sphere', id: 'ultra', amount: 10 }],
  [{ kind: 'sphere', id: 'legendary', amount: 10 }, { kind: 'potion', id: 'full', amount: 5 }, { kind: 'doge', amount: 5 }],
  [{ kind: 'egg', rare: true, amount: 1 }, { kind: 'sphere', id: 'ultimate', amount: 5 }, { kind: 'doge', amount: 5 }],
  [{ kind: 'egg', rare: true, amount: 1 }, { kind: 'sphere', id: 'exotic', amount: 5 }, { kind: 'doge', amount: 15 }],
]
export const CHEST_KILLS = 100
export const chestOf = (floor) => CHESTS[floor / BLOCK - 1]

// Títulos, pelo andar mais fundo que a pessoa já venceu.
export const TITLES = [{ id: 'explorer', at: 20 }, { id: 'pathfinder', at: 60 }, { id: 'lord', at: DEPTH }]
export const titlesOf = (record) => TITLES.filter(({ at }) => record >= at)

// Progresso salvo. day: último dia em que entrou; again: quantas vezes entrou de novo nele; week, best e time: o melhor andar da semana e em quantos segundos;
// record: o mais fundo de todos; run: a descida em andamento.
export const newDungeon = () => ({ day: 0, again: 0, week: 0, best: 0, time: 0, record: 0, run: null })
export function loadDungeon(raw, now) {
  const int = (v, lo, hi) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.floor(v))) : lo)
  const today = claimDayOf(now)
  const run = raw?.run
  return {
    day: int(raw?.day, 0, today), // se o relógio do aparelho estava adiantado, a entrada não fica presa
    again: int(raw?.again, 0, 1000),
    week: int(raw?.week, 0, 1e6),
    best: int(raw?.best, 0, DEPTH),
    time: int(raw?.time, 0, 1e7),
    record: int(raw?.record, 0, DEPTH),
    run: run && GOALS.includes(run.goal) && int(run.day, 1, today) === run.day
      ? { day: run.day, goal: run.goal, floor: int(run.floor, 1, run.goal), kills: int(run.kills, 0, needOn(run.day, int(run.floor, 1, run.goal)) - 1), time: int(run.time, 0, 1e7) }
      : null,
  }
}

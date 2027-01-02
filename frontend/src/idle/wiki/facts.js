import { ALL_GEAR, AREA_CHANCE, BOSS_CHANCE, SLOTS, SPECIES_CHANCE } from '../gearRules'
import { BIOMES, BOSSES, CATCH_MAX, FIRST_CLEAR, FLOORS, HUMAN_CATCH, HUNTS, HUNT_IDS, LAST_HUNT, LUCKY, MOVE_SLOTS, NEWCOMER, PREDATOR, SHARED_XP, SPECIES_IDS, STARTER_COINS, STARTER_LEVEL, STARTER_SPHERES, TALENT_STEPS, typeMult } from '../balance'
import { ENDURE, ENDURE_POTION, HUNT_CHECK, POTION_SHARE, RETURN_SECONDS, SPAWN_EVERY } from '../huntRules'
import { BASE_LOCK, BODY_SECONDS, BOX_MAX, CAPTURE_BOOST, CHAMPION, POTION_AT, POTION_COSTS, SIN_POTION, SPHERE_PACK, TEAM_MAX, XP_BOOST } from '../engine'
import { AGAIN, CHEST_KILLS, DEPTH, GOALS, PAIR_FROM, TITLES, againCost, chestOf, costOf, levelAt, needOn } from '../dungeonRules'
import { GUEST_CATCH, KEYS, LEADERS, LEADER_FOES, ORDER } from '../leaderRules'
import { PARTY_MAX } from '../partyRules'
import { ARENA_TEAM, ARENA_TIME, DUEL_REPEATS, POINTS, ROW_BONUS } from '../arenaRules'
import { CHAMPION_WINS, ELEMENT_WINS, SKIN_PRICES, WANTED_SKINS } from '../skins'
import { LOOT_BOOST, LUCKY_BOOST, SALE_MAX, SALE_MIN, SUPPLY, SURE, VIP_XP } from '../orbRules'
import { CHAMPION_WEEKS, DRAFT_LEVEL, DRAFT_REPEATS, OFFER, PICK_TIME, PLACE_TIME, PRIZE, draftLoss } from '../colosseumRules'
import { FORT_MAX, GUARD_TAKEN, HISTORY_DAYS, PATROL_SLOW, POSTS, RAID_DAILY, RAID_LEVEL, RAID_TIME, REVENGE_DAYS, SHIELD_HOURS, STEAL, THIEF, towerBonus, vaultSafe, wallBonus } from '../raidRules'
import { BANK, BANK_COINS, BANK_DAY, BANK_DAYS, BANK_XP, DEFEAT, HISTORY_DAYS as BANK_HISTORY, MONTH_PRIZES, MONTH_WARS, RAID_HP as BOSS_HP, RAID_TOP, SQUAD as WAR_SQUAD, SURVIVE, WAR_GUILDS, WAR_HOUR, rankBonus, warLevel } from '../guildWarRules'
import { FEELS, LOSS, PROTECTION } from '../climate'
import { CLAIM_HOUR, DAILY, DAILY_COUNT, DAILY_PVP, DAILY_PVP_COUNT, DAILY_TOKENS, GIFT_DAYS, MIX, WEEKLY, WEEKLY_PVP } from '../missionRules'
import { EGG_TALENT, HATCH_HOURS, NEST_MAX, RARE_FROM, WILD_EGG, WILD_RARE } from '../eggRules'
import { BLESS_COST, BLESS_HOURS } from '../blessRules'
import { ASK_DAYS, CATCHES_POINT, COINS_POINT, DONATE_DAY, GOALS as GUILD_GOALS, GOAL_DOGE, GOAL_KILLS, GOAL_PEOPLE, GOAL_POINTS, GUILD_COST, GUILD_LEVEL, GUILD_TOP, HELPED, KILLS_POINT, LEADER_AWAY, coinBonus, seatsAt } from '../guildRules'
import { LEVEL_OVER, LISTINGS_MAX, LISTING_DAYS, LUCKY_WORTH } from '../marketRules'
import { BUTCHER, FRIGHT, HEADS_MAX, HEADS_MIN, ITEMS_EACH, RITUAL_HOURS } from '../sacrificeRules'
import { EFFIGY_CHANCE, MIMOG_AT, RARE_CHANCE } from '../statueRules'
import { BOX_TOP, SPACE } from '../storageRules'
import { GEAR, MATERIALS } from '../gear/gear'
import { MADE, RECIPES } from '../gear/recipes'
import { MOVES } from '../moves'
import { SIGN_DAYS } from '../signs'
import { SKY_BONUS, SKY_IDS } from '../sky'
import { DEFENDER, DEFENDERS_MAX, RAID_ODDS } from '../peopleRules'
import { BOUNTY, DOGE_GAP, WANTED_LEVELS, wantedFoe } from '../wantedRules'
import { CAMPS_AT_ONCE, CAMP_HOURS, CAMP_TOP, EDGE, EVEN, LOST_SHARE, SQUAD } from '../campRules'

const HOUR = 60 * 60 * 1000
const legend = BOSSES.find(({ group }) => group === 'legendary')
const raid = BOSSES.find(({ group }) => group === 'raid')
const percent = (part) => Math.round(part * 100)
const topOf = (feel) => FEELS.find(([id]) => id === feel)[1] // o maior grau que ainda dá essa sensação
const weeklyTokens = WEEKLY.flatMap(({ items }) => items).filter(({ kind }) => kind === 'token').reduce((sum, { amount }) => sum + amount, 0)

const diveDoge = Array.from({ length: DEPTH / 10 }, (_, n) => chestOf((n + 1) * 10)).flat().filter(({ kind }) => kind === 'doge').reduce((sum, { amount }) => sum + amount, 0)

// Os números que os textos citam como {nome}. Saem das regras do jogo, então a wiki muda junto com elas.
export const FACTS = {
  skyBonus: SKY_BONUS, skies: SKY_IDS.length, dailyPvp: DAILY_PVP_COUNT, dailyPvpAll: DAILY_PVP.length, weeklyPvp: WEEKLY_PVP.length, mix: MIX,
  pals: SPECIES_IDS.length, areas: HUNT_IDS.length, biomes: BIOMES.length, lastLevel: HUNTS[LAST_HUNT].minLevel, moves: Object.keys(MOVES).length, moveSlots: MOVE_SLOTS,
  team: TEAM_MAX, box: BOX_MAX, boxTop: BOX_TOP, spaceBox: SPACE.box.length, body: BODY_SECONDS, pack: SPHERE_PACK, lock: BASE_LOCK, spawnEvery: SPAWN_EVERY, endure: ENDURE, endurePotion: ENDURE_POTION, potionShare: percent(POTION_SHARE), huntCheck: HUNT_CHECK, returnTime: RETURN_SECONDS, potionMin: POTION_AT.min, potionMax: POTION_AT.max,
  strong: percent(typeMult(['fire'], ['grass']) - 1), weak: percent(1 - typeMult(['grass'], ['fire'])),
  catchMax: percent(CATCH_MAX), starterLevel: STARTER_LEVEL, starterCoins: STARTER_COINS, starterSpheres: STARTER_SPHERES, newUntil: NEWCOMER.until, newTimes: NEWCOMER.times,
  luckyCatch: percent(1 - LUCKY.catch), luckyOdds: Math.round(1 / LUCKY.chance), luckyHp: percent(LUCKY.hp - 1), luckyAtk: percent(LUCKY.atk - 1), luckyTalent: LUCKY.talent, luckyReward: LUCKY.reward,
  predatorOdds: Math.round(1 / PREDATOR.chance), predatorHp: PREDATOR.hp, predatorAtk: percent(PREDATOR.atk - 1), predatorReward: PREDATOR.reward,
  lootBoost: percent(LOOT_BOOST), luckyBoost: LUCKY_BOOST, sure: SURE.amount, xpBoost: percent(XP_BOOST), sharedXp: percent(SHARED_XP), sharedPoint: percent(SHARED_XP ** 0.25), sinCost: POTION_COSTS[SIN_POTION], catchBoost: CAPTURE_BOOST,
  dailyCount: DAILY_COUNT, dailyAll: DAILY.length, weeklyCount: WEEKLY.length, dailyTokens: DAILY_TOKENS, giftDays: GIFT_DAYS.length, claimHour: CLAIM_HOUR, giftTokens: GIFT_DAYS.at(-1).items.find(({ kind }) => kind === 'token').amount, weeklyTokens, talentFrom: TALENT_STEPS[0][0], eggTalent: EGG_TALENT,
  eggTime: HATCH_HOURS.common, rareEggTime: HATCH_HOURS.rare, nests: NEST_MAX, eggOdds: Math.round(1 / WILD_EGG), rareEggOdds: percent(WILD_RARE), eggLow: RARE_FROM - 1, eggHigh: RARE_FROM,
  blessHours: BLESS_HOURS, blessCost: BLESS_COST, effigyOdds: Math.round(1 / EFFIGY_CHANCE), rareEffigyOdds: Math.round(1 / RARE_CHANCE), mimogAt: MIMOG_AT,
  headsMin: HEADS_MIN, headsMax: HEADS_MAX, headItems: ITEMS_EACH, frightLoss: FRIGHT.loss, frightTime: FRIGHT.minutes, frightMost: FRIGHT.loss * FRIGHT.max, butcherAtk: BUTCHER.atk, butcherXp: BUTCHER.xp, butcherTime: BUTCHER.minutes, butcherMax: RITUAL_HOURS,
  guildLevel: GUILD_LEVEL, guildCost: GUILD_COST, guildTop: GUILD_TOP, guildCoins: coinBonus(2) - coinBonus(1), guildSeats: seatsAt(1), guildSeatsEach: seatsAt(2) - seatsAt(1), killsPoint: KILLS_POINT, catchesPoint: CATCHES_POINT, coinsPoint: COINS_POINT, donateDay: DONATE_DAY,
  bank: BANK, bankCoins: BANK_COINS, bankDay: BANK_DAY, bankDays: BANK_DAYS, bankXp: BANK_XP, bankHistory: BANK_HISTORY, warHour: WAR_HOUR, warSquad: WAR_SQUAD, warGuilds: WAR_GUILDS, survive: SURVIVE, defeatTop: DEFEAT, warLow: warLevel(50), warHigh: warLevel(1000), monthWars: MONTH_WARS,
  rankFirst: rankBonus(1), rankThird: rankBonus(3), rankTenth: rankBonus(10), rankRest: rankBonus(99), prizeFirst: MONTH_PRIZES[0][1], prizeSecond: MONTH_PRIZES[1][1], prizeThird: MONTH_PRIZES[2][1], prizeTenth: MONTH_PRIZES[3][1], bossHp: BOSS_HP, bossTop: RAID_TOP, bossShare: 100 / RAID_TOP,
  goals: GUILD_GOALS.length, goalPeople: GOAL_PEOPLE, goalPoints: GOAL_POINTS, goalDoge: GOAL_DOGE, goalKills: GOAL_KILLS, helpKills: GUILD_GOALS[0].each * HELPED, helpCatches: GUILD_GOALS[1].each * HELPED, helpPoints: GUILD_GOALS[2].each * HELPED, leaderAway: LEADER_AWAY, guildAskDays: ASK_DAYS,
  listingsMax: LISTINGS_MAX, listingDays: LISTING_DAYS, levelOver: LEVEL_OVER, luckyWorth: LUCKY_WORTH,
  legendTime: legend.seconds / 60, legendWait: legend.wait / HOUR, legendCatch: percent(legend.catch), raidTime: raid.seconds / 60, raidWait: raid.wait / HOUR, raidEgg: percent(raid.egg),
  floorTime: FLOORS[0].seconds / 60, floorWait: FLOORS[0].wait / HOUR, floorCatch: percent(FLOORS[0].catch), caveBoss: levelAt(10), firstPals: needOn(0, 1), lastPals: needOn(0, 9),
  bosses: BOSSES.length, bossLevel: Math.min(...BOSSES.map(({ level }) => level)), floors: FLOORS.length, towerLevel: FLOORS[0].level, firstClear: FIRST_CLEAR,
  partyMax: PARTY_MAX, partyFriends: PARTY_MAX - 1,
  arenaTeam: ARENA_TEAM, arenaTime: ARENA_TIME, frontCut: percent(1 - ROW_BONUS.front.taken), backBonus: percent(ROW_BONUS.back.cast - 1), pointsLow: POINTS.low, pointsHigh: POINTS.high, duelRepeats: DUEL_REPEATS,
  draftOffer: OFFER, draftPick: PICK_TIME, draftPlace: PLACE_TIME, draftLevel: DRAFT_LEVEL, draftRepeats: DRAFT_REPEATS, draftLow: draftLoss(POINTS.even * 1e3, 0), draftEven: draftLoss(0, 0), championWeeks: CHAMPION_WEEKS, championWins: CHAMPION_WINS, elementWins: ELEMENT_WINS, championTime: PRIZE[0].amount / 60, championSpheres: PRIZE[1].amount, championXp: percent(CHAMPION.xp), championCoins: CHAMPION.coins, championCatch: CHAMPION.capture,
  raidLevel: RAID_LEVEL, raidPosts: POSTS.length, raidDaily: RAID_DAILY, defenseTime: RAID_TIME, steal: percent(STEAL), thiefLoss: THIEF.loss, thiefHours: THIEF.hours, thiefMost: THIEF.loss * THIEF.max, thiefLongest: THIEF.hours * THIEF.max, shieldHours: SHIELD_HOURS,
  guardCut: percent(1 - GUARD_TAKEN), patrolSlow: percent(1 - PATROL_SLOW), fortMax: FORT_MAX, wallEach: percent(wallBonus(1) - 1), towerEach: percent(towerBonus(1) - 1), vaultEach: percent(vaultSafe(1)), revengeDays: REVENGE_DAYS, historyDays: HISTORY_DAYS,
  leaders: LEADERS.length, keys: KEYS, leaderLevel: LEADERS[0].levels[0], leaderWait: LEADER_FOES[0][0].wait / HOUR, guestNormal: GUEST_CATCH[0] * 100, guestHard: GUEST_CATCH[1] * 100, guestExtreme: GUEST_CATCH[2] * 100, orderEvery: ORDER.every, orderFury: ORDER.fury, orderWarning: ORDER.warning, orderPower: ORDER.power, orderDodge: percent(1 - ORDER.dodge),
  raidedOdds: percent(RAID_ODDS), humanCatch: percent(1 - HUMAN_CATCH), defender: DEFENDER, defendersMax: DEFENDERS_MAX, wallHuman: percent(1 - GUARD_TAKEN) + DEFENDER,
  wantedLevel: WANTED_LEVELS[0], wantedDayTime: wantedFoe(WANTED_LEVELS[0], 0, 0).seconds / 60, wantedWeekTime: wantedFoe(WANTED_LEVELS[0], 1, 0).seconds / 60, dogeGap: DOGE_GAP, bountyCoins: BOUNTY.coins, bountyLoot: BOUNTY.loot, bountyDay: BOUNTY.hours[0], bountyWeek: BOUNTY.hours[1], bountyMax: BOUNTY.max,
  squad: SQUAD, campHours: CAMP_HOURS, campsOut: CAMPS_AT_ONCE, campEven: percent(EVEN), campEdge: percent(EDGE), campTop: CAMP_TOP, campLost: percent(LOST_SHARE),
  again: AGAIN, again2: againCost(2), again3: againCost(3), diveDoge, maidDoge: SKIN_PRICES.maid.cost, skinOrbs: SKIN_PRICES[WANTED_SKINS[0]].cost, supply: SUPPLY.amount, supplyCost: SUPPLY.cost, saleMin: SALE_MIN, saleMax: SALE_MAX, vipXp: percent(VIP_XP), vipTotal: percent((1 + XP_BOOST) * (1 + VIP_XP) - 1),
  depth: DEPTH, costMin: costOf(GOALS[0]), costMax: costOf(DEPTH), pairFrom: PAIR_FROM, chestKills: CHEST_KILLS, firstTitle: TITLES[0].at,
  pieces: Object.keys(GEAR).length, variants: ALL_GEAR.length, slots: SLOTS.length, craftable: Object.keys(RECIPES).length, materials: Object.keys(MATERIALS).length, made: Object.keys(MADE).length,
  areaOdds: Math.round(1 / AREA_CHANCE), speciesOdds: Math.round(1 / SPECIES_CHANCE), bossOdds: percent(BOSS_CHANCE),
  lossSome: LOSS.cold, lossBig: LOSS.freezing, guard: PROTECTION, mildLow: topOf('cold'), mildHigh: topOf('mild'), signDays: SIGN_DAYS,
}

export const fill = (text, locale) => text.replace(/\{(\w+)\}/g, (_, name) => FACTS[name].toLocaleString(locale))

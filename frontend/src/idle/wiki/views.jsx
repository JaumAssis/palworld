import {
  BEATS, BIOMES, BOSSES, CATCH_MAX, CATCH_RATE, ELEMENTS, FLOORS, HUNTS, HUNT_IDS, SPECIES, SPECIES_IDS, TALENT_ODDS, catchRate, coinsOf, countersOf, rarityBonus, rarityOf, talentBonus, typeMult, xpOf, xpToNext,
} from '../balance'
import { COZY, PLACES, feelOf } from '../climate'
import { EGG_KEYS, NEST_COSTS, hatchesOf } from '../eggRules'
import { BLESSINGS, TIER_ODDS } from '../blessRules'
import { HEADS_MAX, HEADS_MIN, ITEMS_EACH, OUTCOMES, oddsOf } from '../sacrificeRules'
import { QUALITIES, valueOf } from '../marketRules'
import { EFFIGIES, EFFIGY_IDS, MIMOG_AT, biomesOf, effigyBonus, needAll } from '../statueRules'
import { eggName, statLine } from '../gearText'
import { DAILY, DAILY_PVP, GIFT_DAYS, WEEKLY, WEEKLY_PVP } from '../missionRules'
import { DEPTH, DUNGEONS, TITLES, chestOf, levelAt } from '../dungeonRules'
import { GRADES, KEYS, LEADERS, LEADER_FOES, LEADER_TITLES } from '../leaderRules'
import { LeaderFace, LeaderKey } from '../LeaderArt'
import { COIN_SPHERES, POTIONS, POTION_COSTS, SIN_POTION, SPHERES, SPHERE_PACK } from '../engine'
import { GEAR, MATERIALS } from '../gear/gear'
import { MADE } from '../gear/recipes'
import { KINDS, RARITIES } from '../gearRules'
import { MOVES } from '../moves'
import { RANKS, lossPoints, winPoints } from '../arenaRules'
import { FORT, FORT_MAX, fortCost } from '../raidRules'
import { SPACE, SPACES, spaceCost } from '../storageRules'
import { giftText } from '../giftText'
import { CAMPS } from '../campRules'
import { CATCHABLE } from '../peopleRules'
import { PAL_NAMES, SPHERE_NAMES } from '../strings'
import EffigyIcon from '../EffigyIcon'
import EggIcon from '../EggIcon'
import Elements from '../Elements'
import GiftArt from '../GiftArt'
import Icon from '../Icon'
import ItemIcon from '../ItemIcon'
import PalSprite from '../PalSprite'
import PotionIcon from '../PotionIcon'
import SkinArt from '../SkinArt'
import { ORB_BOOSTS, ORB_PACKS, ORB_SPHERE, PACK_BOOSTS, ORB_SPHERES, VIP_PLANS } from '../orbRules'
import { PAL_SKIN_IDS } from '../palSkins'
import { PRIZE_SKINS, SKIN_GROUPS, SKIN_PRICES, VIP_SKINS } from '../skins'
import { skinFrom, skinName } from '../skinText'
import { SKIES, SKY_IDS, skyIcon } from '../sky'
import SphereIcon from '../SphereIcon'
import Stars from '../Stars'
import TierIcon from '../TierIcon'
import Go from './Go'
import { Filter, ItemCard, MoveLink, Needs, PalCard, PalLink, Table } from './parts'
import { catchText, levelsText } from './values'
import { useWikiText } from './useWikiText'

// As tabelas da wiki, geradas das regras do jogo: "@nome" em pages.js, ligado em registry.js. filter e onFilter são da lista que está aberta.
const byLevel = (table) => (a, b) => table[a].level - table[b].level

export function ElementTable() {
  const { t } = useWikiText()
  return (
    <Table
      head={[t('wk_element'), t('wk_beats'), t('wk_losesTo')]}
      rows={ELEMENTS.map((id) => ({ key: id, cells: [<Elements key="a" ids={[id]} />, BEATS[id].length > 0 ? <Elements key="b" ids={BEATS[id]} /> : '–', <Elements key="c" ids={ELEMENTS.filter((other) => typeMult([other], [id]) > 1)} />] }))}
    />
  )
}

export function SkyTable() {
  const { t } = useWikiText()
  return <Table head={[t('wk_sky'), t('wk_skyStrong')]} rows={SKY_IDS.map((id) => ({ key: id, cells: [<span key="a" className="ph-wiki-named"><Icon name={skyIcon(id)} size={24} />{t(`sky_${id}`)}</span>, <Elements key="b" ids={[SKIES[id]]} />] }))} />
}

export function MoveTable({ filter, onFilter }) {
  const { t, num } = useWikiText()
  const ids = Object.keys(MOVES).filter((id) => !filter || MOVES[id].el === filter).sort((a, b) => MOVES[a].power - MOVES[b].power)
  return (
    <>
      <ElementFilter filter={filter} onFilter={onFilter} />
      <Table
        head={[t('wk_move'), t('wk_element'), t('movePower'), t('moveCooldown')]}
        rows={ids.map((id) => ({ key: id, cells: [<MoveLink key="a" id={id} />, <Elements key="b" ids={[MOVES[id].el]} />, num(MOVES[id].power), `${num(MOVES[id].cooldown)} s`] }))}
      />
    </>
  )
}

function ElementFilter({ filter, onFilter }) {
  const { t } = useWikiText()
  return <Filter label={t('wk_element')} value={filter} onChange={onFilter} options={[['', t('all')], ...ELEMENTS.map((id) => [id, t(`el_${id}`)])]} />
}

export function CatchTable() {
  const { t } = useWikiText()
  const top = CATCH_RATE.length - 1
  return (
    <Table
      head={[t('wk_rarity'), ...Object.keys(SPHERES).map((id) => <span key={id} title={SPHERE_NAMES[id]}><SphereIcon id={id} size={28} /></span>)]}
      rows={CATCH_RATE.slice(1).map((rate, n) => ({ key: n, cells: [`${n + 1}${n + 1 === top ? '+' : ''}`, ...Object.values(SPHERES).map(({ strength }) => catchText(Math.min(CATCH_MAX, rate * strength), t))] }))}
    />
  )
}

export function AreaTable({ filter, onFilter }) {
  const { t } = useWikiText()
  const pair = (ids) => <span className="ph-wiki-list">{ids.map((id) => <PalLink key={id} id={id} />)}</span>
  return (
    <>
      <Filter label={t('environment')} value={filter} onChange={onFilter} options={[['', t('all')], ...BIOMES.map((id) => [id, t(id)])]} />
      <Table
        head={[t('wk_area'), t('wk_opens'), t('wk_wildLevels'), t('day'), t('nightTime')]}
        rows={HUNT_IDS.filter((id) => !filter || HUNTS[id].biome === filter).map((id) => ({ key: id, cells: [<Go key="a" to={`area:${id}`} title={t(id)}>{t(id)}</Go>, HUNTS[id].minLevel, levelsText(id), pair(HUNTS[id].day), pair(HUNTS[id].night)] }))}
      />
    </>
  )
}

export function TemperatureTable() {
  const { t } = useWikiText()
  const cell = (degrees) => `${degrees} °C, ${t(`feel_${feelOf(degrees)}`)}`
  return (
    <Table
      head={[t('wk_place'), t('wk_afternoon'), t('wk_dawn'), t('wk_wear')]}
      rows={Object.entries(PLACES).map(([id, [high, low]]) => {
        const wear = [feelOf(low) !== 'mild' && low < COZY[0] && 'debuff_cold', feelOf(high) !== 'mild' && high > COZY[1] && 'debuff_heat'].filter(Boolean)
        return { key: id, cells: [t(id in DUNGEONS ? `dungeon_${id}` : id), cell(high), cell(low), wear.length > 0 ? wear.map((key) => t(key)).join(` ${t('and')} `) : '–'] }
      })}
    />
  )
}

const RARITY_NAMES = ['common', 'rare', 'epic', 'legendary']
export function PalList({ filter, onFilter }) {
  const { t } = useWikiText()
  const ids = SPECIES_IDS.filter((id) => !filter || SPECIES[id].el.includes(filter) || rarityOf(id) === filter)
  return (
    <>
      <Filter
        label={t('show')}
        value={filter}
        onChange={onFilter}
        options={[['', t('all')], ...ELEMENTS.map((id) => [id, `${t('wk_element')}: ${t(`el_${id}`)}`]), ...RARITY_NAMES.map((id) => [id, `${t('wk_rarity')}: ${t(`rarity_${id}`)}`])]}
      />
      <p className="ph-note">{t('wk_shown')}: {ids.length}</p>
      <div className="ph-wiki-cards">{ids.map((id) => <PalCard key={id} id={id} note={`Nº ${SPECIES[id].no}`} />)}</div>
    </>
  )
}

export function TalentTable() {
  const { t, num } = useWikiText()
  const bonus = (from, to) => (talentBonus(to) === 0 ? '–' : `+${num(talentBonus(from))}% ${t('wk_to')} +${num(talentBonus(to))}%`)
  return <Table head={[t('wk_talent'), t('wk_talentBonus'), t('wk_talentOdds')]} rows={TALENT_ODDS.map(([from, to, share]) => ({ key: from, cells: [`${from}–${to}`, bonus(from, to), `${share}%`] }))} />
}

const XP_LEVELS = [1, 5, 10, 20, 50, 100, 200, 300, 500, 1000]
export function XpTable() {
  const { t, num } = useWikiText()
  return (
    <Table
      head={[t('wk_level'), t('wk_toNext'), t('wk_kills'), t('wk_coinsEach')]}
      rows={XP_LEVELS.map((level) => ({ key: level, cells: [level, `${num(xpToNext(level))} XP`, num(Math.round(xpToNext(level) / xpOf(level))), num(Math.round(coinsOf(level)))] }))}
    />
  )
}

const prizeText = ({ kills, items }, t) => [kills > 0 && t('wk_coinsOf').replace('{n}', kills.toLocaleString(t('locale'))), ...items.map((item) => giftText(item, t))].filter(Boolean).join(' + ')

export function GiftTable() {
  const { t } = useWikiText()
  return <Table head={[t('giftDay'), t('wk_prize')]} rows={GIFT_DAYS.map((day, n) => ({ key: n, cells: [n + 1, prizeText(day, t)] }))} />
}

export function MissionTable() {
  const { t } = useWikiText()
  return [['hunt', 'daily', DAILY], ['hunt', 'weekly', WEEKLY], ['pvp', 'daily', DAILY_PVP], ['pvp', 'weekly', WEEKLY_PVP]].map(([type, group, list]) => (
    <section key={type + group}>
      <h3>{t(`missions_${type}`)}: {t(`missions_${group}`)}</h3>
      <Table head={[t('wk_mission'), t('wk_prize')]} rows={list.map((one) => ({ key: one.id, cells: [t(`mission_${one.kind}`).replace('{n}', one.goal.toLocaleString(t('locale'))), prizeText(one, t)] }))} />
    </section>
  ))
}

export function NestTable() {
  const { t } = useWikiText()
  return <Table head={[t('wk_nest'), t('wk_price')]} rows={NEST_COSTS.map((cost, n) => ({ key: n, cells: [`${n + 1}${t('wk_nth')}`, cost === 0 ? t('wk_free') : `${cost} ${t('doge')}`] }))} />
}

// Quem nasce de cada ovo, com a chance.
export function EggList({ filter, onFilter }) {
  const { t } = useWikiText()
  const egg = EGG_KEYS.includes(filter) ? filter : EGG_KEYS[0]
  return (
    <>
      <Filter label={t('egg')} value={egg} onChange={onFilter} options={EGG_KEYS.map((key) => [key, eggName(key, t)])} />
      <p className="ph-wiki-named"><EggIcon id={egg} />{eggName(egg, t)}</p>
      <div className="ph-wiki-cards">{hatchesOf(egg).map(([id, chance]) => <PalCard key={id} id={id} note={catchText(chance, t)} />)}</div>
    </>
  )
}

export function BlessTable() {
  const { t } = useWikiText()
  return (
    <Table
      head={[t('blessPrize'), ...TIER_ODDS.map((odds, n) => <span key={n}><Stars tier={n + 1} max={n + 1} /> {odds}%</span>)]}
      rows={Object.entries(BLESSINGS).map(([id, values]) => ({ key: id, cells: [t(`buff_${id}`), ...values.map((value) => `+${value}%`)] }))}
    />
  )
}

export function SacrificeTable() {
  const { t } = useWikiText()
  const rows = Array.from({ length: HEADS_MAX - HEADS_MIN + 1 }, (_, n) => HEADS_MIN + n)
  return (
    <Table
      head={[t('sacPals'), ...OUTCOMES.map((id) => t(`sac_${id}`)), t('sacAmount')]}
      rows={rows.map((heads) => ({ key: heads, cells: [heads, ...OUTCOMES.map((id) => `${oddsOf(heads)[id]}%`), heads * ITEMS_EACH] }))}
    />
  )
}

// Quanto o mercador paga por um Lamball, pelo nível de captura e pela qualidade (no meio de cada faixa).
export function MarketTable() {
  const { t, num } = useWikiText()
  const middles = QUALITIES.map(({ at }, n) => Math.round((at + (QUALITIES[n + 1]?.at ?? 100)) / 2))
  const worth = (level, talent) => num(valueOf({ species: 'lamball', level, born: level, iv: [talent, talent, talent] }))
  return (
    <Table
      head={[t('wk_born'), ...QUALITIES.map(({ id }) => t(`quality_${id}`))]}
      rows={[3, 10, 40, 100, 300].map((level) => ({ key: level, cells: [level, ...middles.map((talent) => worth(level, talent))] }))}
    />
  )
}

export function EffigyTable() {
  const { t } = useWikiText()
  const where = (id) => (id === 'mimog' ? t('mimogFrom').replace('{n}', MIMOG_AT) : id === 'lifmunk' ? t('effigyAll') : biomesOf(id).map((biome) => t(biome)).join(', '))
  return (
    <Table
      head={[t('wk_effigy'), t('wk_effigyMax'), t('wk_effigyNeed'), t('wk_where')]}
      rows={EFFIGY_IDS.map((id) => {
        const { stat, costs } = EFFIGIES[id]
        return { key: id, cells: [<span key="a" className="ph-wiki-named"><EffigyIcon id={id} size={32} />{t(`effigy_${id}`)}</span>, statLine(stat, effigyBonus(id, costs.length), t), `${needAll(id)} (${costs.length} ${t('wk_levels')})`, where(id)] }
      })}
    />
  )
}

export function StorageTable() {
  const { t, num } = useWikiText()
  return SPACES.map((id) => (
    <section key={id}>
      <h3>{t(`space_${id}`)}</h3>
      <Table
        head={[t('level'), t('wk_fits'), t('coins'), t('wk_needs')]}
        rows={SPACE[id].map((size, n) => {
          const cost = n > 0 && spaceCost(id, n - 1)
          return { key: size, cells: [n + 1, num(size), cost ? num(cost.coins) : '–', cost ? <Needs key="n" needs={cost.needs} /> : '–'] }
        })}
      />
    </section>
  ))
}

export function ShopTable() {
  const { t, num } = useWikiText()
  const named = (art, name) => <span className="ph-wiki-named">{art}{name}</span>
  return (
    <>
      <h3>{t('spheres')}</h3>
      <Table
        head={[t('wk_item'), `${t('wk_price')} (${SPHERE_PACK})`, t('catchChance')]}
        rows={COIN_SPHERES.map((id) => ({ key: id, cells: [named(<SphereIcon id={id} size={28} />, SPHERE_NAMES[id]), num(SPHERES[id].cost * SPHERE_PACK), `×${num(SPHERES[id].strength)}`] }))}
      />
      <h3>{t('potions')}</h3>
      <Table
        head={[t('wk_item'), t('wk_price'), t('wk_effect')]}
        rows={Object.entries(POTION_COSTS).map(([id, cost]) => ({ key: id, cells: [named(<PotionIcon id={id} small />, t(`potion_${id}`)), num(cost), id === SIN_POTION ? t('sinText') : `${t('heals')} ${POTIONS[id].heal * 100}% ${t('ofHp')}`] }))}
      />
    </>
  )
}

// Os chefes do Boss ou da Torre.
function FoeTable({ list }) {
  const { t, num } = useWikiText()
  const pieces = (key) => Object.keys(GEAR).filter((id) => GEAR[id].from.boss?.includes(key))
  return (
    <Table
      head={[t(list[0].floor ? 'floor' : 'boss'), t('wk_level'), t('wk_element'), t('wk_bring'), t('coins'), t('equipment')]}
      rows={list.map(({ key, floor, realm, species, level, reward }) => ({
        key,
        cells: [
          <span key="a" className="ph-wiki-list">{floor && `${floor}. ${realm}`}<PalLink id={species} /></span>,
          level,
          <Elements key="b" ids={SPECIES[species].el} />,
          <Elements key="c" ids={countersOf(SPECIES[species].el)} />,
          num(Math.round(coinsOf(level) * reward * rarityBonus(species))),
          <span key="d" className="ph-wiki-list">{pieces(key).map((id) => <Go key={id} to={`gear:${id}`} title={t(`item_${id}`)}>{t(`item_${id}`)}</Go>)}</span>,
        ],
      }))}
    />
  )
}
export function BossTable() {
  const { t } = useWikiText()
  return ['legendary', 'raid'].map((group) => <section key={group}><h3>{t(`group_${group}`)}</h3><FoeTable list={BOSSES.filter((foe) => foe.group === group)} /></section>)
}
export function LeaderTable() {
  const { t, num } = useWikiText()
  return LEADERS.map(({ id, name, species }, n) => (
    <section key={id}>
      <h3 className="ph-wiki-named"><LeaderFace id={id} />{name}{n < KEYS && <LeaderKey id={id} size={24} />}</h3>
      <p>{t(`leader_${id}`)}. {t('pals')}: <PalLink id={species} /></p>
      <Table
        head={[t('wk_grade'), t('wk_level'), t('wk_bring'), t('wk_orders'), t('coins'), t('firstPrizes')]}
        rows={LEADER_FOES[n].map(({ grade, level, orders, reward, prizes }) => ({
          key: GRADES[grade],
          cells: [
            t(`grade_of_${GRADES[grade]}`), level, <Elements key="a" ids={countersOf(SPECIES[species].el)} />,
            <span key="b" className="ph-wiki-list">{orders.map((move) => <MoveLink key={move} id={move} />)}</span>,
            num(Math.round(coinsOf(level) * reward * rarityBonus(species))),
            <span key="c" className="ph-wiki-list">{prizes.map((item) => <span key={`${item.kind}${item.id ?? ''}`} className="ph-wiki-named"><GiftArt item={item} />{giftText(item, t)}</span>)}</span>,
          ],
        }))}
      />
    </section>
  ))
}
// Os tiers do PvP: de quantos pontos cada um começa e o que uma vitória e uma derrota mudam ali, contra alguém de pontos iguais.
export function RankTable() {
  const { t, num } = useWikiText()
  return <Table head={[t('wk_tier'), t('wk_from'), t('wk_win'), t('wk_loss')]} rows={RANKS.map(({ id, at }, n) => ({
    key: id, cells: [<span key="a" className="ph-wiki-named"><TierIcon tier={n} size={48} />{t(`rank_${id}`)}</span>, num(at), `+${winPoints(at, at)}`, `-${lossPoints(at, at)}`],
  }))} />
}

// O que cada nível do muro, da torre e do cofre custa.
export function FortTable() {
  const { t, num } = useWikiText()
  return FORT.map((id) => (
    <section key={id}>
      <h3>{t(`fort_${id}`)}</h3>
      <Table head={[t('wk_level'), t('coins'), t('wk_needs')]} rows={Array.from({ length: FORT_MAX }, (_, level) => {
        const { needs, coins } = fortCost(id, level)
        return { key: level, cells: [level + 1, num(coins), <Needs key="a" needs={needs} />] }
      })} />
    </section>
  ))
}
export const TowerTable = () => <FoeTable list={FLOORS} />

export function ChestTable() {
  const { t } = useWikiText()
  return (
    <Table
      head={[t('floor'), t('wk_bossLevel'), t('prizes')]}
      rows={Array.from({ length: DEPTH / 10 }, (_, n) => (n + 1) * 10).map((floor) => ({
        key: floor,
        cells: [floor, levelAt(floor).toLocaleString(t('locale')), <span key="a" className="ph-wiki-list">{chestOf(floor).map((item, n) => <span key={n} className="ph-wiki-named"><GiftArt item={item} />{giftText(item, t)}</span>)}</span>],
      }))}
    />
  )
}

export function CaveList() {
  const { t } = useWikiText()
  const names = (ids) => <span className="ph-wiki-list">{ids.map((id) => <PalLink key={id} id={id} />)}</span>
  return Object.entries(DUNGEONS).map(([id, parts]) => (
    <section key={id}>
      <h3>{t(`dungeon_${id}`)}</h3>
      <Table head={[t('wk_floors'), t('pals'), t('wk_possibleBosses')]} rows={parts.map(({ to, commons, bosses }, n) => ({ key: to, cells: [`${n > 0 ? parts[n - 1].to + 1 : 1}–${to}`, names(commons), names(bosses)] }))} />
    </section>
  ))
}

export function PieceList({ filter, onFilter }) {
  const { t } = useWikiText()
  const ids = Object.keys(GEAR).filter((id) => !filter || GEAR[id].slot === filter).sort(byLevel(GEAR))
  return (
    <>
      <Filter label={t('gearKind')} value={filter} onChange={onFilter} options={[['', t('slot_any')], ...KINDS.map((kind) => [kind, t(`slot_${kind}`)])]} />
      <p className="ph-note">{t('wk_shown')}: {ids.length}</p>
      <div className="ph-wiki-cards">{ids.map((id) => <ItemCard key={id} kind="gear" id={id} note={`${t('level')} ${GEAR[id].level} · ${t(`grade_${RARITIES[GEAR[id].rars[0]]}`)}${GEAR[id].rars.length > 1 ? '+' : ''}`} />)}</div>
    </>
  )
}

export function MaterialList() {
  const { t } = useWikiText()
  const ids = Object.keys(MATERIALS).sort((a, b) => t(`item_${a}`).localeCompare(t(`item_${b}`), t('locale')))
  return <div className="ph-wiki-cards">{ids.map((id) => <ItemCard key={id} kind="mat" id={id} />)}</div>
}

export function MadeTable() {
  const { t } = useWikiText()
  return (
    <Table
      head={[t('wk_material'), t('wk_yields'), t('wk_needs')]}
      rows={Object.entries(MADE).map(([id, { gives, needs }]) => ({ key: id, cells: [<Go key="a" to={`mat:${id}`} title={t(`item_${id}`)}><ItemIcon id={id} icon={MATERIALS[id].icon} size={24} />{t(`item_${id}`)}</Go>, gives, <Needs key="b" needs={needs} />] }))}
    />
  )
}

export function TitleTable() {
  const { t } = useWikiText()
  const floors = TITLES.map(({ id, at }) => [id, 'cave', `${t('wk_deepFloor')} ${at} ${t('wk_inDungeon')}`])
  const leaders = LEADER_TITLES.map(({ id }) => [id, 'leaders', t(id === 'keeper' ? 'wk_allKeys' : 'wk_beatZenara')])
  return <Table head={[t('title'), t('wk_how')]} rows={[...floors, ...leaders].map(([id, icon, how]) => ({ key: id, cells: [<span key="a" className="ph-wiki-named"><Icon name={icon} size={24} />{t(`title_${id}`)}</span>, how] }))} />
}

// As feitas para o jogo, com a figura; as de humanos e líderes são muitas, e vão só os nomes de cada grupo.
export function SkinTable() {
  const { t } = useWikiText()
  const named = (id) => <span key="a" className="ph-wiki-named"><SkinArt id={id} size={96} />{skinName(id, t)}</span>
  const price = (id) => `${SKIN_PRICES[id].cost} ${t(SKIN_PRICES[id].coin)}`
  const groups = Object.entries(SKIN_GROUPS).filter(([, ids]) => ids.length > 1)
  return (
    <>
      <Table head={[t('skinOne'), t('wk_how')]} rows={[...SKIN_GROUPS.others, ...PRIZE_SKINS, ...VIP_SKINS, ...PAL_SKIN_IDS].map((id) => ({ key: id, cells: [named(id), SKIN_PRICES[id] ? `${skinFrom(id, t)}: ${price(id)}` : skinFrom(id, t)] }))} />
      <Table head={[t('skins'), t('wk_price'), t('wk_item')]} rows={groups.map(([group, ids]) => ({ key: group, cells: [`${t(`skinGroup_${group}`)} (${ids.length})`, price(ids[0]), ids.map((id) => skinName(id, t)).join(', ')] }))} />
    </>
  )
}

// A aba Orbes da Loja.
export function OrbTable() {
  const { t, num } = useWikiText()
  const boosts = Object.keys(ORB_BOOSTS)
  const packs = Object.keys(ORB_PACKS)
  const length = (hours) => (hours > 24 ? `${hours / 24} ${t('daysLong')}` : `${hours} h`)
  const pricesOf = (list, ids) => list[ids[0]].map(([hours], n) => ({ key: hours, cells: [length(hours), ...ids.map((id) => num(list[id][n][1]))] }))
  return (
    <>
      <h3>{t('boosts')}</h3>
      <Table head={[t('wk_item'), t('wk_effect')]} rows={boosts.map((id) => ({ key: id, cells: [t(`boost_${id}`), t(`boost_${id}Text`)] }))} />
      <Table head={[t('orbs'), ...boosts.map((id) => t(`boost_${id}`))]} rows={pricesOf(ORB_BOOSTS, boosts)} />
      <h3>{t('orb_packs')}</h3>
      <Table head={[t('wk_item'), t('boosts')]} rows={packs.map((id) => ({ key: id, cells: [t(`pack_${id}`), PACK_BOOSTS[id].map((one) => t(`boost_${one}`)).join(', ')] }))} />
      <Table head={[t('orbs'), ...packs.map((id) => t(`pack_${id}`))]} rows={pricesOf(ORB_PACKS, packs)} />
      <h3>{SPHERE_NAMES[ORB_SPHERE]}</h3>
      <Table head={[t('wk_item'), t('orbs')]} rows={ORB_SPHERES.map(([amount, cost]) => ({ key: amount, cells: [num(amount), num(cost)] }))} />
      <h3>VIP</h3>
      <Table head={[t('daysLong'), t('orbs')]} rows={VIP_PLANS.map(([days, cost]) => ({ key: days, cells: [days, cost] }))} />
    </>
  )
}

export function HumanTable() {
  const { t } = useWikiText()
  const rows = CATCHABLE.map((id) => ({
    key: id,
    cells: [<span key="a" className="ph-wiki-who"><PalSprite id={id} size={48} label="" />{PAL_NAMES[id]}</span>, <i key="b" className={`ph-el ph-rarity-${rarityOf(id)}`}>{t(`rarity_${rarityOf(id)}`)}</i>, SPECIES[id].hp, SPECIES[id].atk, SPECIES[id].def, catchText(catchRate(id), t)],
  }))
  return <Table head={[t('group_human'), t('wk_rarity'), t('card_hp'), t('talent_attack'), t('talent_defense'), t('catchChance')]} rows={rows} />
}

export function CampTable() {
  const { t } = useWikiText()
  const rows = CAMPS.map(({ id, open, el, gives }) => ({
    key: id, cells: [t(`camp_${id}`), open, <Elements key="a" ids={[el]} />, <Elements key="b" ids={countersOf([el])} />, <span key="c" className="ph-wiki-list">{gives.map((one) => <span key={one}>{t(`item_${one}`)}</span>)}</span>],
  }))
  return <Table head={[t('camps'), t('wk_opens'), t('campUses'), t('wk_toBeat'), t('wk_material')]} rows={rows} />
}

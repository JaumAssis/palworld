import { BOSSES, CATCH_MAX, ELEMENTS, FLOORS, HUNTS, SPECIES, catchRate, countersOf, huntsOf, isNocturnal, rareShare, rarityOf, typeMult, variantsOf } from '../balance'
import { PLACES } from '../climate'
import { recipeOf } from '../craftRules'
import { DUNGEONS } from '../dungeonRules'
import { FORT, FORT_MAX, fortCost } from '../raidRules'
import { EFFIGY_IDS, biomesOf } from '../statueRules'
import { EGG_KEYS, hatchesOf } from '../eggRules'
import { SPHERES } from '../engine'
import { GEAR, MATERIALS } from '../gear/gear'
import { MADE, RECIPES } from '../gear/recipes'
import { RARITIES, areasOf, gearFrom, gearIn, materialsOf, pieceOf, priceOf } from '../gearRules'
import { bonusLines, droppersOf, eggName, materialOdds, oddsText, sourceOf } from '../gearText'
import { LEARNS, MOVES } from '../moves'
import { SPHERE_NAMES } from '../strings'
import EffigyIcon from '../EffigyIcon'
import Elements from '../Elements'
import ItemIcon from '../ItemIcon'
import PalSprite from '../PalSprite'
import SphereIcon from '../SphereIcon'
import Go from './Go'
import { LEADERS, leaderOfHat } from '../leaderRules'
import { AreaLink, Facts, ItemCard, MoveLink, Needs, PalCard, PalLink, Table } from './parts'
import { catchText, learnersOf, levelsText } from './values'
import { useWikiText } from './useWikiText'

// Páginas de uma coisa só: um Pal, uma peça, um material, um golpe ou uma área.
const FOES = [...BOSSES, ...FLOORS]

function Section({ title, children }) {
  return <section><h3>{title}</h3>{children}</section>
}
const List = ({ children }) => <ul className="ph-wiki-rows">{children}</ul>

function catchOf(id) {
  const foe = FOES.find((one) => one.species === id && one.catch)
  return SPECIES[id].from === 'wild' ? catchRate(id) : foe?.catch
}

export function PalPage({ id }) {
  const { t, num } = useWikiText()
  const pal = SPECIES[id]
  const areas = huntsOf(id)
  const foes = FOES.filter((foe) => foe.species === id)
  const caves = Object.keys(DUNGEONS).filter((cave) => DUNGEONS[cave].some(({ commons, bosses }) => commons.includes(id) || bosses.includes(id)))
  const partners = LEADERS.filter(({ species }) => species === id)
  const rate = catchOf(id)
  const eggs = EGG_KEYS.flatMap((egg) => hatchesOf(egg).filter(([one]) => one === id).map(([, chance]) => [egg, chance]))
  const variants = variantsOf(id)
  const materials = materialsOf(id)
  const pieces = [...gearFrom(id), ...Object.keys(GEAR).filter((one) => foes.some(({ key }) => GEAR[one].from.boss?.includes(key)))]
  // Um chefe deixa com a chance cheia; um selvagem, com uma parte dela.
  const onlyBoss = areas.length + caves.length === 0
  const hurt = ELEMENTS.filter((el) => typeMult(pal.el, [el]) > 1)
  return (
    <>
      <div className="ph-wiki-hero">
        <PalSprite id={id} size={112} walking label="" />
        <div>
          <p className="ph-els">Nº {pal.no} <Elements ids={pal.el} /> <i className={`ph-el ph-rarity-${rarityOf(id)}`}>{t(`rarity_${rarityOf(id)}`)}</i></p>
          <Facts items={[[t('card_hp'), pal.hp], [t('talent_attack'), pal.atk], [t('talent_defense'), pal.def], [t('now_speed'), pal.speed], [t('wk_rarity'), pal.rarity], [t('wk_size'), t(`size_${pal.size}`)]]} />
        </div>
      </div>
      <p className="ph-note">{t('wk_statsNote')}</p>
      <Section title={t('wk_against')}>
        <p>{t('wk_strongAgainst')} {hurt.length > 0 ? <Elements ids={hurt} /> : t('wk_nobody')}</p>
        <p>{t('wk_toBeat')} <Elements ids={countersOf(pal.el)} /></p>
      </Section>
      <Section title={t('wk_where')}>
        <List>
          {areas.map((area) => <li key={area}><AreaLink id={area} /> {t(HUNTS[area].day.includes(id) ? 'wk_byDay' : 'wk_byNight')}{[HUNTS[area].day[1], HUNTS[area].night[1]].includes(id) && `, ${t('wk_rareHere')} (${catchText(rareShare(id), t)})`}</li>)}
          {foes.map(({ key, floor, level }) => <li key={key}><Go to={floor ? 'tower' : 'boss'} title={t(floor ? 'tower' : 'boss')}>{floor ? `${t('tower')}, ${t('floor')} ${floor}` : t('boss')}</Go> ({t('level')} {level})</li>)}
          {partners.map(({ id: leader, name, levels }) => <li key={leader}><Go to="leaders" title={t('leaders')}>{t('leaders')}: {t('wk_partnerOf')} {name}</Go> ({t('level')} {levels.join(', ')})</li>)}
          {caves.map((cave) => <li key={cave}><Go to="dungeon" title={t('dungeon')}>{t('dungeon')}: {t(`dungeon_${cave}`)}</Go> ({t('wk_noCatch')})</li>)}
          {eggs.map(([egg, chance]) => <li key={egg}><Go to="incubator" title={t('incubator')}>{eggName(egg, t)}</Go> ({catchText(chance, t)})</li>)}
        </List>
        {isNocturnal(id) && <p className="ph-note">{t('wk_nocturnal')}</p>}
      </Section>
      <Section title={t('catchChance')}>
        {rate
          ? <Table head={Object.keys(SPHERES).map((one) => <span key={one} title={SPHERE_NAMES[one]}><SphereIcon id={one} size={28} /></span>)} rows={[{ key: 'rate', cells: Object.values(SPHERES).map(({ strength }) => catchText(Math.min(CATCH_MAX, rate * strength), t)) }]} />
          : <p>{t(pal.from === 'raid' ? 'from_raid' : 'from_egg')}</p>}
      </Section>
      {variants.length > 0 && (
        <Section title={t('palVariants')}>
          <div className="ph-wiki-cards">
            {variants.map((kind) => <Go key={kind} card to="special" title={t(`variant_${kind}`)}><PalSprite id={id} kind={kind} size={72} label="" /><strong>{t(`variant_${kind}`)}</strong></Go>)}
          </div>
        </Section>
      )}
      {materials.length > 0 && (!onlyBoss || foes.length > 0) && (
        <Section title={t('wk_drops')}>
          <div className="ph-wiki-cards">{materials.map(({ id: one, chance, low, high }) => <ItemCard key={one} kind="mat" id={one} note={`${low === high ? low : `${low}–${high}`} · ${onlyBoss ? catchText(chance, t) : materialOdds(chance, t)}`} />)}</div>
        </Section>
      )}
      {pieces.length > 0 && <Section title={t('equipment')}><div className="ph-wiki-cards">{pieces.map((one) => <ItemCard key={one} kind="gear" id={one} />)}</div></Section>}
      <Section title={t('palMoves')}>
        <Table head={[t('wk_level'), t('wk_move'), t('wk_element'), t('movePower'), t('moveCooldown')]} rows={LEARNS[id].map(([move, level]) => ({ key: move, cells: [level, <MoveLink key="a" id={move} />, <Elements key="b" ids={[MOVES[move].el]} />, num(MOVES[move].power), `${num(MOVES[move].cooldown)} s`] }))} />
      </Section>
    </>
  )
}

// De onde a peça cai, com links. As chances são por raridade e ficam na tabela.
function Origin({ from, id }) {
  const { t } = useWikiText()
  if (from.area) return <List>{areasOf(id).map((area) => <li key={area}><AreaLink id={area} /></li>)}</List>
  if (from.species) return <List><li><PalLink id={from.species} /></li></List>
  const leader = leaderOfHat(id)
  if (from.boss) return <List>{leader && <li><Go to="leaders" title={t('leaders')}>{leader.name}: {t('hatPrize')}</Go></li>}{from.boss.map((key) => FOES.find((foe) => foe.key === key)).map(({ key, species, floor }) => <li key={key}><PalLink id={species} note={t(floor ? 'realms' : 'boss')} /></li>)}</List>
  return <p><Go to="dungeon" title={t('dungeon')}>{t('fromChest').replace('{n}', from.chest)}</Go></p>
}

export function GearPage({ id }) {
  const { t, num } = useWikiText()
  const { slot, level, rars, from, icon } = GEAR[id]
  const pieces = rars.map((rarity) => pieceOf(`${id}_${rarity}`))
  const grade = (rarity) => t(`grade_${RARITIES[rarity]}`)
  const recipes = pieces.map((piece) => [piece, recipeOf(piece.key)]).filter(([, recipe]) => recipe)
  return (
    <>
      <div className="ph-wiki-hero">
        <ItemIcon id={id} icon={icon} size={96} />
        <Facts items={[[t('gearKind'), t(`slot_${slot}`)], [t('wk_needsLevel'), level]]} />
      </div>
      <Table
        head={[t('gearGrade'), t('wk_effect'), t('wk_chance'), t('wk_sellsFor')]}
        rows={pieces.map((piece) => ({ key: piece.key, cells: [<span key="a" className={`ph-rare-${piece.rarity} ph-rare-text`}>{grade(piece.rarity)}</span>, <span key="b" className="ph-wiki-list">{bonusLines(piece.bonus, t).map((line) => <span key={line}>{line}</span>)}</span>, oddsText(sourceOf(piece, t).odds, t), num(priceOf(piece.key))] }))}
      />
      <Section title={t('wk_where')}><Origin from={from} id={id} /><p className="ph-note">{t('tipOdds')}.</p></Section>
      <Section title={t('crafting')}>
        {recipes.length === 0
          ? <p>{t('wk_noRecipe')}</p>
          : <Table head={[t('gearGrade'), t('wk_needs'), t('coins')]} rows={recipes.map(([piece, { needs, coins, from: before }]) => ({ key: piece.key, cells: [grade(piece.rarity), <span key="a" className="ph-wiki-list">{before && <span>1× {t(`item_${id}`)} ({grade(pieceOf(before).rarity)})</span>}<Needs needs={needs} /></span>, num(coins)] }))} />}
      </Section>
    </>
  )
}

export function MaterialPage({ id }) {
  const { t, num } = useWikiText()
  const { any, found, pals, price, icon, rarity } = MATERIALS[id]
  const droppers = droppersOf(pals)
  const made = Object.hasOwn(MADE, id) && MADE[id]
  const inPieces = Object.keys(RECIPES).filter((one) => Object.values(RECIPES[one]).some((needs) => needs[id]))
  const inMaterials = Object.keys(MADE).filter((one) => MADE[one].needs[id])
  const inFort = FORT.some((one) => Array.from({ length: FORT_MAX }, (_, level) => fortCost(one, level)).some(({ needs }) => needs[id]))
  return (
    <>
      <div className="ph-wiki-hero">
        <ItemIcon id={id} icon={icon} size={96} />
        <Facts items={[[t('gearGrade'), t(`grade_${RARITIES[rarity]}`)], [t('wk_sellsFor'), num(price)]]} />
      </div>
      <Section title={t('wk_howToGet')}>
        {any && <p><Go to={any === 'predator' ? 'special' : 'boss'} title={t(any === 'predator' ? 'variant_predator' : 'boss')}>{t(`from_${any}`)}</Go></p>}
        {found && <p>{t(found[0] ? 'sceneryIn' : 'foundAll')}{found[0] && `: ${found[0].map((biome) => t(biome)).join(', ')}`} ({materialOdds(found[1], t)}).</p>}
        {droppers.length > 0 && <div className="ph-wiki-cards">{droppers.map(([species, chance]) => <PalCard key={species} id={species} note={chance ? materialOdds(chance, t) : t('boss')} />)}</div>}
        {made && <p>{t('madeAtBench')} {t('craftGives').replace('{n}', made.gives)}: <Needs needs={made.needs} /></p>}
        <p className="ph-note">{t('wk_matNote')}</p>
      </Section>
      <Section title={t('wk_usedIn')}>
        {inFort && <p><Go to="raid" title={t('raid')}>{t('fortUpgrades')}</Go></p>}
        {!inFort && inPieces.length + inMaterials.length === 0 && <p>{t('wk_onlySell')}</p>}
        <div className="ph-wiki-cards">
          {inMaterials.map((one) => <ItemCard key={one} kind="mat" id={one} note={t('wk_material')} />)}
          {inPieces.map((one) => <ItemCard key={one} kind="gear" id={one} note={t(`slot_${GEAR[one].slot}`)} />)}
        </div>
      </Section>
    </>
  )
}

export function MovePage({ id }) {
  const { t, num } = useWikiText()
  const { el, power, cooldown } = MOVES[id]
  const learners = learnersOf(id)
  return (
    <>
      <p className="ph-els"><Elements ids={[el]} /></p>
      <Facts items={[[t('movePower'), num(power)], [t('moveCooldown'), `${num(cooldown)} s`]]} />
      <Section title={t('wk_learners')}>
        {learners.length === 0 ? <p>{t('wk_nobody')}</p> : <div className="ph-wiki-cards">{learners.map(([species, level]) => <PalCard key={species} id={species} note={`${t('level')} ${level}`} />)}</div>}
      </Section>
    </>
  )
}

export function AreaPage({ id }) {
  const { t } = useWikiText()
  const { minLevel, biome, map, day, night } = HUNTS[id]
  const [high, low] = PLACES[map]
  const scenery = Object.keys(MATERIALS).filter((one) => MATERIALS[one].found && (!MATERIALS[one].found[0] || MATERIALS[one].found[0].includes(biome)))
  const counters = (ids) => countersOf([...new Set(ids.flatMap((one) => SPECIES[one].el))])
  return (
    <>
      <Facts items={[[t('wk_opens'), minLevel], [t('wk_wildLevels'), levelsText(id)], [t('environment'), map === biome ? t(biome) : `${t(biome)} (${t(map)})`], [t('temperature'), `${low} ${t('wk_to')} ${high} °C`]]} />
      {[['day', day, 'bringDay'], ['night', night, 'bringNight']].map(([time, ids, bring]) => (
        <Section key={time} title={t(time === 'day' ? 'day' : 'nightTime')}>
          <div className="ph-wiki-cards">{ids.map((one, n) => <PalCard key={one} id={one} note={n === 0 ? catchText(1 - rareShare(ids[1]), t) : `${t('wk_rareHere')}: ${catchText(rareShare(one), t)}`} />)}</div>
          <p>{t(bring)} <Elements ids={counters(ids)} /></p>
        </Section>
      ))}
      {gearIn(id).length > 0 && <Section title={t('equipment')}><div className="ph-wiki-cards">{gearIn(id).map((one) => <ItemCard key={one} kind="gear" id={one} note={t(`slot_${GEAR[one].slot}`)} />)}</div></Section>}
      <Section title={t('wk_effigies')}><div className="ph-wiki-cards">{EFFIGY_IDS.filter((one) => one !== 'mimog' && biomesOf(one).includes(biome)).map((one) => <Go key={one} card to="effigies" title={t(`effigy_${one}`)}><EffigyIcon id={one} /><strong>{t(`effigy_${one}`)}</strong></Go>)}</div></Section>
      <Section title={t('wk_scenery')}><div className="ph-wiki-cards">{scenery.map((one) => <ItemCard key={one} kind="mat" id={one} note={materialOdds(MATERIALS[one].found[1], t)} />)}</div></Section>
    </>
  )
}

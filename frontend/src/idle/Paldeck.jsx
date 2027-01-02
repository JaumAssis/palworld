import { Fragment, memo, useState } from 'react'
import { BIOMES, FLOORS, HUMANS, HUNTS, MEDALS, SPECIES, SPECIES_IDS, attackBonus, huntsOf, isNocturnal, rarityOf } from './balance'
import { CAMPS } from './campRules'
import { KEYS, LEADERS } from './leaderRules'
import { CATCHABLE } from './peopleRules'
import { WANTED } from './wantedRules'
import { PAL_NAMES, useIdleText } from './strings'
import Bar from './Bar'
import Elements from './Elements'
import Icon from './Icon'
import { LeaderFace } from './LeaderArt'
import { MedalGuide, MedalRow } from './Medals'
import PalSprite from './PalSprite'

const AREAS_SHOWN = 3
// Os selvagens ficam no ambiente deles; os outros, no grupo de como se consegue.
const groupOf = (id) => (SPECIES[id].from === 'wild' ? SPECIES[id].biome : SPECIES[id].from)
// Os humanos e os líderes têm grupos, mas ficam fora do total da Palpédia. INFO são os que só aparecem como informação: não se capturam.
const FACTION = Object.keys(HUMANS).filter((id) => CAMPS.some((camp) => camp.id === HUMANS[id].from))
const INFO = { wanted: WANTED, faction: FACTION, leader: LEADERS.map(({ id }) => id) }
const PAL_GROUPS = [...BIOMES, 'legendary', 'raid', 'realm', 'egg']
const GROUPS = [...PAL_GROUPS, 'human', ...Object.keys(INFO)]
const MEMBERS = { ...Object.fromEntries(PAL_GROUPS.map((g) => [g, SPECIES_IDS.filter((id) => groupOf(id) === g)])), human: CATCHABLE, ...INFO }
const TABS = ['byIsland', 'dexAll']
const plain = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
const FLOOR_OF = Object.fromEntries(FLOORS.map((f) => [f.species, f]))

function Where({ id }) {
  const { t } = useIdleText()
  const { from } = SPECIES[id]
  if (from === 'realm') return <small>{t('foundIn')}: {t('realms')}, {t('floor')} {FLOOR_OF[id].floor}</small>
  if (from !== 'wild') return <small>{t(`from_${from}`)}</small>
  const areas = huntsOf(id)
  const names = areas.slice(0, AREAS_SHOWN).map((h) => `${t(h)} (${HUNTS[h].minLevel})`).join(', ')
  return <small>{t(isNocturnal(id) ? 'foundAtNight' : 'foundByDay')}: {names}{areas.length > AREAS_SHOWN && ` ${t('andMore')} ${areas.length - AREAS_SHOWN}`}</small>
}

// Nunca visto: só a sombra, sem o nome. Visto: o Pal bem apagado. Capturado: completo.
// memo: o jogo redesenha 20 vezes por segundo.
const Entry = memo(function Entry({ id, seen, caught, chance }) {
  const { t } = useIdleText()
  const next = MEDALS.find((m) => caught < m.at)
  return (
    <div className={`ph-card ph-entry${seen && !caught ? ' ph-dex-seen' : ''}`}>
      <PalSprite id={id} walking={caught > 0} locked={!seen} label={seen ? undefined : t('neverSeen')} />
      <div>
        <strong>{seen ? PAL_NAMES[id] : '???'}</strong>
        {seen > 0 && <span className="ph-els"><Elements ids={SPECIES[id].el} /> <i className={`ph-el ph-rarity-${rarityOf(id)}`}>{t(`rarity_${rarityOf(id)}`)}</i></span>}
        <Where id={id} />
        <small>{seen ? `${t('seen')}: ${seen} · ${caught ? `${t('caught')}: ${caught}` : t('notCaught')}` : t('neverSeen')}</small>
        {seen > 0 && chance && <small>{t('chanceNow')}: {chance}</small>}
        {caught > 0 && <small>{t('bonus')}: +{attackBonus(caught)}%{next ? '' : ` (${t('medalsAll')})`}</small>}
      </div>
      {seen > 0 && <MedalRow caught={caught} />}
      {caught > 0 && next && <Bar label={`${t('toMedal')} ${t(`medal_${next.id}`)}`} value={caught} max={next.at} kind="xp" />}
    </div>
  )
})

// Um humano que não se captura: quem é e onde se luta contra ele.
const Person = memo(function Person({ id }) {
  const { t } = useIdleText()
  const { from, el } = HUMANS[id]
  return (
    <div className="ph-card ph-entry">
      <PalSprite id={id} />
      <div><strong>{PAL_NAMES[id]}</strong><span className="ph-els"><Elements ids={el} /></span><small>{from === 'wanted' ? t('dexWanted') : `${t('dexCamp')}: ${t(`camp_${from}`)}`}</small></div>
    </div>
  )
})

// Um líder e o parceiro dele. A última é um mistério.
const Leader = memo(function Leader({ id }) {
  const { t } = useIdleText()
  const n = LEADERS.findIndex((one) => one.id === id)
  const { name, species, levels } = LEADERS[n]
  return (
    <div className="ph-card ph-entry">
      <LeaderFace id={id} size={64} />
      <div>
        <strong>{name}</strong>
        <small>{t(`leader_${id}`)}</small>
        {n < KEYS && <span className="ph-els">{t('dexPartner')}: {PAL_NAMES[species]} <Elements ids={SPECIES[species].el} /></span>}
        <small>{t('dexLeader')}: {t('level')} {levels.join(', ')}</small>
      </div>
      {n < KEYS && <PalSprite id={species} />}
    </div>
  )
})

// O que a busca acha: só o nome de quem a pessoa já viu, para não entregar os outros.
function matches(query, id, group, seen) {
  if (!query) return true
  const name = group === 'leader' ? LEADERS.find((one) => one.id === id).name : INFO[group] || seen[id] ? PAL_NAMES[id] : ''
  return plain(name).includes(plain(query))
}

export default function Paldeck({ engine, game }) {
  const { t } = useIdleText()
  const [guide, setGuide] = useState(false)
  const [tab, setTab] = useState(TABS[0])
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState(HUNTS[game.hunt].biome)
  const found = (counts, ids = SPECIES_IDS) => ids.filter((id) => counts[id]).length
  const label = (g) => (BIOMES.includes(g) ? t(g) : t(`group_${g}`))
  const chance = (id) => (['wild', 'human'].includes(SPECIES[id].from) ? `${(engine.chanceOf(id, game.sphere) * 100).toFixed(1)}%` : undefined)
  const shown = (tab === 'byIsland' ? [group] : GROUPS).map((g) => ({ group: g, ids: tab === 'byIsland' ? MEMBERS[g] : MEMBERS[g].filter((id) => matches(query.trim(), id, g, game.seen)) })).filter(({ ids }) => ids.length > 0)
  return (
    <>
      <div className="ph-dex-total">
        <span>{t('seen')}: <b>{found(game.seen)}/{SPECIES_IDS.length}</b></span>
        <span>{t('caught')}: <b>{found(game.caught)}/{SPECIES_IDS.length}</b></span>
        <button className="ph-btn" title={t('tipMedals')} aria-expanded={guide} aria-pressed={guide} onClick={() => setGuide(!guide)}><Icon name="help" size={16} />{t('medalsButton')}</button>
      </div>
      {guide && <MedalGuide />}
      <div className="ph-tabs">{TABS.map((id) => <button key={id} className="ph-btn" title={t(`tip_${id}`)} aria-pressed={id === tab} onClick={() => setTab(id)}>{t(id)}</button>)}</div>
      {tab === 'byIsland'
        ? (
          <label className="ph-select">{t('show')}
            <select value={group} title={t('show')} onChange={(e) => setGroup(e.target.value)}>
              {GROUPS.map((g) => <option key={g} value={g}>{label(g)} ({INFO[g] ? MEMBERS[g].length : `${found(game.caught, MEMBERS[g])}/${MEMBERS[g].length}`})</option>)}
            </select>
          </label>
        )
        : <input type="search" className="ph-dex-search" value={query} maxLength={30} placeholder={t('searchPal')} aria-label={t('searchPal')} onChange={(e) => setQuery(e.target.value)} />}
      {shown.length === 0 && <p className="ph-note">{t('dexNobody')}</p>}
      {shown.map(({ group: g, ids }) => (
        <Fragment key={g}>
          {tab === 'dexAll' && <h3 className="ph-group">{label(g)}</h3>}
          {ids.map((id) => (g === 'leader' ? <Leader key={id} id={id} /> : INFO[g] ? <Person key={id} id={id} /> : <Entry key={id} id={id} seen={game.seen[id] ?? 0} caught={game.caught[id] ?? 0} chance={chance(id)} />))}
        </Fragment>
      ))}
    </>
  )
}

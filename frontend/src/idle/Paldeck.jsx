import { memo, useState } from 'react'
import { BIOMES, FLOORS, HUNTS, MEDALS, SPECIES, SPECIES_IDS, attackBonus, huntsOf, isNocturnal } from './balance'
import { PAL_NAMES, useIdleText } from './strings'
import Bar from './Bar'
import Elements from './Elements'
import Icon from './Icon'
import { MedalGuide, MedalRow } from './Medals'
import PalSprite from './PalSprite'

const AREAS_SHOWN = 3
// Os selvagens ficam no ambiente deles; os outros, no grupo de como se consegue.
const groupOf = (id) => (SPECIES[id].from === 'wild' ? SPECIES[id].biome : SPECIES[id].from)
const GROUPS = [...BIOMES, 'legendary', 'raid', 'realm', 'egg']
const MEMBERS = Object.fromEntries(GROUPS.map((g) => [g, SPECIES_IDS.filter((id) => groupOf(id) === g)]))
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

function rarityOf(id) {
  const { rarity } = SPECIES[id]
  return rarity <= 4 ? 'common' : rarity <= 7 ? 'rare' : rarity <= 10 ? 'epic' : 'legendary'
}

export default function Paldeck({ engine, game }) {
  const { t } = useIdleText()
  const [guide, setGuide] = useState(false)
  const [group, setGroup] = useState(HUNTS[game.hunt].biome)
  const found = (counts, ids = SPECIES_IDS) => ids.filter((id) => counts[id]).length
  const label = (g) => (g === 'night' ? t('nocturnal') : BIOMES.includes(g) ? t(g) : t(`group_${g}`))
  const chance = (id) => (SPECIES[id].from === 'wild' ? `${(engine.chanceOf(id, game.sphere) * 100).toFixed(1)}%` : undefined)
  return (
    <>
      <div className="ph-dex-total">
        <span>{t('seen')}: <b>{found(game.seen)}/{SPECIES_IDS.length}</b></span>
        <span>{t('caught')}: <b>{found(game.caught)}/{SPECIES_IDS.length}</b></span>
        <button className="ph-btn" title={t('tipMedals')} aria-expanded={guide} aria-pressed={guide} onClick={() => setGuide(!guide)}><Icon name="help" size={16} />{t('medalsButton')}</button>
      </div>
      {guide && <MedalGuide />}
      <label className="ph-select">{t('show')}
        <select value={group} title={t('show')} onChange={(e) => setGroup(e.target.value)}>
          {GROUPS.map((g) => <option key={g} value={g}>{label(g)} ({found(game.caught, MEMBERS[g])}/{MEMBERS[g].length})</option>)}
        </select>
      </label>
      {MEMBERS[group].map((id) => <Entry key={id} id={id} seen={game.seen[id] ?? 0} caught={game.caught[id] ?? 0} chance={chance(id)} />)}
    </>
  )
}

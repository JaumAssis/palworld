import { useState } from 'react'
import { LUCKY, MOVE_SLOTS, PREDATOR, SPECIES, TALENT_MAX, attackBonus, hitEvery, moveWait, movesOf, palStats, talentBonus, talentsOf, variantsOf, xpToNext } from './balance'
import { useLanguage } from '../i18n/LanguageContext'
import { TEAM_MAX } from './engine'
import { powerOf } from './duelRules'
import { bornOf, valueOf } from './marketRules'
import { Coins, Quality } from './SellPals'
import { lifeOf } from './gearRules'
import { spaceOf } from './storageRules'
import { PAL_NAMES, palName, useIdleText } from './strings'
import { LEARNS, MOVES } from './moves'
import Bar from './Bar'
import Icon from './Icon'
import PalSprite from './PalSprite'
import StatRadar from './StatRadar'
import { STAT_IDS, STAT_MAX } from './statScale'
import info from './palInfo.json' // gerado por scripts/palidle_status.py

// Os textos que só existem em português aparecem assim mesmo, com um aviso no fim (NoEnglish).
const useSay = () => {
  const { lang } = useLanguage()
  return (text) => text[lang] ?? text.pt
}
function NoEnglish({ texts }) {
  const { lang } = useLanguage()
  const { t } = useIdleText()
  return texts.some((text) => !text[lang]) && <p className="ph-note">{t('onlyPt')}</p>
}

const share = (value) => `${Math.min(100, (value / STAT_MAX) * 100)}%`

export function Stats({ pal, sheet, game }) {
  const { t, num } = useIdleText()
  const { power, defense, speed } = palStats(pal, game.caught[pal.species])
  const { bonus } = game
  const now = [['fight', num(powerOf(pal, game.caught[pal.species]))], ['hp', lifeOf(pal, bonus)], ['attack', Math.round(power * (1 + bonus.atk / 100))], ['defense', Math.round(defense * (1 + bonus.def / 100))], ['speed', speed], ['rate', `${num(Math.round(100 / hitEvery(pal)) / 100)}/s`], ['bonus', `+${attackBonus(game.caught[pal.species])}%`]]
  return (
    <>
      <section className="ph-card">
        <h3>{t('statsNow')}</h3>
        <dl className="ph-tiles">
          {now.map(([id, value]) => <div key={id} title={t(`now_${id}Hint`)}><dt>{t(`now_${id}`)}</dt><dd>{value}</dd></div>)}
        </dl>
        {bonus.hp + bonus.atk + bonus.def > 0 && <p className="ph-note">{t('statsGear')}</p>}
      </section>
      <section className="ph-card">
        <h3>{t('talents')}</h3>
        {['hp', 'attack', 'defense'].map((id, n) => <Bar key={id} label={`${t(`talent_${id}`)} (+${num(Math.round(talentBonus(talentsOf(pal)[n]) * 10) / 10)}%)`} value={talentsOf(pal)[n]} max={TALENT_MAX} kind="xp" />)}
        <p className="ph-note">{t('talentsNote')}</p>
      </section>
      <section className="ph-card">
        <h3>{t('statsBase')}</h3>
        <div className="ph-stats">
          <StatRadar stats={sheet.stats} average={info.average} label={`${t('statsBase')}: ${PAL_NAMES[pal.species]}`} />
          <ul className="ph-stat-bars">
            {STAT_IDS.map((id, n) => (
              <li key={id} title={`${t(`stat_${id}`)}: ${sheet.stats[n]} (${t('statAverage')}: ${info.average[n]})`}>
                <span>{t(`stat_${id}`)}</span>
                <strong>{sheet.stats[n]}</strong>
                <i><b style={{ width: share(sheet.stats[n]) }} /><u style={{ left: share(info.average[n]) }} /></i>
              </li>
            ))}
          </ul>
        </div>
        <p className="ph-legend"><span className="ph-legend-pal">{PAL_NAMES[pal.species]}</span><span className="ph-legend-average">{t('statAverage')}</span></p>
        <p className="ph-note">{t('statsNote')}</p>
      </section>
    </>
  )
}

// Alguns golpes da ficha não existem na luta e ficam de fora. Sem engine, é só para ver (Arena).
export function Moves({ pal, sheet, engine }) {
  const { t, num } = useIdleText()
  const say = useSay()
  const inUse = movesOf(pal)
  const moves = sheet.moves.map((move) => ({ ...move, id: LEARNS[pal.species].find(([id]) => MOVES[id].name.pt === move.name.pt)?.[0] })).filter((move) => move.id)
  return (
    <>
      <NoEnglish texts={moves.flatMap((m) => [m.name, m.text])} />
      <p className="ph-card">{t('movesNote')} {t('inUse')}: {inUse.length}/{MOVE_SLOTS}.</p>
      {moves.map((move) => (
        <div key={move.id} className={`ph-card ph-move${pal.level < move.level ? ' ph-move-locked' : ''}`}>
          <strong>{say(move.name)}</strong>
          {pal.level < move.level
            ? <span>{t('level')} {move.level}</span>
            : !engine ? inUse.includes(move.id) && <span>{t('inUse')}</span> : <button className="ph-btn" aria-pressed={inUse.includes(move.id)} title={`${t(inUse.includes(move.id) ? 'dropMove' : 'pickMove')}: ${say(move.name)}`} onClick={() => engine.toggleMove(pal.id, move.id)}>{t(inUse.includes(move.id) ? 'inUse' : 'use')}</button>}
          <small>{say(move.element)} · {t('movePower')} {move.power} · {t('moveCooldown')} {num(Math.round(moveWait(pal, move.id) * 10) / 10)} s</small>
          <p>{say(move.text)}</p>
        </div>
      ))}
    </>
  )
}

// Habilidade de parceiro que o jogador teria de ativar: não faz sentido aqui, então a ficha não mostra.
const ACTIVATED = /quando ativad/i

function About({ sheet }) {
  const { t } = useIdleText()
  const say = useSay()
  return (
    <>
      <p className="ph-note ph-about-note">{t('aboutNote')}</p>
      <NoEnglish texts={[sheet.about, sheet.partner.text]} />
      <p className="ph-card">{say(sheet.about)}</p>
      {!ACTIVATED.test(sheet.partner.text.pt) && (
        <section className="ph-card">
          <h3>{t('partner')}: {say(sheet.partner.name)}</h3>
          <p>{say(sheet.partner.text)}</p>
        </section>
      )}
      {sheet.passives.length > 0 && <section className="ph-card"><h3>{t('passives')}</h3><p>{sheet.passives.map((p) => say(p)).join(', ')}</p></section>}
      <section className="ph-card">
        <h3>{t('jobs')}</h3>
        <ul className="ph-tags">{sheet.jobs.map((job) => <li key={job.name.pt}>{say(job.name)} {t('level')} {job.level}</li>)}</ul>
      </section>
      <section className="ph-card">
        <h3>{t('drops')}</h3>
        <ul className="ph-tags">{sheet.drops.map((drop) => <li key={drop.name.pt}>{say(drop.name)} ({drop.amount.replace(/^(\d+) - \1$/, '$1').replace(' - ', '–')}) · {drop.chance}</li>)}</ul>
      </section>
    </>
  )
}

// As versões especiais que a espécie tem. O Lucky se captura; o Predador só se vence.
function Variants({ pal, game, onZoom }) {
  const { t, num } = useIdleText()
  return variantsOf(pal.species).map((kind) => {
    const count = (kind === 'lucky' ? game.lucky : game.predators)[pal.species] ?? 0
    const done = t(kind === 'lucky' ? 'variantCaught' : 'variantBeaten')
    const pending = t(kind === 'lucky' ? 'variantNotCaught' : 'variantNotBeaten')
    return (
      <section key={kind} className="ph-card ph-pal-head">
        <ZoomSprite pal={{ species: pal.species, kind }} onZoom={onZoom} />
        <div>
          <strong>{PAL_NAMES[pal.species]} {t(`variant_${kind}`)}</strong>
          <p className={count > 0 ? 'ph-friend-ok' : undefined}>{count > 0 ? `${done}: ${num(count)}` : pending}</p>
          <small>{t(`variant_${kind}Text`).replace('{n}', num(Math.round(1 / (kind === 'lucky' ? LUCKY : PREDATOR).chance)))}</small>
        </div>
      </section>
    )
  })
}

function ZoomSprite({ pal, still, onZoom }) {
  const { t } = useIdleText()
  const label = `${t('tipZoom')}: ${PAL_NAMES[pal.species]}`
  return (
    <button className="ph-zoom-btn" title={label} aria-label={label} onClick={() => onZoom({ species: pal.species, kind: pal.kind })}>
      <PalSprite id={pal.species} kind={pal.kind} size={96} walking={!still} />
      <Icon name="plus" size={16} />
    </button>
  )
}

const TABS = { palStats: Stats, palMoves: Moves, palAbout: About, palVariants: Variants }

// teamLocked: aberta fora do baú da base, de onde não dá para mexer no time.
// Ficha de um Pal da equipe ou do depósito: os números dele agora e os dados da espécie.
export default function PalInfo({ engine, game, palId, teamLocked, onZoom, startTab = 'palStats' }) {
  const { t } = useIdleText()
  const say = useSay()
  const [tab, setTab] = useState(startTab)
  const inTeam = game.team.find((p) => p.id === palId)
  const pal = inTeam ?? game.box.find((p) => p.id === palId)
  if (!pal) return <p className="ph-card">{t('palGone')}</p>
  const sheet = info.pals[pal.species]
  const Content = TABS[tab]
  const active = pal.id === game.active
  const noRoom = game.box.length >= spaceOf(game, 'box')
  const full = game.team.length >= TEAM_MAX
  const fieldHint = t(active ? 'inField' : pal.hp > 0 ? 'swapHint' : 'swapFainted')
  return (
    <>
      <section className="ph-card ph-pal-head">
        <ZoomSprite pal={pal} still={pal.hp <= 0} onZoom={onZoom} />
        <div>
          <strong>{palName(pal)} {t('level')} {pal.level}</strong>
          <small>Nº {sheet.number} · {say(sheet.title)} · {t(`size_${SPECIES[pal.species].size}`)}</small>
          <ul className="ph-tags">{[...sheet.elements, sheet.rarity].map((tag) => <li key={tag.pt}>{say(tag)}</li>)}</ul>
          <p className="ph-worth" title={t('npcPaysHint')}><Quality pal={pal} /> {t('bornAt').replace('{n}', bornOf(pal))} · {t('npcPays')}: <Coins value={valueOf(pal)} /></p>
          <Bar label={t('hp')} value={pal.hp} max={lifeOf(pal, game.bonus)} kind="hp" />
          <Bar label={t('xp')} value={pal.xp} max={xpToNext(pal.level)} kind="xp" />
        </div>
        {inTeam
          ? (
            <span className="ph-pal-actions">
              <button className="ph-btn" disabled={active || pal.hp <= 0} title={fieldHint} onClick={() => engine.setActive(pal.id)}>{t(active ? 'inField' : 'swapHint')}</button>
              {!teamLocked && <button className="ph-btn" disabled={active || noRoom} title={t(active ? 'activeStays' : noRoom ? 'storageFull' : 'tipStore')} onClick={() => engine.store(pal.id)}>{t('toDeposit')}</button>}
            </span>
          )
          : (
            <span className="ph-pal-actions">
              <button className="ph-btn" title={t(pal.kept ? 'tipToBox' : 'tipToCollection')} onClick={() => engine.collect(pal.id, !pal.kept)}>{t(pal.kept ? 'toBox' : 'toCollection')}</button>
              <button className="ph-btn" disabled={teamLocked || full} title={t(teamLocked ? 'teamAtChest' : full ? 'teamFull' : 'toTeam')} onClick={() => engine.recruit(pal.id)}>{t('toTeam')}</button>
            </span>
          )}
      </section>
      <div className="ph-tabs ph-shop-tabs">
        {Object.keys(TABS).filter((id) => id !== 'palVariants' || variantsOf(pal.species).length > 0).map((id) => <button key={id} className="ph-btn" title={t(`tip_${id}`)} aria-pressed={id === tab} onClick={() => setTab(id)}>{t(id)}</button>)}
      </div>
      <Content pal={pal} sheet={sheet} game={game} engine={engine} onZoom={onZoom} />
    </>
  )
}

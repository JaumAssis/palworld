import { useState } from 'react'
import { SPECIES, TALENT_MAX, attackBonus, maxHpOf, palStats, talentsOf, xpToNext } from './balance'
import { useLanguage } from '../i18n/LanguageContext'
import { BOX_MAX, TEAM_MAX } from './engine'
import { PAL_NAMES, palName, useIdleText } from './strings'
import Bar from './Bar'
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

function Stats({ pal, sheet, game }) {
  const { t } = useIdleText()
  const { maxHp, power, defense, speed } = palStats(pal, game.caught[pal.species])
  const now = [['hp', maxHp], ['attack', Math.round(power)], ['defense', defense], ['speed', speed], ['bonus', `+${attackBonus(game.caught[pal.species])}%`]]
  return (
    <>
      <section className="ph-card">
        <h3>{t('statsNow')}</h3>
        <dl className="ph-tiles">
          {now.map(([id, value]) => <div key={id} title={t(`now_${id}Hint`)}><dt>{t(`now_${id}`)}</dt><dd>{value}</dd></div>)}
        </dl>
      </section>
      <section className="ph-card">
        <h3>{t('talents')}</h3>
        {['hp', 'attack', 'defense'].map((id, n) => <Bar key={id} label={t(`talent_${id}`)} value={talentsOf(pal)[n]} max={TALENT_MAX} kind="xp" />)}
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

function Moves({ pal, sheet }) {
  const { t } = useIdleText()
  const say = useSay()
  return (
    <>
      <NoEnglish texts={sheet.moves.flatMap((m) => [m.name, m.text])} />
      <p className="ph-card">{t('movesNote')}</p>
      {sheet.moves.map((move) => (
        <div key={move.name.pt} className={`ph-card ph-move${pal.level < move.level ? ' ph-move-locked' : ''}`}>
          <strong>{say(move.name)}</strong>
          <span>{t('level')} {move.level}</span>
          <small>{say(move.element)} · {t('movePower')} {move.power} · {t('moveCooldown')} {move.cooldown} s</small>
          <p>{say(move.text)}</p>
        </div>
      ))}
    </>
  )
}

function About({ sheet }) {
  const { t } = useIdleText()
  const say = useSay()
  return (
    <>
      <NoEnglish texts={[sheet.about, sheet.partner.text]} />
      <p className="ph-card">{say(sheet.about)}</p>
      <section className="ph-card">
        <h3>{t('partner')}: {say(sheet.partner.name)}</h3>
        <p>{say(sheet.partner.text)}</p>
      </section>
      {sheet.passives.length > 0 && <section className="ph-card"><h3>{t('passives')}</h3><p>{sheet.passives.map((p) => say(p)).join(', ')}</p></section>}
      <section className="ph-card">
        <h3>{t('jobs')}</h3>
        <ul className="ph-tags">{sheet.jobs.map((job) => <li key={job.name.pt}>{say(job.name)} {t('level')} {job.level}</li>)}</ul>
      </section>
      <section className="ph-card">
        <h3>{t('drops')}</h3>
        <ul className="ph-tags">{sheet.drops.map((drop) => <li key={drop.name.pt}>{say(drop.name)} ({drop.amount.replace(/^(\d+) - \1$/, '$1').replace(' - ', '–')}) · {drop.chance}</li>)}</ul>
      </section>
      <p className="ph-note">{t('aboutNote')}</p>
    </>
  )
}

const TABS = { palStats: Stats, palMoves: Moves, palAbout: About }

// teamLocked: aberta fora do baú da base, de onde não dá para mexer no time.
// Ficha de um Pal da equipe ou do depósito: os números dele agora e os dados da espécie.
export default function PalInfo({ engine, game, palId, teamLocked }) {
  const { t } = useIdleText()
  const say = useSay()
  const [tab, setTab] = useState('palStats')
  const inTeam = game.team.find((p) => p.id === palId)
  const pal = inTeam ?? game.box.find((p) => p.id === palId)
  if (!pal) return <p className="ph-card">{t('palGone')}</p>
  const sheet = info.pals[pal.species]
  const Content = TABS[tab]
  const active = pal.id === game.active
  const noRoom = game.box.length >= BOX_MAX
  const full = game.team.length >= TEAM_MAX
  const fieldHint = t(active ? 'inField' : pal.hp > 0 ? 'swapHint' : 'swapFainted')
  return (
    <>
      <section className="ph-card ph-pal-head">
        <PalSprite id={pal.species} kind={pal.kind} size={96} walking={pal.hp > 0} />
        <div>
          <strong>{palName(pal)} {t('level')} {pal.level}</strong>
          <small>Nº {sheet.number} · {say(sheet.title)} · {t(`size_${SPECIES[pal.species].size}`)}</small>
          <ul className="ph-tags">{[...sheet.elements, sheet.rarity].map((tag) => <li key={tag.pt}>{say(tag)}</li>)}</ul>
          <Bar label={t('hp')} value={pal.hp} max={maxHpOf(pal)} kind="hp" />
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
        {Object.keys(TABS).map((id) => <button key={id} className="ph-btn" title={t(`tip_${id}`)} aria-pressed={id === tab} onClick={() => setTab(id)}>{t(id)}</button>)}
      </div>
      <Content pal={pal} sheet={sheet} game={game} />
    </>
  )
}

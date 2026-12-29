import { useState } from 'react'
import { palStats, xpToNext } from './engine'
import { useLanguage } from '../i18n/LanguageContext'
import { PAL_NAMES, useIdleText } from './strings'
import Bar from './Bar'
import PalSprite from './PalSprite'
import StatRadar from './StatRadar'
import { STAT_IDS, STAT_MAX } from './statScale'
import info from './palInfo.json' // gerado por scripts/palidle_status.py

const share = (value) => `${Math.min(100, (value / STAT_MAX) * 100)}%`

function Stats({ pal, sheet, game }) {
  const { t } = useIdleText()
  const { maxHp, power, speed } = palStats(pal, game.caught[pal.species])
  const bonus = Math.min(100, (game.caught[pal.species] - 1) * 2)
  const now = [['hp', maxHp], ['attack', Math.round(power)], ['speed', speed], ['bonus', `+${bonus}%`]]
  return (
    <>
      <section className="ph-card">
        <h3>{t('statsNow')}</h3>
        <dl className="ph-tiles">
          {now.map(([id, value]) => <div key={id} title={t(`now_${id}Hint`)}><dt>{t(`now_${id}`)}</dt><dd>{value}</dd></div>)}
        </dl>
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
  const { lang } = useLanguage()
  return (
    <>
      <p className="ph-card">{t('movesNote')}</p>
      {sheet.moves.map((move) => (
        <div key={move.name.pt} className={`ph-card ph-move${pal.level < move.level ? ' ph-move-locked' : ''}`}>
          <strong>{move.name[lang]}</strong>
          <span>{t('level')} {move.level}</span>
          <small>{move.element[lang]} · {t('movePower')} {move.power} · {t('moveCooldown')} {move.cooldown} s</small>
          <p>{move.text[lang]}</p>
        </div>
      ))}
    </>
  )
}

function About({ sheet }) {
  const { t } = useIdleText()
  const { lang } = useLanguage()
  return (
    <>
      <p className="ph-card">{sheet.about[lang]}</p>
      <section className="ph-card">
        <h3>{t('partner')}: {sheet.partner.name[lang]}</h3>
        <p>{sheet.partner.text[lang]}</p>
      </section>
      {sheet.passives.length > 0 && <section className="ph-card"><h3>{t('passives')}</h3><p>{sheet.passives.map((p) => p[lang]).join(', ')}</p></section>}
      <section className="ph-card">
        <h3>{t('jobs')}</h3>
        <ul className="ph-tags">{sheet.jobs.map((job) => <li key={job.name.pt}>{job.name[lang]} {t('level')} {job.level}</li>)}</ul>
      </section>
      <section className="ph-card">
        <h3>{t('drops')}</h3>
        <ul className="ph-tags">{sheet.drops.map((drop) => <li key={drop.name.pt}>{drop.name[lang]} ({drop.amount.replace(/^(\d+) - \1$/, '$1').replace(' - ', '–')}) · {drop.chance}</li>)}</ul>
      </section>
      <p className="ph-note">{t('aboutNote')}</p>
    </>
  )
}

const TABS = { palStats: Stats, palMoves: Moves, palAbout: About }

// Ficha de um Pal da equipe: os números dele agora e os dados da espécie.
export default function PalInfo({ engine, game, palId }) {
  const { t } = useIdleText()
  const { lang } = useLanguage()
  const [tab, setTab] = useState('palStats')
  const pal = game.team.find((p) => p.id === palId)
  if (!pal) return <p className="ph-card">{t('palGone')}</p>
  const sheet = info.pals[pal.species]
  const Content = TABS[tab]
  const active = pal.id === game.active
  const fieldHint = t(active ? 'inField' : pal.hp > 0 ? 'swapHint' : 'swapFainted')
  return (
    <>
      <section className="ph-card ph-pal-head">
        <PalSprite id={pal.species} size={96} walking={pal.hp > 0} />
        <div>
          <strong>{PAL_NAMES[pal.species]} {t('level')} {pal.level}</strong>
          <small>Nº {sheet.number} · {sheet.title[lang]}</small>
          <ul className="ph-tags">{[...sheet.elements, sheet.rarity].map((tag) => <li key={tag.pt}>{tag[lang]}</li>)}</ul>
          <Bar label={t('hp')} value={pal.hp} max={pal.maxHp} kind="hp" />
          <Bar label={t('xp')} value={pal.xp} max={xpToNext(pal.level)} kind="xp" />
        </div>
        <button className="ph-btn" disabled={active || pal.hp <= 0} title={fieldHint} onClick={() => engine.setActive(pal.id)}>{t(active ? 'inField' : 'swapHint')}</button>
      </section>
      <div className="ph-tabs ph-shop-tabs">
        {Object.keys(TABS).map((id) => <button key={id} className="ph-btn" title={t(`tip_${id}`)} aria-pressed={id === tab} onClick={() => setTab(id)}>{t(id)}</button>)}
      </div>
      <Content pal={pal} sheet={sheet} game={game} />
    </>
  )
}

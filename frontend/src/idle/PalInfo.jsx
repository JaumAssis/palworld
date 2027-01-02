import { useLayoutEffect, useState } from 'react'
import { LUCKY, MOVE_SLOTS, PREDATOR, SPECIES, isHuman, moveWait, movesOf, variantsOf, xpToNext } from './balance'
import { useLanguage } from '../i18n/LanguageContext'
import { TEAM_MAX } from './engine'
import { bornOf, valueOf } from './marketRules'
import { Coins, Quality } from './SellPals'
import { lifeOf } from './gearRules'
import { spaceOf } from './storageRules'
import { PAL_SKINS, isPalSkin, palSkinsOf } from './palSkins'
import { skinFrom, skinName } from './skinText'
import { PAL_NAMES, palName, useIdleText } from './strings'
import { LEARNS, MOVES } from './moves'
import Bar from './Bar'
import HumanInfo from './HumanInfo'
import PalSkinUse from './PalSkinUse'
import { Stats, ZoomSprite } from './PalSheet'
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

// Uma skin da espécie, com a animação dela.
function PalSkin({ id, engine, game, onZoom }) {
  const { t } = useIdleText()
  const { species, look } = PAL_SKINS[id]
  const has = game.skins.includes(id)
  return (
    <section className="ph-card ph-pal-head">
      <ZoomSprite pal={{ species, kind: look }} onZoom={onZoom} />
      <div>
        <strong>{skinName(id, t)}</strong>
        <p className={has ? 'ph-friend-ok' : undefined}>{t(has ? 'skinOwned' : 'palSkinMissing')}</p>
        <small>{skinFrom(id, t)}</small>
      </div>
      {has && <span className="ph-pal-actions"><PalSkinUse engine={engine} game={game} id={id} /></span>}
    </section>
  )
}

// As versões especiais que a espécie tem e, embaixo do Lucky, as skins. O Lucky se captura; o Predador só se vence.
const looksOf = (species) => [...variantsOf(species), ...palSkinsOf(species)].sort((a, b) => (a === 'predator') - (b === 'predator'))
function Variants({ pal, game, engine, onZoom }) {
  const { t, num } = useIdleText()
  return looksOf(pal.species).map((kind) => {
    if (isPalSkin(kind)) return <PalSkin key={kind} id={kind} engine={engine} game={game} onZoom={onZoom} />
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

const TABS = { palStats: Stats, palMoves: Moves, palAbout: About, palVariants: Variants }

// teamLocked: aberta fora do baú da base, de onde não dá para mexer no time.
// Ficha de um Pal da equipe ou do depósito: os números dele agora e os dados da espécie.
export default function PalInfo({ engine, game, palId, teamLocked, onZoom, onClose, startTab = 'palStats' }) {
  const { t } = useIdleText()
  const say = useSay()
  const [tab, setTab] = useState(startTab)
  const inTeam = game.team.find((p) => p.id === palId)
  const pal = inTeam ?? game.box.find((p) => p.id === palId)
  // Dispensado, vendido ou levado com a ficha aberta: ela se fecha, e fica a janela de onde a pessoa veio.
  const gone = !pal
  useLayoutEffect(() => { if (gone) onClose() }, [gone, onClose])
  if (gone) return null
  if (isHuman(pal.species)) return <HumanInfo engine={engine} game={game} pal={pal} inTeam={Boolean(inTeam)} teamLocked={teamLocked} onZoom={onZoom} />
  const sheet = info.pals[pal.species]
  const camping = Object.values(game.camps).some(({ pals }) => pals.includes(pal.id))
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
              <button className="ph-btn" disabled={camping} title={t(camping ? 'atCamp' : pal.kept ? 'tipToBox' : 'tipToCollection')} onClick={() => engine.collect(pal.id, !pal.kept)}>{t(pal.kept ? 'toBox' : 'toCollection')}</button>
              <button className="ph-btn" disabled={teamLocked || full || camping} title={t(camping ? 'atCamp' : teamLocked ? 'teamAtChest' : full ? 'teamFull' : 'toTeam')} onClick={() => engine.recruit(pal.id)}>{t('toTeam')}</button>
            </span>
          )}
      </section>
      <div className="ph-tabs ph-shop-tabs">
        {Object.keys(TABS).filter((id) => id !== 'palVariants' || looksOf(pal.species).length > 0).map((id) => <button key={id} className="ph-btn" title={t(`tip_${id}`)} aria-pressed={id === tab} onClick={() => setTab(id)}>{t(id)}</button>)}
      </div>
      <Content pal={pal} sheet={sheet} game={game} engine={engine} onZoom={onZoom} />
    </>
  )
}

import { memo, useMemo, useState } from 'react'
import { AUTOMATIONS, POTION_AT, POTION_IDS, RESTOCK_MAX } from './engine'
import { KEEP_RULES, QUALITY_STEPS, RARITY_STEPS, TALENT_KEYS, activeRules, keepsPal } from './keepRules'
import { QUALITIES } from './marketRules'
import { decimal } from './numbers'
import { HUNT_CHECK, RETURN_SECONDS } from './huntRules'
import { VIP_AUTOMATIONS } from './orbRules'
import { SPHERE_NAMES, palName, useIdleText } from './strings'
import Icon from './Icon'
import PotionIcon from './PotionIcon'
import SphereIcon from './SphereIcon'

const STEP = 5 // quanto o − e o + mudam
const TALENT_STEP = 5
const GROUPS = { autoHunt: ['auto', 'restock', 'autoPotion', 'restockPotion', 'autoTravel', 'autoReturn'], autoPals: ['autoKeep', 'autoSell'] }

// Número com − e +. O que está sendo digitado só vale quando é aceito pelo jogo.
function Amount({ label, value, max, onSet }) {
  const [draft, setDraft] = useState(null)
  const set = (n) => onSet(Math.min(max, Math.max(1, n)))
  return (
    <div className="ph-amount" role="group" aria-label={label}>
      <span>{label}</span>
      <button className="ph-btn" title={`−${STEP}`} disabled={value <= 1} onClick={() => set(value - STEP)}>−</button>
      <input
        type="number"
        min="1"
        max={max}
        value={draft ?? value}
        aria-label={label}
        onChange={(e) => { setDraft(e.target.value); onSet(Number(e.target.value)) }}
        onBlur={() => setDraft(null)}
      />
      <button className="ph-btn" title={`+${STEP}`} disabled={value >= max} onClick={() => set(value + STEP)}>+</button>
    </div>
  )
}

function PotionSetup({ engine, game }) {
  const { t } = useIdleText()
  return (
    <>
      <div className="ph-potions" role="group" aria-label={t('whichPotion')}>
        {POTION_IDS.map((id) => {
          const active = id === game.potion
          const owned = game.potions[id] ?? 0
          return (
            <button key={id} aria-pressed={active} title={`${t(active ? 'inUse' : 'use')}: ${t(`potion_${id}`)} (${owned})`} onClick={() => engine.setAutoPotion({ potion: id })}>
              <PotionIcon id={id} small /><strong>{owned}</strong>
            </button>
          )
        })}
      </div>
      <label className="ph-slider" title={t('potionAtHint')}>
        <span>{t('potionAt')} <strong>{game.potionAt}%</strong></span>
        <input
          type="range"
          {...POTION_AT}
          value={game.potionAt}
          style={{ '--fill': `${((game.potionAt - POTION_AT.min) / (POTION_AT.max - POTION_AT.min)) * 100}%` }}
          onChange={(e) => engine.setAutoPotion({ at: Number(e.target.value) })}
        />
      </label>
    </>
  )
}

function Switch({ on, name, disabled, onClick }) {
  const { t } = useIdleText()
  return <button className="ph-switch" role="switch" aria-checked={on} aria-label={name} disabled={disabled} title={disabled ? t('vipOnly') : `${t(on ? 'turnOff' : 'turnOn')}: ${name}`} onClick={onClick}><i />{t(on ? 'on' : 'off')}</button>
}

// O texto de uma regra ligada, para o resumo.
function ruleText(id, keep, t) {
  if (id === 'rarity') return `${t('keep_rarity')} ${keep.minRarity}+`
  if (id === 'quality') return `${t('keep_quality')} ${t(`quality_${QUALITIES[keep.minQuality].id}`)}${keep.minQuality < QUALITIES.length - 1 ? '+' : ''}`
  if (id === 'talents') return TALENT_KEYS.filter((key) => keep[key] > 0).map((key) => `${t(`talent_${key}`)} ${keep[key]}+`).join(` ${t('and')} `)
  return t(`keep_${id}`)
}

// As regras da Auto Coleção. Nada vale até salvar. memo: o jogo redesenha 20 vezes por segundo.
const KeepRules = memo(function KeepRules({ engine, saved, box, on }) {
  const { t, num } = useIdleText()
  const [keep, setKeep] = useState(saved)
  const changed = Object.keys(keep).some((key) => keep[key] !== saved[key])
  const set = (part) => setKeep({ ...keep, ...part })
  const waiting = useMemo(() => box.filter((pal) => !pal.kept && keepsPal(pal, saved)).length, [box, saved])
  const rules = activeRules(keep)

  const steps = (id, field, list, name) => (
    <div className="ph-steps" role="group" aria-label={t(`keep_${id}`)}>
      {list.map((value) => <button key={value} className="ph-btn" aria-pressed={keep[field] === value} title={`${t(`keep_${id}`)}: ${name(value)}`} onClick={() => set({ [field]: value, [id]: 1 })}>{name(value)}</button>)}
    </div>
  )
  const setups = {
    rarity: () => steps('rarity', 'minRarity', RARITY_STEPS, (n) => `${n}+`),
    quality: () => steps('quality', 'minQuality', QUALITY_STEPS, (n) => `${t(`quality_${QUALITIES[n].id}`)}${n < QUALITIES.length - 1 ? '+' : ''}`),
    talents: () => (
      <div className="ph-keep-talents">
        {TALENT_KEYS.map((key) => (
          <label key={key} className="ph-slider" title={`${t('keepSlide')}: ${t(`talent_${key}`)}`}>
            <span>{t(`talent_${key}`)} <strong>{keep[key] > 0 ? `${keep[key]}+` : '-'}</strong></span>
            <input type="range" min="0" max="100" step={TALENT_STEP} value={keep[key]} style={{ '--fill': `${keep[key]}%` }} onChange={(e) => set({ [key]: Number(e.target.value), talents: 1 })} />
          </label>
        ))}
      </div>
    ),
  }

  return (
    <>
      {KEEP_RULES.map((id) => (
        <div key={id} className="ph-card ph-keep" data-on={keep[id] === 1 || undefined}>
          <Switch on={keep[id] === 1} name={t(`keep_${id}`)} onClick={() => set({ [id]: 1 - keep[id] })} />
          <strong>{t(`keep_${id}`)}</strong>
          <div>{setups[id]?.()}<small>{t(`keep_${id}Text`)}</small></div>
        </div>
      ))}
      <p className="ph-card ph-keep-sum">{rules.length === 0 ? t('keepNothing') : <>{t('keepGoes')}: {rules.map((id, n) => <span key={id}>{n > 0 && ` ${t('or')} `}<b>{ruleText(id, keep, t)}</b></span>)}</>}</p>
      <div className="ph-auto-foot">
        {changed ? <span role="status">{t('keepUnsaved')}</span> : waiting > 0 ? (
          <><span>{t(waiting === 1 ? 'keepWaitingOne' : 'keepWaiting').replace('{n}', num(waiting))}</span><button className="ph-btn" title={t('tipKeepNow')} onClick={engine.keepMatching}>{t('keepNow')}</button></>
        ) : <span>{t(on ? 'keepNext' : 'keepOff')}</span>}
        <button className="ph-btn" title={t('tipKeepCancel')} disabled={!changed} onClick={() => setKeep(saved)}>{t('cancel')}</button>
        <button className="ph-btn ph-keep-save" title={t('tipKeepSave')} disabled={!changed} onClick={() => engine.setKeep(keep)}>{t('save')}</button>
      </div>
    </>
  )
})

function SellSetup({ game, onOpen }) {
  const { t, num } = useIdleText()
  return (
    <>
      <ul className="ph-auto-facts">
        {[['chest', 'sellFactAll'], ['book', 'sellFactKeep'], ['shield', 'sellFactNever'], ['bag', 'sellFactBox']].map(([icon, key]) => <li key={key} className="ph-card"><Icon name={icon} size={24} /><span>{t(key)}</span></li>)}
      </ul>
      {!game.autoKeep && <p className="ph-card ph-auto-warn" role="note">{t('sellNoKeep')}</p>}
      <p className="ph-card">{t('sellSoFar')}: <b>{num(game.sold.n)}</b> · <span className="ph-price"><Icon name="coin" size={16} />{num(game.sold.coins)}</span></p>
      <div className="ph-auto-foot"><button className="ph-btn" title={t('tipKeepRules')} onClick={() => onOpen('autoKeep')}>{t('keepRules')}</button></div>
    </>
  )
}

const SHOWN = 3
// As melhores áreas abertas para o Pal em campo, e a de agora se não estiver entre elas.
function TravelSetup({ engine, game }) {
  const { t, num } = useIdleText()
  const ranked = engine.rankHunts()
  const list = ranked.filter(({ id }, n) => n < SHOWN || id === game.hunt)
  const rate = (n, digits) => decimal(n, t('locale'), digits)
  return (
    <>
      <h3 className="ph-group">{t('bestForPal')} {palName(game.team.find((pal) => pal.id === game.active))}</h3>
      <ol className="ph-travel">
        {list.map(({ id, kills, xp, safe }) => (
          <li key={id} className="ph-card" data-on={id === game.hunt || undefined}>
            <strong>{ranked.findIndex((one) => one.id === id) + 1}. {t(id)}{id === game.hunt && <small>{t('youAreHere')}</small>}</strong>
            <span>{t('xpRate')} <b>{xp < 10 ? rate(xp, 1) : num(Math.round(xp))}</b></span>
            <span>{t('killRate')} <b>{rate(kills, 2)}</b></span>
            {!safe && <em title={t('areaDangerHint')}>{t('dangerous')}</em>}
          </li>
        ))}
      </ol>
      <ul className="ph-auto-facts">
        {[['map', 'travelFactOpen'], ['cross', 'travelFactSafe'], ['swords', 'travelFactWhen'], ['home', 'travelFactManual']].map(([icon, key]) => <li key={key} className="ph-card"><Icon name={icon} size={24} /><span>{t(key).replace('{n}', HUNT_CHECK)}</span></li>)}
      </ul>
    </>
  )
}

function ReturnSetup() {
  const { t } = useIdleText()
  return (
    <ul className="ph-auto-facts">
      {[['cross', 'returnFactHeal'], ['map', 'returnFactWhere'], ['home', 'returnFactStay']].map(([icon, key]) => <li key={key} className="ph-card"><Icon name={icon} size={24} /><span>{t(key).replace('{n}', RETURN_SECONDS)}</span></li>)}
    </ul>
  )
}

const ICONS = {
  auto: (game, size) => <SphereIcon id={game.sphere} size={size} />,
  restock: (_game, size) => <Icon name="shop" size={size} />,
  autoPotion: (_game, size) => <Icon name="cross" size={size} />,
  restockPotion: (game) => <PotionIcon id={game.potion} small />,
  autoTravel: (_game, size) => <Icon name="map" size={size} />,
  autoReturn: (_game, size) => <Icon name="home" size={size} />,
  autoKeep: (_game, size) => <Icon name="chest" size={size} />,
  autoSell: (_game, size) => <Icon name="coin" size={size} />,
}

// Uma automação nova é uma chave em AUTOMATIONS (e em VIP_AUTOMATIONS, se for do VIP), um lugar em GROUPS, um ícone e os textos dela.
export default function Automations({ engine, game, onWindow }) {
  const { t, num } = useIdleText()
  const [chosen, choose] = useState(AUTOMATIONS[0])
  // O estado de cada uma, com o que ela está fazendo.
  const doing = {
    auto: () => `${SPHERE_NAMES[game.sphere]}: ${num(game.spheres[game.sphere] ?? 0)}`,
    restock: () => `+${game.restockAmount}`,
    autoPotion: () => t('autoAt').replace('{n}', game.potionAt),
    restockPotion: () => `+${game.potionAmount}`,
    autoTravel: () => t(game.hunt),
    autoReturn: () => t(game.autoTravel ? 'returnBest' : 'returnSame'),
    autoKeep: () => `${activeRules(game.keep).length} ${t(activeRules(game.keep).length === 1 ? 'ruleOne' : 'ruleMany')}`,
    autoSell: () => `${num(game.sold.n)} ${t('soldPals')}`,
  }
  const needsVip = (key) => VIP_AUTOMATIONS.includes(key) && game.vipLeft === 0
  const state = (key) => needsVip(key) ? t('vipOnly') : (game[key] ? `${t('turnedOn')}: ${doing[key]()}` : t('turnedOff'))
  const setups = {
    restock: () => <div className="ph-card"><Amount label={t('restockAmount')} value={game.restockAmount} max={RESTOCK_MAX} onSet={engine.setRestockAmount} /></div>,
    autoPotion: () => <div className="ph-card"><PotionSetup engine={engine} game={game} /></div>,
    restockPotion: () => <div className="ph-card"><Amount label={t('restockAmount')} value={game.potionAmount} max={RESTOCK_MAX} onSet={engine.setPotionAmount} /></div>,
    autoTravel: () => <TravelSetup engine={engine} game={game} />,
    autoReturn: () => <ReturnSetup />,
    autoKeep: () => <KeepRules engine={engine} saved={game.keep} box={game.box} on={game.autoKeep} />,
    autoSell: () => <SellSetup game={game} onOpen={choose} />,
  }
  return (
    <div className="ph-settings ph-automations">
      <nav aria-label={t('automations')}>
        {Object.entries(GROUPS).map(([group, keys]) => (
          <div key={group}>
            <h3 className="ph-group">{t(group)}</h3>
            {keys.map((key) => (
              <button key={key} className="ph-btn" aria-pressed={key === chosen} data-on={game[key] || undefined} title={`${t(key)}: ${t(`${key}Hint`)}`} onClick={() => choose(key)}>
                <span className="ph-auto-icon">{ICONS[key](game, 24)}</span><span>{t(key)}<small>{state(key)}</small></span><i aria-hidden="true" />
              </button>
            ))}
          </div>
        ))}
      </nav>
      <section aria-label={t(chosen)}>
        <header className="ph-card ph-auto-head">
          <span className="ph-auto-icon">{ICONS[chosen](game, 36)}</span>
          <div><strong>{t(chosen)}</strong><p>{t(`${chosen}Hint`)}</p><small data-on={game[chosen] || undefined}>{state(chosen)}</small></div>
          <Switch on={game[chosen]} name={t(chosen)} disabled={needsVip(chosen)} onClick={() => engine.toggle(chosen)} />
        </header>
        {needsVip(chosen) && (
          <div className="ph-card ph-auto-warn ph-auto-vip" role="note">
            <p>{t('vipOnlyText')}</p>
            <button className="ph-btn" title={t('tipOrb_vip')} onClick={() => onWindow('orbShop')}><Icon name="orb" size={18} /> {t('seeVip')}</button>
          </div>
        )}
        {setups[chosen]?.()}
      </section>
    </div>
  )
}

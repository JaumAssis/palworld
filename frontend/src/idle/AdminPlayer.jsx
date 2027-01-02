import { useState } from 'react'
import { LEVEL_MAX, SPECIES, SPECIES_IDS } from './balance'
import { BOOST_EFFECTS, POTION_COSTS, SPHERE_IDS } from './engine'
import { EGG_KEYS } from './eggRules'
import { eggName } from './gearText'
import { useAdminText } from './adminText'
import AdminPalMaker from './AdminPalMaker'
import { TitleTag } from './AdminTitles'
import { giftText } from './giftText'
import { SKIN_IDS } from './skins'
import { skinName } from './skinText'
import { PAL_NAMES, SPHERE_NAMES, useIdleText } from './strings'

const KINDS = ['coins', 'doge', 'orb', 'token', 'sphere', 'potion', 'boost', 'egg', 'skin', 'pal']
const MAX = { coins: 1e9, doge: 1e9, orb: 1e6, token: 999, sphere: 1e4, potion: 1e4, boost: 600, egg: 100, skin: 1, pal: LEVEL_MAX } // iguais aos de backend/idle/admin.js
const ITEMS_MAX = 10
const BY_NAME = [...SPECIES_IDS].sort((a, b) => PAL_NAMES[a].localeCompare(PAL_NAMES[b]))

function Ban({ player, busy, onAct }) {
  const { t, date } = useAdminText()
  const [reason, setReason] = useState('')
  if (player.ban) {
    return (
      <section className="pa-box">
        <h3>{t('bannedState')}</h3>
        <p>{t('bannedSince')} {date(player.ban.at)}{player.ban.reason && `: ${player.ban.reason}`}</p>
        <button className="pi-btn" title={t('tipUnban')} disabled={busy} onClick={() => onAct('unban', {})}>{t('unban')}</button>
      </section>
    )
  }
  return (
    <form className="pa-box" onSubmit={(e) => { e.preventDefault(); onAct('ban', { reason }) }}>
      <h3>{t('ban')}</h3>
      <p>{t('banNote')}</p>
      <label>{t('reason')}<input value={reason} maxLength={200} onChange={(e) => setReason(e.target.value)} /></label>
      <button className="pi-btn pa-danger" title={t('tipBan')} disabled={busy}>{t('ban')}</button>
    </form>
  )
}

// Um nível para escrever e o botão que o muda. name: de quem é.
function LevelRow({ name, level, busy, onSet }) {
  const { t } = useAdminText()
  const [value, setValue] = useState(String(level))
  const number = Number(value)
  const valid = Number.isInteger(number) && number >= 1 && number <= LEVEL_MAX && number !== level
  return (
    <form className="pa-row" onSubmit={(e) => { e.preventDefault(); if (valid) onSet(number) }}>
      <label>{name}<input type="number" min="1" max={LEVEL_MAX} value={value} onChange={(e) => setValue(e.target.value)} /></label>
      <button className="pi-btn" title={`${t('tipSetLevel')}: ${name}`} disabled={busy || !valid}>{t('setLevel')}</button>
    </form>
  )
}

function Levels({ player, busy, onAct }) {
  const { t } = useAdminText()
  return (
    <section className="pa-box">
      <h3>{t('levels')}</h3>
      <p>{t('levelsNote')}</p>
      <LevelRow key={player.level} name={t('playerLevel')} level={player.level} busy={busy} onSet={(level) => onAct('level', { level })} />
      {player.squad.map(({ id, species, level, lucky }) => (
        <LevelRow key={`${id} ${level}`} name={`${PAL_NAMES[species] ?? species}${lucky ? ' Lucky' : ''}`} level={level} busy={busy} onSet={(next) => onAct('pal', { pal: id, species, level: next })} />
      ))}
    </section>
  )
}

// Dar e tirar títulos especiais e ícones. titles são todos os que existem; held, os da pessoa, com id "s" e o número.
function Titles({ held, titles, busy, onAct }) {
  const { t } = useAdminText()
  const free = titles.filter(({ id }) => !held.some((one) => one.id === `s${id}`))
  const [picked, setPicked] = useState('')
  const chosen = free.find(({ id }) => String(id) === picked) ?? free[0]
  return (
    <form className="pa-box" onSubmit={(e) => { e.preventDefault(); onAct('title', { title: chosen.id }) }}>
      <h3>{t('playerTitles')}</h3>
      {held.length === 0 && <p>{t('noneHeld')}</p>}
      <ul className="pa-items">
        {held.map((title) => <li key={title.id}><TitleTag title={title} /> <button type="button" className="pi-btn pi-btn-small" title={`${t('takeTitle')}: ${title.pt}`} disabled={busy} onClick={() => onAct('untitle', { title: Number(title.id.slice(1)) })}>{t('takeTitle')}</button></li>)}
      </ul>
      {chosen ? (
        <div className="pa-row">
          <label>{t('which')}<select value={String(chosen.id)} onChange={(e) => setPicked(e.target.value)}>{free.map(({ id, pt, icon }) => <option key={id} value={id}>{icon ? `${t('kindIcon')}: ${pt}` : pt}</option>)}</select></label>
          <button className="pi-btn" title={t('tipGiveTitle')} disabled={busy}>{t('giveTitle')}</button>
        </div>
      ) : <p>{t('noneToGive')}</p>}
    </form>
  )
}

function Reset({ player, busy, onAct }) {
  const { t } = useAdminText()
  const [confirm, setConfirm] = useState('')
  return (
    <form className="pa-box" onSubmit={(e) => { e.preventDefault(); onAct('reset', { confirm }) }}>
      <h3>{t('reset')}</h3>
      <p>{t('resetNote')}</p>
      <label><span>{t('typeName')} <strong>{player.username}</strong></span><input value={confirm} maxLength={24} autoComplete="off" onChange={(e) => setConfirm(e.target.value)} /></label>
      <button className="pi-btn pa-danger" title={t('tipReset')} disabled={busy || confirm !== player.username}>{t('reset')}</button>
    </form>
  )
}

// Acabar com uma guilda de nome ou texto ofensivo.
function Guild({ guild, busy, onAct }) {
  const { t } = useAdminText()
  const [confirm, setConfirm] = useState('')
  return (
    <form className="pa-box" onSubmit={(e) => { e.preventDefault(); onAct('guild', { confirm }) }}>
      <h3>{t('guild')}: {guild.name} [{guild.tag}]</h3>
      {guild.about && <p>{guild.about}</p>}
      <p>{t('guildNote')}</p>
      <label><span>{t('typeTag')} <strong>{guild.tag}</strong></span><input value={confirm} maxLength={4} autoComplete="off" onChange={(e) => setConfirm(e.target.value)} /></label>
      <button className="pi-btn pa-danger" title={t('tipGuild')} disabled={busy || confirm !== guild.tag}>{t('endGuild')}</button>
    </form>
  )
}

function Gift({ busy, onAct }) {
  const { t } = useAdminText()
  const { t: game } = useIdleText()
  const [kind, setKind] = useState('coins')
  const [id, setId] = useState('')
  const [amount, setAmount] = useState('100')
  const [lucky, setLucky] = useState(false)
  const [items, setItems] = useState([])
  const [note, setNote] = useState('')
  const options = {
    sphere: SPHERE_IDS.map((one) => [one, SPHERE_NAMES[one]]),
    potion: Object.keys(POTION_COSTS).map((one) => [one, game(`potion_${one}`)]),
    boost: BOOST_EFFECTS.map((one) => [one, game(`boost_${one}`)]),
    egg: EGG_KEYS.map((one) => [one, eggName(one, game)]),
    skin: SKIN_IDS.map((one) => [one, skinName(one, game)]),
    pal: BY_NAME.map((one) => [one, PAL_NAMES[one]]),
  }[kind]
  const number = Number(amount)
  const valid = Number.isInteger(number) && number >= 1 && number <= MAX[kind]
  const canAdd = valid && items.length < ITEMS_MAX
  const canLucky = kind === 'pal' && SPECIES[id]?.floor[2] > 0

  function pickKind(next) {
    setKind(next)
    setId({ sphere: SPHERE_IDS[0], potion: Object.keys(POTION_COSTS)[0], boost: BOOST_EFFECTS[0], egg: EGG_KEYS[0], skin: SKIN_IDS[0], pal: BY_NAME[0] }[next] ?? '')
    setAmount({ boost: '30', pal: '1', coins: '100', doge: '1', orb: '1', token: '1', egg: '1', skin: '1' }[next] ?? '10')
  }

  function add() {
    const item = kind === 'pal' ? { kind, species: id, level: number, lucky: canLucky && lucky } : kind === 'skin' ? { kind, id } : { kind, ...(options && { id }), amount: number }
    setItems([...items, item])
  }

  // Enter na quantidade adiciona o item, em vez de mandar o presente pela metade.
  function addOnEnter(e) {
    if (e.key !== 'Enter') return
    e.preventDefault()
    if (canAdd) add()
  }

  async function submit(e) {
    e.preventDefault()
    if (await onAct('gifts', { items, note })) {
      setItems([])
      setNote('')
    }
  }

  return (
    <form className="pa-box" onSubmit={submit}>
      <h3>{t('give')}</h3>
      <p>{t('giveNote')}</p>
      <div className="pa-row">
        <label>{t('what')}<select value={kind} onChange={(e) => pickKind(e.target.value)}>{KINDS.map((one) => <option key={one} value={one}>{t(`kind_${one}`)}</option>)}</select></label>
        {options && <label>{t('which')}<select value={id} onChange={(e) => setId(e.target.value)}>{options.map(([value, name]) => <option key={value} value={value}>{name}</option>)}</select></label>}
        {kind !== 'skin' && <label>{t(kind === 'pal' ? 'level' : kind === 'boost' ? 'minutes' : 'amount')}<input type="number" min="1" max={MAX[kind]} value={amount} onChange={(e) => setAmount(e.target.value)} onKeyDown={addOnEnter} /></label>}
        {canLucky && <label className="pa-check"><input type="checkbox" checked={lucky} onChange={(e) => setLucky(e.target.checked)} />{t('lucky')}</label>}
        <button type="button" className="pi-btn" title={t('tipAdd')} disabled={!canAdd} onClick={add}>{t('add')}</button>
      </div>
      {items.length > 0 && (
        <ul className="pa-items">
          {items.map((item, n) => <li key={n}>{giftText(item, game)} <button type="button" className="pi-btn pi-btn-small" title={`${t('tipRemove')}: ${giftText(item, game)}`} onClick={() => setItems(items.filter((_, i) => i !== n))}>{t('remove')}</button></li>)}
        </ul>
      )}
      <label>{t('note')}<input value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} /></label>
      <button className="pi-btn pi-btn-main" title={t('tipSend')} disabled={busy || items.length === 0}>{t('send')}</button>
    </form>
  )
}

// As compras de Orbes. Devolver pede um segundo clique.
function Orders({ orders, busy, onAct }) {
  const { t, date } = useAdminText()
  const { num } = useIdleText()
  const [sure, setSure] = useState(null)
  const refund = (id) => {
    if (sure === id) onAct('refund', { order: id })
    setSure(sure === id ? null : id)
  }
  return (
    <section className="pa-box">
      <h3>{t('ptab_orders')}</h3>
      <p>{t('ordersNote')}</p>
      {orders.length === 0 && <p>{t('noOrders')}</p>}
      <ul className="pa-items">
        {orders.map(({ id, orbs, cents, status, at }) => (
          <li key={id}>
            <small>{date(at)} · {t(`order_${status}`)}</small> {num(orbs)} {t('orbs')}, R$ {(cents / 100).toFixed(2)}{' '}
            {status !== 'refunded' && <button type="button" className="pi-btn pi-btn-small pa-danger" title={`${t('tipRefund')}: ${num(orbs)} ${t('orbs')}`} disabled={busy} onClick={() => refund(id)}>{t(sure === id ? 'refundSure' : 'refund')}</button>}
          </li>
        ))}
      </ul>
    </section>
  )
}

const TABS = ['summary', 'gift', 'make', 'levels', 'titles', 'orders', 'account', 'log']

// Ficha de um jogador, em abas. tab fica em Admin.jsx, para abrir o próximo jogador na mesma. Todas ficam montadas: trocar de aba não perde o
// que estava escrito. onAct(ação, dados) devolve true quando dá certo.
export default function AdminPlayer({ player, titles = [], tab, onTab, busy, onAct }) {
  const { t, date } = useAdminText()
  const { t: game } = useIdleText()
  const facts = [
    ['since', date(player.since)], ['lastSaved', date(player.lastSaved)],
    ['coins', player.coins ?? 0], ['doge', player.doge ?? 0], ['orbs', player.orbs ?? 0], ['defeated', player.defeated ?? 0], ['tower', player.tower ?? 0], ['pals', `${player.team ?? 0} + ${player.box ?? 0}`],
  ]
  return (
    <>
      <h2>{player.username} {player.banned === 1 && <em className="pa-tag">{t('bannedState')}</em>}</h2>
      <p>{t('nick')}: <strong>{player.nick || '-'}</strong> · {t('level')} <strong>{player.level ?? '-'}</strong></p>
      <nav className="pa-tabs pa-subtabs" aria-label={t('playerTabs')}>
        {TABS.map((id) => <button key={id} className="pi-btn pi-btn-small" aria-pressed={id === tab} title={t(`ptip_${id}`)} onClick={() => onTab(id)}>{t(`ptab_${id}`)}</button>)}
      </nav>
      <div className="pa-tab" hidden={tab !== 'summary'}>
        <dl className="pa-facts">{facts.map(([key, value]) => <div key={key}><dt>{t(key)}</dt><dd>{value}</dd></div>)}</dl>
        {player.refused && (
          <section className="pa-box">
            <h3>{t('refused')}: {player.refused.refused}</h3>
            <p>{t('refusedNote')}</p>
            <p>{t('refusedLast')}: {t(`why_${player.refused.reason}`)} · {date(player.refused.at)}</p>
          </section>
        )}
      </div>
      <div className="pa-tab" hidden={tab !== 'gift'}>
        <Gift busy={busy} onAct={onAct} />
        <section className="pa-box">
          <h3>{t('gifts')}</h3>
          {player.gifts.length === 0 && <p>{t('empty')}</p>}
          <ul>{player.gifts.map((gift) => <li key={gift.id}><small>{date(gift.at)} · {t(gift.deliveredAt ? 'delivered' : 'waiting')}</small> {gift.items.map((item) => giftText(item, game)).join(', ')}{gift.note && ` ("${gift.note}")`}</li>)}</ul>
        </section>
      </div>
      <div className="pa-tab" hidden={tab !== 'make'}><AdminPalMaker busy={busy} onAct={onAct} /></div>
      <div className="pa-tab" hidden={tab !== 'levels'}>{player.squad.length > 0 ? <Levels player={player} busy={busy} onAct={onAct} /> : <p>{t('noSquad')}</p>}</div>
      <div className="pa-tab" hidden={tab !== 'titles'}><Titles held={player.titles ?? []} titles={titles} busy={busy} onAct={onAct} /></div>
      <div className="pa-tab" hidden={tab !== 'orders'}><Orders orders={player.orders ?? []} busy={busy} onAct={onAct} /></div>
      <div className="pa-tab" hidden={tab !== 'account'}>
        <Ban player={player} busy={busy} onAct={onAct} />
        {player.guild && <Guild guild={player.guild} busy={busy} onAct={onAct} />}
        <Reset player={player} busy={busy} onAct={onAct} />
      </div>
      <div className="pa-tab" hidden={tab !== 'log'}>
        <section className="pa-box">
          <h3>{t('log')}</h3>
          {player.log.length === 0 && <p>{t('empty')}</p>}
          <ul>{player.log.map((entry) => <li key={entry.id}><small>{date(entry.at)}</small> {entry.admin} {t(`act_${entry.action}`)}</li>)}</ul>
        </section>
      </div>
    </>
  )
}

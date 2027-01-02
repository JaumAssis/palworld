import { memo, useEffect, useState } from 'react'
import { CHEST_KILLS, DEPTH, GOALS, TITLES, bossesOn, chestOf, costOf, dungeonOn, levelAt, titlesOf } from './dungeonRules'
import { coinsOf } from './balance'
import { giftText } from './giftText'
import { mapImage } from './maps'
import { errorText, loadRanking } from './social'
import { PAL_NAMES, useIdleText } from './strings'
import { span, stopwatch } from './clock'
import GiftArt from './GiftArt'
import Icon from './Icon'
import PalSprite from './PalSprite'

// Os chefes do dia e o baú de cada um.
const Bosses = memo(function Bosses({ day, record }) {
  const { t, num } = useIdleText()
  return (
    <div className="ph-lairs">
      {Object.entries(bossesOn(day)).map(([key, species]) => {
        const floor = Number(key)
        const level = levelAt(floor)
        const title = TITLES.find(({ at }) => at === floor)
        const chest = [{ kind: 'coins', amount: num(Math.round(coinsOf(level) * CHEST_KILLS)) }, ...chestOf(floor)]
        const prize = chest.map((item) => giftText(item, t)).join(' + ')
        return (
          <article key={key} className={`ph-card ph-lair${floor <= record ? ' ph-lair-done' : ''}`}>
            <h4>{t('floor')} {floor}<small>{t('level')} {level.toLocaleString(t('locale'))}</small></h4>
            <div>{species.map((id) => <PalSprite key={id} id={id} size={64} />)}</div>
            <strong>{species.map((id) => PAL_NAMES[id]).join(` ${t('and')} `)}</strong>
            <span className="ph-prize" role="img" title={prize} aria-label={`${t('prizes')}: ${prize}`}>{chest.map((item, n) => <GiftArt key={n} item={item} />)}</span>
            {title && <em>{t('title')}: {t(`title_${title.id}`)}</em>}
          </article>
        )
      })}
    </div>
  )
})

function Ranking() {
  const { t } = useIdleText()
  const [ranking, setRanking] = useState(null)
  const [error, setError] = useState(null)
  useEffect(() => {
    let gone = false
    loadRanking().then(
      (next) => { if (!gone) setRanking(next) },
      (err) => { if (!gone) setError(errorText(err)) },
    )
    return () => { gone = true }
  }, [])
  if (error) return <p className="ph-chat-error" role="alert">{t(error)}</p>
  if (!ranking) return <p>{t('loading')}</p>
  const { list, mine } = ranking
  if (list.length === 0) return <p>{t('rankingEmpty')}</p>
  return (
    <>
      <ol className="ph-ranking">
        {list.map(({ nick, floor, time }, n) => (
          <li key={nick} aria-current={mine?.place === n + 1 || undefined}><b>{n + 1}.</b><span>{nick}</span><small>{t('floor')} {floor} · {stopwatch(time)}</small></li>
        ))}
      </ol>
      {mine?.place > list.length && <p>{t('yourPlace')}: <strong>{mine.place}</strong></p>}
      <p className="ph-note">{t('rankingNote')}</p>
    </>
  )
}

// Janela das Masmorras: o cenário e os chefes de hoje, e a escolha de até onde descer.
export default function Dungeon({ engine, game, onRoom }) {
  const { t } = useIdleText()
  const [goal, setGoal] = useState(GOALS[0])
  const [ranked, setRanked] = useState(false)
  const { today, left, again, run, best, time, record } = game.dungeon
  const id = run ? run.id : dungeonOn(today)
  const cost = costOf(goal)
  const why = run ? 'inDungeon' : game.doge < again ? 'dungeonDoge' : game.tokens < cost ? 'dungeonTokens' : game.hp <= 0 ? 'swapFainted' : !game.base ? 'dungeonFromBase' : null
  const titles = titlesOf(record)
  return (
    <div className="ph-dungeon">
      <div className="ph-cave" style={{ backgroundImage: `linear-gradient(90deg, rgba(10, 16, 36, 0.88), rgba(10, 16, 36, 0.35)), url(${mapImage(id)})` }}>
        <small>{t(run ? 'dungeonNow' : 'dungeonToday')}</small>
        <strong>{t(`dungeon_${id}`)}</strong>
        <span>{t(`dungeon_${id}Text`)}</span>
        <small>{t('changesIn')} {span(left)} · {t('dungeonNext')}: {t(`dungeon_${dungeonOn(today + 1)}`)}</small>
      </div>
      <section>
        <h3 className="ph-group">{t('dungeonBosses')}</h3>
        <Bosses day={run ? run.day : today} record={record} />
      </section>
      <section>
        <p className="ph-card">{t('dungeonRules')}</p>
        <h3 className="ph-group">{t('howDeep')}</h3>
        <div className="ph-goals" role="group" aria-label={t('howDeep')}>
          {GOALS.map((floor) => (
            <button key={floor} className="ph-btn" aria-pressed={floor === goal} title={`${t('goDownTo')} ${floor}: ${costOf(floor)}× ${t('token')}`} onClick={() => setGoal(floor)}>
              {floor === DEPTH ? t('wholeDungeon') : `${t('floor')} ${floor}`}<span><Icon name="token" size={16} />{costOf(floor)}</span>
            </button>
          ))}
        </div>
        <p className="ph-tokens"><Icon name="token" size={24} /> {t('youHave')} <strong>{game.tokens}</strong></p>
        {!run && !game.base && <button className="ph-btn" title={t('tip_base')} onClick={() => engine.goBase()}><Icon name="base" size={24} />{t('goToBase')}</button>}
        <button className="ph-btn ph-descend" disabled={Boolean(why)} title={why ? t(why) : `${t('goDownTo')} ${goal}`} onClick={() => onRoom({ which: 'dungeon', n: goal })}>
          <Icon name="cave" size={27} />{t('enterDungeon')}
        </button>
        {!run && again > 0 && <p className="ph-tokens"><Icon name="doge" size={24} /> {t('dungeonAgain').replace('{n}', again.toLocaleString(t('locale')))} {t('youHave')} <strong>{game.doge.toLocaleString(t('locale'))}</strong></p>}
        <p className="ph-note" role="status">{t(why ?? (again > 0 ? 'dungeonPay' : 'dungeonReady'))}</p>
        <div className="ph-card">
          <strong>{t('yourWeek')}</strong>
          <p>{best > 0 ? `${t('floor')} ${best} · ${stopwatch(time)}` : t('noFloorYet')}</p>
        </div>
        <div className="ph-card">
          <strong>{t('yourTitles')}</strong>
          <p>{titles.length > 0 ? titles.map((title) => t(`title_${title.id}`)).join(', ') : t('noTitles')}</p>
        </div>
        <button className="ph-btn" aria-expanded={ranked} title={t('tipRanking')} onClick={() => setRanked(!ranked)}>{t(ranked ? 'hideRanking' : 'showRanking')}</button>
        {ranked && <Ranking />}
      </section>
    </div>
  )
}

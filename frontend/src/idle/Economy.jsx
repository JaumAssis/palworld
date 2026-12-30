import { setSetting } from './preferences'
import { clock, stopwatch } from './clock'
import { palName, useIdleText } from './strings'

const CAUGHT = ['captured', 'stored', 'autoKept', 'luckySeen', 'bossWon', 'predatorWon']
const HISTORY = 8

function Numbers({ session, perHour }) {
  const { t, num } = useIdleText()
  const { seconds } = session
  const row = (id) => {
    const each = seconds >= 60 ? num(Math.round((session[id] / seconds) * 3600)) : '-'
    return <div key={id}><dt>{t(`session_${id}`)}</dt><dd>{num(session[id])}{perHour && <small>{each}/h</small>}</dd></div>
  }
  return (
    <dl className="ph-session">
      <div><dt>{t('session_seconds')}</dt><dd>{stopwatch(Math.floor(seconds))}</dd></div>
      {['xp', 'coins', 'defeated', 'captured', 'luckySeen', 'luckyCaught'].map(row)}
    </dl>
  )
}

function History({ log }) {
  const { t } = useIdleText()
  const list = log.filter((entry) => CAUGHT.includes(entry.key)).slice(-HISTORY).reverse()
  return (
    <>
      <h3 className="ph-group">{t('rareHistory')}</h3>
      {list.length === 0 && <p>{t('nothingYet')}</p>}
      <ul>{list.map((entry) => <li key={entry.id}>{clock(entry.at)} · {palName({ species: entry.species })} {t(`msg_${entry.key}`)} {entry.value}</li>)}</ul>
    </>
  )
}

// Modo Economia: no lugar do mapa, só os números da sessão. children são os botões da base.
export function Economy({ game, children }) {
  const { t } = useIdleText()
  return (
    <div className="ph-eco">
      <div className="ph-panel">
        <Numbers session={game.session} perHour />
        <History log={game.log} />
        {children && <div className="ph-choices ph-eco-base">{children}</div>}
        <button className="ph-btn" title={t('leaveEco')} onClick={() => setSetting('eco', false)}>{t('leaveEco')}</button>
      </div>
    </div>
  )
}

// Modo Ultra Economia: o jogo inteiro vira esta caixa de texto.
export function UltraEconomy({ game }) {
  const { t, num } = useIdleText()
  const fighter = game.team.find((pal) => pal.id === game.active)
  const place = game.dungeon.run ? `${t(`dungeon_${game.dungeon.run.id}`)}, ${t('floor')} ${game.dungeon.run.floor}` : t(game.base ? 'base' : game.hunt)
  return (
    <main className="ph-hud ph-ultra">
      <h1>{t('set_ultra')}</h1>
      <p>{place}. {t('level')} {game.level}. {palName(fighter)} {t('level')} {fighter.level}, {num(game.hp)}/{num(game.maxHp)} {t('hp')}</p>
      <Numbers session={game.session} />
      <History log={game.log} />
      <p className="ph-note">{t('ultraNote')}</p>
      <button className="ph-btn" title={t('backToGame')} onClick={() => setSetting('ultra', false)}>{t('backToGame')}</button>
    </main>
  )
}

import { Link } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'
import { offersOf } from './statueRules'
import { useLeave } from './session'
import { lookOf } from './palSkins'
import { palName, useIdleText } from './strings'
import anubisArt from './bag/anubis.png'
import blessArt from './bag/bless.png'
import Badge from './Badge'
import EventBanner from './EventBanner'
import Icon from './Icon'
import PalSprite from './PalSprite'
import VoteLink from './VoteLink'

// O jogo no navegador do celular (useMobile.js): uma barra fina no alto e, embaixo, o menu de toque. No meio, o mapa, uma folha ou uma janela.
export function MobileBar({ game, onTeam }) {
  const { t, num } = useIdleText()
  const pal = game.team.find(({ id }) => id === game.active)
  return (
    <>
      <header className="ph-mbar" data-tour="character">
        <button title={t('mobileTeamTip')} onClick={onTeam}>
          <PalSprite id={pal.species} kind={lookOf(pal)} size={40} walking={!game.fainted} />
          <span><strong>{palName(pal)} {t('level')} {pal.level}</strong><i className="ph-mini-hp"><b style={{ width: `${(game.hp / game.maxHp) * 100}%` }} /></i><small>{num(game.hp)}/{num(game.maxHp)}</small></span>
        </button>
        <p><span title={t('character')}><Icon name="person" size={18} /> {t('level')} <b>{game.level}</b></span><span title={t('coins')}><Icon name="coin" size={18} /> <b>{num(game.coins)}</b></span></p>
      </header>
      <EventBanner events={game.events} />
    </>
  )
}

// A folha "Mais": o que no computador fica no alto da tela e não cabe no menu.
export function MoreSheet({ game, answers, people, onOpen }) {
  const { t, num, toggleLang } = useIdleText()
  const { t: site } = useLanguage()
  const { leave, failed } = useLeave()
  const tiles = [
    ['missions', <Icon key="a" name="quests" size={36} />, game.quests.ready],
    ['dailyGift', <Icon key="a" name="gift" size={36} />, game.gift.ready ? 1 : 0],
    ['bless', <img key="a" src={blessArt} alt={t('art_bless')} width={50} height={36} />, game.bless.cost === 0 ? 1 : 0],
    ['statue', <img key="a" src={anubisArt} alt={t('art_statue')} width={50} height={36} />, offersOf(game)],
    ['paldeck', <Icon key="a" name="book" size={36} />, 0],
    ['help', <Icon key="a" name="help" size={36} />, 0],
    ['patch', <Icon key="a" name="news" size={36} />, 0],
    ['settings', <Icon key="a" name="gear" size={36} />, answers],
  ]
  return (
    <section className="ph-msheet" aria-label={t('more')}>
      <p className="ph-note">{num(people)} {t('online')}</p>
      <div className="ph-mtiles">
        {tiles.map(([id, art, count]) => <button key={id} className="ph-btn" title={t(id)} onClick={() => onOpen(id)}>{art}<span>{t(id)}</span><Badge count={count} /></button>)}
        <button className="ph-btn" title={t('tipDiscWindow')} onClick={() => onOpen('discord')}><Icon name="discord" size={36} /><span>{t('discord')}</span></button>
      </div>
      {game.voteWait !== null && game.nick && <VoteLink wait={game.voteWait} count={game.voteCount} onOpen={() => onOpen('vote')} />}
      <div className="ph-mlinks">
        <button className="ph-btn" title={t('switchLang')} onClick={toggleLang}>{t('switchLang')}</button>
        <Link className="ph-btn" to="/idle" title={t('home')}>{t('home')}</Link>
        <button className="ph-btn" title={site('authLogout')} onClick={leave}><Icon name="exit" size={18} /> {site('authLogout')}</button>
      </div>
      {failed && <p className="ph-chat-error" role="alert">{t('offline')}</p>}
    </section>
  )
}

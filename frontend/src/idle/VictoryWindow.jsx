import { LEADERS } from './leaderRules'
import { BOUNTY } from './wantedRules'
import { giftText } from './giftText'
import { PAL_NAMES, useIdleText } from './strings'
import { stopwatch } from './clock'
import GiftArt from './GiftArt'
import Icon from './Icon'
import PalSprite from './PalSprite'
import PixelText from './PixelText'

// O fim de uma luta vencida contra um chefe ou um líder: o que ela deu. Tudo já está com a pessoa, e a caçada segue atrás da janela.
export default function VictoryWindow({ victory, onClose }) {
  const { t, num } = useIdleText()
  const { foe, seconds, friends, items, first, coins, xp, caught, person, helping } = victory
  const { species, level } = foe
  const leader = LEADERS[foe.leader]
  const name = `${leader ? `${leader.name} ${t('and')} ` : ''}${PAL_NAMES[species]}`
  // Só quem se captura tem um destino para contar; o filhote dos outros já está na lista.
  const fates = person ? ['guestWon', 'guestLost', 'guestLeft'] : foe.catch && ['winCaught', 'winEscaped', 'winLeft']
  const fate = fates && fates[caught ? 0 : caught === false ? 1 : 2]
  const loot = caught && !person ? [{ kind: 'pal', species, level }, ...items] : items
  return (
    <div className="ph-panel ph-window ph-window-gift ph-victory" role="dialog" aria-label={`${t('winTitle')}: ${name}`}>
      <h2 className="ph-title"><PixelText>{t('winTitle')}</PixelText></h2>
      <div className="ph-scroll">
        <div className={`ph-win-foe${fate === 'winEscaped' ? ' ph-win-fled' : ''}`}>
          <PalSprite id={species} kind={foe.group === 'wanted' ? 'predator' : undefined} size={128} />
        </div>
        <p className="ph-win-name"><strong>{name}</strong> {t('level')} {num(level)}<br /><small>{t('winTime')} {stopwatch(seconds)}</small></p>
        {fate && <p className={`ph-win-fate ph-win-${caught ? 'good' : 'bad'}`}>{t(fate).replaceAll('{name}', leader?.name)}</p>}
        <ul className="ph-win-sums">
          <li><Icon name="coin" size={24} /><b>+{num(coins)}</b> {t('coins')}</li>
          <li><Icon name="playerXp" size={28} /><b>+{num(xp)}</b> XP</li>
        </ul>
        {first && <p className="ph-win-first">{t('winFirst')}</p>}
        {friends.length > 0 && <p className="ph-note">{t('winWith')} {friends.join(', ')}</p>}
        {helping && <p className="ph-note">{t('wantedHelped')}</p>}
        {foe.group === 'wanted' && !helping && <p className="ph-win-first"><Icon name="wanted" size={24} /> {t('bountyWon').replace('{n}', BOUNTY.hours[foe.wanted])}</p>}
        <h3>{t('winLoot')}</h3>
        {loot.length > 0
          ? <ul className="ph-win-loot">{loot.map((item, n) => <li key={n} className="ph-card" style={{ '--n': n }}><GiftArt item={item} /> <strong>{giftText(item, t)}</strong></li>)}</ul>
          : <p className="ph-note">{t('winNothing')}</p>}
        <button className="ph-btn" autoFocus title={t('tipWinOk')} onClick={onClose}>{t('keepPlaying')}</button>
      </div>
    </div>
  )
}

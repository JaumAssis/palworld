import { useEffect, useState } from 'react'
import { FLOORS, SPECIES, SPECIES_IDS } from './balance'
import { KEYS, keysOf } from './leaderRules'
import { errorText, loadProfile } from './social'
import { lookOf } from './palSkins'
import { palName, talentText, useIdleText } from './strings'
import { useTitles } from './specialTitles'
import CardStats from './CardStats'
import GuildEmblem from './GuildEmblem'
import Elements from './Elements'
import PalSprite from './PalSprite'
import TrainerSprite from './TrainerSprite'

// Perfil de um amigo. friend é o que a lista já sabia dele e aparece na hora; o resto chega do servidor.
export default function FriendProfile({ friend }) {
  const { t, num } = useIdleText()
  const { showTitle } = useTitles()
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState(null)
  const { nick } = friend

  useEffect(() => {
    let gone = false
    loadProfile(nick).then(
      (next) => { if (!gone) setProfile(next) },
      (err) => { if (!gone) setError(errorText(err)) },
    )
    return () => { gone = true }
  }, [nick])

  const { level, trainer, look, online } = profile ?? friend
  const title = showTitle(profile?.title)
  const stats = profile && {
    defeated: num(profile.defeated),
    capturesTotal: num(profile.captures),
    speciesCaught: `${profile.species}/${SPECIES_IDS.length}`,
    floorsWon: `${Math.min(profile.tower, FLOORS.length)}/${FLOORS.length}`,
    leaderKeys: `${keysOf(profile.leaders)}/${KEYS}`,
    deepestFloor: num(profile.dungeon),
    bestLevel: num(profile.best),
    luckyOwned: num(profile.lucky),
  }
  return (
    <>
      <div className={`ph-card ph-friend${online ? ' ph-friend-on' : ''}`}>
        <TrainerSprite trainer={trainer} look={look} size={96} walking={online} />
        <div>
          <strong>{nick}</strong>
          <small>{t('level')} {level} · <span className="ph-presence">{t(online ? 'onlineState' : 'offlineState')}</span></small>
          {profile?.guild && <small className="ph-guild-line"><GuildEmblem emblem={profile.guild.emblem} size={20} /> {profile.guild.name} [{profile.guild.tag}]</small>}
          {title && <small style={{ color: title.color }}>{title.text}</small>}
        </div>
      </div>
      {error && <p className="ph-chat-error" role="alert">{t(error)}</p>}
      {!profile && !error && <p>{t('loading')}</p>}
      {profile && (
        <>
          <h3 className="ph-group">{t('currentTeam')} ({profile.team.length})</h3>
          {profile.team.length === 0 && <p>{t('noTeam')}</p>}
          <ul className="ph-profile-team">
            {profile.team.map((pal, n) => (
              <li key={n} className={`ph-slot ph-slot-pal${pal.kind ? ' ph-lucky' : ''}`} title={`${palName(pal)}. ${talentText(pal, t)}`}>
                <PalSprite id={pal.species} kind={lookOf(pal)} walking={pal.active} />
                <strong>{t('level')} {pal.level}</strong>
                <span className="ph-slot-name">{palName(pal)}</span>
                <Elements ids={SPECIES[pal.species].el} />
                {pal.active && <small>{t('inField')}</small>}
                <CardStats pal={pal} caught={{ [pal.species]: pal.caught }} />
              </li>
            ))}
          </ul>
          <h3 className="ph-group">{t('statistics')}</h3>
          <dl className="ph-profile-stats">
            {Object.entries(stats).map(([id, value]) => <div key={id} className="ph-card"><dt>{t(id)}</dt><dd>{value}</dd></div>)}
          </dl>
        </>
      )}
    </>
  )
}

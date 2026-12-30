import { MOVES } from './moves'
import { moveName, useIdleText } from './strings'

// Os golpes do Pal em campo e quanto falta para cada um. O Pal usa sozinho; o clique abre a ficha dele, onde se escolhe.
export default function SkillBar({ skills, onOpen }) {
  const { t, num, lang } = useIdleText()
  if (skills.length === 0) return null
  return (
    <div className="ph-skills" role="group" aria-label={t('skillsLabel')}>
      {skills.map(({ id, left, wait }) => {
        const { el, power } = MOVES[id]
        const hint = `${moveName(id, lang)}. ${t(`el_${el}`)}. ${t('movePower')} ${power}, ${t('moveCooldown')} ${num(Math.round(wait * 10) / 10)} s. ${t('chooseMoves')}`
        return (
          <button key={id} className={`ph-skill${left > 0 ? '' : ' ph-skill-ready'}`} style={{ '--wait': `${(left / wait) * 100}%` }} title={hint} aria-label={hint} onClick={onOpen}>
            <i className={`ph-el ph-el-${el}`} />
            <span>{moveName(id, lang)}</span>
            {left > 0 && <b>{Math.ceil(left)}</b>}
          </button>
        )
      })}
    </div>
  )
}

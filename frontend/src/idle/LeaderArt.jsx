import { LEADERS } from './leaderRules'
import { useIdleText } from './strings'
import Mystery from './Mystery'
// Arte gerada por scripts/palidle_leaders.py; para mudar, edite o script e rode de novo.
import facesUrl from './leaders/faces.png'
import keysUrl from './leaders/keys.png'

const DRAWN = 8 // a última, Zenara, não tem retrato nem chave

const cell = (url, at, size) => ({ width: size, height: size, backgroundImage: `url(${url})`, backgroundPosition: `-${at * size}px 0`, backgroundSize: `${DRAWN * size}px ${size}px` })

// Retrato de um líder. Zenara é um mistério.
export function LeaderFace({ id, size = 48 }) {
  const { t } = useIdleText()
  const at = LEADERS.findIndex((leader) => leader.id === id)
  const { name } = LEADERS[at]
  if (at >= DRAWN) return <Mystery label={`${name}: ${t('mystery')}`} width={size} />
  return <span className="ph-leader-face" role="img" aria-label={name} style={cell(facesUrl, at, size)} />
}

export function LeaderKey({ id, size = 48, missing = false }) {
  const { t } = useIdleText()
  const label = `${t(`key_${id}`)}${missing ? `: ${t('keyMissing')}` : ''}`
  return <span className={`ph-item-icon${missing ? ' ph-key-missing' : ''}`} role="img" aria-label={label} title={label} style={cell(keysUrl, LEADERS.findIndex((leader) => leader.id === id), size)} />
}

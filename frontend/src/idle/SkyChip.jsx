import { useState } from 'react'
import { CLAIM_HOUR } from './missionRules'
import { SKIES, SKY_BONUS, skyIcon } from './sky'
import { timeLeft } from './duration'
import { useIdleText } from './strings'
import Elements from './Elements'
import Icon from './Icon'

// O clima do dia e quem ele fortalece. O clique conta o resto.
export default function SkyChip({ sky: { id, left } }) {
  const { t } = useIdleText()
  const [open, setOpen] = useState(false)
  const text = t('skyText').replace('{el}', t(`el_${SKIES[id]}`)).replace('{n}', SKY_BONUS)
  const ends = t('skyEnds').replace('{time}', timeLeft(left)).replace('{hour}', CLAIM_HOUR)
  return (
    <div className="ph-sky">
      <button title={`${t(`sky_${id}`)}. ${text} ${ends}`} aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name={skyIcon(id)} size={20} /><strong>{t(`sky_${id}`)}</strong><Elements ids={[SKIES[id]]} /><b>+{SKY_BONUS}%</b>
      </button>
      {open && <p>{text} {ends}</p>}
    </div>
  )
}

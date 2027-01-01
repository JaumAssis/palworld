import { memo } from 'react'
import { useIdleText } from './strings'
// Arte gerada por scripts/palidle_potions.py; para mudar, edite o script e rode de novo.
import full from './potions/full.png'
import large from './potions/large.png'
import medium from './potions/medium.png'
import sin from './potions/sin.png'
import small from './potions/small.png'

const ART = { small, medium, large, full, sin }

export default memo(function PotionIcon({ id, small: half = false }) {
  const { t } = useIdleText()
  return <img className={half ? 'ph-potion ph-potion-small' : 'ph-potion'} src={ART[id]} alt={t(`potion_${id}`)} width={half ? 20 : 40} height={half ? 29 : 58} />
})

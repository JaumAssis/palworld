import { useState } from 'react'
import { TRAINERS } from './engine'
import { GEAR } from './gear/gear'
import { COLORS, PARTS } from './look'
import { useIdleText } from './strings'
import TrainerSprite from './TrainerSprite'

const SLOTS = ['head', 'body', 'weapon']
// O disfarce da Zenara fica de fora: ninguém sabe como ela é.
const CLOSET = Object.fromEntries(SLOTS.map((slot) => [slot, Object.keys(GEAR).filter((id) => GEAR[id].slot === slot && id !== 'zenara_hat')]))
const FIRST = { hair: 'blond', skin: 'tan', shirt: 'blue', pants: 'brown', head: 'crown_of_salvation', body: 'hallowed_plate_mail', weapon: 'excalibur' }
const pick = (list) => list[Math.floor(Math.random() * list.length)]
const surprise = () => Object.fromEntries([...PARTS.map((part) => [part, pick(Object.keys(COLORS[part]))]), ...SLOTS.map((slot) => [slot, pick(CLOSET[slot])])])

// Provador: sorteia cores e peças do jogo no personagem.
export default function Wardrobe() {
  const { t } = useIdleText()
  const [trainer, setTrainer] = useState(TRAINERS[1])
  const [look, setLook] = useState(FIRST)
  return (
    <div className="pl-wardrobe">
      <div className="pl-stage">
        <TrainerSprite trainer={trainer} look={look} size={288} walking />
        <div>{['left', 'back', 'right'].map((dir) => <TrainerSprite key={dir} trainer={trainer} look={look} dir={dir} walking />)}</div>
      </div>
      <div className="pl-wearing">
        <ul role="status">{SLOTS.map((slot) => <li key={slot}><small>{t(`ld_${slot}`)}</small><strong>{t(`item_${look[slot]}`)}</strong></li>)}</ul>
        <div className="pl-picks" role="group" aria-label={t('character')}>
          {TRAINERS.map((id) => <button key={id} type="button" aria-pressed={id === trainer} title={`${t('tipTrainer')}: ${t(id)}`} onClick={() => setTrainer(id)}>{t(id)}</button>)}
        </div>
        <button type="button" className="pl-cta pl-cta-small" title={t('ld_tipShuffle')} onClick={() => setLook(surprise())}>{t('ld_shuffle')}</button>
      </div>
    </div>
  )
}

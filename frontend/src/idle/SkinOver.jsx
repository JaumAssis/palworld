import { useMemo } from 'react'
import { dressOf } from './gearRules'
import { OVER, chosenOver } from './look'
import { isHumanSkin } from './skins'
import { useIdleText } from './strings'
import TrainerSprite from './TrainerSprite'

const SLOTS_OF = { neck: ['neck1', 'neck2'] } // as outras têm uma vaga só, com o mesmo nome

function Switch({ on, name, disabled, onClick }) {
  const { t } = useIdleText()
  return <button className="ph-switch" role="switch" aria-checked={on} aria-label={name} disabled={disabled} title={`${t(on ? 'turnOff' : 'turnOn')}: ${name}`} onClick={onClick}><i />{t(on ? 'on' : 'off')}</button>
}

// Quais peças vestidas aparecem junto com a skin. Desligado, nenhuma; a escolha fica guardada para quando ligar de novo.
export default function SkinOver({ engine, game: { look, worn, trainer } }) {
  const { t } = useIdleText()
  const dressed = useMemo(() => ({ ...look, ...dressOf(worn) }), [look, worn])
  const chosen = chosenOver(look)
  const whole = isHumanSkin(look.costume) // ela já vem com roupa e arma: nada aparece por cima
  const on = !look.bare && !whole
  const flip = (part) => engine.setOver(OVER.filter((one) => chosen.includes(one) !== (one === part)))
  return (
    <section className="ph-card ph-skin-over" aria-label={t('skinOver')}>
      <TrainerSprite trainer={trainer} look={dressed} size={144} />
      <div>
        <p className="ph-skin-main"><span><strong>{t('skinOver')}</strong><small>{t(whole ? 'skinOverWhole' : on ? 'skinOverOn' : 'skinOverOff')}</small></span><Switch on={on} name={t('skinOver')} disabled={whole} onClick={() => engine.setBare(on)} /></p>
        <ul>
          {OVER.map((part) => (
            <li key={part} data-off={!on || undefined}>
              <span><strong>{t(`slot_${part}`)}</strong>{!(SLOTS_OF[part] ?? [part]).some((slot) => worn[slot]) && <small>{t('skinOverNone')}</small>}</span>
              <Switch on={chosen.includes(part)} name={t(`slot_${part}`)} disabled={!on} onClick={() => flip(part)} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

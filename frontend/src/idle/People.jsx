import { lookOf } from './palSkins'
import { palName, useIdleText } from './strings'
import PalSprite from './PalSprite'
import TrainerSprite from './TrainerSprite'

// Um oponente do PvP ou da Invasão, e os Pals dele.
export function Person({ who, children }) {
  const { t } = useIdleText()
  return (
    <header className="ph-person">
      <TrainerSprite trainer={who.trainer} look={who.look} size={64} />
      <div><strong>{who.nick}</strong><small>{t('level')} {who.level}</small>{children}</div>
    </header>
  )
}
export function PalRow({ pals }) {
  const { t } = useIdleText()
  return <div className="ph-pal-row">{pals.map((pal, n) => <span key={n} title={`${palName(pal)} ${t('level')} ${pal.level}`}><PalSprite id={pal.species} kind={lookOf(pal)} size={48} /><small>{t('level')} {pal.level}</small></span>)}</div>
}

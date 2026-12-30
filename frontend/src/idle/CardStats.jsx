import { SPECIES, defenseOf, maxHpOf, talentsOf } from './balance'
import { useIdleText } from './strings'
import { attackOf } from './usePalSort'

// Resumo dos números de um Pal, para comparar sem abrir a ficha.
export default function CardStats({ pal, caught }) {
  const { t, num } = useIdleText()
  const talents = talentsOf(pal)
  const stats = {
    hp: num(maxHpOf(pal)),
    atk: num(attackOf(pal, caught)),
    def: Math.round(defenseOf(pal) * 100),
    tal: `${Math.round(talents.reduce((a, b) => a + b, 0) / talents.length)}%`,
    vel: SPECIES[pal.species].speed,
  }
  return <span className="ph-card-stats">{Object.entries(stats).map(([id, value]) => <span key={id} title={t(`card_${id}Hint`)}>{t(`card_${id}`)} <b>{value}</b></span>)}</span>
}

import { SPECIES, defenseOf, maxHpOf } from './balance'
import { useIdleText } from './strings'
import { attackOf, talentOf } from './usePalSort'

const SORTED = { hp: 'hp', attack: 'atk', defense: 'def', talent: 'tal' }

// Resumo dos números de um Pal, para comparar sem abrir a ficha. by: o que ordena a lista, que fica em destaque.
export default function CardStats({ pal, caught, by }) {
  const { t, num } = useIdleText()
  const stats = {
    hp: num(maxHpOf(pal)),
    atk: num(attackOf(pal, caught)),
    def: Math.round(defenseOf(pal) * 100),
    tal: `${Math.round(talentOf(pal))}%`,
    vel: SPECIES[pal.species].speed,
  }
  return <span className="ph-card-stats">{Object.entries(stats).map(([id, value]) => <span key={id} className={SORTED[by] === id ? 'ph-stat-on' : undefined} title={t(`card_${id}Hint`)}>{t(`card_${id}`)} <b>{value}</b></span>)}</span>
}

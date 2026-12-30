import { EFFIGIES, EFFIGY_IDS, MIMOG_AT, biomesOf, effigyBonus, haveOf, offerOf } from './statueRules'
import { statLine } from './gearText'
import { useIdleText } from './strings'
import EffigyIcon from './EffigyIcon'
// Arte gerada por scripts/palidle_statues.py; para mudar, edite o script e rode de novo.
import anubisUrl from './bag/anubis_statue.png'

function Effigy({ engine, game, id }) {
  const { t } = useIdleText()
  const { stat, each, costs, rare } = EFFIGIES[id]
  const level = game.statue[id] ?? 0
  const have = haveOf(game, id)
  const offer = offerOf(game, id)
  const done = level === costs.length
  const can = offer.level > level
  const biomes = biomesOf(id)
  const where = id === 'mimog' ? t('mimogFrom').replace('{n}', MIMOG_AT) : biomes.length > 9 ? t('effigyAll') : `${t('effigyIn')}: ${biomes.map((biome) => t(biome)).join(', ')}.`
  return (
    <section className={`ph-card ph-effigy ph-rare-${rare ? 3 : 2}`}>
      <EffigyIcon id={id} size={64} />
      <div>
        <strong>{t(`effigy_${id}`)}</strong>
        <b>{statLine(stat, effigyBonus(id, level), t)}</b>
        <div className="ph-bar ph-bar-xp"><div style={{ width: `${(level / costs.length) * 100}%` }} /><span>{t('level')} {level}/{costs.length}</span></div>
        <small>{done ? t('effigyMax') : `${t('effigyNext')}: ${statLine(stat, each, t)}`}</small>
        <small>{where}</small>
      </div>
      {!done && (
        <button className="ph-btn" disabled={!can} title={can ? `${t('tipOffer')} (${t('level')} ${offer.level})` : t('effigyMissing')} onClick={() => engine.offer(id)}>
          {t('offer')} {have}/{can ? offer.cost : costs[level]}
        </button>
      )}
    </section>
  )
}

// A estátua de Anubis, dentro do Inventário: troca efígies por bônus que ficam para sempre.
export default function Statue({ engine, game }) {
  const { t } = useIdleText()
  return (
    <div className="ph-gear-page">
      <div className="ph-card ph-shrine">
        <img src={anubisUrl} alt={t('art_anubisStatue')} width={184} height={288} />
        <div><p>{t('statueNote')}</p><p>{t('statueFound')}</p></div>
      </div>
      <div className="ph-effigies">{EFFIGY_IDS.map((id) => <Effigy key={id} engine={engine} game={game} id={id} />)}</div>
    </div>
  )
}

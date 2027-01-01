import { HUNTS, HUNT_IDS } from './balance'
import { useIdleText } from './strings'
import { WORLD_SIZE, WORLD_SPOTS } from './worldSpots'
import art from './worldmap.png'

// O mapa-múndi: um botão em cada bioma, com o nível em que ele abre. here: o bioma em que a pessoa está caçando; raided: os que têm
// alguma área tomada por humanos nesta noite, separados por vírgula.
export default function WorldMap({ biome, here, level, raided, onPick }) {
  const { t, num } = useIdleText()
  const taken = raided.split(',')
  return (
    <div className="ph-world">
      <img src={art} alt={t('worldMap')} width={WORLD_SIZE[0]} height={WORLD_SIZE[1]} />
      {Object.entries(WORLD_SPOTS).map(([id, [x, y]]) => {
        const { minLevel } = HUNTS[HUNT_IDS.find((area) => HUNTS[area].biome === id)]
        const title = `${t(id)}: ${t('levelWord')} ${num(minLevel)}${here === id ? `. ${t('hunting')}` : ''}${taken.includes(id) ? `. ${t('areaRaided')}` : ''}`
        return (
          <button key={id} style={{ left: `${x}%`, top: `${y}%` }} className={`ph-world-spot${level < minLevel ? ' ph-world-shut' : ''}${here === id ? ' ph-world-here' : ''}${taken.includes(id) ? ' ph-world-raided' : ''}`}
            title={title} aria-label={title} aria-pressed={biome === id} onClick={() => onPick(id)}>{num(minLevel)}</button>
        )
      })}
    </div>
  )
}

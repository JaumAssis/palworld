import { useState } from 'react'
import { BIOMES, HUNTS, HUNT_IDS, SPECIES } from './balance'
import { PAL_NAMES, useIdleText } from './strings'
import Icon from './Icon'
import MapBackdrop from './MapBackdrop'
import PalSprite from './PalSprite'
import { feetOf, palSize } from './palSize'

// Um trecho bonito e aberto de cada mapa: [x, y] do centro.
const VIEW = {
  meadow: [1270, 645], bamboo: [1180, 760], woods: [1390, 555], beach: [1990, 870], reserve: [1180, 760], desert: [1570, 1140],
  snow: [1570, 1140], volcano: [370, 960], sakura: [1090, 600], fallen: [1180, 760], sky: [970, 1320], worldtree: [1180, 760],
}
const SHOWN = 3
const family = (id) => id.split('_')[0]
// Os Pals mais raros do ambiente, de dia ou de noite, sem repetir a espécie em outra versão.
const best = (areas, time) => [...new Set(areas.flatMap((area) => area[time]))].sort((a, b) => SPECIES[b].rarity - SPECIES[a].rarity)
  .filter((id, n, all) => all.findIndex((other) => family(other) === family(id)) === n).slice(0, SHOWN)
const PLACES = Object.fromEntries(BIOMES.map((biome) => {
  const areas = HUNT_IDS.map((id) => HUNTS[id]).filter((area) => area.biome === biome)
  return [biome, { count: areas.length, from: areas[0].minLevel, day: best(areas, 'day'), night: best(areas, 'night') }]
}))

// Janela para passear pelos ambientes do jogo antes de criar a conta: os mapas e os Pals são os de verdade.
export default function Explorer() {
  const { t } = useIdleText()
  const [biome, setBiome] = useState('meadow')
  const [night, setNight] = useState(false)
  const place = PLACES[biome]
  const [x, y] = VIEW[biome]
  return (
    <div className="pl-panel pl-explorer">
      <div className="pl-window">
        <MapBackdrop hunt={biome} x={x} y={y} scale={2} />
        <ul className="pl-locals" key={`${biome}-${night}`}>
          {place[night ? 'night' : 'day'].map((id) => (
            <li key={id} style={feetOf(id)}><PalSprite id={id} size={palSize(id)} walking /><span>{PAL_NAMES[id]}</span></li>
          ))}
        </ul>
        <div className={`pl-dark${night ? ' pl-dark-on' : ''}`} aria-hidden="true" />
        <p className="pl-plate" role="status"><strong>{t(biome)}</strong> {t('ld_areas').replace('{n}', place.count).replace('{level}', place.from)}</p>
        <button type="button" className="pl-sky" aria-pressed={night} title={t(night ? 'ld_toDay' : 'ld_toNight')} onClick={() => setNight(!night)}>
          <Icon name={night ? 'moon' : 'sun'} size={30} />{t(night ? 'ld_night' : 'ld_day')}
        </button>
      </div>
      <div className="pl-picks" role="group" aria-label={t('ld_navAreas')}>
        {BIOMES.map((id) => <button key={id} type="button" aria-pressed={id === biome} title={`${t('ld_see')}: ${t(id)}`} onClick={() => setBiome(id)}>{t(id)}</button>)}
      </div>
    </div>
  )
}

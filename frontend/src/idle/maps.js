// Arte gerada por scripts/palidle_map.py, palidle_biomes.py, palidle_dungeons.py e, a da base, por palidle_base.py; para mudar o mapa, edite o script e rode de novo.
import data from './map/maps.json'
import { loadImage } from './loadImage'

// Um par de imagens por ambiente: { './map/meadow.png': endereço, './map/meadow_props.png': endereço, ... }
const FILES = import.meta.glob('./map/*.png', { eager: true, import: 'default' })

export const mapImage = (id) => FILES[`./map/${id}.png`]

// hunt é o ambiente, a masmorra ou 'base'. Devolve { ground, sheet, props }; cada objeto já vem com o recorte e a posição na tela.
export async function loadMap(hunt) {
  if (!data[hunt]) throw new Error(`Sem mapa para ${hunt}: use o ambiente (meadow), e não a área (meadow_1)`)
  const [ground, sheet] = await Promise.all([FILES[`./map/${hunt}.png`], FILES[`./map/${hunt}_props.png`]].map(loadImage))
  const frames = data[hunt].frames.map(([x, y, w, h, footX, footY]) => ({ x, y, w, h, footX, footY }))
  const props = data[hunt].props.map(([index, x, y]) => {
    const frame = frames[index]
    return { x, y, frame, left: x - frame.footX, top: y - frame.footY }
  })
  return { ground, sheet, props }
}

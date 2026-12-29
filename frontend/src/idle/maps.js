// Arte gerada por scripts/palidle_map.py, palidle_biomes.py e, a da base, por palidle_base.py; para mudar o mapa, edite o script e rode de novo.
import data from './map/maps.json'

// Um par de imagens por ambiente: { './map/meadow.png': endereço, './map/meadow_props.png': endereço, ... }
const FILES = import.meta.glob('./map/*.png', { eager: true, import: 'default' })

async function loadImage(src) {
  const img = new Image()
  img.src = src
  await img.decode()
  return img
}

// hunt é o ambiente ou 'base'. Devolve { ground, sheet, props }; cada objeto já vem com o recorte e a posição na tela.
export async function loadMap(hunt) {
  const [ground, sheet] = await Promise.all([FILES[`./map/${hunt}.png`], FILES[`./map/${hunt}_props.png`]].map(loadImage))
  const frames = data[hunt].frames.map(([x, y, w, h, footX, footY]) => ({ x, y, w, h, footX, footY }))
  const props = data[hunt].props.map(([index, x, y]) => {
    const frame = frames[index]
    return { x, y, frame, left: x - frame.footX, top: y - frame.footY }
  })
  return { ground, sheet, props }
}

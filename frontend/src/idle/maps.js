// Arte gerada por scripts/palidle_map.py e, a da base, por palidle_base.py; para mudar o mapa, edite o script e rode de novo.
import data from './map/maps.json'
import meadow from './map/meadow.png'
import meadowProps from './map/meadow_props.png'
import woods from './map/woods.png'
import woodsProps from './map/woods_props.png'
import base from './map/base.png'
import baseProps from './map/base_props.png'
import hills from './map/hills.png'
import hillsProps from './map/hills_props.png'

const FILES = { meadow: [meadow, meadowProps], woods: [woods, woodsProps], hills: [hills, hillsProps], base: [base, baseProps] }

async function loadImage(src) {
  const img = new Image()
  img.src = src
  await img.decode()
  return img
}

// Devolve { ground, sheet, props }; cada objeto já vem com o recorte e a posição na tela.
export async function loadMap(hunt) {
  const [ground, sheet] = await Promise.all(FILES[hunt].map(loadImage))
  const frames = data[hunt].frames.map(([x, y, w, h, footX, footY]) => ({ x, y, w, h, footX, footY }))
  const props = data[hunt].props.map(([index, x, y]) => {
    const frame = frames[index]
    return { x, y, frame, left: x - frame.footX, top: y - frame.footY }
  })
  return { ground, sheet, props }
}

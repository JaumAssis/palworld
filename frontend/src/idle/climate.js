// Temperatura de cada lugar, em °C: a do meio da tarde e a da madrugada, no horário do jogo. O que o personagem sente
// depende da roupa, e o desconforto tira parte do dano dos Pals (LOSS).
export const PLACES = {
  base: [23, 13], meadow: [24, 12], hills: [20, 8], bamboo: [25, 14], woods: [22, 13], beach: [31, 22], swamp: [28, 20], reserve: [22, 12], sakura: [23, 12], sky: [21, 13], worldtree: [22, 15],
  desert: [45, -4], volcano: [62, 54], snow: [-6, -22], fallen: [17, 6], night: [14, 4],
  cave: [9, 9], mine: [27, 27], growth: [18, 18], // nas masmorras não há dia nem noite
}
const HOTTEST = 14 * 60 // minuto do dia
const DAY = 24 * 60

// place é o mapa, a base ou a masmorra (snapshot.place); minutes, a hora do jogo.
export function temperatureOf(place, minutes) {
  const [high, low] = PLACES[place]
  return Math.round((high + low) / 2 + ((high - low) / 2) * Math.cos(((minutes - HOTTEST) / DAY) * 2 * Math.PI))
}

// O maior grau de cada sensação: o frio leve começa nos 4 °C.
export const FEELS = [['freezing', -5], ['cold', 4], ['mild', 27], ['hot', 45], ['burning', Infinity]]
export const feelOf = (degrees) => FEELS.find(([, top]) => degrees <= top)[0]

// Cada nível de proteção (cold ou heat, nas peças) aproxima em até 8 °C do confortável, sem passar dele.
export const PROTECTION = 8
export const COZY = [18, 24]
export function feltOf(degrees, { cold, heat }) {
  if (degrees < COZY[0]) return Math.min(COZY[0], degrees + PROTECTION * cold)
  if (degrees > COZY[1]) return Math.max(COZY[1], degrees - PROTECTION * heat)
  return degrees
}
// Dano a menos dos Pals, em %, pelo que o personagem sente.
export const LOSS = { freezing: 15, cold: 5, mild: 0, hot: 5, burning: 15 }
// degrees: quanto faz; felt e feel: o que o personagem sente com a roupa que veste; loss: o que isso custa, já sem a parte que a estátua de Anubis tira (guard.climate, em %).
export function climateOf(place, minutes, guard) {
  const degrees = temperatureOf(place, minutes)
  const felt = feltOf(degrees, guard)
  const feel = feelOf(felt)
  return { degrees, felt, feel, loss: Math.round(LOSS[feel] * (100 - guard.climate)) / 100 }
}

// Quanto do termômetro fica cheio, de 0 a 1.
const COLDEST = -25
const WARMEST = 65
export const fillOf = (degrees) => Math.min(1, Math.max(0.08, (degrees - COLDEST) / (WARMEST - COLDEST)))

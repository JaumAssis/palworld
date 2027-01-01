import { SPECIES } from './balance'

// Quem ocupa um pedaço tão pequeno do quadro, de frente, que não dá para ver em uma lista: quantas vezes aumentar.
const CLOSER = { skutlass: 2.2, skutlass_ignis: 2.2 }
const closer = (id) => CLOSER[id] ?? 1
// Parado, de frente eles são só um risco: usa o primeiro quadro andando, que mostra o corpo meio de lado.
// O estilo que aproxima o desenho, centrado no corpo, que fica a 3/4 da altura do quadro. pointerEvents: o clique é do botão em volta.
export const closeUp = (id, walking) => (CLOSER[id] ? { ...(!walking && { backgroundPositionY: 'calc(var(--size) * -2)' }), scale: `${CLOSER[id]}`, translate: `0 ${-CLOSER[id] * 25}%`, pointerEvents: 'none' } : null)

// Lado do quadro da folha, pela linha do chão, e o tamanho na tela com os pontos do jogo 2 vezes maiores.
export const palFrame = (id) => [64, 96, 128, 160].find((side) => SPECIES[id].floor[0] <= side)
export const palSize = (id) => Math.round((palFrame(id) * SPECIES[id].scale) / closer(id)) * 2
// O vazio embaixo dos pés, em uma variável de CSS, para todos pisarem na mesma linha.
export const feetOf = (id) => ({ '--gap': `${Math.round((palFrame(id) - SPECIES[id].floor[0]) * SPECIES[id].scale) * 2}px` })

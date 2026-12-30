import { SPECIES } from './balance'

// Lado do quadro da folha, pela linha do chão, e o tamanho na tela com os pontos do jogo 2 vezes maiores.
export const palFrame = (id) => [64, 96, 128].find((side) => SPECIES[id].floor[0] <= side)
export const palSize = (id) => Math.round(palFrame(id) * SPECIES[id].scale) * 2
// O vazio embaixo dos pés, em uma variável de CSS, para todos pisarem na mesma linha.
export const feetOf = (id) => ({ '--gap': `${Math.round((palFrame(id) - SPECIES[id].floor[0]) * SPECIES[id].scale) * 2}px` })

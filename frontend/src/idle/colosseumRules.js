import { SPECIES_IDS, rollTalents } from './balance.js'
import { ARENA_TEAM, AUTO_CELLS, CELLS, arenaSetup, winPoints } from './arenaRules.js'
import { powerOf } from './duelRules.js'

// Arena: o evento da semana (missionRules.js, eventWeekOf). Dois jogadores montam um time na hora, com Pals sorteados, os mesmos para os dois
// e todos do mesmo nível: não conta o que cada um tem no jogo. A luta é a do PvP. Quem junta as pessoas é backend/idle/colosseum.js.
export const PICKS = ARENA_TEAM
export const OFFER = 5 // quantos Pals aparecem em cada escolha
export const PICK_TIME = 30 // segundos para escolher os cinco
export const PLACE_TIME = 30 // e para arrumar o tabuleiro
export const DRAFT_LEVEL = 500
export const DRAFT_REPEATS = 3 // partidas por dia entre as mesmas duas pessoas que valem pontos
export const CHAMPION_WEEKS = 4 // por quantas semanas se guarda quem ganhou
const LOSS = 0.6 // parte dos pontos de uma vitória que se perde na derrota

// O prêmio de quem termina a semana no topo; a skin de campeão vem depois de CHAMPION_WINS delas (skins.js). champion é um boost só daqui: CHAMPION, em engine.js.
export const PRIZE = [{ kind: 'boost', id: 'champion', amount: 12 * 60 }, { kind: 'sphere', id: 'exotic', amount: 100 }]

export const draftWin = winPoints
export const draftLoss = (mine, theirs) => Math.round(winPoints(theirs, mine) * LOSS)

// As espécies da mais fraca à mais forte, todas no mesmo nível.
const LADDER = SPECIES_IDS
  .map((species) => ({ species, power: powerOf({ species, level: DRAFT_LEVEL, iv: [50, 50, 50] }) }))
  .sort((a, b) => a.power - b.power || (a.species < b.species ? -1 : 1))
  .map(({ species }) => species)
const NEAR = 15 // as opções de uma escolha saem de espécies vizinhas em força, para nenhuma ser a resposta óbvia

function shuffle(list, random) {
  const out = [...list]
  for (let n = out.length - 1; n > 0; n--) {
    const other = Math.floor(random() * (n + 1))
    ;[out[n], out[other]] = [out[other], out[n]]
  }
  return out
}

// As opções da partida inteira: uma lista por escolha. Cada escolha sai de uma faixa de força, em ordem sorteada, e nenhuma espécie se repete.
export function drawOffers(random) {
  const size = Math.floor(LADDER.length / PICKS)
  return shuffle(Array.from({ length: PICKS }, (_, n) => n), random).map((tier) => {
    const from = tier * size + Math.floor(random() * (size - NEAR + 1))
    return shuffle(LADDER.slice(from, from + NEAR), random).slice(0, OFFER).map((species) => ({ species, level: DRAFT_LEVEL, iv: rollTalents(random) }))
  })
}

// cells: a casa de cada Pal, na ordem em que foram escolhidos.
export const FIRST_CELLS = AUTO_CELLS
export const validCells = (cells) => Array.isArray(cells) && cells.length === PICKS && cells.every((cell) => CELLS.includes(cell)) && new Set(cells).size === PICKS

const sideOf = ({ picks, cells }) => ({ team: picks.map((pal, id) => ({ ...pal, id })), box: [], caught: {}, arena: Object.fromEntries(cells.map((cell, id) => [cell, id])) })
export const draftSetup = (a, b, seed, sky) => arenaSetup(sideOf(a), sideOf(b), seed, sky)

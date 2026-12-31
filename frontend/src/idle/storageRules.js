// O tamanho do depósito e o que custa cada melhoria. Só regras; o estado é de engine.js. O armário de recursos não tem limite.
// box: quantos Pals cabem na caixa e na coleção juntas.
// Diminuir um destes números não apaga o que alguém já guardou: só não entra mais até sobrar espaço.
export const SPACE = {
  box: [500, 750, 1000, 1500, 2000, 3000, 4000, 5500, 7500, 10000],
}
export const SPACES = Object.keys(SPACE)
export const BOX_TOP = SPACE.box.at(-1)

// O que cada melhoria pede.
const COSTS = {
  box: [
    { coins: 25000, needs: { wood: 300, fiber: 150 } }, { coins: 60000, needs: { wood: 600, nail: 80 } }, { coins: 150000, needs: { stone: 800, cement: 40 } },
    { coins: 300000, needs: { stone: 1200, ingot: 100 } }, { coins: 600000, needs: { ingot: 250, cement: 120 } }, { coins: 1200000, needs: { ingot: 400, cement: 160 } },
    { coins: 2500000, needs: { refined_ingot: 250, polymer: 60 } }, { coins: 5000000, needs: { refined_ingot: 450, carbon_fiber: 120 } }, { coins: 10000000, needs: { plasteel: 350, circuit_board: 60 } },
  ],
}

export const spaceTop = (id) => SPACE[id].length - 1
export const spaceLevel = (save, id) => Math.min(spaceTop(id), Math.max(0, Math.floor(save.space?.[id] ?? 0)))
export const spaceOf = (save, id) => SPACE[id][spaceLevel(save, id)]
// { needs, coins } do próximo nível, ou null no máximo.
export const spaceCost = (id, level) => COSTS[id][level] ?? null
export function canExpand(save, id) {
  const cost = spaceCost(id, spaceLevel(save, id))
  return Boolean(cost) && save.coins >= cost.coins && Object.entries(cost.needs).every(([material, n]) => (save.mats[material] ?? 0) >= n)
}

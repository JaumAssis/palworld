// O tamanho do depósito e do armário de recursos, e o que custa cada melhoria. Só regras; o estado é de engine.js.
// box: quantos Pals cabem na caixa e na coleção juntas. mats: quantos cabem de cada material; o último nível não tem limite.
// Diminuir um destes números não apaga o que alguém já guardou: só não entra mais até sobrar espaço.
export const SPACE = {
  box: [500, 750, 1000, 1500, 2000, 3000, 4000, 5500, 7500, 10000],
  mats: [1500, 3000, 5000, 8000, 12000, 20000, 35000, 60000, Infinity],
}
export const SPACES = Object.keys(SPACE)
export const BOX_TOP = SPACE.box.at(-1)

// O que cada melhoria pede. No armário, nada pode pedir mais do que cabe nele antes dela.
const COSTS = {
  box: [
    { coins: 25000, needs: { wood: 300, fiber: 150 } }, { coins: 60000, needs: { wood: 600, nail: 80 } }, { coins: 150000, needs: { stone: 800, cement: 40 } },
    { coins: 300000, needs: { stone: 1200, ingot: 100 } }, { coins: 600000, needs: { ingot: 250, cement: 120 } }, { coins: 1200000, needs: { ingot: 400, cement: 160 } },
    { coins: 2500000, needs: { refined_ingot: 250, polymer: 60 } }, { coins: 5000000, needs: { refined_ingot: 450, carbon_fiber: 120 } }, { coins: 10000000, needs: { plasteel: 350, circuit_board: 60 } },
  ],
  mats: [
    { coins: 20000, needs: { wood: 250, nail: 40 } }, { coins: 50000, needs: { wood: 500, nail: 100 } }, { coins: 120000, needs: { stone: 700, cement: 30 } }, { coins: 250000, needs: { stone: 1200, ingot: 80 } },
    { coins: 500000, needs: { ingot: 250, cement: 100 } }, { coins: 1000000, needs: { refined_ingot: 200, polymer: 40 } }, { coins: 2500000, needs: { refined_ingot: 400, carbon_fiber: 100 } }, { coins: 6000000, needs: { plasteel: 300, circuit_board: 50 } },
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

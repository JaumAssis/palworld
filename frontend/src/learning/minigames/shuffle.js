// Embaralhamento PURO e reproduzível (mesma semente, mesmo resultado) — os jogos o usam na
// renderização e, por isso, nada aqui pode chamar Math.random. A semente aleatória nova de cada
// "tentar de novo" é sorteada no clique (handler), não durante a renderização.

function mulberry32(seed) {
  let a = seed >>> 0
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Permutação dos índices 0..n-1 (Fisher–Yates com a semente).
export function seededPermutation(n, seed) {
  const order = Array.from({ length: n }, (_, i) => i)
  const rand = mulberry32(seed)
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
}

// Igual à anterior, mas garante que o resultado NÃO seja a ordem original (para n >= 2),
// senão o jogo de ordenar já começaria resolvido.
export function scrambledPermutation(n, seed) {
  const order = seededPermutation(n, seed)
  if (n >= 2 && order.every((value, i) => value === i)) {
    return [...order.slice(1), order[0]]
  }
  return order
}

// Números com casas decimais na língua do jogo. Criar o formatador é caro, e a tela se refaz 20 vezes por segundo: cada um é feito uma vez só.
const made = new Map()
export function decimal(n, locale, digits) {
  const key = `${locale}${digits}`
  if (!made.has(key)) made.set(key, new Intl.NumberFormat(locale, { maximumFractionDigits: digits }))
  return made.get(key).format(n)
}

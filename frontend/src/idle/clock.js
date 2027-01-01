const HOUR = new Intl.DateTimeFormat([], { hour: '2-digit', minute: '2-digit' }) // feito uma vez só: criar outro a cada volta pesa
export const clock = (at) => HOUR.format(at)
// Minutos por extenso: 3 h 20 min, ou 2 d 5 h.
export const span = (minutes) => {
  const hours = Math.floor(minutes / 60)
  return hours >= 24 ? `${Math.floor(hours / 24)} d ${hours % 24} h` : `${hours} h ${minutes % 60} min`
}
// Segundos como num cronômetro: 9:05 ou 1:09:05.
export function stopwatch(seconds) {
  const two = (n) => String(n).padStart(2, '0')
  const [h, m, s] = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
  return h > 0 ? `${h}:${two(m)}:${two(s)}` : `${m}:${two(s)}`
}

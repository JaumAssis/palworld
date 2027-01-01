// Uma espera em minutos, por extenso.
export const duration = (minutes) => (minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`)

// O que falta de um efeito, em segundos.
export const timeLeft = (seconds) => {
  const minutes = Math.ceil(seconds / 60)
  if (minutes >= 48 * 60) return `${Math.floor(minutes / 1440)} d ${Math.floor(minutes / 60) % 24} h`
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')}`
}

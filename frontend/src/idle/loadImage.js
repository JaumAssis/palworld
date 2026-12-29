const TRIES = 8
const wait = (ms) => new Promise((done) => setTimeout(done, ms))

// Uma imagem que falha é pedida de novo por cerca de um minuto: durante uma publicação do site os arquivos somem
// por um tempo. O ?r= evita receber do cache a resposta errada.
export async function loadImage(url) {
  for (let n = 0; ; n++) {
    try {
      const img = new Image()
      img.src = n === 0 ? url : `${url}?r=${Date.now()}`
      await img.decode()
      return img
    } catch (err) {
      if (n === TRIES - 1) throw err
      await wait(Math.min(15000, 500 * 2 ** n))
    }
  }
}

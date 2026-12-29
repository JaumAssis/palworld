import { createReadStream, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { SPECIES } from './src/idle/species.js'

// Os sprites do Palidle ficam em todos/. Este plugin publica em /__palidle/ só os que o jogo usa
// (a lista abaixo); o resto da pasta não vai para o site.
function palidleSprites() {
  const spheres = ['pal', 'mega', 'giga', 'hyper', 'ultra', 'legendary', 'ultimate', 'exotic']
  const files = new Map([
    // floor diz quais folhas o Pal tem: normal, desmaiado, Lucky e Predador.
    ...Object.entries(SPECIES).flatMap(([id, { floor }]) => [
      [id, `${id}.png`],
      [`${id}_ko`, `desmaiados/${id}.png`],
      ...(floor[2] ? [[`${id}_lucky`, `sprites_variantes/lucky/${id}.png`]] : []),
      ...(floor[3] ? [[`${id}_predator`, `sprites_variantes/predador/${id}.png`]] : []),
    ]),
    ...['jogador', 'jogadora'].map((id) => [id, `Player/${id}.png`]),
    ...spheres.map((id) => [`${id}_sphere`, `spheres/${id}_sphere.png`]),
  ])
  const pathOf = (name) => fileURLToPath(new URL(`../todos/${files.get(name)}`, import.meta.url))
  return {
    name: 'palidle-sprites',
    generateBundle() {
      for (const name of files.keys()) this.emitFile({ type: 'asset', fileName: `__palidle/${name}.png`, source: readFileSync(pathOf(name)) })
    },
    configureServer(server) {
      server.middlewares.use('/__palidle', (req, res, next) => {
        const name = /^\/([a-z_]+)\.png$/.exec(req.url.split('?')[0])?.[1]
        if (!files.has(name)) return next()
        const file = createReadStream(pathOf(name))
        file.on('open', () => {
          res.setHeader('Content-Type', 'image/png')
          file.pipe(res)
        })
        file.on('error', () => {
          res.statusCode = 404
          res.end()
        })
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), palidleSprites()],
})

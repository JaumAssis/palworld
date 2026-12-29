import { createReadStream } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Os sprites do Palidle são confidenciais (ver .gitignore): ficam só em todos/, fora do Git e de
// public/. Este plugin os entrega apenas no `npm run dev`; no build ele nem existe.
function palidleSprites() {
  const spheres = ['pal', 'mega', 'giga', 'hyper', 'ultra', 'legendary', 'ultimate', 'exotic']
  const files = new Map([
    ...['lamball', 'cattiva', 'chikipi'].map((id) => [id, `${id}.png`]),
    ...['lamball', 'cattiva', 'chikipi'].map((id) => [`${id}_ko`, `desmaiados/${id}.png`]),
    ...['jogador', 'jogadora'].map((id) => [id, `Player/${id}.png`]),
    ...spheres.map((id) => [`${id}_sphere`, `spheres/${id}_sphere.png`]),
  ])
  return {
    name: 'palidle-sprites',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__palidle', (req, res, next) => {
        const name = /^\/([a-z_]+)\.png$/.exec(req.url.split('?')[0])?.[1]
        if (!files.has(name)) return next()
        const file = createReadStream(fileURLToPath(new URL(`../todos/${files.get(name)}`, import.meta.url)))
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

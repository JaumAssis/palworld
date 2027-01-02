import { copyFileSync, createReadStream, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { SPECIES } from './src/idle/species.js'
import { HUMANS } from './src/idle/humans.js'
import { PAL_SKIN_IDS } from './src/idle/palSkins.js'
import { PAGE, SITE } from './src/idle/page.js'

// Arquivos de public/ que vão para o site. Os outros são do jogo de cartas, que está desligado (veja src/App.jsx).
// Para religar o jogo de cartas, troque por: const PUBLIC_FILES = null, e o Vite volta a copiar a pasta inteira.
const PUBLIC_FILES = ['robots.txt', 'sitemap.xml', 'palidle-aba.png', 'palidle-icone-192.png', 'palidle-capa.png']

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
    // Os humanos: a folha vem de todos/; a do desmaio e a da aura foram geradas por scripts/palidle_people.py.
    ...Object.entries(HUMANS).flatMap(([id, { file, floor }]) => [
      [id, `npcs_inimigos/npcs_inimigos_pixel/${file}`],
      ...(floor[1] ? [[`${id}_ko`, `../frontend/src/idle/people/${id}_ko.png`]] : []),
      ...(floor[3] ? [[`${id}_predator`, `../frontend/src/idle/people/${id}_predator.png`]] : []),
    ]),
    // As skins de Pal, geradas por scripts/palidle_palskins.py: a folha comum, a do desmaio e as duas no tamanho do mapa.
    ...PAL_SKIN_IDS.flatMap((id) => ['', '_ko', '_map', '_ko_map'].map((part) => [`${id}${part}`, `../frontend/src/idle/palskins/${id}${part}.png`])),
    ...['jogador', 'jogadora'].map((id) => [id, `Player/${id}.png`]),
    ...spheres.map((id) => [`${id}_sphere`, `spheres/${id}_sphere.png`]),
  ])
  const pathOf = (name) => fileURLToPath(new URL(`../todos/${files.get(name)}`, import.meta.url))
  return {
    name: 'palidle-sprites',
    // Copia arquivo por arquivo, sem carregar todos na memória: a VM tem só 1 GB e o build travava nela.
    writeBundle({ dir }) {
      const folder = join(dir, '__palidle')
      mkdirSync(folder, { recursive: true })
      for (const name of files.keys()) copyFileSync(pathOf(name), join(folder, `${name}.png`))
      for (const name of PUBLIC_FILES ?? []) copyFileSync(fileURLToPath(new URL(`public/${name}`, import.meta.url)), join(dir, name))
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

// O WhatsApp e o Discord leem o HTML sem rodar o site. Por isso o build também grava idle/index.html: é o mesmo
// index.html, com o título, o texto e a imagem do Palidle. Na VM, quem o entrega é o Nginx (deploy/nginx-seguranca.conf).
export function idleHtml(html) {
  const { title, description } = PAGE.pt
  const { file, width, height, alt } = PAGE.cover
  const url = SITE + PAGE.path
  const swap = (text, pattern, value) => {
    if (!pattern.test(text)) throw new Error(`index.html mudou: não achei ${pattern} para montar a página do Palidle`)
    return text.replace(pattern, () => value)
  }
  const image = SITE + file
  const card = [
    ['property', 'og:site_name', 'Palidle'], ['property', 'og:locale', 'pt_BR'], ['property', 'og:image', image], ['property', 'og:image:type', 'image/png'],
    ['property', 'og:image:width', width], ['property', 'og:image:height', height], ['property', 'og:image:alt', alt], ['name', 'twitter:card', 'summary_large_image'],
  ].map(([kind, name, value]) => `    <meta ${kind}="${name}" content="${value}" />\n`).join('')
  const data = { '@context': 'https://schema.org', '@type': 'VideoGame', name: 'Palidle', url, image, description, gamePlatform: 'Web', offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' } }
  return [
    [/<title>[^<]*<\/title>/, `<title>${title}</title>`],
    [/<link rel="icon"[^\n]*/, `<link rel="icon" type="image/png" href="${PAGE.icon}" />\n    <link rel="apple-touch-icon" href="${PAGE.appIcon}" />`],
    [/<meta name="description"[^>]*>/, `<meta name="description" content="${description}" />`],
    [/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}" />`],
    [/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${title}" />`],
    [/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${description}" />`],
    [/<meta property="og:url"[^>]*>\n/, `<meta property="og:url" content="${url}" />\n${card}`],
    [/<script type="application\/ld\+json">[^]*?<\/script>/, `<script type="application/ld+json">${JSON.stringify(data)}</script>`],
  ].reduce((text, [pattern, value]) => swap(text, pattern, value), html)
}

function palidlePage() {
  return {
    name: 'palidle-page',
    apply: 'build',
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const page = idleHtml(String(bundle['index.html'].source))
        this.emitFile({ type: 'asset', fileName: 'idle/index.html', source: page })
        // O jogo de cartas está desligado e a / leva ao Palidle, então ela também se apresenta como Palidle.
        if (PUBLIC_FILES) bundle['index.html'].source = page
      },
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), palidleSprites(), palidlePage()],
  // Não calcula o tamanho compactado de cada arquivo no fim do build: era só informação e gastava memória.
  build: { reportCompressedSize: false, copyPublicDir: !PUBLIC_FILES },
})

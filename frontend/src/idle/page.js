// Como o Palidle se apresenta fora dele: na aba, nos buscadores e no cartão de um link enviado por mensagem.
// O jogo usa em usePageMeta.js e o build usa em vite.config.js, para montar o HTML da /idle.
export const SITE = 'https://paltcg.game-box.live'
export const PAGE = {
  path: '/idle',
  icon: '/palidle-aba.png', // o da aba; os grandes são palidle-icone.png e palidle-icone-192.png (scripts/palidle_icon.py)
  appIcon: '/palidle-icone-192.png', // o de quem põe o site na tela inicial do celular
  cover: { file: '/palidle-capa.png', width: 1200, height: 630, alt: 'O logo do Palidle e uma fila de Pals em um campo, com a frase: Seu Pal vai à luta. Você relaxa.' },
  pt: { title: 'Palidle: o jogo idle de Pals no navegador', description: 'Capture Pals, enfrente Líderes, entre em uma guilda e deixe o seu time caçar sozinho. De graça, no navegador, sem instalar nada.' },
  en: { title: 'Palidle: the Pal idle game in your browser', description: 'Catch Pals, take on Leaders, join a guild and let your team hunt on its own. Free, in your browser, nothing to install.' },
}

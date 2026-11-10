export default {
  intro: 'O **GameMaker** é um programa para criar jogos 2D: você desenha ou importa imagens, define comportamentos e testa o jogo dentro do próprio programa. É como um ateliê completo, com editor de imagens, editor de fases e área de código.\n\nO curso de Desenvolvimento de Jogos usa o GameMaker para praticar conceitos como objetos, eventos e salas.',
  requirements: [
    'Computador com Windows ou macOS (a página de download também lista uma opção para Ubuntu marcada como Beta; confira o estado atual no site oficial). Os requisitos mínimos de hardware não aparecem na página de download: confira a documentação oficial.',
    'Conta no site oficial do GameMaker: a página de download não informa se ela é exigida para baixar, mas o programa costuma pedir login ao abrir. Confira os termos atuais na página oficial.',
    'Internet para baixar o instalador.',
    'Espaço livre em disco e memória: veja os requisitos atuais na página oficial.'
  ],
  os: {
    windows: {
      note: 'Os nomes dos botões podem mudar. A página oferece uma versão LTS (suporte longo, a padrão) e uma Beta; para estudar, prefira a LTS.',
      steps: [
        { title: 'Abrir o site oficial', body: 'Acesse o site oficial gamemaker.io, confirme o domínio e o https, e abra a página de download.' },
        { title: 'Criar a conta', body: 'A página leva você à conta do GameMaker. Crie a conta com uma senha única, guardada em um gerenciador de senhas, e ative a verificação em dois fatores se houver. Use um e-mail que você controle.' },
        { title: 'Baixar o instalador', body: 'Clique no download para Windows, na versão LTS.' },
        { title: 'Instalar', body: 'Abra o instalador baixado (um arquivo executável) e siga o assistente. Se o Windows perguntar se confia no programa, confira o nome do editor.' },
        { title: 'Entrar e abrir', body: 'Abra o GameMaker e entre com sua conta. Você deve ver uma tela inicial com opções para criar um projeto novo.' }
      ]
    },
    macos: {
      steps: [
        { title: 'Abrir o site oficial', body: 'Acesse gamemaker.io, confirme o domínio e o https, e abra a página de download.' },
        { title: 'Baixar para Mac', body: 'Escolha o download para Mac, na versão LTS. Crie ou use sua conta do GameMaker para entrar no programa.' },
        { title: 'Instalar', body: 'O download para Mac é um instalador (arquivo de pacote). Abra-o e siga o assistente; o macOS pode pedir a senha do seu usuário para concluir. Se algo diferente aparecer, siga a página oficial.' },
        { title: 'Primeira abertura', body: 'O macOS pode avisar que o aplicativo veio da internet; confirme apenas se o download veio do site oficial. Depois, entre com sua conta.' }
      ]
    }
  },
  verify: { body: 'Abra o GameMaker e entre com a conta. Crie um projeto de teste vazio.', code: 'Botão de novo projeto na tela inicial (o nome exato pode variar)', expected: 'O editor abre com uma área de recursos (assets) de um lado e um espaço de trabalho no centro.' },
  firstSteps: [
    { title: 'Criar o projeto e a sala', body: 'Crie um projeto novo. Uma sala (room) é a fase, a área onde o jogo acontece. Abra a sala inicial do projeto.' },
    { title: 'Criar um sprite', body: 'Sprite é a imagem de um personagem ou objeto. Crie um sprite novo no painel de recursos e desenhe um quadrado simples, ou importe uma imagem SUA ou com licença livre.' },
    { title: 'Criar um objeto com eventos', body: 'Objeto é o "ator" do jogo e usa um sprite. Nele, o evento Create roda uma vez quando o objeto nasce, o Step roda a cada quadro e o Draw desenha na tela. Crie um objeto, associe o sprite e, no evento Step, adicione o código abaixo para ele andar para a direita.', code: 'x += 1;' },
    { title: 'Colocar na sala e testar', body: 'Arraste o objeto para a sala e use o botão de executar (teste) na barra de ferramentas. Uma janela abre com o seu jogo rodando. Salve o projeto com frequência.' }
  ],
  troubleshooting: [
    { problem: 'O download não aparece para o meu sistema.', fix: 'Confira na página oficial quais sistemas têm download. Para Linux, a página lista só Ubuntu como Beta; confira o estado atual.' },
    { problem: 'Não consigo entrar com a conta.', fix: 'Confira e-mail e senha, use a recuperação de senha do site oficial e verifique sua conexão com a internet.' },
    { problem: 'O jogo não abre ao clicar em executar.', fix: 'Leia a mensagem na janela de saída do GameMaker: ela indica o erro. Confira se há um objeto colocado na sala.' },
    { problem: 'O antivírus bloqueia o instalador.', fix: 'Confirme que baixou do site oficial. Se persistir, consulte o suporte oficial. Não desative o antivírus por conta própria.' },
    { problem: 'Perdi o progresso do projeto.', fix: 'Faça cópias do projeto em outra pasta ou disco com frequência e salve sempre antes de testar.' }
  ],
  safety: [
    'Versões Beta podem corromper projetos: faça backup antes de abrir um projeto em Beta (recomendação da página oficial). Baixe o GameMaker apenas do site oficial. Nunca use "cracks", ativadores ou instaladores de sites não oficiais: eles podem conter vírus.',
    'Ao criar a conta, use senha única e verificação em dois fatores, se houver. Não compartilhe a conta.',
    'Assets de terceiros (imagens, sons) têm licença. Confira se o uso é permitido antes de usar ou publicar.',
    'Projetos baixados de desconhecidos podem conter código malicioso; abra só projetos de fontes de confiança e leia o código.',
    'A licença gratuita é para uso não comercial. Confira os termos atuais na página oficial antes de publicar ou vender um jogo.'
  ],
  links: [
    { label: 'Página oficial de download do GameMaker', url: 'https://gamemaker.io/en/download' },
    { label: 'Página oficial de planos e licenças do GameMaker', url: 'https://gamemaker.io/en/get' }
  ]
}

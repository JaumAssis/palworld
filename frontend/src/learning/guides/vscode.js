export default {
  intro: 'O **Visual Studio Code** (VS Code) é um editor de código gratuito da Microsoft. Pense nele como um "caderno inteligente" para programadores: ele colore o código, aponta erros de digitação, mostra os arquivos do projeto em uma barra lateral e tem um terminal embutido. Ele funciona no Windows, no macOS e no Linux.\n\nVários cursos usam o VS Code (Python, Node.js, frameworks frontend, PHP, C#, infraestrutura como código e outros) porque ele é leve e ganha funções novas por meio de **extensões** (pequenos programas que você instala dentro dele, como a de Python ou a de Docker).\n\nNeste guia você instala o VS Code a partir do site oficial, abre uma pasta de estudos, usa o terminal integrado e aprende a instalar extensões com cuidado, porque cada extensão é um programa com acesso aos seus arquivos.',
  requirements: [
    'Windows, macOS ou Linux atualizado (confira os requisitos atuais na página oficial de instalação do seu sistema)',
    'Conexão com a internet para baixar o instalador e as extensões',
    'No Windows, a instalação "de usuário" não exige administrador; a instalação "de sistema" exige',
    'Uma pasta de estudos criada por você (por exemplo, "estudos")'
  ],
  os: {
    windows: {
      note: 'O nome exato dos botões e das telas do instalador pode variar entre versões. Baixe sempre do domínio oficial code.visualstudio.com.',
      steps: [
        { title: 'Abrir o site oficial', body: 'No navegador, acesse **code.visualstudio.com** (confira o endereço e o cadeado de https) e escolha o download para Windows. Evite sites que oferecem "VS Code grátis" por outros domínios.' },
        { title: 'Escolher o tipo de instalador', body: 'A documentação oficial recomenda o instalador **User** (de usuário): ele não pede administrador e atualiza com mais facilidade. O instalador **System** instala para todos os usuários e exige administrador.' },
        { title: 'Conferir o arquivo baixado', body: 'Antes de abrir, clique com o botão direito no instalador, vá em Propriedades e veja a aba **Assinaturas digitais**: o assinante deve ser a Microsoft (a documentação do VS Code não detalha essa checagem, mas ela é uma conferência extra útil). Se não houver assinatura, apague o arquivo e baixe de novo do site oficial.' },
        { title: 'Executar o instalador', body: 'Dê dois cliques no arquivo, aceite os termos e siga avançando. Você verá uma lista de tarefas adicionais com caixas de seleção.' },
        { title: 'Marcar a opção do PATH', body: 'Deixe marcada a opção de **adicionar ao PATH**. O PATH é a lista de lugares onde o terminal procura programas; com isso você poderá abrir o VS Code digitando **code .** no terminal. Outras opções de menu de contexto ou associação de arquivos são de conveniência; marque só o que quiser.' },
        { title: 'Concluir e abrir', body: 'Clique em Instalar e depois em Concluir. O VS Code abre com uma tela de boas-vindas. Se a opção de Copilot CLI aparecer, ela é opcional e fora do escopo dos cursos.' },
        { title: 'Reabrir o terminal', body: 'Para que o PATH novo valha, feche e abra de novo o terminal (PowerShell). Depois disso o comando **code** passa a funcionar.' }
      ]
    },
    macos: {
      steps: [
        { title: 'Baixar do site oficial', body: 'Acesse **code.visualstudio.com** (confira o endereço e o https) e baixe a versão para macOS. A página oficial manda abrir um arquivo **.dmg** (imagem de disco); o formato pode mudar, então siga a página oficial.' },
        { title: 'Instalar o aplicativo', body: 'Abra o arquivo baixado e arraste **Visual Studio Code** para a pasta **Aplicativos**. Depois abra o VS Code pela pasta Aplicativos ou pelo Spotlight.' },
        { title: 'Aceitar o aviso de segurança', body: 'Na primeira abertura, o macOS pergunta se você quer abrir um aplicativo baixado da internet. Se o arquivo veio do site oficial, confirme em Abrir.' },
        { title: 'Instalar o comando code', body: 'Dentro do VS Code, abra a Paleta de Comandos com **Cmd+Shift+P** e procure por **Shell Command: Install code command in PATH** (o texto exato pode incluir a menção a "copilot"). Se aparecer a pergunta sobre o Copilot CLI, pode responder Não.' },
        { title: 'Reabrir o terminal', body: 'Feche e abra o Terminal. Agora **code .** abre a pasta atual no VS Code.' }
      ]
    },
    linux: {
      note: 'O caminho abaixo é para Debian/Ubuntu e derivadas. Fedora, RHEL, openSUSE e outras usam repositórios próprios da Microsoft; veja a página oficial de instalação para Linux.',
      steps: [
        { title: 'Baixar o pacote .deb oficial', body: 'No navegador, acesse **code.visualstudio.com**, escolha o download para Linux e baixe o arquivo **.deb** (confira o endereço e o https).' },
        { title: 'Instalar com o apt', body: 'No terminal, vá até a pasta onde o arquivo foi salvo (normalmente Downloads) e instale com o apt. O **sudo** é necessário porque a instalação mexe no sistema todo. Troque o nome do arquivo pelo nome real que você baixou.', code: 'cd ~/Downloads\nsudo apt install ./<ARQUIVO-BAIXADO>.deb' },
        { title: 'Entender o repositório da Microsoft', body: 'Segundo a documentação oficial, o pacote oferece adicionar o repositório e a chave de assinatura da Microsoft, para que as atualizações do VS Code venham pelo gerenciador de pacotes do sistema. Aceitar é o comportamento esperado.' },
        { title: 'Abrir o VS Code', body: 'Procure por "Visual Studio Code" no menu de aplicativos ou digite **code** no terminal.' },
        { title: 'Alternativa: pacote snap', body: 'A documentação oficial também descreve a instalação via snap, que atualiza sozinho, caso a sua distribuição ofereça o snap. Use apenas um método, para não duplicar a instalação.', code: 'sudo snap install --classic code' }
      ]
    }
  },
  verify: {
    body: 'Abra um terminal novo e peça a versão do VS Code. Depois digite code . dentro da sua pasta de estudos para abrir a pasta no editor.',
    code: 'code --version',
    expected: 'Mostra um número de versão (e algumas linhas de identificação) e volta ao prompt. Com code . a janela do VS Code abre na pasta atual.'
  },
  firstSteps: [
    {
      title: 'Abrir uma pasta e confiar nela (ou não)',
      body: 'No terminal, crie uma pasta, entre nela e abra no VS Code. Na primeira vez o VS Code pergunta se você **confia nos autores** dos arquivos da pasta (Workspace Trust). Para a sua própria pasta de estudos, pode confiar. Para pastas baixadas de desconhecidos, prefira o **Modo restrito**, que bloqueia terminal, tarefas, depuração e algumas extensões.',
      code: 'mkdir estudos\ncd estudos\ncode .'
    },
    {
      title: 'Criar e salvar um arquivo',
      body: 'No painel Explorer (barra lateral esquerda), clique no ícone de novo arquivo, dê o nome **ola.txt**, escreva uma frase e salve com **Ctrl+S** (Cmd+S no macOS). Para salvar automaticamente, use o menu **File > Auto Save**; o ponto cinza na aba some quando o arquivo está salvo.'
    },
    {
      title: 'Usar o terminal integrado',
      body: 'Abra o terminal dentro do editor com **Ctrl** mais a tecla da crase (acento grave, ao lado do 1 em muitos teclados) ou pelo menu Terminal > New Terminal. Ele já abre na pasta do projeto. O botão de seta ao lado do + permite escolher outro shell (PowerShell, Git Bash, WSL...). O terminal só abre em pastas confiáveis.'
    },
    {
      title: 'Instalar uma extensão com cuidado',
      body: 'Abra a visão de Extensões (ícone de quadradinhos na barra lateral, ou **Ctrl+Shift+X**), busque pelo nome, abra a página da extensão e confira antes de instalar: o **publicador** (para extensões de Python, procure o publicador Microsoft), o ID no formato publicador.extensão, o número de instalações, as avaliações e o README. Só então clique em Instalar. Se o VS Code mostrar um aviso de confiança no publicador, leia antes de aceitar.'
    }
  ],
  troubleshooting: [
    { problem: 'O comando code não é reconhecido no terminal', fix: 'No Windows, feche e abra o terminal depois da instalação; se persistir, rode o instalador de novo e marque a opção de adicionar ao PATH. No macOS, use a Paleta de Comandos (Cmd+Shift+P) e instale o comando code no PATH. No Linux, confira se a instalação terminou sem erros.' },
    { problem: 'O terminal integrado não abre e aparece um aviso de confiança', fix: 'A pasta está em Modo restrito. Se a pasta é sua e você sabe o que há nela, use o banner ou o comando "Workspaces: Manage Workspace Trust" para confiar. Se veio de terceiros, abra primeiro os arquivos em modo restrito e leia o que há ali.' },
    { problem: 'O macOS diz que o aplicativo não pode ser aberto', fix: 'Confirme que o arquivo veio do site oficial. Abra o aplicativo a partir da pasta Aplicativos, e se o macOS pedir confirmação, use a opção de abrir mesmo assim. Não desative as proteções do sistema em geral.' },
    { problem: 'No Linux, o apt reclama de dependências ou "arquivo não encontrado"', fix: 'Confira que você está na pasta onde o .deb foi salvo e que o nome do arquivo está igual ao baixado. Use **sudo apt install ./arquivo.deb** (com o ./ no começo) e rode **sudo apt update** antes.' },
    { problem: 'Uma extensão não aparece, trava ou não ativa', fix: 'Reinicie o VS Code, confira se a pasta é confiável e veja a aba de detalhes da extensão para requisitos. Em janelas remotas (WSL, SSH, contêineres), as extensões precisam ser instaladas também no ambiente remoto, pois elas não são sincronizadas automaticamente.' }
  ],
  safety: [
    'Extensões têm as mesmas permissões que o próprio VS Code: podem ler e alterar arquivos que você abrir. Instale só de publicadores que você conhece, leia a página da extensão e remova as que não usa mais. Evite instalar extensões duvidosas em computadores com dados pessoais de terceiros.',
    'Workspace Trust: abra pastas desconhecidas em Modo restrito e só confie quando tiver conferido o conteúdo. Confiar em uma pasta pai vale para todas as subpastas dela.',
    'Telemetria: o VS Code envia dados de uso para a Microsoft. Para reduzir, abra as Configurações, procure por **telemetry.telemetryLevel** e escolha **off** (ou **error**/**crash** para enviar menos). Ver os eventos enviados é possível com o comando "Developer: Show Telemetry". A configuração não apaga dados já enviados e não controla a telemetria própria de cada extensão: leia a documentação das extensões que usar.',
    'Baixe apenas do site oficial. Não use versões "crackeadas", espelhos de download ou instaladores recebidos por mensagem.',
    'Nunca escreva senhas, tokens ou chaves dentro dos arquivos do projeto: eles podem ser enviados ao GitHub sem querer. Use variáveis de ambiente e um arquivo .gitignore.'
  ],
  links: [
    { label: 'VS Code no Windows (instalação)', url: 'https://code.visualstudio.com/docs/setup/windows' },
    { label: 'VS Code no macOS (instalação)', url: 'https://code.visualstudio.com/docs/setup/mac' },
    { label: 'VS Code no Linux (instalação)', url: 'https://code.visualstudio.com/docs/setup/linux' },
    { label: 'Workspace Trust (Confiança no espaço de trabalho)', url: 'https://code.visualstudio.com/docs/editing/workspaces/workspace-trust' },
    { label: 'Extensões do VS Code (Marketplace e segurança)', url: 'https://code.visualstudio.com/docs/configure/extensions/extension-marketplace' },
    { label: 'Telemetria do VS Code', url: 'https://code.visualstudio.com/docs/configure/telemetry' }
  ]
}

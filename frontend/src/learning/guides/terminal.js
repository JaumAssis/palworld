export default {
  intro: 'O **terminal** é uma janela onde você controla o computador escrevendo comandos em vez de clicar. Pense nele como uma conversa por mensagem com o sistema: você escreve um pedido ("mostre os arquivos desta pasta"), aperta Enter e ele responde com texto. O programa que entende o que você escreve se chama **shell** (PowerShell, bash, zsh...).\n\nOs cursos usam o terminal porque quase toda ferramenta de programação (Python, Git, Docker, Node.js, Linux, nuvem...) é instalada e usada por comandos. Digitar comandos também é repetível: você consegue copiar a mesma receita e ela funciona do mesmo jeito em outro computador.\n\nNeste guia você aprende a abrir o terminal no seu sistema, a se movimentar entre pastas, a ler mensagens de erro e, principalmente, a só executar o que entende.',
  requirements: [
    'Windows, macOS ou Linux (o terminal já vem instalado em todos eles; nada para baixar)',
    'Um teclado e paciência: errar um comando é normal e quase sempre inofensivo',
    'Uma pasta de estudos sua, de preferência sem dados pessoais importantes, para treinar'
  ],
  os: {
    windows: {
      note: 'No Windows existem três "terminais" diferentes. Os cursos usam o PowerShell, aberto de preferência dentro do Windows Terminal (o aplicativo que hospeda abas de terminal). Os nomes exatos dos menus podem variar entre versões do Windows.',
      steps: [
        { title: 'Abrir o terminal', body: 'Clique no menu Iniciar e digite **Terminal**. Se o aplicativo "Terminal" (Windows Terminal) aparecer, abra-o; ele inicia por padrão com o PowerShell. Se não existir no seu Windows, procure por **PowerShell** no menu Iniciar ou instale o Windows Terminal pela Microsoft Store.' },
        { title: 'Entender o prompt', body: 'Você verá uma linha como **PS C:\\Users\\SeuNome>**. É o "prompt": mostra o shell (PS = PowerShell) e a pasta onde você está agora. O cursor piscando espera você digitar.' },
        { title: 'Saber em que pasta você está', body: 'Digite o comando abaixo e aperte Enter. Ele mostra o caminho da pasta atual (**pwd** quer dizer "print working directory").', code: 'pwd' },
        { title: 'Listar o conteúdo da pasta', body: 'O comando abaixo lista arquivos e pastas do lugar onde você está. No PowerShell, **ls** é um apelido (alias) do comando original **Get-ChildItem**; **dir** também funciona.', code: 'ls' },
        { title: 'Criar uma pasta de estudos e entrar nela', body: 'Crie uma pasta, entre nela e confirme onde está. Use sempre nomes sem acentos e sem espaços nas pastas de estudo; evita problemas com várias ferramentas.', code: 'mkdir estudos\ncd estudos\npwd' },
        { title: 'Voltar uma pasta', body: 'Use **cd ..** (dois pontos) para subir um nível. Use **cd ~** para ir à sua pasta pessoal. Aperte **Tab** depois de digitar o começo de um nome para o terminal completar sozinho.', code: 'cd ..' },
        { title: 'Copiar e colar', body: 'No Windows Terminal, copie com **Ctrl+C** quando houver texto selecionado e cole com **Ctrl+V** (ou clique com o botão direito). Atenção: **Ctrl+C sem seleção interrompe o programa em execução**, é o "cancelar".' },
        { title: 'Usar o histórico e cancelar', body: 'A seta para cima traz os comandos que você já digitou, e você pode editar antes de apertar Enter. Se um comando travar ou rodar sem parar, aperte **Ctrl+C** para interrompê-lo. Para limpar a tela use **cls**.', code: 'cls' },
        { title: 'Conhecer os outros dois terminais do Windows', body: 'O **Prompt de Comando** (cmd) é o terminal antigo do Windows, com comandos próprios (por exemplo, **dir** e **type**). O **Windows PowerShell** e o **PowerShell** mais novo são mais modernos. Os cursos usam PowerShell ou bash; quando um curso mostrar comandos Linux (bash), use o WSL (veja o guia de WSL) ou o terminal do próprio curso.' }
      ]
    },
    macos: {
      note: 'No macOS o terminal é o aplicativo **Terminal**, que usa o shell zsh por padrão nas versões atuais. Os comandos básicos são os mesmos do Linux.',
      steps: [
        { title: 'Abrir o Terminal', body: 'Clique no ícone de busca (Spotlight) na barra de menus, digite **Terminal** e abra o aplicativo. Outro caminho: no Finder, abra Aplicativos, depois Utilitários, e dê dois cliques em Terminal.' },
        { title: 'Entender o prompt', body: 'Você verá uma linha com seu usuário, o nome do computador e a pasta atual, terminando em **%**. O cursor piscando espera o seu comando.' },
        { title: 'Saber em que pasta você está', body: 'O comando **pwd** ("print working directory") mostra o caminho da pasta atual. Quando o Terminal abre, você começa na sua pasta pessoal.', code: 'pwd' },
        { title: 'Listar o conteúdo da pasta', body: 'O comando **ls** lista arquivos e pastas. Com **ls -a** aparecem também os arquivos ocultos (que começam com ponto).', code: 'ls' },
        { title: 'Criar uma pasta de estudos e entrar nela', body: 'Crie a pasta, entre nela e confirme onde está. Prefira nomes sem acentos e sem espaços.', code: 'mkdir estudos\ncd estudos\npwd' },
        { title: 'Voltar uma pasta', body: 'Use **cd ..** para subir um nível e **cd** sozinho para voltar à pasta pessoal. A tecla **Tab** completa nomes de pastas e arquivos.', code: 'cd ..' },
        { title: 'Copiar, colar e cancelar', body: 'No Terminal do macOS você copia com **Cmd+C** e cola com **Cmd+V**. Para interromper um programa em execução use **Control+C** (a tecla Control, não a Cmd). A seta para cima traz comandos anteriores.' },
        { title: 'Limpar a tela', body: 'O comando abaixo limpa a tela do terminal.', code: 'clear' }
      ]
    },
    linux: {
      note: 'Os exemplos servem para Debian/Ubuntu e a maioria das distribuições, que usam o shell bash. Outras distribuições podem ter outro gerenciador de pacotes, mas os comandos de navegação são os mesmos.',
      steps: [
        { title: 'Abrir o terminal', body: 'Na maioria das distribuições o atalho é **Ctrl+Alt+T**. Você também pode procurar por "Terminal" no menu de aplicativos.' },
        { title: 'Entender o prompt', body: 'Você verá algo como **usuario@computador:~$**. O **~** significa "sua pasta pessoal" e o **$** indica que o terminal espera um comando.' },
        { title: 'Saber em que pasta você está', body: 'O comando **pwd** ("print working directory") mostra o caminho completo da pasta atual.', code: 'pwd' },
        { title: 'Listar o conteúdo da pasta', body: 'O comando **ls** lista arquivos e pastas. Com **ls -a** aparecem também os ocultos (começam com ponto).', code: 'ls' },
        { title: 'Criar uma pasta de estudos e entrar nela', body: 'Crie a pasta, entre nela e confirme onde está. Prefira nomes sem acentos e sem espaços.', code: 'mkdir estudos\ncd estudos\npwd' },
        { title: 'Voltar uma pasta', body: 'Use **cd ..** para subir um nível e **cd** sozinho para voltar à sua pasta pessoal. A tecla **Tab** completa nomes automaticamente.', code: 'cd ..' },
        { title: 'Copiar, colar e cancelar', body: 'No terminal do Linux, copiar e colar costuma ser **Ctrl+Shift+C** e **Ctrl+Shift+V** (o Ctrl+C sozinho cancela o programa em execução). A seta para cima traz os comandos anteriores.' },
        { title: 'Entender o sudo', body: 'Alguns comandos precisam de privilégio de administrador e começam com **sudo** ("executar como superusuário"). Ele pede a sua senha, que não aparece enquanto você digita. Use sudo só quando o guia explicar por quê, pois ele pode alterar o sistema todo.' }
      ]
    }
  },
  verify: {
    body: 'Abra o terminal e digite o comando abaixo, que apenas mostra a pasta onde você está. Depois liste o conteúdo da pasta com ls.',
    code: 'pwd',
    expected: 'Mostra o caminho completo da pasta atual (por exemplo, a sua pasta pessoal) e, logo depois, o prompt volta a esperar um novo comando.'
  },
  firstSteps: [
    {
      title: 'Seu primeiro "Olá, mundo" no terminal',
      body: 'O comando **echo** escreve na tela o texto que você pedir. Digite e aperte Enter; funciona em PowerShell, bash e zsh.',
      code: 'echo "Ola, mundo"'
    },
    {
      title: 'Criar uma pasta, entrar e voltar',
      body: 'Treine o ciclo de navegação: crie, entre, veja onde está e volte. Repita até ficar natural.',
      code: 'mkdir treino\ncd treino\npwd\ncd ..\nls'
    },
    {
      title: 'Ler um erro sem medo',
      body: 'Digite um comando que não existe de propósito, por exemplo **comandoquenaoexiste**. O terminal responde com uma mensagem de erro dizendo que não encontrou o comando. Leia a primeira linha: ela geralmente diz o que deu errado e em qual parte do que você digitou. Erros de digitação (letra faltando, espaço no lugar errado) são a causa mais comum.'
    }
  ],
  troubleshooting: [
    { problem: 'Mensagem "comando não encontrado" ou "is not recognized as the name of a cmdlet"', fix: 'Confira a digitação (maiúsculas importam no Linux e no macOS) e se a ferramenta realmente está instalada. Se acabou de instalar algo, feche e abra o terminal de novo para ele enxergar a mudança.' },
    { problem: 'Digitei a senha (sudo) e nada aparece na tela', fix: 'É normal: por segurança o terminal não mostra a senha enquanto você digita. Digite normalmente e aperte Enter.' },
    { problem: 'O terminal parece travado ou rodando sem parar', fix: 'Aperte **Ctrl+C** para interromper o programa em execução. No macOS, é a tecla Control, não a Cmd.' },
    { problem: 'Erro de pasta não encontrada ao usar cd', fix: 'Use **pwd** para ver onde você está e **ls** para ver os nomes disponíveis. Nomes com espaço precisam estar entre aspas, e no Linux e macOS maiúsculas e minúsculas fazem diferença. Pastas sem espaços e sem acentos evitam o problema.' },
    { problem: 'Um comando do curso (Linux) não funciona no PowerShell, ou o contrário', fix: 'PowerShell, Prompt de Comando e bash têm comandos diferentes. Veja qual terminal o exemplo do curso assume. No Windows, use o WSL (guia próprio) quando o curso pedir comandos Linux.' },
    { problem: 'Colei um comando e apareceu um erro com várias linhas', fix: 'Não tente colar de novo e de novo. Leia a primeira linha do erro, confira se copiou o comando inteiro (sem texto a mais) e, se não entender, pergunte antes de rodar variações.' }
  ],
  safety: [
    'Nunca cole no terminal um comando que você não entende, mesmo vindo de um tutorial, fórum ou chat. Um comando pode apagar arquivos, instalar programas ou enviar dados para fora. Pergunte, pesquise na documentação oficial ou teste em uma pasta de treino.',
    'Evite colar comandos que baixam e executam um script da internet em uma só linha. O caminho mais seguro é baixar o arquivo, ler o conteúdo e só depois executar.',
    'Desconfie de **sudo** (Linux/macOS) e de janelas "Executar como administrador" (Windows): use só quando o guia explicar o motivo, porque elas dão poder total ao comando.',
    'Nunca escreva senhas, tokens ou chaves dentro de comandos que ficarão no histórico do terminal ou em prints compartilhados. Use sempre placeholders ao pedir ajuda.',
    'Antes de apagar algo, confira a pasta atual com **pwd** e **ls**. Comandos de apagar não costumam ter lixeira.'
  ],
  links: [
    { label: 'Windows Terminal: instalação e uso (Microsoft)', url: 'https://learn.microsoft.com/en-us/windows/terminal/install' },
    { label: 'O que é o PowerShell (Microsoft)', url: 'https://learn.microsoft.com/en-us/powershell/scripting/overview' },
    { label: 'Apelidos de comandos Unix no PowerShell (Microsoft)', url: 'https://learn.microsoft.com/en-us/powershell/scripting/learn/shell/using-aliases?view=powershell-7.4' },
    { label: 'Abrir o Terminal no Mac (Apple)', url: 'https://support.apple.com/guide/terminal/open-or-quit-terminal-apd5265185d-f365-44cb-8b09-71a064a42125/mac' },
    { label: 'Linha de comando para iniciantes (Ubuntu)', url: 'https://ubuntu.com/tutorials/command-line-for-beginners' }
  ]
}

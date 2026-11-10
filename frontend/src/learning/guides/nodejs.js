export default {
  intro: 'Node.js permite executar JavaScript fora do navegador, direto no seu computador ou em um servidor. É com ele que se criam servidores web e ferramentas de linha de comando, e é ele que roda as ferramentas dos projetos de frontend (React, Vue, Angular). Os cursos de Node.js e de Frameworks Frontend precisam dele.\n\nJunto com o Node vem o **npm**, o gerenciador de pacotes: um programa que baixa e instala bibliotecas prontas para o seu projeto, como uma loja de peças. Cada projeto Node tem um arquivo `package.json`, que lista o nome do projeto e as bibliotecas que ele usa.\n\nUsaremos o **terminal**, a janela em que você digita comandos: PowerShell no Windows, Terminal no macOS e no Linux.',
  requirements: [
    'Windows, macOS ou Linux (confira os sistemas suportados na página oficial de download)',
    'Conexão com a internet para baixar o instalador e os pacotes',
    'Espaço livre em disco para o Node e para a pasta `node_modules` dos projetos (pode crescer bastante)',
    'Permissão para instalar programas (no macOS e Windows o instalador pode pedir confirmação de administrador)'
  ],
  os: {
    windows: {
      note: 'Na página oficial você escolhe sistema e método de instalação; o nome exato dos botões pode variar. Escolha sempre a versão LTS (suporte de longo prazo), que a página recomenda.',
      steps: [
        { title: 'Abrir o site oficial', body: 'No navegador, digite você mesmo `nodejs.org` e abra a página de download. Confira o domínio e o https. Não baixe de sites de terceiros.' },
        { title: 'Escolher a versão LTS', body: 'A página destaca a versão **LTS** (Long Term Support, suporte de longo prazo), a recomendada para estudo e trabalho. Evite versões marcadas como EOL (fim de vida), que não recebem mais correções de segurança.' },
        { title: 'Baixar o instalador do Windows', body: 'Selecione Windows e o instalador da arquitetura do seu computador (a maioria é 64 bits). A página também explica como conferir o checksum assinado do arquivo, para quem quiser verificar a integridade.' },
        { title: 'Executar o instalador', body: 'Dê dois cliques no arquivo e siga o assistente com as opções padrão. Mantenha marcada a opção de adicionar o Node ao **PATH** (lista de pastas onde o Windows procura comandos); sem isso o comando `node` não funciona no terminal.' },
        { title: 'Abrir um terminal novo', body: 'Aperte a tecla Windows, digite `PowerShell` e abra o Windows PowerShell. Sempre abra uma janela nova depois de instalar, para o PATH atualizar.' },
        { title: 'Alternativa: gerenciador de versões', body: 'Quem precisa alternar entre versões do Node pode usar um gerenciador de versões. A documentação do npm cita opções para Windows (como o nvm-windows e o nodist); siga a documentação oficial de cada projeto. Para quem está começando, o instalador oficial basta.' }
      ]
    },
    macos: {
      note: 'Escolha sempre a versão LTS. A documentação do npm recomenda um gerenciador de versões (como o nvm) para evitar problemas de permissão, mas o instalador oficial funciona para começar.',
      steps: [
        { title: 'Abrir o site oficial', body: 'No navegador, digite você mesmo `nodejs.org` e abra a página de download. Confira o domínio e o https.' },
        { title: 'Baixar o instalador LTS', body: 'Escolha macOS e a versão **LTS** (suporte de longo prazo), que a página recomenda. Baixe o instalador `.pkg` correspondente ao seu Mac (chip Apple ou Intel).' },
        { title: 'Executar o instalador', body: 'Abra o `.pkg` e siga o assistente. O macOS pode pedir a senha de administrador para instalar.' },
        { title: 'Abrir o Terminal', body: 'Aperte Command + Espaço, digite `Terminal` e aperte Enter. Abra uma janela nova depois de instalar.' },
        { title: 'Alternativa com nvm: baixar o script', body: 'O **nvm** (Node Version Manager) instala e troca versões do Node dentro da sua pasta de usuário. O guia dele indica instalar com um script via `curl` e `bash`, o que executa código baixado da internet. Por cautela, faça em etapas: primeiro baixe o script para um arquivo. Use o endereço exato do `install.sh` da página oficial do projeto no GitHub (`nvm-sh/nvm`), na versão indicada no README dele.', code: 'curl -o instalar-nvm.sh <URL-do-install.sh-indicada-no-README-do-nvm>' },
        { title: 'Alternativa com nvm: ler e executar', body: 'Abra o arquivo baixado em um editor e leia o que ele faz (ele clona o projeto em `~/.nvm` e adiciona linhas ao arquivo de perfil do seu shell, como `~/.zshrc`). Só então execute. Depois feche e reabra o terminal.', code: `less instalar-nvm.sh
bash instalar-nvm.sh` },
        { title: 'Alternativa com nvm: instalar o Node LTS', body: 'Confirme que o nvm existe com `command -v nvm` (deve mostrar `nvm`). Depois instale e use a versão LTS mais recente.', code: `command -v nvm
nvm install --lts
nvm use --lts` }
      ]
    },
    linux: {
      note: 'Os passos usam o nvm, que funciona em Linux sem sudo. Outras opções (pacotes da distribuição, NodeSource, binários) estão na documentação oficial do Node e do npm.',
      steps: [
        { title: 'Abrir o terminal', body: 'Procure por "Terminal" no menu de aplicativos. Os passos servem para Debian, Ubuntu e derivados; outras distribuições também aceitam o nvm.' },
        { title: 'Garantir que o curl existe', body: 'Para baixar o script do nvm você precisa do `curl`. O `sudo` executa o comando como administrador e pede sua senha; aqui é necessário porque instala um programa do sistema. Se o `curl` já estiver instalado, nada muda.', code: 'sudo apt install curl' },
        { title: 'Baixar o script do nvm para um arquivo', body: 'O **nvm** instala e troca versões do Node na sua pasta de usuário, sem `sudo`. O guia dele sugere `curl ... | bash`, que executa direto um código baixado. Por cautela, baixe para um arquivo. Use o endereço exato do `install.sh` da página oficial do projeto no GitHub (`nvm-sh/nvm`), na versão indicada no README.', code: 'curl -o instalar-nvm.sh <URL-do-install.sh-indicada-no-README-do-nvm>' },
        { title: 'Ler o script', body: 'Abra o arquivo e leia o que ele faz. Ele clona o projeto em `~/.nvm` e adiciona linhas ao arquivo de perfil do seu shell (como `~/.bashrc`). Se algo parecer estranho, não execute.', code: 'less instalar-nvm.sh' },
        { title: 'Executar o script', body: 'Se estiver de acordo com o conteúdo, execute. Depois feche o terminal e abra outro (ou carregue o seu arquivo de perfil), senão aparece "nvm: command not found".', code: 'bash instalar-nvm.sh' },
        { title: 'Conferir o nvm e instalar o Node LTS', body: 'O primeiro comando deve mostrar `nvm`. Depois instale e use a versão LTS (suporte de longo prazo) mais recente.', code: `command -v nvm
nvm install --lts
nvm use --lts` },
        { title: 'Alternativa: instalador oficial', body: 'Na página de download do `nodejs.org` também há binários para Linux. A documentação do npm recomenda o NodeSource para quem não usa um gerenciador de versões; siga a documentação deles para sua distribuição.' }
      ]
    }
  },
  verify: {
    body: 'Em um terminal novo, peça a versão do Node e do npm. Os dois comandos devem funcionar.',
    code: `node --version
npm --version`,
    expected: 'cada comando mostra um número de versão, sem mensagem de erro'
  },
  firstSteps: [
    { title: 'Criar um projeto', body: 'Crie uma pasta e inicie o projeto. O `npm init` faz perguntas; com `--yes` ele aceita os valores padrão e cria o `package.json`. Abra o arquivo para ver o que há nele. O campo `author` pode ter e-mail pessoal: deixe vazio ou fictício se for publicar.', code: `mkdir meu-projeto-node
cd meu-projeto-node
npm init --yes` },
    { title: 'Escrever e executar um script', body: 'Crie um arquivo `ola.js` com o conteúdo abaixo e rode com `node ola.js`. O texto deve aparecer no terminal.', code: `console.log("Olá, Node.js!");` },
    { title: 'Instalar um pacote', body: 'Instale uma biblioteca de exemplo. O npm cria a pasta `node_modules` (os arquivos do pacote), registra o pacote em `dependencies` no `package.json` e cria o `package-lock.json`.', code: 'npm install lodash' },
    { title: 'Ignorar node_modules no Git', body: 'A pasta `node_modules` é grande e pode ser recriada a qualquer momento com `npm install`. Se você usa Git, crie um arquivo `.gitignore` com a linha abaixo. Mantenha `package.json` e `package-lock.json` no repositório.', code: 'node_modules/' }
  ],
  troubleshooting: [
    { problem: '"node" ou "npm" não é reconhecido como comando.', fix: 'Feche o terminal e abra outro, para o PATH atualizar. No Windows, rode o instalador de novo e confira que a opção de PATH está marcada. Com nvm, veja se o terminal carregou o seu arquivo de perfil.' },
    { problem: 'No PowerShell, o npm reclama que a execução de scripts está desabilitada.', fix: 'É a política de execução do Windows. A solução segura é usar o Prompt de Comando (cmd) para rodar o npm, ou liberar só para o seu usuário com a política `RemoteSigned`, conforme a documentação da Microsoft. Não use `Bypass` nem `Unrestricted`.' },
    { problem: 'Erro de permissão (EACCES) ao instalar pacotes globais.', fix: 'Não use sudo nem altere permissões de pastas do sistema. Instale pacotes dentro do projeto (sem `-g`) ou use um gerenciador de versões como o nvm, que mantém o Node na sua pasta de usuário.' },
    { problem: 'nvm: command not found.', fix: 'Abra um terminal novo ou carregue o arquivo de perfil do shell (por exemplo `~/.bashrc` ou `~/.zshrc`). O nvm é uma função do shell e depende dessas linhas. No macOS, instale antes as ferramentas de linha de comando do Xcode se o script falhar.' },
    { problem: 'O npm falha ao baixar por causa de proxy ou rede corporativa.', fix: 'Verifique a conexão e as configurações de proxy da sua rede com o suporte da instituição. Não desative a verificação de certificados do npm para contornar o erro.' }
  ],
  safety: [
    'Baixe o Node só de `nodejs.org` (ou use o nvm do projeto oficial). Prefira a versão LTS e evite versões EOL. A página de download explica como conferir o checksum assinado.',
    'Ao usar o nvm, prefira baixar o script, ler e só depois executar, em vez de `curl ... | bash`. Executar código da internet sem ler é arriscado. Use a versão do script indicada no README oficial.',
    'Cuidado com **typosquatting**: pacotes maliciosos com nome quase igual ao de um conhecido. Confira a grafia, a página do pacote no npmjs.com, o número de downloads, o publicador e o repositório antes de instalar. Não instale pacotes que você não conhece só porque alguém recomendou.',
    'Pacotes npm podem executar scripts durante a instalação (`install`, `postinstall`), ou seja, código de terceiros roda na sua máquina. Instale só o necessário, e em projetos de dúvida considere `npm install --ignore-scripts`.',
    'Use `npm audit` para checar dependências com vulnerabilidades conhecidas: ele envia ao registro do npm a lista de pacotes do projeto e mostra um relatório. Use `npm audit fix` com cuidado; a documentação avisa para não usar `--force` se você não souber o efeito. Mantenha o `package-lock.json` no repositório para que todos instalem as mesmas versões.',
    'Nunca coloque senhas, tokens ou chaves de API no código nem no `package.json`; use variáveis de ambiente e um `.gitignore` adequado. Use dados fictícios nos exercícios.'
  ],
  links: [
    { label: 'Download do Node.js (site oficial)', url: 'https://nodejs.org/en/download' },
    { label: 'Instalando Node.js e npm (documentação do npm)', url: 'https://docs.npmjs.com/downloading-and-installing-node-js-and-npm' },
    { label: 'Introdução ao Node.js (nodejs.org)', url: 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs' },
    { label: 'Criando um arquivo package.json', url: 'https://docs.npmjs.com/creating-a-package-json-file' },
    { label: 'npm audit (documentação oficial)', url: 'https://docs.npmjs.com/cli/v11/commands/npm-audit' },
    { label: 'nvm (projeto oficial no GitHub)', url: 'https://github.com/nvm-sh/nvm' }
  ]
}

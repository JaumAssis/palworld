export default {
  intro: 'O **Git** é um programa que guarda o histórico do seu código: cada vez que você chega a um ponto bom, tira uma "foto" (um **commit**) e, se algo quebrar, pode voltar a uma foto anterior. É como o "histórico de versões" de um documento, só que muito mais completo. O **GitHub** é um site que guarda uma cópia dos seus repositórios na internet, para backup e para compartilhar ou colaborar. Git e GitHub são coisas diferentes: o Git roda no seu computador; o GitHub é um serviço online.\n\nOs cursos usam Git e GitHub para guardar projetos, baixar exemplos e, em cursos de Containers, Nuvem e Infraestrutura como Código, versionar arquivos de configuração. Usar o GitHub exige uma **conta** (gratuita; confira os termos atuais na página oficial).\n\nCuidado desde o início: tudo o que você commita fica registrado no histórico, inclusive o seu **nome e e-mail**, e é difícil apagar depois. Por isso você vai aprender também a manter segredos (senhas, tokens, chaves) fora do repositório.',
  requirements: [
    'Windows, macOS ou Linux, com acesso ao terminal (veja o guia de Terminal)',
    'Conexão com a internet',
    'Um e-mail para a conta do GitHub e um aplicativo autenticador no celular (para a autenticação em dois fatores)',
    'Um gerenciador de senhas, de preferência, para guardar uma senha única e longa para o GitHub'
  ],
  os: {
    windows: {
      note: 'O Git para Windows inclui o **Git Bash**, um terminal com comandos Linux. Os comandos de Git funcionam igual no PowerShell e no Git Bash. Os nomes das telas do instalador podem variar entre versões.',
      steps: [
        { title: 'Baixar o instalador oficial', body: 'No navegador, acesse **git-scm.com** (confira o endereço e o https) e escolha o download para Windows. O site oficial aponta para o projeto Git for Windows. Também existe a opção do gerenciador winget, mas a própria página avisa que esse pacote não é mantido pelo projeto Git for Windows e pode estar atrasado.' },
        { title: 'Conferir a assinatura do instalador', body: 'Clique com o botão direito no arquivo baixado, abra Propriedades e veja a aba **Assinaturas digitais** (a página oficial do Git não detalha essa checagem, então use-a só como conferência extra). Se não houver assinatura ou algo parecer estranho, não execute: apague o arquivo e baixe de novo pelo site oficial.' },
        { title: 'Executar o instalador', body: 'Aceite as opções padrão na maioria das telas. Deixe a opção de uso no terminal (linha de comando) que permite usar o Git no PowerShell, assim o comando **git** passa a funcionar fora do Git Bash. Na escolha do editor padrão, prefira o VS Code se já o instalou ou outro editor simples.' },
        { title: 'Reabrir o terminal e conferir', body: 'Feche e abra o PowerShell (para que ele enxergue a instalação) e confirme com o comando abaixo.', code: 'git --version' },
        { title: 'Configurar seu nome e e-mail', body: 'O Git grava esse nome e e-mail em todo commit que você fizer, e eles ficam visíveis para quem puder ler o histórico (principalmente em repositórios públicos). Use um nome e um e-mail que você aceite ver exposto. Os valores abaixo são fictícios: troque pelos seus.', code: 'git config --global user.name "Maria Exemplo"\ngit config --global user.email "usuario@example.com"\ngit config --global init.defaultBranch main' },
        { title: 'Escolher um e-mail de commit mais privado (opcional)', body: 'Segundo a documentação do GitHub, em Settings > Emails você pode marcar **Keep my email addresses private**. Com isso, o GitHub usa um endereço de no-reply nos commits feitos pelo site. Para commits feitos no seu computador, defina em user.email o endereço que o GitHub indicar na mesma página.' },
        { title: 'Criar a conta no GitHub com 2FA', body: 'Em **github.com**, crie a conta com uma senha única e longa (guarde no gerenciador de senhas). Em seguida ative a **autenticação em dois fatores (2FA)**: a documentação do GitHub recomenda um aplicativo autenticador (TOTP) como método principal e orienta a **salvar os códigos de recuperação** em local seguro antes de confirmar.' },
        { title: 'Escolher como o Git se autentica no GitHub', body: 'Para enviar código ao GitHub há dois caminhos: **HTTPS com token** (o token é uma senha de uso limitado que você cria no GitHub) ou **SSH** (um par de chaves). No guia, veja a seção de primeiros passos. Prefira tokens **fine-grained** com permissão mínima e prazo de validade, e nunca compartilhe o token ou a chave privada.' },
        { title: 'Gerar uma chave SSH (alternativa ao token)', body: 'No Git Bash, gere a chave. O texto depois de -C é só um rótulo: use algo como o nome do computador, não seu e-mail. Defina uma **senha da chave (passphrase)**. A chave privada (arquivo sem .pub) fica só no seu computador; apenas a pública (.pub) vai para o GitHub.', code: 'ssh-keygen -t ed25519 -C "notebook-de-estudos"' }
      ]
    },
    macos: {
      steps: [
        { title: 'Ver se o Git já está instalado', body: 'No Terminal, rode o comando abaixo. Segundo a documentação do Git, se ele não estiver instalado, o macOS oferece instalar as Ferramentas de Linha de Comando do Xcode (Command Line Tools). Aceite e aguarde.', code: 'git --version' },
        { title: 'Instalar as Command Line Tools (se preferir manualmente)', body: 'Este é o método da Apple que traz o Git junto. Uma janela pede confirmação; confirme e aguarde a instalação terminar.', code: 'xcode-select --install' },
        { title: 'Alternativa: Homebrew', body: 'A página oficial do Git lista o Homebrew como outra opção, se você já o tem instalado (instale o Homebrew somente a partir do site oficial do projeto, brew.sh). O Homebrew entrega uma versão mais nova que a da Apple.', code: 'brew install git' },
        { title: 'Configurar seu nome e e-mail', body: 'O Git grava esse nome e e-mail em todo commit, e eles ficam visíveis a quem puder ler o histórico. Use valores que você aceite ver expostos. Os valores abaixo são fictícios: troque pelos seus.', code: 'git config --global user.name "Maria Exemplo"\ngit config --global user.email "usuario@example.com"\ngit config --global init.defaultBranch main' },
        { title: 'Escolher um e-mail de commit mais privado (opcional)', body: 'Segundo a documentação do GitHub, em Settings > Emails você pode marcar **Keep my email addresses private**, e o GitHub usa um endereço de no-reply nos commits feitos pelo site. Para commits do seu computador, use em user.email o endereço indicado pelo GitHub na mesma página.' },
        { title: 'Criar a conta no GitHub com 2FA', body: 'Em **github.com**, crie a conta com uma senha única e longa. Ative a **autenticação em dois fatores (2FA)**: a documentação do GitHub recomenda um aplicativo autenticador (TOTP) e orienta a **salvar os códigos de recuperação** em local seguro.' },
        { title: 'Escolher como o Git se autentica no GitHub', body: 'Dois caminhos: **HTTPS com token** (senha de uso limitado criada no GitHub) ou **SSH** (par de chaves). Prefira tokens **fine-grained**, com permissão mínima e prazo de validade. Nunca compartilhe o token nem a chave privada.' },
        { title: 'Gerar uma chave SSH (alternativa ao token)', body: 'No Terminal, gere a chave. O texto depois de -C é só um rótulo: não use seu e-mail. Defina uma **passphrase** (senha da chave). A chave privada (sem .pub) nunca sai do seu computador; só a pública (.pub) vai para o GitHub. A documentação do GitHub tem passos extras para o ssh-agent e o Keychain do macOS.', code: 'ssh-keygen -t ed25519 -C "notebook-de-estudos"' }
      ]
    },
    linux: {
      note: 'Os comandos abaixo valem para Debian e Ubuntu. Outras distribuições usam outro gerenciador de pacotes (por exemplo, o dnf no Fedora); veja a página oficial de instalação do Git para Linux.',
      steps: [
        { title: 'Instalar o Git com o apt', body: 'Atualize a lista de pacotes e instale o Git. O **sudo** é necessário porque a instalação altera o sistema. Ele pede a sua senha, que não aparece enquanto você digita.', code: 'sudo apt update\nsudo apt install git' },
        { title: 'Conferir a instalação', body: 'Confirme com o comando abaixo; ele deve mostrar um número de versão.', code: 'git --version' },
        { title: 'Configurar seu nome e e-mail', body: 'O Git grava esse nome e e-mail em todo commit, e eles ficam visíveis a quem puder ler o histórico (principalmente em repositórios públicos). Os valores abaixo são fictícios: troque pelos seus.', code: 'git config --global user.name "Maria Exemplo"\ngit config --global user.email "usuario@example.com"\ngit config --global init.defaultBranch main' },
        { title: 'Escolher um e-mail de commit mais privado (opcional)', body: 'Segundo a documentação do GitHub, em Settings > Emails você pode marcar **Keep my email addresses private**, e o GitHub usa um endereço de no-reply nos commits feitos pelo site. Para commits do seu computador, use em user.email o endereço indicado pelo GitHub na mesma página.' },
        { title: 'Criar a conta no GitHub com 2FA', body: 'Em **github.com**, crie a conta com uma senha única e longa. Ative a **autenticação em dois fatores (2FA)**: a documentação do GitHub recomenda um aplicativo autenticador (TOTP) e orienta a **salvar os códigos de recuperação** em local seguro.' },
        { title: 'Escolher como o Git se autentica no GitHub', body: 'Dois caminhos: **HTTPS com token** (senha de uso limitado criada no GitHub) ou **SSH** (par de chaves). Prefira tokens **fine-grained**, com permissão mínima e prazo de validade. Nunca compartilhe o token nem a chave privada.' },
        { title: 'Gerar uma chave SSH (alternativa ao token)', body: 'Gere o par de chaves. O texto depois de -C é só um rótulo: não use seu e-mail. Defina uma **passphrase**. A chave privada (sem .pub) fica só no seu computador; só a pública (.pub) vai para o GitHub.', code: 'ssh-keygen -t ed25519 -C "notebook-de-estudos"' },
        { title: 'Carregar a chave no ssh-agent', body: 'O ssh-agent guarda a chave destravada na memória para você não digitar a passphrase toda vez. Troque o nome do arquivo se você usou outro.', code: 'eval "$(ssh-agent -s)"\nssh-add ~/.ssh/id_ed25519' }
      ]
    }
  },
  verify: {
    body: 'Abra um terminal novo e peça a versão do Git. Depois confira se nome e e-mail ficaram gravados.',
    code: 'git --version\ngit config user.name\ngit config user.email',
    expected: 'O primeiro comando mostra um número de versão; os outros dois mostram o nome e o e-mail que você configurou.'
  },
  firstSteps: [
    {
      title: 'Seu primeiro repositório local e o primeiro commit',
      body: 'Crie uma pasta, transforme-a em repositório (**git init**), crie um arquivo, marque-o para o próximo commit (**git add**) e grave a foto (**git commit**). **git status** mostra o que mudou e **git log** mostra o histórico.',
      code: 'mkdir meu-repo\ncd meu-repo\ngit init\necho "Meu primeiro arquivo" > leia-me.txt\ngit status\ngit add leia-me.txt\ngit commit -m "Primeiro commit"\ngit log --oneline'
    },
    {
      title: '.gitignore: o que nunca vai para o repositório',
      body: 'O arquivo **.gitignore** lista o que o Git deve ignorar (pastas de dependências, arquivos temporários e **segredos**). Crie-o ANTES do primeiro commit com esses arquivos. Se um arquivo já foi commitado, adicionar a regra depois não o remove: é preciso desrastrear com **git rm --cached**, e o conteúdo continua no histórico, então um segredo vazado deve ser revogado e trocado. Nunca versione senhas, tokens, chaves privadas (.pem, id_ed25519) nem arquivos .env.',
      code: '.env\n*.pem\nid_ed25519\nid_rsa\nnode_modules/\n__pycache__/'
    },
    {
      title: 'Criar o repositório no GitHub e conectar',
      body: 'No GitHub, use o ícone de **+** no canto superior e escolha **New repository**; dê um nome e escolha **Private** se não quiser que seja público (não adicione README se já tem arquivos locais). Depois conecte o repositório local e envie. Troque o endereço pelo que o GitHub mostrar; com HTTPS o Git pede usuário e, no lugar da senha, o **token**; com SSH use o endereço que começa com git@github.com.',
      code: 'git remote add origin https://github.com/<SEU-USUARIO>/meu-repo.git\ngit remote -v\ngit branch -M main\ngit push -u origin main'
    },
    {
      title: 'Autenticar com token (HTTPS) ou SSH',
      body: 'Para o token: em GitHub > Settings > Developer settings > Personal access tokens, crie um token **fine-grained**, limitado ao repositório e com validade; cole-o como senha quando o Git pedir (<SEU-TOKEN>) e nunca o escreva em arquivo do projeto. Para SSH: copie o conteúdo do arquivo **.pub** e cole em Settings > SSH and GPG keys > New SSH key. Teste com o comando abaixo (na primeira vez, compare a impressão digital mostrada com a publicada pelo GitHub antes de digitar yes). Uma mensagem que cumprimenta o seu usuário, dizendo que não há acesso a shell, indica sucesso.',
      code: 'ssh -T git@github.com'
    }
  ],
  troubleshooting: [
    { problem: 'git não é reconhecido como comando', fix: 'Feche e abra o terminal depois de instalar. No Windows, rode o instalador de novo e escolha a opção que permite usar o Git na linha de comando. No Linux, confirme se o apt terminou sem erro.' },
    { problem: 'Erro "Please tell me who you are" ao fazer commit', fix: 'Faltou configurar nome e e-mail. Rode git config --global user.name e user.email com os seus valores (veja o passo de configuração).' },
    { problem: 'Autenticação falhou ao fazer push por HTTPS', fix: 'O GitHub não aceita a senha da conta nessa operação: use o token pessoal no lugar da senha. Confira também se o token não expirou e se tem permissão para esse repositório.' },
    { problem: 'Permission denied (publickey) no SSH', fix: 'A chave pública (.pub) ainda não foi adicionada à sua conta, ou o ssh-agent não está com a chave carregada. Adicione a pública no GitHub, rode ssh-add na privada e teste de novo com ssh -T git@github.com.' },
    { problem: 'fatal: remote origin already exists', fix: 'Já existe um remoto com esse nome. Veja com git remote -v e escolha outro nome ou troque a URL do existente com git remote set-url origin <NOVA-URL>.' },
    { problem: 'Commitei um segredo (token, senha) sem querer', fix: 'Revogue e troque o segredo imediatamente, pois ele pode ter sido visto mesmo se você apagar o commit. Só depois limpe o repositório e adicione a regra ao .gitignore.' }
  ],
  safety: [
    'Nunca compartilhe a **chave privada SSH** (arquivo sem .pub), o **token** nem a passphrase. Se vazarem, revogue no GitHub imediatamente e gere novos. Só a chave **pública** (.pub) vai para o GitHub.',
    'Trate o token como senha: use **fine-grained**, com permissão mínima, só para os repositórios necessários e com **prazo de validade**. Apague os que não usa mais.',
    'Nunca coloque segredos (senhas, tokens, chaves de nuvem, arquivos .env) em repositórios, nem privados. Crie o .gitignore antes do primeiro commit. Se um segredo foi enviado, revogue e troque: apagar o arquivo depois não remove do histórico.',
    'O nome e o e-mail ficam em todos os commits e podem ser vistos por quem acessar o repositório. Evite dados pessoais desnecessários no código, nos README e nos exemplos, principalmente em repositórios públicos (LGPD).',
    'Ative a **autenticação em dois fatores** no GitHub e guarde os códigos de recuperação em local seguro. Use uma senha única para a conta.'
  ],
  links: [
    { label: 'Instalar o Git (página oficial)', url: 'https://git-scm.com/install/' },
    { label: 'Git para Windows (página oficial)', url: 'https://git-scm.com/install/windows' },
    { label: 'Git para macOS (página oficial)', url: 'https://git-scm.com/install/mac' },
    { label: 'Git para Linux (página oficial)', url: 'https://git-scm.com/install/linux' },
    { label: 'Primeira configuração do Git (Pro Git)', url: 'https://git-scm.com/book/en/v2/Getting-Started-First-Time-Git-Setup' },
    { label: 'Autenticação em dois fatores no GitHub', url: 'https://docs.github.com/en/authentication/securing-your-account-with-two-factor-authentication-2fa/configuring-two-factor-authentication' }
  ]
}

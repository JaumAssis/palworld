export default {
  intro: 'O **Linux** é um sistema operacional livre, muito usado em servidores, nuvem e segurança. Para aprender, você precisa de um Linux só seu para poder errar à vontade, e há várias formas de ter um. Este guia apresenta as opções da mais simples e segura para a mais invasiva; para a maioria das pessoas, as duas primeiras bastam.\n\nUma **distribuição** (distro) é um Linux "montado" por um grupo, com instalador, programas e gerenciador de pacotes (a loja de programas em linha de comando). Ubuntu, Debian, Fedora e Linux Mint são exemplos comuns para iniciantes; o curso funciona em qualquer uma delas, e as diferenças principais estão no gerenciador de pacotes.',
  requirements: [
    'Computador com virtualização habilitada na BIOS/UEFI (necessária para máquina virtual e WSL 2).',
    'Espaço em disco: a documentação do Ubuntu cita pelo menos 25 GB para instalação completa; para uma VM de estudo, reserve algo próximo disso.',
    'Memória RAM suficiente para o seu sistema e para a VM ao mesmo tempo; confira a documentação da distribuição escolhida.',
    'Internet para baixar a imagem (ISO) e atualizações.',
    'Para pen drive: um pen drive vazio (o tutorial do Ubuntu pede 4 GB ou mais; confira o tamanho exigido pela distribuição que escolher), cujo conteúdo será apagado.'
  ],
  os: {
    todos: {
      note: 'Opções ordenadas da mais segura e simples à mais invasiva. Escolha UMA. Para o curso de Linux e de Cibersegurança, comece pela opção A (Windows) ou B (VM).',
      steps: [
        { title: 'A) WSL 2 no Windows (mais simples)', body: 'O WSL 2 roda um Linux real dentro do Windows, sem mexer no disco nem criar VM. Abra o PowerShell como administrador, rode o comando abaixo e reinicie. O Ubuntu é o padrão, e na primeira abertura você cria um usuário e uma senha. Veja o guia de WSL2 desta seção para mais detalhes. Exige Windows 10 versão 2004 ou superior, ou Windows 11.', code: 'wsl --install' },
        { title: 'B) Máquina virtual (VM): instalar o hipervisor', body: 'Uma VM é um computador "de mentira" dentro de uma janela, isolado do seu sistema. O hipervisor é o programa que cria VMs; o VirtualBox é um exemplo com download oficial para Windows, macOS e Linux. Baixe somente em virtualbox.org. Nos Macs com Apple silicon, a página de download oferece um pacote próprio; confira na documentação oficial o suporte e as limitações atuais (por exemplo, quais sistemas convidados funcionam) ou prefira outro hipervisor com suporte a ARM. A Extension Pack tem licença própria (uso pessoal e educacional): leia os termos antes de instalar, ela é opcional.' },
        { title: 'B) Baixar a ISO somente do site oficial', body: 'A ISO é o arquivo-imagem do instalador. Baixe-a apenas do site oficial da distribuição (por exemplo ubuntu.com, debian.org, fedoraproject.org, linuxmint.com), com https e sem espelhos duvidosos. Escolha a imagem para o seu tipo de processador (a maioria dos PCs é 64 bits x86; Macs com Apple silicon e alguns notebooks são ARM). Para Ubuntu, a página oficial destaca a versão LTS (suporte longo).' },
        { title: 'B) Conferir o checksum e a assinatura', body: 'O checksum (SHA256) é uma "impressão digital" do arquivo: se a sua cópia gerar a mesma, ela está íntegra. No Windows, no PowerShell, use `Get-FileHash` e compare o resultado com o valor publicado no site oficial. No Linux e no macOS use `sha256sum` / `shasum -a 256`. Cada distribuição publica também uma assinatura (GPG) para provar a autoria: siga a página de verificação da distribuição escolhida (links abaixo). Se não bater, apague e baixe de novo.', code: 'Get-FileHash -Algorithm SHA256 .\\NOME-DA-ISO.iso' },
        { title: 'B) Criar a VM', body: 'No hipervisor, crie uma nova VM, aponte para a ISO, escolha o tipo Linux e a distribuição. Como ponto de partida para estudo, use memória e processadores moderados (deixe sobrar para o seu sistema) e um disco virtual de tamanho dinâmico que comporte a instalação. Os valores exatos dependem do seu computador e da distribuição.' },
        { title: 'B) Rede da VM', body: 'Use NAT: a VM acessa a internet, mas o seu computador e a rede não alcançam a VM (só por redirecionamento de portas). Para testes de segurança, a documentação do VirtualBox lista também Host-only (VM e seu computador se enxergam, sem internet) e Internal (só entre VMs). Evite o modo Bridged em laboratórios de segurança, porque ele coloca a VM na sua rede real.' },
        { title: 'B) Instalar e tirar um snapshot', body: 'Inicie a VM e siga o instalador da distribuição; o "apagar disco" do instalador atinge apenas o disco virtual da VM. Ao terminar, remova a ISO do leitor virtual. Em seguida crie um **snapshot** (instantâneo do estado da VM): se você estragar algo, volta ao ponto salvo; as mudanças feitas depois dele são perdidas ao restaurar.' },
        { title: 'C) Pen drive "live" (sem instalar)', body: 'Um pen drive live liga o Linux direto do pen drive para você testar, sem alterar o disco do computador. ATENÇÃO: gravar a ISO apaga TUDO que está no pen drive; confira se escolheu o dispositivo certo. Use uma ferramenta de gravação indicada pela distribuição: o tutorial oficial do Ubuntu recomenda o balenaEtcher e também ensina o Rufus (só para Windows), e a Fedora oferece o Fedora Media Writer. Depois reinicie e abra o menu de boot (teclas comuns: F12, Esc, F2 ou F10) e escolha o pen drive. Em "Try" você testa sem instalar.' },
        { title: 'D) Dual boot (somente avançado, evite)', body: 'Dual boot é instalar o Linux no mesmo computador ao lado do Windows e escolher qual ligar a cada início. Há risco real de perder dados (partição errada, BitLocker, falha de energia, erro de disco). Só faça com backup completo e testado dos seus arquivos, com o computador na tomada, e depois de ler o tutorial oficial da distribuição. Para estudar, recomendamos preferir uma VM ou o WSL 2: não há passo a passo aqui de propósito.' },
        { title: 'E) Linux nativo', body: 'É instalar o Linux como único sistema do computador (apagando o que havia nele) ou já usá-lo se o seu computador for Linux. Só faça isso em um computador que você possa formatar, depois de salvar o que importa. O processo é igual ao do instalador oficial da distribuição.' }
      ]
    }
  },
  verify: {
    body: 'Depois de instalar o Linux (em WSL, VM, live ou nativo), abra o terminal e confira que a distribuição responde. O arquivo `/etc/os-release` mostra o nome da distribuição e `uname -r` mostra o kernel (o núcleo do sistema).',
    code: 'cat /etc/os-release\nuname -r',
    expected: 'Aparece o nome da distribuição escolhida e uma linha com o número do kernel.'
  },
  firstSteps: [
    {
      title: 'Primeiro login e usuário comum',
      body: 'Use sempre o seu usuário comum, criado na instalação. Evite trabalhar como **root** (o superusuário, que pode tudo, inclusive apagar o sistema por engano). Quando uma tarefa precisar de privilégio, use `sudo` antes do comando: ele executa só aquele comando como administrador e pede a sua senha. `whoami` mostra o usuário atual e `id` mostra os seus grupos.',
      code: 'whoami\nid'
    },
    {
      title: 'Atualizar o sistema (Debian/Ubuntu/Mint)',
      body: 'Primeiro atualize a lista de pacotes disponíveis e depois instale as atualizações. Outras distribuições usam outro gerenciador (por exemplo o `dnf` no Fedora): consulte a documentação oficial da sua distribuição.',
      code: 'sudo apt update\nsudo apt upgrade'
    },
    {
      title: 'Instalar um programa com o gerenciador de pacotes',
      body: 'Vamos instalar o `tree`, que mostra pastas em forma de árvore. Depois use-o na pasta atual. O pacote vem do repositório oficial da própria distribuição. Para remover depois, use `sudo apt remove tree`.',
      code: 'sudo apt install tree\ntree'
    },
    {
      title: 'Para quem usa Fedora',
      body: 'No Fedora o equivalente é o `dnf`: atualizar com `sudo dnf upgrade` e instalar com `sudo dnf install tree`.',
      code: 'sudo dnf upgrade\nsudo dnf install tree'
    }
  ],
  troubleshooting: [
    { problem: 'A VM não inicia ou o hipervisor diz que a virtualização (VT-x/AMD-V) está indisponível.', fix: 'Habilite a virtualização na BIOS/UEFI. No Windows, outros recursos como Hyper-V podem competir com o hipervisor; confira a documentação do VirtualBox sobre isso, sem desativar proteções do sistema.' },
    { problem: 'O checksum da ISO não bate com o publicado.', fix: 'O download pode ter corrompido ou o arquivo não é o oficial. Apague e baixe de novo do site oficial, de preferência da mesma página dos checksums. Não use a ISO enquanto não bater.' },
    { problem: 'A VM não tem internet.', fix: 'Confirme que a rede da VM está em NAT e que o seu computador tem internet. Reinicie a VM e veja o ícone de rede dentro do Linux.' },
    { problem: 'O computador não inicia pelo pen drive.', fix: 'Abra o menu de boot na hora de ligar (F12, Esc, F2 ou F10, conforme o fabricante) e escolha o pen drive. Se o computador usa Secure Boot, siga a orientação da documentação da distribuição escolhida.' },
    { problem: '"sudo: command not found" ou "usuário não está no arquivo sudoers".', fix: 'Seu usuário não tem permissão de administrador. Na instalação padrão de Ubuntu o primeiro usuário já tem. Em outros casos, consulte a documentação da distribuição para conceder sudo a um usuário, sem usar o root o tempo todo.' },
    { problem: '"Unable to locate package" no apt.', fix: 'Rode `sudo apt update` primeiro e confira o nome do pacote. Se for outra distribuição (Fedora), use o `dnf`.' }
  ],
  safety: [
    'Baixe a ISO só do site oficial da distribuição e confira o checksum (e a assinatura, quando a distribuição publicar). Nunca use espelhos não oficiais, ISOs "modificadas" ou ativadores.',
    'Não desative proteções do sistema (firewall, atualizações, verificação de assinatura de pacotes, Secure Boot) só para "fazer funcionar". Peça ajuda à documentação oficial.',
    'Para ferramentas e testes de segurança, use somente uma VM de laboratório isolada, com rede NAT ou host-only, em sistemas e redes seus ou com autorização por escrito. Nunca teste em redes ou computadores de terceiros, e não deixe laboratórios vulneráveis expostos à internet.',
    'Tire um snapshot antes de experimentar algo arriscado e apague VMs e snapshots que não usa mais. Não coloque dados pessoais reais nem arquivos de trabalho dentro da VM de teste; use dados fictícios.',
    'Gravar pen drive apaga tudo nele, e dual boot e instalação nativa podem apagar discos. Faça backup antes e confirme o dispositivo escolhido. Use `sudo` apenas quando necessário e entenda o comando antes de executar; não conceda permissões amplas demais a arquivos.'
  ],
  links: [
    { label: 'Instalar o WSL (Microsoft Learn)', url: 'https://learn.microsoft.com/en-us/windows/wsl/install' },
    { label: 'Download do VirtualBox (com checksums)', url: 'https://www.virtualbox.org/wiki/Downloads' },
    { label: 'Ubuntu Desktop: download', url: 'https://ubuntu.com/download/desktop' },
    { label: 'Ubuntu: criar um pen drive de instalação', url: 'https://ubuntu.com/tutorials/create-a-usb-stick-on-windows' },
    { label: 'Ubuntu: como verificar a ISO', url: 'https://ubuntu.com/tutorials/how-to-verify-ubuntu' },
    { label: 'Debian: obter o instalador', url: 'https://www.debian.org/distrib/' },
    { label: 'Fedora Workstation: download e verificação', url: 'https://fedoraproject.org/workstation/download' }
  ]
}

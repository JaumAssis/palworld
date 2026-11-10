export default {
  intro: 'O **WSL** (Windows Subsystem for Linux, "Subsistema do Windows para Linux") permite rodar o Linux dentro do Windows, sem precisar de outro computador nem de dual boot. Você ganha um terminal Linux de verdade (por padrão, o **Ubuntu**) ao lado dos seus programas do Windows. O **WSL 2** é a versão atual, que roda o Linux em um ambiente virtual leve e é a padrão na instalação.\n\nOs cursos de Linux, Containers (Docker), Computação em Nuvem e Infraestrutura como Código usam comandos Linux (bash, apt, sudo). No Windows, o WSL é o jeito mais simples de seguir esses cursos sem alterar o resto do computador.\n\nEste guia é só para **Windows**. Quem usa macOS ou Linux já tem um terminal Unix e não precisa do WSL.',
  requirements: [
    'Windows 11, ou Windows 10 em versão compatível com o comando wsl --install (a documentação oficial lista as versões mínimas; mantenha o Windows atualizado)',
    'Virtualização habilitada na BIOS/UEFI do computador (em muitos computadores já vem ativada; veja o passo de solução de problemas se der erro)',
    'Permissão de administrador no Windows apenas para a instalação',
    'Espaço livre em disco para o Linux e conexão com a internet para baixar',
    'Uma senha que você não use em outros lugares, para o usuário do Linux'
  ],
  os: {
    windows: {
      note: 'WSL só existe no Windows. Se você usa macOS ou Linux, já tem um terminal Unix e pode pular este guia. Os nomes exatos de telas e mensagens podem variar entre versões do Windows.',
      steps: [
        { title: 'Abrir o PowerShell como administrador', body: 'Clique com o botão direito no menu Iniciar (ou procure por PowerShell ou Terminal), escolha **Executar como administrador** e confirme o aviso do Windows. Use o modo administrador só para este passo de instalação.' },
        { title: 'Instalar o WSL', body: 'Digite o comando oficial abaixo e aperte Enter. Ele ativa os recursos do Windows necessários, baixa o kernel do Linux, define o WSL 2 como padrão e instala o Ubuntu. Aguarde terminar; pode demorar vários minutos.', code: 'wsl --install' },
        { title: 'Reiniciar o computador', body: 'Quando o comando terminar, reinicie o Windows se ele pedir. A documentação oficial informa que a instalação exige reinício.' },
        { title: 'Abrir o Ubuntu pela primeira vez', body: 'Depois de reiniciar, abra o menu Iniciar, procure por **Ubuntu** e abra. Uma janela mostra uma mensagem pedindo para aguardar enquanto os arquivos são descompactados. Isso só acontece na primeira vez; nas próximas, abre quase na hora.' },
        { title: 'Criar usuário e senha do Linux', body: 'O Ubuntu pede um **nome de usuário** e uma **senha**. Eles valem só dentro desse Linux e não têm relação com o seu usuário do Windows. Ao digitar a senha, nada aparece na tela: é normal (digitação "cega"). Esse usuário poderá usar o **sudo**, comando que executa algo com poderes de administrador do Linux.' },
        { title: 'Atualizar os pacotes do Linux', body: 'O Windows não atualiza o Linux por você. No terminal do Ubuntu, rode o comando abaixo (o sudo pede a senha do Linux). O **apt** é o gerenciador de pacotes do Ubuntu: **update** atualiza a lista de programas disponíveis e **upgrade** instala as versões novas.', code: 'sudo apt update && sudo apt upgrade' },
        { title: 'Conferir se o Linux roda no WSL 2', body: 'Abra o PowerShell (não precisa ser administrador) e liste as distribuições instaladas. Na coluna de versão deve aparecer o número 2.', code: 'wsl --list --verbose' },
        { title: 'Entender onde ficam os arquivos', body: 'Os seus projetos devem ficar dentro do sistema de arquivos do Linux, por exemplo em **/home/seu-usuario/projetos**. A documentação oficial explica que, para o melhor desempenho, os arquivos devem ficar no mesmo sistema das ferramentas que você usa; o disco C: do Windows aparece dentro do Linux em **/mnt/c**, mas trabalhar ali costuma ser bem mais lento. Para ver a pasta atual no Explorador de Arquivos do Windows, rode o comando abaixo (com o ponto no final).', code: 'explorer.exe .' },
        { title: 'Usar com o VS Code', body: 'Com o VS Code instalado no Windows e a extensão **WSL** instalada nele, dentro do terminal do Ubuntu, vá até a pasta do projeto e abra com **code .**. O VS Code abre no Windows, mas trabalha com os arquivos e o terminal do Linux. Veja o guia do VS Code.', code: 'mkdir -p ~/projetos/estudo\ncd ~/projetos/estudo\ncode .' },
        { title: 'Encerrar e desligar o WSL', body: 'Para parar só uma distribuição, use o primeiro comando abaixo; para desligar tudo (inclusive a máquina virtual do WSL 2), use o segundo. Os dois são rodados no PowerShell. Fechar a janela do terminal não desliga o Linux imediatamente.', code: 'wsl --terminate Ubuntu\nwsl --shutdown' }
      ]
    }
  },
  verify: {
    body: 'No PowerShell, liste as distribuições instaladas. Depois abra o Ubuntu e peça o nome do sistema.',
    code: 'wsl --list --verbose\nwsl cat /etc/os-release',
    expected: 'A lista mostra o Ubuntu com o estado (Running ou Stopped) e a versão 2; o segundo comando mostra informações do sistema Ubuntu, e o nome aparece na primeira linha.'
  },
  firstSteps: [
    {
      title: 'Seu primeiro comando Linux no Windows',
      body: 'Abra o Ubuntu pelo menu Iniciar e confira em que pasta está, com o terminal Linux. Veja também qual usuário você é e o que há na pasta.',
      code: 'pwd\nwhoami\nls'
    },
    {
      title: 'Criar uma pasta de projeto dentro do Linux',
      body: 'Mantenha os projetos dentro do sistema de arquivos do Linux (a sua pasta pessoal, que começa em /home), não em /mnt/c.',
      code: 'mkdir -p ~/projetos/ola\ncd ~/projetos/ola\necho "Ola do Linux" > ola.txt\ncat ola.txt'
    },
    {
      title: 'Abrir a pasta no Explorador do Windows',
      body: 'Dentro da pasta do projeto, rode o comando abaixo. Ele abre o Explorador de Arquivos do Windows na pasta do Linux, útil para copiar arquivos. Também dá para digitar \\\\wsl$ na barra de endereços para ver as distribuições.',
      code: 'explorer.exe .'
    }
  ],
  troubleshooting: [
    { problem: 'Erro 0x80370102 ou mensagem de que a máquina virtual não pôde ser iniciada', fix: 'Segundo a documentação oficial, ative o recurso "Plataforma de Máquina Virtual" do Windows e a virtualização na BIOS/UEFI. Reinicie o computador, entre na configuração do fabricante (a tecla varia por modelo) e procure opções ligadas à CPU, como SVM ou Intel VT-x. Se o Windows estiver dentro de uma máquina virtual, a virtualização aninhada também precisa estar habilitada.' },
    { problem: 'Erro 0x80070003 na instalação', fix: 'A documentação oficial orienta confirmar que a virtualização está habilitada na BIOS (veja o item anterior) e que as distribuições são instaladas no disco do sistema (normalmente o C:); em Configurações > Sistema > Armazenamento, o local onde novos conteúdos são salvos deve ser o C:. O nome exato dos menus pode variar. Se o erro continuar, consulte a página oficial de solução de problemas do WSL.' },
    { problem: 'wsl --install só mostra a ajuda do comando', fix: 'Isso acontece quando o WSL já está instalado. Veja as distribuições disponíveis com wsl --list --online e instale uma com wsl --install -d <NomeDaDistribuicao>.' },
    { problem: 'A instalação trava em 0.0%', fix: 'A documentação oficial sugere baixar a distribuição antes pela web, com wsl --install --web-download -d <NomeDaDistribuicao>, trocando o nome pela distribuição desejada (por exemplo, Ubuntu).' },
    { problem: 'Esqueci a senha do Linux', fix: 'Pelo PowerShell, entre como root com wsl -u root, rode passwd <seu-usuario> para definir outra senha e depois exit. A documentação oficial descreve esse procedimento.' },
    { problem: 'Os projetos estão lentos', fix: 'Verifique se eles estão em /mnt/c ou no disco do Windows. Mova a pasta para dentro da sua pasta pessoal no Linux (em /home), conforme a recomendação oficial.' }
  ],
  safety: [
    'A senha que você criar no Linux é a que o sudo usa para executar comandos administrativos. Use uma senha própria e não a reutilize em outros serviços. O sudo só deve ser usado quando você entende o comando.',
    'Cuidado com **wsl --unregister**: ele apaga PERMANENTEMENTE a distribuição e todos os arquivos dentro dela. Faça backup antes, e nunca rode esse comando sem ter certeza.',
    'Execute o PowerShell como administrador só para instalar o WSL e feche depois. Para o uso do dia a dia, use janelas comuns.',
    'Dentro do WSL é possível chamar programas do Windows e acessar o disco C: em /mnt/c. Ao rodar scripts baixados da internet, lembre que eles acessam os seus arquivos do Windows também. Leia antes de executar.',
    'Não coloque segredos (senhas, tokens, chaves) em arquivos de projeto que vão para repositórios. O Windows não atualiza o Linux automaticamente; mantenha-o atualizado com apt update e apt upgrade para receber correções de segurança.'
  ],
  links: [
    { label: 'Como instalar o WSL (Microsoft)', url: 'https://learn.microsoft.com/en-us/windows/wsl/install' },
    { label: 'Configurar um ambiente de desenvolvimento no WSL (Microsoft)', url: 'https://learn.microsoft.com/en-us/windows/wsl/setup/environment' },
    { label: 'Comandos básicos do WSL (Microsoft)', url: 'https://learn.microsoft.com/en-us/windows/wsl/basic-commands' },
    { label: 'Trabalhar entre sistemas de arquivos (Microsoft)', url: 'https://learn.microsoft.com/en-us/windows/wsl/filesystems' },
    { label: 'Solução de problemas do WSL (Microsoft)', url: 'https://learn.microsoft.com/en-us/windows/wsl/troubleshooting' }
  ]
}

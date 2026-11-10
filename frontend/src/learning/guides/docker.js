export default {
  intro: 'Um **contêiner** é um processo isolado que carrega consigo tudo de que o programa precisa para rodar (arquivos, bibliotecas, configuração). Uma **imagem** é o "molde" somente leitura a partir do qual os contêineres são criados: pense na imagem como a receita pronta e no contêiner como o prato servido.\n\nO **Docker** é a ferramenta que baixa imagens e cria, inicia e para contêineres. Os cursos de Containers, Computação Distribuída, Infraestrutura como Código, Computação em Nuvem e os laboratórios de segurança usam o Docker para subir serviços de estudo rapidamente, sem instalar tudo direto no seu computador e sem sujar o sistema.',
  requirements: [
    'Computador de 64 bits com virtualização habilitada na BIOS/UEFI (Windows e macOS dependem disso; no Windows o Docker Desktop também precisa do WSL 2 ou do Hyper-V).',
    'Pelo menos 8 GB de memória RAM é o que a documentação oficial cita para o Docker Desktop no Windows; confira a página oficial do seu sistema para os requisitos atuais.',
    'Windows: edição Pro, Enterprise ou Education recomendada pela documentação (a edição Home roda só contêineres Linux, o que basta para os cursos). macOS: versão atual ou uma das duas anteriores. Linux: distribuição suportada pela documentação oficial (aqui, Debian/Ubuntu).',
    'Espaço livre em disco: imagens ocupam espaço rapidamente; reserve vários gigabytes.',
    'Internet para baixar o instalador e as imagens públicas.',
    'Termos do Docker Desktop: confira os termos atuais na página oficial; o uso em empresas pode exigir licença paga. Para estudo pessoal e educação, a documentação indica uso gratuito, mas leia os termos vigentes.'
  ],
  os: {
    windows: {
      note: 'Recomendado: Docker Desktop com o backend WSL 2. A primeira ativação do WSL 2 exige permissão de administrador; o Docker Desktop em si pode ser instalado apenas para o seu usuário. Há um guia de WSL2 nesta seção.',
      steps: [
        { title: 'Conferir a virtualização', body: 'Abra o Gerenciador de Tarefas, aba Desempenho, CPU, e veja se "Virtualização" está como "Habilitado". Se estiver desabilitada, é preciso ativá-la na BIOS/UEFI do computador (o nome da opção varia: Intel VT-x, AMD-V ou SVM).' },
        { title: 'Instalar o WSL 2', body: 'WSL é o Subsistema do Windows para Linux, um recurso que roda o Linux dentro do Windows. Abra o PowerShell como administrador (clique com o botão direito, "Executar como administrador"), rode o comando abaixo e reinicie o computador. Se preferir, siga o guia de WSL2 desta seção.', code: 'wsl --install' },
        { title: 'Baixar o instalador oficial', body: 'Acesse a página oficial de instalação do Docker Desktop para Windows (link abaixo, no domínio docs.docker.com), escolha o instalador para o seu processador (x86_64 ou Arm) e baixe. Confira que o endereço começa com https e é do domínio docker.com.' },
        { title: 'Executar o instalador', body: 'Abra o arquivo baixado. Na tela de configuração, deixe marcada a opção de usar o WSL 2 em vez do Hyper-V. A documentação oficial recomenda a instalação "por usuário" (padrão), que não exige administrador. Conclua o assistente e clique em Fechar.' },
        { title: 'Abrir o Docker Desktop', body: 'O Docker Desktop não inicia sozinho após instalar. Procure por "Docker Desktop" no menu Iniciar e abra. Aceite os termos de serviço se forem exibidos (confira-os antes). Aguarde até a janela indicar que o mecanismo (engine) está em execução.' },
        { title: 'Cuidado com o grupo docker-users', body: 'Se o instalador pedir para adicionar usuários ao grupo `docker-users`, saiba que acesso ao Docker equivale a poder administrativo sobre a máquina, segundo a documentação. Adicione apenas quem realmente precisa.' },
        { title: 'Abrir um terminal e testar', body: 'Abra o PowerShell (menu Iniciar, digite PowerShell) e vá para a seção "Verificar" abaixo.' }
      ]
    },
    macos: {
      note: 'Docker Desktop para macOS. Escolha o instalador correto: Apple silicon (chips M1 e posteriores) ou Intel.',
      steps: [
        { title: 'Conferir o seu chip', body: 'Clique no menu da maçã no canto da tela, "Sobre este Mac", e veja se o chip é Apple (M...) ou Intel.' },
        { title: 'Baixar o instalador oficial', body: 'Na página oficial de instalação do Docker Desktop para Mac (link abaixo), baixe a versão correspondente ao seu chip. O arquivo se chama `Docker.dmg`. Confira que o endereço é https e do domínio docker.com; a documentação também aponta as notas de versão com checksums.' },
        { title: 'Instalar o aplicativo', body: 'Dê duplo clique em `Docker.dmg` e arraste o ícone do Docker para a pasta Aplicativos (Applications). Mantenha a janela do instalador aberta até a cópia terminar.' },
        { title: 'Abrir o Docker', body: 'Abra o Docker em Aplicativos. Leia o acordo de serviço (Subscription Service Agreement) e clique em Aceitar; sem aceitar, o Docker Desktop não funciona. Por padrão ele não pede senha nem acesso privilegiado.' },
        { title: 'Aguardar o mecanismo iniciar', body: 'Espere o ícone da baleia na barra de menus indicar que o Docker está em execução. Depois abra o aplicativo Terminal e vá para a seção "Verificar".' }
      ]
    },
    linux: {
      note: 'Passos para Ubuntu (distribuição suportada pela documentação oficial; derivadas como o Linux Mint não são oficialmente suportadas). Debian segue um método parecido, mas com endereços próprios: use a página oficial de instalação para Debian. Outras distribuições usam outro gerenciador de pacotes (dnf, pacman...): siga a documentação oficial correspondente.',
      steps: [
        { title: 'Remover pacotes não oficiais', body: 'Se você instalou antes versões da própria distribuição (como `docker.io` ou `docker-compose`), a documentação manda removê-las antes. Siga a seção "Uninstall old versions" da página oficial para o comando exato, pois ele cobre vários pacotes.' },
        { title: 'Instalar pré-requisitos e a chave do repositório', body: 'Estes comandos atualizam a lista de pacotes, instalam ferramentas básicas e baixam a chave pública que garante que os pacotes vêm da Docker. `sudo` executa o comando como administrador; ele é necessário aqui porque mexe em arquivos do sistema.', code: 'sudo apt update\nsudo apt install ca-certificates curl\nsudo install -m 0755 -d /etc/apt/keyrings\nsudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc\nsudo chmod a+r /etc/apt/keyrings/docker.asc' },
        { title: 'Cadastrar o repositório oficial', body: 'Crie o arquivo de repositório conforme a página oficial. Ele aponta para https://download.docker.com/linux/ubuntu, usa o nome da sua versão do Ubuntu, o componente `stable` e a chave baixada. Copie o bloco exato da documentação (ele muda de formato com o tempo) e depois atualize a lista de pacotes.', code: 'sudo apt update' },
        { title: 'Instalar o Docker Engine', body: 'Este comando instala a versão estável mais recente do Docker, o cliente de linha de comando, o containerd e os plugins Buildx e Compose.', code: 'sudo apt install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin' },
        { title: 'Conferir o serviço', body: 'Veja se o serviço do Docker está ativo. Se não estiver, inicie-o com o segundo comando.', code: 'sudo systemctl status docker\nsudo systemctl start docker' },
        { title: 'Testar com sudo', body: 'Por padrão só o administrador usa o Docker. O teste abaixo baixa uma imagem pública mínima e a executa; veja a seção "Verificar" para entender o que ele faz.', code: 'sudo docker run hello-world' },
        { title: 'Usar sem sudo (opcional, entenda o risco)', body: 'A documentação oficial avisa: o grupo `docker` concede privilégios equivalentes aos de root. Em um computador só seu e de estudo, é comum adicionar seu usuário a ele; em máquinas compartilhadas, prefira continuar com `sudo` ou use o modo rootless (sem root), descrito na página oficial de Rootless mode. Depois de adicionar, saia da sessão e entre de novo.', code: 'sudo groupadd docker\nsudo usermod -aG docker $USER\nnewgrp docker' },
        { title: 'Alternativa sem grupo docker', body: 'Se você não quer dar esse poder ao seu usuário, há o modo rootless do próprio Docker (roda o serviço sem privilégios de root, conforme a página oficial) e o Podman, outra ferramenta de contêineres com modo rootless e instalação via `sudo apt-get -y install podman` no Debian/Ubuntu. Os comandos básicos são parecidos, mas os cursos usam Docker.' }
      ]
    }
  },
  verify: {
    body: 'Primeiro confirme que o comando existe. Depois rode o contêiner de teste: `docker run hello-world` baixa a imagem pública oficial "hello-world" do Docker Hub (um programa mínimo), cria um contêiner a partir dela, executa e mostra uma mensagem de boas-vindas explicando o que aconteceu. Se estiver no Linux sem o grupo docker, use `sudo` antes de `docker`.',
    code: 'docker --version\ndocker run hello-world',
    expected: 'O primeiro comando mostra um número de versão. O segundo mostra uma mensagem começando com "Hello from Docker!" dizendo que a instalação parece estar funcionando.'
  },
  firstSteps: [
    {
      title: 'Subir um servidor web de teste',
      body: 'Vamos rodar o servidor web nginx (imagem oficial). `-d` roda em segundo plano, `--name` dá um nome ao contêiner e `-p 127.0.0.1:8080:80` liga a porta 8080 do SEU computador à porta 80 do contêiner. O `127.0.0.1` na frente faz o serviço ficar acessível só a partir do seu computador, não da rede. Depois abra http://127.0.0.1:8080 no navegador.',
      code: 'docker run -d --name meu-site -p 127.0.0.1:8080:80 nginx:stable'
    },
    {
      title: 'Ver, parar e remover',
      body: '`docker ps` lista contêineres em execução (`-a` inclui os parados), `docker images` lista as imagens baixadas, `docker stop` para um contêiner e `docker rm` o remove.',
      code: 'docker ps\ndocker images\ndocker stop meu-site\ndocker rm meu-site'
    },
    {
      title: 'Um passo adiante com o Compose',
      body: 'O Docker Compose descreve vários contêineres em um arquivo `compose.yaml` e sobe tudo com um comando. Dentro da pasta que contém o arquivo, `docker compose up -d` inicia os serviços e `docker compose down` os para e remove. Os cursos mostram arquivos prontos.',
      code: 'docker compose up -d\ndocker compose down'
    },
    {
      title: 'Limpar espaço com cuidado',
      body: '`docker system prune` apaga contêineres parados, redes sem uso, imagens "soltas" (sem nome) e cache de construção. Ele pede confirmação. Com `-a` também apaga todas as imagens sem uso e com `--volumes` apaga volumes sem uso, o que pode destruir dados de bancos de dados. Leia a pergunta antes de responder y.',
      code: 'docker system prune'
    }
  ],
  troubleshooting: [
    { problem: 'Docker Desktop não inicia ou diz que a virtualização está desabilitada.', fix: 'Ative a virtualização na BIOS/UEFI (Intel VT-x, AMD-V ou SVM) e confirme que o WSL 2 está instalado (`wsl --status` no PowerShell). Reinicie o computador e abra o Docker Desktop de novo.' },
    { problem: 'No Linux: "permission denied while trying to connect to the Docker daemon socket".', fix: 'Seu usuário não está no grupo `docker`. Use `sudo docker ...` ou, entendendo que o grupo equivale a acesso root, adicione o usuário ao grupo, saia da sessão e entre de novo.' },
    { problem: '"docker: command not found" ou "não reconhecido como comando".', fix: 'No Windows e no macOS, abra o Docker Desktop e espere iniciar; depois feche e abra um novo terminal. No Linux, confirme que a instalação terminou sem erros.' },
    { problem: '"Cannot connect to the Docker daemon" mesmo com o Docker instalado.', fix: 'O mecanismo não está em execução. Abra o Docker Desktop e aguarde, ou no Linux rode `sudo systemctl start docker`.' },
    { problem: 'Erro "port is already allocated" ou "address already in use" ao publicar a porta.', fix: 'Outro programa usa essa porta. Troque o número da porta do seu lado (por exemplo 127.0.0.1:8081:80) ou pare o programa/contêiner que a ocupa.' },
    { problem: 'O disco encheu por causa do Docker.', fix: 'Veja o que ocupa espaço com `docker system df` e remova o que não usa mais com `docker system prune`, lendo a confirmação. Cuidado com `--volumes`.' }
  ],
  safety: [
    'Baixe imagens somente de fontes confiáveis e oficiais (por exemplo as marcadas como Docker Official Image no Docker Hub). Imagens de terceiros desconhecidos podem conter código malicioso.',
    'Baixe o Docker apenas do site oficial (docker.com / docs.docker.com) e, no Linux, use o repositório oficial com a chave de assinatura; nunca desative a verificação de assinatura dos pacotes.',
    'Em estudo, publique portas apenas em 127.0.0.1 (`-p 127.0.0.1:8080:80`). Sem o endereço, a documentação avisa que a porta fica acessível a partir de outras máquinas. Laboratórios deliberadamente vulneráveis nunca devem ficar expostos à internet.',
    'Não use `--privileged` sem entender o que faz: o contêiner deixa de ficar bem isolado do seu computador. Também não monte o socket do Docker (`/var/run/docker.sock`) dentro de um contêiner desconhecido, pois isso dá a ele controle sobre o Docker da sua máquina.',
    'Nunca coloque senhas, chaves ou tokens dentro da imagem nem em repositórios; use variáveis fornecidas na hora de executar e placeholders como <SEU-TOKEN> nos exemplos. Use apenas dados fictícios nos exemplos de estudo, nunca dados pessoais reais.',
    'O grupo `docker` (e `docker-users` no Windows) equivale a acesso administrativo ao computador. Adicione só quem precisa. Se usa firewall como ufw, lembre que portas publicadas pelo Docker podem passar por cima das regras.'
  ],
  links: [
    { label: 'Docker Desktop para Windows (instalação)', url: 'https://docs.docker.com/desktop/setup/install/windows-install/' },
    { label: 'Docker Desktop para Mac (instalação)', url: 'https://docs.docker.com/desktop/setup/install/mac-install/' },
    { label: 'Docker Engine no Ubuntu (instalação)', url: 'https://docs.docker.com/engine/install/ubuntu/' },
    { label: 'Docker Engine no Debian (instalação)', url: 'https://docs.docker.com/engine/install/debian/' },
    { label: 'Usar o Docker sem sudo e aviso sobre o grupo docker', url: 'https://docs.docker.com/engine/install/linux-postinstall/' },
    { label: 'Modo rootless do Docker', url: 'https://docs.docker.com/engine/security/rootless/' }
  ]
}

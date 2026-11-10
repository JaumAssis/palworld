export default {
  intro: 'O Cisco Packet Tracer é um **simulador de redes**: você arrasta computadores, switches e roteadores virtuais para a tela, liga cabos e testa a comunicação sem comprar equipamento. É como um laboratório de eletrônica de brinquedo: dá para errar à vontade, sem quebrar nada. O curso de Redes usa o Packet Tracer para você praticar endereços IP, switches e testes de conectividade.\n\nÉ um programa de estudo da Cisco Networking Academy. Para baixar, é preciso ter uma conta no portal da Cisco Networking Academy (ou no SkillsForAll, conforme a página oficial indicar). Os termos de gratuidade e de acesso mudam: confira os termos atuais na página oficial.',
  requirements: [
    'Windows, macOS ou Ubuntu Linux: confira na página oficial de download os sistemas e versões suportados no momento',
    'Computador com processador de 64 bits, memória e espaço livre conforme a página oficial indicar',
    'Uma conta Cisco Networking Academy (ou SkillsForAll), criada com e-mail e senha só seus',
    'Conexão com a internet para criar a conta, baixar e instalar'
  ],
  os: {
    windows: {
      note: 'Se o seu Windows ou processador não estiver na lista oficial, a página oficial é a referência; não procure instaladores em outros sites.',
      steps: [
        { title: 'Criar ou acessar a conta', body: 'Abra o Resource Hub do Networking Academy (link em Links). A página pede login. Se não tiver conta, siga o cadastro pela página oficial; ela costuma indicar um curso introdutório gratuito de Packet Tracer para quem ainda não é aluno. Os nomes e o processo podem mudar, então siga o que a página mostrar.' },
        { title: 'Proteger a conta', body: 'Use uma senha única, de preferência guardada em um gerenciador de senhas, e ative a autenticação em dois fatores se o portal oferecer. Você fornece dados pessoais à Cisco: leia a política de privacidade do cadastro.' },
        { title: 'Escolher o download do Windows', body: 'No Resource Hub, procure Packet Tracer e escolha a versão para Windows. Baixe a versão estável mais recente que a página oferecer e evite instaladores antigos, que podem estar sem suporte.' },
        { title: 'Executar o instalador', body: 'Dê dois cliques no arquivo baixado, autorize o Windows e siga o assistente com as opções padrão. Aceite os termos de uso somente depois de ler. Depois, na primeira abertura, se perguntar sobre rodar em modo multiusuário, responda No por enquanto. Marque "Keep me logged in" apenas em computador só seu, nunca em computador público ou compartilhado.' },
        { title: 'Abrir e entrar', body: 'Abra o Packet Tracer pelo menu Iniciar. Na primeira execução ele pede login com a mesma conta Networking Academy. Depois você deve ver uma tela cinza e branca com a área de trabalho e a barra de dispositivos embaixo.' }
      ]
    },
    macos: {
      note: 'Confira na página oficial se a sua versão do macOS e o seu tipo de processador estão suportados.',
      steps: [
        { title: 'Entrar no Resource Hub', body: 'Acesse o Resource Hub (link em Links) com sua conta Networking Academy ou SkillsForAll. Sem conta, faça o cadastro pela página oficial, seguindo o que ela descrever.' },
        { title: 'Baixar a versão para macOS', body: 'Escolha Packet Tracer para macOS. Se a página não listar o seu sistema ou processador, a documentação oficial é a referência e este guia não afirma suporte além do que ela diz.' },
        { title: 'Instalar', body: 'O download é uma imagem de disco (.dmg). Abra-a e siga o assistente: aceite a licença depois de ler e escolha Install; o macOS pode pedir a senha da sua conta. Se o macOS pedir confirmação por ser um app baixado da internet, autorize apenas porque você o baixou do site oficial.' },
        { title: 'Abrir e entrar', body: 'No Finder, abra Aplicativos, a pasta Cisco Packet Tracer e o aplicativo. Entre com sua conta quando solicitado.' }
      ]
    },
    linux: {
      note: 'A página oficial cita Ubuntu Linux. Para outras distribuições, a documentação oficial é a referência.',
      steps: [
        { title: 'Baixar para Ubuntu', body: 'No Resource Hub (link em Links), logado com sua conta, escolha Packet Tracer para Ubuntu. O arquivo vem como pacote .deb.' },
        { title: 'Seguir a instrução oficial de instalação', body: 'O PDF oficial de instalação (veja em Links) manda abrir um terminal na pasta do arquivo baixado e instalar com apt, que resolve as dependências. Troque o nome pelo do arquivo que você baixou. Use sudo somente para este comando, pois instalar pacotes exige administrador. O instalador em texto pede que você leia a licença e navegue com a tecla Tab e Enter (o mouse não funciona nele).', code: 'sudo apt-get install ./NOME-DO-ARQUIVO-BAIXADO.deb' },
        { title: 'Abrir e entrar', body: 'Abra o Packet Tracer pelo menu de aplicativos (ou pelo comando `packettracer` no terminal) e entre com a sua conta.' }
      ]
    }
  },
  verify: {
    body: 'Abra o Packet Tracer e entre com sua conta. Para ver a versão instalada, use o menu Help e a opção About.',
    expected: 'o programa abre sem erro, mostra a área de trabalho e a barra de dispositivos na parte inferior, e a janela About mostra o nome e a versão'
  },
  firstSteps: [
    { title: 'Montar a rede', body: 'Na barra inferior, escolha End Devices e arraste dois PCs para a área de trabalho. Depois escolha Network Devices, Switches, e arraste um switch. Em Connections, escolha o cabo de cobre reto (Copper Straight-Through) e ligue cada PC a uma porta do switch. Os nomes exatos dos menus podem variar. Espere as luzes dos cabos ficarem verdes (pode levar alguns segundos).' },
    { title: 'Configurar o IP de cada PC', body: 'Clique no PC, aba Desktop, depois IP Configuration e escolha Static. Use endereços de exemplo da mesma rede. PC0: IP 192.168.10.1, máscara 255.255.255.0. PC1: IP 192.168.10.2, máscara 255.255.255.0. (Faixas 192.0.2.x, de documentação, também servem em um laboratório simulado.) Não precisa de gateway porque a rede tem só um switch.' },
    { title: 'Testar com ping', body: 'No PC0, abra a aba Desktop e o Command Prompt. Digite o comando abaixo. O ping envia pacotes de teste ao outro computador e mostra se ele respondeu. A primeira resposta às vezes falha enquanto a rede aprende os endereços; repita.', code: 'ping 192.168.10.2' },
    { title: 'Salvar o laboratório', body: 'Use File, Save (ou Ctrl+S) e escolha um nome, por exemplo lab-dois-pcs. O arquivo é local e fica no seu computador. Na simulação, não há dados reais, mas evite colocar nomes ou senhas pessoais nos dispositivos.' }
  ],
  troubleshooting: [
    { problem: 'O login não funciona ou a conta não é aceita.', fix: 'Confira se está usando a conta da Networking Academy/SkillsForAll e redefina a senha pelo link oficial. Nunca use contas ou senhas de terceiros.' },
    { problem: 'Não encontro o download do meu sistema.', fix: 'Releia a página oficial do Resource Hub: ela lista os sistemas suportados. Se o seu não aparece, não baixe de outro site; procure a orientação oficial ou use o computador do laboratório da escola.' },
    { problem: 'O ping dá "Request timed out".', fix: 'Confira se os dois PCs estão com IP na mesma rede (os três primeiros números iguais), se a máscara é a mesma e se os cabos estão com luz verde. Tente de novo; a primeira tentativa pode falhar.' },
    { problem: 'As luzes do cabo ficam laranja.', fix: 'É normal por alguns segundos no switch. Se persistir, confira se escolheu o cabo certo e as portas corretas.' },
    { problem: 'A janela do programa abre minúscula ou travada.', fix: 'Reinicie o programa, atualize o driver de vídeo e confira os requisitos da página oficial.' }
  ],
  safety: [
    'Baixe o Packet Tracer apenas do portal oficial da Cisco Networking Academy. Nunca use "cracks", ativadores ou instaladores de sites de terceiros: é um dos caminhos mais comuns para malware.',
    'Proteja sua conta com senha única e autenticação em dois fatores, se disponível. Ela contém dados pessoais enviados no cadastro.',
    'O Packet Tracer é um simulador: os laboratórios não interagem com redes reais. Mesmo assim, não use endereços ou configurações de redes de terceiros.',
    'Não coloque senhas reais ou dados pessoais nas configurações dos dispositivos simulados nem em arquivos que você for compartilhar.'
  ],
  links: [
    { label: 'Resource Hub do Networking Academy (download do Packet Tracer)', url: 'https://www.netacad.com/resources/lab-downloads' },
    { label: 'Instruções oficiais de download e instalação (PDF)', url: 'https://www.netacad.com/skillsforall/files/Cisco_Packet_Tracer_Download_and_Installation_Instructions.pdf' },
    { label: 'Sobre o Packet Tracer (Networking Academy)', url: 'https://www.netacad.com/about-networking-academy/packet-tracer/' },
    { label: 'Alternativa gratuita: documentação oficial do GNS3', url: 'https://docs.gns3.com/' }
  ]
}

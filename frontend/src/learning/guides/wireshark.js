export default {
  intro: 'O Wireshark é um **analisador de pacotes**: ele mostra, um por um, os "envelopes" de dados (pacotes) que entram e saem do seu computador pela rede. Pense nele como uma lupa sobre a rede: em vez de só ver que a página abriu, você enxerga a consulta DNS, a conexão e as respostas que fizeram isso acontecer. Os cursos de Redes e de Cibersegurança usam o Wireshark para você ver na prática os protocolos que estuda na teoria.\n\nCapturas de rede podem conter dados pessoais, endereços e até senhas em texto claro (em protocolos antigos e sem criptografia). Por isso, neste guia você captura apenas o tráfego do seu próprio computador, por poucos segundos, e apaga o arquivo ao terminar. Capturar rede de terceiros sem autorização é indevido e pode violar a lei e a LGPD.',
  requirements: [
    'Windows, macOS ou Linux; confira os sistemas suportados na página oficial de download',
    'Uma conta de usuário com permissão de administrador para instalar (no Windows, o instalador pede autorização)',
    'Conexão com a internet para baixar o instalador e gerar um pouco de tráfego de teste',
    'Uma rede que seja sua (ou autorizada por escrito): sua casa, seu celular como roteador, seu laboratório'
  ],
  os: {
    windows: {
      note: 'O instalador oficial do Windows inclui o Npcap, o driver de captura. Sem ele o Wireshark abre capturas salvas, mas não captura ao vivo.',
      steps: [
        { title: 'Abrir a página oficial de download', body: 'No navegador, digite o endereço do site oficial do Wireshark (wireshark.org) e vá em Download. Confira o domínio e o cadeado (https) antes de baixar. Não use sites de "download grátis" nem espelhos.' },
        { title: 'Escolher o instalador do Windows', body: 'A página oferece instaladores para processador x64 e Arm64. Se não sabe qual é o seu, abra Configurações, Sistema, Sobre, e veja "Tipo de sistema". Baixe a versão estável mais recente.' },
        { title: 'Conferir a integridade (opcional, recomendado)', body: 'A página de download publica os hashes dos arquivos em um arquivo de assinaturas. Você pode comparar o hash do arquivo baixado com o publicado. No PowerShell, o comando abaixo calcula o hash SHA-256 (troque o nome pelo do seu arquivo).', code: 'Get-FileHash .\\NOME-DO-INSTALADOR.exe -Algorithm SHA256' },
        { title: 'Executar o instalador', body: 'Dê dois cliques no arquivo baixado e autorize o Windows a continuar. Aceite os termos e, nas telas de componentes e tarefas adicionais, mantenha as opções padrão se estiver em dúvida.' },
        { title: 'Instalar o Npcap quando o instalador oferecer', body: 'O Npcap é o driver que permite ao Wireshark "escutar" a placa de rede. Ele faz parte do pacote oficial: deixe esta etapa marcada e siga as opções padrão, a menos que seu professor oriente diferente.' },
        { title: 'Concluir', body: 'Finalize o assistente (reiniciar o computador só se ele pedir). Procure "Wireshark" no menu Iniciar. Deve abrir a tela de boas-vindas com uma lista de interfaces de rede.' }
      ]
    },
    macos: {
      note: 'No macOS, o Wireshark só captura ao vivo depois de instalar o componente ChmodBPF, que vem na própria imagem de disco oficial (veja o passo de instalação). Se a captura der erro de permissão, consulte a documentação oficial para macOS.',
      steps: [
        { title: 'Baixar o pacote oficial', body: 'Em wireshark.org, página Download, escolha a imagem de disco (.dmg) do macOS. A página oferece uma versão universal, que serve para processadores Intel e Apple. Baixe a versão estável mais recente.' },
        { title: 'Abrir a imagem de disco', body: 'Dê dois cliques no arquivo .dmg. Uma janela abre com o instalador e o aplicativo.' },
        { title: 'Instalar', body: 'Arraste o Wireshark para a pasta Aplicativos. Para poder capturar, abra também o arquivo Install ChmodBPF.pkg que está na imagem de disco: ele instala o ChmodBPF, um serviço que libera a captura de pacotes ao seu usuário sem precisar rodar o Wireshark como administrador. Se o macOS avisar que o app foi baixado da internet, confirme que veio do site oficial e autorize. O arquivo "Read me first" da imagem tem mais detalhes.' },
        { title: 'Abrir pela primeira vez', body: 'Abra o Wireshark em Aplicativos. A tela de boas-vindas deve listar as interfaces de rede, como Wi-Fi (o nome varia).' }
      ]
    },
    linux: {
      note: 'Este caminho é para Debian/Ubuntu. Outras distribuições usam outro gerenciador de pacotes; veja o capítulo de instalação do Guia do Usuário oficial. Pacotes de distribuição podem estar desatualizados.',
      steps: [
        { title: 'Abrir o terminal', body: 'Terminal é a janela onde você digita comandos. Em muitas distribuições, o atalho é Ctrl+Alt+T.' },
        { title: 'Instalar o pacote', body: 'O Guia do Usuário oficial indica instalar com o gerenciador de pacotes (a página de download também cita um repositório PPA para Ubuntu, caso queira uma versão mais nova). O `sudo` executa o comando como administrador; aqui ele é necessário para instalar software no sistema.', code: 'sudo apt update\nsudo apt install wireshark' },
        { title: 'Entender a permissão de captura', body: 'Instalar não dá ao seu usuário o direito de capturar pacotes. A documentação oficial manda seguir o procedimento do arquivo README.Debian do pacote. Nunca resolva isso rodando o Wireshark inteiro como root: o certo é dar permissão só ao componente de captura.' },
        { title: 'Ler o README do pacote', body: 'O comando abaixo mostra o texto oficial do pacote Debian sobre captura sem root. Leia com calma e siga os passos descritos (se o instalador perguntar se usuários comuns podem capturar pacotes, leia a explicação antes de responder). Saia da leitura com a tecla q.', code: 'zcat /usr/share/doc/wireshark-common/README.Debian.gz | less' },
        { title: 'Aplicar a mudança de grupo', body: 'Se as instruções incluírem adicionar seu usuário a um grupo, é preciso encerrar a sessão (logout) e entrar de novo para valer. Depois abra o Wireshark pelo menu de aplicativos, sem sudo.' }
      ]
    }
  },
  verify: {
    body: 'Abra o Wireshark pelo menu de aplicativos. Na tela de boas-vindas, confira se a lista de interfaces aparece e se há um gráfico de atividade ao lado da interface que você está usando (Wi-Fi ou cabo).',
    code: 'wireshark --version',
    expected: 'mostra o nome do programa e um número de versão (rode no terminal; no Windows, pode usar o PowerShell se o comando estiver no PATH, ou apenas confirmar pelo menu Ajuda, Sobre o Wireshark)'
  },
  firstSteps: [
    { title: 'Capturar poucos segundos do seu próprio tráfego', body: 'Na tela de boas-vindas, dê dois cliques na interface que mostra atividade (a que você usa para navegar). A captura começa e a lista de pacotes se enche. Abra um site no navegador por alguns segundos e depois pare a captura no botão quadrado vermelho da barra de ferramentas (ou no menu Capture, Stop).' },
    { title: 'Filtrar o que aparece', body: 'A barra de filtro de exibição fica acima da lista. Digite um filtro e aperte Enter (sem Enter, nada muda). O filtro só esconde pacotes: nenhum é apagado. Para voltar a ver tudo, use o botão de limpar à direita do campo. O endereço no último exemplo é de documentação, só um modelo: troque pelo IP que aparece na sua captura.', code: 'dns\nhttp\nip.addr == 192.0.2.10' },
    { title: 'Ler os três painéis', body: 'Painel de cima (lista): um pacote por linha, com tempo, origem, destino, protocolo e resumo. Painel do meio (detalhes): ao selecionar um pacote, mostra cada camada do protocolo em árvore que você pode expandir. Painel de baixo (bytes): os bytes crus do pacote; selecionar um campo nos detalhes destaca os bytes correspondentes.' },
    { title: 'Salvar, abrir e apagar', body: 'Para salvar, use o menu File, Save As; para abrir um arquivo, File, Open (também dá para arrastar o arquivo para a janela). O formato nativo é o pcapng. Como este arquivo é seu e contém seu tráfego, apague-o ao terminar o exercício, inclusive da lixeira. Para praticar sem expor ninguém, o wiki oficial do projeto mantém uma página de capturas de exemplo (veja em Links); verifique o que cada arquivo contém antes de abrir.' }
  ],
  troubleshooting: [
    { problem: 'A lista de interfaces aparece vazia ou sem permissão para capturar.', fix: 'No Windows, reinstale pelo instalador oficial deixando o Npcap marcado. No Linux, revise o README.Debian do pacote e lembre de sair e entrar na sessão após mudanças de grupo. Não resolva rodando tudo como administrador/root.' },
    { problem: 'A captura mostra só tráfego "estranho" ou nenhum pacote do navegador.', fix: 'Você pode ter escolhido a interface errada. Volte à tela de boas-vindas e escolha a que mostra atividade (Wi-Fi ou Ethernet). Máquinas virtuais e VPNs criam interfaces extras.' },
    { problem: 'Não vejo o conteúdo das páginas (só dados ilegíveis).', fix: 'É esperado: sites com HTTPS são criptografados. Você vê DNS, endereços e tamanhos, mas não o conteúdo. Isso é uma boa notícia para a sua privacidade.' },
    { problem: 'O filtro fica vermelho ou não filtra.', fix: 'Confira a digitação (nomes de protocolo costumam ser em minúsculas) e aperte Enter. Para operadores como ==, deixe espaços ao redor.' },
    { problem: 'Hash do instalador não confere.', fix: 'Não instale. Apague o arquivo e baixe de novo a partir do site oficial, em uma rede confiável.' }
  ],
  safety: [
    'Capture apenas a sua rede e os seus dispositivos, ou redes com autorização por escrito. Capturar tráfego de outras pessoas pode violar a lei e a LGPD.',
    'Capturas guardam dados pessoais (endereços, nomes de sites visitados) e, em protocolos antigos sem criptografia, até senhas. Trate o arquivo como informação sensível.',
    'Não compartilhe arquivos de captura (nem em fóruns, nem por mensagem). Se precisar mostrar algo, use as capturas de exemplo públicas do próprio projeto e confira o conteúdo antes.',
    'Capture o mínimo necessário (poucos segundos) e apague o arquivo quando terminar o exercício.',
    'Baixe somente do site oficial e, de preferência, confira o hash. Nunca use versões crackeadas ou de espelhos. Não rode o Wireshark inteiro como root/administrador para contornar permissão.'
  ],
  links: [
    { label: 'Página oficial de download do Wireshark', url: 'https://www.wireshark.org/download.html' },
    { label: 'Guia do Usuário oficial (instalação e uso)', url: 'https://www.wireshark.org/docs/wsug_html_chunked/' },
    { label: 'Instalação no Guia do Usuário (Windows, macOS, Linux)', url: 'https://www.wireshark.org/docs/wsug_html_chunked/ChapterBuildInstall.html' },
    { label: 'Filtros de exibição no Guia do Usuário', url: 'https://www.wireshark.org/docs/wsug_html_chunked/ChWorkBuildDisplayFilterSection.html' },
    { label: 'Capturas de exemplo (wiki oficial)', url: 'https://wiki.wireshark.org/SampleCaptures' }
  ]
}

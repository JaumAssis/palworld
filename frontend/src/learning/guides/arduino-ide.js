export default {
  intro: 'A **Arduino IDE** é o programa onde você escreve o código (chamado de "sketch"), confere se ele está correto e o envia para a placa Arduino por um cabo USB. Pense nela como o "bloco de notas" especializado para conversar com a placa.\n\nO curso de Arduino usa a IDE para os exercícios práticos. Se você ainda não tem uma placa, há uma alternativa gratuita no navegador (simulador), explicada nos links.',
  requirements: [
    'Computador com Windows, macOS ou Linux (confira os sistemas suportados na página oficial de download).',
    'Uma placa Arduino (por exemplo, Uno) e um cabo USB de DADOS. Alguns cabos servem só para carregar bateria e não transmitem dados.',
    'Internet para baixar a IDE e, depois, placas e bibliotecas adicionais.',
    'Menores de idade: peça supervisão de um adulto nas montagens eletrônicas.'
  ],
  os: {
    windows: {
      note: 'O nome exato dos botões no site pode variar. Procure sempre pelo download da versão estável mais recente da Arduino IDE.',
      steps: [
        { title: 'Abrir a página oficial', body: 'No navegador, abra a página oficial de software (link abaixo). Confira que o domínio é arduino.cc e que a conexão usa https (cadeado).' },
        { title: 'Baixar o instalador', body: 'Escolha a versão estável mais recente da Arduino IDE para Windows. Evite sites de terceiros e espelhos.' },
        { title: 'Executar o instalador', body: 'Abra o arquivo baixado e siga o assistente. Se o Windows perguntar se você confia no programa, confira que o editor mostrado é a Arduino.' },
        { title: 'Drivers', body: 'Aceite a instalação de drivers quando o assistente oferecer: eles permitem que o Windows reconheça a placa. Se a placa não for reconhecida depois, siga a documentação oficial da Arduino sobre drivers para o seu modelo.' },
        { title: 'Abrir a IDE', body: 'Abra a Arduino IDE pelo Menu Iniciar. Você deve ver um editor de texto, uma área de mensagens embaixo e botões de verificar e enviar no topo.' }
      ]
    },
    macos: {
      steps: [
        { title: 'Abrir a página oficial', body: 'No navegador, abra a página oficial de software (link abaixo), com domínio arduino.cc e https.' },
        { title: 'Baixar a IDE para macOS', body: 'Escolha a versão estável mais recente para macOS, no arquivo compatível com o seu Mac, conforme as opções da página.' },
        { title: 'Instalar', body: 'Abra o arquivo baixado e siga a documentação oficial de instalação para macOS. Em geral, o aplicativo é arrastado para a pasta Aplicativos.' },
        { title: 'Primeira abertura', body: 'O macOS pode avisar que o aplicativo veio da internet. Confirme apenas se você baixou do site oficial.' }
      ]
    },
    linux: {
      note: 'Aqui o foco é Debian/Ubuntu. Outras distribuições usam outro gerenciador de pacotes; consulte a documentação oficial da Arduino. Os passos de Linux não foram conferidos linha a linha na documentação oficial: confirme na página de instalação da Arduino.',
      steps: [
        { title: 'Baixar a versão para Linux', body: 'Na página oficial de software, baixe a versão estável mais recente para Linux, compatível com a arquitetura do seu computador.' },
        { title: 'Seguir a documentação de instalação', body: 'Siga a documentação oficial da Arduino IDE para o formato baixado. Se o arquivo for um AppImage (um programa em arquivo único, sem instalador), dê permissão de execução apenas ao arquivo, para o seu usuário. Em algumas versões recentes do Ubuntu o AppImage pode pedir o pacote `libfuse2`; se acontecer, siga a orientação da documentação oficial.', code: 'chmod u+x CAMINHO-DO-ARQUIVO-BAIXADO' },
        { title: 'Permissão para a porta serial', body: 'No Linux, a porta da placa costuma pertencer a um grupo do sistema (muitas distribuições usam `dialout`). Adicione SEU usuário a esse grupo, em vez de liberar a porta para todos. Depois, saia da sessão e entre de novo.', code: 'sudo usermod -aG dialout $USER' },
        { title: 'Abrir a IDE', body: 'Abra a Arduino IDE. Se a placa não aparecer na lista de portas, revise o grupo do passo anterior e o cabo USB.' }
      ]
    }
  },
  verify: { body: 'Conecte a placa ao computador com o cabo USB e abra a IDE. No menu de placa e porta, a placa deve aparecer ligada a uma porta (no Windows, algo como COM; no Linux e macOS, um caminho de dispositivo).', code: 'Menu Ferramentas > Porta (o nome exato do menu pode variar)', expected: 'A sua placa aparece listada em uma porta serial disponível.' },
  firstSteps: [
    { title: 'Abrir o exemplo Blink', body: 'No menu Arquivo, abra Exemplos, depois 01.Basics, depois Blink. Esse exemplo pisca o LED que já vem na placa.' },
    { title: 'Escolher placa e porta', body: 'Selecione o modelo da sua placa e a porta em que ela aparece. Se o modelo não estiver listado, instale o pacote da placa pelo Gerenciador de Placas.' },
    { title: 'Enviar para a placa', body: 'Clique no botão de enviar (seta para a direita). A IDE compila e envia o programa. Quando terminar, o LED da placa deve piscar.' },
    { title: 'Usar o Monitor Serial', body: 'O Monitor Serial é uma janela que mostra mensagens que a placa envia ao computador. Abra-o pelo menu Ferramentas, ajuste a velocidade (baud) ao valor usado no código e veja as mensagens do seu programa.' }
  ],
  troubleshooting: [
    { problem: 'A porta não aparece na lista.', fix: 'Troque o cabo: use um cabo USB de dados. Teste outra porta USB do computador e reconecte a placa.' },
    { problem: 'No Windows, a placa aparece como dispositivo desconhecido.', fix: 'Instale os drivers conforme a documentação oficial da Arduino. Placas de terceiros podem pedir drivers do fabricante, baixados só do site dele.' },
    { problem: 'No Linux, erro de permissão ao enviar o código.', fix: 'Adicione seu usuário ao grupo da porta serial (muitas vezes `dialout`) e reinicie a sessão. Não libere a porta para todos os usuários nem rode a IDE como administrador.' },
    { problem: 'Erro ao compilar dizendo que uma biblioteca não foi encontrada.', fix: 'Abra o Gerenciador de Bibliotecas, procure pelo nome e instale a biblioteca indicada no tutorial.' },
    { problem: 'O envio falha.', fix: 'Confirme que o modelo de placa selecionado é o da sua placa física e que a porta correta está escolhida. Depois, tente enviar de novo.' }
  ],
  safety: [
    'Antes de conectar qualquer fonte externa, saiba a tensão que a placa e os componentes aceitam. Tensão errada pode queimar a placa ou machucar.',
    'NUNCA ligue a placa ou circuitos diretamente à rede elétrica da tomada. Use a USB do computador ou fontes adequadas indicadas na documentação da placa.',
    'Menores de idade devem montar circuitos com supervisão de um adulto.',
    'Instale bibliotecas pelo Gerenciador de Bibliotecas e confira o autor e a origem. Bibliotecas de terceiros rodam na sua placa, então prefira as de fontes conhecidas.',
    'Não envie sketches de origem desconhecida sem ler o código antes.'
  ],
  links: [
    { label: 'Página oficial de download da Arduino IDE', url: 'https://www.arduino.cc/en/software/' },
    { label: 'Wokwi: simulador de eletrônica online (documentação oficial)', url: 'https://docs.wokwi.com/' }
  ]
}

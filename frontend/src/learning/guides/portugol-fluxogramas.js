export default {
  intro: 'Para o curso de Lógica de Programação você não precisa instalar uma linguagem "de verdade". Estas ferramentas ajudam a treinar o raciocínio: o **Portugol Studio** executa algoritmos escritos em português; o **diagrams.net** (também chamado draw.io) desenha fluxogramas; e o teste de mesa no papel ou no Python Tutor mostra o passo a passo do que acontece.\n\nPortugol é uma forma de escrever algoritmos em português estruturado, bem próxima do que o curso ensina.',
  requirements: [
    'Computador com acesso à internet.',
    'Portugol Studio: o site oficial oferece instalador para Windows; para outros sistemas, confira a página oficial.',
    'diagrams.net: funciona no navegador, sem instalar nada; também há aplicativo de desktop.',
    'Papel e lápis para o teste de mesa.'
  ],
  os: {
    todos: {
      note: 'Os passos dependem da ferramenta; faça só o que for usar. Os nomes de botões podem variar.',
      steps: [
        { title: 'Portugol Studio: abrir o site oficial', body: 'Acesse o site oficial do Portugol Studio (link abaixo). A página oferece download para Windows e avisa que as versões para macOS Big Sur e Monterey têm problemas e que o funcionamento não é garantido. Para outros sistemas, siga a página oficial.' },
        { title: 'Portugol Studio: baixar e instalar', body: 'Baixe somente pelo link da página oficial. Execute o instalador e siga o assistente. Se o programa pedir Java ou outro componente, siga a mensagem que aparecer e a página oficial.' },
        { title: 'Portugol Studio: abrir', body: 'Abra o Portugol Studio. Você deve ver um editor de texto e botões para executar o algoritmo.' },
        { title: 'diagrams.net: usar online', body: 'No site oficial (link abaixo), use a opção de começar a diagramar. A página informa que não exige conta; escolha onde salvar, por exemplo, no seu dispositivo.' },
        { title: 'diagrams.net: aplicativo de desktop (opcional)', body: 'Se preferir salvar localmente, baixe o aplicativo de desktop pelo site oficial ou pelas releases oficiais (link abaixo), escolhendo o arquivo do seu sistema (instalador no Windows, dmg no macOS, deb, AppImage ou rpm no Linux).' },
        { title: 'Python Tutor', body: 'O Python Tutor é um site gratuito, no navegador, que mostra passo a passo a execução de código, com variáveis e estruturas visuais. Não precisa instalar.' }
      ]
    }
  },
  verify: { body: 'Abra o Portugol Studio e o diagrams.net. Em cada um, crie um arquivo novo.', code: 'Portugol Studio: novo arquivo / diagrams.net: página em branco', expected: 'O Portugol Studio mostra um editor de texto e o diagrams.net mostra uma área de desenho em branco.' },
  firstSteps: [
    { title: 'Primeiro algoritmo no Portugol Studio', body: 'Crie um arquivo novo e escreva um algoritmo que lê um nome e escreve um cumprimento. Execute pelo botão de executar e responda no console. Use só nomes fictícios, como Maria Exemplo.', code: `programa {
  funcao inicio() {
    cadeia nome
    escreva("Digite um nome: ")
    leia(nome)
    escreva("Ola, ", nome, "!")
  }
}` },
    { title: 'Primeiro fluxograma', body: 'No diagrams.net, desenhe: um símbolo de início, um retângulo de processo, um losango de decisão com saídas "sim" e "não", e um símbolo de fim. Conecte tudo com setas.' },
    { title: 'Exportar', body: 'Use a opção de exportar do menu Arquivo para salvar o fluxograma como imagem ou PDF. A página oficial cita formatos como SVG, PNG e PDF.' },
    { title: 'Teste de mesa', body: 'No papel, faça uma tabela com uma coluna por variável e uma linha por passo do algoritmo. Siga o algoritmo e anote como cada valor muda. Compare com o resultado do programa.' }
  ],
  troubleshooting: [
    { problem: 'O Portugol Studio não abre depois de instalar.', fix: 'Reinstale baixando de novo da página oficial. Se uma mensagem citar Java ou outro componente, siga a mensagem e a página oficial.' },
    { problem: 'Meu sistema não é Windows e não encontro download.', fix: 'Consulte a página oficial do projeto para as opções atuais. Não use downloads de sites não oficiais.' },
    { problem: 'O algoritmo dá erro ao executar.', fix: 'Leia a mensagem de erro, que costuma apontar a linha. Confira chaves, aspas e o tipo das variáveis.' },
    { problem: 'Perdi o fluxograma ao fechar o navegador.', fix: 'Escolha onde salvar o arquivo ao criar o diagrama e salve de vez em quando.' }
  ],
  safety: [
    'Baixe o Portugol Studio apenas pelo botão de download do instalador ou pela página de releases do repositório oficial. Alguns botões de "Download" em outras seções do site apontam para sites de terceiros não relacionados: não clique neles. Evite espelhos e cópias.',
    'Nos exemplos e no teste de mesa, use dados fictícios, nunca dados pessoais reais.',
    'Em ferramentas online, não coloque dados pessoais, senhas ou segredos nos diagramas.',
    'No Python Tutor, o código que você digita vai para o site; não cole nele código confidencial.'
  ],
  links: [
    { label: 'Site oficial do Portugol Studio', url: 'https://univali-lite.github.io/Portugol-Studio/' },
    { label: 'Repositório oficial do Portugol Studio (GitHub)', url: 'https://github.com/UNIVALI-LITE/Portugol-Studio' },
    { label: 'diagrams.net (draw.io)', url: 'https://www.drawio.com/' },
    { label: 'Aplicativo de desktop do draw.io (releases oficiais, GitHub)', url: 'https://github.com/jgraph/drawio-desktop/releases' },
    { label: 'Python Tutor', url: 'https://pythontutor.com/' }
  ]
}

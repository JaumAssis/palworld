export default {
  intro: 'O **SPED** (Sistema Público de Escrituração Digital) é o conjunto de obrigações em que empresas enviam escriturações fiscais e contábeis em formato digital ao governo. A Receita Federal oferece programas gratuitos (geradores, validadores e visualizadores, muitas vezes chamados de **PVA**, Programa Validador e Assinador), que conferem se um arquivo está no formato correto. Alguns programas também ajudam a gerar a escrituração.\n\nIMPORTANTE: o curso de SPED é conceitual e usa SOMENTE dados fictícios. Este guia mostra onde ficam os programas oficiais e como instalá-los para conhecer a tela. A transmissão oficial de escrituração é responsabilidade do contribuinte e do contador e NÃO faz parte do estudo. O conteúdo é educacional e não substitui orientação contábil ou jurídica.',
  requirements: [
    'Computador com Windows ou Linux: as páginas oficiais de download listam instaladores para esses sistemas. Confira sempre a página de cada programa.',
    'Java: as páginas consultadas não citam Java. Se algum programa pedir, siga a página oficial do programa.',
    'Arquivos de exemplo do curso ou dados 100% fictícios. Nunca use arquivos fiscais reais.',
    'Nenhum certificado digital real é necessário nem deve ser usado no estudo.'
  ],
  os: {
    windows: {
      note: 'Os programas e suas versões mudam com o tempo; use sempre a página oficial da Receita Federal. A página da EFD-Contribuições cita possíveis conflitos com antivírus e permissões de execução; se isso ocorrer em qualquer programa, siga o que a página oficial dele orienta.',
      steps: [
        { title: 'Abrir a página oficial', body: 'Acesse o portal da Receita Federal em gov.br (confira o domínio gov.br e o https). Na página do SPED, escolha o programa que o curso cita: ECD, ECF, EFD ICMS IPI ou EFD-Contribuições.' },
        { title: 'Entender cada programa', body: 'ECD é a escrituração contábil digital; ECF é a escrituração contábil fiscal; EFD ICMS IPI e EFD-Contribuições tratam de escrituração fiscal. O curso explica cada uma em detalhe.' },
        { title: 'Baixar o instalador', body: 'Na página do programa, use a opção de download para Windows. As páginas oferecem versões de 64 e de 32 bits; escolha a que corresponde ao seu Windows (e confira o rótulo do botão na página). O arquivo pode ser servido por um endereço oficial do governo diferente de gov.br, como fazenda.gov.br; só baixe pelos botões da página oficial.' },
        { title: 'Instalar', body: 'Abra o instalador e siga o assistente. Se algum passo não estiver claro, siga a página oficial do programa. Não desative o antivírus.' },
        { title: 'Abrir o programa', body: 'Abra o programa pelo Menu Iniciar. Ele deve mostrar a tela principal do programa escolhido.' },
        { title: 'Usar apenas dados fictícios', body: 'Explore os menus e campos com arquivos de exemplo do curso. Não importe arquivos reais nem cadastre empresa real.' }
      ]
    },
    linux: {
      note: 'As páginas oficiais oferecem um script de instalação para Linux x86_64. Se algum passo não estiver confirmado, siga a página oficial do programa.',
      steps: [
        { title: 'Abrir a página oficial', body: 'Acesse o portal da Receita Federal em gov.br e vá à página do SPED. Escolha o programa que o curso cita.' },
        { title: 'Baixar o instalador para Linux', body: 'Na página do programa, em outros sistemas operacionais, escolha a opção de Linux. O arquivo é um script com extensão sh.' },
        { title: 'Ler antes de executar', body: 'Abra o script em um editor de texto e leia. Só execute se você baixou do site oficial. Dê permissão de execução apenas a esse arquivo (a página da ECF cita o `chmod +x`; o procedimento pode variar conforme o ambiente gráfico).', code: 'chmod u+x CAMINHO-DO-INSTALADOR.sh' },
        { title: 'Executar o instalador', body: 'Siga as instruções da página oficial do programa. Evite usar sudo se a página não pedir.', code: './CAMINHO-DO-INSTALADOR.sh' },
        { title: 'Abrir o programa', body: 'Abra o programa pelo menu de aplicativos ou como a página oficial indicar. Use apenas arquivos de exemplo do curso.' }
      ]
    }
  },
  verify: { body: 'Abra o programa instalado. Ele deve iniciar sem erros e mostrar a tela principal. Não cadastre empresa real.', code: 'Abrir o programa pelo menu de aplicativos', expected: 'A janela principal do programa abre e mostra menus para escrituração e validação.' },
  firstSteps: [
    { title: 'Conhecer a tela', body: 'Percorra os menus sem inserir dados reais. Identifique onde ficam as opções de importar arquivo, validar e assinar, apenas para saber que existem.' },
    { title: 'Validar um arquivo de exemplo', body: 'Se o curso fornecer um arquivo fictício, use a função de validação do programa e leia as mensagens de erro e aviso. O objetivo é entender o que é validar, não enviar nada.' }
  ],
  troubleshooting: [
    { problem: 'O instalador foi bloqueado pelo antivírus.', fix: 'Confirme que baixou do site oficial gov.br. Alguns antivírus e permissões de execução podem gerar conflitos (a página da EFD-Contribuições avisa isso). Consulte a FAQ do programa e o suporte oficial, sem desativar o antivírus por conta própria.' },
    { problem: 'No Linux, o script não executa.', fix: 'Confira a permissão de execução do arquivo e se escolheu o arquivo para a arquitetura correta (x86_64).' },
    { problem: 'Não sei qual programa baixar.', fix: 'Veja no curso qual obrigação está sendo estudada (ECD, ECF, EFD ICMS IPI ou EFD-Contribuições) e baixe só esse.' },
    { problem: 'O programa pede certificado digital.', fix: 'Pare. Não use certificado real no estudo. Use apenas as telas e arquivos de exemplo do curso.' }
  ],
  safety: [
    'NUNCA use certificado digital real, dados de empresa real, CNPJ ou CPF reais, nem arquivos fiscais reais para estudar. Use só dados fictícios do curso.',
    'Baixe os programas apenas pelos botões das páginas oficiais da Receita Federal (gov.br). As páginas não publicam checksum para conferência. Desconfie de instaladores de terceiros e de links recebidos por e-mail ou WhatsApp que imitam a Receita Federal: são golpes comuns.',
    'A transmissão oficial de escrituração é responsabilidade do contribuinte e do contador e não faz parte do estudo.',
    'O conteúdo é educacional e não substitui orientação contábil ou jurídica.',
    'Escriturações reais contêm dados fiscais sensíveis. Em uso profissional, guarde backups com segurança e limite o acesso, conforme a LGPD.'
  ],
  links: [
    { label: 'Página oficial do SPED (Receita Federal)', url: 'https://www.gov.br/receitafederal/pt-br/assuntos/orientacao-tributaria/declaracoes-e-demonstrativos/sped-sistema-publico-de-escrituracao-digital' },
    { label: 'Download oficial: ECD', url: 'https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/download/sped/ecd' },
    { label: 'Download oficial: ECF', url: 'https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/download/sped/ecf' },
    { label: 'Download oficial: EFD ICMS IPI', url: 'https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/download/sped/efdi' },
    { label: 'Download oficial: EFD-Contribuições', url: 'https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/download/sped/efdc' }
  ]
}

export default {
  title: 'Classificando a nuvem',
  summary: 'Separe modelos de serviço, custos, implantação, responsabilidades, armazenamento e pilares de arquitetura.',
  phases: [
    {
      title: 'IaaS, PaaS ou SaaS',
      intro: 'No IaaS o provedor entrega infraestrutura (máquinas virtuais, discos, redes). No PaaS ele entrega uma plataforma onde você só envia o código. No SaaS ele entrega o software pronto, usado por navegador ou aplicativo.',
      prompt: 'Coloque cada serviço no modelo a que pertence.',
      buckets: ['IaaS', 'PaaS', 'SaaS'],
      items: [
        { text: 'Máquina virtual em que a pessoa escolhe e administra o sistema operacional', bucket: 0, why: 'Receber a máquina e cuidar do sistema operacional é o traço do IaaS.' },
        { text: 'Disco virtual anexado a uma máquina na nuvem', bucket: 0, why: 'Armazenamento e rede de base são recursos de infraestrutura.' },
        { text: 'Plataforma onde se envia o código e ela cuida do servidor e do ambiente de execução', bucket: 1, why: 'O cliente só entrega o código, e a plataforma cuida do resto.' },
        { text: 'Banco de dados gerenciado em que o provedor cuida de instalação, atualizações e backups', bucket: 1, why: 'O provedor assume o sistema e o motor do banco, e o cliente cuida só dos dados e do uso.' },
        { text: 'E-mail corporativo acessado pelo navegador', bucket: 2, why: 'É software pronto, entregue como serviço.' },
        { text: 'Editor de planilhas online', bucket: 2, why: 'O provedor cuida de tudo, e a pessoa só usa o software.' },
        { text: 'Rede virtual com sub-redes definidas pelo cliente', bucket: 0, why: 'Rede virtual é um bloco de infraestrutura.' },
        { text: 'Sistema de videoconferência contratado por assinatura', bucket: 2, why: 'Software pronto, usado como serviço mediante assinatura.' }
      ],
      hint: 'Pergunte o que o cliente recebe: máquina, plataforma para o código ou software pronto.',
      explanation: 'Quanto mais para a direita, menos o cliente administra: no IaaS ele cuida do sistema operacional para cima, no PaaS apenas do aplicativo e dos dados, e no SaaS somente do uso e das contas. A classificação se faz pelo que o provedor entrega pronto.'
    },
    {
      title: 'CAPEX ou OPEX',
      intro: 'CAPEX é o investimento inicial em bens, como comprar servidores. OPEX é a despesa recorrente, paga conforme o uso ou por assinatura. A nuvem costuma trocar o CAPEX do servidor próprio pelo OPEX do pagamento por uso.',
      prompt: 'Classifique cada gasto como CAPEX ou OPEX.',
      buckets: ['CAPEX (investimento)', 'OPEX (despesa recorrente)'],
      items: [
        { text: 'Comprar servidores físicos para o próprio datacenter', bucket: 0, why: 'É um investimento inicial em equipamento.' },
        { text: 'Fatura mensal de máquinas virtuais na nuvem', bucket: 1, why: 'É um gasto recorrente, ligado ao uso.' },
        { text: 'Construir uma sala de servidores com refrigeração', bucket: 0, why: 'Obra e instalações são investimentos em bens duráveis.' },
        { text: 'Assinatura mensal de um software como serviço', bucket: 1, why: 'Assinaturas são despesas recorrentes.' },
        { text: 'Pagar por gigabyte armazenado a cada mês', bucket: 1, why: 'A cobrança acompanha o consumo, e se repete.' },
        { text: 'Adquirir equipamentos de rede para o datacenter próprio', bucket: 0, why: 'É compra de bens para uso por vários anos.' }
      ],
      hint: 'Compra de bem durável é CAPEX; pagamento que se repete conforme o uso é OPEX.',
      explanation: 'No modelo tradicional a empresa compra a capacidade máxima de antemão (CAPEX), mesmo que sobre. Na nuvem paga-se conforme o uso (OPEX) e a capacidade acompanha a demanda. Isso reduz o investimento inicial, mas exige acompanhar a fatura.'
    },
    {
      title: 'Pública, privada ou híbrida',
      intro: 'Na nuvem pública, a infraestrutura é de um provedor e compartilhada entre vários clientes. Na privada, é de uso exclusivo de uma organização. Na híbrida, a organização combina as duas, ou datacenter próprio e nuvem, de forma integrada.',
      prompt: 'Classifique cada descrição no modelo de implantação.',
      buckets: ['Nuvem pública', 'Nuvem privada', 'Nuvem híbrida'],
      items: [
        { text: 'Recursos de um provedor, compartilhados entre muitos clientes e contratados pela internet', bucket: 0, why: 'Infraestrutura de provedor compartilhada é a definição de pública.' },
        { text: 'Qualquer empresa abre uma conta e passa a pagar apenas pelo que usar', bucket: 0, why: 'Acesso aberto a vários clientes, com pagamento por uso, é típico da pública.' },
        { text: 'Infraestrutura em nuvem usada exclusivamente pelos departamentos de uma única empresa', bucket: 1, why: 'Uso exclusivo de uma organização caracteriza a privada.' },
        { text: 'Nuvem hospedada por um terceiro, mas dedicada e isolada para uma única organização', bucket: 1, why: 'Mesmo hospedada por terceiro, a infraestrutura é de uso exclusivo de uma organização.' },
        { text: 'Dados sensíveis ficam no datacenter próprio e os picos de demanda vão para um provedor', bucket: 2, why: 'Combinar ambiente próprio e nuvem pública é híbrido.' },
        { text: 'Sistemas do datacenter da empresa conectados a serviços de um provedor público', bucket: 2, why: 'A integração entre os dois mundos define a híbrida.' }
      ],
      hint: 'Veja quem pode usar a infraestrutura e se há mistura de ambientes.',
      explanation: 'O critério é quem usa e onde está a infraestrutura. Pública é compartilhada entre muitos clientes, privada é exclusiva de uma organização, e híbrida combina ambientes distintos com integração entre eles. Uma nuvem privada pode ser operada por terceiros ou pela própria empresa.'
    },
    {
      title: 'Quem cuida de quê no IaaS',
      intro: 'Na responsabilidade compartilhada, o provedor cuida da segurança e da operação da nuvem em si, e o cliente cuida do que coloca nela. No IaaS, o limite fica no hipervisor: o cliente administra do sistema operacional da máquina virtual para cima.',
      prompt: 'Em um serviço IaaS, quem cuida de cada item?',
      buckets: ['Provedor', 'Cliente'],
      items: [
        { text: 'Servidores físicos e a energia do datacenter', bucket: 0, why: 'A infraestrutura física é sempre do provedor.' },
        { text: 'Camada de virtualização (hipervisor)', bucket: 0, why: 'O provedor opera a virtualização que sustenta as máquinas virtuais.' },
        { text: 'Atualizações do sistema operacional da máquina virtual', bucket: 1, why: 'No IaaS o sistema operacional é do cliente.' },
        { text: 'Aplicações instaladas na máquina virtual', bucket: 1, why: 'O cliente instala e mantém o que roda na máquina.' },
        { text: 'Regras de firewall das suas máquinas virtuais', bucket: 1, why: 'Controlar quem acessa suas máquinas é responsabilidade do cliente.' },
        { text: 'Refrigeração e segurança física do prédio', bucket: 0, why: 'Instalações físicas ficam sob o provedor.' },
        { text: 'Backups dos dados da aplicação', bucket: 1, why: 'Proteger os dados que o cliente colocou na nuvem cabe a ele.' }
      ],
      hint: 'O provedor vai até a virtualização; do sistema operacional para cima é com o cliente.',
      explanation: 'No IaaS o provedor entrega infraestrutura confiável, mas não sabe o que roda na máquina. Por isso patches, firewall, aplicações, contas e backups ficam com o cliente. Esquecer isso gera a falsa ideia de que a nuvem protege tudo sozinha.'
    },
    {
      title: 'Bloco, arquivo ou objeto',
      intro: 'O armazenamento em bloco funciona como um disco, anexado a uma máquina. O de arquivo oferece pastas compartilhadas, com hierarquia de diretórios. O de objeto guarda arquivos com um identificador e metadados, acessados por API HTTP, e escala para quantidades enormes.',
      prompt: 'Classifique cada uso no tipo de armazenamento mais adequado.',
      buckets: ['Bloco', 'Arquivo', 'Objeto'],
      items: [
        { text: 'Disco de inicialização de uma máquina virtual', bucket: 0, why: 'Um disco anexado a uma máquina é armazenamento em bloco.' },
        { text: 'Volume de baixa latência para o banco de dados de uma máquina', bucket: 0, why: 'Bancos usam discos em bloco para ter desempenho previsível.' },
        { text: 'Pasta de documentos das equipes, com subpastas e permissões por diretório', bucket: 1, why: 'Diretórios compartilhados são o modelo do armazenamento de arquivo.' },
        { text: 'Sistema de arquivos de rede (NFS ou SMB) montado em vários servidores de aplicação', bucket: 1, why: 'Compartilhamentos de rede montados em várias máquinas são armazenamento de arquivo.' },
        { text: 'Milhões de fotos de usuários acessadas por URL e por API HTTP', bucket: 2, why: 'Grande volume de arquivos acessados por HTTP combina com objeto.' },
        { text: 'Arquivos estáticos de um site servidos pela internet', bucket: 2, why: 'Objetos são entregues por HTTP e escalam bem para esse uso.' },
        { text: 'Arquivo de logs antigos movido por regra de ciclo de vida para uma classe mais barata', bucket: 2, why: 'Classes de custo e ciclo de vida são recursos do armazenamento de objeto.' }
      ],
      hint: 'Disco de máquina, pasta compartilhada ou arquivos acessados por URL.',
      explanation: 'Cada tipo atende a um padrão de acesso. Bloco dá desempenho a uma máquina, arquivo compartilha diretórios entre máquinas, e objeto guarda grandes volumes, acessados por HTTP e a baixo custo. Escolher o tipo errado costuma custar desempenho ou dinheiro.'
    },
    {
      title: 'Pilares da arquitetura',
      intro: 'Os pilares da arquitetura bem projetada são lentes para revisar um sistema. Segurança protege dados e acessos, confiabilidade mantém o serviço de pé diante de falhas, e custos evita gastar mais que o necessário.',
      prompt: 'Coloque cada prática no pilar que ela reforça principalmente.',
      buckets: ['Segurança', 'Confiabilidade', 'Custos'],
      items: [
        { text: 'Exigir autenticação em dois fatores nas contas de administração', bucket: 0, why: 'Protege o acesso às contas mais poderosas.' },
        { text: 'Dar a cada aplicação só as permissões de que precisa (menor privilégio)', bucket: 0, why: 'Reduz o estrago se uma credencial vazar.' },
        { text: 'Distribuir a aplicação em mais de uma zona de disponibilidade', bucket: 1, why: 'A falha de uma zona não derruba o serviço.' },
        { text: 'Testar periodicamente a restauração dos backups', bucket: 1, why: 'Confirma que a recuperação funciona quando for necessária.' },
        { text: 'Ajustar o tamanho das instâncias à carga real (right-sizing)', bucket: 2, why: 'Evita pagar por capacidade ociosa.' },
        { text: 'Mover dados pouco acessados para uma classe de armazenamento mais barata', bucket: 2, why: 'Reduz a fatura sem apagar os dados.' }
      ],
      hint: 'Pergunte se a prática protege, mantém no ar ou economiza.',
      explanation: 'Cada prática atende a um pilar, mas em arquitetura há trade-offs entre eles: mais redundância melhora a confiabilidade e aumenta o custo. As lentes ajudam a ver o que se ganha e o que se paga em cada decisão.'
    }
  ]
};

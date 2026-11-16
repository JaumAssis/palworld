export default {
  title: 'Arquitetura em caixas',
  summary: 'Classifique armazenamento, escala, estado, camadas de rede, estratégias de cache e objetivos.',
  phases: [
    {
      title: 'Bloco, arquivo ou objeto',
      intro: 'Armazenamento em bloco é um disco ligado a um servidor. O de arquivos oferece pastas compartilhadas por vários servidores pela rede. O de objetos guarda arquivos inteiros em baldes, cada um com uma chave e metadados, acessados por API.',
      prompt: 'Coloque cada situação no tipo de armazenamento mais adequado.',
      buckets: ['Bloco', 'Arquivo', 'Objeto'],
      items: [
        { text: 'Disco raiz de um servidor virtual, com sistema operacional', bucket: 0, why: 'É um disco ligado a um único servidor, que o enxerga como um disco comum.' },
        { text: 'Volume de disco com snapshots para o banco de dados de um servidor', bucket: 0, why: 'Disco em bloco, com cópias instantâneas do volume.' },
        { text: 'Pasta compartilhada que vários servidores montam ao mesmo tempo', bucket: 1, why: 'Sistema de arquivos em rede, com caminhos de pastas, usado por vários servidores.' },
        { text: 'Diretório de documentos em rede com caminhos como /equipe/relatorios', bucket: 1, why: 'Estrutura de pastas e arquivos acessada pela rede.' },
        { text: 'Fotos de perfil guardadas em um balde, acessadas pela chave', bucket: 2, why: 'Cada arquivo é um objeto com chave e metadados, em um balde.' },
        { text: 'Cópias de segurança arquivadas em um balde, com classes de armazenamento', bucket: 2, why: 'Objetos em balde, com custos diferentes conforme a frequência de acesso.' }
      ],
      hint: 'Disco de um servidor, pasta compartilhada e chave em balde: cada um tem um jeito de acessar.',
      explanation: 'Bloco serve discos de servidores (sistema operacional e bancos), arquivo serve pastas compartilhadas entre servidores e objeto serve grandes volumes de arquivos acessados por API. As pastas de um balde são só prefixos nas chaves, e não diretórios reais como no armazenamento de arquivos.'
    },
    {
      title: 'Vertical ou horizontal',
      intro: 'Escalar na vertical é aumentar o tamanho de um servidor (mais CPU e memória). Escalar na horizontal é adicionar mais servidores e dividir o trabalho entre eles. A vertical bate em um teto; a horizontal exige que a aplicação funcione em vários servidores.',
      prompt: 'Classifique cada ação como escala vertical ou horizontal.',
      buckets: ['Vertical', 'Horizontal'],
      items: [
        { text: 'Trocar o servidor por um modelo com mais memória', bucket: 0, why: 'Aumenta a capacidade de um único servidor.' },
        { text: 'Adicionar mais dois servidores atrás do balanceador', bucket: 1, why: 'Aumenta o número de servidores que dividem o trabalho.' },
        { text: 'Dar mais vCPUs ao servidor do banco', bucket: 0, why: 'Cresce o mesmo servidor, sem criar outro.' },
        { text: 'Autoescalonamento criando cópias iguais do servidor', bucket: 1, why: 'Adiciona instâncias, o que é crescer em quantidade.' },
        { text: 'Aumentar o tamanho do disco e da memória da mesma máquina', bucket: 0, why: 'Mais recursos para a mesma máquina.' },
        { text: 'Espalhar os pedidos por dez servidores iguais', bucket: 1, why: 'Divide a carga entre vários servidores.' }
      ],
      hint: 'A máquina cresceu, ou aumentou o número de máquinas?',
      explanation: 'A escala vertical é simples, mas há um tamanho máximo e o servidor continua sendo um ponto único de falha. A horizontal passa dos limites de uma máquina e dá resiliência, mas exige distribuir a carga e evitar que cada instância guarde dados que as outras não têm.'
    },
    {
      title: 'Com estado ou sem estado',
      intro: 'Um serviço sem estado não guarda nada entre um pedido e outro: qualquer instância atende qualquer pedido e dá para criar ou apagar cópias à vontade. Um serviço com estado guarda dados que precisam sobreviver, e por isso é mais difícil de replicar.',
      prompt: 'Classifique cada componente.',
      buckets: ['Sem estado', 'Com estado'],
      items: [
        { text: 'Função que converte uma imagem e devolve o resultado', bucket: 0, why: 'Recebe a entrada, devolve a saída e não guarda nada entre execuções.' },
        { text: 'Banco de dados de pedidos', bucket: 1, why: 'Guarda dados que precisam sobreviver a reinícios.' },
        { text: 'Servidor de API que lê tudo do banco a cada pedido', bucket: 0, why: 'Cada instância é intercambiável, pois o dado está no banco.' },
        { text: 'Disco com os arquivos enviados por usuários', bucket: 1, why: 'Contém dados que não podem ser perdidos nem recriados.' },
        { text: 'Servidor que guarda a sessão de login na memória local', bucket: 1, why: 'Se a instância some, a sessão some, e as outras não a conhecem.' },
        { text: 'Serviço que só valida um formulário e responde', bucket: 0, why: 'Não mantém dado entre pedidos.' }
      ],
      hint: 'Se a instância for apagada agora, algo se perde?',
      explanation: 'Componentes sem estado escalam e se recuperam com facilidade, porque qualquer cópia serve. O estado precisa ficar em serviços feitos para guardá-lo, como bancos e armazenamento, com réplicas e backups. Por isso a sessão na memória de uma instância é um problema atrás de um balanceador.'
    },
    {
      title: 'Camada 4 ou camada 7',
      intro: 'Um balanceador de camada 4 decide olhando só endereços IP e portas, sem ler o conteúdo. Um de camada 7 entende o protocolo da aplicação (como HTTP) e pode decidir por caminho da URL, cabeçalhos ou cookies.',
      prompt: 'Classifique cada capacidade pela camada em que o balanceador atua.',
      buckets: ['Camada 4 (transporte)', 'Camada 7 (aplicação)'],
      items: [
        { text: 'Encaminhar conexões TCP para um servidor sem ler o conteúdo', bucket: 0, why: 'Decide por IP e porta, sem interpretar a aplicação.' },
        { text: 'Enviar /api para um grupo de servidores e /imagens para outro', bucket: 1, why: 'Depende de ler o caminho da URL, que é dado HTTP.' },
        { text: 'Distribuir conexões a um banco de dados pela porta 5432', bucket: 0, why: 'Trabalha com conexões e portas, não com HTTP.' },
        { text: 'Rotear conforme o cabeçalho Host da requisição', bucket: 1, why: 'O cabeçalho Host é parte do protocolo HTTP.' },
        { text: 'Decidir o destino pelo endereço IP de origem e pela porta', bucket: 0, why: 'IP e porta são informações da camada de transporte.' },
        { text: 'Manter o usuário no mesmo servidor com base em um cookie', bucket: 1, why: 'Cookies são dados HTTP lidos pela camada de aplicação.' }
      ],
      hint: 'Se é preciso entender HTTP para decidir, é camada 7.',
      explanation: 'A camada 4 é mais simples e serve a qualquer protocolo sobre TCP ou UDP, mas não enxerga o conteúdo. A camada 7 consegue rotear por URL, cabeçalhos e cookies, ao custo de interpretar cada requisição. A escolha depende do que a decisão de roteamento precisa enxergar.'
    },
    {
      title: 'Cache-aside ou write-through',
      intro: 'No cache-aside a aplicação consulta o cache e, se não achar, busca no banco e guarda o resultado no cache. No write-through, toda escrita grava ao mesmo tempo no cache e no banco, deixando o cache sempre atualizado após escrever.',
      prompt: 'Classifique cada característica na estratégia de cache correta.',
      buckets: ['Cache-aside', 'Write-through'],
      items: [
        { text: 'A aplicação preenche o cache só quando um dado é pedido e não está lá', bucket: 0, why: 'Carregar sob demanda depois de um erro de cache é a marca do cache-aside.' },
        { text: 'Toda escrita atualiza o cache e o banco na mesma operação', bucket: 1, why: 'A escrita passa pelo cache e vai ao banco junto.' },
        { text: 'Pode devolver um valor desatualizado até o item expirar ou ser removido do cache', bucket: 0, why: 'O cache só é corrigido na leitura seguinte, não a cada escrita.' },
        { text: 'A leitura logo após uma gravação encontra o valor novo no cache, sem ir ao banco', bucket: 1, why: 'A própria escrita já atualizou o cache.' },
        { text: 'Um dado nunca lido não chega ao cache', bucket: 0, why: 'O cache só é preenchido por leituras que falharam nele.' },
        { text: 'A escrita fica mais lenta por gravar em dois lugares', bucket: 1, why: 'O custo extra está em escrever no cache e no banco juntos.' }
      ],
      hint: 'Pergunte quem enche o cache: a leitura que falhou ou a escrita?',
      explanation: 'O cache-aside é carregado sob demanda e pode servir um valor antigo até a expiração. O write-through mantém o cache em dia a cada escrita, ao custo de escritas mais lentas e de guardar dados talvez nunca lidos. As duas estratégias reduzem a carga do banco nas leituras.'
    },
    {
      title: 'Chefe: o que cada recurso melhora',
      intro: 'Arquiteturas na nuvem equilibram três objetivos: disponibilidade (continuar funcionando se algo falhar), desempenho (responder rápido) e segurança (proteger dados e acessos). Cada recurso serve principalmente a um deles.',
      prompt: 'Coloque cada recurso no objetivo que ele atende principalmente.',
      buckets: ['Disponibilidade', 'Desempenho', 'Segurança'],
      items: [
        { text: 'Servidores em duas zonas de disponibilidade', bucket: 0, why: 'A queda de uma zona não derruba o serviço.' },
        { text: 'Verificação de saúde com failover automático', bucket: 0, why: 'Tira do ar o que falha e mantém o serviço ativo.' },
        { text: 'CDN servindo imagens a partir de pontos próximos do usuário', bucket: 1, why: 'Reduz a distância e o tempo de resposta.' },
        { text: 'Cache em memória para consultas repetidas', bucket: 1, why: 'Responde sem refazer o trabalho no banco.' },
        { text: 'Firewall que nega tudo por padrão e libera só o necessário', bucket: 2, why: 'Reduz a superfície exposta a ataques.' },
        { text: 'Permissões de privilégio mínimo para cada papel', bucket: 2, why: 'Limita o dano de um erro ou de uma conta comprometida.' }
      ],
      hint: 'Cada recurso resolve melhor um problema: falha, lentidão ou exposição.',
      explanation: 'Redundância e failover mantêm o serviço no ar, CDN e cache aceleram as respostas, e firewall e privilégio mínimo reduzem os riscos. Alguns recursos têm efeitos secundários (o cache também alivia o banco), mas cada um existe principalmente para um desses objetivos.'
    }
  ]
};

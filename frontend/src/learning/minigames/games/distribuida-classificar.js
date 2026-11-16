export default {
  title: 'Classificando o distribuído',
  summary: 'Separe conceitos de sistemas distribuídos: estado, replicação, falhas, CAP, consistência e coordenação.',
  phases: [
    {
      title: 'Estado ou sem estado',
      intro: 'Estado é tudo o que o sistema precisa lembrar entre uma requisição e outra, como saldos e carrinhos. Computação sem estado só transforma a entrada em saída, e por isso é fácil de replicar: qualquer nó pode executá-la.',
      prompt: 'Coloque cada item na caixa certa.',
      buckets: ['Estado (guardado e replicado)', 'Computação sem estado'],
      items: [
        { text: 'Saldo de uma conta', bucket: 0, why: 'O saldo precisa ser lembrado entre operações, então é estado.' },
        { text: 'Itens do carrinho de compras', bucket: 0, why: 'O carrinho persiste entre requisições e deve ser guardado em algum lugar.' },
        { text: 'Função que calcula o imposto a partir de um valor recebido', bucket: 1, why: 'A saída depende só da entrada, sem lembrar nada.' },
        { text: 'Conversor que redimensiona uma imagem enviada', bucket: 1, why: 'Transforma a entrada em saída sem guardar memória entre chamadas.' },
        { text: 'Histórico de pedidos de um cliente', bucket: 0, why: 'É informação acumulada que precisa sobreviver a falhas.' },
        { text: 'Validador de formato de e-mail', bucket: 1, why: 'É uma função pura: o mesmo texto sempre dá o mesmo resultado.' },
        { text: 'Sessão de login guardada no servidor', bucket: 0, why: 'O servidor lembra quem está logado, logo mantém estado.' },
        { text: 'Rotina que converte moedas com uma taxa passada como parâmetro', bucket: 1, why: 'Tudo de que precisa chega como parâmetro, então não guarda nada.' }
      ],
      hint: 'Pergunte: se o nó for trocado por outro idêntico, algo se perde?',
      explanation: 'Estado é o difícil dos sistemas distribuídos, pois exige replicação e decisões de consistência. A computação sem estado escala trocando ou multiplicando nós livremente. Por isso se costuma isolar o estado em poucos lugares.'
    },
    {
      title: 'Replicação síncrona ou assíncrona',
      intro: 'Na replicação síncrona o líder espera a confirmação dos seguidores antes de responder ao cliente. Na assíncrona ele responde logo e replica depois, ganhando velocidade ao custo de um risco de perda.',
      prompt: 'Classifique cada característica no modo de replicação a que pertence.',
      buckets: ['Síncrona', 'Assíncrona'],
      items: [
        { text: 'O líder só responde ao cliente depois que o seguidor confirma', bucket: 0, why: 'Esperar a confirmação é a definição da replicação síncrona.' },
        { text: 'Se o líder cair logo após responder, a escrita pode se perder', bucket: 1, why: 'A resposta saiu antes da cópia chegar aos seguidores.' },
        { text: 'Um seguidor lento aumenta a latência de escrita', bucket: 0, why: 'O líder espera por ele antes de responder.' },
        { text: 'Os seguidores podem ficar atrasados em relação ao líder (lag)', bucket: 1, why: 'Replicar depois da resposta cria um intervalo de atraso.' },
        { text: 'Um seguidor fora do ar pode travar as escritas', bucket: 0, why: 'Sem a confirmação esperada, o líder não conclui a escrita.' },
        { text: 'O líder responde ao cliente antes de enviar a cópia aos seguidores', bucket: 1, why: 'Responder antes de replicar é o traço da assíncrona.' },
        { text: 'Um seguidor promovido pode estar sem as últimas escritas do líder antigo', bucket: 1, why: 'Escritas ainda não replicadas ficam apenas no líder que caiu.' },
        { text: 'Uma escrita confirmada ao cliente já está em mais de um nó', bucket: 0, why: 'A confirmação só sai depois de a cópia estar no seguidor.' }
      ],
      hint: 'Veja se a resposta ao cliente sai antes ou depois da confirmação do seguidor.',
      explanation: 'A escolha troca latência e disponibilidade de escrita por durabilidade. A síncrona protege as escritas confirmadas, mas fica refém do seguidor mais lento ou ausente. A assíncrona é rápida, mas aceita perder as últimas escritas em um failover.'
    },
    {
      title: 'Tipos de falha',
      intro: 'Falha por parada (crash): o nó funciona certo até parar de vez. Falha por omissão: o nó segue vivo, mas deixa de enviar ou receber algumas mensagens. Falha bizantina: o nó pode agir de forma arbitrária, até mentir ou enviar valores diferentes a pares diferentes.',
      prompt: 'Classifique cada situação no tipo de falha correspondente.',
      buckets: ['Parada (crash)', 'Omissão', 'Bizantina'],
      items: [
        { text: 'Um processo é encerrado pelo sistema e nunca mais responde', bucket: 0, why: 'Funcionou corretamente até parar de vez.' },
        { text: 'Um nó cai por falta de energia', bucket: 0, why: 'Parou por completo e deixou de agir.' },
        { text: 'Um nó vivo deixa de receber mensagens porque seu buffer de entrada está cheio', bucket: 1, why: 'O nó continua ativo, mas perde mensagens recebidas.' },
        { text: 'Um nó vivo deixa de enviar algumas respostas, embora continue processando', bucket: 1, why: 'Omite o envio de mensagens sem ter parado.' },
        { text: 'Um nó comprometido diz "sim" a um par e "não" a outro no mesmo voto', bucket: 2, why: 'Enviar valores contraditórios é comportamento arbitrário.' },
        { text: 'Um defeito corrompe o estado e o nó responde com dados errados sem avisar', bucket: 2, why: 'O nó age de forma incorreta e imprevisível, sem parar.' }
      ],
      hint: 'Pergunte se o nó parou, se só perde mensagens ou se age de maneira errada.',
      explanation: 'A crash é a mais fácil de tratar, pois o nó simplesmente some. A omissão é intermediária: o nó segue vivo, mas incompleto. A bizantina é a mais difícil, pois o nó pode mentir, e por isso exige protocolos bem mais caros.'
    },
    {
      title: 'CP ou AP',
      intro: 'Durante uma partição de rede, um sistema precisa escolher: manter a consistência (CP), recusando operações que não consegue garantir, ou manter a disponibilidade (AP), respondendo mesmo com risco de dados divergentes.',
      prompt: 'Classifique cada comportamento durante uma partição de rede.',
      buckets: ['CP (prioriza consistência)', 'AP (prioriza disponibilidade)'],
      items: [
        { text: 'Recusa escritas no lado da minoria para não divergir', bucket: 0, why: 'Abre mão de responder para manter os dados consistentes.' },
        { text: 'Aceita escritas nos dois lados e reconcilia os conflitos depois', bucket: 1, why: 'Continua respondendo e aceita divergência temporária.' },
        { text: 'Devolve erro se não consegue alcançar o quórum', bucket: 0, why: 'Prefere falhar a responder com dados que podem estar errados.' },
        { text: 'Devolve o dado da réplica local, mesmo que esteja desatualizado', bucket: 1, why: 'Prefere responder, ainda que possa estar velho.' },
        { text: 'Em um grupo Raft, a minoria isolada não consegue eleger líder nem confirmar escritas', bucket: 0, why: 'Sem maioria não há progresso, o que preserva a consistência.' },
        { text: 'Um carrinho de compras aceita itens em réplicas isoladas e depois junta as versões', bucket: 1, why: 'Mantém a disponibilidade e junta as versões ao reconectar.' }
      ],
      hint: 'Veja se o sistema prefere recusar ou responder quando não consegue falar com os demais.',
      explanation: 'O CAP diz que, com a partição acontecendo, não dá para ter consistência e disponibilidade ao mesmo tempo. Sistemas CP respondem erro para não divergir. Sistemas AP respondem sempre e consertam as divergências depois.'
    },
    {
      title: 'Consistência forte ou eventual',
      intro: 'Consistência forte (linearizável) faz o sistema parecer ter uma única cópia: depois de uma escrita confirmada, todas as leituras veem o novo valor. Na eventual, as réplicas podem divergir por um tempo, mas convergem se as escritas pararem.',
      prompt: 'Classifique cada afirmação no modelo de consistência a que se refere.',
      buckets: ['Consistência forte', 'Consistência eventual'],
      items: [
        { text: 'Após uma escrita confirmada, nenhuma leitura devolve o valor anterior', bucket: 0, why: 'É a garantia central da linearizabilidade.' },
        { text: 'Dois leitores podem ver valores diferentes por alguns instantes', bucket: 1, why: 'A divergência temporária entre réplicas é aceita.' },
        { text: 'Se as escritas pararem, todas as réplicas acabam com o mesmo valor', bucket: 1, why: 'Convergência no fim é a promessa da consistência eventual.' },
        { text: 'Cada operação precisa de coordenação ou quórum entre as réplicas', bucket: 0, why: 'A coordenação é o custo de manter a ilusão de uma única cópia.' },
        { text: 'Uma escrita pode ser aceita em qualquer réplica sem consultar as outras', bucket: 1, why: 'Dispensar a coordenação é o que torna a eventual barata e disponível.' },
        { text: 'O cache do DNS que só muda quando o tempo de vida (TTL) expira', bucket: 1, why: 'Clientes veem nomes velhos até a propagação terminar.' }
      ],
      hint: 'A forte parece uma única cópia; a eventual tolera divergência temporária.',
      explanation: 'A consistência forte simplifica o raciocínio do programador, mas custa latência e disponibilidade. A eventual é mais rápida e disponível, porém a aplicação precisa conviver com leituras desatualizadas e conflitos.'
    },
    {
      title: 'Que problema cada mecanismo resolve',
      intro: 'Sistemas distribuídos usam mecanismos específicos: detecção de falhas para suspeitar de nós, relógios lógicos para ordenar eventos sem relógio global e consenso para que os nós concordem em um valor.',
      prompt: 'Coloque cada mecanismo no problema que ele resolve.',
      buckets: ['Detecção de falhas', 'Ordenação de eventos', 'Consenso'],
      items: [
        { text: 'Heartbeat com tempo limite', bucket: 0, why: 'Sinais periódicos que, ao sumir, levantam a suspeita de falha.' },
        { text: 'Verificação de saúde feita por um balanceador', bucket: 0, why: 'Consulta periodicamente se o nó responde, para suspeitar dele.' },
        { text: 'Relógio de Lamport', bucket: 1, why: 'Atribui contadores que respeitam a causalidade entre eventos.' },
        { text: 'Relógio vetorial', bucket: 1, why: 'Permite saber se dois eventos são causais ou concorrentes.' },
        { text: 'Algoritmo Raft', bucket: 2, why: 'Faz os nós concordarem em um log único e em um líder.' },
        { text: 'Algoritmo Paxos', bucket: 2, why: 'Faz a maioria dos aceitadores concordar em um único valor.' }
      ],
      hint: 'Pense no verbo: suspeitar, ordenar ou concordar.',
      explanation: 'Cada família ataca uma dificuldade diferente. Detectar falhas é só suspeitar, ordenar eventos evita depender de relógios de parede, e consenso é a base de líderes e logs replicados. Os mecanismos se combinam: o Raft, por exemplo, usa heartbeats para detectar falha do líder.'
    }
  ]
};

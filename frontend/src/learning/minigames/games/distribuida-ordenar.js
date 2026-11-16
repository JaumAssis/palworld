export default {
  title: 'Passo a passo distribuído',
  summary: 'Coloque na ordem certa os passos de protocolos de replicação, commit, eleição e consenso.',
  phases: [
    {
      title: 'Reenvio seguro',
      intro: 'Em um sistema distribuído, uma resposta perdida é indistinguível de um servidor lento. Por isso o cliente reenvia o pedido, e o servidor usa um identificador único para não executar a mesma operação duas vezes (idempotência).',
      prompt: 'Ordene os passos de um pedido que precisa ser reenviado porque a resposta se perdeu.',
      items: [
        'O cliente gera um identificador único e envia o pedido',
        'O servidor executa a operação e guarda o resultado junto ao identificador',
        'A resposta com o resultado da operação se perde na rede a caminho do cliente',
        'O tempo limite do cliente expira e ele reenvia o pedido com o mesmo identificador',
        'O servidor reconhece o identificador e devolve o resultado guardado sem executar de novo'
      ],
      hint: 'O identificador nasce antes do primeiro envio; o reenvio só acontece depois do tempo limite.',
      explanation: 'O identificador precisa existir antes do primeiro envio, senão o reenvio seria um pedido novo. A perda da resposta só é percebida pelo estouro do tempo limite, e então o reenvio carrega o mesmo identificador. Assim o servidor consegue responder sem repetir o efeito.'
    },
    {
      title: 'Troca de líder',
      intro: 'Na replicação líder-seguidor, se o líder cai, é preciso promover um seguidor. Escolher o seguidor mais atualizado reduz a perda de escritas que ainda não tinham sido replicadas.',
      prompt: 'Ordene os passos do failover quando o líder para de responder.',
      items: [
        'Os seguidores deixam de receber sinais do líder e suspeitam da falha',
        'Os nós concordam em declarar o líder antigo como falho',
        'O seguidor mais atualizado é escolhido como novo líder',
        'Os clientes e os demais seguidores passam a apontar para o novo líder',
        'Quando o líder antigo volta, ele é reconfigurado como seguidor'
      ],
      hint: 'Primeiro se suspeita, depois se decide, e só então se redireciona o tráfego.',
      explanation: 'A falha é primeiro uma suspeita, baseada na ausência de sinais. Só depois de concordar sobre ela se escolhe o novo líder, de preferência o mais atualizado. Os clientes são redirecionados em seguida, e o líder antigo, ao voltar, precisa virar seguidor para não haver dois líderes.'
    },
    {
      title: 'Commit em duas fases',
      intro: 'O commit em duas fases (2PC) faz vários nós concordarem em confirmar ou desfazer uma transação. Na fase de preparação todos votam; na fase de decisão o coordenador manda o resultado.',
      prompt: 'Ordene os passos de um 2PC em que todos os participantes votam sim.',
      items: [
        'O coordenador envia a mensagem de preparar a todos os participantes',
        'Cada participante grava no log que está pronto e vota sim',
        'O coordenador recebe o sim de todos os participantes',
        'O coordenador grava no log a decisão de confirmar',
        'O coordenador envia a ordem de confirmar e os participantes aplicam a transação'
      ],
      hint: 'A decisão só pode ser tomada depois de ter todos os votos.',
      explanation: 'A fase de preparação termina quando todos os votos chegam. O coordenador então grava a decisão em log, para sobreviver a uma queda, e só depois a espalha. Participantes que votaram sim ficam bloqueados esperando essa ordem, e é por isso que o 2PC tem o problema do bloqueio.'
    },
    {
      title: 'Eleição no Raft',
      intro: 'No Raft, cada líder governa um mandato numerado. Um seguidor que fica sem notícias do líder por um tempo aleatório se candidata, e ganha quem obtiver votos da maioria.',
      prompt: 'Ordene os passos de uma eleição de líder no Raft.',
      items: [
        'O seguidor não recebe sinal do líder e o tempo de eleição expira',
        'Ele se torna candidato e incrementa o número do mandato',
        'Ele vota em si mesmo e pede votos aos outros nós',
        'Ele recebe votos da maioria dos nós',
        'Ele se torna líder e passa a enviar sinais periódicos aos seguidores'
      ],
      hint: 'O mandato novo nasce antes de qualquer pedido de voto.',
      explanation: 'O candidato incrementa o mandato antes de pedir votos, para que os outros distingam esta eleição de eleições antigas. A maioria é o que garante no máximo um líder por mandato. Os sinais periódicos logo depois da vitória impedem novas eleições.'
    },
    {
      title: 'As duas fases do Paxos',
      intro: 'O Basic Paxos tem duas fases. Na primeira, o proponente reserva um número de proposta com os aceitadores; na segunda, ele pede que aceitem um valor. A regra de segurança é reaproveitar qualquer valor que já tenha sido aceito.',
      prompt: 'Ordene os passos de uma rodada do Basic Paxos.',
      items: [
        'O proponente envia prepare com um número de proposta n aos aceitadores',
        'Cada aceitador da maioria promete ignorar números menores que n e informa o que já aceitou',
        'O proponente escolhe o valor: o já aceito de maior número, ou o seu próprio se não houver nenhum',
        'O proponente envia accept com n e o valor escolhido',
        'A maioria dos aceitadores aceita e o valor passa a estar escolhido'
      ],
      hint: 'O valor só pode ser decidido depois de ouvir as promessas.',
      explanation: 'A fase de preparação serve para descobrir se algum valor já pode ter sido escolhido. Por isso o proponente só escolhe o valor depois de receber as promessas, e deve respeitar o valor aceito de maior número. Só quando a maioria aceita o accept o valor está escolhido.'
    },
    {
      title: 'Commit de uma entrada no Raft',
      intro: 'No Raft, o líder recebe os comandos dos clientes e os coloca em um log replicado. Uma entrada só é considerada confirmada (committed) quando está gravada na maioria dos nós.',
      prompt: 'Ordene o caminho de um comando de cliente até a resposta no Raft.',
      items: [
        'O cliente envia o comando ao líder',
        'O líder anexa o comando ao seu próprio log',
        'O líder replica a entrada aos seguidores',
        'A maioria dos nós confirma que gravou a entrada',
        'O líder marca a entrada como confirmada e a aplica à máquina de estados',
        'O líder responde ao cliente com o resultado'
      ],
      hint: 'A resposta ao cliente vem depois da confirmação pela maioria.',
      explanation: 'O líder grava primeiro no próprio log e depois replica. Só com a maioria confirmando a entrada ela é segura, pois qualquer novo líder terá o dado. A resposta ao cliente sai por último, para não prometer algo que pode se perder.'
    }
  ]
};

export default {
  title: 'Passo a passo na nuvem',
  summary: 'Ordene pedidos, requisições, filas, autoescalonamento, implantação canário e failover.',
  phases: [
    {
      title: 'Do pedido ao recurso',
      intro: 'Quando você pede um servidor ao provedor, o pedido passa por verificações antes de qualquer máquina ser ligada: quem é você, o que você pode fazer, quanto ainda cabe na sua cota e onde há espaço disponível.',
      prompt: 'Ordene o caminho de um pedido de criação de recurso, do envio até o recurso existir.',
      items: [
        'Autenticação: provar quem está pedindo',
        'Autorização: conferir se essa identidade pode criar o recurso',
        'Verificação da cota disponível na conta',
        'Escalonamento: escolher onde há capacidade para o recurso',
        'Criação do recurso e retorno do identificador'
      ],
      hint: 'Primeiro se descobre quem pede, depois o que pode, depois se cabe.',
      explanation: 'A autenticação vem primeiro, porque as demais checagens dependem de saber quem pediu. A autorização verifica as permissões dessa identidade e a cota verifica o limite da conta. Só então o escalonador escolhe um servidor físico com capacidade e o recurso é criado, devolvendo um identificador.'
    },
    {
      title: 'A jornada de uma requisição',
      intro: 'Quando alguém digita o endereço de um site, o pedido atravessa várias camadas antes de chegar aos dados. Cada uma resolve um problema: achar o endereço, aproximar o conteúdo, distribuir a carga, executar a lógica e guardar os dados.',
      prompt: 'Ordene as camadas pelas quais uma requisição passa até o dado ser lido.',
      items: [
        'DNS traduz o nome no endereço',
        'CDN responde com o que já tem guardado, se puder',
        'Balanceador de carga escolhe um servidor saudável',
        'Servidor de aplicação executa a lógica',
        'Banco de dados entrega o dado pedido'
      ],
      hint: 'O pedido vai da borda da internet até o dado mais interno.',
      explanation: 'Sem o DNS o navegador não sabe aonde ir. A CDN, perto do usuário, tenta responder sem incomodar o resto. Se não puder, o pedido segue ao balanceador, que o entrega a um servidor saudável, e este consulta o banco, a camada mais interna e mais protegida.'
    },
    {
      title: 'Uma mensagem na fila',
      intro: 'Uma fila desacopla quem produz mensagens de quem as processa. A mensagem fica guardada até um consumidor processá-la e confirmar, e se não houver confirmação ela é entregue de novo.',
      prompt: 'Ordene a vida de uma mensagem em uma fila, do envio à remoção.',
      items: [
        'O produtor envia a mensagem para a fila',
        'A fila guarda a mensagem até haver um consumidor livre',
        'O consumidor recebe a mensagem e começa a processá-la',
        'O consumidor termina o trabalho e confirma o processamento',
        'A fila remove a mensagem confirmada'
      ],
      hint: 'A remoção só acontece depois de uma confirmação.',
      explanation: 'A confirmação (ack) é o que evita perder trabalho: enquanto ela não chega, a fila mantém a mensagem e pode entregá-la de novo se o consumidor falhar. Remover antes de confirmar faria uma falha no meio do processamento perder a mensagem.'
    },
    {
      title: 'O autoescalonamento reagindo',
      intro: 'O autoescalonamento acompanha a demanda: uma regra observa uma métrica, como o uso de CPU, e cria ou remove servidores. Há um tempo de aquecimento até o servidor novo poder atender.',
      prompt: 'Ordene o que acontece quando a carga de um site sobe de repente.',
      items: [
        'A carga sobe e o uso de CPU passa do limite definido',
        'A regra de escalonamento detecta a métrica acima do limite',
        'Novos servidores são criados a partir da imagem padrão',
        'Os servidores novos aquecem e passam na verificação de saúde',
        'O balanceador passa a enviar pedidos aos servidores novos',
        'A carga se distribui e o uso de CPU por servidor cai'
      ],
      hint: 'Só depois de passar na verificação de saúde o servidor recebe pedidos.',
      explanation: 'A métrica ultrapassa o limite, a regra percebe e manda criar servidores. Eles precisam de tempo para iniciar e passar na verificação de saúde, e só então o balanceador os inclui. Com mais servidores dividindo o trabalho, a carga por servidor diminui.'
    },
    {
      title: 'Implantação canário',
      intro: 'Na implantação canário a nova versão chega a uma pequena fração dos usuários primeiro. Se as métricas ficarem saudáveis, a fração cresce aos poucos. Se algo piorar, volta-se à versão anterior com pouco dano.',
      prompt: 'Ordene as fases de uma implantação gradual (canário) bem-sucedida.',
      items: [
        'Manter a versão atual e subir a nova em poucos servidores, ainda sem tráfego',
        'Com a nova versão no ar, enviar uma pequena fração do tráfego para ela',
        'Observar erros e latência da versão nova',
        'Se as métricas estão saudáveis, aumentar a fração aos poucos',
        'Direcionar todo o tráfego à versão nova',
        'Desligar os servidores da versão antiga'
      ],
      hint: 'A versão antiga só sai de cena quando a nova já atende todo mundo.',
      explanation: 'O objetivo é limitar o estrago de um defeito. Por isso a versão nova começa pequena e é observada antes de crescer, e a antiga continua disponível para um retorno rápido. Desligar os servidores antigos só no fim mantém esse caminho de volta aberto durante todo o processo.'
    },
    {
      title: 'Chefe: failover automático',
      intro: 'Quando um servidor falha, a verificação de saúde percebe e o tráfego é redirecionado para os saudáveis. A substituição do servidor com problema acontece em paralelo e o novo só volta ao serviço depois de passar na verificação.',
      prompt: 'Ordene o que acontece quando um servidor atrás de um balanceador deixa de responder.',
      items: [
        'O servidor deixa de responder às verificações de saúde',
        'Após falhas seguidas, o balanceador marca o servidor como não saudável',
        'O balanceador para de enviar pedidos a ele',
        'Os pedidos passam a ir apenas aos servidores saudáveis',
        'Com o tráfego já redirecionado, um servidor substituto é criado para recompor a capacidade',
        'O substituto passa na verificação de saúde e recebe pedidos'
      ],
      hint: 'Marcar como não saudável vem antes de parar de enviar pedidos.',
      explanation: 'Uma única falha pode ser passageira, por isso o balanceador espera falhas seguidas antes de marcar o servidor como não saudável. A partir daí ele deixa de receber pedidos, os usuários são atendidos pelos demais e um substituto restaura a capacidade, entrando só depois de comprovar que está saudável.'
    }
  ]
};

export default {
  title: 'Passo a passo na nuvem',
  summary: 'Ordene camadas, requisições, FinOps, recuperação de desastres, migração e atualização de imagens.',
  phases: [
    {
      title: 'A pilha, de cima para baixo',
      intro: 'A pilha de camadas mostra o que forma um sistema na nuvem. Cada camada só funciona apoiada na de baixo: o aplicativo roda sobre um ambiente de execução, que roda sobre um sistema operacional, que roda sobre a virtualização, que usa os servidores físicos.',
      prompt: 'Ordene as cinco camadas, da que roda no topo (o aplicativo) até a mais física (os servidores).',
      items: [
        'Aplicativo',
        'Ambiente de execução',
        'Sistema operacional',
        'Virtualização',
        'Servidores físicos'
      ],
      hint: 'Cada camada roda sobre a seguinte; o hardware real fica por último.',
      explanation: 'O aplicativo depende do ambiente de execução, que depende do sistema operacional. O sistema operacional roda em uma máquina virtual criada pela virtualização, e esta usa os servidores físicos. No IaaS o cliente cuida do sistema operacional para cima, no PaaS o provedor assume também o sistema operacional e o ambiente de execução, e no SaaS quase tudo.'
    },
    {
      title: 'O caminho de um pedido',
      intro: 'Quando alguém abre um site hospedado na nuvem, o pedido passa por vários componentes antes de a página voltar. Entender esse caminho ajuda a saber onde pode haver lentidão ou falha.',
      prompt: 'Ordene o caminho de um pedido, da digitação do endereço à página exibida.',
      items: [
        'A pessoa digita o endereço do site no navegador',
        'O DNS traduz o nome do site em um endereço IP',
        'O pedido chega ao balanceador de carga',
        'O balanceador encaminha o pedido a uma instância saudável',
        'A instância processa o pedido e consulta o banco de dados',
        'A resposta volta ao navegador, que exibe a página'
      ],
      hint: 'Sem o endereço IP, o pedido não sabe para onde ir.',
      explanation: 'O navegador só consegue enviar o pedido depois que o DNS devolve o endereço. O balanceador distribui o tráfego entre as instâncias que passam nas verificações de saúde. A instância faz o trabalho e a resposta faz o caminho de volta.'
    },
    {
      title: 'Ciclo de FinOps',
      intro: 'FinOps é a prática de unir finanças, engenharia e negócio para entender e controlar os gastos na nuvem. O ciclo tem três momentos: informar (dar visibilidade), otimizar (reduzir desperdício) e operar (manter a disciplina).',
      prompt: 'Ordene as ações de um ciclo de FinOps.',
      items: [
        'Etiquetar os recursos por equipe e ambiente',
        'Informar: agrupar os custos por etiqueta em um painel visível',
        'Com o painel em uso, definir orçamento e alertas de custo para cada ambiente',
        'Otimizar: com base no painel e nos alertas, desligar recursos ociosos e ajustar instâncias',
        'Operar: revisar os custos com regularidade e manter as regras'
      ],
      hint: 'Sem visibilidade, não se sabe o que otimizar.',
      explanation: 'Etiquetas permitem atribuir cada gasto a um dono, e isso alimenta a visibilidade da fase informar. Só quando se enxerga o custo é possível otimizar o que sobra. Operar fecha o ciclo, mantendo revisões e regras para que o desperdício não volte.'
    },
    {
      title: 'Planejando a recuperação de desastres',
      intro: 'Recuperação de desastres (DR) prepara o sistema para voltar a funcionar depois de uma falha grave. RPO é a perda de dados tolerável, medida em tempo, e RTO é o tempo tolerável para voltar a operar. Essas metas decidem a estratégia.',
      prompt: 'Ordene os passos de um plano de DR, do planejamento ao retorno à operação normal.',
      items: [
        'Definir o RPO e o RTO do sistema',
        'Escolher a estratégia de DR compatível com essas metas e com o custo',
        'Configurar a cópia dos dados e do ambiente em outra região',
        'Ensaiar a recuperação com testes de restauração periódicos',
        'Em um desastre, acionar o failover para o ambiente de recuperação',
        'Voltar ao ambiente principal quando ele estiver saudável (failback)'
      ],
      hint: 'As metas de RPO e RTO vêm antes de qualquer escolha técnica.',
      explanation: 'RPO e RTO traduzem a necessidade do negócio, e só depois se escolhe a estratégia e se configura a cópia fora da região original. O ensaio vem antes do desastre, pois um plano nunca testado costuma falhar quando é preciso. O failback fecha o processo quando o ambiente principal volta.'
    },
    {
      title: 'Migração em ondas',
      intro: 'Migrar sistemas para a nuvem é um processo planejado, não uma troca de uma vez. Cada aplicação recebe uma estratégia (como rehost, replatform ou refactor), e começar por algo pequeno reduz o risco.',
      prompt: 'Ordene as etapas de uma migração para a nuvem.',
      items: [
        'Inventariar as aplicações e suas dependências',
        'Escolher a estratégia de migração de cada aplicação',
        'Migrar uma aplicação piloto de baixo risco',
        'Validar o funcionamento e o desempenho do piloto',
        'Migrar as demais aplicações em ondas',
        'Desligar o ambiente antigo'
      ],
      hint: 'Só se desliga o ambiente antigo depois de tudo validado.',
      explanation: 'Sem inventário não há como decidir a estratégia de cada aplicação. O piloto de baixo risco testa o caminho antes de se arriscar sistemas importantes, e a validação confirma que tudo funciona. O ambiente antigo só pode ser desligado no fim, para existir caminho de volta caso algo dê errado.'
    },
    {
      title: 'Atualizando a imagem dourada',
      intro: 'Uma imagem dourada é uma imagem de máquina já configurada e aprovada, usada para criar novas instâncias. Em vez de corrigir servidores um a um, gera-se uma imagem nova e as instâncias são substituídas, o que reduz erros.',
      prompt: 'Ordene os passos para aplicar uma correção de segurança usando uma nova imagem.',
      items: [
        'Aplicar a correção a uma instância criada a partir da imagem atual',
        'Gerar uma nova versão da imagem a partir dela',
        'Testar a nova imagem em um ambiente isolado',
        'Publicar a nova imagem como a versão aprovada',
        'Substituir as instâncias antigas por instâncias criadas da nova imagem',
        'Descartar as instâncias e a imagem antigas'
      ],
      hint: 'A imagem só é publicada depois de testada.',
      explanation: 'A correção é aplicada uma vez, na origem, e a imagem nova passa por testes antes de virar a versão aprovada. As instâncias antigas são substituídas, e não alteradas, e isso mantém todos os servidores idênticos. O descarte vem por último, para haver retorno rápido se a nova imagem tiver problemas.'
    }
  ]
};

export default {
  title: 'A ordem certa da infraestrutura',
  summary: 'Coloque em ordem ciclos, comandos, dependências e pipelines da infraestrutura como código.',
  phases: [
    {
      title: 'O ciclo básico',
      intro: 'Em infraestrutura como código você não clica em painéis: escreve uma descrição, vê o que mudaria, executa a mudança e confere o resultado. Ver o plano antes de aplicar evita surpresas.',
      prompt: 'Coloque as etapas do ciclo de trabalho na ordem em que acontecem.',
      items: [
        'Escrever ou alterar a descrição da infraestrutura',
        'Planejar: ver o que seria criado, alterado ou removido',
        'Aplicar: executar as mudanças planejadas',
        'Verificar se o resultado é o esperado'
      ],
      hint: 'Pense em uma receita: primeiro se escreve, e só depois se cozinha.',
      explanation: 'Primeiro se descreve o que se quer. O plano mostra a diferença entre o desejado e o que existe, sem mexer em nada, e por isso vem antes de aplicar. Só depois de revisar o plano se aplica, e no fim se verifica que o ambiente ficou como a descrição diz.'
    },
    {
      title: 'Os quatro comandos',
      intro: 'Ferramentas como Terraform e OpenTofu têm quatro comandos centrais: `init` prepara a pasta de trabalho, `plan` mostra as mudanças, `apply` as executa e `destroy` remove tudo o que foi criado.',
      prompt: 'Ordene os comandos do ciclo de vida, do primeiro uso até a remoção do ambiente.',
      items: [
        '`init`: prepara a pasta e baixa os provedores',
        '`plan`: mostra o que vai mudar',
        '`apply`: cria ou altera os recursos',
        '`destroy`: remove os recursos criados'
      ],
      hint: 'Sem preparar a pasta nada funciona, e remover tudo é o último ato.',
      explanation: 'O `init` vem primeiro porque baixa os componentes de que os demais comandos dependem. O `plan` mostra o efeito antes de qualquer mudança, o `apply` executa e o `destroy` fica por último, pois só faz sentido remover o que já existe. O `destroy` exige cuidado extra por apagar recursos de verdade.'
    },
    {
      title: 'Quem depende de quem',
      intro: 'Recursos dependem uns dos outros: uma sub-rede precisa de uma rede e um servidor precisa estar dentro de uma sub-rede. A ferramenta monta um grafo de dependências e cria primeiro o que não depende de nada.',
      prompt: 'Ordene a criação destes recursos, do que precisa existir primeiro ao que depende de todos.',
      items: [
        'Rede virtual',
        'Sub-rede dentro da rede',
        'Servidor ligado à sub-rede',
        'Registro DNS apontando para o endereço do servidor'
      ],
      hint: 'Cada recurso usa um dado (um identificador ou endereço) do anterior.',
      explanation: 'A sub-rede precisa do identificador da rede, o servidor precisa da sub-rede onde será colocado e o registro DNS precisa do endereço do servidor. A ordem de criação segue as dependências, e a de remoção segue o caminho inverso: o registro sai primeiro e a rede por último.'
    },
    {
      title: 'O pipeline de infraestrutura',
      intro: 'Um pipeline automatiza o caminho de uma mudança até a produção. Em infraestrutura ele costuma ter quatro etapas, e a aprovação humana do plano é o ponto de segurança antes de qualquer alteração real.',
      prompt: 'Coloque as etapas de um pipeline de IaC na ordem correta.',
      items: [
        'Validar a sintaxe e rodar a verificação de estilo (lint)',
        'Gerar o plano com as mudanças previstas',
        'Uma pessoa revisa e aprova o plano',
        'Aplicar exatamente o plano aprovado'
      ],
      hint: 'A aprovação precisa de algo para aprovar, e só depois vem a mudança real.',
      explanation: 'Validar primeiro barra erros baratos, como sintaxe quebrada. O plano só pode ser gerado de uma descrição válida, a pessoa só pode aprovar o que enxerga no plano e a aplicação vem por último, usando o plano aprovado. Aplicar antes de aprovar anularia o controle.'
    },
    {
      title: 'Achando a deriva',
      intro: 'Deriva é quando o ambiente real deixa de bater com o código, por exemplo depois de uma alteração manual no painel. Detectar e resolver a deriva também segue um caminho ordenado.',
      prompt: 'Ordene os passos para lidar com uma deriva descoberta no ambiente.',
      items: [
        'Rodar o plano e notar uma diferença que ninguém mudou no código',
        'Descobrir qual alteração manual causou a diferença',
        'Decidir: incorporar a mudança ao código ou desfazê-la',
        'Aplicar a decisão por revisão e pipeline, como qualquer mudança',
        'Rodar o plano de novo e confirmar que não há diferenças'
      ],
      hint: 'Entender a causa vem antes de decidir, e confirmar vem depois de agir.',
      explanation: 'A deriva aparece como diferença inesperada no plano. Antes de agir é preciso entender a causa, porque a mudança manual pode ser legítima (então entra no código) ou um erro (então se desfaz). A correção passa pelo fluxo normal de revisão e, no fim, um plano sem diferenças prova que código e ambiente voltaram a coincidir.'
    },
    {
      title: 'Uma mudança, do Git à produção',
      intro: 'Ao juntar tudo, uma mudança de infraestrutura nasce em um ramo do Git, passa por revisão e plano e só então chega ao ambiente real. Cada etapa protege a seguinte.',
      prompt: 'Ordene o caminho completo de uma mudança de infraestrutura.',
      items: [
        'Criar um ramo (branch) para a mudança',
        'Editar a descrição e validar localmente',
        'Abrir um pedido de revisão, no qual o pipeline gera o plano da mudança',
        'A pessoa revisora examina o plano, aprova o pedido e o ramo é mesclado na linha principal',
        'Com a mudança já na linha principal, aplicar no ambiente',
        'Verificar o resultado e acompanhar os registros'
      ],
      hint: 'O plano nasce junto do pedido de revisão, a aprovação vem antes da mesclagem, e a aplicação depois dela.',
      explanation: 'O ramo isola o trabalho, e a edição validada localmente evita desperdiçar a revisão alheia. O pedido de revisão e o plano aprovado garantem que outra pessoa viu o efeito real. Só depois a mudança entra na linha principal, é aplicada e verificada. Essa sequência deixa histórico e responsável para cada alteração.'
    }
  ]
};

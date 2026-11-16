export default {
  title: 'O caminho da declaração',
  summary: 'Coloque em ordem as etapas do SPED: da geração do arquivo ao recibo, da nota fiscal à malha fiscal.',
  phases: [
    {
      title: 'Gerar, validar, assinar, transmitir',
      intro: 'Gerar o arquivo do SPED não basta. Ele passa pelo PVA (Programa Validador e Assinador), que confere o leiaute e assina digitalmente, e só depois é transmitido ao governo.',
      prompt: 'Coloque as etapas de entrega de uma declaração do SPED na ordem correta.',
      items: [
        'Gerar o arquivo no sistema contábil/fiscal da empresa',
        'Validar o arquivo no PVA e corrigir os erros apontados',
        'Assinar digitalmente o arquivo validado',
        'Transmitir o arquivo ao governo',
        'Receber o recibo de entrega'
      ],
      hint: 'Só se assina um arquivo que já foi conferido, e só se transmite o que já foi assinado.',
      explanation: 'O sistema da empresa gera o arquivo; o PVA valida o leiaute (corrigir erros antes de assinar evita uma retificadora depois); a assinatura digital garante a autoria e que nada foi alterado; a transmissão envia o arquivo; e o recibo é o comprovante de que a declaração foi oficialmente entregue.'
    },
    {
      title: 'Corrigindo uma declaração entregue',
      intro: 'Um arquivo já entregue não é editado. Quando há erro, entrega-se uma nova versão, chamada de declaração retificadora, que substitui a anterior.',
      prompt: 'Ordene os passos para corrigir um erro encontrado depois da entrega.',
      items: [
        'Entregar a declaração original e guardar o recibo',
        'Identificar um erro no arquivo já entregue',
        'Gerar uma nova versão corrigida (sem editar o arquivo antigo)',
        'Validar e assinar a nova versão no PVA',
        'Transmitir a declaração retificadora',
        'Receber o recibo da retificadora, que substitui a anterior'
      ],
      hint: 'A retificadora passa pelo mesmo caminho de uma declaração normal: gerar, validar, assinar, transmitir.',
      explanation: 'O erro só aparece depois da entrega original, então a correção começa por ele. A nova versão é gerada do zero e passa de novo pelo PVA e pela transmissão. O recibo da retificadora é o comprovante de que ela foi aceita e passou a valer no lugar da declaração anterior.'
    },
    {
      title: 'Da venda à ECF',
      intro: 'A NF-e é emitida e autorizada pelo fisco ANTES de a mercadoria circular. As EFDs resumem as notas mês a mês; a ECD e a ECF fecham o ano, e a ECF parte da ECD para apurar IRPJ e CSLL.',
      prompt: 'Siga uma venda de mercadoria desde a operação até a apuração de IRPJ/CSLL.',
      items: [
        'A venda de mercadoria é combinada',
        'A NF-e é emitida e autorizada pelo fisco',
        'A mercadoria circula acompanhada do DANFE',
        'A nota entra na EFD Fiscal do mês (entrega mensal)',
        'Os lançamentos do exercício vão para a ECD (entrega anual)',
        'A ECF parte da ECD para apurar IRPJ e CSLL'
      ],
      hint: 'Pense primeiro no que é mensal e depois no que é anual, e lembre que a ECF depende da ECD.',
      explanation: 'A autorização da NF-e vem antes da circulação da mercadoria, e o DANFE é só a representação impressa dela. A nota é resumida na EFD Fiscal do mês. No fim do exercício, a ECD consolida a contabilidade e a ECF usa essas informações, com ajustes fiscais, para chegar ao IRPJ e à CSLL.'
    },
    {
      title: 'O caminho do Simples Nacional',
      intro: 'No Simples Nacional, o PGDAS-D recebe a receita do mês e calcula o valor unificado devido. Dele sai o DAS, a guia única de pagamento dos tributos do regime.',
      prompt: 'Ordene as etapas de uma empresa do Simples Nacional, do fechamento do mês ao pagamento.',
      items: [
        'Encerrar o mês e levantar a receita',
        'Informar a receita do mês no PGDAS-D',
        'O programa calcula o valor unificado devido',
        'O sistema gera o DAS',
        'Pagar o DAS'
      ],
      hint: 'Sem receita informada o programa não tem o que calcular, e sem cálculo não existe guia.',
      explanation: 'O PGDAS-D concentra o cálculo e a declaração num só lugar: a empresa informa a receita e o programa calcula o valor unificado. Com o valor calculado, o sistema gera o DAS, e o pagamento é o último passo. Por isso o Simples costuma ter menos obrigações do que os outros regimes.'
    },
    {
      title: 'Da malha fiscal à impugnação',
      intro: 'Cair na malha fiscal significa que o cruzamento automático achou uma inconsistência. Se ela não é resolvida, o fisco pode lavrar um Auto de Infração, e a empresa que discorda pode apresentar impugnação.',
      prompt: 'Ordene o que acontece a partir da detecção de uma inconsistência.',
      items: [
        'O cruzamento automático detecta uma inconsistência (malha fiscal)',
        'A empresa é notificada e recebe um prazo para regularizar',
        'Sem regularização, o fisco lavra o Auto de Infração',
        'A empresa que discorda apresenta impugnação (defesa administrativa)'
      ],
      hint: 'A malha é um alerta; o Auto de Infração é a cobrança formal; a defesa vem depois dele.',
      explanation: 'A malha é só o alerta automático, e a notificação dá à empresa a chance de explicar, corrigir ou pagar. Se nada disso acontece, o Auto de Infração constitui o débito. A impugnação é o instrumento de quem discorda dele, por isso vem por último.'
    },
    {
      title: 'Quando a conferência acha divergência',
      intro: 'Gerar a EFD pelo sistema (ERP) não garante que ela está certa. A auditoria eletrônica compara os XMLs das notas com os registros da EFD, item a item, para achar erros de classificação (como CFOP ou NCM errados) antes da entrega.',
      prompt: 'Ordene o que fazer ao conferir uma EFD e encontrar uma divergência.',
      items: [
        'Gerar a EFD Fiscal do período a partir do sistema',
        'Comparar os XMLs das notas com os registros da EFD, item a item',
        'Encontrar uma divergência, como um CFOP diferente do da nota',
        'Corrigir a classificação na origem (no sistema da empresa)',
        'Gerar o arquivo novamente com a correção',
        'Só então validar, assinar e transmitir'
      ],
      hint: 'Corrija a causa no sistema antes de gerar o arquivo de novo, e deixe a entrega para o final.',
      explanation: 'A conferência só faz sentido depois de existir um arquivo para comparar. Achada a divergência, o certo é corrigir a origem (o erro nasce na classificação da nota) e gerar o arquivo outra vez. A entrega vem por último, porque transmitir com erro obrigaria a fazer uma retificadora depois.'
    }
  ]
}

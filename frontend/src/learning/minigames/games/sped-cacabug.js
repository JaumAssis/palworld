export default {
  title: 'Caça-bug no SPED',
  summary: 'Ache o erro em registros, etapas e totais fictícios e escolha a correção que respeita a lógica do SPED.',
  phases: [
    {
      title: 'Campos separados por pipe',
      intro: 'Num arquivo do SPED, cada linha é um registro e os campos são separados pelo caractere pipe ( | ). O primeiro campo identifica o tipo do registro, como C100 para dados de uma nota.',
      prompt: 'Um dos registros fictícios abaixo não segue o formato do leiaute. Clique na linha com o problema.',
      language: 'texto',
      code: `|0000|EMPRESA EXEMPLO LTDA|00.000.000/0000-00|012024|
|C100|0|1|NOTA 0001|55|01012024|
;C100;0;1;NOTA 0002;55;02012024;
|C100|0|1|NOTA 0003|55|03012024|`,
      bugLine: 3,
      options: [
        { text: '|C100|0|1|NOTA 0002|55|02012024|', correct: true },
        { text: ',C100,0,1,NOTA 0002,55,02012024,', correct: false },
        { text: 'Apagar a linha da NOTA 0002 do arquivo', correct: false },
        { text: '|C100|0|1|NOTA 0002 55 02012024|', correct: false }
      ],
      hint: 'Compare o separador dessa linha com o das outras.',
      explanation: 'Todos os registros do arquivo usam o pipe como separador de campos. A linha da NOTA 0002 usa ponto e vírgula, o que quebra o leiaute. A correção é voltar ao pipe, mantendo a nota; apagar a linha faria a nota sumir do arquivo.'
    },
    {
      title: 'Assinando com erros',
      intro: 'O PVA valida o arquivo antes da assinatura e aponta erros de estrutura, como campos fora do leiaute ou totais que não batem. Corrigir os erros ANTES de assinar evita uma retificadora.',
      prompt: 'O registro de etapas abaixo é fictício. Clique na linha do passo que não deveria ter acontecido ainda.',
      language: 'texto',
      code: `Declaração: EFD Fiscal | Período: 01/2024 (exemplo)
Passo 1: arquivo gerado pelo sistema da empresa
Passo 2: validação no PVA, resultado: 14 erros de leiaute
Passo 3: arquivo assinado digitalmente
Passo 4: arquivo transmitido
Passo 5: recibo de entrega recebido`,
      bugLine: 4,
      options: [
        { text: 'Passo 3: transmitir assim mesmo e mandar uma retificadora para corrigir os erros depois', correct: false },
        { text: 'Passo 3: apagar o arquivo gerado e assinar um arquivo vazio, sem validar nada', correct: false },
        { text: 'Passo 3: corrigir os erros e validar de novo antes de assinar', correct: true },
        { text: 'Passo 3: assinar o arquivo duas vezes para garantir', correct: false }
      ],
      hint: 'O resultado da validação do passo anterior deveria impedir o passo seguinte.',
      explanation: 'O PVA apontou 14 erros de leiaute, e o arquivo foi assinado mesmo assim. O certo é corrigir os erros, validar novamente até não haver mais nenhum e só então assinar. Transmitir com erros obrigaria a entregar uma retificadora.'
    },
    {
      title: 'Mercadoria sem autorização',
      intro: 'A NF-e é um XML autorizado pelo fisco ANTES de a mercadoria circular. O DANFE é só a representação impressa da nota: o que vale legalmente é o XML autorizado.',
      prompt: 'A lista abaixo é fictícia. Clique na linha em que a mercadoria foi liberada sem poder.',
      language: 'texto',
      code: `Nota 0001 | XML autorizado pelo fisco: sim | mercadoria liberada para circular
Nota 0002 | XML autorizado pelo fisco: sim | mercadoria liberada para circular
Nota 0003 | XML autorizado pelo fisco: não | mercadoria liberada para circular
Nota 0004 | XML autorizado pelo fisco: sim | mercadoria liberada para circular`,
      bugLine: 3,
      options: [
        { text: 'mercadoria liberada, porque o DANFE impresso já vale como nota fiscal autorizada', correct: false },
        { text: 'mercadoria liberada, e a autorização é pedida depois da entrega', correct: false },
        { text: 'mercadoria liberada, e uma retificadora é entregue em seguida', correct: false },
        { text: 'mercadoria retida até o XML ser autorizado', correct: true }
      ],
      hint: 'Releia o que o curso diz sobre o momento da autorização da NF-e.',
      explanation: 'A autorização do XML pelo fisco acontece antes de a mercadoria circular. O DANFE só representa a nota, não a substitui, e a retificadora é para declarações do SPED, não para liberar mercadoria. Então a nota 0003 deve ficar retida até ser autorizada.'
    },
    {
      title: 'Documento errado para um serviço',
      intro: 'Venda de mercadoria usa NF-e e transporte de carga usa CT-e. Já a prestação de serviço, sujeita ao ISS (imposto municipal), usa a NFS-e, que segue o sistema de cada prefeitura.',
      prompt: 'A lista de operações abaixo é fictícia. Clique na linha com o documento errado.',
      language: 'texto',
      code: `Operação 1 | venda de mercadoria             | documento: NF-e
Operação 2 | transporte de carga             | documento: CT-e
Operação 3 | consultoria (serviço, ISS)      | documento: NF-e
Operação 4 | venda de mercadoria             | documento: NF-e`,
      bugLine: 3,
      options: [
        { text: 'documento: CT-e', correct: false },
        { text: 'documento: DANFE', correct: false },
        { text: 'documento: NFS-e', correct: true },
        { text: 'documento: NF-e com o ICMS destacado', correct: false }
      ],
      hint: 'Qual imposto incide sobre a consultoria e quem o cobra?',
      explanation: 'Consultoria é serviço, sujeito ao ISS, que é municipal. O documento é a NFS-e, não a NF-e. O CT-e é só para o serviço de transporte de cargas, e o DANFE é a representação impressa de uma NF-e, não um documento de serviço.'
    },
    {
      title: 'Totais que não conversam',
      intro: 'Os números das declarações deveriam bater entre si. Se o total de receitas de uma delas fica muito diferente das demais, é um sinal de alerta e esse é o tipo de inconsistência que a malha fiscal procura.',
      prompt: 'Os totais abaixo são fictícios. Clique na linha cujo total destoa das demais.',
      language: 'texto',
      code: `Competência: 03/2024 (valores fictícios)
Total das NF-e de saída emitidas no mês: R$ 100.000,00
Total de saídas na EFD Fiscal do mês: R$ 100.000,00
Total de receitas na EFD Contribuições do mês: R$ 60.000,00
Total de receitas lançadas na ECD no mês: R$ 100.000,00`,
      bugLine: 4,
      options: [
        { text: 'Total de receitas na EFD Contribuições do mês: R$ 60.000,00 (mantido, sem conferir com os XMLs das notas)', correct: false },
        { text: 'Total de receitas na EFD Contribuições do mês: R$ 0,00 (zerado até a próxima conferência)', correct: false },
        { text: 'Total de receitas na EFD Contribuições do mês: R$ 100.000,00 (conferido com os XMLs)', correct: true },
        { text: 'Total de receitas na EFD Contribuições do mês: R$ 160.000,00 (somando também os valores da ECD)', correct: false }
      ],
      hint: 'Três totais concordam entre si e um não; a linha certa é a que passa a bater com as notas.',
      explanation: 'Notas, EFD Fiscal e ECD indicam R$ 100.000,00, e só a EFD Contribuições mostra R$ 60.000,00. O caminho certo é investigar a origem da diferença comparando com os XMLs e corrigir a linha da EFD Contribuições para o total conferido, com retificadora se a declaração já foi entregue. Manter o valor sem conferir, zerá-lo ou inventar outro total não resolve a divergência.'
    },
    {
      title: 'Regime, declaração e guia',
      intro: 'O regime tributário define o que a empresa entrega e como paga. No Simples Nacional, o PGDAS-D calcula o valor e gera o DAS, a guia única. No Lucro Real, ECD e ECF são comuns. O Bloco K fica dentro da EFD Fiscal.',
      prompt: 'O quadro abaixo é fictício. Clique na linha em que a guia não combina com o regime.',
      language: 'texto',
      code: `Empresa A | Simples Nacional | declara no PGDAS-D          | paga com DAS
Empresa B | Lucro Real       | entrega ECD e ECF           | paga IRPJ com DARF
Empresa C | Simples Nacional | declara no PGDAS-D          | paga com DARF
Empresa D | indústria        | EFD Fiscal, com Bloco K     | Bloco K no mesmo arquivo`,
      bugLine: 3,
      options: [
        { text: 'paga com GNRE, a guia estadual', correct: false },
        { text: 'paga com NFS-e, a nota fiscal de serviço', correct: false },
        { text: 'paga com DAS', correct: true },
        { text: 'paga com ECD', correct: false }
      ],
      hint: 'Compare a Empresa C com a Empresa A, que tem o mesmo regime.',
      explanation: 'Quem está no Simples Nacional declara no PGDAS-D, que gera o DAS, a guia única de pagamento dos tributos do regime. DARF é a guia dos tributos federais fora dessa lógica, e GNRE é de tributos estaduais devidos a outro estado. NFS-e e ECD nem são guias.'
    }
  ]
}

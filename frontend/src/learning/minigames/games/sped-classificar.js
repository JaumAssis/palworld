export default {
  title: 'Cada coisa no seu lugar',
  summary: 'Classifique declarações, guias e documentos do SPED: mensal ou anual, paga ou informa, quem emite o quê.',
  phases: [
    {
      title: 'Mensal ou anual?',
      intro: 'A ECD e a ECF cobrem o exercício inteiro e costumam ser anuais. As EFDs, a EFD-Reinf e o PGDAS-D refletem o que aconteceu em cada mês.',
      prompt: 'Coloque cada obrigação na caixa do seu ritmo de entrega.',
      buckets: ['Mensal', 'Anual'],
      items: [
        { text: 'EFD Fiscal (ICMS/IPI)', bucket: 0, why: 'A EFD Fiscal costuma ser entregue mensalmente, refletindo as operações do mês.' },
        { text: 'EFD Contribuições (PIS/COFINS)', bucket: 0, why: 'Assim como a EFD Fiscal, costuma ser mensal.' },
        { text: 'EFD-Reinf', bucket: 0, why: 'Reflete os eventos (retenções, pagamentos) do mês.' },
        { text: 'PGDAS-D', bucket: 0, why: 'A empresa do Simples informa a receita de cada mês no programa.' },
        { text: 'ECD (Escrituração Contábil Digital)', bucket: 1, why: 'Cobre todo o exercício contábil e costuma ser entregue uma vez por ano.' },
        { text: 'ECF (Escrituração Contábil Fiscal)', bucket: 1, why: 'Apura IRPJ e CSLL do exercício e é anual, como a ECD.' }
      ],
      hint: 'Pense no que fecha o ano inteiro e no que acompanha as operações mês a mês.',
      explanation: 'ECD e ECF são o resumo contábil e fiscal do ano. EFD Fiscal, EFD Contribuições e EFD-Reinf detalham o que ocorre em cada mês, e o PGDAS-D parte da receita mensal do Simples Nacional.'
    },
    {
      title: 'Pagar ou informar?',
      intro: 'A obrigação principal é pagar o tributo. A obrigação acessória é informar ao fisco como o valor foi apurado. As declarações do SPED são obrigações acessórias; as guias (DARF, GNRE, DAS) servem para pagar.',
      prompt: 'Separe o dever de pagar do dever de informar.',
      buckets: ['Principal (pagar)', 'Acessória (informar)'],
      items: [
        { text: 'Pagar um DARF', bucket: 0, why: 'O DARF é uma guia de pagamento de tributo federal.' },
        { text: 'Pagar uma GNRE', bucket: 0, why: 'A GNRE é uma guia de pagamento de tributo estadual.' },
        { text: 'Pagar o DAS do Simples Nacional', bucket: 0, why: 'O DAS é a guia única de pagamento do Simples.' },
        { text: 'Entregar a ECD', bucket: 1, why: 'É uma declaração: informa a escrituração contábil, não paga nada.' },
        { text: 'Entregar a EFD Contribuições', bucket: 1, why: 'Informa como PIS/COFINS foram apurados; o pagamento é feito por outra via.' },
        { text: 'Transmitir a EFD-Reinf', bucket: 1, why: 'Informa retenções e outros eventos, é uma declaração.' }
      ],
      hint: 'Guias levam dinheiro ao governo; declarações levam informação.',
      explanation: 'A obrigação principal é o pagamento, feito com guias como DARF, GNRE e DAS. As declarações do SPED são obrigações acessórias: informam e comprovam como o valor foi calculado.'
    },
    {
      title: 'Qual documento eletrônico?',
      intro: 'A NF-e documenta a venda ou movimentação de mercadorias. O CT-e documenta o serviço de transportar a carga. A NFS-e documenta a prestação de serviços, sujeita ao ISS, imposto municipal.',
      prompt: 'Coloque cada operação na caixa do documento fiscal eletrônico correspondente.',
      buckets: ['NF-e', 'CT-e', 'NFS-e'],
      items: [
        { text: 'Venda de produtos para uma loja', bucket: 0, why: 'Venda de mercadoria é documentada pela NF-e.' },
        { text: 'Devolução de mercadoria ao fornecedor', bucket: 0, why: 'É uma movimentação de mercadoria, documentada por nota fiscal de mercadoria (NF-e).' },
        { text: 'Frete contratado para levar a carga até o cliente', bucket: 1, why: 'O serviço de transporte de cargas é formalizado pelo CT-e.' },
        { text: 'Serviço de transporte prestado por uma transportadora', bucket: 1, why: 'Quem emite o CT-e é, normalmente, a transportadora.' },
        { text: 'Consultoria prestada a um cliente, sujeita ao ISS', bucket: 2, why: 'Serviço sujeito ao ISS é documentado pela NFS-e.' },
        { text: 'Serviço cuja nota segue as regras da prefeitura', bucket: 2, why: 'O ISS é municipal; por isso a NFS-e segue o sistema de cada prefeitura.' }
      ],
      hint: 'Mercadoria, transporte e serviço em geral têm, cada um, seu documento.',
      explanation: 'NF-e e CT-e são documentos complementares: um documenta a mercadoria, o outro o transporte dela. A NFS-e é diferente, pois serviços são tributados pelo ISS, um imposto municipal, e cada prefeitura pode ter seu próprio sistema.'
    },
    {
      title: 'Guia federal ou estadual?',
      intro: 'O DARF recolhe tributos federais e é pago à Receita Federal. A GNRE recolhe tributos estaduais devidos a um estado diferente do da empresa, como o ICMS-ST interestadual e o DIFAL.',
      prompt: 'Diga qual guia é usada em cada situação.',
      buckets: ['DARF', 'GNRE'],
      items: [
        { text: 'Pagamento de IRPJ', bucket: 0, why: 'IRPJ é tributo federal, pago com DARF.' },
        { text: 'Pagamento de CSLL', bucket: 0, why: 'CSLL é tributo federal, pago com DARF.' },
        { text: 'Pagamento de COFINS', bucket: 0, why: 'COFINS é tributo federal, pago com DARF.' },
        { text: 'ICMS-ST devido a outro estado', bucket: 1, why: 'Tributo estadual recolhido para um estado diferente do da empresa usa a GNRE.' },
        { text: 'DIFAL devido ao estado de destino', bucket: 1, why: 'O DIFAL pertence ao estado de destino e costuma ser recolhido por GNRE.' },
        { text: 'ICMS devido a um estado diferente do da empresa', bucket: 1, why: 'A GNRE padroniza o recolhimento de tributos estaduais entre estados.' }
      ],
      hint: 'Tributo federal vai para a Receita Federal; tributo estadual de outro estado vai por uma guia nacional estadual.',
      explanation: 'A diferença central é o destinatário: DARF para a Receita Federal (tributos federais) e GNRE para um estado (tributos estaduais). As duas são guias de pagamento, não declarações.'
    },
    {
      title: 'O que cada escrituração contém',
      intro: 'A ECD é a escrituração contábil (Diário e Razão, plano de contas). A ECF apura IRPJ e CSLL com e-LALUR e e-LACS. A EFD Fiscal reúne notas e apuração de ICMS/IPI. A EFD Contribuições apura PIS/Pasep e COFINS.',
      prompt: 'Coloque cada conteúdo na declaração a que ele pertence.',
      buckets: ['ECD', 'ECF', 'EFD Fiscal', 'EFD Contribuições'],
      items: [
        { text: 'Plano de contas e balancete', bucket: 0, why: 'São parte do que costuma estar dentro da ECD.' },
        { text: 'Versão digital dos livros Diário e Razão', bucket: 0, why: 'A ECD é a versão digital dos livros contábeis.' },
        { text: 'e-LALUR e e-LACS', bucket: 1, why: 'São registros de ajustes dentro da ECF.' },
        { text: 'Apuração de IRPJ e CSLL', bucket: 1, why: 'Apurar IRPJ e CSLL é a função da ECF.' },
        { text: 'Notas de entrada e saída e apuração do ICMS', bucket: 2, why: 'Documentos fiscais e apuração de ICMS são o núcleo da EFD Fiscal.' },
        { text: 'Bloco K (controle da produção e do estoque)', bucket: 2, why: 'O Bloco K é um conjunto de registros dentro do mesmo arquivo da EFD Fiscal.' },
        { text: 'Regime cumulativo e não-cumulativo', bucket: 3, why: 'O regime determina como PIS/COFINS são apurados na EFD Contribuições.' },
        { text: 'Créditos de PIS/COFINS sobre insumos', bucket: 3, why: 'Créditos do regime não-cumulativo fazem parte da apuração dessa EFD.' }
      ],
      hint: 'Associe cada item ao tributo ou ao livro que ele menciona.',
      explanation: 'Cada declaração tem finalidade própria: ECD e ECF fecham o ano (contábil e fiscal), enquanto EFD Fiscal e EFD Contribuições detalham, mês a mês, ICMS/IPI e PIS/COFINS. O Bloco K não é declaração separada: está dentro da EFD Fiscal.'
    },
    {
      title: 'Origem, declaração ou guia?',
      intro: 'Há três papéis: documentos que nascem da operação (NF-e, CT-e, NFS-e), declarações que informam ao fisco (obrigações acessórias) e guias que pagam o tributo apurado.',
      prompt: 'Coloque cada item no papel que ele cumpre no ciclo.',
      buckets: ['Documento de origem', 'Declaração (informa)', 'Guia (paga)'],
      items: [
        { text: 'NF-e', bucket: 0, why: 'Documento eletrônico que nasce da operação de venda.' },
        { text: 'CT-e', bucket: 0, why: 'Documento eletrônico que nasce do serviço de transporte.' },
        { text: 'NFS-e', bucket: 0, why: 'Documento eletrônico que nasce da prestação de serviço.' },
        { text: 'EFD Fiscal', bucket: 1, why: 'Declaração que resume as notas e a apuração do período.' },
        { text: 'ECF', bucket: 1, why: 'Declaração anual que apura IRPJ e CSLL.' },
        { text: 'ECD', bucket: 1, why: 'Declaração anual da escrituração contábil.' },
        { text: 'DARF', bucket: 2, why: 'Guia de pagamento de tributos federais.' },
        { text: 'GNRE', bucket: 2, why: 'Guia de pagamento de tributos estaduais devidos a outro estado.' },
        { text: 'DAS', bucket: 2, why: 'Guia única de pagamento do Simples Nacional.' }
      ],
      hint: 'Pergunte: este item nasce da operação, informa o fisco ou leva dinheiro ao governo?',
      explanation: 'O ciclo do SPED começa nos documentos fiscais, passa pelas declarações que cruzam e resumem esses dados e termina no pagamento por meio das guias. Saber o papel de cada item evita confundir declaração com pagamento.'
    }
  ]
}

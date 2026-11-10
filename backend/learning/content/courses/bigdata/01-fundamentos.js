// Módulo "Fundamentos de Big Data" do curso de Big Data — nível iniciante (lições 1 a 15 desta parte).
// Cada lição tem 8 questões (3 múltipla escolha + 1 lacuna, duas vezes). Ver ../../index.js para
// o formato e a validação de boot. Curso conceitual de DADOS EM ESCALA: os exemplos executáveis usam
// Python (biblioteca padrão) e SQLite, com saídas reais coladas; todo dado é FICTÍCIO e gerado no
// próprio código (nenhum dado pessoal real, e-mails usuario@example.com, IPs de documentação).
// Simulações didáticas em Python puro são avisadas como tal. Nenhuma versão, ranking, preço ou
// estatística de produto é afirmada. LGPD só em visão geral (não é aconselhamento jurídico).
// Helpers locais (mcq, fill, sl) produzem o formato exigido pela validação do boot: mcq recebe a
// letra correta e as 4 alternativas em ordem a, b, c, d; fill recebe prompt, código com a lacuna
// ___ e a lista de respostas aceitas (a 1ª é a canônica); sl() monta um slide (code opcional).
const mcq = (id, prompt, answer, texts, explanation) => ({
  id,
  kind: 'mcq',
  prompt,
  choices: texts.map((text, i) => ({ id: 'abcd'[i], text })),
  answer,
  explanation
});

const fill = (id, prompt, code, accept, explanation) => ({ id, kind: 'fill', prompt, code, accept, explanation });

const sl = (title, body, code) => (code ? { title, body, code } : { title, body });

module.exports = {
  id: 'fundamentos-bigdata',
  levelKey: 'beginner',
  order: 1,
  title: 'Fundamentos de Big Data',
  subtitle: 'O que é Big Data, os Vs, fontes e formatos de dados, limites de uma máquina, escala, armazenamento por linha e coluna, SQL, NoSQL e OLTP x OLAP',
  accent: '#f59e0b',
  lessons: [
    {
      id: 'bdb-01-o-que-e-big-data',
      title: 'O que é Big Data',
      goal: 'Entender o que é Big Data, o que não é, e como saber se um conjunto de dados realmente é grande para o seu problema.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Uma definição prática',
            'Big Data é o nome que se dá a conjuntos de dados, e às técnicas para trabalhar com eles, cujo tamanho, velocidade de chegada ou variedade de formatos ultrapassam o que uma abordagem tradicional (um programa comum, numa máquina só) consegue tratar de forma prática. Repare na palavra "prática": a definição é RELATIVA. Um arquivo de 5 GB é pequeno para um servidor potente, mas pode ser grande demais para um celular. O que importa é se o seu problema deixou de caber ou de rodar bem com as ferramentas simples.'
          ),
          sl(
            'O que NÃO é Big Data',
            'Alguns equívocos comuns de quem está começando. (1) Não é só "uma planilha muito grande": planilhas com dezenas de milhares de linhas estão longe do que se chama de Big Data. (2) Não é uma ferramenta: Hadoop e Spark são ferramentas que ajudam a trabalhar com dados grandes, mas Big Data é o problema, não a solução. (3) Não é sinônimo de inteligência artificial: IA pode USAR muitos dados, mas são assuntos diferentes. (4) Não é guardar dados parados "para o futuro": dado que ninguém usa só gera custo e risco.'
          ),
          sl(
            'Quando os dados viram "grandes"',
            'Faça três perguntas. Cabe? Os dados cabem na memória (RAM) e no disco de UMA máquina? Roda no tempo necessário? Mesmo cabendo, o processamento termina a tempo de servir ao negócio (por exemplo, o relatório de hoje não pode levar dois dias)? Chega rápido demais? Os dados chegam tão depressa que você precisa tratá-los continuamente, sem poder esperar? Se a resposta a alguma delas for "não consigo com uma máquina e ferramentas simples", você entrou no território de Big Data. Se todas as respostas forem "sim", quase sempre ferramentas simples resolvem melhor e mais barato.'
          ),
          sl(
            'Exemplo: loja virtual fictícia',
            'Imagine uma loja pequena com 20 mil pedidos por ano: uma planilha ou um banco SQLite resolve, e isso NÃO é Big Data. Agora imagine uma plataforma com milhões de acessos por dia, gerando bilhões de linhas de registro (logs) por mês, e a equipe quer um relatório diário. Se esse relatório demora mais de 24 horas numa máquina, o volume e o prazo empurram para técnicas de Big Data: dividir o trabalho entre várias máquinas, guardar os dados de forma distribuída e processar em paralelo. O mesmo tema (relatório de vendas) mudou de natureza só por causa da escala.'
          ),
          sl(
            'Erro comum: usar canhão para matar mosca',
            'Montar um cluster (grupo de máquinas trabalhando juntas) tem custo de dinheiro, de tempo da equipe e de complexidade: mais coisas para configurar, monitorar e proteger. Quem usa essas ferramentas para um arquivo de 200 MB perde tempo e cria risco à toa. A regra de ouro do curso: comece pela solução mais simples que resolve (um script, um banco SQLite ou outro banco relacional) e só suba de patamar quando medir que ela não dá conta. Nas próximas lições você aprende a fazer essas contas.'
          ),
          sl(
            'Dados em escala e responsabilidade',
            'Quanto mais dado, mais fácil ele conter informações de pessoas (nomes, e-mails, endereços IP, hábitos de compra). No Brasil, a LGPD (Lei 13.709/2018) trata da proteção de dados pessoais; aqui ela aparece só em visão geral, e este curso não substitui orientação jurídica. Um princípio útil desde já é a MINIMIZAÇÃO: colete e guarde apenas o que é necessário para uma finalidade clara. Escala amplia o benefício dos dados, mas também amplia o estrago de um vazamento. Por isso todos os exemplos do curso usam dados FICTÍCIOS gerados no próprio código.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma analista tem uma planilha com 50 mil linhas de vendas que abre sem dificuldade no computador dela e calcula tudo em poucos segundos. Ela diz que "trabalha com Big Data". Qual é a avaliação mais correta?', 'd', [
          'É Big Data, porque a planilha guarda números de vendas e isso já caracteriza dados de negócio em escala',
          'Depende do formato do arquivo: planilhas exportadas para CSV passam a ser consideradas Big Data, mesmo que o tamanho continue pequeno',
          'É Big Data, porque 50 mil linhas já passam do limite que uma planilha comum consegue organizar',
          'Não é Big Data: os dados cabem com folga numa máquina e rodam rápido, então ferramentas simples bastam'
        ], 'O critério é prático e relativo: se os dados cabem e processam no tempo necessário com ferramentas simples, não há problema de Big Data. Contar linhas fixas, falar de "dados de negócio" ou do formato do arquivo não define o conceito.'),
        mcq('q2', 'O que melhor explica por que a definição de Big Data é considerada relativa?', 'c', [
          'Depende da linguagem usada: em Python tudo é considerado pequeno, em Java tudo é considerado grande',
          'Muda conforme a idade do arquivo: dados mais antigos contam como Big Data e dados recém-criados ficam fora da definição, seja qual for o tamanho',
          'O que importa é se tamanho, velocidade ou variedade ultrapassam o que as ferramentas e a máquina disponíveis conseguem tratar na prática',
          'O limite é fixo e universal, mas cada país publica um número diferente em gigabytes'
        ], 'Um mesmo volume pode ser trivial para um servidor potente e impossível para um celular; por isso o critério é a capacidade disponível frente ao problema. Não existe número universal, a linguagem não define o conceito e a idade do arquivo é irrelevante.'),
        mcq('q3', 'Uma equipe afirma: "Instalamos Spark, então agora temos Big Data". Qual é o problema nessa frase?', 'd', [
          'Instalar uma ferramenta de processamento cria automaticamente grandes volumes de dados na empresa',
          'Big Data é uma linguagem de programação e o Spark é o editor especializado em que os programas dessa linguagem são escritos',
          'Spark só funciona com dados pequenos, portanto a frase é contraditória',
          'Spark é uma ferramenta; Big Data descreve o problema (escala dos dados), que existe com ou sem a ferramenta'
        ], 'Ferramentas como Spark e Hadoop ajudam a lidar com dados em escala, mas não "criam" Big Data: o termo descreve o desafio. As demais alternativas inventam fatos sobre o Spark ou sobre o termo.'),
        fill('q4', 'Complete o teste prático. Na segunda pergunta, o foco é o prazo do negócio.', `# Teste 1: os dados cabem na memoria e no disco de UMA maquina?
# Teste 2: o processamento termina no ___ necessario?
# Teste 3: os dados chegam rapido demais para esperar?`, ['tempo', 'prazo'], 'Mesmo cabendo numa máquina, um processamento que não termina no tempo de que o negócio precisa (por exemplo, o relatório diário que leva dois dias) já é sinal de problema de escala.'),
        mcq('q5', 'Uma plataforma gera, a cada dia, mais registros de log do que uma máquina consegue processar em 24 horas. O relatório diário sai sempre atrasado. Que critério de Big Data está em jogo?', 'b', [
          'A escolha errada da cor dos gráficos do relatório, que atrasa a leitura pelos gerentes',
          'Não rodar no tempo necessário numa máquina só, o que justifica dividir o trabalho entre várias máquinas',
          'A falta de espaço visual na tela do analista para exibir tantos registros de uma vez',
          'O fato de os logs serem texto, pois texto não pode ser processado por mais de uma máquina'
        ], 'O gargalo é de tempo e volume: a máquina única não acompanha. Isso aponta para processar em paralelo em várias máquinas. As outras opções não têm relação com capacidade de processamento.'),
        mcq('q6', 'Uma pequena empresa tem um CSV de 200 MB com os pedidos do ano e quer montar um cluster para analisá-lo. Qual conselho é mais adequado?', 'b', [
          'Montar o cluster mesmo assim, porque uma análise séria de dados em empresa exige várias máquinas desde o primeiro dia de projeto, independentemente do volume',
          'Tentar primeiro um script ou um banco SQLite: o arquivo cabe com folga e um cluster traria custo e complexidade sem necessidade',
          'Dividir o CSV em milhares de arquivos pequenos antes de abri-lo, pois arquivos grandes costumam corromper',
          'Esperar o arquivo crescer até a casa de um terabyte, porque análises em escala só passam a ser possíveis a partir desse tamanho'
        ], 'Comece pela solução mais simples que resolve; 200 MB cabe com folga numa máquina. Cluster tem custo, tempo de equipe e superfície de risco. As alternativas partem de premissas falsas sobre análise séria, corrupção e limite mínimo.'),
        mcq('q7', 'Uma startup decide guardar todo clique de todos os usuários, com e-mail e IP, "porque um dia pode ser útil", sem finalidade definida. Qual princípio de proteção de dados isso contraria?', 'd', [
          'Ordenação: registros de clique precisam estar em ordem alfabética do e-mail',
          'Replicação: o dado deve existir em pelo menos três regiões do planeta',
          'Compactação: dados devem ser guardados em arquivos zip para ocupar menos espaço',
          'Minimização e finalidade: coletar e manter só o necessário para um propósito claro'
        ], 'Coletar tudo sem propósito aumenta o risco e vai contra minimização e finalidade, ideias centrais da proteção de dados (como na LGPD, em visão geral). As demais alternativas são técnicas de armazenamento sem relação com privacidade.'),
        fill('q8', 'Complete com o princípio de proteger dados coletando apenas o necessário.', `# Principio da ___: coletar e guardar so o necessario
# para a finalidade declarada.`, ['minimização', 'minimizacao', 'minimização de dados', 'minimizacao de dados'], 'Minimização é coletar e reter o mínimo necessário à finalidade; menos dado guardado significa menos risco em caso de incidente.')
      ]
    },
    {
      id: 'bdb-02-os-vs-do-big-data',
      title: 'Os Vs do Big Data',
      goal: 'Reconhecer os cinco Vs (volume, velocidade, variedade, veracidade e valor) e identificar qual deles aparece em cada situação.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que existem os "Vs"',
            'Para descrever o que torna um problema de dados difícil, a área popularizou uma lista de palavras que começam com V. Cada V é uma DIMENSÃO do problema: um conjunto de dados pode ser difícil por ser enorme, por chegar depressa, por ser bagunçado, por não ser confiável ou por ter pouco uso. Neste curso usamos cinco: volume, velocidade, variedade, veracidade e valor. Algumas fontes usam três, outras mais de cinco; o importante é entender as ideias, não decorar o número.'
          ),
          sl(
            'Volume e velocidade',
            'VOLUME é a quantidade de dados: milhões ou bilhões de registros, terabytes de arquivos. Exemplo: o histórico de cliques de um aplicativo durante anos. VELOCIDADE é a rapidez com que os dados chegam E a rapidez com que precisam ser tratados. Exemplo: o pagamento por cartão chega e o sistema precisa decidir em instantes se parece fraude, antes de aprovar. Um conjunto pode ter volume pequeno e velocidade alta (poucos bytes por evento, mas milhares de eventos por segundo) ou o contrário (um arquivo gigante entregue uma vez por mês).'
          ),
          sl(
            'Variedade',
            'VARIEDADE é a diversidade de formatos e fontes: tabelas de banco, arquivos CSV, JSON, textos livres, imagens, áudio, registros de máquinas. Juntar tudo isso para uma análise é trabalhoso porque cada fonte tem sua estrutura, seus nomes de campo e suas regras. Exemplo: para entender por que um cliente cancelou, a empresa cruza o cadastro (tabela), as mensagens do suporte (texto) e os acessos ao app (eventos). Você verá na lição 5 a diferença entre dados estruturados e não estruturados.'
          ),
          sl(
            'Veracidade',
            'VERACIDADE (ou qualidade) é o quanto os dados merecem confiança. Dados reais vêm com problemas: duplicados, campos vazios, valores impossíveis (idade de 400 anos), sensores com defeito, cadastros digitados errado, vieses (um grupo de pessoas sub-representado). Erro comum: achar que mais dados corrigem dados ruins. Não corrigem: análise feita sobre dado ruim em grande escala produz conclusão ruim em grande escala. Por isso, validar e limpar dados é parte central do trabalho, tema das próximas lições.'
          ),
          sl(
            'Valor',
            'VALOR é a utilidade que os dados trazem: uma decisão melhor, um custo evitado, um produto novo. Coletar, armazenar e proteger dados custa dinheiro e traz risco (inclusive legal, quando há dados pessoais). Se ninguém usa um dado para nada, ele só gera custo e risco. Exemplo: guardar para sempre o endereço IP de todo visitante, sem nenhuma análise que o utilize, é custo sem valor e ainda um risco de privacidade. A pergunta que une todos os Vs é: que decisão este dado ajuda a tomar?'
          ),
          sl(
            'Identificando os Vs na prática',
            'Treine o olhar com este resumo de sinais. Muitos terabytes de registros -> volume. Eventos em milhares por segundo que exigem resposta imediata -> velocidade. Mistura de tabelas, textos e imagens -> variedade. Sensores com leituras falhas, cadastros duplicados -> veracidade. Dados que não alimentam nenhuma decisão -> falta de valor. Um problema real quase sempre mistura vários Vs ao mesmo tempo, e saber qual domina ajuda a escolher a solução.',
            `Sinal observado                              V envolvido
Tera de logs acumulados por mes             volume
Pagamentos avaliados em milissegundos       velocidade
Tabela + texto + imagem no mesmo estudo     variedade
Sensor travado repetindo a mesma leitura    veracidade
Relatorio que ninguem usa para decidir      valor`
          )
        ]
      },
      questions: [
        mcq('q1', 'Um banco precisa decidir, enquanto o cliente espera no caixa eletrônico, se uma transação parece fraude. Qual V é o mais evidente?', 'a', [
          'Velocidade, porque o dado chega e precisa ser tratado quase na hora',
          'Volume, porque cada transação individual ocupa milhares de gigabytes de espaço',
          'Valor, porque o dado só passa a ter utilidade depois de arquivado por muitos anos',
          'Variedade, porque a transação só pode ser lida se estiver em formato de imagem'
        ], 'A decisão em instantes é o traço da velocidade. Uma transação individual é pequena, não precisa estar em imagem e seu valor está justamente no uso imediato, não no arquivamento.'),
        mcq('q2', 'Uma empresa une dados de uma tabela de clientes, e-mails de suporte em texto livre e fotos enviadas por usuários. Qual V descreve essa dificuldade principal?', 'c', [
          'Valor, porque tabelas trazem mais utilidade para uma empresa do que textos e fotos',
          'Velocidade, porque tabelas são lidas mais depressa que fotos',
          'Variedade, pois são fontes e formatos muito diferentes para juntar',
          'Veracidade, porque textos e fotos costumam conter informações falsas que precisam ser verificadas'
        ], 'Misturar estruturas distintas é o desafio da variedade. Texto e imagem não são falsos por natureza, a velocidade de leitura não é o foco e não é verdade que só tabelas têm utilidade.'),
        mcq('q3', 'Um conjunto de dados de sensores de temperatura tem leituras repetidas por travamento do aparelho e valores como 900 graus numa sala comum. Que V está comprometido?', 'b', [
          'Variedade, pois os sensores deveriam produzir imagens e não números para serem confiáveis',
          'Veracidade, pois os dados não são confiáveis e precisam de validação e limpeza',
          'Velocidade, pois valores altos só aparecem quando os dados chegam devagar',
          'Volume, pois o problema desaparece se coletarmos ainda mais leituras do mesmo sensor'
        ], 'Leituras travadas e impossíveis são problema de qualidade. Coletar mais dados do mesmo sensor defeituoso não conserta o erro, e as demais explicações não têm relação com o defeito.'),
        fill('q4', 'Complete o V que mede o quanto os dados merecem confiança (qualidade).', `# Os cinco Vs:
# volume, velocidade, variedade, ___ e valor`, ['veracidade', 'veracity'], 'Veracidade trata da confiabilidade e qualidade dos dados: duplicados, vazios, erros e vieses afetam a análise.'),
        mcq('q5', 'Uma equipe guarda há anos o IP de todo visitante do site, mas nenhuma análise ou decisão usa essa informação. Qual V está em falta e que risco extra surge?', 'a', [
          'Valor: há custo e risco de privacidade sem retorno, então vale rever se o dado precisa existir',
          'Volume: o problema é guardar dados de menos, o que impede relatórios completos',
          'Variedade: um IP é um número e deveria ser armazenado em formato de áudio',
          'Velocidade: o IP chega devagar demais e atrasa o carregamento das páginas'
        ], 'Dado sem uso é custo e risco (aqui, de privacidade) sem valor. O problema não é guardar de menos, nem o formato, nem lentidão de carregamento.'),
        mcq('q6', 'Um colega diz: "Nossos dados têm muitos erros, mas como temos bilhões de linhas, os erros se compensam e a análise fica certa". Qual é a melhor resposta?', 'b', [
          'Está certo: quanto maior o volume, mais os erros desaparecem sozinhos',
          'Erros sistemáticos, duplicados e vieses não se cancelam com volume e podem distorcer a conclusão em escala',
          'Está errado porque dados só podem ser analisados se tiverem menos de mil linhas',
          'Está certo desde que os arquivos estejam em formato JSON e não CSV'
        ], 'Erros aleatórios pequenos até podem se diluir, mas problemas sistemáticos (sensor travado, grupo sub-representado) permanecem ou até se amplificam. O formato do arquivo não resolve isso, e não existe limite máximo de mil linhas.'),
        mcq('q7', 'Um aplicativo recebe poucos kilobytes por evento, mas dezenas de milhares de eventos por segundo e precisa reagir a eles continuamente. Qual combinação descreve melhor o cenário?', 'c', [
          'Valor nulo, porque eventos pequenos não podem ser úteis para nada',
          'Veracidade baixa, pois eventos rápidos costumam ser falsos',
          'Velocidade alta, com volume por evento pequeno',
          'Variedade alta, pois eventos pequenos obrigatoriamente usam formatos diferentes'
        ], 'A taxa de chegada é o que caracteriza a velocidade; o tamanho individual pode ser pequeno. Ser rápido não implica formatos diferentes, falsidade ou ausência de utilidade.'),
        fill('q8', 'Complete com o V que pergunta que decisão o dado ajuda a tomar.', `# Pergunta que une os Vs: que decisao este dado ajuda a tomar?
# Isso mede o ___ do dado.`, ['valor', 'value'], 'Valor é a utilidade do dado para decisões ou produtos; dado sem uso apenas gera custo e risco.')
      ]
    },
    {
      id: 'bdb-03-de-onde-vem-os-dados',
      title: 'De onde vêm os dados',
      goal: 'Conhecer as principais fontes de dados em escala e entender, em visão geral, como coletá-los com consciência de privacidade.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'As fontes mais comuns',
            'Dados em escala nascem de poucas famílias de fontes: transações (compras, pagamentos, saldos), logs (registros automáticos de eventos de sistemas), sensores e IoT (aparelhos que medem o mundo), redes sociais e conteúdo gerado por usuários, aplicativos (cliques, telas visitadas) e dados abertos (publicados por governos e instituições para uso público). Cada fonte tem um perfil: formato, velocidade e cuidados diferentes. Vamos ver cada uma com um exemplo.'
          ),
          sl(
            'Transações e logs',
            'TRANSAÇÕES são registros de operações de negócio: uma compra, uma transferência, um cadastro. Costumam ser organizadas em tabelas, com campos bem definidos (valor, data, cliente). LOGS são registros que sistemas escrevem sozinhos a cada coisa que acontece: uma requisição recebida, um erro, um login. Cada linha tem tipicamente horário, tipo de evento e detalhes. Logs são a fonte mais abundante e crescem sem parar. Cuidado: um log mal pensado pode gravar dados pessoais sem necessidade (senhas, e-mails, documentos), o que cria risco de vazamento. O exemplo abaixo é fictício e usa um IP reservado para documentação.',
            `2026-05-10T14:03:21Z INFO  pedido_criado pedido=1001 sessao=s-7f3a ip=192.0.2.10
2026-05-10T14:03:22Z WARN  pagamento_lento pedido=1001 duracao_ms=4200
2026-05-10T14:03:25Z ERROR pagamento_recusado pedido=1001 motivo=saldo`
          ),
          sl(
            'Sensores, IoT e aplicativos',
            'IoT (internet das coisas) é o conjunto de aparelhos conectados que enviam medições: termômetros de estufa, medidores de energia, rastreadores de veículos. Costumam mandar leituras pequenas, muitas vezes por segundo, o que significa alta velocidade. Aplicativos geram eventos de uso: abriu a tela, clicou no botão, fechou. Esses dados mostram comportamento, e por isso, quando ligados a uma pessoa identificável (conta, aparelho, localização), viram dados pessoais e pedem cuidado redobrado.'
          ),
          sl(
            'Redes sociais e dados abertos',
            'Redes sociais produzem textos, imagens e vídeos escritos por pessoas, e interações (curtidas, compartilhamentos): dados variados e, em geral, não estruturados. Coletar esses dados exige respeitar os termos da plataforma e a lei, porque muitos são dados pessoais mesmo estando públicos. DADOS ABERTOS são conjuntos publicados com a intenção de reuso (orçamentos, estatísticas, mapas). São ótimos para estudar, mas confira a licença de uso, a data de atualização e se há algum dado pessoal escondido. Neste curso você NÃO baixa datasets: todos os dados dos exemplos são fictícios, gerados no código.'
          ),
          sl(
            'Coleta consciente (visão geral)',
            'Antes de coletar, responda: para quê (finalidade)? Quais dados são realmente necessários (minimização)? Com que base legal e aviso à pessoa? Onde e por quanto tempo guardar (retenção)? Quem poderá acessar? A LGPD (Lei 13.709/2018) organiza essas ideias para dados pessoais; aqui só mencionamos o essencial, e a aplicação ao seu caso exige orientação jurídica. Dado pessoal é qualquer informação que identifique uma pessoa ou possa identificá-la, direta ou indiretamente, o que pode incluir e-mail, CPF, endereço IP em certos contextos e identificadores de aparelho.'
          ),
          sl(
            'Boas práticas desde a origem',
            'Proteger é mais fácil NA ENTRADA do que depois. Registre só o necessário (nada de senhas ou documentos completos em logs). Use identificadores opacos (como um código de sessão aleatório) em vez de e-mail quando possível. Transmita por canais criptografados (HTTPS/TLS) e guarde com controle de acesso. Documente a origem de cada conjunto: de onde veio, quando, para quê, sob quais regras. Essa documentação (a "proveniência") evita usar um dado fora do propósito para o qual foi coletado.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um sistema escreve automaticamente uma linha de texto com horário e tipo do evento a cada requisição recebida ou erro ocorrido. Que fonte de dados é essa?', 'd', [
          'Dado aberto publicado por um órgão público para uso da sociedade',
          'Conteúdo gerado por usuários em uma rede social',
          'Medição de um sensor de IoT instalado em um equipamento físico',
          'Log de sistema'
        ], 'Registros automáticos de eventos com horário e detalhes são logs. Dados abertos são publicados para reuso, redes sociais vêm de pessoas e sensores medem grandezas físicas.'),
        mcq('q2', 'Um medidor de energia envia uma pequena leitura a cada segundo, durante meses, para milhares de casas. Qual característica da fonte é mais marcante?', 'a', [
          'Alta velocidade de chegada, com leituras individuais pequenas',
          'Formato de vídeo, o que exige armazenamento especial para cada casa',
          'Dados que só existem se uma pessoa os digitar manualmente toda semana',
          'Ausência de risco de privacidade, por serem apenas números sem relação com pessoas'
        ], 'Sensores enviam leituras frequentes e pequenas. Ainda assim, leituras ligadas a uma casa podem revelar hábitos e merecem cuidado; não são vídeo nem digitadas por pessoas.'),
        mcq('q3', 'Uma equipe quer usar um conjunto de dados abertos de um órgão público. Qual cuidado faz sentido antes de usá-lo?', 'c', [
          'Esperar cinco anos para que o conjunto seja considerado confiável',
          'Apagar todas as colunas numéricas, pois números abertos costumam ser inválidos',
          'Conferir a licença de uso, a atualização e se ele não contém dados pessoais',
          'Cuidado algum é necessário, pois o que é publicado como aberto pode ser reutilizado sem restrição de licença ou de finalidade'
        ], 'Dados abertos têm licença e podem estar desatualizados ou conter dados pessoais indevidamente. Aberto não significa livre de regras, e não há razão para apagar números ou aguardar anos.'),
        fill('q4', 'Complete com o nome do registro automático de eventos que sistemas escrevem sozinhos.', `# Cada linha tem horario, tipo do evento e detalhes.
# Esse tipo de arquivo e chamado de ___ do sistema.`, ['log', 'logs'], 'Log é o registro automático de eventos do sistema; é a fonte de dados mais abundante e exige cuidado para não gravar dados pessoais desnecessários.'),
        mcq('q5', 'Ao projetar o log de um site de compras, qual escolha é a mais adequada do ponto de vista de segurança e privacidade?', 'd', [
          'Registrar o corpo inteiro de cada requisição, inclusive dados de cartão, por precaução',
          'Registrar o CPF completo do cliente em cada linha para identificar rápido quem comprou',
          'Registrar sempre a senha digitada para facilitar a investigação de erros de login',
          'Registrar o número do pedido e um código opaco de sessão, sem senha nem e-mail'
        ], 'Identificadores opacos permitem investigar problemas sem expor dados pessoais. Senha, documento completo e dados de cartão em logs ampliam muito o risco de vazamento e contrariam a minimização.'),
        mcq('q6', 'Uma empresa coleta o endereço IP e o modelo do aparelho dos usuários de um app para "análises futuras". Qual pergunta da coleta consciente ainda não foi respondida?', 'a', [
          'Para qual finalidade específica esses dados são necessários e por quanto tempo serão mantidos',
          'Qual a cor predominante da tela inicial do aplicativo e dos botões principais',
          'Qual o nome comercial do fabricante do servidor que hospeda o aplicativo',
          'Quantas linhas de código o aplicativo possui no total, somando os módulos de interface e os de servidor'
        ], 'A coleta consciente exige finalidade e retenção definidas. Cor da tela, tamanho do código e marca do servidor não ajudam a justificar nem a limitar a coleta.'),
        mcq('q7', 'Por que um identificador de aparelho ou conta, mesmo sem o nome da pessoa, pode ser tratado como dado pessoal?', 'a', [
          'Porque, ligado a outras informações, pode permitir identificar a pessoa direta ou indiretamente',
          'Porque identificadores são criptografados e a criptografia torna o dado pessoal',
          'Porque só a empresa fabricante do aparelho pode usá-lo, e isso o torna pessoal',
          'Porque um número armazenado numa tabela de cadastro passa a ser, por definição, um dado pessoal protegido por lei'
        ], 'O critério é a possibilidade de identificar alguém, mesmo indiretamente, ao combinar informações. Não é qualquer número que é pessoal, e criptografia ou fabricante não definem isso.'),
        fill('q8', 'Complete com o nome do cuidado de registrar só o que for necessário.', `# Antes de coletar: quais dados sao realmente necessarios?
# Isso e o principio da ___ de dados.`, ['minimização', 'minimizacao'], 'Minimização é coletar apenas o necessário à finalidade; reduz custo de armazenamento e o dano de um eventual incidente.')
      ]
    },
    {
      id: 'bdb-04-dado-informacao-e-ciclo-de-vida',
      title: 'Dado, informação e ciclo de vida',
      goal: 'Diferenciar dado, informação e conhecimento e percorrer as etapas do ciclo de vida dos dados, com os cuidados de cada uma.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Dado, informação e conhecimento',
            'DADO é o registro bruto, sem contexto: o número 120,00. INFORMAÇÃO é o dado com contexto e significado: "o pedido 1001 foi de R$ 120,00". CONHECIMENTO vem de interpretar muitas informações e entender padrões: "clientes de SP fazem pedidos maiores no fim do mês". Cada degrau agrega valor. O trabalho com dados em escala é, em grande parte, subir essa escada: transformar registros brutos em informação confiável e, depois, em decisões. Erro comum: tratar qualquer tabela cheia de números como "informação", sem saber o que significam.'
          ),
          sl(
            'O ciclo de vida dos dados',
            'Todo dado passa por etapas, do nascimento ao fim. Um modelo simples tem seis: (1) coleta, onde o dado é capturado; (2) armazenamento, onde fica guardado; (3) processamento, onde é limpo e transformado; (4) análise, onde se extraem respostas; (5) compartilhamento, quando é entregue a outras pessoas ou sistemas; (6) descarte, quando é apagado ou arquivado de forma definitiva. Pensar em ciclo evita o erro de olhar só o meio (análise) e esquecer o começo e o fim.',
            `1. coleta
2. armazenamento
3. processamento
4. analise
5. compartilhamento
6. descarte`
          ),
          sl(
            'Coleta e armazenamento',
            'Na COLETA, o cuidado é qualidade e minimização: validar o que entra e coletar só o necessário. No ARMAZENAMENTO, os cuidados são durabilidade (não perder), organização (achar depois), controle de acesso (só quem precisa), criptografia em repouso (o dado guardado fica ilegível sem a chave) e backup. Criptografia em repouso protege se alguém copiar os discos; criptografia em trânsito (TLS) protege o dado enquanto viaja pela rede. São proteções diferentes e ambas importam.'
          ),
          sl(
            'Processamento e análise',
            'No PROCESSAMENTO, os dados são limpos (remover duplicados, tratar vazios), padronizados (mesmo formato de data) e combinados. É a etapa que costuma consumir mais tempo de um projeto. Na ANÁLISE, aplicam-se consultas, estatísticas ou modelos para responder perguntas. Cuidado de privacidade: sempre que possível, trabalhar com dados pseudonimizados (identificadores trocados por códigos) ou agregados (totais por grupo), em vez de dados nominais, e registrar quem acessou o quê para auditoria.'
          ),
          sl(
            'Compartilhamento e descarte',
            'No COMPARTILHAMENTO, o dado sai do seu domínio: pergunte quem recebe, para quê, com que proteção e sob qual contrato; prefira entregar agregados ou versões mascaradas. No DESCARTE, o dado é eliminado quando acaba a finalidade ou o prazo de retenção (por quanto tempo se guarda). É a etapa mais esquecida e talvez a mais difícil em ambientes de grandes volumes, com cópias e backups espalhados: se ninguém planeja a eliminação, o dado fica para sempre, acumulando custo e risco.'
          ),
          sl(
            'Pondo em prática',
            'Exemplo com uma loja fictícia: coleta (pedidos do site), armazenamento (banco com acesso restrito e criptografia), processamento (remover pedidos duplicados e padronizar datas), análise (ticket médio por estado), compartilhamento (relatório só com totais, sem nomes) e descarte (apagar dados pessoais de clientes inativos depois do prazo definido). Ao desenhar qualquer sistema de dados, percorra as seis etapas e pergunte em cada uma: o que pode dar errado e quem é responsável?'
          )
        ]
      },
      questions: [
        mcq('q1', 'O número 120,00 aparece sozinho numa tabela, sem coluna nem legenda. Depois alguém explica: "é o valor, em reais, do pedido 1001". Qual é o papel dessa explicação?', 'c', [
          'Não muda nada, pois dado, informação e conhecimento são sinônimos',
          'Transforma informação em dado bruto ao remover o contexto original do número',
          'Transforma um dado bruto em informação ao acrescentar contexto e significado',
          'Transforma o número em conhecimento, pois uma explicação já revela padrões sobre o negócio'
        ], 'Dado com contexto vira informação. Conhecimento exige interpretar muitas informações e perceber padrões, e os três conceitos não são sinônimos.'),
        mcq('q2', 'Uma analista percebe, olhando meses de vendas por estado, que pedidos maiores acontecem no fim do mês em SP. Que degrau da escada isso representa?', 'd', [
          'Dado, pois é um número sem contexto algum',
          'Coleta, pois o padrão foi criado no momento em que o pedido foi feito',
          'Descarte, pois o padrão indica que os dados já podem ser apagados',
          'Conhecimento, pois é um padrão extraído de muitas informações'
        ], 'Perceber padrões em várias informações é conhecimento. Não é dado bruto, nem descarte, nem coleta.'),
        mcq('q3', 'Em qual etapa do ciclo de vida se limpa, padroniza e combina os dados (por exemplo, remover duplicados e uniformizar datas)?', 'a', [
          'Processamento',
          'Descarte definitivo',
          'Compartilhamento com outras equipes',
          'Coleta na origem'
        ], 'Limpar e transformar é o processamento. Compartilhar entrega a terceiros, descartar elimina e coletar captura o dado na origem.'),
        fill('q4', 'Complete com a última etapa do ciclo de vida, a mais esquecida.', `# coleta, armazenamento, processamento, analise,
# compartilhamento e ___`, ['descarte', 'eliminação', 'eliminacao', 'exclusão', 'exclusao'], 'O descarte (eliminação ou arquivamento definitivo) fecha o ciclo e deve ser planejado desde o início, junto da política de retenção.'),
        mcq('q5', 'Uma empresa guarda dados de clientes inativos há dez anos sem nenhuma finalidade. Que etapa do ciclo foi negligenciada e qual a consequência?', 'a', [
          'O descarte: o dado ficou acumulando custo e risco de vazamento sem utilidade',
          'A análise: se ninguém analisou, o dado nunca corre risco por estar parado',
          'A coleta: o problema é que foram coletados dados de menos para os relatórios',
          'O compartilhamento: o problema é que os dados não foram publicados na internet'
        ], 'Sem política de retenção e descarte, dado inútil permanece e amplia o impacto de um incidente. Dados parados não são automaticamente seguros, e publicar na internet seria pior.'),
        mcq('q6', 'Qual é a diferença entre criptografia em repouso e criptografia em trânsito?', 'd', [
          'As duas são iguais, e basta ativar uma delas para cobrir os cenários de risco de disco e de rede ao mesmo tempo',
          'Repouso protege só o dado já apagado; trânsito protege só o dado em memória',
          'Repouso serve para dados pessoais e trânsito serve para dados que não são pessoais',
          'Repouso protege o dado guardado em disco; trânsito protege o dado enquanto viaja pela rede'
        ], 'São proteções complementares: uma cobre cópias de disco, a outra a comunicação em rede. Nenhuma se restringe ao tipo de dado ou ao dado já apagado.'),
        mcq('q7', 'Um relatório vai ser enviado a um parceiro externo. Qual escolha é a mais prudente na etapa de compartilhamento?', 'b', [
          'Enviar a base completa, com os campos de cadastro, para que o parceiro filtre depois o que precisar usar',
          'Enviar totais agregados por grupo, sem nomes nem documentos, e só o que o parceiro precisa',
          'Publicar o arquivo num endereço aberto, já que o parceiro tem o link',
          'Enviar a base completa, mas em arquivo compactado, o que equivale a anonimizar'
        ], 'Compartilhar o mínimo necessário e de forma agregada reduz exposição. Compactar não anonimiza nem protege, e um link aberto pode ser acessado por qualquer pessoa.'),
        fill('q8', 'Complete com o termo para o prazo de guarda dos dados antes da eliminação.', `# Por quanto tempo guardar cada tipo de dado?
# Isso define a politica de ___ dos dados.`, ['retenção', 'retencao'], 'A política de retenção define por quanto tempo cada tipo de dado é mantido; vencido o prazo e a finalidade, o dado deve ser descartado.')
      ]
    },
    {
      id: 'bdb-05-dados-estruturados-e-nao-estruturados',
      title: 'Dados estruturados e não estruturados',
      goal: 'Classificar dados em estruturados, semiestruturados e não estruturados e entender o que muda no tratamento de cada tipo.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é estrutura (esquema)',
            'Dizemos que um dado tem ESTRUTURA quando segue um modelo combinado de antemão: quais campos existem, de que tipo é cada um (número, texto, data) e em que ordem aparecem. Essa descrição do modelo se chama ESQUEMA. Uma analogia: um formulário em papel com campos "nome", "idade" e "cidade" tem esquema; uma carta escrita à mão não tem. Quanto mais estrutura, mais fácil consultar, somar e filtrar; quanto menos, mais difícil, mas há mais liberdade de expressão.'
          ),
          sl(
            'Dados estruturados',
            'Dados ESTRUTURADOS cabem em tabelas: cada linha é um registro e cada coluna é um campo com tipo definido. Exemplos: a tabela de pedidos de um banco relacional, um CSV com colunas fixas, uma planilha organizada. Vantagens: consultas simples (SQL), validação automática (idade tem que ser número), análise direta. Limite: mudar o esquema (acrescentar uma coluna) exige planejamento, e o formato não comporta bem conteúdo livre como textos longos ou imagens.',
            `id,cliente_id,valor,data
1001,7,120.00,2026-05-10
1002,9,45.50,2026-05-10`
          ),
          sl(
            'Dados semiestruturados',
            'Dados SEMIESTRUTURADOS têm alguma organização, mas sem um esquema rígido igual para todos os registros. O exemplo clássico é o JSON: cada registro é um conjunto de pares nome-valor, e um registro pode ter campos que outro não tem, ou listas dentro de campos. Também são semiestruturados o XML, os logs com campos "chave=valor" e o e-mail (que tem campos como remetente e assunto, mais um corpo de texto livre). Vantagem: flexibilidade para dados que variam. Custo: quem lê precisa tratar campos ausentes e variações.',
            `{"id": 1, "nome": "caneta", "cores": ["azul", "preta"]}
{"id": 2, "nome": "caderno", "paginas": 96}`
          ),
          sl(
            'Dados não estruturados',
            'Dados NÃO ESTRUTURADOS não têm modelo de campos: textos livres (mensagens, documentos, PDFs), imagens, áudio e vídeo. Eles carregam informação, mas o computador não "enxerga" campos neles sem um passo extra de interpretação (por exemplo, transcrever um áudio, extrair texto de um PDF ou reconhecer o conteúdo de uma foto). Em muitas organizações, a maior parte dos dados é não estruturada, e é justamente a mais difícil de analisar e de proteger: um PDF pode esconder CPFs e endereços que nenhuma coluna avisa que existem.'
          ),
          sl(
            'Resumo e comparação',
            'Pense num espectro: estruturado (tabela com colunas fixas) -> semiestruturado (JSON, XML, logs com chave=valor, e-mail) -> não estruturado (texto livre, imagem, áudio, vídeo). Uma mesma situação costuma ter os três: o cadastro do cliente (estruturado), o histórico de eventos do app em JSON (semiestruturado) e as mensagens e fotos enviadas ao suporte (não estruturado). Erro comum: achar que "não estruturado" significa "sem informação". Significa apenas que a informação não vem organizada em campos prontos.',
            `Tipo              Exemplo                         Esquema
estruturado       tabela de pedidos, CSV regular  fixo
semiestruturado   JSON, XML, log chave=valor      flexivel
nao estruturado   PDF, foto, audio, texto livre   inexistente`
          ),
          sl(
            'Impacto no armazenamento e na segurança',
            'O tipo de dado influencia onde e como guardar: estruturados vão bem em bancos relacionais; semiestruturados, em bancos de documentos ou em arquivos JSON; não estruturados, em armazenamento de objetos (sistemas que guardam arquivos inteiros com metadados, estilo S3), tema de lições futuras. Na segurança, o não estruturado exige atenção extra: como não há colunas, não dá para mascarar "a coluna CPF"; é preciso procurar dados pessoais dentro do conteúdo. Conhecer o tipo ajuda a escolher a ferramenta e a política de proteção corretas.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma tabela de pedidos tem colunas fixas (id, cliente_id, valor, data), todas com tipo definido, e todas as linhas seguem o mesmo modelo. Como esses dados são classificados?', 'b', [
          'Semiestruturados, pois uma tabela pode receber campos extras em linhas isoladas',
          'Estruturados, pois seguem um esquema fixo de colunas e tipos',
          'Não classificáveis, pois só imagens e vídeos têm uma categoria',
          'Não estruturados, pois tabelas não têm organização interna reconhecível por programas'
        ], 'Colunas e tipos fixos iguais para todas as linhas caracterizam dado estruturado. Semiestruturado teria variação entre registros e não estruturado não teria campos.'),
        mcq('q2', 'Dois registros JSON têm o campo "nome", mas só o segundo tem o campo "paginas", e o primeiro tem uma lista "cores". Isso ilustra qual característica?', 'c', [
          'Dados não estruturados: JSON armazena texto corrido, sem campos reconhecíveis',
          'Erro de formato: um JSON válido exige os mesmos campos em registros diferentes',
          'Dados semiestruturados: há organização, mas cada registro pode ter campos diferentes',
          'Dados estruturados: o esquema rígido obriga os registros a terem os mesmos campos'
        ], 'JSON permite flexibilidade de campos entre registros, típica do semiestruturado. Não é erro, e não é texto corrido sem campos.'),
        mcq('q3', 'Qual destes conjuntos é tipicamente não estruturado?', 'b', [
          'Uma tabela de um banco relacional com chaves definidas',
          'Fotos e gravações de áudio enviadas por clientes ao suporte',
          'Um CSV com colunas id, estado e valor',
          'Um arquivo de log com pares chave=valor em todas as linhas'
        ], 'Imagem e áudio não têm campos prontos para consulta. CSV regular e tabela são estruturados; log com chave=valor é semiestruturado.'),
        fill('q4', 'Complete com o nome da descrição do modelo de um dado: campos, tipos e ordem.', `# O ___ descreve quais campos existem e de que tipo cada um e.`, ['esquema', 'schema'], 'O esquema descreve campos e tipos; dados estruturados o têm fixo, semiestruturados o têm flexível e não estruturados não o possuem.'),
        mcq('q5', 'Um e-mail tem campos como remetente, destinatário e assunto, mais um corpo de texto livre. Como classificá-lo?', 'b', [
          'Não estruturado, pois o assunto e o remetente não podem ser lidos por programas',
          'Semiestruturado, pois mistura campos reconhecíveis com conteúdo livre',
          'Fora das classes, pois e-mail é uma comunicação e não é considerado dado',
          'Estruturado, pois cada e-mail é uma linha de uma tabela com colunas fixas'
        ], 'Cabeçalhos dão alguma estrutura e o corpo é livre, o que define o semiestruturado. Programas leem o cabeçalho com facilidade, e e-mail é dado como qualquer outro.'),
        mcq('q6', 'Uma empresa mascara a coluna "cpf" de todas as tabelas e considera os dados protegidos. Por que isso pode ser insuficiente?', 'd', [
          'Porque dados não estruturados costumam ser anônimos e não oferecem risco de identificar pessoas',
          'Porque o mascaramento de colunas só funciona para dados numéricos e CPF é texto',
          'Porque tabelas não aceitam controle de acesso por papéis, e o mascaramento de colunas só funciona em arquivos de imagem, áudio ou vídeo',
          'Porque PDFs e textos livres podem conter CPFs fora de qualquer coluna, e esses dados não estruturados também precisam ser tratados'
        ], 'Dados pessoais também aparecem em conteúdos sem esquema, onde não há coluna para mascarar; é preciso localizá-los. As outras alternativas afirmam coisas falsas sobre mascaramento, controle de acesso e anonimato.'),
        mcq('q7', 'Uma pessoa afirma que dados não estruturados "não têm informação". Qual é a melhor correção?', 'a', [
          'Têm informação, mas ela não vem organizada em campos prontos e exige interpretação para ser analisada',
          'Estão certos: sem colunas não há informação possível de extrair',
          'Têm informação se forem convertidos para o formato XML antes de salvos',
          'Têm informação enquanto estiverem compactados em arquivos zip, pois a compactação organiza os dados em campos internos'
        ], 'Um texto ou uma foto trazem muita informação; o que falta é estrutura pronta para consulta. Compactar ou salvar em XML não é pré-condição para haver informação.'),
        fill('q8', 'Complete com a classe a que pertencem JSON, XML e logs com chave=valor.', `# JSON, XML e logs com chave=valor sao dados ___
# (tem alguma organizacao, mas sem esquema rigido).`, ['semiestruturados', 'semiestruturado', 'semi-estruturados', 'semi-estruturado'], 'JSON, XML e logs chave=valor são semiestruturados: têm campos reconhecíveis, mas os registros podem variar entre si.')
      ]
    },
    {
      id: 'bdb-45-texto-imagem-audio-e-video',
      title: 'Texto, imagem, áudio e vídeo',
      goal: 'Entender como computadores guardam texto, imagem, áudio e vídeo, por que esses dados são grandes, o papel dos metadados e como extrair informação deles.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Tudo vira bytes',
            'Na lição 5 você viu que dados NÃO ESTRUTURADOS não têm tabela com colunas definidas: texto livre, imagens, áudio e vídeo. Para o computador, porém, tudo é guardado como BYTES (números de 0 a 255). O que muda é a REGRA de interpretação: o mesmo conjunto de bytes pode ser lido como texto, como imagem ou como som, dependendo da codificação (formato) combinada entre quem grava e quem lê. Por isso a extensão e os metadados do arquivo importam, e por isso um arquivo não estruturado só gera valor depois que alguém extrai dele informação estruturada: palavras contadas, objetos reconhecidos, tempo de fala, e assim por diante.'
          ),
          sl(
            'Texto: caracteres, bytes e UTF-8',
            'Um CARACTERE é uma letra, dígito ou símbolo; um BYTE é a unidade de armazenamento. A tabela que associa caracteres a números chama-se codificação, e a mais usada hoje é a UTF-8: caracteres simples do alfabeto inglês ocupam 1 byte, letras acentuadas costumam ocupar 2, e símbolos como o euro, 3 (ou mais, para outros símbolos). Logo, número de caracteres e número de bytes podem ser diferentes. Erro comum: ler um arquivo com a codificação errada, o que produz "mojibake", textos como "OlÃ¡" no lugar de "Olá". Regra: descubra e declare a codificação ao ler e escrever arquivos (em Python, encoding="utf-8"). O código executado mostra os bytes de um texto curto:',
            `texto = "Olá, dados! €"
b = texto.encode("utf-8")
print("caracteres:", len(texto))
print("bytes em UTF-8:", len(b))
print(list(b))
for ch in ("a", "á", "€"):
    print(repr(ch), "->", len(ch.encode("utf-8")), "byte(s)")
print(b.decode("utf-8"))
print(texto[:3].encode("utf-8").decode("latin-1"))   # decodificar com a codificacao errada

# Saída real (executado nesta máquina; o terminal precisa suportar UTF-8):
# caracteres: 13
# bytes em UTF-8: 16
# [79, 108, 195, 161, 44, 32, 100, 97, 100, 111, 115, 33, 32, 226, 130, 172]
# 'a' -> 1 byte(s)
# 'á' -> 2 byte(s)
# '€' -> 3 byte(s)
# Olá, dados! €
# OlÃ¡`
          ),
          sl(
            'Imagem, áudio e vídeo: contas',
            'IMAGEM: uma grade de PIXELS (pontos). Em tons de cinza, cada pixel é um número de 0 (preto) a 255 (branco), 1 byte. Em cor, cada pixel tem 3 CANAIS (vermelho, verde, azul), 1 byte cada. Tamanho bruto = largura x altura x canais. ÁUDIO: o som é medido (amostrado) muitas vezes por segundo; cada medida é uma AMOSTRA. Tamanho bruto = amostras por segundo x bytes por amostra x canais x segundos. VÍDEO: muitas imagens por segundo (quadros, ou frames) mais o áudio. Por isso esses dados são GRANDES: um vídeo bruto de 10 segundos passa de 1 GB. Na prática usa-se COMPRESSÃO (por exemplo JPEG para imagens, MP3 para áudio), que reduz muito o tamanho, às vezes descartando detalhes que quase não se percebem (compressão com perdas). O código faz as contas com valores típicos de exemplo:',
            `# imagem minuscula 3x2 em tons de cinza: cada pixel e um numero de 0 (preto) a 255 (branco)
imagem = [
    [0, 128, 255],
    [255, 128, 0],
]
print("pixels:", sum(len(l) for l in imagem), "bytes:", sum(len(l) for l in imagem))

# tamanho BRUTO (sem compressao) de uma foto colorida: 3 canais (R,G,B), 1 byte cada
larg, alt = 1920, 1080
print("imagem 1920x1080 colorida:", larg * alt * 3, "bytes =", round(larg * alt * 3 / 1e6, 2), "MB")

# audio: amostras por segundo x bytes por amostra x canais x segundos
taxa, bytes_amostra, canais, segundos = 44100, 2, 2, 60
print("1 min de audio estereo bruto:", taxa * bytes_amostra * canais * segundos, "bytes =",
      round(taxa * bytes_amostra * canais * segundos / 1e6, 2), "MB")

# video = muitas imagens por segundo (+ audio)
fps, seg = 30, 10
print("10 s de video 1920x1080 bruto:", round(larg * alt * 3 * fps * seg / 1e9, 2), "GB (sem compressao)")

# Saída real (executado nesta máquina):
# pixels: 6 bytes: 6
# imagem 1920x1080 colorida: 6220800 bytes = 6.22 MB
# 1 min de audio estereo bruto: 10584000 bytes = 10.58 MB
# 10 s de video 1920x1080 bruto: 1.87 GB (sem compressao)`
          ),
          sl(
            'Metadados e cuidados',
            'METADADOS são "dados sobre o dado" (lição 30). Em uma foto: data, modelo da câmera, resolução e, às vezes, a LOCALIZAÇÃO (GPS). Em áudio: duração e taxa de amostragem. Em vídeo: duração, quadros por segundo. Metadados são estruturados, então são a forma mais barata de organizar e buscar um acervo não estruturado: o arquivo grande fica em armazenamento de objetos (lição 38) e o catálogo guarda os metadados e o caminho. Atenção à PRIVACIDADE: foto de rosto, voz e a localização embutida na foto são dados pessoais, e dados biométricos (que identificam uma pessoa pelo corpo ou pela voz) são tratados como dados sensíveis pela LGPD (visão geral, não substitui orientação jurídica). Colete só o necessário, remova os metadados que não precisa guardar, restrinja o acesso e defina o prazo de retenção, pois arquivos grandes também custam armazenamento.'
          ),
          sl(
            'Extraindo informação de texto',
            'O passo básico para analisar texto é a TOKENIZAÇÃO: quebrar o texto em unidades (tokens), em geral palavras. Depois padroniza-se (minúsculas) e conta-se. No código, re.findall(r"\\w+", t.lower()) devolve as sequências de letras e dígitos do texto, sem pontuação; Counter conta quantas vezes cada palavra aparece; e uma lista de palavras muito comuns e pouco informativas (as chamadas stop words, aqui só uma lista didática) é descartada. As avaliações são fictícias. O resultado mostra os termos mais frequentes, o início de uma análise de sentimentos ou de busca (veja o curso intermediário, na lição sobre busca e índice invertido). Para imagens e áudio, a extração exige modelos de aprendizado de máquina (lição 36), que transformam pixels ou amostras em números que descrevem o conteúdo (por exemplo, "contém um rosto" ou "texto falado"); isso é conceito aqui, sem bibliotecas.',
            `import re
from collections import Counter

avaliacoes = [
    "Entrega rápida, produto ótimo!",
    "Produto veio quebrado. Entrega demorou.",
    "Ótimo atendimento, entrega rápida e produto bom.",
]
vazias = {"e", "o", "a", "de", "veio"}   # palavras muito comuns, pouco informativas (lista didatica)

def tokenizar(t):
    return re.findall(r"\\w+", t.lower())

print(tokenizar(avaliacoes[1]))
cont = Counter()
for a in avaliacoes:
    cont.update(p for p in tokenizar(a) if p not in vazias)
print(cont.most_common(4))

# Saída real (executado nesta máquina):
# ['produto', 'veio', 'quebrado', 'entrega', 'demorou']
# [('entrega', 3), ('produto', 3), ('rápida', 2), ('ótimo', 2)]`
          ),
          sl(
            'Resumo e erros comuns',
            'Resumo: 1) tudo é byte; o formato diz como interpretar. 2) Texto: caracteres x bytes, e é preciso declarar a codificação (UTF-8). 3) Imagem = pixels x canais; áudio = amostras por segundo; vídeo = quadros por segundo. 4) São grandes porque a quantidade de números por imagem ou por segundo é enorme; a compressão reduz. 5) Metadados organizam o acervo e podem conter dados pessoais (GPS, rosto, voz). 6) Extrair informação transforma não estruturado em estruturado. Erros comuns: assumir que um arquivo de texto é UTF-8 sem conferir, guardar imagens sem remover localização desnecessária, comparar tamanhos brutos e comprimidos como se fossem iguais e esquecer a retenção de arquivos pesados.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um sistema lê um arquivo de texto e exibe "OlÃ¡" no lugar de "Olá". Qual é a causa mais provável?', 'b', [
          'O disco está corrompido, e esse defeito transforma letras acentuadas em duas letras',
          'O arquivo foi gravado em UTF-8 e lido com outra codificação',
          'O arquivo tem caracteres demais e o sistema cortou parte dos bytes para caber na tela',
          'A letra á não existe em codificação alguma e foi trocada por dois símbolos aleatórios'
        ], 'Mojibake aparece quando a codificação de leitura difere da de gravação: os dois bytes do á em UTF-8 são lidos como dois caracteres. A letra existe em UTF-8 e o disco não precisa estar com defeito.'),
        mcq('q2', 'O texto "Olá" tem 3 caracteres. Quantos bytes ele ocupa em UTF-8, sabendo que "á" usa 2 bytes e "O" e "l" usam 1 byte cada?', 'd', [
          '3 bytes, pois cada caractere ocupa exatamente 1 byte em qualquer codificação',
          '6 bytes, pois cada caractere ocupa 2 bytes em UTF-8',
          '2 bytes, pois só a letra acentuada ocupa espaço e as demais são omitidas',
          '4 bytes'
        ], 'A soma é 1 + 1 + 2 = 4 bytes. Em UTF-8 o tamanho varia por caractere, e todos os caracteres são armazenados.'),
        mcq('q3', 'Uma imagem colorida de 100 x 50 pixels, com 3 canais de 1 byte cada, sem compressão, ocupa quantos bytes?', 'a', [
          '15000 bytes (100 x 50 x 3)',
          '5000 bytes, pois a cor não aumenta o tamanho da imagem',
          '45000 bytes, pois cada pixel guarda 9 bytes',
          '150 bytes, pois só a soma 100 + 50 + 0 conta para o tamanho'
        ], 'Tamanho bruto = largura x altura x canais = 100 x 50 x 3 = 15000. Sem os 3 canais seriam 5000 (tons de cinza); as outras contas não correspondem à fórmula.'),
        fill('q4', 'Complete a fórmula do tamanho bruto de uma imagem colorida com o número de canais (vermelho, verde e azul).', `tamanho = largura * altura * ___`, ['3'], 'Uma imagem colorida RGB tem 3 canais por pixel, 1 byte cada, então o tamanho bruto multiplica por 3.'),
        mcq('q5', 'Por que vídeos e áudios costumam ser mais pesados que tabelas de texto geradas no mesmo período?', 'c', [
          'Porque arquivos de vídeo ficam em servidores mais lentos, e a lentidão aumenta o tamanho em bytes',
          'Porque vídeos têm esquema rígido com muitas colunas, que ocupa mais espaço que linhas de texto',
          'Guardam muitos números por segundo (quadros e amostras), e cada quadro é uma imagem inteira',
          'Porque o formato de vídeo exige que o conteúdo seja criptografado duas vezes antes de ser gravado'
        ], 'O tamanho vem da quantidade de números: muitos quadros por segundo, cada um com milhões de pixels. Criptografia não dobra o tamanho, velocidade do servidor não altera o arquivo e vídeo não tem esquema de colunas.'),
        mcq('q6', 'Uma empresa guarda fotos enviadas por usuários em um acervo. Qual medida de privacidade é coerente com a minimização?', 'b', [
          'Converter as fotos para outro formato de imagem, pois isso elimina dados pessoais do conteúdo',
          'Remover metadados desnecessários, como a localização, antes de guardar, e definir prazo de retenção',
          'Guardar as fotos sem controle de acesso, já que imagens não são dados pessoais',
          'Manter os metadados originais completos para uso futuro, mesmo sem finalidade definida, pois espaço é barato'
        ], 'Minimização é coletar e manter o necessário para uma finalidade. Fotos de rosto e GPS podem ser dados pessoais, e trocar o formato não elimina o conteúdo.'),
        mcq('q7', 'Qual é o papel da tokenização na análise de texto?', 'd', [
          'Criptografar o texto para que ninguém consiga lê-lo depois da análise',
          'Converter cada palavra em uma imagem, para análise por pixels',
          'Comprimir o texto para ocupar menos bytes, o que dispensa a leitura posterior',
          'Quebrar o texto em unidades (palavras) para poder padronizar e contar'
        ], 'Tokenizar separa o texto em tokens, base para contagens e buscas. Não criptografa, não é compressão e não gera imagens.'),
        fill('q8', 'Complete com o nome da classe da biblioteca padrão (módulo collections) que conta quantas vezes cada item aparece.', `from collections import Counter
cont = ___()
cont.update(["a", "b", "a"])`, ['Counter'], 'Counter conta ocorrências de itens e oferece most_common para listar os mais frequentes.')
      ]
    },
    {
      id: 'bdb-06-formatos-csv-json-xml',
      title: 'Formatos de arquivo: CSV, JSON e XML',
      goal: 'Ler e gerar CSV e JSON em Python, reconhecer o XML e saber as vantagens, limites e cuidados de cada formato.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que formatos importam',
            'Um FORMATO de arquivo é um acordo sobre como organizar os dados dentro dele, para que programas diferentes consigam gravar e ler. Sem acordo, cada sistema inventaria sua forma e nada se conectaria. Os três formatos de texto mais comuns na troca de dados são CSV, JSON e XML. Como são texto puro, você consegue abrir qualquer um deles num editor simples e ler com os próprios olhos. Esse é o motivo de seu sucesso, e também de seus limites de tamanho e velocidade em escala.'
          ),
          sl(
            'CSV: valores separados por vírgula',
            'CSV (comma-separated values) guarda uma tabela como texto: a primeira linha costuma ser o cabeçalho (nomes das colunas) e cada linha seguinte é um registro, com os campos separados por vírgula. Vantagens: simples, pequeno, aceito por planilhas e bancos. Limites: NÃO guarda tipos (tudo é texto: o número 2.50 chega como a string "2.50", e você precisa converter) e não representa dados aninhados. O módulo csv do Python (biblioteca padrão) lê e escreve. O código abaixo foi executado de verdade: DictReader entrega cada linha como um dicionário usando o cabeçalho como chaves; io.StringIO faz um texto na memória se comportar como arquivo.',
            `import csv, io

texto_csv = "id,produto,preco\\n1,caneta,2.50\\n2,caderno,15.90\\n"
linhas = list(csv.DictReader(io.StringIO(texto_csv)))
print(linhas)
print(type(linhas[0]["preco"]))
total = sum(float(l["preco"]) for l in linhas)
print(round(total, 2))

# Saida real:
# [{'id': '1', 'produto': 'caneta', 'preco': '2.50'}, {'id': '2', 'produto': 'caderno', 'preco': '15.90'}]
# <class 'str'>
# 18.4`
          ),
          sl(
            'Cuidado ao gerar CSV',
            'Se um campo contém vírgula (como "caneta, azul"), o CSV precisa colocá-lo entre aspas, senão a vírgula seria confundida com separador. Nunca monte CSV juntando strings com vírgulas à mão: use csv.writer, que cuida das aspas. Segurança: ao abrir um CSV numa planilha, uma célula que começa com =, +, - ou @ pode ser interpretada como fórmula; se você exporta texto vindo de usuários, trate esses inícios (por exemplo, prefixando um apóstrofo) para evitar que alguém embuta uma fórmula maliciosa. O exemplo mostra o writer e a releitura, executados.',
            `import csv, io

saida = io.StringIO()
escritor = csv.writer(saida)
escritor.writerow(["id", "descricao"])
escritor.writerow([1, "caneta, azul"])
print(saida.getvalue())
print(list(csv.reader(io.StringIO(saida.getvalue()))))

# Saida real:
# id,descricao
# 1,"caneta, azul"
#
# [['id', 'descricao'], ['1', 'caneta, azul']]`
          ),
          sl(
            'JSON: objetos e listas',
            'JSON (JavaScript Object Notation) representa dados com objetos (pares nome-valor entre chaves), listas (entre colchetes) e valores de tipos básicos: texto, número, verdadeiro/falso e nulo. Aceita ANINHAMENTO: um campo pode conter outro objeto ou uma lista. Vantagens: guarda tipos simples, comporta dados aninhados e variáveis, é a língua da maioria das APIs web. Limites: repete o nome dos campos em cada registro (arquivo maior que um CSV equivalente) e não tem tipo para datas (viram texto). No Python, json.dumps transforma um objeto em texto e json.loads faz o caminho inverso. Execução real:',
            `import json

pedido = {"id": 10, "cliente": "usuario@example.com",
          "itens": [{"produto": "caneta", "qtd": 3}, {"produto": "caderno", "qtd": 1}]}
texto = json.dumps(pedido, ensure_ascii=False)
print(texto)
volta = json.loads(texto)
print(volta["itens"][1]["produto"])
print(type(volta["itens"][0]["qtd"]))

# Saida real:
# {"id": 10, "cliente": "usuario@example.com", "itens": [{"produto": "caneta", "qtd": 3}, {"produto": "caderno", "qtd": 1}]}
# caderno
# <class 'int'>`
          ),
          sl(
            'XML e JSON Lines',
            'XML usa etiquetas (tags) aninhadas, como <pedido><item/></pedido>, e atributos dentro das etiquetas. É mais verboso que JSON, mas ainda aparece em integrações antigas, documentos e padrões de setores como o fiscal. A biblioteca padrão tem xml.etree.ElementTree para ler. Segurança: XML vindo de fonte não confiável pode conter construções que consomem memória ou acessam recursos indevidos; a documentação do Python recomenda cuidados e bibliotecas específicas para esse caso. Para dados grandes, uma variação útil é o JSON Lines: um objeto JSON por linha, que permite ler linha a linha sem carregar o arquivo inteiro (próxima lição).',
            `import xml.etree.ElementTree as ET

xml = "<pedido id='10'><item produto='caneta' qtd='3'/><item produto='caderno' qtd='1'/></pedido>"
raiz = ET.fromstring(xml)
print(raiz.attrib["id"])
for item in raiz.findall("item"):
    print(item.attrib["produto"], item.attrib["qtd"])

# Saida real:
# 10
# caneta 3
# caderno 1`
          ),
          sl(
            'Qual formato escolher',
            'Resumo para decisão. CSV: dados tabulares regulares, troca simples, mas sem tipos e sem aninhamento. JSON: dados aninhados ou de forma variável, APIs, mas arquivo mais pesado por repetir nomes de campos. XML: integrações que o exigem, com muita verbosidade. Erro comum de segurança: usar eval para "ler" JSON ou outros dados externos. O eval executa código, então uma entrada maliciosa viraria execução de código; use json.loads, que só interpreta dados. E lembre: esses três são formatos de texto, pensados para humanos e simplicidade; em escala existem formatos binários e colunares, mais compactos e rápidos, que você conhecerá a partir da lição 11.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Ao ler o CSV "id,produto,preco" com csv.DictReader, qual é o tipo do valor da coluna preco no primeiro registro?', 'a', [
          'String (texto), pois o CSV não guarda tipos e é preciso converter com float',
          'Booleano, pois valores diferentes de zero viram verdadeiro ao ler',
          'Inteiro, pois o ponto decimal é descartado na leitura do arquivo',
          'Float, pois o Python reconhece números automaticamente ao ler a coluna'
        ], 'O CSV é texto puro: todos os valores chegam como strings e a conversão é responsabilidade de quem lê. O Python não infere tipos nem descarta o ponto decimal.'),
        mcq('q2', 'Por que se deve usar csv.writer em vez de montar a linha juntando campos com vírgulas manualmente?', 'd', [
          'Porque juntar strings com vírgulas é proibido pela linguagem Python',
          'Porque o writer criptografa o conteúdo, tornando o CSV seguro por padrão',
          'Porque o writer converte o conteúdo para JSON ao gravar, o que torna as aspas desnecessárias e acelera a leitura depois',
          'Porque o writer coloca aspas em campos que contêm vírgula, evitando que sejam confundidos com separadores'
        ], 'Sem aspas, "caneta, azul" viraria dois campos. O writer cuida disso; ele não converte para JSON, não é uma proibição da linguagem e não criptografa nada.'),
        mcq('q3', 'Qual vantagem do JSON em relação ao CSV é a mais relevante para dados como um pedido com uma lista de itens?', 'a', [
          'Suporta aninhamento: um campo pode conter uma lista ou outro objeto',
          'Dispensa programas e bibliotecas para ser lido ou escrito',
          'Ocupa menos espaço que o CSV para os mesmos dados, pois não repete o nome dos campos em cada linha',
          'Impede que o dado contenha informações pessoais por construção'
        ], 'O aninhamento permite representar um pedido com itens num único registro. JSON costuma ser maior que CSV por repetir nomes de campos, precisa de bibliotecas ou código para ser tratado e não filtra dados pessoais.'),
        fill('q4', 'Complete a função do módulo json que transforma texto JSON em objeto Python.', `import json
objeto = json.___('{"a": 1}')
print(objeto["a"])`, ['loads'], 'json.loads (load string) lê texto JSON e devolve o objeto; json.dumps faz o caminho contrário, de objeto para texto.'),
        mcq('q5', 'Um sistema exporta, para planilha, comentários digitados por usuários e um deles começa com o sinal de igual seguido de uma fórmula. Qual risco isso representa e qual defesa faz sentido?', 'd', [
          'Não há risco algum, pois fórmulas só rodam em arquivos binários',
          'O CSV ficará maior; a defesa é comprimir o arquivo com zip antes de enviar',
          'O CSV será convertido em XML; a defesa é trocar o separador por ponto e vírgula',
          'A planilha pode interpretar a célula como fórmula; trate os inícios =, +, - e @ ao exportar'
        ], 'Fórmulas embutidas em texto de usuário podem ser executadas por planilhas ao abrir o arquivo; neutralize esses inícios na exportação. Compactar ou trocar separador não resolve, e arquivo de texto também pode disparar fórmula.'),
        mcq('q6', 'Qual uso de json.loads versus eval está correto ao receber um texto JSON de uma fonte externa?', 'b', [
          'Usar eval depois de converter o texto para maiúsculas',
          'Usar json.loads, que só interpreta dados JSON e não executa código',
          'Usar eval se o texto tiver menos de mil caracteres',
          'Usar eval, pois ele entende JSON e é mais rápido que as outras opções'
        ], 'json.loads só interpreta dados; eval executa código Python arbitrário e abre brecha de segurança com entrada externa. Tamanho ou caixa do texto não tornam o eval seguro.'),
        mcq('q7', 'Uma integração antiga entrega pedidos como etiquetas aninhadas, por exemplo <pedido><item produto="caneta"/></pedido>. Que formato é esse e qual cuidado vale ao receber esse arquivo de uma fonte não confiável?', 'a', [
          'XML; vale usar bibliotecas e configurações próprias para entradas não confiáveis, conforme a documentação',
          'Binário; vale convertê-lo para uma planilha e conferir célula a célula antes de ler o arquivo dentro do programa',
          'JSON; vale checar se os colchetes estão balanceados e só isso',
          'CSV; vale conferir se as vírgulas estão corretas antes de abrir'
        ], 'Etiquetas e atributos caracterizam XML, e XML não confiável pede cuidados específicos (documentação do Python). Não é CSV, JSON nem binário.'),
        fill('q8', 'Complete com o módulo da biblioteca padrão usado para escrever linhas de CSV.', `import csv

escritor = ___.writer(arquivo)`, ['csv'], 'O módulo csv (biblioteca padrão) oferece reader, writer e DictReader/DictWriter, cuidando de aspas e separadores.')
      ]
    },
    {
      id: 'bdb-07-lendo-arquivo-grande-em-streaming',
      title: 'Lendo um arquivo grande em streaming',
      goal: 'Processar um arquivo grande linha a linha, sem carregá-lo inteiro na memória, e calcular totais de forma incremental.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O problema: arquivo maior que a memória',
            'A forma mais comum de ler um arquivo é carregar tudo de uma vez numa lista (list(...), read()). Funciona para arquivos pequenos, mas, se o arquivo é maior que a memória livre (RAM), o programa trava ou é encerrado pelo sistema. A alternativa é o STREAMING (leitura em fluxo): ler um pedaço, usar, descartar, ler o próximo. Como numa fila de caixa: você atende um cliente por vez em vez de colocar a loja inteira dentro do balcão. A memória usada fica pequena e quase constante, não importa o tamanho do arquivo.'
          ),
          sl(
            'Como o Python faz isso',
            'Em Python, um arquivo aberto com open() é ITERÁVEL: um for sobre ele entrega uma linha por vez, e o Python mantém só a linha atual na memória. O csv.DictReader embrulha esse fluxo e entrega cada linha como um dicionário. Enquanto você percorre o arquivo, vai acumulando RESULTADOS PARCIAIS pequenos: um contador, uma soma, um dicionário com um total por categoria. Isso se chama agregação incremental: o estado que você mantém é minúsculo comparado ao arquivo. Funciona para contar, somar, achar máximo e mínimo, e calcular médias (guardando soma e contagem).'
          ),
          sl(
            'O experimento (executado)',
            'O script abaixo gera um CSV FICTÍCIO de 200 mil vendas (categoria e valor aleatórios com seed fixa, sem nenhum dado pessoal) numa pasta temporária, lê em streaming somando por categoria, depois lê tudo de uma vez numa lista e compara o pico de memória medido pelo módulo tracemalloc. No fim apaga o arquivo temporário: descartar dados de teste também faz parte do ciclo de vida.',
            `import csv, os, random, tempfile, tracemalloc

random.seed(42)
categorias = ["livros", "jogos", "casa", "moda"]
caminho = os.path.join(tempfile.gettempdir(), "vendas_ficticias.csv")

with open(caminho, "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(["id", "categoria", "valor"])
    for i in range(1, 200001):
        w.writerow([i, random.choice(categorias), round(random.uniform(5, 500), 2)])
print("tamanho em bytes:", os.path.getsize(caminho))

tracemalloc.start()
linhas = 0
total = 0.0
por_categoria = {}
with open(caminho, newline="", encoding="utf-8") as f:
    for reg in csv.DictReader(f):
        linhas += 1
        v = float(reg["valor"])
        total += v
        por_categoria[reg["categoria"]] = por_categoria.get(reg["categoria"], 0) + v
pico_stream = tracemalloc.get_traced_memory()[1]
tracemalloc.stop()
print("linhas:", linhas)
print("total:", round(total, 2))
for c in sorted(por_categoria):
    print(c, round(por_categoria[c], 2))

tracemalloc.start()
with open(caminho, newline="", encoding="utf-8") as f:
    tudo = list(csv.DictReader(f))
pico_tudo = tracemalloc.get_traced_memory()[1]
tracemalloc.stop()
print("pico streaming (KB):", pico_stream // 1024)
print("pico carregando tudo (KB):", pico_tudo // 1024)
os.remove(caminho)`
          ),
          sl(
            'A saída real',
            'Resultado da execução. Os valores do arquivo dependem da seed e da versão do Python; os números de memória variam por máquina e versão, então compare apenas a ORDEM DE GRANDEZA: o streaming usou algo na casa de dezenas de KB, enquanto carregar tudo passou de dezenas de MB, uma diferença de mais de mil vezes, para um arquivo de apenas uns 4 MB. Com um arquivo de dezenas de GB, a versão que carrega tudo simplesmente não caberia, e a de streaming continuaria usando quase a mesma memória.',
            `tamanho em bytes: 3978291
linhas: 200000
total: 50369493.19
casa 12678671.29
jogos 12475483.57
livros 12625140.8
moda 12590197.53
pico streaming (KB): 56
pico carregando tudo (KB): 69369`
          ),
          sl(
            'Limites do streaming',
            'Nem tudo se resolve em uma passada com pouca memória. Contar e somar por categoria é fácil porque o estado (um valor por categoria) é pequeno. Mas se existirem milhões de categorias distintas (por exemplo, um total por usuário), o dicionário também cresce e pode estourar a memória: o que importa é a CARDINALIDADE (quantidade de valores distintos). Ordenar tudo, achar duplicados globais ou juntar dois arquivos enormes exigem outras técnicas (ordenação externa, partições, bancos de dados), que você verá adiante. Também lembre que streaming lê o arquivo do começo ao fim: voltar atrás ou acessar uma linha qualquer é caro.'
          ),
          sl(
            'Boas práticas ao processar arquivos',
            'Abra com "with" para garantir o fechamento do arquivo; informe encoding="utf-8" para evitar surpresas; trate linhas defeituosas (campo vazio, número inválido) em vez de deixar o programa quebrar no meio de horas de trabalho; registre contadores de linhas lidas e rejeitadas, sem gravar o conteúdo de campos pessoais no log. Se o arquivo tiver dados pessoais, processe em ambiente com acesso controlado, não deixe cópias soltas em pastas temporárias e apague o que for temporário ao final, como o script fez.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um arquivo CSV de 40 GB precisa ser processado numa máquina com 16 GB de RAM. Qual abordagem tem chance de funcionar com o código mais simples?', 'a', [
          'Ler linha a linha (streaming) e acumular só totais pequenos',
          'Renomear o arquivo para .json, que sempre ocupa menos memória ao ser carregado',
          'Carregar tudo numa lista com list(csv.DictReader(f)) e depois somar',
          'Abrir o arquivo duas vezes ao mesmo tempo para dobrar a memória disponível'
        ], 'Streaming mantém só a linha atual e os totais, então o tamanho do arquivo deixa de importar. Carregar tudo estoura a RAM, abrir duas vezes não aumenta memória e renomear a extensão não altera o conteúdo.'),
        mcq('q2', 'No experimento, por que o pico de memória do streaming ficou tão menor que o de carregar tudo?', 'b', [
          'Porque o tracemalloc só mede a memória de programas que usam listas',
          'Porque o streaming guarda só a linha atual e os totais, e a lista guarda todas as linhas ao mesmo tempo',
          'Porque o arquivo era diferente nas duas leituras, com menos linhas na primeira',
          'Porque o streaming comprime o arquivo na memória antes de lê-lo'
        ], 'A diferença vem de guardar tudo versus só o necessário. Não há compressão, o tracemalloc mede qualquer alocação do Python e o arquivo era o mesmo nas duas leituras.'),
        mcq('q3', 'O que é agregação incremental?', 'a', [
          'Atualizar contadores e somas a cada linha lida, mantendo só um estado pequeno em memória',
          'Ordenar todas as linhas do arquivo antes de começar a somar',
          'Juntar vários arquivos em um único arquivo gigante antes de ler',
          'Copiar o arquivo para vários discos para somar em paralelo'
        ], 'Agregar incrementalmente é atualizar resultados parciais a cada registro, sem guardar os registros. As outras opções descrevem juntar, ordenar ou copiar, que não reduzem a memória.'),
        fill('q4', 'Complete o laço que lê o arquivo em streaming, uma linha por vez.', `import csv

with open("vendas.csv", newline="", encoding="utf-8") as f:
    for linha in csv.___(f):
        total += float(linha["valor"])`, ['DictReader', 'dictreader'], 'csv.DictReader percorre o arquivo em fluxo e entrega cada linha como um dicionário com os nomes do cabeçalho, sem carregar o arquivo inteiro.'),
        mcq('q5', 'Você quer o total gasto por usuário num arquivo com 500 milhões de usuários distintos, usando um dicionário em streaming. Qual é o risco?', 'c', [
          'O streaming consegue contar linhas, mas a leitura em fluxo não permite somar valores de uma coluna sem guardar o arquivo',
          'O arquivo será apagado automaticamente ao fim da primeira leitura',
          'O dicionário terá um item por usuário e pode estourar a memória, pois a cardinalidade é enorme',
          'O Python recusa abrir arquivos com mais de um milhão de linhas'
        ], 'O estado cresce com a quantidade de chaves distintas; com cardinalidade alta, o dicionário em memória deixa de ser pequeno. Streaming soma normalmente, não apaga arquivos e não limita linhas.'),
        mcq('q6', 'Qual prática é a mais adequada ao tratar linhas defeituosas (por exemplo, um valor vazio) num processamento longo?', 'b', [
          'Deixar o programa quebrar para que o erro apareça e o processamento recomece do zero',
          'Contar e registrar quantas linhas foram rejeitadas, sem gravar dados pessoais no log, e seguir adiante',
          'Gravar no log o conteúdo completo de cada linha defeituosa, inclusive e-mails e documentos',
          'Apagar o arquivo de origem para que não existam mais linhas defeituosas'
        ], 'Tratar o erro e contar rejeições mantém o trabalho de horas e dá visibilidade, e logs não devem expor dados pessoais. Quebrar desperdiça trabalho, apagar a origem destrói dados e logar a linha inteira vaza informação.'),
        mcq('q7', 'Ao final do experimento, o script chama os.remove(caminho). Qual conceito do curso isso ilustra?', 'd', [
          'Variedade: converter o arquivo para um formato novo',
          'Replicação: criar cópias do arquivo em outros locais',
          'Compressão: reduzir o tamanho do arquivo para economizar disco',
          'Descarte: dados temporários, mesmo fictícios, devem ser apagados quando acabar a finalidade'
        ], 'Remover o arquivo temporário é descarte ao fim da finalidade, hábito importante com dados reais. Remover não replica, não comprime e não muda formato.'),
        fill('q8', 'Complete com o nome do modo de leitura em que só uma parte pequena dos dados fica na memória por vez.', `# Em vez de carregar tudo, use leitura em ___ (em fluxo):
# ler um pedaco, usar, descartar, ler o proximo.`, ['streaming', 'fluxo'], 'Streaming é a leitura em fluxo: pedaço a pedaço, mantendo a memória baixa e quase constante.')
      ]
    },
    {
      id: 'bdb-08-unidades-e-ordens-de-grandeza',
      title: 'Unidades e ordens de grandeza',
      goal: 'Converter entre unidades de armazenamento (KB a PB), distinguir base 10 de base 2 e estimar quanto espaço e tempo um volume de dados exige.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Bit e byte',
            'O BIT é a menor unidade de informação: um valor 0 ou 1. O BYTE agrupa 8 bits e é a unidade em que medimos tamanho de arquivos e memória. Um caractere simples de texto em ASCII ocupa 1 byte; em UTF-8, letras acentuadas costumam ocupar 2 bytes. Atenção a um erro frequente: B maiúsculo é byte (MB, GB), b minúsculo é bit (Mb, Gb). Velocidades de rede costumam vir em bits por segundo (Mbps); tamanhos de arquivo, em bytes. Como um byte tem 8 bits, um link de 100 Mbit/s transfere no máximo 12,5 MB/s.'
          ),
          sl(
            'Os prefixos: KB, MB, GB, TB, PB',
            'Para falar de volumes grandes usamos prefixos que sobem de mil em mil (base 10): quilobyte KB = 1.000 bytes, megabyte MB = 1.000.000, gigabyte GB = 10^9, terabyte TB = 10^12, petabyte PB = 10^15. Para ter noção de ordem de grandeza: um e-mail curto, algo como KB; uma foto, alguns MB; um filme, GB; o conjunto de logs de uma plataforma grande por mês, TB; o acervo de uma grande empresa de dados, PB. Cada degrau é mil vezes o anterior, então subir três degraus é multiplicar por um bilhão.'
          ),
          sl(
            'Base 10 x base 2',
            'Computadores trabalham em potências de 2, e por isso existe uma segunda família de unidades, de 1.024 em 1.024 (2^10): kibibyte KiB = 1.024 bytes, mebibyte MiB = 2^20, gibibyte GiB = 2^30, tebibyte TiB = 2^40. Parecem iguais, mas diferem: 1 TiB tem cerca de 10% mais bytes que 1 TB. É por isso que um disco vendido como "1 TB" aparece com menos de 1 TB em alguns sistemas que usam base 2. Regra prática: GB/TB (base 10) aparecem em especificações de disco; GiB/TiB (base 2) são usadas por sistemas que contam em potências de 2. Ao fazer contas, diga qual está usando.'
          ),
          sl(
            'A conta: registros x tamanho do registro',
            'Estimar o espaço é multiplicar: número de registros x bytes por registro. Exemplo: 1 bilhão de registros de 200 bytes cada. Depois some os multiplicadores reais: índices e metadados ocupam espaço extra; sistemas distribuídos guardam REPLICAÇÃO (cópias do mesmo dado em máquinas diferentes, por segurança), por exemplo 3 cópias, o que triplica o espaço; a compressão pode reduzir bastante o total. O código abaixo faz as contas e foi executado de verdade.',
            `registros = 1_000_000_000
bytes_por_registro = 200
total = registros * bytes_por_registro
print("bytes:", total)
print("GB (base 10):", total / 10**9)
print("GiB (base 2):", round(total / 2**30, 2))
print("1 TB em bytes:", 10**12, "| 1 TiB em bytes:", 2**40)
print("TiB e maior que TB em (%):", round((2**40 / 10**12 - 1) * 100, 2))
print("com replicacao 3x (TB):", total * 3 / 10**12)
print("link de 100 Mbit/s equivale a (MB/s):", 100 / 8)

# Saida real:
# bytes: 200000000000
# GB (base 10): 200.0
# GiB (base 2): 186.26
# 1 TB em bytes: 1000000000000 | 1 TiB em bytes: 1099511627776
# TiB e maior que TB em (%): 9.95
# com replicacao 3x (TB): 0.6
# link de 100 Mbit/s equivale a (MB/s): 12.5`
          ),
          sl(
            'Lendo o resultado',
            'Os mesmos 200 bilhões de bytes são 200 GB em base 10 e cerca de 186 GiB em base 2: o dado não encolheu, só mudou a régua. Com replicação 3x passa a 0,6 TB (600 GB). Note que a conta é uma ESTIMATIVA: o tamanho real do registro varia (textos de tamanhos diferentes), há overhead de formato e compressão. Mesmo assim, saber se o resultado é da ordem de GB, TB ou PB já decide muita coisa: GB cabe num disco comum; dezenas de TB pedem vários discos ou máquinas; PB exige planejamento de plataforma.'
          ),
          sl(
            'Estimando o tempo de leitura',
            'Tamanho vira tempo dividindo pela vazão (bytes por segundo que o disco ou a rede entregam). Com uma vazão hipotética de 200 MB/s, ler 1 TB leva 10^12 / (200 x 10^6) = 5.000 segundos, cerca de 1,4 hora. Ler 100 TB, a mesma vazão, levaria quase 6 dias. Os números de vazão variam muito entre equipamentos: use sempre os da sua infraestrutura. O hábito é este: antes de escolher a ferramenta, faça a conta de ordem de grandeza de espaço e de tempo, e só então decida se uma máquina basta (próxima lição).'
          )
        ]
      },
      questions: [
        mcq('q1', 'Quantos bits tem um byte?', 'a', [
          '8',
          '1.024',
          '10',
          '16'
        ], 'Um byte agrupa 8 bits. 1.024 é o fator entre unidades de base 2 (por exemplo KiB e MiB), não o número de bits de um byte.'),
        mcq('q2', 'Um link de rede de 800 Mbit/s (megabits por segundo) transfere, no máximo, quantos MB (megabytes) por segundo?', 'b', [
          '8 MB/s',
          '100 MB/s',
          '6.400 MB/s',
          '800 MB/s'
        ], 'Como 1 byte tem 8 bits, divide-se por 8: 800 / 8 = 100 MB/s. Dividir por 1 mantém o valor, multiplicar por 8 vai na direção errada e 8 MB/s ignora a escala.'),
        mcq('q3', 'Qual afirmação sobre TB e TiB está correta?', 'a', [
          '1 TiB (base 2) tem cerca de 10% mais bytes que 1 TB (base 10)',
          'TiB mede bits e TB mede bytes',
          '1 TB tem mais bytes que 1 TiB, pois a base 10 usa números maiores',
          'TB e TiB são nomes diferentes para exatamente a mesma quantidade'
        ], 'TB = 10^12 bytes e TiB = 2^40 = 1.099.511.627.776 bytes, ou seja, cerca de 10% maior. Ambas medem bytes, e não são iguais.'),
        fill('q4', 'Complete a conta do espaço estimado em bytes.', `registros = 500_000_000
bytes_por_registro = 100
total = registros * ___
print(total)`, ['bytes_por_registro'], 'Espaço estimado = número de registros x tamanho de cada registro: 500 milhões x 100 bytes = 50 bilhões de bytes (50 GB em base 10).'),
        mcq('q5', 'Uma tabela tem 2 bilhões de registros de 150 bytes. Qual é a ordem de grandeza do tamanho (base 10, sem replicação)?', 'a', [
          'Algumas centenas de GB (300 GB)',
          'Alguns KB, algo como 3 KB no total',
          'Alguns PB, algo como 3 PB no total',
          'Algumas centenas de MB, algo como 300 MB'
        ], '2 x 10^9 x 150 = 3 x 10^11 bytes = 300 GB. As demais opções erram por fatores de mil ou de milhão.'),
        mcq('q6', 'Os 300 GB do item anterior serão guardados num sistema distribuído com replicação em 3 cópias. Quanto espaço bruto será necessário, desconsiderando compressão e índices?', 'c', [
          'Cerca de 300 GB, pois a replicação não ocupa espaço adicional',
          'Cerca de 1 GB, pois a replicação comprime automaticamente os dados',
          'Cerca de 900 GB, pois cada dado existe em três máquinas',
          'Cerca de 100 GB, pois as cópias dividem o dado em três partes'
        ], 'Replicação 3x guarda três cópias completas, 3 x 300 = 900 GB. Ela não é gratuita, não divide o dado (isso seria particionamento) e não é compressão.'),
        mcq('q7', 'Um disco entrega 100 MB/s de leitura. Aproximadamente quanto tempo leva para ler 1 TB (10^12 bytes) de ponta a ponta?', 'c', [
          'Cerca de 10 segundos',
          'Cerca de 100 segundos',
          'Cerca de 10.000 segundos, quase 3 horas',
          'Cerca de 1.000.000 de segundos, mais de 11 dias'
        ], '10^12 / (100 x 10^6) = 10.000 s, perto de 2,8 horas. Os outros valores erram a conta por fatores de mil ou de cem.'),
        fill('q8', 'Complete com a unidade (base 2) usada para 2^40 bytes.', `# 1 KiB = 2^10 bytes, 1 MiB = 2^20, 1 GiB = 2^30
# 1 ___ = 2^40 bytes`, ['TiB'], 'TiB (tebibyte) é 2^40 bytes, cerca de 10% maior que o terabyte (TB) de base 10.')
      ]
    },
    {
      id: 'bdb-09-limites-de-uma-maquina-so',
      title: 'Limites de uma máquina só',
      goal: 'Identificar os recursos de uma máquina (memória, disco, CPU, rede), reconhecer gargalos e fazer contas simples de tempo e capacidade.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Os recursos de uma máquina',
            'Todo computador tem quatro recursos que limitam o que ele faz com dados. MEMÓRIA (RAM): onde ficam os dados que o programa está usando agora; é rápida, mas pequena e volátil (some quando desliga). DISCO: guarda os dados de forma permanente; é bem maior, porém mais lento que a RAM. CPU (processador): faz as contas; tem vários núcleos, cada um executando uma sequência de instruções por vez. REDE: leva dados de uma máquina a outra; costuma ser mais lenta que o disco local. Uma analogia: a RAM é a bancada de trabalho, o disco é o armário, a CPU é o cozinheiro e a rede é o entregador.'
          ),
          sl(
            'Gargalo',
            'GARGALO é o componente que limita o desempenho do conjunto, como o gargalo de uma garrafa limita a vazão da água. Se o programa passa a maior parte do tempo esperando o disco entregar dados, o gargalo é o disco: comprar uma CPU mais rápida quase não ajuda. Se a CPU está em 100% e o disco ocioso, o gargalo é a CPU. Se o programa precisa de mais RAM do que existe, o sistema começa a usar o disco como memória de emergência (swap), o que desacelera tudo de forma drástica. Antes de otimizar ou comprar, descubra QUAL é o gargalo.'
          ),
          sl(
            'Quando a memória não basta',
            'Se um arquivo de 40 GB precisa ser carregado numa máquina com 16 GB de RAM, a carga inteira não cabe. As saídas são: ler em streaming (lição 7), quando o cálculo permite; processar em pedaços e juntar os resultados; usar um banco de dados, que sabe trabalhar com dados maiores que a RAM usando disco de forma inteligente; ou usar mais máquinas. Erro comum: achar que "mais disco" resolve falta de memória. Disco guarda, mas o programa só calcula sobre o que está na RAM, ou precisa ir buscando em pedaços.'
          ),
          sl(
            'Tempo: tamanho dividido por vazão',
            'Para estimar quanto tempo leva para ler dados, divida o tamanho pela VAZÃO (quantidade de dados que passa por segundo). Com um disco que entrega 200 MB/s, ler 2 TB leva 2.000.000 MB / 200 = 10.000 segundos, cerca de 2,8 horas. Se o trabalho pudesse ser dividido igualmente entre 10 máquinas lendo discos próprios ao mesmo tempo, cada uma leria 200 GB e o tempo cairia para cerca de 17 minutos (em teoria: na prática há custos de coordenação). Esta é a ideia central da computação em escala: dividir os dados e o trabalho. Execução real da conta:',
            `tamanho_tb = 2
vazao_mb_s = 200
segundos = tamanho_tb * 10**6 / vazao_mb_s
print("1 maquina:", segundos, "s =", round(segundos / 3600, 2), "h")
for n in (10, 100):
    s = segundos / n
    print(n, "maquinas (ideal):", s, "s =", round(s / 60, 1), "min")
ram_gb, arquivo_gb = 16, 40
print("cabe na RAM?", arquivo_gb <= ram_gb)

# Saida real:
# 1 maquina: 10000.0 s = 2.78 h
# 10 maquinas (ideal): 1000.0 s = 16.7 min
# 100 maquinas (ideal): 100.0 s = 1.7 min
# cabe na RAM? False`
          ),
          sl(
            'Rede e localidade dos dados',
            'Mover dados pela rede é caro em tempo e, em nuvem, muitas vezes em dinheiro. Por isso, em sistemas de dados em escala, vale a regra de LEVAR O PROCESSAMENTO ATÉ OS DADOS, e não o contrário: em vez de copiar 2 TB para uma máquina que vai calculá-los, envia-se o pequeno programa às máquinas onde cada pedaço de dado já está guardado. A mesma ideia aparece em ferramentas como Hadoop e Spark. Também por isso o cuidado com dados pessoais: cada cópia em trânsito ou em máquina extra é mais uma superfície a proteger (criptografia, acesso, descarte).'
          ),
          sl(
            'Outros limites: falha e tempo',
            'Além de capacidade, uma máquina única é um PONTO ÚNICO DE FALHA: se o disco ou a placa-mãe quebra, o serviço para e os dados podem se perder sem backup. Há também limites de tempo de execução (um relatório que leva 3 horas pode ser inaceitável) e de concorrência (muitos usuários consultando ao mesmo tempo disputam os mesmos recursos). Estes limites, e não só "falta de espaço", são o que levam equipes a considerar várias máquinas. A próxima lição discute as duas formas de crescer: máquina maior ou mais máquinas.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um programa passa quase todo o tempo parado, aguardando o disco entregar os dados, e a CPU quase não trabalha. Qual é o gargalo?', 'b', [
          'A memória RAM, pois a CPU ociosa indica falta de RAM',
          'O disco, pois o restante do sistema espera por ele',
          'A CPU, pois ela deveria estar em uso máximo durante a execução',
          'A rede, mesmo sem dados sendo transferidos nesse momento'
        ], 'O componente pelo qual os demais esperam é o gargalo; aqui, o disco. CPU ociosa não prova falta de RAM e a rede nem está em uso.'),
        mcq('q2', 'Um arquivo de 40 GB precisa ser somado numa máquina com 16 GB de RAM. Qual alternativa faz sentido?', 'd', [
          'Comprar mais espaço em disco para que o arquivo caiba na RAM',
          'Carregar tudo de uma vez, pois o sistema operacional sempre resolve a falta de memória sozinho',
          'Apagar metade das linhas antes de começar para o arquivo caber',
          'Ler em streaming ou em pedaços e acumular resultados parciais'
        ], 'Streaming ou processamento em pedaços evita precisar do arquivo todo na RAM. Disco não aumenta RAM, carregar tudo falha ou fica lentíssimo com swap, e apagar linhas altera o resultado.'),
        mcq('q3', 'Um disco entrega 100 MB/s e há 1 TB (1.000.000 MB) a ler. Dividindo igualmente entre 10 máquinas com discos iguais, qual o tempo ideal por máquina?', 'a', [
          'Cerca de 1.000 segundos',
          'Cerca de 100.000 segundos',
          'Cerca de 10.000 segundos',
          'Cerca de 100 segundos'
        ], 'Cada máquina lê 100.000 MB, a 100 MB/s: 1.000 s. As demais opções erram a divisão por fator de dez, ou ignoram a divisão do trabalho (10.000 s seria uma máquina só).'),
        fill('q4', 'Complete com o nome do componente que limita o desempenho do conjunto.', `# O componente que limita o desempenho do sistema todo
# e chamado de ___.`, ['gargalo', 'bottleneck'], 'Gargalo é o recurso que limita a vazão total; identificá-lo antes de otimizar evita gastar com o componente errado.'),
        mcq('q5', 'Por que, em sistemas de dados em escala, se prefere enviar o programa até os dados em vez de copiar os dados até o programa?', 'c', [
          'Porque dados copiados deixam de ser criptografados automaticamente',
          'Porque a rede é mais rápida que o disco, então ler do disco local é pior',
          'Mover grandes volumes pela rede é lento e caro, e cada cópia extra é mais uma superfície de risco',
          'Porque programas ocupam mais espaço que os dados e, por isso, não podem ser enviados às máquinas que guardam os dados'
        ], 'Programas costumam ser pequenos e dados enormes; mover dados custa tempo, dinheiro e amplia a exposição. A rede costuma ser mais lenta que o disco local, e a criptografia não some sozinha por copiar.'),
        mcq('q6', 'Um serviço roda numa única máquina e o disco dela falha, sem backup nem réplica. Que limite da máquina única isso exemplifica?', 'd', [
          'Limite de rede: a falha do disco impede a conexão com a internet',
          'Limite de memória: a RAM foi apagada por causa do disco',
          'Limite de CPU: o processador queimou por excesso de núcleos',
          'Ponto único de falha: um defeito pára o serviço e pode causar perda de dados'
        ], 'Depender de um único componente sem redundância é ponto único de falha. As demais explicações misturam recursos que não têm relação causal com a falha.'),
        mcq('q7', 'Uma equipe vai comprar uma CPU muito mais veloz porque o relatório está lento, mas não mediu nada. Qual é o risco?', 'b', [
          'Comprar hardware novo não tem risco, pois um componente novo ajuda a melhorar o desempenho',
          'O gargalo pode ser outro recurso, como o disco, e a compra não melhorar quase nada',
          'CPU mais veloz reduz o tempo do relatório na mesma proporção do aumento de velocidade do processador',
          'O relatório passará a usar menos memória automaticamente'
        ], 'Sem medir, não se sabe qual recurso limita; melhorar o errado traz pouco ganho. Ganho proporcional não é garantido e uma CPU nova não altera o uso de memória.'),
        fill('q8', 'Complete a conta do tempo de leitura (tamanho dividido pela vazão).', `tamanho_mb = 2_000_000
vazao_mb_s = 200
segundos = tamanho_mb / ___
print(segundos)`, ['vazao_mb_s', '200'], 'Tempo = tamanho / vazão: 2.000.000 MB divididos por 200 MB/s dão 10.000 segundos.')
      ]
    },
    {
      id: 'bdb-10-escalar-para-cima-e-para-fora',
      title: 'Escalar para cima e para fora',
      goal: 'Distinguir escala vertical de horizontal, entender custos e limites de cada uma e decidir quando usar cada abordagem.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é escalar',
            'ESCALAR é fazer um sistema aguentar mais carga: mais dados, mais usuários, mais cálculos. Existem dois caminhos básicos. Escala VERTICAL (scale up, escalar para cima) é aumentar a máquina: mais RAM, CPU mais forte, discos maiores. Escala HORIZONTAL (scale out, escalar para fora) é acrescentar mais máquinas e dividir o trabalho entre elas. Analogia: se a fila do caixa cresce, você pode contratar um caixa mais rápido (vertical) ou abrir mais caixas (horizontal).'
          ),
          sl(
            'Escala vertical: vantagens e limites',
            'Vantagens: é simples, porque o programa continua o mesmo, só que numa máquina maior; não há comunicação entre máquinas; consultas e junções de dados ficam fáceis. Limites: existe um TETO físico (não há máquina com RAM infinita); o custo tende a crescer rápido nos modelos de ponta; e a máquina continua sendo um ponto único de falha. Além disso, trocar de máquina costuma exigir uma parada do serviço. Por isso, para muitos problemas médios, a máquina maior é a primeira e melhor opção.'
          ),
          sl(
            'Escala horizontal: vantagens e custos',
            'Vantagens: em teoria, o teto some (basta acrescentar máquinas), é possível usar máquinas comuns e mais baratas, e a falha de uma máquina não derruba o conjunto se o dado tiver réplicas. Custos: complexidade. Um CLUSTER (conjunto de máquinas, cada uma um NÓ) exige dividir os dados (partição), coordenar tarefas, lidar com falhas parciais (um nó cai no meio do trabalho) e pagar o preço da comunicação pela rede. Muitos algoritmos simples (ordenar, juntar, achar duplicados) ficam bem mais difíceis quando os dados estão espalhados. Para os temas de consenso e replicação, veja o curso de Computação Distribuída.'
          ),
          sl(
            'Mais máquinas não dão ganho linear',
            'Parte do trabalho costuma ser SEQUENCIAL (não dá para dividir): ler a configuração, juntar os resultados no final. Essa parte limita o ganho máximo, mesmo com infinitas máquinas. Se 10% do trabalho é sequencial, o ganho máximo é 1 / 0,10 = 10 vezes. O código mostra o ganho teórico com a fórmula 1 / (parte_sequencial + parte_paralela / máquinas). É uma simplificação (ignora custo de rede), mas explica por que dobrar máquinas não dobra a velocidade. Execução real:',
            `def ganho_maximo(parte_sequencial, maquinas):
    return 1 / (parte_sequencial + (1 - parte_sequencial) / maquinas)

for n in (1, 2, 10, 100, 1000):
    print(n, "maquinas:", round(ganho_maximo(0.10, n), 2), "x")
print("teto com infinitas maquinas:", 1 / 0.10, "x")

# Saida real:
# 1 maquinas: 1.0 x
# 2 maquinas: 1.82 x
# 10 maquinas: 5.26 x
# 100 maquinas: 9.17 x
# 1000 maquinas: 9.91 x
# teto com infinitas maquinas: 10.0 x`
          ),
          sl(
            'Como decidir',
            'Um roteiro prático. (1) Meça e estime (lição 8): o dado cabe numa máquina? O tempo é aceitável? (2) Se não, avalie primeiro o caminho vertical e a otimização do que já existe (formato mais eficiente, consulta melhor, índice). (3) Se o teto vertical está próximo, o custo ficou desproporcional ou é preciso tolerar falhas de máquina, vá ao horizontal. (4) Lembre que o horizontal exige equipe preparada para operá-lo. Muitas empresas começam vertical e migram quando medem a necessidade; outras já nascem horizontais por requisito de disponibilidade.'
          ),
          sl(
            'Segurança e custo ao escalar',
            'Cada nó a mais é mais uma máquina para atualizar, monitorar e proteger: mais portas de rede, mais pontos de acesso, mais cópias de dados. Escalar sem planejar a segurança multiplica o risco: use rede privada entre nós, criptografia em trânsito, controle de acesso mínimo e chaves guardadas em cofre de segredos (nunca no código). Em nuvem, lembre também que ligar máquinas esquecidas gera custo contínuo; desligue o que não usa. Produtos mudam; o raciocínio "medir, escolher a escala mais simples que resolve, proteger" permanece.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma equipe troca o servidor por outro com muito mais RAM e CPU, sem alterar o programa. Que tipo de escala foi usada?', 'c', [
          'Horizontal (scale out)',
          'Replicação com três cópias dos dados',
          'Vertical (scale up)',
          'Particionamento dos dados em vários nós'
        ], 'Aumentar os recursos de uma mesma máquina é escala vertical. Horizontal acrescenta máquinas, e particionamento e replicação são técnicas de distribuição de dados.'),
        mcq('q2', 'Qual é uma desvantagem típica da escala vertical?', 'c', [
          'Exige reescrever completamente o programa para rodar em várias máquinas',
          'Aumenta a complexidade de comunicação entre máquinas pela rede',
          'Existe um teto físico e a máquina continua sendo ponto único de falha',
          'Obriga a dividir os dados em partições entre diferentes nós'
        ], 'A máquina maior tem limite e segue sendo um ponto único de falha. As outras três alternativas descrevem custos da escala horizontal.'),
        mcq('q3', 'Qual afirmação descreve melhor um custo da escala horizontal?', 'b', [
          'Impossibilidade de usar máquinas comuns, só servidores especiais',
          'Complexidade de dividir dados, coordenar tarefas e lidar com a falha parcial de nós',
          'Necessidade de comprar uma única máquina com RAM infinita',
          'Falta de solução para tolerar falhas de máquinas, já que réplicas não são possíveis em clusters, só em máquinas únicas'
        ], 'O horizontal troca o teto por complexidade operacional e de programação. Ele pode tolerar falhas com réplicas, não pede RAM infinita e aceita máquinas comuns.'),
        fill('q4', 'Complete com o nome de cada máquina que faz parte de um cluster.', `# Um cluster e um conjunto de maquinas.
# Cada maquina do cluster e chamada de ___.`, ['nó', 'no', 'node', 'nodo'], 'Cada máquina de um cluster é um nó (node); o cluster é o conjunto de nós trabalhando em conjunto.'),
        mcq('q5', 'Se 10% de um trabalho é sequencial (não paraleliza), qual é o maior ganho de velocidade possível, mesmo com um número enorme de máquinas?', 'a', [
          '10 vezes',
          '100 vezes',
          'Ilimitado, pois cada máquina nova soma mais velocidade',
          '2 vezes'
        ], 'O teto é 1 / parte sequencial = 1 / 0,10 = 10 vezes. Ganho ilimitado ignora a parte sequencial; 100 e 2 não resultam da fórmula.'),
        mcq('q6', 'Um relatório mensal leva 3 horas e o dado cabe com folga numa máquina; a equipe quer reduzir o tempo. Qual passo é o mais sensato antes de montar um cluster?', 'd', [
          'Dividir o relatório em cem arquivos e ler os arquivos de uma vez na mesma máquina',
          'Migrar direto para cem máquinas, pois a escala horizontal é a melhor escolha quando um relatório fica lento',
          'Aceitar que 3 horas é o limite físico de relatórios desse tipo',
          'Medir onde está o gargalo e otimizar (consulta, formato, índice) ou usar uma máquina maior'
        ], 'Medir e otimizar, ou subir verticalmente, costuma ser mais barato e mais simples quando o dado cabe. Horizontal não é sempre melhor, 3 horas não é limite físico e abrir muitos arquivos na mesma máquina não ajuda.'),
        mcq('q7', 'Uma empresa aumentou de 5 para 50 nós e passou a ter, por nó, uma porta administrativa aberta na rede. Qual a consideração de segurança mais relevante?', 'b', [
          'Segurança só importa em máquinas únicas, pois em cluster os nós se protegem sozinhos',
          'Cada nó extra amplia a superfície de ataque, então é preciso rede privada, controle de acesso e atualização de todos',
          'O único cuidado necessário é guardar a senha do cluster no código-fonte',
          'Mais nós significam menos risco, pois o ataque se divide entre eles'
        ], 'Mais máquinas significam mais pontos a proteger e atualizar. Clusters não se protegem sozinhos, a quantidade não reduz risco e segredos nunca devem ficar no código.'),
        fill('q8', 'Complete com o termo da escala que acrescenta mais máquinas ao sistema.', `# scale up = escala vertical (maquina maior)
# scale out = escala ___ (mais maquinas)`, ['horizontal'], 'Escala horizontal (scale out) acrescenta máquinas e divide o trabalho entre elas.')
      ]
    },
    {
      id: 'bdb-44-paralelismo-e-concorrencia',
      title: 'Paralelismo e concorrência',
      goal: 'Diferenciar concorrência de paralelismo, processos de threads, dividir um trabalho em pedaços independentes e medir ganho e sobrecarga com Python.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Concorrência x paralelismo',
            'Dois conceitos que se confundem. CONCORRÊNCIA é lidar com várias tarefas no mesmo período, alternando entre elas: um cozinheiro que mexe uma panela, depois outra, enquanto a água ferve. Só uma coisa acontece a cada instante, mas todas progridem. PARALELISMO é executar várias tarefas literalmente ao mesmo tempo, em recursos diferentes: dois cozinheiros, cada um com a sua panela. Em computadores, paralelismo exige mais de um núcleo de CPU (ou mais de uma máquina, como no cluster da lição 10). Concorrência é uma questão de organização do trabalho; paralelismo é uma questão de recursos de execução. Um programa pode ser concorrente sem ser paralelo (um núcleo alternando tarefas) e pode ser os dois.'
          ),
          sl(
            'Processos e threads',
            'Um PROCESSO é um programa em execução, com a sua própria memória isolada. Uma THREAD (linha de execução) é uma sequência de instruções dentro de um processo; várias threads do mesmo processo COMPARTILHAM a memória dele. Consequências: processos são mais pesados de iniciar e, para trocar dados entre eles, é preciso copiar (enviar) os dados; em compensação, um erro em um processo não corrompe a memória dos outros. Threads são mais leves e enxergam as mesmas variáveis, o que é cômodo, mas duas threads mexendo no mesmo dado ao mesmo tempo podem se atrapalhar (condição de corrida). Detalhe do Python padrão (CPython): uma trava do interpretador, o GIL, deixa só uma thread executar código Python por vez; por isso, para cálculo pesado em CPU, usam-se vários PROCESSOS, e threads ajudam quando o programa passa a maior parte do tempo ESPERANDO (rede, disco). Esse comportamento pode mudar conforme a implementação e a versão do interpretador em uso.'
          ),
          sl(
            'Dividir em pedaços independentes',
            'Para paralelizar, é preciso dividir o trabalho em PEDAÇOS INDEPENDENTES: cada pedaço pode ser calculado sem esperar o resultado dos outros. Contar linhas de quatro arquivos diferentes é assim; calcular um saldo em que cada passo depende do anterior, não. É a mesma ideia do MapReduce (lição 24): cada pedaço é processado sozinho e, no fim, os resultados parciais são juntados (a etapa de redução). O código abaixo conta quantos números primos existem abaixo de 400 mil. A função dividir() parte o intervalo em 4 faixas; ProcessPoolExecutor cria um conjunto (pool) de 4 processos trabalhadores e pool.map(funcao, pedacos) entrega um pedaço a cada trabalhador e devolve os resultados parciais, na ordem; sum(parcial) é a junção. Compare com o resultado sequencial: tem de ser igual. O bloco if __name__ == "__main__" é obrigatório em alguns sistemas, porque cada processo filho importa o arquivo.',
            `import time
from concurrent.futures import ProcessPoolExecutor

def contar_primos(intervalo):
    inicio, fim = intervalo
    total = 0
    for n in range(inicio, fim):
        if n < 2:
            continue
        for d in range(2, int(n ** 0.5) + 1):
            if n % d == 0:
                break
        else:
            total += 1
    return total

def dividir(limite, pedacos):
    passo = limite // pedacos
    return [(i * passo, (i + 1) * passo if i < pedacos - 1 else limite) for i in range(pedacos)]

if __name__ == "__main__":
    LIMITE = 400_000
    t0 = time.perf_counter()
    sequencial = contar_primos((0, LIMITE))
    t1 = time.perf_counter()
    with ProcessPoolExecutor(max_workers=4) as pool:
        parcial = list(pool.map(contar_primos, dividir(LIMITE, 4)))
    t2 = time.perf_counter()
    print("pedacos:", dividir(LIMITE, 4))
    print("resultado sequencial:", sequencial)
    print("resultado paralelo:", sum(parcial), parcial)
    print("iguais?", sequencial == sum(parcial))
    print("tempo sequencial: %.2f s" % (t1 - t0))
    print("tempo paralelo (4 processos): %.2f s" % (t2 - t1))

# Saída real (executado nesta máquina; os TEMPOS variam por máquina e por execução):
# pedacos: [(0, 100000), (100000, 200000), (200000, 300000), (300000, 400000)]
# resultado sequencial: 33860
# resultado paralelo: 33860 [9592, 8392, 8013, 7863]
# iguais? True
# tempo sequencial: 0.53 s
# tempo paralelo (4 processos): 0.34 s`
          ),
          sl(
            'Ganho x sobrecarga',
            'Repare no resultado anterior: com 4 processos o tempo não caiu para um quarto. Dois motivos. Primeiro, os pedaços não têm o mesmo custo (faixas com números maiores levam mais tempo para testar), então um trabalhador termina antes e espera. Segundo, paralelizar tem SOBRECARGA: iniciar processos, enviar os dados e juntar os resultados custa tempo. Quando o trabalho é pequeno, a sobrecarga domina e o paralelo fica MAIS LENTO que o sequencial. O código abaixo soma só os números de 0 a 999, algo que leva microssegundos: paralelizar custa muito mais do que o próprio cálculo. Lembre também do limite de ganho da lição 10: a parte sequencial do trabalho (dividir e juntar) limita o ganho máximo. Moral: meça antes de paralelizar, e paralelize só trabalho grande o bastante.',
            `import time
from concurrent.futures import ProcessPoolExecutor

def somar(intervalo):
    return sum(range(*intervalo))

if __name__ == "__main__":
    t0 = time.perf_counter()
    total = somar((0, 1000))
    t1 = time.perf_counter()
    with ProcessPoolExecutor(max_workers=4) as pool:
        parcial = sum(pool.map(somar, [(0, 250), (250, 500), (500, 750), (750, 1000)]))
    t2 = time.perf_counter()
    print(total, parcial)
    print("sequencial: %.5f s" % (t1 - t0))
    print("paralelo:   %.5f s" % (t2 - t1))

# Saída real (executado nesta máquina; tempos variam por máquina):
# 499500 499500
# sequencial: 0.00001 s
# paralelo:   0.13806 s`
          ),
          sl(
            'Threads para quem espera',
            'Quando o gargalo é ESPERAR (resposta de uma API, leitura de rede, disco lento), a CPU fica ociosa e threads resolvem: enquanto uma thread espera, outra avança. É concorrência com ganho real, sem precisar de vários núcleos. O código simula 4 downloads de meio segundo com time.sleep (a espera) e compara executar um após o outro com executar em 4 threads usando ThreadPoolExecutor, que tem o mesmo uso do ProcessPoolExecutor. Regra prática: trabalho que consome CPU (cálculo) pede processos; trabalho que espera (entrada e saída) aceita threads. Em sistemas de dados em escala, o raciocínio aparece em outro nível: ferramentas como o Spark dividem o trabalho em tarefas por partição (lição 22), executadas em paralelo por vários núcleos e máquinas.',
            `import time
from concurrent.futures import ThreadPoolExecutor

def baixar_simulado(nome):
    time.sleep(0.5)          # simula esperar a rede: a CPU fica livre
    return nome

nomes = ["a", "b", "c", "d"]
t0 = time.perf_counter()
for n in nomes:
    baixar_simulado(n)
t1 = time.perf_counter()
with ThreadPoolExecutor(max_workers=4) as pool:
    list(pool.map(baixar_simulado, nomes))
t2 = time.perf_counter()
print("um apos o outro: %.2f s" % (t1 - t0))
print("4 threads:       %.2f s" % (t2 - t1))

# Saída real (executado nesta máquina; tempos variam):
# um apos o outro: 2.00 s
# 4 threads:       0.50 s`
          ),
          sl(
            'Cuidados ao paralelizar',
            'Checklist. 1) Pedaços independentes: se um depende do outro, a ordem importa e o ganho some. 2) Mais trabalhadores que núcleos não acelera cálculo de CPU (em Python, os.cpu_count() informa quantos há); abrir milhares de processos esgota a memória. 3) Resultados parciais precisam ser juntados corretamente, como feito com sum(). 4) Compartilhar dados mutáveis entre threads exige coordenação (travas), fonte clássica de erros difíceis de reproduzir; prefira funções que recebem entrada e devolvem saída. 5) Privacidade e segurança: dividir dados entre processos ou máquinas cria mais cópias em memória e em disco; mantenha só o necessário, não escreva dados pessoais nos logs de cada trabalhador e aplique o mesmo controle de acesso em todos os nós. Os tempos mostrados variam por máquina e servem só para comparar ordens de grandeza relativas. Para consenso e falhas entre máquinas, veja o curso de Computação Distribuída.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma única pessoa atende dois clientes por chat, alternando as respostas: escreve um pouco para um, depois para o outro. O que isso ilustra?', 'c', [
          'Particionamento: os clientes são divididos por faixa de identificador entre atendentes',
          'Paralelismo: as duas tarefas acontecem literalmente ao mesmo tempo, em recursos de execução diferentes',
          'Concorrência: as duas tarefas progridem no mesmo período, mas só uma é executada a cada instante',
          'Replicação: cada cliente recebe uma cópia da resposta dada ao outro'
        ], 'Alternar entre tarefas com um único executor é concorrência. Paralelismo exigiria dois executores trabalhando simultaneamente; replicação e particionamento são técnicas de distribuição de dados, não descrevem essa situação.'),
        mcq('q2', 'Qual é uma diferença correta entre processos e threads?', 'a', [
          'Threads do mesmo processo compartilham memória; cada processo tem a sua memória isolada',
          'Processos compartilham a mesma memória entre si, e as threads têm memória isolada e não podem trocar dados',
          'Threads e processos são dois nomes para a mesma coisa, e a escolha entre eles não muda o comportamento do programa',
          'Processos existem em clusters com vários servidores, enquanto as threads rodam em qualquer computador'
        ], 'O isolamento de memória é do processo, e as threads dividem a memória do processo que as contém. As alternativas erradas invertem isso, ignoram a diferença ou confundem processo com servidor.'),
        mcq('q3', 'Uma equipe precisa calcular, em Python, um resultado que gasta CPU pesadamente em milhões de números independentes. Qual abordagem faz sentido no Python padrão?', 'd', [
          'Usar centenas de threads, pois cada thread executa código Python em paralelo no seu próprio núcleo',
          'Trocar a lista por um arquivo CSV, pois mudar o formato dos dados paraleliza o cálculo sozinho',
          'Rodar o cálculo em uma única thread, já que dividir o trabalho não ajuda em tarefas que consomem CPU',
          'Dividir os números em pedaços e usar vários processos, um por núcleo'
        ], 'No CPython, a trava do interpretador impede que threads executem código Python em paralelo, então processos são o caminho para cálculo pesado. Rodar sem dividir desperdiça núcleos, e o formato do arquivo não paraleliza nada.'),
        fill('q4', 'Complete a linha que entrega cada pedaço a um trabalhador do pool e devolve os resultados parciais na ordem.', `with ProcessPoolExecutor(max_workers=4) as pool:
    parcial = list(pool.___(contar_primos, pedacos))`, ['map'], 'pool.map(funcao, pedacos) aplica a função a cada pedaço, distribuindo entre os trabalhadores, e devolve os resultados na mesma ordem dos pedaços.'),
        mcq('q5', 'Um programa soma 1000 números pequenos. A versão com 4 processos levou muito mais tempo que a sequencial. Qual é a explicação mais provável?', 'b', [
          'O Python recusa executar mais de um processo ao mesmo tempo, por segurança',
          'A sobrecarga de criar processos e enviar dados superou o tempo do cálculo, que era minúsculo',
          'Somar números não pode ser dividido em pedaços independentes, então a versão paralela dá resultado errado nesse caso',
          'A máquina não tinha núcleos suficientes, e por isso o paralelismo piorou o desempenho'
        ], 'Para trabalho muito pequeno, iniciar processos e copiar dados custa mais que calcular. A soma é divisível em pedaços independentes, e o Python executa vários processos normalmente.'),
        mcq('q6', 'Qual dos trabalhos abaixo se divide melhor em pedaços independentes para executar em paralelo?', 'a', [
          'Contar as linhas de quatro arquivos de log diferentes e somar os quatro totais',
          'Gerar uma sequência em que cada valor é calculado a partir dos dois valores anteriores',
          'Atualizar um único contador que todas as tarefas precisam incrementar na ordem exata de chegada',
          'Calcular o saldo de uma conta em que cada operação usa o saldo resultante da operação anterior'
        ], 'Cada arquivo pode ser contado sozinho e os totais somados no fim. Nos outros casos, cada passo depende do resultado do anterior ou de um estado único e ordenado, o que impede a divisão.'),
        mcq('q7', 'Se 20% de um trabalho é sequencial (dividir e juntar) e o restante paraleliza perfeitamente, qual é o maior ganho de velocidade possível, mesmo com muitos processos?', 'c', [
          'Não há teto: com processos suficientes o tempo tende a zero',
          '80 vezes, que corresponde à porcentagem do trabalho que pode ser paralelizada',
          '5 vezes, pois o teto é 1 dividido pela parte sequencial (1 / 0,20)',
          '20 vezes, pois cada processo adicional acelera a parte sequencial na mesma proporção'
        ], 'O teto é 1 / 0,20 = 5 vezes, como na lição 10. A parte sequencial não acelera com mais processos, e por isso o ganho não é ilimitado nem igual à porcentagem paralelizável.'),
        fill('q8', 'Complete com o nome do conceito de executar várias tarefas literalmente ao mesmo tempo, em núcleos ou máquinas diferentes.', `# concorrencia = tarefas alternando no mesmo periodo
# ___ = tarefas executando ao mesmo tempo em recursos diferentes`, ['paralelismo'], 'Paralelismo é a execução simultânea em recursos distintos; concorrência é a alternância entre tarefas no mesmo período.')
      ]
    },
    {
      id: 'bdb-11-armazenamento-por-linha-e-por-coluna',
      title: 'Armazenamento por linha e por coluna',
      goal: 'Entender os dois layouts de armazenamento de tabelas (por linha e por coluna), por que somar uma coluna é mais barato no colunar e quando cada um serve.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'A mesma tabela, duas maneiras de guardar',
            'Uma tabela é uma grade de linhas e colunas, mas o disco e a memória guardam sequências de bytes, não grades: alguém precisa decidir em que ORDEM os valores são gravados. Há duas escolhas clássicas. Armazenamento POR LINHA: grava-se a linha 1 inteira (todos os campos), depois a linha 2 inteira, e assim por diante. Armazenamento POR COLUNA: grava-se a coluna 1 inteira (todos os valores dela), depois a coluna 2 inteira. O conteúdo é idêntico, só muda a organização física, e isso muda muito o custo de cada tipo de consulta.',
            `Tabela:
id | nome | estado | valor
1  | Ana  | SP     | 120.0
2  | Bia  | RJ     | 80.0
3  | Caio | SP     | 45.5

Por linha:  [1 Ana SP 120.0] [2 Bia RJ 80.0] [3 Caio SP 45.5]
Por coluna: [1 2 3] [Ana Bia Caio] [SP RJ SP] [120.0 80.0 45.5]`
          ),
          sl(
            'Por linha: bom para registros inteiros',
            'No layout por linha, todos os campos de um registro ficam juntos. Isso é ótimo quando o sistema lê ou grava UM registro por vez, completo: mostrar o pedido 1001 na tela, inserir um novo cliente, atualizar o endereço. Basta ir ao ponto do disco onde a linha está. É o layout típico de bancos usados em aplicações do dia a dia (veja a lição sobre OLTP e OLAP). O ponto fraco aparece em análises: para somar só a coluna "valor" de 1 bilhão de linhas, o sistema precisa passar por todos os campos de todas as linhas, lendo nome, estado e tudo mais que não interessa.'
          ),
          sl(
            'Por coluna: bom para análises',
            'No layout por coluna, os valores de um mesmo campo ficam juntos. Para somar "valor", lê-se SÓ a coluna "valor", ignorando o resto: muito menos dados lidos do disco, o que importa porque a leitura costuma ser o gargalo. Há um segundo benefício: valores de uma mesma coluna se parecem (a coluna "estado" só tem poucas siglas repetidas), então COMPRIMEM muito melhor. Em contrapartida, reconstruir uma linha completa exige juntar pedaços de várias colunas, e gravar ou alterar um único registro costuma ser mais trabalhoso. Formatos como Parquet e ORC, e muitos data warehouses, são colunares.'
          ),
          sl(
            'Demonstração: contando valores lidos',
            'A simulação didática em Python puro abaixo representa a MESMA tabela nos dois layouts e soma a coluna valor, contando quantos valores cada layout precisou "tocar". O conceito é o mesmo dos sistemas reais, que são muito mais complexos (páginas, blocos, índices). Na versão por linha, a soma percorre as 4 linhas e seus 4 campos; na por coluna, só os 4 valores da coluna "valor". Execução real:',
            `linhas = [
    (1, "Ana", "SP", 120.0),
    (2, "Bia", "RJ", 80.0),
    (3, "Caio", "SP", 45.5),
    (4, "Dora", "MG", 300.0),
]
colunas = {
    "id":     [1, 2, 3, 4],
    "nome":   ["Ana", "Bia", "Caio", "Dora"],
    "estado": ["SP", "RJ", "SP", "MG"],
    "valor":  [120.0, 80.0, 45.5, 300.0],
}

lidos = 0
soma_linhas = 0.0
for reg in linhas:
    lidos += len(reg)
    soma_linhas += reg[3]

soma_colunas = sum(colunas["valor"])
lidos_col = len(colunas["valor"])

print("soma por linhas:", soma_linhas, "| valores tocados:", lidos)
print("soma por colunas:", soma_colunas, "| valores tocados:", lidos_col)

# Saida real:
# soma por linhas: 545.5 | valores tocados: 16
# soma por colunas: 545.5 | valores tocados: 4`
          ),
          sl(
            'Demonstração: compressão',
            'Outra simulação, também em Python puro, usando o módulo zlib (compressão da biblioteca padrão): geramos 100 mil linhas fictícias (id, estado, valor), serializamos como texto por linhas e por colunas, e comprimimos. O texto tem o mesmo tamanho nos dois casos; o colunar comprimiu um pouco melhor, e a coluna "estado" sozinha encolheu muito, porque tem poucos valores repetidos. Os tamanhos dependem dos dados e da versão do zlib; o ponto é a tendência, não os números. Formatos colunares reais combinam essa ideia com técnicas especializadas por tipo de coluna.',
            `import random, zlib

random.seed(7)
estados = ["SP", "RJ", "MG", "BA"]
n = 100_000
ids = list(range(n))
est = [random.choice(estados) for _ in range(n)]
val = [round(random.uniform(5, 500), 2) for _ in range(n)]

por_linha = "\\n".join(f"{ids[i]},{est[i]},{val[i]}" for i in range(n)).encode()
por_coluna = "\\n".join([",".join(map(str, ids)), ",".join(est), ",".join(map(str, val))]).encode()

print("texto por linhas (bytes):", len(por_linha), "-> comprimido:", len(zlib.compress(por_linha)))
print("texto por colunas (bytes):", len(por_coluna), "-> comprimido:", len(zlib.compress(por_coluna)))
col_estado = ",".join(est).encode()
print("so a coluna estado:", len(col_estado), "-> comprimida:", len(zlib.compress(col_estado)))

# Saida real:
# texto por linhas (bytes): 1558705 -> comprimido: 558965
# texto por colunas (bytes): 1558705 -> comprimido: 524212
# so a coluna estado: 299999 -> comprimida: 39308`
          ),
          sl(
            'Quando usar cada um',
            'Regra de bolso. Use LINHA quando a carga é de muitas operações pequenas sobre registros completos: cadastro, pedidos, saldo (transacional). Use COLUNA quando a carga é de poucas consultas pesadas que leem muitas linhas mas poucas colunas: somas, médias, agrupamentos sobre histórico (analítico). Em plataformas reais é comum ter os dois: o sistema transacional por linha alimenta, depois, um armazém analítico por coluna. Não existe layout melhor em tudo; existe o mais adequado ao padrão de acesso. Detalhes de cada produto mudam: conforme a documentação do produto na versão em uso.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um sistema mostra na tela todos os campos do pedido 1001 e atualiza o endereço de entrega de um cliente. Qual layout tende a servir melhor essa carga?', 'a', [
          'Por linha, pois todos os campos de um registro ficam juntos no disco',
          'Por coluna, pois cada campo fica guardado separadamente em outra região',
          'Layout algum serve, pois pedidos não podem ser guardados em tabelas',
          'Por coluna, pois o layout colunar grava um registro completo mais rápido que o layout por linha'
        ], 'Ler ou alterar um registro completo é o ponto forte do layout por linha. No colunar, reconstruir a linha exige juntar várias colunas e gravar um único registro costuma custar mais.'),
        mcq('q2', 'Uma consulta soma a coluna "valor" de 1 bilhão de linhas de uma tabela com 20 colunas. Por que o layout por coluna costuma ser mais barato?', 'd', [
          'Porque dispensa ler dados do disco, já que guarda os resultados prontos',
          'Porque transforma automaticamente a soma em uma contagem de linhas',
          'Porque guarda os dados em memória RAM, que é mais confiável que o disco',
          'Porque lê só a coluna valor, evitando ler as outras 19 colunas'
        ], 'O ganho vem de ler muito menos bytes: só a coluna necessária. O colunar não troca soma por contagem, não vive só na RAM e ainda precisa ler a coluna.'),
        mcq('q3', 'Na simulação, a soma por linhas tocou 16 valores e a por colunas tocou 4. Qual é a leitura correta desse resultado?', 'c', [
          'O colunar chegou a um resultado diferente por ter lido menos valores',
          'O layout por linha tocou mais valores porque guarda dados incorretos',
          'O resultado final é o mesmo, mas o colunar tocou menos dados para chegar nele',
          'Os dois tocaram sempre o mesmo número de valores, mas em ordens diferentes'
        ], 'Ambas somaram 545,5; o colunar leu apenas a coluna necessária. Ler menos não muda a resposta, e os dados são os mesmos nos dois layouts.'),
        fill('q4', 'Complete com o nome do layout em que os valores de um mesmo campo ficam juntos.', `# armazenamento por linha: os campos de um registro ficam juntos
# armazenamento por ___: os valores de um campo ficam juntos`, ['coluna', 'colunas'], 'No armazenamento por coluna, os valores de cada campo ficam em sequência, favorecendo leitura de poucas colunas e compressão.'),
        mcq('q5', 'Por que dados guardados por coluna costumam comprimir melhor?', 'b', [
          'Porque o colunar apaga automaticamente os valores duplicados da tabela',
          'Porque valores de uma mesma coluna são parecidos e repetidos, o que o compressor aproveita',
          'Porque cada coluna é criptografada, e criptografia reduz o tamanho',
          'Porque o colunar descarta as colunas de texto antes de gravar'
        ], 'A semelhança de valores vizinhos facilita a compressão. O colunar não apaga dados, criptografia não reduz tamanho e nenhuma coluna é descartada.'),
        mcq('q6', 'Qual das cargas abaixo favorece mais o armazenamento por coluna?', 'd', [
          'Inserir um novo cadastro de cliente a cada acesso ao site',
          'Mostrar o perfil completo de um usuário que acabou de entrar no app',
          'Atualizar o saldo de uma conta durante uma transferência',
          'Calcular o valor médio de pedidos por estado em cinco anos de histórico'
        ], 'Agregar poucas colunas sobre muitas linhas é a carga analítica típica do colunar. As demais são operações pontuais sobre registros completos, mais adequadas ao layout por linha.'),
        mcq('q7', 'Uma equipe afirma: "Armazenamento por coluna é melhor que por linha em qualquer situação". Qual é a melhor resposta?', 'c', [
          'Está errada porque o layout por coluna não permite fazer somas',
          'Está correta, pois o armazenamento por coluna é o formato mais moderno e dispensa a análise do uso que se fará dos dados na empresa',
          'Não há layout melhor em tudo: o colunar favorece análises, o por linha favorece registros completos e gravações pontuais',
          'Está correta, pois o armazenamento por linha foi abandonado pelos sistemas atuais de dados'
        ], 'A escolha depende do padrão de acesso e muitas plataformas usam os dois. Colunares fazem somas muito bem, e o layout por linha continua amplamente usado.'),
        fill('q8', 'Complete com o termo do formato colunar citado na lição, usado em dados analíticos.', `# Formatos colunares comuns em dados analiticos:
# ORC e ___`, ['parquet'], 'Parquet e ORC são formatos colunares de arquivo muito usados em plataformas de dados analíticos.')
      ]
    },
    {
      id: 'bdb-12-bancos-relacionais-e-sql',
      title: 'Bancos relacionais e SQL',
      goal: 'Entender tabelas, chaves e relacionamentos e escrever consultas SELECT com WHERE, ORDER BY e LIMIT usando SQLite, sempre com parâmetros.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é um banco relacional',
            'Um BANCO DE DADOS é um sistema que guarda dados de forma organizada e permite consultá-los e alterá-los com segurança, mesmo com muitos usuários ao mesmo tempo. Num banco RELACIONAL, os dados ficam em TABELAS: cada tabela tem COLUNAS (campos com nome e tipo) e LINHAS (registros). Tabelas se ligam umas às outras por valores em comum, daí o nome "relacional". Exemplos de tabelas: clientes (id, nome, estado) e pedidos (id, cliente_id, valor). A linguagem para conversar com esses bancos é o SQL (Structured Query Language).'
          ),
          sl(
            'Chaves: como identificar e ligar',
            'CHAVE PRIMÁRIA é a coluna (ou conjunto de colunas) que identifica cada linha de forma única: o id do cliente nunca se repete. CHAVE ESTRANGEIRA é uma coluna que aponta para a chave primária de outra tabela: em pedidos, cliente_id guarda o id do cliente dono do pedido. Assim, em vez de repetir o nome e o estado do cliente em cada pedido (desperdício e risco de inconsistência), guardamos o dado do cliente UMA vez e referenciamos por id. Isso evita erros como o mesmo cliente aparecer com dois nomes diferentes.'
          ),
          sl(
            'Criando as tabelas e os dados fictícios',
            'Usaremos o SQLite, um banco relacional embutido que vem na biblioteca padrão do Python (módulo sqlite3) e que podemos rodar na memória (":memory:"), sem instalar nada. CREATE TABLE define colunas e tipos; NOT NULL exige valor; PRIMARY KEY e REFERENCES declaram as chaves. INSERT grava linhas. Importante: os valores são passados como PARÂMETROS (os pontos de interrogação ?), nunca colados dentro do texto SQL, o que protege contra injeção de SQL (veja o curso OWASP). Todos os dados são fictícios.',
            `import sqlite3

con = sqlite3.connect(":memory:")
cur = con.cursor()
cur.execute("""
CREATE TABLE clientes (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL,
  estado TEXT NOT NULL
)""")
cur.execute("""
CREATE TABLE pedidos (
  id INTEGER PRIMARY KEY,
  cliente_id INTEGER NOT NULL REFERENCES clientes(id),
  valor REAL NOT NULL
)""")
cur.executemany("INSERT INTO clientes VALUES (?, ?, ?)",
                [(1, "Ana", "SP"), (2, "Bia", "RJ"), (3, "Caio", "SP"), (4, "Dora", "MG")])
cur.executemany("INSERT INTO pedidos VALUES (?, ?, ?)",
                [(1, 1, 120.0), (2, 1, 30.0), (3, 2, 80.0), (4, 3, 45.5), (5, 3, 200.0), (6, 3, 10.0)])`
          ),
          sl(
            'SELECT, WHERE, ORDER BY e LIMIT',
            'SELECT escolhe quais colunas mostrar e FROM diz de qual tabela. WHERE filtra as linhas que atendem a uma condição (estado = ?, valor >= 50). ORDER BY ordena o resultado (ASC crescente, DESC decrescente). LIMIT corta o número de linhas devolvidas. Sem ORDER BY a ordem do resultado não é garantida. fetchall() devolve todas as linhas como lista de tuplas. O código seguinte, executado de verdade logo depois do anterior, mostra cada cláusula. Repare que o filtro por estado usa um parâmetro: ("SP",) é uma tupla com um elemento.',
            `print(cur.execute("SELECT nome, estado FROM clientes").fetchall())
print(cur.execute("SELECT nome FROM clientes WHERE estado = ?", ("SP",)).fetchall())
print(cur.execute("SELECT id, valor FROM pedidos WHERE valor >= 50 ORDER BY valor DESC").fetchall())
print(cur.execute("SELECT id, valor FROM pedidos ORDER BY valor LIMIT 2").fetchall())

# Saida real:
# [('Ana', 'SP'), ('Bia', 'RJ'), ('Caio', 'SP'), ('Dora', 'MG')]
# [('Ana',), ('Caio',)]
# [(5, 200.0), (1, 120.0), (3, 80.0)]
# [(6, 10.0), (2, 30.0)]`
          ),
          sl(
            'Por que parâmetros e não texto colado',
            'Se você montasse a consulta juntando texto de um usuário dentro da string SQL, uma entrada como um trecho de SQL poderia ALTERAR o sentido da consulta (injeção de SQL), expondo ou apagando dados. Com parâmetros (?), o banco recebe o comando e os valores separados: o valor é sempre tratado como dado, nunca como parte do comando. Esta é a defesa correta e simples, e vale para qualquer banco e linguagem. Complementos: dar ao usuário do banco só as permissões necessárias e não registrar dados pessoais em logs de consulta.'
          ),
          sl(
            'Por que bancos relacionais importam para dados em escala',
            'Bancos relacionais oferecem esquema, validação, consultas poderosas em SQL e garantias de consistência (transações, lição 15). Para dados que cabem numa máquina, costumam ser a melhor ferramenta; e o SQL é tão central que quase toda plataforma de Big Data oferece uma camada SQL por cima (Hive, Spark SQL, data warehouses em nuvem). Aprender SQL agora rende em todo o curso. Os limites aparecem quando o volume ou a taxa de gravação superam o que uma máquina aguenta, quando o esquema varia muito ou quando o padrão de acesso é diferente, o que motiva as alternativas das próximas lições.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Na tabela pedidos, a coluna cliente_id guarda o id do cliente dono de cada pedido, apontando para a tabela clientes. Que nome tem esse tipo de coluna?', 'c', [
          'Parâmetro de consulta',
          'Chave primária',
          'Chave estrangeira',
          'Índice de ordenação'
        ], 'Uma coluna que referencia a chave primária de outra tabela é chave estrangeira. A chave primária é a que identifica a própria linha, e as outras opções são conceitos diferentes.'),
        mcq('q2', 'Qual é a vantagem de guardar nome e estado do cliente uma só vez na tabela clientes, em vez de repeti-los em cada pedido?', 'b', [
          'Faz com que o banco deixe de precisar de chave primária',
          'Evita desperdício e inconsistência, como o mesmo cliente aparecer com nomes diferentes em pedidos diferentes',
          'Impede que clientes tenham mais de um pedido',
          'Torna desnecessário o uso de SQL para consultar os dados'
        ], 'Guardar uma vez e referenciar por id evita duplicação e divergência. Não elimina a chave primária, não limita pedidos por cliente e não dispensa o SQL.'),
        mcq('q3', 'Qual consulta devolve os pedidos de valor maior ou igual a 50, do maior para o menor?', 'd', [
          'SELECT * FROM clientes WHERE valor >= 50 ORDER BY id',
          'SELECT id, valor FROM pedidos WHERE valor = 50',
          'SELECT id, valor FROM pedidos ORDER BY valor ASC LIMIT 50',
          'SELECT id, valor FROM pedidos WHERE valor >= 50 ORDER BY valor DESC'
        ], 'WHERE filtra valores a partir de 50 e ORDER BY ... DESC ordena do maior para o menor. As outras filtram por igualdade, limitam em 50 linhas ou consultam a tabela errada.'),
        fill('q4', 'Complete a cláusula que filtra as linhas por uma condição.', `SELECT nome FROM clientes ___ estado = ?`, ['where'], 'WHERE filtra as linhas que atendem à condição; sem ele, o SELECT devolve todas as linhas da tabela.'),
        mcq('q5', 'Ao buscar clientes por estado digitado por um usuário, qual abordagem é a correta?', 'c', [
          'cur.execute("SELECT nome FROM clientes WHERE estado = \'" + estado + "\'")',
          'cur.execute(f"SELECT nome FROM clientes WHERE estado = \'{estado}\'")',
          'cur.execute("SELECT nome FROM clientes WHERE estado = ?", (estado,))',
          'Montar o texto SQL e remover as aspas digitadas pelo usuário manualmente'
        ], 'Parâmetros mantêm comando e dado separados, evitando injeção de SQL. Concatenar, usar f-string ou limpar aspas à mão deixam brechas.'),
        mcq('q6', 'Uma consulta SELECT sem ORDER BY foi executada duas vezes e uma pessoa assumiu que o resultado viria sempre na mesma ordem. Qual é a avaliação?', 'b', [
          'A ordem será alfabética pela primeira coluna da tabela',
          'Sem ORDER BY a ordem não é garantida pelo SQL; se importa, é preciso ordenar explicitamente',
          'A ordem será aleatória em todas as execuções, de propósito, por segurança',
          'A ordem será a da inserção, pois o banco guarda a sequência de gravação e a respeita ao devolver as linhas'
        ], 'O SQL não promete ordem sem ORDER BY. Muitas vezes sai na ordem de inserção, mas isso não é garantia. Também não é alfabética nem proposital e aleatória.'),
        mcq('q7', 'Qual é o papel da chave primária numa tabela?', 'd', [
          'Guardar a senha de acesso ao banco',
          'Impedir que a tabela seja consultada por mais de um usuário',
          'Ordenar automaticamente as linhas em ordem alfabética',
          'Identificar cada linha de forma única, sem repetição'
        ], 'A chave primária garante identificação única de cada linha. Não guarda senha, não ordena e não limita o acesso concorrente.'),
        fill('q8', 'Complete a cláusula que limita o número de linhas devolvidas.', `SELECT id, valor FROM pedidos ORDER BY valor ___ 2`, ['limit'], 'LIMIT n devolve no máximo n linhas; combinado com ORDER BY, entrega os n primeiros pela ordem escolhida.')
      ]
    },
    {
      id: 'bdb-13-agregacoes-e-joins-em-sql',
      title: 'Agregações e joins em SQL',
      goal: 'Resumir dados com COUNT, SUM, AVG e GROUP BY, filtrar grupos com HAVING e combinar tabelas com JOIN e LEFT JOIN, usando SQLite.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Agregações: de muitas linhas a um número',
            'Uma FUNÇÃO DE AGREGAÇÃO resume várias linhas em um valor: COUNT(*) conta linhas, SUM(coluna) soma, AVG(coluna) faz a média, MIN e MAX dão o menor e o maior. Em análise de dados, quase toda pergunta de negócio ("quanto vendemos?", "quantos pedidos?") é uma agregação. Em escala, é também o que mais reduz o volume: milhões de linhas viram poucos números, o que ajuda na privacidade (compartilhar totais em vez de registros individuais). Usaremos as mesmas tabelas fictícias da lição anterior (clientes e pedidos).',
            `import sqlite3

con = sqlite3.connect(":memory:")
cur = con.cursor()
cur.execute("CREATE TABLE clientes (id INTEGER PRIMARY KEY, nome TEXT, estado TEXT)")
cur.execute("CREATE TABLE pedidos (id INTEGER PRIMARY KEY, cliente_id INTEGER, valor REAL)")
cur.executemany("INSERT INTO clientes VALUES (?, ?, ?)",
                [(1, "Ana", "SP"), (2, "Bia", "RJ"), (3, "Caio", "SP"), (4, "Dora", "MG")])
cur.executemany("INSERT INTO pedidos VALUES (?, ?, ?)",
                [(1, 1, 120.0), (2, 1, 30.0), (3, 2, 80.0), (4, 3, 45.5), (5, 3, 200.0), (6, 3, 10.0)])

print(cur.execute("SELECT COUNT(*), SUM(valor), AVG(valor) FROM pedidos").fetchall())

# Saida real:
# [(6, 485.5, 80.91666666666667)]`
          ),
          sl(
            'GROUP BY: uma agregação por grupo',
            'GROUP BY divide as linhas em grupos (uma por valor distinto da coluna escolhida) e aplica a agregação a cada grupo. Exemplo: total de pedidos e soma de valores por cliente. Regra importante: toda coluna no SELECT precisa estar no GROUP BY ou dentro de uma função de agregação; caso contrário a pergunta não faz sentido (qual valor mostrar de um grupo com vários?). Cuidado com grupos muito pequenos em dados pessoais: um grupo de uma única pessoa revela o dado individual mesmo sendo uma "agregação".',
            `print(cur.execute("""
SELECT cliente_id, COUNT(*), SUM(valor)
FROM pedidos GROUP BY cliente_id ORDER BY cliente_id""").fetchall())

# Saida real:
# [(1, 2, 150.0), (2, 1, 80.0), (3, 3, 255.5)]`
          ),
          sl(
            'JOIN: juntando tabelas',
            'JOIN combina linhas de duas tabelas usando uma condição (ON) que liga a chave estrangeira à chave primária. O INNER JOIN (o JOIN simples) mantém só as linhas que têm par nas duas tabelas. Usamos apelidos (p, c) para abreviar nomes. Atenção ao efeito do relacionamento um-para-muitos: Ana tem dois pedidos, então aparece em duas linhas do resultado. Um erro comum é somar valores de uma tabela depois de um join que multiplicou suas linhas, inflando o total. Confira sempre a quantidade de linhas depois de um JOIN.',
            `print(cur.execute("""
SELECT c.nome, p.valor
FROM pedidos p JOIN clientes c ON c.id = p.cliente_id
ORDER BY p.id""").fetchall())

# Saida real:
# [('Ana', 120.0), ('Ana', 30.0), ('Bia', 80.0), ('Caio', 45.5), ('Caio', 200.0), ('Caio', 10.0)]`
          ),
          sl(
            'JOIN com GROUP BY e HAVING',
            'Combinando tudo: total por estado, juntando pedidos e clientes. WHERE filtra LINHAS antes de agrupar; HAVING filtra GRUPOS depois de agregar (por isso pode usar SUM). Aqui, HAVING SUM(p.valor) > 100 mantém só os estados cujo total passa de 100. Dora (MG) não tem pedidos, então MG nem aparece no INNER JOIN. O resultado: SP tem 5 pedidos (de Ana e Caio) somando 405,5, e RJ, com apenas 80, é cortado pelo HAVING.',
            `print(cur.execute("""
SELECT c.estado, COUNT(*) AS qtd, SUM(p.valor) AS total
FROM pedidos p JOIN clientes c ON c.id = p.cliente_id
GROUP BY c.estado HAVING SUM(p.valor) > 100 ORDER BY total DESC""").fetchall())

# Saida real:
# [('SP', 5, 405.5)]`
          ),
          sl(
            'LEFT JOIN: mantendo quem não tem par',
            'O LEFT JOIN mantém TODAS as linhas da tabela da esquerda (aqui, clientes), mesmo sem par na direita; as colunas da direita vêm como NULL (ausente). Útil para achar "quem não tem": clientes sem pedidos. Filtrando com WHERE p.id IS NULL (IS NULL, não = NULL), sobram só os sem par. Resultado real: Dora, sem pedidos. Outros tipos de join existem, mas INNER e LEFT cobrem a maior parte do trabalho inicial.',
            `print(cur.execute("""
SELECT c.nome, p.valor FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id
WHERE p.id IS NULL""").fetchall())

# Saida real:
# [('Dora', None)]`
          ),
          sl(
            'Escala, joins e privacidade',
            'Em volumes enormes, joins e agrupamentos são as operações mais caras, porque exigem juntar dados que podem estar em máquinas diferentes; você verá isso na parte de processamento distribuído. Boas práticas desde já: filtre cedo (WHERE reduz linhas antes do join), junte por colunas indexadas ou de chaves bem definidas e selecione só as colunas necessárias. Em termos de privacidade, prefira entregar a analistas resultados agregados e, quando precisarem de nível individual, versões pseudonimizadas, nunca colunas como CPF ou e-mail sem necessidade.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual consulta devolve o total (soma) de valores de pedidos por cliente?', 'b', [
          'SELECT cliente_id, SUM(valor) FROM pedidos',
          'SELECT cliente_id, SUM(valor) FROM pedidos GROUP BY cliente_id',
          'SELECT cliente_id, valor FROM pedidos ORDER BY SUM(valor)',
          'SELECT COUNT(*) FROM clientes GROUP BY valor'
        ], 'GROUP BY cliente_id cria um grupo por cliente e SUM soma cada um. Sem GROUP BY, a coluna cliente_id fica sem sentido junto à agregação; as demais consultas não respondem à pergunta.'),
        mcq('q2', 'Qual é a diferença entre WHERE e HAVING?', 'b', [
          'São idênticos e podem ser trocados entre si nas consultas',
          'WHERE filtra linhas antes do agrupamento; HAVING filtra grupos depois de agregar',
          'WHERE ordena o resultado e HAVING limita a quantidade de linhas',
          'WHERE filtra grupos depois de agregar; HAVING filtra linhas antes do agrupamento'
        ], 'WHERE atua sobre linhas, antes de agrupar; HAVING atua sobre grupos, e por isso consegue usar funções como SUM. Não são idênticos e nenhum deles ordena ou limita.'),
        mcq('q3', 'Na junção de pedidos com clientes, Ana tem dois pedidos. Quantas linhas de resultado terá Ana num INNER JOIN simples?', 'a', [
          'Duas, uma por pedido',
          'Quatro, uma para cada combinação de colunas',
          'Uma, porque cada cliente aparece uma vez',
          'Zero linhas, pois joins removem clientes com mais de um pedido'
        ], 'Num relacionamento um-para-muitos, o lado "um" se repete para cada linha do lado "muitos": Ana aparece duas vezes. O join não remove clientes nem multiplica por colunas.'),
        fill('q4', 'Complete a cláusula que forma um grupo por estado.', `SELECT estado, COUNT(*) FROM clientes ___ BY estado`, ['group'], 'GROUP BY agrupa as linhas por valor da coluna indicada e permite aplicar COUNT, SUM e AVG a cada grupo.'),
        mcq('q5', 'Para listar clientes que não têm nenhum pedido, qual é a abordagem adequada?', 'd', [
          'INNER JOIN com ORDER BY valor DESC LIMIT 1',
          'SELECT COUNT(*) FROM pedidos GROUP BY cliente_id',
          'INNER JOIN de clientes com pedidos e filtro WHERE p.id IS NULL',
          'LEFT JOIN de clientes com pedidos e filtro WHERE p.id IS NULL'
        ], 'O LEFT JOIN mantém clientes sem par e o IS NULL isola os sem pedido. No INNER JOIN, quem não tem par já sumiu antes do filtro; as outras opções respondem a perguntas diferentes.'),
        mcq('q6', 'Um analista soma valor de pedidos depois de um JOIN que repetiu linhas de pedidos por causa de outra tabela com vários registros por pedido, e o total ficou inflado. Qual foi o erro?', 'c', [
          'O resultado está certo, pois um join dobra os valores da tabela de pedidos quando existe outra tabela ligada a ela por chave',
          'A função SUM só funciona em tabelas sem chaves primárias',
          'O join multiplicou as linhas de pedidos antes da soma; era preciso agregar antes ou checar a contagem de linhas',
          'O banco SQLite não consegue somar números com casas decimais'
        ], 'Um join um-para-muitos repete linhas e, se você soma depois, repete valores. A solução é agregar antes ou conferir as linhas. SUM funciona com chaves e decimais, e joins não dobram valores por definição.'),
        mcq('q7', 'Por que entregar a um analista o total por estado costuma ser preferível a entregar a lista de pedidos com nome e e-mail dos clientes?', 'c', [
          'Porque o total por estado ocupa mais espaço e por isso é mais seguro',
          'Porque listas com nomes não podem ser consultadas em SQL',
          'O agregado cumpre a necessidade da análise com menos exposição de dados pessoais',
          'Porque o agregado é completamente anônimo, mesmo quando o grupo tem uma pessoa só'
        ], 'Agregar reduz a exposição, atendendo à minimização; mas grupos muito pequenos ainda podem identificar alguém. Listas podem ser consultadas em SQL, e tamanho em disco não é critério de segurança.'),
        fill('q8', 'Complete a função que calcula a média de uma coluna.', `SELECT ___(valor) FROM pedidos`, ['avg'], 'AVG calcula a média aritmética dos valores da coluna; SUM soma e COUNT conta.')
      ]
    },
    {
      id: 'bdb-14-nosql-visao-geral',
      title: 'NoSQL: visão geral',
      goal: 'Conhecer as quatro famílias de bancos NoSQL (chave-valor, documento, coluna larga e grafo), seus usos típicos e como escolher pelo padrão de acesso.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é NoSQL',
            'NoSQL costuma ser lido como "not only SQL" (não apenas SQL): é um GUARDA-CHUVA para bancos de dados que não seguem o modelo de tabelas e junções do relacional. Não é uma tecnologia única, e sim várias famílias com ideias bem diferentes. Surgiram para atender necessidades que o relacional atendia mal em certos casos: volumes e taxas de gravação enormes, dados de forma variável, consultas muito específicas. Atenção ao erro comum: NoSQL não é "mais rápido" nem "mais moderno" por definição. Cada família troca algo (consultas flexíveis, junções, certas garantias) por outra vantagem. A escolha parte do PADRÃO DE ACESSO: como os dados serão lidos e gravados.'
          ),
          sl(
            'Chave-valor',
            'Num banco CHAVE-VALOR, cada item é um par: uma chave única e um valor (que o banco trata como um bloco opaco). A operação central é "dê-me o valor da chave X" ou "grave este valor na chave X", muito rápida e fácil de distribuir entre máquinas. Usos típicos: cache (guardar resultado pronto de uma consulta lenta), sessões de login, contadores. Limite: você só encontra pela chave; perguntas como "quais valores contêm tal coisa" não são o forte. Redis é um exemplo conhecido dessa família. Segurança: chaves de sessão são segredos; proteja o acesso ao banco com autenticação e rede privada.'
          ),
          sl(
            'Documento',
            'Num banco de DOCUMENTOS, cada registro é um documento semiestruturado (parecido com um JSON), agrupado em coleções, e cada documento pode ter campos diferentes (lição 5). Permite consultar por campos dentro do documento e guardar dados aninhados num só lugar, como um pedido com seus itens. Usos: catálogos de produtos com atributos variados, perfis, conteúdo. Limite: relacionar documentos diferentes (equivalente ao JOIN) é menos natural, e a flexibilidade pede disciplina para não virar bagunça. MongoDB é um exemplo conhecido.'
          ),
          sl(
            'Coluna larga e grafo',
            'COLUNA LARGA: dados organizados em linhas identificadas por chave, com muitas colunas que podem variar por linha, distribuídos entre muitas máquinas e otimizados para gravar muito e ler por chave; as consultas são planejadas em torno da chave. Usos: séries temporais, históricos enormes. Cassandra e HBase são exemplos. Atenção: não é o mesmo que armazenamento colunar de arquivos analíticos (lição 11), embora o nome se pareça. GRAFO: guarda NÓS (coisas, como pessoas) e ARESTAS (relações entre elas, como "é amigo de"), e é eficiente em perguntas que seguem conexões: recomendações, redes de amizade, detecção de fraude em redes de contas. Neo4j é um exemplo.'
          ),
          sl(
            'Simulação didática em Python puro',
            'Para sentir a diferença sem instalar nada, o código simula as ideias com estruturas do Python: um dicionário como chave-valor, uma lista de dicionários como documentos de formas diferentes, e um dicionário de listas como grafo, onde uma busca em largura acha "amigos até 2 saltos". É uma simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. Execução real:',
            `from collections import deque

# chave-valor: acesso direto pela chave
sessoes = {"sess:a1": {"usuario": 1}, "sess:b2": {"usuario": 2}}
print(sessoes["sess:a1"])

# documento: cada item tem sua propria forma
produtos = [
    {"id": 1, "nome": "caneta", "cores": ["azul", "preta"]},
    {"id": 2, "nome": "caderno", "paginas": 96},
]
print([p["nome"] for p in produtos if "paginas" in p])

# grafo: amigos de amigos (busca em largura, ate 2 saltos)
amigos = {"Ana": ["Bia", "Caio"], "Bia": ["Ana", "Dora"], "Caio": ["Ana"], "Dora": ["Bia", "Eva"], "Eva": ["Dora"]}
def ate_dois_saltos(origem):
    vistos, fila = {origem: 0}, deque([origem])
    while fila:
        atual = fila.popleft()
        if vistos[atual] == 2:
            continue
        for v in amigos[atual]:
            if v not in vistos:
                vistos[v] = vistos[atual] + 1
                fila.append(v)
    return sorted(vistos)
print(ate_dois_saltos("Ana"))

# Saida real:
# {'usuario': 1}
# ['caderno']
# ['Ana', 'Bia', 'Caio', 'Dora']`
          ),
          sl(
            'Como escolher e cuidados',
            'Pergunte: como vou ler? Só por chave (chave-valor); por campos de objetos de forma variável (documento); gravações gigantes com leitura por chave previsível (coluna larga); seguindo relações (grafo); ou análises com agregações e junções (relacional ou armazém analítico). Muitos sistemas usam VÁRIOS bancos, cada um para o que faz melhor. Também existem motores de busca de texto, como o Elasticsearch, voltados a pesquisar em texto. Cuidados: cada produto tem garantias e recursos próprios, que mudam entre versões (consulte a documentação do produto na versão em uso). Em segurança, bancos expostos à internet sem autenticação já foram causa de vazamentos: ative autenticação, criptografia, rede privada e permissões mínimas, independentemente do tipo.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um site guarda o resultado pronto de uma consulta lenta para reutilizá-lo por alguns minutos, sempre buscando pela chave. Qual família de banco se encaixa melhor?', 'd', [
          'Documento com junções entre coleções',
          'Grafo',
          'Armazém analítico colunar',
          'Chave-valor'
        ], 'Cache com acesso direto pela chave é o uso clássico do chave-valor. Grafo serve para relações, documento com junções e armazém colunar servem a outros padrões de acesso.'),
        mcq('q2', 'Uma rede social precisa responder "quais são os amigos de amigos de Ana, até dois saltos de distância?". Qual modelo é naturalmente adequado?', 'a', [
          'Grafo, que guarda nós e arestas e segue conexões com eficiência',
          'Chave-valor, pois toda pergunta se resolve com a chave',
          'Coluna larga, pois guarda séries temporais e responde melhor a perguntas sobre relações',
          'Documento, pois cada pessoa é obrigada a ser um único documento isolado'
        ], 'Perguntas que seguem relações são o ponto forte dos grafos. Chave-valor só acha por chave, documentos não são isolados por obrigação e coluna larga não se restringe a séries temporais.'),
        mcq('q3', 'Um catálogo tem produtos com atributos muito diferentes (alguns com cores, outros com número de páginas, outros com voltagem) e cada produto é lido com todos os seus campos. Qual família é mais natural?', 'd', [
          'Relacional estrito, pois o esquema fixo comporta variações sem alterar a tabela',
          'Chave-valor, pois permite consultar por campos internos do valor',
          'Grafo, pois produtos são relações entre pessoas',
          'Documento, pois cada item pode ter seus próprios campos'
        ], 'Documentos aceitam formas variáveis e consultas por campos internos. O chave-valor trata o valor como bloco opaco; grafo não é sobre isso e esquema fixo não acomoda variação sem mudar a tabela.'),
        fill('q4', 'Complete com a família em que cada registro é um par de chave única e valor.', `# Redis e um exemplo da familia ___-valor`, ['chave', 'chave-valor'], 'Na família chave-valor cada item é um par chave e valor; a busca é feita pela chave.'),
        mcq('q5', 'Uma equipe escolheu um banco NoSQL "porque NoSQL é mais rápido que SQL". Qual a melhor avaliação?', 'c', [
          'Está errada: bancos NoSQL só funcionam em máquina única e sem rede',
          'Está certa: bancos NoSQL são mais rápidos que bancos relacionais nas cargas de leitura e gravação de uma empresa, e por isso substituem o SQL',
          'A escolha deve partir do padrão de acesso; cada família troca consultas flexíveis ou garantias por outras vantagens',
          'Está certa: NoSQL dispensa o planejamento de como os dados serão consultados'
        ], 'NoSQL é um conjunto de famílias com trocas diferentes, e a escolha depende de como se lê e grava. Não é mais rápido em tudo, não dispensa planejamento e muitos são distribuídos.'),
        mcq('q6', 'Qual afirmação sobre "coluna larga" (Cassandra, HBase) e "armazenamento colunar" (Parquet) está correta?', 'c', [
          'Coluna larga é o formato de arquivo e colunar é o modelo de banco',
          'São o mesmo conceito com nomes diferentes e servem às mesmas cargas',
          'São coisas diferentes: coluna larga é um modelo de banco distribuído; colunar é um layout de arquivos analíticos',
          'Um dos dois não pode guardar dados numéricos e por isso só serve para texto, enquanto o outro guarda números, datas e textos juntos'
        ], 'Os nomes se parecem, mas coluna larga descreve um modelo de banco para gravação e leitura por chave em escala, enquanto colunar descreve o layout de arquivos para análises. Ambos guardam números.'),
        mcq('q7', 'Uma empresa deixa um banco NoSQL acessível pela internet, sem senha, "só para testes". Qual risco é o mais importante?', 'd', [
          'Risco baixo, pois bancos NoSQL criptografam o conteúdo e exigem credenciais por padrão em instalações novas',
          'O banco deixará de aceitar gravações pela falta de senha',
          'O banco ficará mais lento, mas os dados continuarão protegidos pela marca do produto',
          'Qualquer pessoa pode ler, alterar ou apagar os dados, inclusive dados pessoais, causando incidente'
        ], 'Bancos expostos e sem autenticação permitem acesso indevido; ative autenticação, criptografia, rede privada e permissões mínimas. O comportamento de segurança padrão varia por produto e versão, então não dá para presumir proteção.'),
        fill('q8', 'Complete com os dois elementos que um grafo guarda: nós e relações entre eles.', `# Um grafo guarda nos e ___ (as relacoes entre os nos).`, ['arestas', 'aresta', 'relações', 'relacoes', 'edges'], 'Um grafo é formado por nós (as coisas) e arestas (as relações entre elas), como pessoas e a relação de amizade.')
      ]
    },
    {
      id: 'bdb-15-oltp-e-olap',
      title: 'OLTP e OLAP',
      goal: 'Diferenciar cargas transacionais (OLTP) de analíticas (OLAP), entender o conceito de transação e por que separar os dois ambientes.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Dois jeitos de usar dados',
            'Dados são usados de dois modos muito diferentes. OLTP (Online Transaction Processing, processamento transacional online) é o dia a dia da aplicação: registrar uma compra, atualizar um saldo, cadastrar um cliente. OLAP (Online Analytical Processing, processamento analítico online) é a análise: qual foi o faturamento por região nos últimos cinco anos? quais produtos têm queda de vendas? A diferença está na forma da carga de trabalho, e isso muda como o banco deve ser organizado e em que máquinas deve rodar.'
          ),
          sl(
            'Carga OLTP',
            'No OLTP há MUITAS operações PEQUENAS e rápidas, cada uma lendo ou gravando poucos registros (um pedido, um saldo), vindas de muitos usuários ao mesmo tempo. Prioridades: resposta em instantes, consistência (o saldo precisa estar certo) e disponibilidade (o site não pode parar). Os dados costumam ser os atuais, organizados em tabelas relacionais com poucas redundâncias, em armazenamento por linha (lição 11). A medida de sucesso é quantas transações por segundo o sistema aguenta com segurança.'
          ),
          sl(
            'Carga OLAP',
            'No OLAP há POUCAS consultas PESADAS, cada uma lendo milhões ou bilhões de linhas para agregar (somar, contar, médias), muitas vezes sobre histórico de anos. Prioridades: ler muito dado depressa, mesmo que cada consulta leve segundos ou minutos. Os dados costumam ser organizados para leitura (com redundância planejada, menos tabelas para juntar) e armazenados por coluna (lição 11). Quase não há gravações pequenas e pontuais: os dados chegam em cargas (lotes) planejadas. A medida de sucesso é o tempo de resposta das análises.'
          ),
          sl(
            'Transação: tudo ou nada',
            'Uma TRANSAÇÃO é um conjunto de operações tratado como uma unidade: ou todas acontecem, ou nenhuma. Exemplo clássico: transferir dinheiro tem dois passos (somar na conta destino e subtrair da origem); se o segundo falhar depois do primeiro, o dinheiro apareceria do nada. Com transação, a falha desfaz tudo (ROLLBACK). Esta propriedade de tudo-ou-nada (atomicidade) é parte das garantias chamadas ACID, típicas de bancos relacionais. O código abaixo, executado de verdade em SQLite, tenta duas transferências: uma válida e outra que viola a regra de saldo não negativo, e mostra que a segunda é totalmente desfeita, inclusive o crédito já feito no destino.',
            `import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE contas (id INTEGER PRIMARY KEY, saldo REAL NOT NULL CHECK (saldo >= 0))")
con.executemany("INSERT INTO contas VALUES (?, ?)", [(1, 100.0), (2, 50.0)])
con.commit()

def transferir(origem, destino, valor):
    try:
        with con:  # abre a transacao: confirma no fim ou desfaz se houver erro
            con.execute("UPDATE contas SET saldo = saldo + ? WHERE id = ?", (valor, destino))
            con.execute("UPDATE contas SET saldo = saldo - ? WHERE id = ?", (valor, origem))
        print("ok")
    except sqlite3.IntegrityError:
        print("transferencia desfeita")

transferir(1, 2, 30.0)
print(con.execute("SELECT id, saldo FROM contas ORDER BY id").fetchall())
transferir(1, 2, 500.0)
print(con.execute("SELECT id, saldo FROM contas ORDER BY id").fetchall())

# Saida real:
# ok
# [(1, 70.0), (2, 80.0)]
# transferencia desfeita
# [(1, 70.0), (2, 80.0)]`
          ),
          sl(
            'Por que separar OLTP e OLAP',
            'Rodar análises pesadas no mesmo banco que atende a aplicação cria problemas: uma consulta que lê bilhões de linhas disputa disco e CPU com as transações, e o site fica lento ou trava. Além disso, os dois modelos pedem organizações diferentes (por linha x por coluna, normalizado x pensado para leitura) e o analítico precisa guardar histórico de anos, enquanto o transacional foca no estado atual. A solução comum é SEPARAR: o OLTP segue atendendo a aplicação, e uma cópia dos dados, transformada, é levada para um ambiente analítico, o data warehouse (armazém de dados, tema de lições futuras). O processo que extrai, transforma e carrega é chamado ETL (Extract, Transform, Load).'
          ),
          sl(
            'Segurança e privacidade na separação',
            'Separar ambientes também ajuda na proteção. O ambiente analítico raramente precisa de CPF, e-mail ou endereço completos: durante o ETL é possível mascarar, pseudonimizar ou remover esses campos, de modo que analistas trabalhem sem expor dados pessoais. Pseudonimizar (trocar o identificador por um código) reduz o risco, mas NÃO é anonimizar: com informações adicionais, ainda é possível reidentificar. Aplique também acesso por papéis (analistas leem só o que precisam), registro de quem consultou o quê (auditoria) e retenção definida: o histórico longo do analítico não pode virar depósito eterno de dados pessoais.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Registrar a compra de um cliente e atualizar o estoque de um produto, com milhares de usuários fazendo o mesmo ao mesmo tempo, é típico de qual carga?', 'a', [
          'OLTP: muitas operações pequenas e rápidas sobre poucos registros',
          'Nenhuma das duas, pois compras são operações de negócio e não operações que envolvem dados no banco',
          'OLAP, pois toda operação com dinheiro é analítica',
          'OLAP: poucas consultas pesadas que leem bilhões de linhas'
        ], 'Muitas operações pequenas e pontuais, com resposta rápida, são OLTP. A análise de muitos registros é OLAP, e compras são, sim, operações com dados.'),
        mcq('q2', 'Uma diretora quer saber o faturamento por região nos últimos cinco anos, somando milhões de pedidos. Que carga é essa?', 'c', [
          'Nenhuma, pois somas de milhões de registros são inviáveis em bancos',
          'OLTP: operação transacional que grava um único registro',
          'OLAP: consulta analítica que agrega muitos registros históricos',
          'OLTP, pois uma consulta que usa SQL é transacional por definição'
        ], 'Agregar histórico grande é a carga analítica típica. Usar SQL não define OLTP e somas grandes são rotina em OLAP.'),
        mcq('q3', 'O que significa o princípio de tudo-ou-nada (atomicidade) de uma transação?', 'b', [
          'Cada operação é sempre confirmada individualmente, mesmo que outras falhem',
          'Ou todas as operações do conjunto são confirmadas, ou nenhuma delas vale',
          'A transação só aceita uma única operação por vez',
          'O banco confirma as operações que terminarem primeiro e descarta o restante do conjunto'
        ], 'Atomicidade trata o conjunto como uma unidade: confirmar tudo ou desfazer tudo. Confirmar parcialmente quebraria a consistência, e transações podem ter várias operações.'),
        fill('q4', 'Complete com a sigla da carga analítica.', `# OLTP = processamento transacional online
# ___ = processamento analitico online`, ['olap'], 'OLAP (Online Analytical Processing) é a carga analítica: poucas consultas pesadas sobre muitos dados.'),
        mcq('q5', 'Na transferência da lição, o crédito no destino já tinha sido executado quando o débito na origem falhou. O que aconteceu com o crédito?', 'b', [
          'Foi dobrado para compensar a falha do débito',
          'Foi desfeito junto, pois a transação inteira sofreu rollback',
          'Foi mantido, mas marcado como suspeito no banco',
          'Foi mantido, deixando o destino com dinheiro a mais'
        ], 'Como as duas operações formam uma transação, a falha desfaz tudo e os saldos voltam ao estado anterior. Manter ou dobrar o crédito quebraria a consistência.'),
        mcq('q6', 'Uma equipe roda relatórios que leem anos de histórico diretamente no banco que atende o site, e o site começa a ficar lento nos horários dos relatórios. Qual é a solução mais comum?', 'c', [
          'Apagar o histórico antigo do banco para que ele deixe de existir',
          'Pedir que os usuários do site acessem menos no horário do relatório',
          'Levar uma cópia transformada dos dados para um ambiente analítico separado',
          'Trocar todas as tabelas por arquivos de texto lidos pelo site'
        ], 'Separar a carga analítica da transacional evita a disputa por recursos. Restringir usuários, apagar histórico e usar arquivos de texto não resolvem a causa.'),
        mcq('q7', 'Ao levar dados do ambiente transacional para o analítico, o time substitui o CPF de cada cliente por um código derivado, mantendo a possibilidade de ligar registros do mesmo cliente. Qual a avaliação correta?', 'a', [
          'É pseudonimização: reduz o risco, mas não é anonimização, pois com informação adicional ainda é possível reidentificar',
          'É criptografia em trânsito, pois o código protege o dado enquanto viaja pela rede',
          'É anonimização completa, pois o CPF original deixou de aparecer nas tabelas e o código gerado não permite ligar os registros de volta a uma pessoa',
          'Não muda nada em risco, pois o código é equivalente ao CPF'
        ], 'Trocar o identificador por um código é pseudonimizar: protege, mas ainda é reversível ou ligável com informação extra. Não é anonimização completa nem criptografia em trânsito, e reduz o risco em relação ao CPF.'),
        fill('q8', 'Complete com a sigla do processo de extrair, transformar e carregar dados para o ambiente analítico.', `# O processo que leva dados do OLTP para o ambiente analitico
# (Extract, Transform, Load) e chamado de ___`, ['etl'], 'ETL (extrair, transformar, carregar) leva dados do ambiente transacional para o analítico, e é o momento ideal para mascarar ou pseudonimizar dados pessoais.')
      ]
    },
    {
      id: 'bdb-16-data-warehouse',
      title: 'Data warehouse',
      goal: 'Entender o que é um data warehouse, por que ele é separado do banco operacional e como o esquema estrela organiza fatos e dimensões.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é um data warehouse',
            'Um data warehouse (em português, "armazém de dados") é um repositório central que reúne dados de várias fontes, guarda o histórico e os organiza para responder perguntas de análise: quanto vendemos por mês, qual categoria cresceu, qual região vende menos. Ele é o lugar onde a empresa olha para o negócio como um todo, em vez de olhar uma operação de cada vez. Lembre da lição de OLTP x OLAP: o banco do dia a dia (OLTP) registra cada compra; o warehouse (OLAP) responde perguntas sobre milhares ou milhões de compras juntas.'
          ),
          sl(
            'Por que separar do banco operacional',
            'Rodar uma consulta pesada de análise no mesmo banco que atende os clientes é como parar o caixa de um mercado para contar todo o estoque: as vendas ficam lentas. Por isso se copia o dado para outro lugar, pensado para leitura e agregação. As características clássicas do warehouse são quatro: ele é integrado (junta fontes diferentes com um padrão único), guarda histórico (não só o valor atual), é estável (os registros carregados não são editados a cada transação) e é organizado por assunto (vendas, clientes, estoque). Erro comum: achar que o warehouse substitui o banco operacional. Ele não substitui: depende dele como fonte.'
          ),
          sl(
            'Esquema estrela: fato e dimensão',
            'A forma mais usada de organizar tabelas num warehouse é o esquema estrela. A tabela FATO guarda os eventos medidos, com números que se somam ou se contam: quantidade vendida, valor. As tabelas DIMENSÃO guardam o contexto que descreve o evento: qual produto (nome, categoria), em que data (mês, ano), em qual loja. A fato aponta para cada dimensão por uma chave (um identificador, como produto_id). No desenho, a fato fica no centro e as dimensões em volta, como pontas de uma estrela. Para filtrar e agrupar, o analista junta (JOIN) a fato com as dimensões, como você viu na lição de SQL e joins.'
          ),
          sl(
            'Esquema estrela em SQL (executado)',
            'O código cria três tabelas em um SQLite temporário (uma fato e duas dimensões), insere dados fictícios e faz a pergunta típica de um warehouse: total vendido por categoria e por mês. Cada JOIN liga a fato a uma dimensão pela chave, o GROUP BY agrupa e o SUM soma o valor. A categoria e o mês vêm das dimensões; o valor vem da fato.',
            `import sqlite3
con = sqlite3.connect(':memory:')
con.executescript("""
CREATE TABLE dim_produto (id INTEGER PRIMARY KEY, nome TEXT, categoria TEXT);
CREATE TABLE dim_data (id INTEGER PRIMARY KEY, mes TEXT);
CREATE TABLE fato_vendas (produto_id INTEGER, data_id INTEGER, quantidade INTEGER, valor REAL);
INSERT INTO dim_produto VALUES (1,'Caneta','Papelaria'),(2,'Caderno','Papelaria'),(3,'Mouse','Informatica');
INSERT INTO dim_data VALUES (1,'2025-01'),(2,'2025-02');
INSERT INTO fato_vendas VALUES (1,1,10,20.0),(2,1,5,75.0),(3,1,2,80.0),(1,2,20,40.0),(3,2,4,160.0);
""")
sql = """
SELECT p.categoria, d.mes, SUM(f.valor) AS total
FROM fato_vendas f
JOIN dim_produto p ON p.id = f.produto_id
JOIN dim_data d ON d.id = f.data_id
GROUP BY p.categoria, d.mes
ORDER BY p.categoria, d.mes
"""
for linha in con.execute(sql):
    print(linha)

# Saída (executada):
# ('Informatica', '2025-01', 80.0)
# ('Informatica', '2025-02', 160.0)
# ('Papelaria', '2025-01', 95.0)
# ('Papelaria', '2025-02', 40.0)`
          ),
          sl(
            'Como o dado chega e por que guardar histórico',
            'O warehouse é abastecido por um processo chamado ETL (você verá na próxima aula): os dados são extraídos das fontes, limpos e carregados. Normalmente a carga acontece em horários combinados, e cada carga acrescenta novos registros em vez de apagar os antigos. É esse acúmulo que permite comparar este mês com o mesmo mês do ano passado. Guardar histórico, porém, tem custo e responsabilidade: quanto mais tempo e mais colunas você guarda, mais dado você precisa proteger.'
          ),
          sl(
            'Privacidade e segurança no warehouse',
            'Um warehouse junta dados de muitas áreas e por isso é um alvo valioso. Boas práticas: minimização (carregar só as colunas que a análise realmente precisa; para análise de vendas, não é preciso o CPF), pseudonimização (trocar o identificador por um código; atenção, isso NÃO é anonimizar, pois quem tem a chave de correspondência consegue reidentificar), controle de acesso por tabela e por coluna (o analista de vendas não precisa ver colunas sensíveis), criptografia em repouso e em trânsito, registro de quem consultou o quê (auditoria) e uma política de retenção que define quando o histórico é eliminado. A LGPD (Lei 13.709/2018) trata de finalidade e necessidade no uso de dados pessoais; este curso dá só uma visão geral e não substitui orientação jurídica.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual alternativa descreve melhor um data warehouse?', 'b', [
          'Banco de dados do aplicativo, otimizado para gravar rapidamente cada compra individual feita por um cliente',
          'Repositório central que integra dados históricos de várias fontes, organizado para consultas analíticas',
          'Pasta com arquivos brutos em qualquer formato, guardados sem estrutura definida para uso futuro incerto',
          'Cópia de segurança do banco operacional, usada para restaurar o sistema depois de uma falha de hardware'
        ], 'O warehouse integra fontes, guarda histórico e é desenhado para análise. Gravar compras individuais rapidamente é o papel do banco operacional (OLTP); arquivos brutos sem estrutura lembram um lago de dados; e um backup serve para restaurar, não para análise.'),
        mcq('q2', 'Na tabela fato_vendas aparecem produto_id, data_id, quantidade e valor. Qual é o papel dela no esquema estrela?', 'd', [
          'Descrever os atributos dos produtos, como nome e categoria, que servem para filtrar e agrupar os relatórios por assunto',
          'Registrar o catálogo de tabelas do warehouse e definir quem pode acessar cada uma delas',
          'Armazenar uma cópia temporária do resultado da última consulta feita pelo analista de dados',
          'Guardar os eventos medidos, com números como quantidade e valor, apontando para as dimensões por chaves'
        ], 'A fato contém as medidas do evento e as chaves das dimensões. Nome e categoria do produto ficam na dimensão; catálogo e permissões são outra coisa (metadados e controle de acesso); e guardar resultado de consulta seria cache, não o papel da fato.'),
        mcq('q3', 'Uma rede de lojas quer comparar, mês a mês e ao longo de vários anos, as vendas da loja online e das lojas físicas, que usam sistemas diferentes. O que resolve melhor?', 'd', [
          'Rodar as consultas direto nos dois bancos operacionais, cada um com seu próprio formato, no horário de maior movimento',
          'Apagar o histórico antigo de cada sistema para que as consultas fiquem mais simples e rápidas',
          'Pedir que cada loja envie uma planilha por e-mail e somar os valores manualmente a cada semana',
          'Carregar os dados dos dois sistemas num warehouse, com histórico e esquema comum'
        ], 'O warehouse integra as duas fontes num padrão único e guarda o histórico necessário. Consultar os bancos operacionais em horário de pico prejudica quem está vendendo; apagar histórico impede a comparação ao longo dos anos; planilhas manuais não escalam e geram erros.'),
        fill('q4', 'Complete a junção que liga a tabela fato à dimensão de produto.', `SELECT SUM(f.valor)
FROM fato_vendas f
JOIN dim_produto p ON p.id = f.___`, ['produto_id'], 'A fato guarda o identificador do produto na coluna produto_id, que casa com o id da dimensão dim_produto.'),
        mcq('q5', 'Por que as consultas analíticas pesadas costumam rodar no warehouse e não no banco do sistema de vendas?', 'b', [
          'Porque o banco operacional não aceita GROUP BY nem SUM, comandos que só existem em bancos de warehouse',
          'Para não disputar recursos com as transações do dia a dia, e porque o warehouse tem um modelo pensado para ler e agregar muitos registros',
          'Porque o warehouse mantém os dados do dia atual e descarta o histórico, o que deixa as consultas instantâneas',
          'Porque o warehouse dispensa esquema e junções, então qualquer pergunta vira uma consulta trivial'
        ], 'A separação protege o desempenho das transações e permite um desenho voltado à análise. Bancos operacionais aceitam GROUP BY e SUM normalmente; o warehouse guarda histórico, não só o dia atual; e ele usa esquema e junções, como no esquema estrela.'),
        mcq('q6', 'A equipe quer carregar o CPF completo dos clientes no warehouse "para o caso de precisar depois". Qual postura segue a minimização de dados?', 'a', [
          'Carregar só o necessário para as análises, usando um identificador pseudonimizado e restringindo o acesso a colunas sensíveis',
          'Carregar tudo que existir, porque guardar mais dados não prejudica ninguém e a finalidade pode ser definida depois',
          'Carregar o CPF em texto aberto, já que o warehouse está na rede interna e isso basta como proteção',
          'Converter o CPF para letras maiúsculas, o que o anonimiza de forma definitiva e permite guardá-lo sem limites'
        ], 'Minimização significa coletar e manter só o que a finalidade exige, protegendo o restante. "Guardar para depois" amplia o risco sem finalidade; a rede interna não substitui controle de acesso e criptografia; e mudar caixa de letras não anonimiza nada.'),
        mcq('q7', 'Em um esquema estrela, onde fica o atributo "categoria" de um produto?', 'c', [
          'Na tabela fato, repetida em cada venda junto com os números medidos',
          'Fora do esquema: ela é calculada no momento em que o arquivo é lido pelo analista',
          'Na dimensão de produto, usada para filtrar e agrupar os fatos',
          'No registro de execução do processo que carregou os dados, junto com a data da carga'
        ], 'Atributos descritivos pertencem às dimensões, e é por elas que se filtra e agrupa. A fato guarda medidas e chaves, não textos descritivos repetidos; categoria é um dado do cadastro, não algo calculado na leitura; e o log de carga não é fonte de atributos de negócio.'),
        fill('q8', 'Complete o nome da tabela que guarda o contexto (produto, data, loja) usado para filtrar e agrupar.', `fato      = números medidos (quantidade, valor)
___ = contexto para filtrar e agrupar (produto, data)`, ['dimensão', 'dimensao', 'dimension', 'dimensões', 'dimensoes'], 'A tabela de contexto é a dimensão; a fato guarda as medidas.')
      ]
    },
    {
      id: 'bdb-17-data-lake-e-lakehouse',
      title: 'Data lake e lakehouse',
      goal: 'Entender o que é um data lake, o que significa esquema na leitura, o risco do pântano de dados e como o lakehouse tenta unir lago e warehouse.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é um data lake',
            'Um data lake ("lago de dados") é um lugar de armazenamento barato e muito grande onde os dados são guardados do jeito que chegaram, em qualquer formato: tabelas, CSV, JSON, logs, imagens, áudio. Normalmente é construído sobre armazenamento de objetos (estilo S3) ou sobre um sistema de arquivos distribuído. A ideia é "guarde primeiro, decida depois": você não precisa saber hoje quais perguntas fará amanhã. Erro comum: achar que lago é só um nome diferente para warehouse; os dois resolvem problemas diferentes.'
          ),
          sl(
            'Esquema na escrita x esquema na leitura',
            'Esquema é a descrição da estrutura dos dados: quais colunas existem e de que tipo. Num warehouse o esquema é definido ANTES de gravar (schema-on-write): dado fora do formato é rejeitado ou corrigido na carga. Num lake o esquema é aplicado só NA HORA DE LER (schema-on-read): o dado é gravado cru e quem consulta decide como interpretá-lo. A vantagem é flexibilidade e carga rápida; o custo é que cada leitor precisa lidar com campos faltando ou inconsistentes, como no exemplo a seguir.'
          ),
          sl(
            'Esquema na leitura (executado)',
            'O código simula um lago minúsculo: três linhas em formato JSON (cada linha é um registro, com chaves e valores) guardadas como vieram, cada uma com campos diferentes. Na hora de ler, json.loads transforma o texto em dicionário, e d.get("idade", "sem idade") devolve um valor padrão quando o campo não existe, em vez de dar erro. Quem lê decide o que fazer com o dado que falta.',
            `import json

# "Lago" didático: linhas JSON guardadas como vieram (fictícias), cada uma com campos diferentes
bruto = [
    '{"id": 1, "nome": "Ana", "idade": 30}',
    '{"id": 2, "nome": "Bruno"}',
    '{"id": 3, "nome": "Carla", "cidade": "SP"}',
]

# Esquema na leitura: quem lê decide quais campos quer e o que fazer se faltar
for linha in bruto:
    d = json.loads(linha)
    print(d["id"], d["nome"], d.get("idade", "sem idade"))

# Saída (executada):
# 1 Ana 30
# 2 Bruno sem idade
# 3 Carla sem idade`
          ),
          sl(
            'Warehouse x lake, lado a lado',
            'Warehouse: dado estruturado e tratado, esquema definido antes de gravar, ótimo para relatórios confiáveis e consultas SQL, mais caro por volume e mais rígido. Lake: dado de qualquer formato, esquema aplicado na leitura, armazenamento barato e adequado a grandes volumes e a dados não estruturados, porém exige mais disciplina para ser confiável. Muitas empresas usam os dois: o lago recebe tudo bruto, e uma parte tratada alimenta o warehouse.'
          ),
          sl(
            'O perigo do pântano de dados',
            'Sem organização, um lago vira um "data swamp" (pântano de dados): ninguém sabe o que há ali, quem é o dono de cada conjunto, se o dado está atualizado ou se pode ser usado. Para evitar o pântano: um catálogo que descreve cada conjunto (você verá na última aula do módulo), responsáveis definidos, regras de qualidade, nomes e pastas padronizados e uma política de retenção. Um lago sem isso acumula custo e risco, não valor.'
          ),
          sl(
            'Lakehouse: lago com cara de warehouse',
            'O lakehouse tenta juntar o melhor dos dois mundos: continua guardando arquivos baratos no lago, mas coloca por cima uma camada de tabela que adiciona esquema, transações (ou seja, uma gravação acontece por inteiro ou não acontece) e histórico de versões. Formatos de tabela como Delta Lake, Iceberg e Hudi seguem essa ideia. Assim o mesmo dado serve a relatórios SQL e a análises mais livres. Detalhes de cada produto mudam: confira a documentação do produto na versão em uso; o conceito é a camada de tabela sobre arquivos.'
          ),
          sl(
            'Privacidade e segurança no lago',
            'Um lago guarda dado CRU, e dado cru costuma conter dado pessoal sem nenhum tratamento. Cuidados: separar o lago em zonas (bruta, tratada, pronta para uso) com acesso mais restrito na bruta; criptografar em repouso e em trânsito; mascarar ou pseudonimizar ao passar para zonas de consumo (pseudonimizar NÃO é anonimizar); manter logs sem dados pessoais. Um desafio real: arquivos de lago costumam ser imutáveis, ou seja, não se edita uma linha dentro deles. Para atender a um pedido de eliminação de dados é preciso reescrever os arquivos afetados, e por isso se planeja a retenção e a organização (por exemplo por data) desde o início. Formatos de tabela do lakehouse ajudam com operações de apagar, conforme a documentação do produto na versão em uso.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual característica define um data lake?', 'd', [
          'Exigir que os dados passem por limpeza e tenham colunas e tipos definidos antes de serem gravados no repositório',
          'Servir exclusivamente ao registro rápido de transações individuais, como compras e pagamentos',
          'Armazenar dados de um único assunto, numa única tabela, para evitar junções',
          'Guardar dados em qualquer formato, do jeito que chegaram, aplicando o esquema só na hora de ler'
        ], 'O lake aceita o dado cru e deixa a interpretação para a leitura. Exigir esquema antes de gravar descreve o warehouse; registrar transações é papel do OLTP; e um lago não se limita a um assunto nem a uma tabela.'),
        mcq('q2', 'No exemplo executado, a linha do usuário "Bruno" não tem o campo idade e o programa mostrou "sem idade". O que isso ilustra?', 'c', [
          'Esquema na escrita: a carga rejeitou a linha de Bruno por falta de um campo obrigatório',
          'Um erro de transação: a gravação de Bruno foi interrompida no meio e deixou o registro incompleto',
          'Esquema na leitura: o dado foi gravado cru e quem lê decide como tratar campos ausentes',
          'Uma falha de replicação: a idade existia em outra cópia que ainda não foi sincronizada'
        ], 'Nenhuma rejeição aconteceu: a linha foi guardada como veio, e o leitor usou um valor padrão. Isso é esquema na leitura. Rejeição na carga seria esquema na escrita; e o exemplo não envolve transação interrompida nem réplicas.'),
        mcq('q3', 'Uma empresa despeja todos os arquivos num lago, sem catálogo, sem donos e sem padrão de nomes. Meses depois ninguém confia no que está lá. O que aconteceu?', 'a', [
          'O lago virou um pântano de dados, por falta de organização, responsáveis e descrição dos conjuntos',
          'O lago foi convertido em lakehouse, que por definição apaga os conjuntos de dados que não têm dono registrado',
          'O lago foi substituído automaticamente por um warehouse, que reorganiza tudo sozinho',
          'Houve uma falha de hardware nos discos, que corrompeu os arquivos mais antigos'
        ], 'Sem catálogo, donos e padrões, o lago acumula dados sem valor nem confiança: é o pântano de dados. Lakehouse não apaga nada por conta própria, nenhum warehouse surge sozinho e o problema descrito é de gestão, não de disco.'),
        fill('q4', 'Complete: gravar o dado cru e só interpretá-lo ao ler se chama schema-on-___.', `schema-on-___  ->  esquema aplicado na hora da leitura`, ['read', 'leitura'], 'Schema-on-read é o esquema aplicado na leitura, típico do lake; schema-on-write é o do warehouse.'),
        mcq('q5', 'O que o lakehouse acrescenta ao lago tradicional?', 'b', [
          'Um novo tipo de disco, que torna os arquivos do lago mais rápidos que a memória',
          'Uma camada de tabela sobre os arquivos, com esquema, transações e histórico de versões',
          'A obrigação de converter os arquivos para CSV antes de guardá-los',
          'A substituição completa do SQL por uma linguagem exclusiva de cada fabricante'
        ], 'O lakehouse mantém arquivos baratos e adiciona uma camada de tabela com esquema e transações. Não é um hardware novo, não exige CSV e continua permitindo consultas em SQL.'),
        mcq('q6', 'Um cliente pede a eliminação dos seus dados, que estão em arquivos imutáveis de um lago, organizados por data. Qual abordagem é mais adequada?', 'd', [
          'Editar a linha diretamente dentro do arquivo, já que lagos permitem alterar um registro isolado a qualquer momento',
          'Renomear o arquivo para esconder o nome do cliente, o que equivale a eliminar o dado',
          'Aguardar que o lago apague os dados antigos por conta própria, sem definir regra de retenção',
          'Localizar os arquivos que contêm o cliente e reescrevê-los sem os registros dele, planejando retenção e organização desde o início'
        ], 'Como os arquivos são imutáveis, a eliminação exige reescrever os arquivos afetados; planejar a organização e a retenção facilita esse trabalho. Editar uma linha isolada não é o modelo de arquivo imutável, renomear não apaga o conteúdo e o lago não decide a retenção sozinho.'),
        mcq('q7', 'Qual prática reduz o risco de privacidade na zona bruta de um lago?', 'b', [
          'Deixar a zona bruta aberta a toda a empresa para facilitar a descoberta de dados',
          'Restringir o acesso à zona bruta, criptografar os dados e entregar aos analistas só versões tratadas e pseudonimizadas',
          'Guardar cópias extras dos dados pessoais em pastas individuais de cada analista, para que cada um trabalhe sem depender de permissões',
          'Registrar os valores completos dos dados pessoais nos logs, para facilitar a investigação de erros'
        ], 'Dado cru deve ter acesso restrito, criptografia e entrega tratada. Abrir o acesso, multiplicar cópias e escrever dado pessoal em logs ampliam a exposição.'),
        fill('q8', 'Complete o nome dado ao lago desorganizado, que acumula dados sem dono nem catálogo.', `lago sem catálogo, sem donos e sem padrões = data ___`, ['swamp', 'pântano', 'pantano'], 'Data swamp, ou pântano de dados, é o lago desorganizado em que ninguém confia nem encontra nada.')
      ]
    },
    {
      id: 'bdb-18-etl-e-elt',
      title: 'ETL e ELT',
      goal: 'Entender as três etapas do ETL, a diferença para o ELT e como tratar linhas inválidas e dados pessoais durante a transformação.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é ETL',
            'ETL são as iniciais de Extract (extrair), Transform (transformar) e Load (carregar), os três passos de levar dado da origem ao destino analítico. EXTRAIR é ler os dados das fontes (um banco, um CSV, uma API). TRANSFORMAR é deixá-los utilizáveis: limpar, converter tipos (texto "10.5" vira número), padronizar, juntar, descartar o que é inválido. CARREGAR é gravar o resultado no destino, como um warehouse. ETL é o que abastece os repositórios da lição anterior.'
          ),
          sl(
            'Transformar: o que acontece de fato',
            'Transformações comuns: remover espaços extras (" Ana " vira "Ana"), converter tipos, padronizar formatos de data, tratar valores vazios, remover duplicados, calcular colunas novas e validar regras ("valor não pode ser texto"). Linhas que não passam na validação não devem sumir em silêncio: guarde-as à parte (rejeitadas) com o motivo, para que alguém investigue. Erro comum: ignorar erros e carregar dado ruim, o que contamina todos os relatórios dali em diante.'
          ),
          sl(
            'Um mini ETL em Python (executado)',
            'O código faz as três etapas com dados fictícios. EXTRACT: csv.DictReader lê o texto CSV e entrega cada linha como dicionário. TRANSFORM: strip() tira espaços, float() converte o valor (se falhar, a linha vai para "rejeitadas" com o motivo), e linhas sem nome também são rejeitadas. LOAD: executemany grava as linhas limpas numa tabela SQLite usando ? como parâmetro (consulta parametrizada, nunca montada por concatenação de texto). Repare que o registro de rejeitadas guarda só o id, não o nome nem outros dados pessoais.',
            `import csv, io, sqlite3

# EXTRACT: dados fictícios em CSV (texto)
bruto = """id,nome,valor,data
1, Ana ,10.50,2025-01-03
2,Bruno,abc,2025-01-04
3,Carla,20.00,2025-01-05
4,  ,15.00,2025-01-05
"""
linhas = list(csv.DictReader(io.StringIO(bruto)))
print('extraidas:', len(linhas))

# TRANSFORM: limpar, converter tipos, descartar inválidas
limpas, rejeitadas = [], []
for l in linhas:
    nome = l['nome'].strip()
    try:
        valor = float(l['valor'])
    except ValueError:
        rejeitadas.append((l['id'], 'valor invalido'))
        continue
    if not nome:
        rejeitadas.append((l['id'], 'nome vazio'))
        continue
    limpas.append((int(l['id']), nome, valor, l['data']))
print('limpas:', limpas)
print('rejeitadas:', rejeitadas)

# LOAD: gravar no destino (SQLite em memória)
con = sqlite3.connect(':memory:')
con.execute('CREATE TABLE vendas (id INTEGER PRIMARY KEY, nome TEXT, valor REAL, data TEXT)')
con.executemany('INSERT INTO vendas VALUES (?, ?, ?, ?)', limpas)
print('total carregado:', con.execute('SELECT COUNT(*), SUM(valor) FROM vendas').fetchone())

# Saída (executada):
# extraidas: 4
# limpas: [(1, 'Ana', 10.5, '2025-01-03'), (3, 'Carla', 20.0, '2025-01-05')]
# rejeitadas: [('2', 'valor invalido'), ('4', 'nome vazio')]
# total carregado: (2, 30.5)`
          ),
          sl(
            'ELT: carregar antes de transformar',
            'No ELT a ordem muda: extrai, CARREGA o dado cru no destino e só depois transforma, usando o poder de processamento do próprio destino (por exemplo, com SQL dentro de um data warehouse em nuvem ou de um lakehouse). Vantagens: a carga é rápida, o dado cru fica guardado e pode ser reprocessado se a regra de negócio mudar. Custos: o destino passa a guardar dado cru, que pode conter dado pessoal sem tratamento; e a transformação consome recursos do destino. ETL e ELT não são certo e errado: a escolha depende do volume, do destino e das regras de privacidade.'
          ),
          sl(
            'Reexecutar sem duplicar (idempotência)',
            'Pipelines falham e são rodados de novo. Se rodar o mesmo ETL duas vezes duplicar todas as linhas, os relatórios dobram. Um processo é idempotente quando executá-lo uma ou várias vezes com a mesma entrada produz o mesmo resultado final. Formas de conseguir isso: usar chave primária e gravar com "inserir ou substituir" (upsert), ou apagar e recarregar a partição do dia. Pense nisso desde o começo, porque falhas no meio da carga são normais.'
          ),
          sl(
            'Privacidade e segurança no ETL',
            'A transformação é o melhor momento para proteger dados: descartar colunas desnecessárias (minimização), mascarar (mostrar só parte, como ***.456), pseudonimizar com função de hash com sal ou HMAC (uma chave secreta guardada fora do código, como <SEGREDO>) e validar o que entra. Lembre: pseudonimizar NÃO é anonimizar, porque quem tem a chave ou a tabela de correspondência reidentifica. No ELT, como o cru já foi carregado, o acesso à área crua precisa ser restrito. Em todos os casos: nada de dado pessoal em logs de erro, segredos de conexão em variável de ambiente ou cofre (nunca no código) e criptografia na leitura e na gravação.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a ordem das etapas do ETL?', 'c', [
          'Carregar no destino, extrair da origem e depois transformar',
          'Transformar na origem, carregar no destino e então extrair para conferência',
          'Extrair da origem, transformar o dado e carregar no destino',
          'Extrair, carregar e deixar a transformação por conta de quem lê o relatório'
        ], 'ETL significa extrair, transformar, carregar, nessa ordem. Carregar antes de transformar é a ordem do ELT; as demais ordens misturam as etapas sem sentido.'),
        mcq('q2', 'No mini ETL executado, a linha com valor "abc" foi parar em "rejeitadas". Por que isso é um bom comportamento?', 'a', [
          'A linha inválida foi separada com o motivo, sem contaminar o destino, e pode ser investigada depois',
          'A linha foi apagada sem registro, o que garante que o destino ficará livre de dado ruim daqui em diante',
          'A linha foi carregada mesmo assim, com o valor "abc" convertido para zero automaticamente pelo próprio destino',
          'O programa parou com erro na primeira linha problemática e não carregou mais nada'
        ], 'Separar rejeitadas com motivo mantém o destino limpo e dá rastreabilidade. O programa não apagou a linha sem registro, não a carregou e não parou: continuou processando as demais.'),
        mcq('q3', 'Qual é a principal diferença entre ETL e ELT?', 'd', [
          'No ELT não existe etapa de transformação, porque os dados já chegam limpos e prontos da própria origem',
          'O ETL só funciona com arquivos CSV, e o ELT só funciona com bancos relacionais',
          'O ELT extrai dados de várias fontes ao mesmo tempo, e o ETL só consegue ler de uma fonte',
          'No ELT o dado cru é carregado primeiro e a transformação acontece depois, dentro do destino'
        ], 'A diferença é a ordem: ELT carrega primeiro e transforma no destino. A transformação continua existindo; ambos aceitam vários formatos; e ambos podem ler de várias fontes.'),
        fill('q4', 'Complete a sigla: E = Extract, T = Transform, L = ___.', `E = Extract (extrair)
T = Transform (transformar)
L = ___ (gravar no destino)`, ['load', 'carregar'], 'L é Load, a etapa que grava o resultado no destino.'),
        mcq('q5', 'O ETL de vendas do dia falhou no meio e foi executado de novo. Agora os totais estão em dobro. O que faltou?', 'a', [
          'Idempotência: rodar de novo deveria produzir o mesmo resultado final, por exemplo recarregando a partição do dia ou usando upsert',
          'Mais memória na máquina, pois o dobro dos valores indica falta de RAM durante a carga',
          'Trocar o formato de origem de CSV para JSON, que evita linhas duplicadas por natureza',
          'Executar o processo duas vezes a cada dia e dividir o resultado por dois'
        ], 'A duplicação veio de reexecução não idempotente. Memória e formato de origem não explicam linhas repetidas, e dividir por dois é um remendo que quebra quando só uma execução ocorre.'),
        mcq('q6', 'Um ETL precisa levar o e-mail dos clientes ao warehouse para contar clientes distintos, sem que os analistas vejam os e-mails. Qual solução se encaixa?', 'd', [
          'Carregar o e-mail em texto aberto, e pedir aos analistas que prometam não olhar a coluna',
          'Guardar o e-mail em letras minúsculas, pois isso o torna anônimo e irreversível',
          'Gravar o e-mail completo no log de cada linha processada para facilitar a auditoria',
          'Pseudonimizar o e-mail na transformação (hash com sal ou HMAC com chave guardada em local seguro) e carregar só o código'
        ], 'Um código derivado por hash com sal ou HMAC permite contar distintos sem expor o e-mail, lembrando que continua sendo pseudonimização. Promessa não é controle técnico, minúsculas não anonimizam e escrever o e-mail em logs expõe o dado.'),
        mcq('q7', 'Um time prefere ELT porque o dado cru fica guardado e pode ser reprocessado. Qual cuidado de privacidade essa escolha exige?', 'd', [
          'Nenhuma, porque o dado cru é descartado pelo destino logo que a transformação termina de rodar e nada fica guardado',
          'Misturar a área crua com a área tratada, para que ninguém precise pedir acesso',
          'Desligar a criptografia da área crua, pois dado não tratado não precisa ser protegido',
          'Restringir e proteger o acesso à área de dado cru, pois ela pode conter dados pessoais sem tratamento'
        ], 'No ELT o cru é mantido, então vale a mesma proteção de qualquer dado pessoal: acesso restrito e criptografia. O cru não é descartado automaticamente, misturar áreas enfraquece o controle e dado cru não protegido é justamente o maior risco.'),
        fill('q8', 'Complete: no ELT, depois de extrair, vem a etapa de carregar e só então a de transformar.', `ETL: extrair -> transformar -> carregar
ELT: extrair -> ___ -> transformar`, ['carregar', 'load', 'carga'], 'No ELT o dado é carregado cru antes de ser transformado dentro do destino.')
      ]
    },
    {
      id: 'bdb-19-pipeline-de-dados',
      title: 'Pipeline de dados',
      goal: 'Entender o caminho completo do dado (ingestão, armazenamento, processamento, consumo) e o que faz um pipeline ser confiável.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é um pipeline de dados',
            'Um pipeline de dados (em português, "encanamento de dados") é a sequência automática de etapas que leva o dado do ponto onde nasce até o ponto onde alguém o usa. O ETL da lição anterior é um tipo de pipeline, mas o conceito é mais amplo: pode ter várias etapas, várias fontes e vários destinos. A palavra-chave é automático: o pipeline roda sem alguém copiar e colar arquivos à mão.'
          ),
          sl(
            'As quatro etapas',
            '1) INGESTÃO: o dado entra no sistema, vindo de bancos, arquivos, aplicativos, sensores ou APIs. 2) ARMAZENAMENTO: o dado é guardado, geralmente cru primeiro, num lago, num warehouse ou num sistema de arquivos distribuído. 3) PROCESSAMENTO: o dado é limpo, juntado, agregado e transformado. 4) CONSUMO: pessoas e sistemas usam o resultado, em relatórios, painéis, modelos de aprendizado de máquina ou outros aplicativos. Cada etapa pode falhar, e por isso cada uma precisa de verificação.'
          ),
          sl(
            'Um pipeline em quatro funções (executado)',
            'O código modela cada etapa como uma função, com dados fictícios. ingerir devolve uma lista de textos, e um deles ("x") está estragado. armazenar guarda o dado cru, sem alterar, numa área bruta (uma lista). processar mantém só o que é número (isdigit) e converte para inteiro. consumir calcula o relatório final. Note que a linha estragada continua guardada na área bruta, mas não entra no relatório: guardar cru permite reprocessar depois.',
            `# Pipeline didático em 4 etapas, cada uma uma função
def ingerir():
    return ["10", "20", "x", "30"]          # chegam como texto, uma linha estragada

def armazenar(bruto, area):
    area.extend(bruto)                       # guarda cru, sem alterar
    return area

def processar(area):
    ok = []
    for item in area:
        if item.isdigit():
            ok.append(int(item))
    return ok

def consumir(valores):
    return {"quantidade": len(valores), "soma": sum(valores)}

area_bruta = []
armazenar(ingerir(), area_bruta)
print("armazenado cru:", area_bruta)
print("relatorio:", consumir(processar(area_bruta)))

# Saída (executada):
# armazenado cru: ['10', '20', 'x', '30']
# relatorio: {'quantidade': 3, 'soma': 60}`
          ),
          sl(
            'Orquestração e dependências',
            'Num pipeline real as etapas dependem umas das outras: o processamento só pode começar depois que a ingestão terminou. Um orquestrador (ferramentas como Airflow, por nome e papel) é o programa que agenda as execuções, respeita a ordem das dependências, tenta de novo quando algo falha e avisa quando não resolve. Pense nele como o maestro: não toca nenhum instrumento, mas garante que cada um entre na hora certa.'
          ),
          sl(
            'O que torna um pipeline confiável',
            'Pipelines quebram: a fonte muda o formato, a rede cai, chega dado duplicado. Práticas que ajudam: validação de qualidade em cada etapa (a quantidade de linhas bate? há valores impossíveis?), idempotência (rodar de novo não duplica), novas tentativas automáticas, alertas e monitoramento (quanto tempo levou, quantas linhas entraram), e registro de linhagem, que é saber de onde cada dado veio e por quais passos passou. Erro comum: só olhar o pipeline quando um usuário reclama do relatório.'
          ),
          sl(
            'Privacidade e segurança ao longo do pipeline',
            'Cada etapa é um ponto onde o dado pessoal pode vazar. Em resumo: na ingestão, coletar só o necessário e com finalidade definida (minimização); em trânsito, criptografar a conexão; no armazenamento, criptografia em repouso e controle de acesso por papel; no processamento, mascarar e pseudonimizar o que não for essencial (lembrando que pseudonimizar NÃO é anonimizar); no consumo, mostrar só o que cada pessoa precisa ver. Acrescente retenção (apagar quando a finalidade acaba), auditoria de acessos e logs sem dados pessoais. Credenciais de cada etapa ficam em cofre ou variáveis de ambiente (<SEGREDO>), nunca no código.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Quais são as quatro etapas básicas de um pipeline de dados, na ordem?', 'd', [
          'Consumo, ingestão, armazenamento e processamento',
          'Armazenamento, consumo, ingestão e processamento',
          'Processamento, ingestão, consumo e armazenamento',
          'Ingestão, armazenamento, processamento e consumo'
        ], 'O dado entra (ingestão), é guardado, é transformado e, por fim, é usado. As outras ordens colocam o uso antes de existir dado ou transformam antes de ele chegar.'),
        mcq('q2', 'No pipeline executado, o item "x" ficou na área bruta mas não entrou no relatório. Por quê?', 'd', [
          'O armazenamento apagou o item por não ser número, antes que qualquer etapa seguinte pudesse vê-lo',
          'O consumo converteu "x" para zero e somou normalmente ao total',
          'A ingestão não conseguiu ler o item e por isso ele não chegou ao pipeline',
          'O armazenamento guarda o dado cru, e o processamento filtrou o que não era número'
        ], 'O item foi lido, guardado cru e depois descartado pelo processamento, que validou o formato. O armazenamento não altera dados, o consumo não converte e a ingestão leu os quatro itens.'),
        mcq('q3', 'Qual é o papel de um orquestrador, como o Airflow, num pipeline?', 'c', [
          'Guardar fisicamente os dados do pipeline, substituindo o lago e o warehouse e dispensando outras camadas de armazenamento',
          'Transformar os dados no lugar do código de processamento, sem que ninguém escreva regras',
          'Agendar as execuções, respeitar a ordem de dependência entre etapas, repetir tentativas e avisar de falhas',
          'Criptografar os dados em trânsito, função que os navegadores deixam de cumprir'
        ], 'O orquestrador coordena quando e em que ordem as etapas rodam. Ele não armazena os dados, não inventa as regras de transformação e a criptografia de trânsito é um recurso de protocolo, não função do orquestrador.'),
        fill('q4', 'Complete o nome da etapa em que o dado entra no sistema vindo das fontes.', `1) ___  -> o dado entra no sistema
2) armazenamento
3) processamento
4) consumo`, ['ingestão', 'ingestao', 'ingestion'], 'Ingestão é a etapa em que o dado é trazido das fontes para o sistema.'),
        mcq('q5', 'Um relatório começou a mostrar números estranhos depois que a fonte mudou o formato de uma coluna. Que prática teria avisado o time mais cedo?', 'c', [
          'Executar o pipeline com menos frequência, para que haja menos oportunidades de aparecerem dados problemáticos no relatório',
          'Remover a etapa de armazenamento, deixando o dado fluir direto para o relatório',
          'Validação de qualidade com alertas em cada etapa, comparando contagens e faixas de valores esperadas',
          'Esperar que os usuários do relatório reclamem e então investigar'
        ], 'Validações e alertas detectam mudanças como formato e volume logo no início. Rodar menos vezes só atrasa a descoberta, remover o armazenamento tira a possibilidade de reprocessar e esperar reclamação é o contrário de monitorar.'),
        mcq('q6', 'Qual dessas medidas protege dados pessoais no consumo, a última etapa?', 'd', [
          'Dar a cada analista permissão total sobre os dados, para que ninguém precise pedir novas liberações',
          'Exportar o relatório com dados pessoais para planilhas locais sem controle',
          'Compartilhar uma única senha de acesso com toda a equipe de análise',
          'Mostrar a cada pessoa só as colunas e linhas que o seu papel exige, com acesso registrado'
        ], 'Controle de acesso por papel e auditoria limitam o que cada pessoa vê. Permissão total, planilhas soltas e senha compartilhada tiram a rastreabilidade e ampliam a exposição.'),
        mcq('q7', 'Um pipeline ainda guarda registros de clientes que encerraram o contrato há anos, sem nenhum uso. Qual princípio está sendo ignorado?', 'c', [
          'Idempotência: executar de novo uma etapa deveria produzir o mesmo resultado final, sem duplicar nada',
          'Orquestração: as etapas deveriam rodar na ordem das dependências',
          'Retenção: manter dados pessoais apenas pelo tempo que a finalidade justifica e depois eliminá-los',
          'Ingestão: o dado deveria ter entrado por mais de uma fonte ao mesmo tempo'
        ], 'Guardar dado pessoal sem finalidade viola a ideia de retenção limitada. Idempotência, orquestração e ingestão tratam de outros aspectos do funcionamento do pipeline.'),
        fill('q8', 'Complete o nome da etapa em que o dado é limpo, juntado e transformado.', `1) ingestão
2) armazenamento
3) ___  -> limpar, juntar, agregar
4) consumo`, ['processamento', 'processing'], 'O processamento é a etapa que limpa, junta e transforma os dados.')
      ]
    },
    {
      id: 'bdb-20-batch-e-streaming',
      title: 'Processamento em lote e em fluxo',
      goal: 'Diferenciar processamento em lote e em fluxo (streaming), entender latência e escolher o modelo conforme a necessidade.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Lote: juntar e processar de uma vez',
            'No processamento em lote (batch) o dado é acumulado durante um período e processado de uma vez, num horário combinado: o fechamento diário de vendas, a folha de pagamento do mês. É simples, eficiente para grandes volumes e fácil de reprocessar se algo der errado. O ponto fraco é a espera: o resultado só aparece depois do lote rodar, então a informação chega com atraso (horas ou até um dia).'
          ),
          sl(
            'Fluxo: processar evento a evento',
            'No processamento em fluxo (streaming) o dado é tratado assim que chega, evento por evento, ou em pequenas janelas de tempo. Um evento é um registro de algo que aconteceu: um clique, uma compra, a leitura de um sensor. O streaming permite reagir quase na hora, como detectar uma compra suspeita enquanto ela acontece. Ferramentas como Kafka (transporte de eventos) e Flink ou Spark (processamento) atuam nesse mundo, citadas só por nome e papel.'
          ),
          sl(
            'Lote x fluxo com os mesmos eventos (executado)',
            'Os mesmos seis eventos (chave, valor) são tratados de duas formas. No lote, o laço percorre tudo e só no fim mostramos o total por chave. No fluxo, atualizamos o estado a cada evento e mostramos o resultado parcial logo após cada um. O resultado FINAL é o mesmo; o que muda é quando você consegue enxergar cada resposta. Observe que, depois do evento 3, o fluxo já sabia que a chave "a" valia 7, enquanto o lote ainda não tinha respondido nada.',
            `eventos = [('a', 5), ('b', 3), ('a', 2), ('c', 7), ('b', 1), ('a', 4)]

# LOTE: espera juntar tudo, processa de uma vez
total = {}
for chave, v in eventos:
    total[chave] = total.get(chave, 0) + v
print('lote (so no fim):', total)

# STREAMING: atualiza a cada evento que chega
estado = {}
for i, (chave, v) in enumerate(eventos, 1):
    estado[chave] = estado.get(chave, 0) + v
    print('evento', i, '->', dict(estado))

# Saída (executada):
# lote (so no fim): {'a': 11, 'b': 4, 'c': 7}
# evento 1 -> {'a': 5}
# evento 2 -> {'a': 5, 'b': 3}
# evento 3 -> {'a': 7, 'b': 3}
# evento 4 -> {'a': 7, 'b': 3, 'c': 7}
# evento 5 -> {'a': 7, 'b': 4, 'c': 7}
# evento 6 -> {'a': 11, 'b': 4, 'c': 7}`
          ),
          sl(
            'Latência e vazão',
            'Dois termos ajudam a escolher. Latência é o tempo entre o dado nascer e o resultado ficar disponível: o streaming tem baixa latência e o lote, alta. Vazão (throughput) é a quantidade de dado processada por unidade de tempo: o lote costuma aproveitar muito bem os recursos para grandes volumes. Não existe vencedor universal: quanto mais urgente a decisão, mais o fluxo compensa; quanto menos urgente e maior o volume, mais o lote basta.'
          ),
          sl(
            'Como escolher',
            'Pergunte: quanto tempo posso esperar pelo resultado? Para um relatório mensal de resultados, lote. Para um alerta de fraude ou um painel em tempo real, fluxo. Existem também arquiteturas que misturam os dois, com o fluxo dando uma resposta rápida e o lote corrigindo depois. Erro comum: usar streaming por moda, quando o negócio só olha o número uma vez ao dia; ele é mais complexo de operar, de testar e de reprocessar.'
          ),
          sl(
            'Desafios do streaming',
            'No fluxo, os eventos podem chegar atrasados, fora de ordem ou duplicados (a rede repete uma mensagem). Por isso é preciso decidir até quando esperar por um evento atrasado e garantir que processar o mesmo evento duas vezes não estrague o resultado (idempotência, que você viu no ETL). Outra pergunta é o que fazer com o estado (o total parcial) se o processador cair: sistemas reais guardam o estado em local durável. Você vai ver janelas e atrasos com mais calma em módulos seguintes.'
          ),
          sl(
            'Privacidade e segurança em lote e fluxo',
            'Eventos em fluxo costumam conter identificadores de pessoas (IP, id de usuário, localização). Boas práticas: coletar só os campos necessários, pseudonimizar cedo (pseudonimizar NÃO é anonimizar), criptografar o transporte, controlar quem pode ler cada tópico ou fila e não escrever dado pessoal em logs de erro. Eventos já publicados podem ser retidos por um tempo: defina a retenção para que dados pessoais não fiquem acumulados além da finalidade. No lote, vale o mesmo controle de acesso e auditoria sobre os arquivos acumulados.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual alternativa descreve o processamento em lote (batch)?', 'b', [
          'Tratar cada evento no instante em que ele chega, sem esperar que mais eventos se acumulem',
          'Acumular dados por um período e processá-los juntos, num horário combinado',
          'Guardar os dados na memória, sem gravar nada em disco, para ganhar velocidade',
          'Processar um único registro por vez, sem qualquer possibilidade de paralelismo'
        ], 'Lote é juntar e processar de uma vez. Tratar evento a evento é streaming; usar só memória e processar um registro por vez não definem o lote.'),
        mcq('q2', 'Uma operadora de cartões precisa bloquear uma compra suspeita enquanto ela acontece. Qual modelo se encaixa?', 'd', [
          'Lote diário, porque o fechamento do dia reúne todas as compras com mais segurança',
          'Lote mensal, já que fraudes só podem ser avaliadas depois de um mês de histórico',
          'Qualquer um dos dois serve, pois detectar fraude exige guardar os dados',
          'Streaming, porque a decisão precisa sair com baixa latência, logo após o evento'
        ], 'A decisão é urgente, então o fluxo, com baixa latência, é adequado. Um lote diário ou mensal chegaria tarde demais, e dizer que qualquer um serve ignora a urgência da decisão: só guardar os dados não bloqueia a compra a tempo.'),
        mcq('q3', 'No exemplo executado, qual é a diferença entre lote e fluxo para os mesmos eventos?', 'd', [
          'O lote chega a totais diferentes, porque ignora os eventos repetidos da mesma chave',
          'O fluxo precisa de mais memória para somar do que o lote consegue usar, por definição',
          'O fluxo descarta os eventos antigos assim que lê os novos, perdendo parte da soma',
          'O resultado final é igual; muda o momento em que cada resposta fica disponível'
        ], 'Ambos chegam aos mesmos totais (a:11, b:4, c:7); o fluxo só mostra respostas parciais antes. Nenhum dos dois ignora ou descarta eventos nesse exemplo.'),
        fill('q4', 'Complete: o tempo entre o dado nascer e o resultado ficar disponível se chama ___.', `___ = tempo entre o evento acontecer e o resultado estar pronto`, ['latência', 'latencia', 'latency'], 'Latência é o atraso até o resultado. Streaming reduz a latência; lote costuma ter latência maior.'),
        mcq('q5', 'Uma empresa só olha o relatório de vendas uma vez por dia, de manhã, mas montou um sistema em fluxo caro e complexo. O que se pode dizer?', 'a', [
          'Provavelmente um lote noturno bastaria, com menos complexidade para operar e reprocessar',
          'O fluxo é mais moderno, e a empresa deveria transformar também os outros processos em fluxo',
          'O lote não funciona com relatórios diários, só com relatórios mensais',
          'A empresa precisa trocar o fluxo por armazenamento em memória, sem etapa de processamento'
        ], 'Se o negócio só consome o resultado uma vez ao dia, a baixa latência não traz valor e o lote é mais simples. Não existe regra de que fluxo seja sempre melhor, o lote atende relatórios diários, e memória não é um modelo de processamento alternativo.'),
        mcq('q6', 'No streaming, o mesmo evento de pagamento é entregue duas vezes por uma falha de rede. Qual proteção evita contar o pagamento em dobro?', 'c', [
          'Desligar a rede entre os sistemas durante o horário de pico, para que eventos duplicados deixem de existir por completo',
          'Processar o fluxo em lote uma vez por ano, quando duplicados são raros',
          'Processamento idempotente, por exemplo identificando cada evento por um id e ignorando ids já processados',
          'Aumentar a quantidade de colunas do evento até ele ficar único'
        ], 'Com um id por evento e a verificação de ids já vistos, repetir o evento não altera o resultado. As outras opções são impraticáveis ou não tratam o problema.'),
        mcq('q7', 'Um tópico de eventos contém IP e identificador de usuário. Qual medida segue boas práticas de privacidade?', 'b', [
          'Deixar o tópico legível por toda a empresa e guardar os eventos indefinidamente, para facilitar futuras análises',
          'Pseudonimizar cedo, restringir quem lê o tópico e definir por quanto tempo os eventos são retidos',
          'Gravar os valores de IP e id em texto aberto nos logs de erro, para facilitar o suporte',
          'Considerar o IP como dado anônimo por ser um número, dispensando cuidados adicionais'
        ], 'Pseudonimização precoce, acesso restrito e retenção definida reduzem o risco. Acesso aberto, retenção infinita e dado pessoal em logs fazem o contrário, e um IP pode, sim, identificar alguém em combinação com outros dados.'),
        fill('q8', 'Complete: processar cada evento assim que ele chega, em vez de esperar acumular, é o modelo de ___.', `modelo de ___ -> processa evento a evento, baixa latência`, ['streaming', 'fluxo', 'stream'], 'Streaming (fluxo) trata o dado assim que chega, com baixa latência.')
      ]
    },
    {
      id: 'bdb-21-arquivos-distribuidos-e-hdfs',
      title: 'Arquivos distribuídos e HDFS',
      goal: 'Entender como um arquivo grande é dividido em blocos, espalhado e replicado entre máquinas, e o papel do nó mestre e dos trabalhadores.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O problema: o arquivo não cabe numa máquina',
            'Você já viu que uma máquina tem limites de disco, memória e velocidade. Quando um arquivo ou conjunto de arquivos fica grande demais, a solução é espalhá-lo por várias máquinas conectadas, chamadas de nós. Um sistema de arquivos distribuído faz isso de forma transparente: para quem usa, parece um único conjunto de pastas e arquivos, mas por baixo os pedaços estão em máquinas diferentes. Um conjunto de nós trabalhando juntos é um cluster.'
          ),
          sl(
            'Blocos: dividir o arquivo em pedaços',
            'O arquivo é cortado em pedaços de tamanho fixo chamados blocos. Cada bloco é guardado num nó. Em sistemas como o HDFS (Hadoop Distributed File System) os blocos são grandes, muito maiores que os de um disco comum, porque lidar com poucos blocos grandes dá menos trabalho de controle do que lidar com milhões de pedaços minúsculos. O último bloco pode ser menor que os outros, simplesmente porque sobrou menos dado.'
          ),
          sl(
            'Dividindo um arquivo em blocos (simulação didática, executada)',
            'Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. O código corta um conteúdo em blocos de 8 bytes (num sistema real seriam blocos enormes), distribui os blocos em rodízio entre três nós trabalhadores e guarda num dicionário "mapa" qual bloco está em qual nó. Ao final confere que juntar os blocos devolve o conteúdo original.',
            `TAM_BLOCO = 8   # bytes (didático; sistemas reais usam blocos enormes)
dados = b'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
blocos = [dados[i:i+TAM_BLOCO] for i in range(0, len(dados), TAM_BLOCO)]
trabalhadores = ['no1', 'no2', 'no3']
mapa = {}   # papel do nó mestre: saber onde está cada bloco
for n, b in enumerate(blocos):
    mapa[n] = trabalhadores[n % len(trabalhadores)]
    print('bloco', n, b, '->', mapa[n])
print('remontado igual ao original:', b''.join(blocos) == dados)

# Saída (executada):
# bloco 0 b'ABCDEFGH' -> no1
# bloco 1 b'IJKLMNOP' -> no2
# bloco 2 b'QRSTUVWX' -> no3
# bloco 3 b'YZ012345' -> no1
# bloco 4 b'6789' -> no2
# remontado igual ao original: True`
          ),
          sl(
            'Nó mestre e nós trabalhadores',
            'Num cluster HDFS há dois papéis. O nó mestre (no HDFS, o NameNode) não guarda o conteúdo dos arquivos: ele guarda o mapa, ou seja, o nome de cada arquivo, a lista dos seus blocos e em quais nós cada bloco está (metadados). Os nós trabalhadores (DataNodes) guardam os blocos de fato e avisam o mestre que estão vivos. Para ler um arquivo, o cliente pergunta ao mestre onde estão os blocos e depois busca os blocos diretamente nos trabalhadores. No código acima, o dicionário "mapa" faz o papel do mestre.'
          ),
          sl(
            'Replicação: cópias para sobreviver a falhas',
            'Máquinas quebram. Para não perder dados, cada bloco é copiado em mais de um nó; o número de cópias é o fator de replicação, configurável (um valor comum de exemplo é três cópias, mas depende da configuração). Se um nó cair, o mestre percebe e manda criar novas cópias dos blocos que ficaram com cópias a menos. Replicação é o tema da lição 23. Um efeito colateral importante: mais cópias significam mais espaço usado e mais lugares onde o dado precisa ser protegido.'
          ),
          sl(
            'Levar o código até o dado',
            'Mover terabytes pela rede é lento. Por isso, a ideia central do ecossistema Hadoop é levar o processamento até onde o dado está (localidade dos dados): em vez de baixar o arquivo para um computador, envia-se o pequeno programa para rodar nos nós que já têm os blocos. Isso é o que torna viável processar arquivos enormes, e você verá como na lição de MapReduce.'
          ),
          sl(
            'Segurança e privacidade em arquivos distribuídos',
            'Como os blocos ficam espalhados e replicados, é preciso proteger todos: criptografia em repouso (os blocos nos discos) e em trânsito (entre nós e clientes), controle de acesso por arquivo e pasta (permissões) e autenticação de quem acessa o cluster, configurados conforme a documentação do produto na versão em uso. Atenção a dados pessoais: eliminá-los exige remover todas as cópias de todos os blocos, e a retenção deve ser planejada. Não coloque dados pessoais em nomes de arquivo ou de pasta, porque nomes aparecem em logs e no mapa do mestre.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que é um bloco num sistema de arquivos distribuído?', 'c', [
          'Uma cópia completa do arquivo, guardada na máquina do usuário para leitura rápida',
          'Um tipo de nó que coordena os demais e não guarda conteúdo de arquivos',
          'Um pedaço de tamanho fixo em que o arquivo é dividido, para ser guardado em algum nó',
          'Uma permissão de acesso que impede a leitura do arquivo por outros usuários'
        ], 'Blocos são os pedaços em que o arquivo é cortado. Cópia completa, nó coordenador e permissão de acesso são outros conceitos.'),
        mcq('q2', 'Qual é o papel do nó mestre (NameNode no HDFS)?', 'b', [
          'Guardar o conteúdo de todos os blocos, enquanto os trabalhadores repassam os pedidos ao mestre',
          'Guardar o mapa dos arquivos: quais blocos formam cada arquivo e em quais nós estão',
          'Calcular todas as somas e médias que os usuários pedem, no lugar dos trabalhadores',
          'Criptografar os arquivos usando uma chave que fica escrita dentro do próprio mapa'
        ], 'O mestre guarda metadados (o mapa), não o conteúdo dos blocos. Quem guarda os blocos são os trabalhadores; o mestre não é o motor de cálculo nem guarda chaves de criptografia no mapa.'),
        mcq('q3', 'No exemplo executado, o conteúdo tem 36 bytes e os blocos têm 8 bytes. Por que existem cinco blocos e o último é menor?', 'c', [
          'Porque o quinto bloco é uma cópia de segurança do primeiro, e por isso ele é menor que os outros blocos',
          'Porque o nó número 2 recebeu dados demais e devolveu parte para o último bloco',
          'Porque 36 não é múltiplo de 8: quatro blocos cheios somam 32 bytes e sobram 4 bytes no quinto',
          'Porque o programa descarta os bytes que não completam um bloco inteiro'
        ], 'A divisão 36 por 8 dá 4 blocos cheios e resto 4, que forma o quinto. Não há cópia, devolução entre nós nem descarte: o programa confirmou que a junção dos blocos reproduz o original.'),
        fill('q4', 'Complete: cada bloco é copiado em mais de um nó para sobreviver a falhas; isso se chama ___.', `___ = copiar cada bloco em vários nós para não perder dados`, ['replicação', 'replicacao', 'replication'], 'Replicação é a cópia de blocos em mais de um nó, protegendo contra a falha de uma máquina.'),
        mcq('q5', 'Por que o HDFS leva o processamento até onde o dado está, em vez de levar o dado até o programa?', 'a', [
          'Porque mover enormes volumes pela rede é lento, e enviar um programa pequeno aos nós que já têm os blocos é mais eficiente',
          'Porque os programas são grandes demais para rodar em máquinas comuns, então precisam ficar parados',
          'Porque os blocos só podem ser lidos pelo nó mestre, que então processa tudo sozinho',
          'Porque a rede entre os nós não existe, e cada nó precisa funcionar isolado'
        ], 'A localidade dos dados evita transferir volumes enormes pela rede. Programas são pequenos perto dos dados, os blocos são lidos pelos trabalhadores e os nós justamente se comunicam por rede.'),
        mcq('q6', 'Um cliente quer ler o arquivo "vendas.csv" no HDFS. Qual é a sequência típica?', 'a', [
          'Pergunta ao mestre quais blocos formam o arquivo e onde estão, e depois busca os blocos nos trabalhadores',
          'Percorre os nós trabalhadores, um por vez, até encontrar um bloco que tenha o nome do arquivo escrito nele',
          'Pede ao mestre que envie o conteúdo do arquivo, pois é ele quem guarda os dados',
          'Escolhe um trabalhador ao acaso e espera que ele reconstrua o arquivo inteiro'
        ], 'O mestre responde com o mapa e o cliente lê direto dos trabalhadores. Varrer todos os nós seria ineficiente, o mestre não guarda conteúdo e escolher ao acaso não garante ter os blocos.'),
        mcq('q7', 'Uma equipe nomeia pastas do cluster com CPF do cliente, como "/dados/123.456.789-00". Qual é o problema?', 'a', [
          'Nomes de pasta aparecem em logs e nos metadados do mestre, expondo um dado pessoal em lugares pouco protegidos',
          'Problema algum, porque nomes de pasta não são dados e não precisam de proteção',
          'O HDFS não aceita números nos nomes de pasta e a criação vai falhar',
          'O CPF no nome faz o arquivo ser replicado menos vezes que os demais'
        ], 'Nomes viram metadados e entram em logs, então não devem carregar dado pessoal. Nome de pasta pode, sim, ser dado pessoal; números são aceitos e o nome não altera a replicação.'),
        fill('q8', 'Complete o termo para um conjunto de máquinas (nós) trabalhando juntas.', `conjunto de nós trabalhando juntos = ___`, ['cluster', 'agrupamento'], 'Um cluster é um conjunto de máquinas conectadas que funcionam como um único sistema.')
      ]
    },
    {
      id: 'bdb-22-particionamento-e-sharding',
      title: 'Particionamento e sharding',
      goal: 'Entender como dividir dados por chave, a diferença entre partição por hash e por intervalo e os problemas de distribuição desigual.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que dividir os dados',
            'Quando uma tabela ou um conjunto de arquivos fica grande demais para uma máquina, ou as consultas ficam lentas, uma saída é dividir os dados em pedaços menores, chamados partições. Cada partição pode ficar em uma máquina diferente, e as máquinas trabalham em paralelo. Quando as partições estão em máquinas separadas, em bancos de dados, costuma-se chamar cada pedaço de shard (estilhaço) e o processo de sharding. Lembre da escala horizontal: adicionar máquinas em vez de trocar por uma maior.'
          ),
          sl(
            'Chave de partição',
            'Para decidir em qual partição cada registro vai, usa-se uma chave de partição: uma coluna ou valor do registro, como o id do cliente, a cidade ou a data. A regra que liga a chave à partição precisa ser sempre a mesma, para que depois seja possível ENCONTRAR o registro olhando só a chave. Escolher bem a chave é a decisão mais importante: ela define se os dados ficam bem divididos e se as consultas mais comuns acessam uma partição só ou todas.'
          ),
          sl(
            'Partição por hash e por intervalo',
            'Duas estratégias comuns. Por INTERVALO (range): cada partição cuida de uma faixa de valores, como nomes de A a C, de D a F; ou datas de janeiro, de fevereiro. É ótima para consultas por faixa ("vendas do mês"), mas pode ficar desigual. Por HASH: uma função de hash transforma a chave num número aparentemente aleatório e o resto da divisão pelo número de partições escolhe a partição. Espalha os dados de modo mais uniforme, mas faixas de valores se espalham por todas as partições. Uma função de hash é uma função que sempre devolve o mesmo resultado para a mesma entrada.'
          ),
          sl(
            'Hash x intervalo em Python (simulação didática, executada)',
            'Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. O código distribui oito chaves fictícias em três partições, uma vez por hash (usamos MD5 da biblioteca hashlib só para espalhar valores, não para segurança, e não o hash() do Python porque ele muda a cada execução) e outra por intervalo alfabético. No final muda o número de partições de 3 para 4 e conta quantas chaves trocaram de partição. Com poucas chaves, o hash pode deixar partições vazias ou desiguais: a distribuição só fica uniforme com muitos dados.',
            `import hashlib
chaves = ['ana', 'bruno', 'carla', 'diego', 'elisa', 'fabio', 'gina', 'hugo']
N = 3

def por_hash(chave):
    h = int(hashlib.md5(chave.encode()).hexdigest(), 16)
    return h % N

def por_intervalo(chave):
    if chave < 'd': return 0
    if chave < 'g': return 1
    return 2

for nome, f in [('hash', por_hash), ('intervalo', por_intervalo)]:
    parts = {i: [] for i in range(N)}
    for c in chaves:
        parts[f(c)].append(c)
    print(nome)
    for i in range(N):
        print('  particao', i, parts[i])

# problema do hash simples: mudar N move quase tudo
antes = {c: por_hash(c) for c in chaves}
N = 4
depois = {c: por_hash(c) for c in chaves}
mudaram = [c for c in chaves if antes[c] != depois[c]]
print('com N=3 -> N=4 mudaram de particao:', len(mudaram), 'de', len(chaves))

# Saída (executada):
# hash
#   particao 0 []
#   particao 1 ['carla', 'elisa', 'fabio', 'gina', 'hugo']
#   particao 2 ['ana', 'bruno', 'diego']
# intervalo
#   particao 0 ['ana', 'bruno', 'carla']
#   particao 1 ['diego', 'elisa', 'fabio']
#   particao 2 ['gina', 'hugo']
# com N=3 -> N=4 mudaram de particao: 8 de 8`
          ),
          sl(
            'Problemas: desigualdade e hot spots',
            'Quando uma partição recebe muito mais dado ou muito mais pedidos que as outras, ela vira um ponto quente (hot spot) e o sistema inteiro fica limitado por ela. Exemplos: particionar por data faz toda a escrita de hoje cair na partição de hoje; particionar por país concentra tudo no país mais populoso. Também há a inclinação (skew), quando alguns valores de chave são muito mais frequentes que outros. A solução passa por escolher uma chave com muitos valores bem distribuídos ou combinar duas.'
          ),
          sl(
            'Mudar o número de partições',
            'No código, ao mudar de 3 para 4 partições, a conta "hash mod N" mudou quase todo mundo de lugar (8 de 8 chaves, neste exemplo), o que significaria mover quase todos os dados entre máquinas. Existem técnicas, como o hashing consistente, que reduzem esse movimento quando máquinas entram ou saem; o conceito é mapear chaves e nós num anel, de modo que só uma fração das chaves se mova. Você verá isso em lições mais adiante.'
          ),
          sl(
            'Partições em arquivos, privacidade e segurança',
            'Em lagos de dados é comum particionar arquivos em pastas por data (ano=2025/mes=01): uma consulta que filtra por mês lê só aquelas pastas, ignorando as demais (poda de partições). Particionar por data também facilita a retenção, porque apagar o que já passou do prazo é remover pastas inteiras. Cuidados: não use dado pessoal (CPF, e-mail, nome) como chave de partição nem como nome de pasta, porque isso aparece em logs e metadados. Aplique o controle de acesso e a criptografia a TODAS as partições, e lembre que eliminar os dados de uma pessoa pode exigir procurar em várias partições.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual alternativa descreve melhor uma partição?', 'b', [
          'Uma cópia idêntica do conjunto de dados, guardada em outra máquina para o caso de falha do equipamento original, sem dividir o conteúdo',
          'Um pedaço dos dados, escolhido por uma regra baseada numa chave, que pode ficar em uma máquina separada',
          'Um índice que acelera consultas, mas que não altera onde os dados ficam guardados',
          'Uma tabela temporária criada durante uma consulta, e apagada quando ela termina'
        ], 'Partição é a divisão dos dados em pedaços por uma chave. Uma cópia idêntica é replicação, e índice ou tabela temporária são outros mecanismos.'),
        mcq('q2', 'Qual é uma vantagem da partição por intervalo?', 'c', [
          'Ela garante partições de tamanho idêntico, independentemente da distribuição dos valores',
          'Ela elimina a necessidade de escolher uma chave de partição',
          'Consultas por faixa, como as vendas de um mês, acessam poucas partições',
          'Ela distribui qualquer faixa de valores uniformemente por todas as máquinas'
        ], 'Com faixas contíguas, consultas por faixa tocam poucas partições. O tamanho das partições pode, sim, ficar desigual, a chave continua necessária e espalhar faixas por todas as máquinas é uma característica do hash, não do intervalo.'),
        mcq('q3', 'Na saída do exemplo, a partição 0 por hash ficou vazia. O que isso mostra?', 'a', [
          'Com poucas chaves, o hash pode distribuir de modo desigual; a uniformidade aparece com muitos dados',
          'Que a função de hash falhou e perdeu as chaves ana, bruno e diego, que deveriam ter ido para a partição 0',
          'Que a partição 0 foi reservada pelo sistema para guardar cópias de segurança',
          'Que o intervalo é pior que o hash para qualquer volume de dados'
        ], 'A função apenas calculou posições, e com oito chaves é normal sobrar partição vazia; nenhuma chave se perdeu (todas apareceram em outras partições). O resultado não envolve backups nem prova que o intervalo seja pior.'),
        fill('q4', 'Complete o termo da coluna ou valor usado para decidir em qual partição cada registro vai.', `___ de partição = valor do registro que decide a partição (ex.: id do cliente)`, ['chave'], 'A chave de partição é o valor que, passando pela regra de distribuição, determina a partição do registro.'),
        mcq('q5', 'Uma loja particiona suas vendas por data e percebe que toda a gravação do dia de hoje cai numa única partição, que sobrecarrega. Como se chama o problema?', 'd', [
          'Replicação excessiva: cópias demais do mesmo dado disputando o mesmo disco da máquina',
          'Esquema na leitura: o dado foi gravado sem estrutura definida',
          'Ingestão duplicada: o mesmo evento chegou duas vezes ao sistema',
          'Ponto quente (hot spot): uma partição recebe muito mais carga que as outras'
        ], 'Quando uma partição concentra a carga, ela é um hot spot. Replicação, esquema na leitura e duplicidade são conceitos de outras lições, sem relação com concentração por data.'),
        mcq('q6', 'Um time muda de 3 para 4 partições usando "hash mod N" e percebe que quase todos os dados precisam mudar de máquina. O que podem estudar para reduzir isso?', 'a', [
          'Hashing consistente, que move só uma fração das chaves quando nós entram ou saem',
          'Trocar a função de hash por outra, que mantém cada chave na mesma partição mesmo quando N muda',
          'Reduzir o fator de replicação para zero, eliminando a necessidade de mover dados',
          'Mudar a chave de partição a cada dia, para que os dados antigos não precisem ser movidos'
        ], 'O hashing consistente foi criado para minimizar a redistribuição. Outra função de hash simples tem o mesmo problema quando N muda, replicação zero apenas aumenta o risco e mudar a chave todo dia quebra a localização dos dados.'),
        mcq('q7', 'Um lago de dados organiza arquivos em pastas "ano/mes/dia". Qual benefício adicional isso traz para a privacidade?', 'a', [
          'Facilita a retenção: dados vencidos são eliminados removendo as pastas dos períodos antigos',
          'Torna os dados anônimos, porque a data esconde quem os gerou e impede qualquer reidentificação posterior',
          'Dispensa a criptografia, já que cada pasta tem um nome diferente',
          'Impede que qualquer pessoa consiga localizar um dado pelo nome da pasta'
        ], 'Ter datas na estrutura simplifica a eliminação por prazo de retenção. Data não anonimiza, nomes de pasta não substituem criptografia e eles ajudam a localizar dados, não a escondê-los.'),
        fill('q8', 'Complete: uma função que sempre devolve o mesmo resultado para a mesma entrada e é usada para espalhar chaves se chama função de ___.', `partição = hash(chave) % N   # função de ___`, ['hash'], 'A função de hash transforma a chave num número, e o resto da divisão por N escolhe a partição.')
      ]
    },
    {
      id: 'bdb-23-replicacao-e-tolerancia-a-falhas',
      title: 'Replicação e tolerância a falhas',
      goal: 'Entender por que falhas são normais em escala, como a replicação mantém o sistema funcionando, o custo disso e por que replicação não substitui backup.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Falhas são normais, não exceção',
            'Com uma máquina, falha é um evento raro. Com centenas ou milhares de máquinas, algo está quebrando quase o tempo todo: um disco, uma fonte de energia, um cabo de rede. Um sistema de dados em escala precisa ser projetado supondo que partes dele vão falhar. A capacidade de continuar funcionando (mesmo que mais devagar) quando partes falham se chama tolerância a falhas. Falha pode ser de um disco, de uma máquina inteira, de um rack ou de uma região inteira de datacenters.'
          ),
          sl(
            'Replicação: várias cópias',
            'Replicar é manter cópias do mesmo dado em máquinas diferentes, chamadas réplicas. Se uma réplica some, outra responde. Você viu isso nos blocos do HDFS. Em bancos de dados também existe: uma réplica principal recebe as escritas e as demais copiam. A pergunta de projeto é quantas réplicas e onde: copiar em máquinas do mesmo rack protege de falha de disco, mas não de falha do rack; copiar em outra região protege de desastres maiores, a um custo maior.'
          ),
          sl(
            'Uma réplica cai, outra responde (simulação didática, executada)',
            'Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. Três nós guardam cada um uma cópia do valor "x". A função ler procura o dado entre os nós vivos. Vamos derrubando os nós, um de cada vez: enquanto sobrar ao menos uma réplica viva, a leitura funciona. Só quando todas caem o dado fica indisponível. Isso mostra a ideia central: mais réplicas independentes, mais falhas toleradas.',
            `# 3 réplicas de um dado; um nó cai; lemos de outra réplica
replicas = {'no1': {'x': 10}, 'no2': {'x': 10}, 'no3': {'x': 10}}
vivos = {'no1', 'no2', 'no3'}

def ler(chave):
    for no in sorted(vivos):
        if chave in replicas[no]:
            return no, replicas[no][chave]
    return None

print('antes da falha:', ler('x'))
vivos.discard('no1')
print('no1 caiu:', ler('x'))
vivos.discard('no2')
print('no2 caiu:', ler('x'))
vivos.discard('no3')
print('todos cairam:', ler('x'))

# Saída (executada):
# antes da falha: ('no1', 10)
# no1 caiu: ('no2', 10)
# no2 caiu: ('no3', 10)
# todos cairam: None`
          ),
          sl(
            'Failover e o custo da consistência',
            'Failover é a troca automática para uma réplica saudável quando a principal falha. Detectar a falha, escolher a nova principal e redirecionar os clientes precisa ser rápido e correto. Há um custo: manter réplicas iguais leva tempo. Se a cópia é feita de forma assíncrona (a principal confirma a escrita antes de as réplicas receberem), uma réplica pode ficar atrasada por instantes e devolver um dado antigo; esse atraso é chamado de lag de replicação. Quando todas as réplicas acabam ficando iguais com o tempo, fala-se em consistência eventual. Quando a principal só confirma depois das réplicas, o dado é mais confiável, mas cada escrita é mais lenta. Para o aprofundamento (consenso, CAP), veja o curso de Computação Distribuída.'
          ),
          sl(
            'Replicação NÃO é backup',
            'Erro muito comum: achar que ter réplicas dispensa backup. A replicação copia TUDO, inclusive os erros: se alguém apaga uma tabela por engano, ou um programa corrompe os dados, ou um ransomware (programa que criptografa seus dados para pedir resgate) age, a alteração é copiada para as réplicas em poucos instantes. O backup, por outro lado, é uma cópia de um ponto no tempo, guardada separadamente, que permite voltar ao estado de antes do erro. Replicação protege da falha de hardware; backup protege de erro humano, corrupção e ataque. Um bom plano tem os dois, com testes periódicos de restauração.'
          ),
          sl(
            'Privacidade e segurança com várias cópias',
            'Cada réplica e cada backup é mais uma cópia do dado pessoal para proteger. Todas precisam de criptografia em repouso e em trânsito (entre principal e réplicas), controle de acesso e auditoria, com as mesmas regras da principal. Retenção também vale para backups: eliminar um dado só da cópia principal não o elimina do mundo; é preciso uma política que defina por quanto tempo os backups são guardados, e que os dados eliminados desapareçam dos backups quando os ciclos expirarem. Chaves de criptografia ficam separadas dos dados, em cofre (<CHAVE>), e a perda da chave torna o backup inútil: teste a restauração.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Por que, num cluster com milhares de máquinas, a tolerância a falhas é essencial?', 'a', [
          'Porque com tantas máquinas alguma parte está falhando com frequência, e o sistema precisa continuar funcionando',
          'Porque máquinas de cluster são feitas de material inferior e por isso quebram diariamente',
          'Porque falhas só acontecem quando há ataques, e clusters atraem mais ataques',
          'Porque a tolerância a falhas torna o sistema mais rápido que uma única máquina'
        ], 'Quanto mais componentes, mais falhas esperadas, então o projeto precisa assumi-las. Não é questão de material inferior nem de ataques, e tolerância a falhas visa continuidade, não velocidade.'),
        mcq('q2', 'No exemplo executado, depois que no1 e no2 caíram, a leitura ainda devolveu o dado de no3. O que isso mostra?', 'a', [
          'Enquanto restar uma réplica viva, o dado continua acessível',
          'Que no3 é a réplica principal fixa e as outras servem de enfeite',
          'Que a falha de dois nós não afeta o sistema, mesmo que fossem as únicas cópias',
          'Que ler de uma réplica apaga as outras para economizar espaço'
        ], 'A existência de uma réplica sobrevivente mantém o dado disponível. Não há papel fixo de principal na simulação, a leitura funcionou justamente porque no3 era uma cópia, e ler não apaga nada.'),
        mcq('q3', 'Um funcionário apaga por engano uma tabela importante. Em poucos segundos ela também desaparece de todas as réplicas. O que teria permitido recuperar os dados?', 'b', [
          'Mais réplicas do mesmo tipo, porque cada réplica adicional guarda uma versão antiga',
          'Um backup, cópia de um ponto no tempo guardada separadamente',
          'Desligar a replicação, o que torna os dados imutáveis',
          'Aumentar a velocidade da rede entre as réplicas'
        ], 'Réplicas copiam o apagamento, e só o backup preserva um estado anterior. Mais réplicas copiam o mesmo erro, desligar a replicação não torna dados imutáveis e a rede mais rápida só espalharia o erro mais depressa.'),
        fill('q4', 'Complete: manter cópias do mesmo dado em máquinas diferentes chama-se ___.', `___ = manter várias cópias do dado em máquinas diferentes`, ['replicação', 'replicacao', 'replication'], 'Replicação é a cópia contínua dos dados em várias máquinas para tolerar falhas.'),
        mcq('q5', 'Uma réplica atrasada devolve um valor antigo por alguns instantes depois de uma escrita. Qual é o nome desse efeito?', 'c', [
          'Esquema na leitura, em que cada cliente interpreta o dado de modo diferente',
          'Hot spot, quando uma única partição concentra carga muito maior que as demais do sistema',
          'Lag de replicação, típico de cópia assíncrona, que leva à consistência eventual',
          'Ingestão duplicada, em que o mesmo evento é gravado duas vezes'
        ], 'O atraso entre a principal e a réplica é o lag de replicação, e quando todas acabam iguais há consistência eventual. Os demais termos descrevem outros fenômenos vistos em lições anteriores.'),
        mcq('q6', 'Qual é a diferença entre falha de uma máquina e falha de um rack inteiro, para o projeto de replicação?', 'a', [
          'Se todas as réplicas estiverem no mesmo rack, a falha do rack perde todas; espalhar em racks diferentes protege melhor',
          'Não há diferença: replicar em qualquer lugar protege igualmente contra os dois tipos de falha',
          'A falha de rack atinge os dados não replicados, e os replicados ficam a salvo',
          'Racks não falham, porque são armários onde as máquinas são guardadas, sem energia ou rede compartilhada'
        ], 'Réplicas no mesmo rack compartilham energia e rede, então caem juntas. Por isso se espalham em racks (ou regiões) diferentes. Racks, sim, podem falhar por energia e rede, e réplicas no mesmo rack não se salvam sozinhas.'),
        mcq('q7', 'Um usuário pediu a eliminação dos seus dados pessoais. A equipe os apagou só do banco principal. Qual risco permanece?', 'b', [
          'Não há risco, porque réplicas e backups apagam por conta própria o que sumiu da principal',
          'As réplicas e os backups ainda contêm o dado, então é preciso uma política de retenção que cubra todas as cópias',
          'O banco principal volta a conter o dado quando a energia reinicia',
          'Os dados passam a ser anônimos assim que saem da principal'
        ], 'Cópias secundárias podem manter o dado até expirarem; o plano precisa tratá-las. Backups não se atualizam sozinhos de forma imediata, o dado não reaparece por reinício e não vira anônimo.'),
        fill('q8', 'Complete o nome da troca automática para uma réplica saudável quando a principal falha.', `quando a principal cai, ocorre o ___ para uma réplica saudável`, ['failover'], 'Failover é a passagem automática do papel de principal para uma réplica saudável.')
      ]
    },
    {
      id: 'bdb-24-mapreduce-a-ideia',
      title: 'MapReduce: a ideia',
      goal: 'Entender a ideia do MapReduce (dividir, mapear, juntar por chave, reduzir) e por que ela permite processar dados em muitas máquinas.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O problema: processar dados que estão espalhados',
            'Você já viu que arquivos enormes são divididos em blocos espalhados por várias máquinas. Como processar esses dados sem juntar tudo numa máquina só? O MapReduce é um modelo de programação criado para isso: o programador descreve o trabalho em dois passos simples, e o sistema se encarrega de paralelizar, distribuir e tolerar falhas. É o modelo que deu origem ao ecossistema Hadoop.'
          ),
          sl(
            'Um exemplo clássico: contar palavras',
            'O "word count" conta quantas vezes cada palavra aparece num texto grande. Em uma máquina é fácil: percorre-se cada palavra e soma-se num dicionário. Mas e se o texto tiver terabytes, espalhados em mil máquinas? A ideia do MapReduce é: cada máquina conta as palavras do SEU pedaço, e depois os resultados parciais são juntados e somados por palavra.'
          ),
          sl(
            'Word count em uma máquina (executado)',
            'O código usa Counter (um dicionário que conta) da biblioteca padrão: para cada linha, separa as palavras com split() e soma 1 na contagem de cada uma. most_common(2) mostra as duas mais frequentes. É a versão sequencial, que serve de referência para entender a versão distribuída.',
            `from collections import Counter
texto = ['o gato viu o rato', 'o rato viu o queijo', 'o gato comeu o queijo']
contagem = Counter()
for linha in texto:
    for palavra in linha.split():
        contagem[palavra] += 1
print(dict(contagem))
print(contagem.most_common(2))

# Saída (executada):
# {'o': 6, 'gato': 2, 'viu': 2, 'rato': 2, 'queijo': 2, 'comeu': 1}
# [('o', 6), ('gato', 2)]`
          ),
          sl(
            'Os dois passos: map e reduce',
            'MAP: uma função aplicada a cada pedaço dos dados, que transforma cada item em pares chave-valor. No word count, cada palavra vira o par (palavra, 1), por exemplo ("gato", 1). Como cada pedaço é tratado de forma independente, os pedaços podem ser processados ao mesmo tempo em máquinas diferentes. REDUCE: uma função que recebe todos os valores de uma mesma chave e os combina num resultado. No word count, ela soma os 1s de "gato" e produz ("gato", 2). Entre os dois, o sistema precisa reunir todos os valores da mesma chave no mesmo lugar: esse passo é o shuffle, tema da próxima lição.'
          ),
          sl(
            'Por que isso escala',
            'Duas propriedades tornam o modelo poderoso. Primeiro, o map é independente por pedaço: dobrar o número de máquinas quase dobra a velocidade da etapa. Segundo, o reduce é independente por chave: palavras diferentes podem ser somadas em máquinas diferentes. Além disso, se uma máquina falha, só o pedaço dela precisa ser refeito, porque os pedaços não dependem uns dos outros. O custo é a restrição: nem todo problema se encaixa naturalmente em map e reduce, e ele grava resultados intermediários em disco, o que o torna lento para tarefas repetitivas (motivo do surgimento do Spark, mais adiante).'
          ),
          sl(
            'Erros comuns e privacidade',
            'Erro comum 1: achar que MapReduce é uma linguagem ou ferramenta; é um modelo de programação que ferramentas implementam. Erro comum 2: esquecer que o map só enxerga um item de cada vez, então ele não consegue "olhar" os vizinhos. Privacidade: numa contagem por chave, escolher uma chave com dado pessoal (por exemplo, uma contagem por e-mail) espalha esse dado pelos resultados intermediários, que ficam em disco. Prefira contar por categorias, aplique pseudonimização antes e proteja os arquivos intermediários com criptografia e controle de acesso, conforme a documentação do produto em uso.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que faz a função map no MapReduce?', 'c', [
          'Soma os valores de uma mesma chave e produz o resultado final, depois de reunidos pelo shuffle',
          'Distribui os blocos pelos nós e mantém o mapa de onde cada um está',
          'Transforma cada item de entrada em pares chave-valor, de forma independente para cada pedaço',
          'Criptografa os dados antes de gravá-los nos blocos'
        ], 'O map produz pares chave-valor por item. Somar valores por chave é o reduce, distribuir blocos é papel do sistema de arquivos e a criptografia é um tema separado.'),
        mcq('q2', 'No word count, qual par o map produz para a palavra "gato" encontrada uma vez?', 'd', [
          '("gato", 2)',
          '(1, "gato")',
          '("gato", [1, 1, 1])',
          '("gato", 1)'
        ], 'O map emite a palavra como chave e o número 1 como valor. O total 2 só surge depois do reduce, e uma lista de valores só surge depois de agrupar por chave.'),
        mcq('q3', 'Por que o passo map pode rodar ao mesmo tempo em muitas máquinas?', 'd', [
          'Porque o map precisa conhecer o resultado dos pedaços vizinhos antes de começar',
          'Porque o map funciona se os dados estiverem reunidos numa única máquina',
          'Porque o map grava tudo na memória do nó mestre, que o repassa depois',
          'Porque cada pedaço dos dados é processado de forma independente dos outros'
        ], 'Independência entre pedaços permite paralelismo. Depender de vizinhos, exigir uma máquina só ou centralizar no mestre impediriam o paralelismo.'),
        fill('q4', 'Complete o nome da função que combina todos os valores de uma mesma chave num resultado.', `map    -> gera pares chave-valor
___ -> combina os valores de cada chave`, ['reduce'], 'Reduce recebe os valores de uma chave e os combina, por exemplo somando.'),
        mcq('q5', 'Uma máquina do cluster falha no meio de um MapReduce. Por que o trabalho perdido costuma ser pequeno?', 'd', [
          'Porque o sistema reinicia o trabalho inteiro do zero a cada falha, descartando o progresso das outras máquinas',
          'Porque a máquina que falhou não guarda nada importante',
          'Porque o reduce já tinha somado tudo antes do map começar',
          'Porque os pedaços são independentes, e só o pedaço daquela máquina precisa ser reprocessado'
        ], 'Como map e reduce tratam partes independentes, refazer só a parte afetada basta. Reiniciar tudo seria desperdício, a máquina pode ter trabalho relevante e o reduce vem depois do map.'),
        mcq('q6', 'Qual problema NÃO se encaixa bem no MapReduce básico?', 'b', [
          'Contar quantas vezes cada palavra aparece em um texto enorme',
          'Um algoritmo que repete um cálculo muitas vezes, lendo e gravando resultados intermediários em disco a cada volta',
          'Somar o valor total de vendas por categoria em bilhões de linhas',
          'Contar quantas linhas de log contêm cada código de erro'
        ], 'Tarefas iterativas pagam o custo de gravar em disco a cada passada, o que motivou ferramentas como o Spark. Contagens e somas por chave são o caso ideal do modelo.'),
        mcq('q7', 'Uma equipe vai contar acessos por e-mail do usuário usando MapReduce. Qual cuidado de privacidade é mais pertinente?', 'a', [
          'Pseudonimizar o e-mail antes e proteger os arquivos intermediários com acesso restrito e criptografia',
          'Não há cuidado especial, pois os resultados intermediários são apagados assim que cada etapa termina e não chegam a ser gravados em disco',
          'Usar o e-mail como chave em texto aberto, já que a chave não é dado',
          'Duplicar os resultados em pastas públicas para facilitar a auditoria'
        ], 'Resultados intermediários ficam em disco e a chave pode ser dado pessoal, então convém pseudonimizar e proteger. Intermediários não são apagados na hora, a chave pode identificar a pessoa e pastas públicas expõem os dados.'),
        fill('q8', 'Complete: o modelo de programação com os passos map e reduce se chama Map___.', `Map___ = modelo de programação com os passos map e reduce`, ['reduce'], 'O nome do modelo é MapReduce, e o reduce é o passo que combina os valores por chave.')
      ]
    },
    {
      id: 'bdb-25-mapreduce-passo-a-passo',
      title: 'MapReduce passo a passo',
      goal: 'Acompanhar as três fases map, shuffle e reduce em uma simulação executada e entender o que cada uma move e grava.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Visão geral das três fases',
            'Um trabalho MapReduce passa por três fases. MAP: cada pedaço da entrada vira uma lista de pares chave-valor. SHUFFLE: o sistema reagrupa todos os pares pela chave, enviando valores da mesma chave para o mesmo lugar. REDUCE: para cada chave, uma função combina seus valores. O shuffle é feito pelo próprio sistema, e não pelo programador. Vamos acompanhar as três fases num exemplo com três pedaços de texto, como se estivessem em três máquinas.'
          ),
          sl(
            'Map, shuffle e reduce simulados (executado)',
            'Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. A variável partes tem três pedaços de texto (cada um seria o bloco de uma máquina). mapear transforma cada palavra em (palavra, 1). Em seguida, o dicionário "grupos" faz o papel do shuffle: junta, por chave, todos os valores vindos de todos os pedaços. Por fim o reduce soma a lista de cada chave. Compare cada saída impressa com a fase correspondente.',
            `from collections import defaultdict
partes = [['o gato viu o rato'], ['o rato viu o queijo'], ['o gato comeu o queijo']]

def mapear(linhas):
    return [(p, 1) for l in linhas for p in l.split()]

mapeados = [mapear(p) for p in partes]
for i, m in enumerate(mapeados):
    print('map', i, m)

grupos = defaultdict(list)
for m in mapeados:
    for chave, v in m:
        grupos[chave].append(v)
print('shuffle:', dict(grupos))

reduzido = {k: sum(vs) for k, vs in grupos.items()}
print('reduce:', reduzido)

# Saída (executada):
# map 0 [('o', 1), ('gato', 1), ('viu', 1), ('o', 1), ('rato', 1)]
# map 1 [('o', 1), ('rato', 1), ('viu', 1), ('o', 1), ('queijo', 1)]
# map 2 [('o', 1), ('gato', 1), ('comeu', 1), ('o', 1), ('queijo', 1)]
# shuffle: {'o': [1, 1, 1, 1, 1, 1], 'gato': [1, 1], 'viu': [1, 1], 'rato': [1, 1], 'queijo': [1, 1], 'comeu': [1]}
# reduce: {'o': 6, 'gato': 2, 'viu': 2, 'rato': 2, 'queijo': 2, 'comeu': 1}`
          ),
          sl(
            'Map: trabalho local',
            'Cada map vê só o seu pedaço e não conversa com os outros. Na saída "map 0", o primeiro pedaço produziu cinco pares, incluindo ("o", 1) duas vezes, pois a palavra "o" aparece duas vezes ali. Nada foi somado ainda: o map apenas rotula. Essa etapa é totalmente paralela e roda onde o bloco está (localidade dos dados).'
          ),
          sl(
            'Shuffle: o passo caro',
            'Depois do map, os pares com a mesma chave estão espalhados por várias máquinas. O shuffle os reagrupa: em nosso exemplo, a chave "o" agora tem a lista [1, 1, 1, 1, 1, 1], reunindo os 1s dos três pedaços. No sistema real, isso significa enviar dados pela rede entre máquinas e ordenar por chave, e por isso o shuffle costuma ser a parte mais cara do trabalho. Otimização comum: um combiner, que soma localmente dentro de cada máquina antes do shuffle, reduzindo o volume enviado.'
          ),
          sl(
            'Reduce: juntar por chave',
            'O reduce recebe cada chave com sua lista de valores e produz o resultado. Aqui, a soma de [1, 1, 1, 1, 1, 1] é 6 para "o"; a de [1, 1] é 2 para "gato". Cada chave pode ser reduzida em uma máquina diferente, em paralelo. Todo valor de uma chave PRECISA chegar ao mesmo reduce, e é por isso que o shuffle existe: sem ele, "o" seria somado em pedaços separados e o resultado ficaria errado.'
          ),
          sl(
            'Falhas, disco e privacidade',
            'Entre as fases, o sistema grava resultados intermediários em disco (o map grava a saída, o shuffle a lê). Isso dá tolerância a falhas: se uma tarefa cai, ela é reexecutada sem refazer o resto. Mas custa tempo, por isso o modelo é pesado para tarefas repetitivas. Em termos de privacidade, esses arquivos intermediários e os dados em trânsito no shuffle podem conter dado pessoal: proteja com criptografia em repouso e em trânsito, controle de acesso ao cluster e limpeza dos intermediários ao fim do trabalho, conforme a documentação do produto na versão em uso.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual fase do MapReduce reagrupa os pares pela chave, juntando valores de máquinas diferentes?', 'a', [
          'Shuffle',
          'Map',
          'Reduce',
          'Ingestão'
        ], 'O shuffle reorganiza os pares por chave. O map só rotula os itens de cada pedaço, o reduce combina os valores que já chegaram agrupados e a ingestão é a entrada do dado no pipeline.'),
        mcq('q2', 'Na simulação, por que a chave "o" tem a lista [1, 1, 1, 1, 1, 1] depois do shuffle?', 'a', [
          'Porque a palavra "o" aparece seis vezes no conjunto, e todos os pares foram reunidos sob a mesma chave',
          'Porque o shuffle multiplica por seis a contagem de cada chave que aparece em três pedaços, uma vez para cada máquina que a leu',
          'Porque o map somou os valores antes de enviá-los e deixou seis uns de sobra',
          'Porque o reduce já tinha calculado a soma e devolveu os valores originais'
        ], 'A lista reúne os seis pares ("o", 1) emitidos pelos três maps, e o reduce depois a transforma em 6. O shuffle não multiplica e o reduce vem depois dele.'),
        mcq('q3', 'O que aconteceria se o shuffle não reunisse todos os valores da mesma chave no mesmo reduce?', 'c', [
          'A contagem ficaria correta mesmo assim, pois a soma é associativa e pode ser feita em qualquer ordem',
          'O map passaria a rodar mais rápido, aproveitando a folga do shuffle',
          'A contagem de cada palavra ficaria fragmentada e o resultado final, errado',
          'Os dados seriam criptografados automaticamente para evitar divergências'
        ], 'Valores da mesma chave espalhados em reduces diferentes gerariam somas parciais separadas. Mesmo a soma sendo associativa, o resultado exige reunir os valores. O map não depende do shuffle e criptografia não tem relação.'),
        fill('q4', 'Complete o nome da fase que reagrupa os pares chave-valor pela chave.', `map -> ___ -> reduce
(a fase do meio reagrupa os pares por chave)`, ['shuffle'], 'O shuffle fica entre o map e o reduce e reagrupa os pares por chave, geralmente movendo dados pela rede.'),
        mcq('q5', 'Por que o shuffle costuma ser a parte mais cara de um trabalho MapReduce?', 'c', [
          'Porque o shuffle precisa reler o arquivo original inteiro numa única máquina antes de começar',
          'Porque o shuffle executa a função map de novo, para conferir o resultado',
          'Porque envolve mover dados pela rede entre máquinas e ordená-los por chave',
          'Porque a rede entre nós é gratuita, mas a memória do mestre é limitada'
        ], 'Transferência pela rede e ordenação são trabalho pesado. O shuffle não relê o arquivo original numa só máquina, não reexecuta o map e a questão não é o custo da rede ser gratuito.'),
        mcq('q6', 'Qual é a finalidade de um combiner?', 'd', [
          'Substituir o reduce quando há poucas chaves, eliminando a fase final e deixando o resultado nas máquinas do map',
          'Reunir os blocos do arquivo original num único bloco grande',
          'Embaralhar as chaves aleatoriamente para balancear as partições',
          'Somar localmente dentro de cada máquina antes do shuffle, reduzindo o volume de dados enviados pela rede'
        ], 'O combiner faz uma pré-agregação local, diminuindo o que passa pelo shuffle. Não elimina o reduce, não junta blocos e não embaralha chaves.'),
        mcq('q7', 'Um trabalho MapReduce lê dados pessoais de clientes. Qual cuidado cobre melhor os arquivos intermediários?', 'd', [
          'Deixá-los abertos aos usuários do cluster, pois são temporários e não valem como dado pessoal para fins legais',
          'Copiá-los para o computador pessoal do analista, para conferir os valores',
          'Gravar o conteúdo deles em um canal de mensagens aberto da equipe, como evidência',
          'Criptografar em repouso e em trânsito, restringir o acesso ao cluster e limpar os intermediários ao final'
        ], 'Intermediários podem conter dado pessoal e merecem a mesma proteção. Ser temporário não os torna inofensivos, e copiar para máquinas pessoais ou publicar em canais abertos amplia a exposição.'),
        fill('q8', 'Complete: na simulação, a fase final soma a lista de valores de cada chave; ela se chama ___.', `map -> shuffle -> ___ (soma os valores de cada chave)`, ['reduce'], 'Reduce é a fase que combina, por chave, os valores reunidos pelo shuffle.')
      ]
    },
    {
      id: 'bdb-26-ecossistema-hadoop',
      title: 'Ecossistema Hadoop',
      goal: 'Conhecer as peças do ecossistema Hadoop (HDFS, YARN, MapReduce, Hive) e o papel de cada camada, sem depender de versões.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Hadoop não é uma peça, é um conjunto',
            'Hadoop é um conjunto de ferramentas de código aberto para guardar e processar dados em clusters de máquinas comuns. O nome costuma ser usado para o conjunto, o "ecossistema". O valor do estudo está nas CAMADAS e em seus papéis, que se repetem em outras plataformas: armazenar, gerenciar recursos, processar e consultar. As ferramentas mudam, as camadas ficam. Este módulo não cita versões: consulte sempre a documentação do produto na versão em uso.'
          ),
          sl(
            'As quatro camadas centrais',
            'HDFS (armazenamento): o sistema de arquivos distribuído, com blocos, réplicas e nó mestre, como você viu. YARN (gerenciador de recursos): decide quanto de CPU e memória cada trabalho recebe nas máquinas do cluster e em quais nós rodar; é como o gerente que reparte as salas de um prédio entre as equipes. MapReduce (processamento): o modelo das duas lições anteriores, que roda sobre o YARN lendo e gravando no HDFS. Hive (consulta): permite escrever consultas parecidas com SQL sobre arquivos no HDFS, e o sistema traduz a consulta em trabalhos de processamento.'
          ),
          sl(
            'Hive: SQL sobre arquivos',
            'O Hive resolve uma dor: escrever programas MapReduce à mão é trabalhoso, e muita gente já sabe SQL. Com o Hive, um conjunto de arquivos vira uma tabela (você descreve o esquema, o Hive guarda isso num catálogo chamado metastore) e uma consulta SQL é convertida em processamento distribuído. Ele é pensado para análise de grandes volumes, não para responder em milissegundos a transações individuais (isso é OLTP).',
            `-- Ilustrativo, não executado aqui (sintaxe sujeita a mudar:
-- confira a documentação do produto na versão em uso)
CREATE EXTERNAL TABLE vendas (
  id INT,
  categoria STRING,
  valor DOUBLE
)
ROW FORMAT DELIMITED FIELDS TERMINATED BY ','
LOCATION '/dados/vendas/';

SELECT categoria, SUM(valor)
FROM vendas
GROUP BY categoria;`
          ),
          sl(
            'Outras peças e o fluxo de trabalho',
            'Em volta do núcleo existem outras ferramentas, citadas aqui só por nome e papel: HBase (banco NoSQL de colunas sobre o HDFS), Kafka (transporte de eventos em fluxo), Spark (processamento em memória, tema da próxima lição), Airflow (orquestração de pipelines) e Parquet/ORC (formatos de arquivo colunar). Um fluxo típico: dados chegam, são gravados no HDFS, o Hive ou o Spark os processam sob gestão do YARN e o resultado alimenta relatórios. Várias dessas peças hoje rodam também em nuvem, sobre armazenamento de objetos no lugar do HDFS: a ideia das camadas continua a mesma.'
          ),
          sl(
            'Um olhar crítico: quando o Hadoop não é a resposta',
            'Montar e operar um cluster tem custo de gente e de infraestrutura. Se os seus dados cabem numa máquina (lembre-se dos limites que você viu), uma máquina com SQL costuma ser mais simples e mais rápida do que um cluster. O MapReduce puro, com gravações em disco, é lento para tarefas iterativas, e por isso o Spark o substituiu em muitos usos. Muitas empresas hoje preferem serviços gerenciados na nuvem a operar o próprio cluster. Aprender Hadoop é aprender os fundamentos que essas plataformas herdaram.'
          ),
          sl(
            'Segurança e privacidade no ecossistema',
            'Um cluster compartilhado guarda dados de várias áreas, e a segurança precisa estar em todas as camadas: autenticação (provar quem você é; no mundo Hadoop é comum usar o protocolo Kerberos), autorização (o que cada um pode ler, definido por ferramentas de políticas de acesso), criptografia em repouso e em trânsito, e auditoria de acessos. Cada componente tem sua própria configuração: conforme a documentação do produto na versão em uso. Para dados pessoais, vale tudo o que você viu: minimização, pseudonimização (que NÃO é anonimização), retenção e logs sem dados pessoais. Um cluster mal configurado, aberto à rede, é fonte clássica de vazamentos.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é o papel do YARN no ecossistema Hadoop?', 'b', [
          'Guardar os blocos dos arquivos distribuídos e replicá-los entre os nós',
          'Gerenciar os recursos do cluster, decidindo quanta CPU e memória cada trabalho recebe e onde rodar',
          'Converter consultas SQL em trabalhos de processamento distribuído sobre os arquivos guardados no cluster',
          'Transportar eventos em fluxo entre aplicações e sistemas'
        ], 'O YARN reparte recursos entre os trabalhos. Guardar blocos é do HDFS, traduzir SQL é do Hive e transportar eventos é papel do Kafka.'),
        mcq('q2', 'Uma analista conhece SQL e quer consultar arquivos de vendas grandes no HDFS sem escrever MapReduce. Qual peça ajuda?', 'b', [
          'YARN, que transforma automaticamente qualquer arquivo do cluster em tabela SQL, sem precisar descrever o esquema',
          'Hive, que permite consultas parecidas com SQL sobre arquivos e as traduz em processamento distribuído',
          'HDFS, que já inclui um interpretador de SQL no nó mestre',
          'Airflow, que executa cálculos de agregação no lugar dos trabalhadores'
        ], 'O Hive foi feito para isso. O YARN só gerencia recursos, o HDFS só armazena e o Airflow orquestra a ordem das etapas, sem calcular as agregações.'),
        mcq('q3', 'Qual alternativa descreve corretamente a relação entre as camadas?', 'c', [
          'O HDFS roda sobre o MapReduce, que gerencia os recursos do cluster',
          'O YARN guarda os dados e o HDFS decide a ordem dos trabalhos',
          'O MapReduce roda sobre o YARN, lendo e gravando dados no HDFS',
          'O Hive substitui o HDFS, guardando os arquivos dentro de suas tabelas'
        ], 'A pilha típica é armazenamento (HDFS), recursos (YARN) e processamento (MapReduce) por cima. As outras alternativas invertem ou misturam os papéis.'),
        fill('q4', 'Complete o nome do sistema de arquivos distribuído do ecossistema Hadoop.', `armazenamento: ___ (Hadoop Distributed File System)`, ['hdfs'], 'HDFS é o sistema de arquivos distribuído do Hadoop, base do armazenamento.'),
        mcq('q5', 'Uma startup tem 20 GB de dados de vendas e pensa em montar um cluster Hadoop. O que o curso sugere considerar primeiro?', 'a', [
          'Se uma única máquina com SQL já resolve, pois um cluster tem custo e complexidade de operação',
          'Montar o cluster de qualquer jeito, porque os dados de uma empresa já devem ser tratados como Big Data',
          'Evitar qualquer ferramenta de SQL, que não funciona com menos de 1 TB',
          'Dividir os 20 GB em mil pedaços pequenos, para o HDFS funcionar melhor'
        ], 'Dados que cabem numa máquina muitas vezes dispensam cluster. Volume pequeno não é Big Data, SQL funciona bem em volumes modestos e o HDFS lida mal com milhões de pedaços minúsculos.'),
        mcq('q6', 'Por que o Spark passou a ser preferido ao MapReduce puro em muitos casos?', 'c', [
          'O MapReduce não funciona com mais de uma máquina, e o Spark funciona em várias',
          'O Spark dispensa o armazenamento e processa dados que ainda não foram gravados',
          'O MapReduce grava resultados intermediários em disco a cada etapa, o que pesa em tarefas repetitivas, e o Spark busca manter dados em memória',
          'O MapReduce foi proibido por normas de proteção de dados'
        ], 'A gravação em disco entre as fases torna o MapReduce lento em tarefas iterativas, enquanto o Spark prioriza a memória. O MapReduce já era distribuído, o Spark também lê dados de algum armazenamento e não há proibição legal.'),
        mcq('q7', 'Um cluster do ecossistema Hadoop com dados pessoais está acessível a qualquer máquina da rede sem autenticação. Qual é o problema e o remédio geral?', 'b', [
          'Não há problema, pois clusters ficam isolados por natureza do software',
          'Falta de autenticação e autorização; é preciso exigir identidade, limitar permissões, criptografar e auditar acessos',
          'Falta de réplicas, e o remédio é copiar os dados para mais máquinas abertas',
          'Excesso de criptografia, e o remédio é desligá-la para acelerar as consultas'
        ], 'Cluster sem autenticação e autorização é risco clássico de vazamento. Software de cluster não é isolado por padrão, copiar dados para mais máquinas abertas piora, e desligar criptografia amplia o risco.'),
        fill('q8', 'Complete o nome da ferramenta que permite consultas parecidas com SQL sobre arquivos no HDFS.', `___ = SQL sobre arquivos no HDFS (ilustrativo)`, ['hive'], 'Hive oferece consultas parecidas com SQL sobre dados em arquivos, traduzindo-as em processamento distribuído.')
      ]
    },
    {
      id: 'bdb-27-spark-visao-geral',
      title: 'Spark: visão geral',
      goal: 'Entender por que o Spark surgiu, a ideia de processamento em memória, transformações preguiçosas e o DAG de etapas.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que o Spark surgiu',
            'O MapReduce grava os resultados de cada etapa em disco, e isso é lento quando um algoritmo precisa percorrer os mesmos dados várias vezes, como acontece em aprendizado de máquina e em análises interativas. O Apache Spark surgiu para atacar esse ponto: é um motor de processamento distribuído que tenta manter os dados intermediários na memória das máquinas do cluster, e grava em disco só quando precisa. Ele não substitui o armazenamento (lê de HDFS, armazenamento de objetos e outras fontes); substitui a parte de processamento do MapReduce.'
          ),
          sl(
            'Processamento em memória: a ideia',
            'Como a memória é muito mais rápida que o disco (você verá a razão na lição 29), evitar gravações intermediárias acelera o trabalho. Imagine um professor corrigindo provas: se, a cada correção, ele guardasse a nota num arquivo no porão e fosse buscá-la para a próxima conta, perderia tempo; anotar na mesa é mais rápido. Atenção a um erro comum: "em memória" não significa que os dados NUNCA vão ao disco, e nem que o Spark só funciona se tudo couber na memória. Quando falta espaço, ele usa disco.'
          ),
          sl(
            'Transformações e ações: avaliação preguiçosa',
            'Em Spark você descreve o trabalho como uma sequência de TRANSFORMAÇÕES (filtrar, mapear, agrupar), que apenas montam um plano e não executam nada. Só quando você pede um resultado, com uma AÇÃO (contar, mostrar, gravar), o plano roda. Isso é chamado de avaliação preguiçosa (lazy). A vantagem: o sistema enxerga o plano inteiro e pode otimizá-lo, por exemplo juntando etapas ou descartando o que não será usado, antes de gastar qualquer recurso.'
          ),
          sl(
            'Analogia da preguiça com geradores (executado)',
            'Não temos Spark aqui, então este código usa geradores do Python como analogia (não é Spark). As duas linhas "dobro" e "maiores" apenas descrevem o plano: nada é lido, e a mensagem "plano montado" aparece antes de qualquer "lendo". Só ao chamar list(...) (a ação) a cadeia inteira executa, item por item. A ordem das mensagens na saída mostra a execução preguiçosa.',
            `# Analogia da avaliação preguiçosa (lazy) com geradores
def numeros():
    for i in range(1, 6):
        print("lendo", i)
        yield i

# Transformações: só descrevem o plano, nada é lido ainda
dobro = (n * 2 for n in numeros())
maiores = (n for n in dobro if n > 4)
print("plano montado, nada executou")

# Ação: pedir o resultado dispara a execução de toda a cadeia
print("resultado:", list(maiores))

# Saída (executada):
# plano montado, nada executou
# lendo 1
# lendo 2
# lendo 3
# lendo 4
# lendo 5
# resultado: [6, 8, 10]`
          ),
          sl(
            'O DAG: o plano em forma de grafo',
            'Cada transformação depende da anterior, e o conjunto forma um DAG (grafo acíclico dirigido): um desenho de caixas ligadas por setas, em que as setas indicam a ordem e não existem ciclos, ou seja, você nunca volta a uma etapa já feita. O Spark constrói esse DAG, o divide em etapas (stages) e o executa em paralelo pelos nós. Se um pedaço dos dados se perder por falha de um nó, o Spark consegue recalculá-lo refazendo só o trecho do DAG que o gerou, sem precisar de cópia completa.'
          ),
          sl(
            'Exemplo em PySpark (ilustrativo)',
            'A mesma ideia do word count, escrita com a interface Python do Spark (PySpark). Cada linha de transformação monta o plano, e a ação collect() dispara a execução. Lembre: sintaxe e nomes variam entre versões, então confira a documentação do produto na versão em uso. Este código NÃO foi executado nesta máquina.',
            `# Ilustrativo, não executado aqui
linhas = spark.sparkContext.textFile("caminho/do/texto")   # transformação
palavras = linhas.flatMap(lambda l: l.split())             # transformação
pares = palavras.map(lambda p: (p, 1))                     # transformação
contagem = pares.reduceByKey(lambda a, b: a + b)           # transformação
print(contagem.collect())                                  # AÇÃO: executa o plano`
          ),
          sl(
            'Segurança e privacidade no Spark',
            'Spark é só o motor: segurança depende de como o cluster e os dados são configurados. Cuidados: autenticação e autorização no acesso ao cluster, criptografia em trânsito entre nós e em repouso nos dados e nos arquivos temporários que o Spark grava em disco quando falta memória, e controle de acesso à fonte dos dados (conforme a documentação do produto na versão em uso). Cuidado com um hábito comum: mostrar linhas de dados na tela ou em logs para depurar, o que pode expor dado pessoal em registros. Depure com dados fictícios ou mascarados, e nunca coloque credenciais no código, apenas <SEGREDO> vindo de variável de ambiente ou cofre.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual ponto fraco do MapReduce o Spark procura reduzir?', 'b', [
          'A impossibilidade de usar mais de uma máquina no mesmo trabalho, o que o Spark resolve distribuindo o plano',
          'A gravação de resultados intermediários em disco a cada etapa, que pesa em tarefas repetitivas',
          'A exigência de que os dados estejam em formato de planilha',
          'A falta de qualquer forma de tolerar a falha de um nó'
        ], 'O Spark mantém intermediários em memória sempre que possível. O MapReduce já usava várias máquinas, não exige planilha e já tolerava falhas de nós.'),
        mcq('q2', 'O que significa avaliação preguiçosa (lazy) no Spark?', 'c', [
          'O Spark executa cada transformação imediatamente e depois descarta o resultado',
          'O Spark só processa dados nos horários em que o cluster está ocioso, deixando o resto para depois',
          'As transformações só montam um plano, que é executado quando uma ação pede um resultado',
          'O Spark ignora transformações repetidas e executa a primeira'
        ], 'Preguiça significa adiar a execução até haver uma ação, o que permite otimizar o plano inteiro. Executar na hora, aguardar ociosidade e ignorar repetições não descrevem o comportamento.'),
        mcq('q3', 'No exemplo com geradores, a mensagem "plano montado" apareceu antes de qualquer "lendo". Por quê?', 'a', [
          'As duas primeiras linhas apenas descreveram o plano, e a execução só começou ao chamar list(...)',
          'Porque o programa leu os dados logo de início, mas guardou as mensagens do gerador para imprimi-las depois',
          'Porque a função print executa antes de qualquer outra instrução',
          'Porque os geradores são mais lentos e precisaram aguardar o fim de outros processos'
        ], 'Geradores adiam a execução até alguém consumir o resultado, analogia da avaliação preguiçosa. Nada foi lido antes, print não tem prioridade especial e não houve espera por outros processos.'),
        fill('q4', 'Complete: o plano do Spark, com etapas ligadas por setas e sem ciclos, é um ___.', `plano = grafo acíclico dirigido, chamado de ___`, ['dag'], 'DAG significa grafo acíclico dirigido: etapas ligadas pela ordem de dependência, sem ciclos.'),
        mcq('q5', 'Um colega diz que "Spark processa tudo em memória, então precisa de memória maior que os dados". Qual a correção?', 'd', [
          'Ele está certo, e o Spark falha se os dados não couberem inteiros na memória',
          'O Spark não usa memória, trabalha em disco como o MapReduce',
          'O Spark só processa dados menores que 1 GB',
          'O Spark prioriza a memória, mas usa o disco quando o espaço não basta'
        ], 'A memória é preferida, mas o disco entra quando necessário. Por isso não exige que tudo caiba, e ele não depende só de disco nem tem um limite fixo de 1 GB.'),
        mcq('q6', 'Qual das ações é uma AÇÃO (e não uma transformação) na descrição do Spark?', 'c', [
          'Filtrar linhas com um critério, descrevendo o que será feito',
          'Mapear cada palavra para um par (palavra, 1), descrito no plano',
          'Pedir o resultado coletando os dados (por exemplo, collect), o que dispara a execução do plano',
          'Agrupar por chave, que descreve o plano de execução sem processar nenhum dado do conjunto até o fim'
        ], 'Ações pedem resultado e disparam a execução. Filtrar, mapear e agrupar são transformações: apenas montam o plano.'),
        mcq('q7', 'Um desenvolvedor imprime linhas de clientes no log para depurar um trabalho Spark. Qual é a melhor prática?', 'c', [
          'Imprimir os dados reais, já que logs só são lidos pela equipe técnica',
          'Gravar os dados reais em arquivo aberto, para o time consultar depois',
          'Depurar com dados fictícios ou mascarados e manter dados pessoais fora dos logs',
          'Colocar a senha do banco diretamente no código, para o log mostrar de onde vêm os dados'
        ], 'Logs persistem e circulam, então não devem conter dado pessoal; use dados fictícios ou mascarados. Senhas não vão no código: usam-se variáveis de ambiente ou cofre.'),
        fill('q8', 'Complete o nome do tipo de avaliação em que as transformações só rodam quando uma ação pede o resultado.', `avaliação ___ (lazy): só executa quando há uma ação`, ['preguiçosa', 'preguicosa', 'lazy'], 'Avaliação preguiçosa (lazy) adia a execução até uma ação.')
      ]
    },
    {
      id: 'bdb-28-dataframes-conceito',
      title: 'DataFrames: o conceito',
      goal: 'Entender o DataFrame como tabela com colunas nomeadas, comparar com listas e com SQL e ver como as operações se parecem entre ferramentas.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é um DataFrame',
            'Um DataFrame é uma estrutura de dados em forma de tabela: linhas e colunas, em que cada coluna tem um nome e um tipo (número, texto, data). Ele existe em várias ferramentas (pandas, Spark e outras) com o mesmo espírito: você manipula a tabela por operações com nomes de coluna, sem escrever laços linha a linha. O conceito importa mais que a ferramenta: se você entende uma tabela com colunas nomeadas, entende qualquer DataFrame.'
          ),
          sl(
            'Por que não só listas',
            'Imagine guardar clientes como uma lista de listas: [["Ana", "SP", 100.0], ...]. Para somar o valor, você precisa lembrar que o valor é a posição 2, e isso é frágil: se alguém inserir uma coluna, tudo quebra. Com colunas NOMEADAS, você diz "valor" e pronto. Além disso, como todos os valores de uma coluna têm o mesmo tipo, o sistema pode armazená-los de forma compacta e processá-los em bloco (lembra da lição de armazenamento por coluna?).'
          ),
          sl(
            'Um "DataFrame" didático e o mesmo em SQL (executado)',
            'Aqui montamos um dicionário em que cada chave é o nome da coluna e o valor é a lista dos dados daquela coluna: é uma tabela por colunas, simulando um DataFrame (não é uma biblioteca de DataFrame). Primeiro filtramos as linhas com valor maior que 40; depois agrupamos por cidade e somamos. Por fim, a MESMA consulta é feita em SQL no SQLite, com SELECT, SUM e GROUP BY. As respostas são equivalentes: filtrar, agrupar e agregar são as mesmas ideias com sintaxes diferentes. Dados fictícios.',
            `import sqlite3
# "DataFrame" didático: dicionário de colunas nomeadas
df = {
    'cliente': ['Ana', 'Bruno', 'Carla', 'Diego'],
    'cidade':  ['SP', 'RJ', 'SP', 'MG'],
    'valor':   [100.0, 50.0, 70.0, 30.0],
}
# filtrar valor > 40
idx = [i for i, v in enumerate(df['valor']) if v > 40]
filtrado = {col: [vals[i] for i in idx] for col, vals in df.items()}
print(filtrado)
# agrupar por cidade e somar
soma = {}
for c, v in zip(df['cidade'], df['valor']):
    soma[c] = soma.get(c, 0) + v
print(soma)

# o mesmo em SQL
con = sqlite3.connect(':memory:')
con.execute('CREATE TABLE t (cliente TEXT, cidade TEXT, valor REAL)')
con.executemany('INSERT INTO t VALUES (?,?,?)', zip(df['cliente'], df['cidade'], df['valor']))
print(con.execute('SELECT cidade, SUM(valor) FROM t GROUP BY cidade ORDER BY cidade').fetchall())

# Saída (executada):
# {'cliente': ['Ana', 'Bruno', 'Carla'], 'cidade': ['SP', 'RJ', 'SP'], 'valor': [100.0, 50.0, 70.0]}
# {'SP': 170.0, 'RJ': 50.0, 'MG': 30.0}
# [('MG', 30.0), ('RJ', 50.0), ('SP', 170.0)]`
          ),
          sl(
            'As operações essenciais',
            'Quase tudo o que se faz com DataFrames cabe em poucas operações: SELECIONAR colunas (SELECT), FILTRAR linhas (WHERE), CRIAR colunas calculadas, AGRUPAR e AGREGAR (GROUP BY com soma, contagem, média), JUNTAR tabelas (JOIN) e ORDENAR. Se você sabe SQL, já sabe o que o DataFrame faz: muda a sintaxe, não a lógica. Erro comum: tentar percorrer o DataFrame com um laço linha a linha, o que é lento; prefira operações sobre colunas inteiras.'
          ),
          sl(
            'DataFrame no Spark (ilustrativo)',
            'No Spark, o DataFrame é distribuído: suas linhas ficam espalhadas por várias máquinas, mas você escreve como se fosse uma tabela só. As operações são transformações preguiçosas (lição anterior), e o Spark monta e otimiza o plano antes de executar. Observe como o código lembra o SQL: filter equivale a WHERE, groupBy a GROUP BY, agg a SUM. Este trecho é ilustrativo e NÃO foi executado aqui; a sintaxe muda entre versões, então confira a documentação do produto na versão em uso.',
            `# Ilustrativo, não executado aqui (PySpark)
df = spark.read.csv("caminho/vendas.csv", header=True, inferSchema=True)

resultado = (
    df.filter(df.valor > 40)          # WHERE valor > 40
      .groupBy("cidade")              # GROUP BY cidade
      .sum("valor")                   # SUM(valor)
)
resultado.show()                      # ação: dispara a execução`
          ),
          sl(
            'Esquema, tipos e privacidade',
            'Cada coluna tem um tipo, e conferir os tipos no começo evita erros (um "valor" lido como texto não soma). Tenha cuidado com colunas de dado pessoal: antes de mostrar, exportar ou compartilhar um DataFrame, remova ou mascare colunas desnecessárias (minimização), pseudonimize identificadores (o que NÃO é anonimizar) e evite imprimir linhas reais em telas, notebooks ou logs. Notebooks costumam guardar a saída dentro do arquivo, e isso pode vazar dado pessoal ao compartilhar o notebook: limpe as saídas antes. Use sempre dados fictícios para exemplos e testes.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual alternativa descreve melhor um DataFrame?', 'b', [
          'Um arquivo de texto sem estrutura de colunas, que precisa ser lido linha a linha por laços em cada consulta',
          'Uma tabela com linhas e colunas nomeadas e tipadas, manipulada por operações como filtrar e agrupar',
          'Uma cópia de segurança de um banco de dados inteiro',
          'Um programa que distribui blocos de arquivos entre máquinas'
        ], 'O DataFrame é a tabela com colunas nomeadas e tipos. Texto sem estrutura, backup e distribuição de blocos são conceitos distintos.'),
        mcq('q2', 'Qual a vantagem de usar colunas nomeadas em vez de uma lista de listas acessada por posição?', 'b', [
          'O programa ocupa menos memória por definição, em qualquer ferramenta e tamanho de dados',
          'O código fica mais legível e não quebra se a ordem das colunas mudar',
          'As colunas nomeadas dispensam a necessidade de tipos nos dados',
          'Elas impedem que dados pessoais apareçam na tabela'
        ], 'Nomes dão clareza e robustez à ordem. Isso não garante economia de memória, não elimina tipos e não tem relação com privacidade.'),
        mcq('q3', 'Na saída do exemplo, a soma por cidade deu SP: 170.0. De onde vem esse número?', 'c', [
          'Da soma dos valores da tabela inteira, que também é 170.0',
          'Da média dos valores das cidades SP, RJ e MG',
          'Da soma de 100.0 (Ana) e 70.0 (Carla), as duas linhas de SP',
          'Do maior valor da tabela somado ao menor valor'
        ], 'As duas linhas com cidade SP têm valor 100.0 e 70.0, que somam 170.0. A soma geral seria 250.0, e as outras opções não correspondem ao agrupamento por cidade.'),
        fill('q4', 'Complete o comando SQL que agrupa as linhas por cidade.', `SELECT cidade, SUM(valor)
FROM t
___ BY cidade`, ['group'], 'GROUP BY agrupa as linhas pelo valor da coluna indicada para aplicar agregações como SUM.'),
        mcq('q5', 'Em um DataFrame, qual operação equivale ao WHERE do SQL?', 'b', [
          'Ordenar as linhas por uma coluna',
          'Filtrar linhas por uma condição',
          'Juntar duas tabelas por uma chave',
          'Renomear as colunas do resultado'
        ], 'WHERE filtra linhas segundo uma condição. Ordenar é ORDER BY, juntar é JOIN e renomear é AS.'),
        mcq('q6', 'Um analista percorre um DataFrame enorme com um laço linha a linha. Qual é a recomendação?', 'a', [
          'Preferir operações sobre colunas inteiras, que são mais rápidas e aproveitam a otimização da ferramenta',
          'Manter o laço, pois laços são mais rápidos que operações de coluna',
          'Converter o DataFrame em texto e usar buscas manuais',
          'Dividir o DataFrame em uma tabela para cada linha'
        ], 'Operações vetorizadas sobre colunas são mais rápidas e permitem otimização, inclusive distribuída. Laços linha a linha costumam ser mais lentos, e converter em texto ou criar uma tabela por linha piora tudo.'),
        mcq('q7', 'Um notebook com DataFrame mostrou clientes reais na saída e vai ser compartilhado com outra equipe. Qual é o cuidado correto?', 'b', [
          'Compartilhar assim mesmo, pois a saída exibida no notebook não faz parte do arquivo e some ao enviar para outra pessoa',
          'Limpar as saídas, mascarar ou remover as colunas pessoais e usar dados fictícios em exemplos',
          'Apagar só o nome do arquivo e manter os dados na saída',
          'Enviar o notebook por mensagem aberta, para a outra equipe acessar mais rápido'
        ], 'Notebooks guardam as saídas dentro do arquivo, então é preciso limpá-las e mascarar o que for pessoal. A saída faz parte do arquivo, o nome do arquivo não protege dados e canal aberto amplia a exposição.'),
        fill('q8', 'Complete a operação equivalente ao WHERE do SQL em PySpark: df.___(df.valor > 40).', `df.___(df.valor > 40)   # equivale a WHERE valor > 40`, ['filter', 'where'], 'filter (ou where) seleciona as linhas que atendem à condição, como o WHERE do SQL.')
      ]
    },
    {
      id: 'bdb-29-memoria-x-disco',
      title: 'Memória x disco',
      goal: 'Compreender a diferença de velocidade entre memória e disco, a ideia de cache e por que manter dados em memória acelera o processamento.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Dois lugares para guardar dados',
            'Um computador guarda dados em lugares diferentes. A memória (RAM) é rápida, cara e volátil: perde tudo quando a energia acaba. O disco (HD ou SSD) é bem mais lento, mais barato por gigabyte e persistente: o dado continua lá depois de desligar. Os programas só trabalham diretamente com o que está na memória, então o dado precisa ser lido do disco para a memória antes de ser usado. Entre os dois, a diferença de velocidade é enorme.'
          ),
          sl(
            'Ordens de grandeza (sem números exatos)',
            'Pense numa escada de velocidade: o cache do processador é o mais rápido, depois a memória RAM, depois o SSD, depois o disco rígido tradicional, e por fim a rede (buscar dado em outra máquina). Cada degrau costuma ser muitas vezes mais lento que o anterior: da RAM para o disco falamos de diferenças de ordens de grandeza, isto é, de dezenas, centenas, milhares de vezes, conforme o hardware. Não decore números: valores exatos variam com o equipamento e mudam com o tempo. Guarde a ESCALA: perto do processador é rápido, longe é lento.'
          ),
          sl(
            'Cache: guardar perto o que se usa muito',
            'Cache é guardar uma cópia do dado num lugar mais rápido, para a próxima vez que ele for pedido. Se o dado está lá, é um acerto (cache hit) e a resposta é rápida; se não está, é uma falha (cache miss) e é preciso buscar na fonte mais lenta, e então guardar uma cópia. Exemplos: o navegador guarda imagens já baixadas; um banco guarda em memória as páginas mais usadas; Redis é um sistema que guarda dados em memória e costuma servir de cache. Cache funciona porque os acessos não são aleatórios: alguns dados são muito mais pedidos que outros.'
          ),
          sl(
            'Medindo memória, disco e cache (executado, tempos variam por máquina)',
            'O código soma dois milhões de números de duas formas: já na memória (uma lista) e lendo de um arquivo no disco, linha a linha. Ele não imprime os tempos, só confere comparações (os tempos exatos variam por máquina e não devem ser generalizados): ler do arquivo é mais lento que somar da memória, e a segunda chamada de uma função cara, que usa um dicionário como cache, é mais rápida que a primeira. Atenção: nesse teste o disco também envolve conversão de texto, então use só a ideia de ordem de grandeza, não conclusões sobre tecnologias.',
            `import time
# ordem de grandeza relativa (varia por máquina)
N = 2_000_000
dados = list(range(N))
t = time.perf_counter(); s = sum(dados); mem = time.perf_counter() - t
with open('tmp.txt', 'w') as f:
    f.write('\\n'.join(map(str, dados)))
t = time.perf_counter()
s2 = 0
with open('tmp.txt') as f:
    for linha in f:
        s2 += int(linha)
disco = time.perf_counter() - t
print('mesma soma:', s == s2)
print('ler do arquivo e mais lento que somar da memoria:', disco > mem)

cache = {}
def caro(n):
    if n not in cache:
        cache[n] = sum(i * i for i in range(n))
    return cache[n]
t = time.perf_counter(); caro(300000); a = time.perf_counter() - t
t = time.perf_counter(); caro(300000); b = time.perf_counter() - t
print('segunda chamada (cache) mais rapida:', b < a)

# Saída (executada):
# mesma soma: True
# ler do arquivo e mais lento que somar da memoria: True
# segunda chamada (cache) mais rapida: True`
          ),
          sl(
            'Por que a memória acelera o Big Data',
            'Quando um algoritmo lê os mesmos dados várias vezes, cada leitura do disco custa muito tempo, e manter os dados na memória evita isso. É exatamente a ideia do Spark. Mas memória é cara e limitada, então não dá para guardar petabytes nela: o projeto de sistemas de dados é decidir O QUE fica em memória (os dados quentes, usados com frequência), o que fica em SSD e o que fica em disco ou armazenamento barato (os dados frios, raramente usados). Essa divisão em quente, morno e frio ajuda a economizar.'
          ),
          sl(
            'O preço do cache: dado desatualizado',
            'O cache traz um problema clássico: a cópia pode ficar desatualizada se o dado original mudar. Soluções: definir um tempo de vida (TTL, o prazo depois do qual a cópia é descartada) ou apagar a cópia quando o original muda (invalidação). Há uma frase conhecida entre programadores dizendo que invalidar cache é um dos problemas difíceis da computação. Erro comum: esquecer que cache e memória são voláteis: dados importantes não podem existir só na memória, senão uma queda de energia os perde.'
          ),
          sl(
            'Privacidade e segurança em memória e cache',
            'Dados pessoais também ficam em memória e em cache. Cuidados: não guarde em cache dados pessoais por mais tempo que o necessário (use TTL curto), nunca coloque dados sensíveis em cache compartilhado sem controle de acesso, proteja caches e sistemas em memória (como Redis) com autenticação, criptografia em trânsito e rede restrita, e lembre que o cache também precisa ser limpo quando um dado é eliminado a pedido do titular. Cuidado ainda com arquivos temporários que o sistema grava em disco quando falta memória: eles podem conter dado pessoal e devem ser apagados e criptografados.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual característica distingue a memória RAM do disco?', 'd', [
          'A RAM é mais lenta, porém persistente: mantém o dado mesmo com o computador desligado',
          'A RAM e o disco têm a mesma velocidade, e só o preço por gigabyte diferencia os dois',
          'A RAM é mais barata por gigabyte, e por isso computadores têm mais RAM que disco',
          'A RAM é bem mais rápida, porém volátil: perde os dados quando falta energia'
        ], 'A memória é rápida e volátil; o disco é mais lento e persistente. As outras opções invertem velocidade, persistência ou preço.'),
        mcq('q2', 'O que é um cache hit (acerto de cache)?', 'a', [
          'O dado pedido já estava na cópia rápida, então a resposta saiu sem buscar na fonte lenta',
          'O dado pedido não estava no cache e foi buscado na fonte original, passando a ser guardado ali',
          'O cache foi apagado por completo para liberar espaço',
          'O dado foi criptografado antes de entrar no cache'
        ], 'Hit é encontrar o dado no cache. Buscar na fonte é um miss, apagar é invalidação ou limpeza e criptografar é outro tema.'),
        mcq('q3', 'No exemplo executado, por que a segunda chamada da função caro(300000) é mais rápida?', 'a', [
          'O resultado da primeira chamada ficou guardado no dicionário cache e foi reaproveitado',
          'O Python recompila o código em outra linguagem mais rápida na segunda chamada, e por isso ela termina antes',
          'A função fica menos precisa e calcula só metade dos números na segunda vez',
          'O disco rígido do computador esquentou e passou a responder mais depressa'
        ], 'A função consulta o dicionário antes de calcular, e na segunda chamada o resultado já existe. Não há recompilação, redução de precisão nem efeito do disco.'),
        fill('q4', 'Complete: guardar uma cópia do dado num lugar mais rápido, para pedidos futuros, é usar um ___.', `___ = cópia rápida de dados muito pedidos (hit ou miss)`, ['cache'], 'Cache é a cópia guardada em local mais rápido; hit é acerto e miss é falha.'),
        mcq('q5', 'Um site guarda em cache o preço de um produto por tempo indefinido. O preço muda, mas os clientes continuam vendo o antigo. Qual mecanismo ajuda?', 'c', [
          'Aumentar a memória do servidor, para que o cache fique maior',
          'Desligar a replicação do banco de dados',
          'Definir um TTL ou invalidar a cópia quando o preço original mudar',
          'Trocar o disco por outro com mais capacidade'
        ], 'O problema é de cópia desatualizada, tratada por expiração (TTL) ou invalidação. Mais memória, replicação e capacidade de disco não resolvem isso.'),
        mcq('q6', 'Por que ferramentas como o Spark tentam manter dados em memória ao repetir cálculos sobre os mesmos dados?', 'd', [
          'Porque a memória guarda os dados mesmo sem energia, e por isso é melhor que o disco em qualquer situação',
          'Porque o disco não consegue guardar arquivos grandes',
          'Porque a memória é mais barata que o disco por gigabyte',
          'Porque ler do disco a cada passada custa muito mais tempo que reutilizar o dado já na memória'
        ], 'A razão é a velocidade: reutilizar da memória evita leituras lentas. A memória não é persistente, o disco guarda arquivos grandes e a memória é mais cara por gigabyte.'),
        mcq('q7', 'Um cache guarda perfis de clientes com dados pessoais e é acessível por toda a rede interna sem senha. Qual é a melhor correção?', 'b', [
          'Manter como está, pois o cache é temporário e dados guardados nele não entram nas obrigações da LGPD sobre segurança',
          'Exigir autenticação, restringir a rede, criptografar o tráfego e usar TTL curto para o que for pessoal',
          'Aumentar o tempo de vida dos dados no cache, para que fiquem mais seguros',
          'Copiar o cache para o notebook de cada desenvolvedor, para testes locais'
        ], 'Cache com dado pessoal exige acesso controlado, proteção do tráfego e retenção curta. Dado em cache continua sendo dado pessoal, aumentar o tempo de vida amplia o risco e copiar para notebooks multiplica a exposição.'),
        fill('q8', 'Complete: a memória principal do computador, rápida e volátil, é chamada de ___.', `___ = memória principal, rápida, perde os dados sem energia`, ['ram', 'memória', 'memoria'], 'A RAM é a memória principal, rápida e volátil.')
      ]
    },
    {
      id: 'bdb-30-metadados-esquema-e-catalogo',
      title: 'Metadados, esquema e catálogo',
      goal: 'Entender o que são metadados, esquema e catálogo de dados, e como eles ajudam a organização, a qualidade e a proteção de dados pessoais.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que são metadados',
            'Metadados são dados sobre os dados: informações que descrevem outro dado. Num arquivo: o nome, o tamanho, a data de criação, o formato, quem é o dono. Numa tabela: os nomes das colunas, os tipos, quando foi atualizada, de onde veio. Os metadados não substituem o dado, mas sem eles o dado fica quase inútil, porque ninguém sabe o que significa ou se pode confiar. Você já viu metadados quando o nó mestre do HDFS guardava o mapa dos blocos.'
          ),
          sl(
            'Esquema: a estrutura dos dados',
            'O esquema (schema) descreve a estrutura de um conjunto de dados: quais colunas existem, o tipo de cada uma (número, texto, data), se aceitam vazio e quais são as regras (por exemplo, "nome é obrigatório"). Num banco relacional o esquema é verificado a cada gravação: dado fora do esquema é recusado. Você viu que, em lagos de dados, o esquema pode ser aplicado só na leitura. Com esquema, erros aparecem cedo e as pessoas sabem o que esperar dos dados.'
          ),
          sl(
            'Consultando o esquema e testando uma regra (executado)',
            'O código cria uma tabela "clientes" em SQLite (dados fictícios, só estrutura). A coluna nome é declarada NOT NULL, ou seja, não aceita vazio. PRAGMA table_info mostra os metadados da tabela: para cada coluna, a posição, o nome, o tipo, se é obrigatória (1) e se é chave primária. A consulta a sqlite_master lista as tabelas existentes (o catálogo interno do SQLite). Por fim, uma tentativa de gravar nome vazio é recusada, e o erro mostra o esquema fazendo valer a regra. Repare que a coluna se chama email_hash: guardamos um código derivado, não o e-mail.',
            `import sqlite3
con = sqlite3.connect(':memory:')
con.execute('CREATE TABLE clientes (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, email_hash TEXT, criado_em TEXT)')
for col in con.execute('PRAGMA table_info(clientes)'):
    print(col)
print([r[0] for r in con.execute("SELECT name FROM sqlite_master WHERE type='table'")])
try:
    con.execute("INSERT INTO clientes (id, nome) VALUES (1, NULL)")
except sqlite3.IntegrityError as e:
    print('erro de esquema:', e)

# Saída (executada):
# (0, 'id', 'INTEGER', 0, None, 1)
# (1, 'nome', 'TEXT', 1, None, 0)
# (2, 'email_hash', 'TEXT', 0, None, 0)
# (3, 'criado_em', 'TEXT', 0, None, 0)
# ['clientes']
# erro de esquema: NOT NULL constraint failed: clientes.nome`
          ),
          sl(
            'Catálogo de dados',
            'Um catálogo de dados é como o catálogo de uma biblioteca: um inventário organizado e pesquisável de todos os conjuntos de dados da organização. Para cada um ele registra: o que é, de onde vem, quem é o responsável (dono), o esquema, quando foi atualizado, quais regras de qualidade se aplicam e quem pode acessar. Um catálogo evita o pântano de dados que você viu na lição de lagos, porque responde "onde está o dado de vendas e posso confiar nele?". No ecossistema Hadoop, o metastore do Hive cumpre parte desse papel.'
          ),
          sl(
            'Linhagem e glossário',
            'Dois recursos complementam o catálogo. A linhagem (lineage) registra o caminho do dado: de qual fonte nasceu e por quais transformações passou até chegar ao relatório. Serve para descobrir a origem de um número estranho e para saber o que será afetado se uma fonte mudar. O glossário de negócio define os termos: o que significa "cliente ativo" ou "venda líquida", para que áreas diferentes não calculem a mesma palavra de formas diferentes. Erro comum: confiar num painel sem saber a definição por trás dele.'
          ),
          sl(
            'Metadados e a proteção de dados pessoais',
            'Os metadados são o instrumento mais prático da governança de dados pessoais. No catálogo, marque (classifique) cada coluna: pessoal, sensível, público, interno. Registre a finalidade do uso, o prazo de retenção e quem pode acessar. Com isso é possível responder: onde estão os dados de uma pessoa? Quem pode ver essa coluna? Quando ela deve ser eliminada? A LGPD (Lei 13.709/2018) trata de princípios como finalidade, necessidade e segurança; este curso dá só a visão geral e não substitui orientação jurídica. Um catálogo bem mantido facilita atender a pedidos de titulares e a auditorias.'
          ),
          sl(
            'Cuidados com os próprios metadados',
            'Metadados também podem expor informação: nomes de arquivo com CPF, nomes de colunas reveladores, descrições com exemplos reais. Regras: nunca coloque dado pessoal em nomes de arquivos, pastas, tabelas ou colunas; use exemplos fictícios nas descrições; restrinja o acesso ao catálogo conforme o papel das pessoas (nem todos precisam ver a descrição de dados sensíveis); e registre as alterações de esquema (quem mudou o quê e quando). Mudanças de esquema sem aviso são uma das causas mais comuns de pipelines quebrados: o catálogo ajuda a avisar quem depende do dado.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual alternativa define melhor metadados?', 'a', [
          'Dados que descrevem outros dados, como nome, tipo, dono e data de atualização',
          'Cópias de segurança dos dados de produção, guardadas em outra região por precaução',
          'Resultados de cálculos feitos por um relatório, já agregados',
          'Dados pessoais que identificam diretamente uma pessoa'
        ], 'Metadados descrevem os dados. Cópias de segurança, resultados agregados e dados pessoais identificáveis são outros assuntos.'),
        mcq('q2', 'No exemplo executado, o que aconteceu ao tentar inserir um cliente com nome vazio (NULL)?', 'b', [
          'A linha foi gravada com o nome preenchido automaticamente',
          'O esquema recusou a gravação, pois a coluna nome foi declarada NOT NULL',
          'O banco criou uma nova coluna para guardar o valor vazio',
          'A gravação foi aceita normalmente e o erro só apareceria quando alguém fizesse uma consulta futura'
        ], 'NOT NULL faz parte do esquema, e o banco recusou a linha na gravação. Não houve preenchimento automático, nova coluna ou aceitação silenciosa.'),
        mcq('q3', 'Uma empresa quer saber onde estão os dados de vendas, quem é o responsável por eles e se são confiáveis. Qual recurso responde a isso?', 'b', [
          'Um backup completo dos bancos de dados de produção, que contém os dados que a empresa guarda',
          'Um catálogo de dados, com descrição, dono, esquema, qualidade e acessos de cada conjunto',
          'Uma réplica extra do banco, para ler com mais velocidade',
          'Uma partição por hash nas tabelas de vendas'
        ], 'O catálogo é o inventário pesquisável dos dados com seus responsáveis e regras. Backup, réplica e partição tratam de outras necessidades.'),
        fill('q4', 'Complete o termo que descreve a estrutura de um conjunto de dados: colunas, tipos e regras.', `___ = estrutura dos dados: colunas, tipos e regras`, ['esquema', 'schema'], 'O esquema define as colunas, os tipos e as regras de um conjunto de dados.'),
        mcq('q5', 'Um relatório mostra um número que ninguém entende. O que a linhagem de dados ajuda a fazer?', 'd', [
          'Aumentar a velocidade de leitura das tabelas usadas no relatório, reduzindo o tempo das consultas',
          'Criptografar os dados do relatório automaticamente',
          'Reduzir o número de réplicas do banco para economizar espaço',
          'Rastrear de qual fonte o dado veio e por quais transformações passou até o relatório'
        ], 'Linhagem é o caminho do dado da origem até o consumo, útil para investigar números estranhos. Ela não acelera leituras, não criptografa e não mexe em réplicas.'),
        mcq('q6', 'Por que o glossário de negócio é útil junto ao catálogo?', 'c', [
          'Guarda os dados em formato colunar, para consultas mais rápidas',
          'Substitui o esquema, tornando desnecessário definir colunas',
          'Define os termos, como "cliente ativo", para que áreas diferentes não calculem o mesmo conceito de formas diferentes',
          'Faz o backup automático das tabelas citadas'
        ], 'O glossário padroniza os significados do negócio. Formato colunar, esquema e backup são assuntos diferentes.'),
        mcq('q7', 'Como o catálogo ajuda na proteção de dados pessoais?', 'b', [
          'Torna os dados anônimos assim que são catalogados',
          'Permite classificar colunas, registrar finalidade e retenção e saber quem acessa e onde estão os dados de uma pessoa',
          'Dispensa criptografia, pois o catálogo já protege os arquivos',
          'Elimina automaticamente todas as cópias de qualquer dado pessoal'
        ], 'A classificação e o registro de finalidade, retenção e acesso orientam a governança. O catálogo não anonimiza, não substitui criptografia e não elimina dados sozinho.'),
        fill('q8', 'Complete: os dados que descrevem outros dados (nome, tipo, dono, data) são chamados de ___.', `___ = dados sobre os dados`, ['metadados', 'metadado', 'metadata'], 'Metadados descrevem os dados: nome, tipo, dono, data de atualização e muito mais.')
      ]
    },
    {
      id: 'bdb-31-qualidade-de-dados',
      title: 'Qualidade de dados: nulos, duplicatas, outliers e formatos',
      goal: 'Reconhecer os quatro defeitos mais comuns em dados (nulos, duplicatas, outliers e formatos inconsistentes) e detectá-los com código.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que a qualidade vem antes da análise',
            'Qualidade de dados é o quanto os dados estão corretos, completos e consistentes para o uso que você quer fazer deles. Existe um ditado antigo: "lixo entra, lixo sai". Se os dados de entrada têm erros, qualquer relatório, gráfico ou modelo construído sobre eles herda os erros, e com cara de resultado confiável. Em Big Data o problema cresce: com milhões de linhas ninguém consegue olhar uma por uma, então a verificação precisa ser feita por código, de forma automática e repetível. Mesmo a LGPD, em visão geral, traz o princípio de que dados pessoais devem ser exatos e atualizados (isto não substitui orientação jurídica).'
          ),
          sl(
            'Nulos: o dado que falta',
            'Nulo é um campo sem valor: ausente, vazio ou desconhecido. Em Python aparece como None, em SQL como NULL, em arquivos CSV como texto vazio. Existem também nulos disfarçados: valores combinados como -1, 0, "N/A" ou "desconhecido" que na verdade significam "não sei". Nulo NÃO é zero: zero é um valor (o cliente comprou R$ 0), nulo é ausência de informação. Erro comum: preencher nulos com zero sem pensar e, com isso, puxar a média para baixo.'
          ),
          sl(
            'Duplicatas: o mesmo fato contado duas vezes',
            'Duplicata é um registro repetido que representa a mesma coisa do mundo real. Surge quando um sistema reenvia uma mensagem, quando um pipeline é executado duas vezes sobre o mesmo arquivo ou quando o mesmo cliente é cadastrado em dois sistemas. Para detectar, escolhemos uma chave (por exemplo o id do pedido): se a mesma chave aparece mais de uma vez, há repetição. O efeito é direto: somas e contagens ficam infladas, e a empresa acredita que vendeu mais do que vendeu.'
          ),
          sl(
            'Outliers e formatos inconsistentes',
            'Outlier é um valor muito distante do comportamento normal dos demais, como um pedido de 95000 quando todos os outros ficam perto de 100. Pode ser erro (alguém digitou um zero a mais) ou um fato real e raro (uma venda corporativa). Por isso a regra é: detectar, INVESTIGAR e só então decidir; apagar sem olhar pode jogar fora o dado mais importante. Formato inconsistente é o mesmo tipo de informação escrita de jeitos diferentes: datas como 07/03/2024 e 2024-03-07, "Recife", " recife" e "RECIFE", telefones com e sem parênteses. Eles quebram agrupamentos: o computador trata cada grafia como um valor diferente.'
          ),
          sl(
            'Detectando os quatro defeitos em Python',
            'O código abaixo foi executado de verdade. O que ele faz, linha a linha: monta uma lista de pedidos fictícios (cada pedido é um dicionário com id, cliente, valor e data); acha nulos testando "is None" ou texto vazio; usa Counter para contar quantas vezes cada id aparece e lista os que passam de uma vez; confere se a data tem o formato AAAA-MM-DD olhando as posições dos hífens; e marca como possível outlier quem passa de dez vezes a mediana (o valor do meio da lista ordenada). Repare que a regra dos "dez vezes" é só uma escolha simples para o exemplo: em dados reais você ajusta ao contexto.',
            `from collections import Counter

# Dados FICTÍCIOS de pedidos, com defeitos de propósito
pedidos = [
    {"id": 1, "cliente": "Ana",   "valor": 120.5,  "data": "2024-03-05"},
    {"id": 2, "cliente": "Bruno", "valor": None,   "data": "2024-03-06"},
    {"id": 3, "cliente": "Carla", "valor": 98.0,   "data": "07/03/2024"},
    {"id": 3, "cliente": "Carla", "valor": 98.0,   "data": "07/03/2024"},
    {"id": 4, "cliente": "",      "valor": 75.0,   "data": "2024-03-08"},
    {"id": 5, "cliente": "Diego", "valor": 110.0,  "data": "2024-03-09"},
    {"id": 6, "cliente": "Eva",   "valor": 95000.0, "data": "2024-03-10"},
    {"id": 7, "cliente": "Fabio", "valor": 130.0,  "data": "2024-03-11"},
]

# 1) nulos: valor ausente (None) ou texto vazio
nulos = [p["id"] for p in pedidos if p["valor"] is None or p["cliente"] == ""]
print("com campo nulo/vazio:", nulos)

# 2) duplicatas: ids que aparecem mais de uma vez
contagem = Counter(p["id"] for p in pedidos)
print("ids duplicados:", [i for i, n in contagem.items() if n > 1])

# 3) formato inconsistente: data deve ser AAAA-MM-DD
def formato_ok(d):
    return len(d) == 10 and d[4] == "-" and d[7] == "-"
print("datas fora do padrao:", [p["id"] for p in pedidos if not formato_ok(p["data"])])

# 4) outlier: valor muito distante da mediana (regra simples: > 10x a mediana)
valores = sorted(p["valor"] for p in pedidos if p["valor"] is not None)
mediana = valores[len(valores) // 2]
print("mediana:", mediana)
print("possiveis outliers:", [p["id"] for p in pedidos if p["valor"] and p["valor"] > 10 * mediana])

# Saída real (executado nesta máquina):
# com campo nulo/vazio: [2, 4]
# ids duplicados: [3]
# datas fora do padrao: [3, 3]
# mediana: 110.0
# possiveis outliers: [6]`
          ),
          sl(
            'Dimensões de qualidade e como medir',
            'Para falar de qualidade de forma organizada, usamos dimensões: completude (quanto falta, medido pela porcentagem de nulos em cada coluna), unicidade (cada registro aparece uma vez), validade (o valor respeita as regras, como data em formato válido e idade entre 0 e 120), consistência (o mesmo fato bate entre sistemas) e atualidade (o dado está recente o bastante). Em pipelines, essas verificações viram testes automáticos que rodam a cada carga e acendem um alerta quando, por exemplo, a taxa de nulos passa de um limite combinado. Medir por porcentagem por coluna é mais útil do que contar casos soltos, porque mostra onde a fonte está piorando.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Depois de reprocessar o arquivo de ontem, o total de vendas do dia dobrou. Qual é a causa mais provável?', 'a', [
          'O pipeline foi executado duas vezes sobre o mesmo arquivo e gerou registros duplicados que inflaram a soma',
          'Surgiram outliers: algumas vendas tiveram valor alto demais e inflaram a soma total do dia de ontem',
          'Os nulos viraram zero e passaram a ser somados',
          'O formato das datas mudou e o banco recalculou os totais sozinho'
        ], 'Reprocessar sem controle repete os mesmos pedidos; a soma dobra porque a mesma venda entra duas vezes (duplicata). Outliers mudariam poucos valores, nulos preenchidos com zero não aumentam soma e formato de data não recalcula totais.'),
        mcq('q2', 'Uma coluna "idade" usa -1 quando a pessoa não informou. Ao calcular a média sem tratar isso, o que acontece?', 'c', [
          'Nada, porque o valor -1 é ignorado automaticamente pelo cálculo',
          'O cálculo falha, pois valores negativos não podem ser somados',
          'Os -1 entram como se fossem idades reais e puxam a média para baixo',
          'A média sobe, pois o -1 é lido como ausência de limite'
        ], 'O -1 é um nulo disfarçado: se não for convertido em nulo de verdade, o programa o soma como número comum. Ele não é ignorado, não gera erro e, sendo negativo, reduz a média.'),
        mcq('q3', 'Em uma lista de pedidos com valores perto de 100, aparece um pedido de 95000. Qual é a melhor atitude?', 'a', [
          'Investigar a origem: pode ser erro de digitação ou uma venda real, e só então decidir o que fazer',
          'Apagar o registro na hora, porque outliers estragam as análises e nunca refletem vendas reais da empresa',
          'Manter o registro sem olhar, porque dados nunca devem ser alterados',
          'Trocar o valor pela média dos outros, escondendo a diferença'
        ], 'Outlier é um sinal para investigar. Apagar de imediato pode descartar um fato real importante, ignorar mantém um possível erro e substituir pela média inventa um dado.'),
        fill('q4', 'Complete para selecionar os pedidos sem valor (nulo em Python).', `sem_valor = [p["id"] for p in pedidos if p["valor"] is ___]`, ['None'], 'Em Python o nulo é o objeto None, e a comparação correta usa "is None". Zero ou texto vazio são outras coisas.'),
        mcq('q5', 'Uma tabela tem datas como "07/03/2024" e "2024-03-07" na mesma coluna. Qual problema isso causa?', 'b', [
          'Nenhum, porque o computador sempre reconhece todas as datas como iguais',
          'Agrupar ou ordenar por data dá resultados errados, porque cada grafia é tratada como um valor diferente',
          'O arquivo fica corrompido e não pode mais ser aberto por nenhuma ferramenta',
          'A tabela passa a ter linhas duplicadas, pois a data é a chave'
        ], 'É formato inconsistente: sem padronizar, ordenações e agrupamentos misturam grafias. O computador não unifica sozinho, nada é apagado e a data não é chave.'),
        mcq('q6', 'Por que as verificações de qualidade devem ser automatizadas em um ambiente de Big Data?', 'd', [
          'Porque dados grandes nunca têm erros e o teste serve só para registrar',
          'Porque a verificação manual é proibida por qualquer lei de dados',
          'Porque os testes automáticos dispensam a necessidade de definir regras de qualidade para os dados',
          'Porque o volume impede olhar linha a linha, e testes repetidos a cada carga detectam a piora da fonte'
        ], 'Com milhões de linhas, só código consegue conferir tudo e repetir a conferência a cada carga. Dados grandes têm erros como quaisquer outros, nenhuma regra proíbe a conferência manual e o teste detecta, mas não corrige por conta própria.'),
        mcq('q7', 'A coluna "e-mail" tem 2% de nulos hoje e tinha 0,1% no mês passado. O que esse número mostra?', 'a', [
          'A completude da coluna piorou, indicando um problema novo na fonte que merece investigação',
          'A unicidade da coluna piorou, pois passaram a existir e-mails repetidos entre os registros da tabela inteira',
          'O formato dos e-mails está inconsistente entre as linhas',
          'Nada relevante, pois 2% é sempre um valor aceitável para qualquer coluna'
        ], 'Nulos medem completude, e a mudança brusca sugere algo novo na fonte. Unicidade fala de repetição, formato fala de grafia, e aceitar 2% depende do uso da coluna.'),
        fill('q8', 'Complete com a dimensão de qualidade que garante que cada registro aparece uma vez só.', `unicidade = "cada registro aparece uma vez"  # dimensão: ___`, ['unicidade'], 'Unicidade é a dimensão que combate duplicatas. Completude trata de nulos, validade de regras de valor e consistência de coerência entre fontes.')
      ]
    },
    {
      id: 'bdb-32-limpeza-e-transformacao',
      title: 'Limpeza e transformação de dados',
      goal: 'Padronizar texto e datas, tratar nulos e remover duplicatas com Python e SQL, sabendo as consequências de cada escolha.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Limpar não é "consertar no olho"',
            'Limpeza de dados é o conjunto de passos que corrige ou descarta os defeitos que você detectou na lição anterior. Transformação é qualquer mudança de forma: converter texto em número, quebrar uma coluna em duas, juntar tabelas. Uma boa limpeza é feita por código (reproduzível: roda de novo e dá o mesmo resultado), nunca editando o arquivo original à mão. Regra de ouro: mantenha o dado bruto intacto em um lugar e grave o dado limpo em outro, assim você pode refazer a limpeza se descobrir um erro nas regras. Registre também o que foi alterado e quantas linhas foram afetadas.'
          ),
          sl(
            'Padronizar: caixa, espaços e datas',
            'Padronizar é escolher UMA forma de escrever cada informação e aplicar em tudo. Para texto, três ferramentas resolvem muito: remover espaços das pontas (TRIM em SQL, strip em Python), uniformizar a caixa (UPPER/LOWER em SQL, upper/lower/title em Python) e trocar variantes por um valor único (por exemplo "SP" e "São Paulo"). Para datas, o padrão mais seguro é AAAA-MM-DD (ano, mês, dia), porque ordena certo mesmo como texto. Erro comum: converter 07/03/2024 sem saber se é dia/mês ou mês/dia. Descubra o padrão da fonte antes de converter.'
          ),
          sl(
            'Tratar nulos: três caminhos',
            'Diante de um nulo há três caminhos e cada um tem custo. Descartar a linha: simples, mas perde as outras informações dela e pode enviesar a análise se os nulos não forem aleatórios. Preencher com um valor padrão (COALESCE em SQL devolve o primeiro valor que não é nulo): útil quando o padrão faz sentido, como 0 itens em uma contagem, mas perigoso quando inventa informação, como preencher a idade com 0. Manter o nulo e tratá-lo na análise: é o mais honesto, pois funções como AVG do SQL já ignoram nulos. Escolha conforme o significado do campo e deixe a decisão documentada.'
          ),
          sl(
            'Deduplicar',
            'Deduplicar é manter só uma cópia de cada registro repetido. Em SQL, uma técnica poderosa é a função de janela ROW_NUMBER: com PARTITION BY id ela numera 1, 2, 3... as linhas de cada id, e filtrando n = 1 ficamos com a primeira. A janela define o grupo (partição) e a ordem dentro dele; use uma ordem com sentido, como a data mais recente, para escolher qual cópia sobrevive. Em Python, um conjunto (set) de ids já vistos faz o mesmo. Erro comum: usar DISTINCT na linha inteira quando as cópias diferem em uma coluna (como um carimbo de hora): elas não são iguais e o DISTINCT não as junta.'
          ),
          sl(
            'Limpando com SQL e Python (executado)',
            'O código abaixo foi executado. Ele cria, na memória, uma tabela "bruto" (dados fictícios sujos), e uma consulta com WITH (uma "tabela temporária" nomeada, a CTE) aplica TRIM, UPPER, COALESCE e ROW_NUMBER de uma vez. A função padroniza() em Python converte datas DD/MM/AAAA para AAAA-MM-DD cortando o texto nas barras com split.',
            `import sqlite3

con = sqlite3.connect(":memory:")
cur = con.cursor()
cur.execute("CREATE TABLE bruto (id INTEGER, cliente TEXT, cidade TEXT, valor REAL)")
# Dados FICTICIOS e sujos: espacos, caixa diferente, duplicata, nulo
cur.executemany("INSERT INTO bruto VALUES (?, ?, ?, ?)", [
    (1, "  Ana ",  "sao paulo", 120.5),
    (2, "bruno",   "SAO PAULO", None),
    (3, "Carla",   " Recife",   98.0),
    (3, "Carla",   " Recife",   98.0),
    (4, "DIEGO",   "recife",    110.0),
])

# TRIM tira espacos, UPPER padroniza a caixa, COALESCE troca nulo por 0
# ROW_NUMBER numera as repeticoes do mesmo id; ficamos so com a primeira (n = 1)
consulta = """
WITH limpo AS (
  SELECT id,
         UPPER(TRIM(cliente)) AS cliente,
         UPPER(TRIM(cidade))  AS cidade,
         COALESCE(valor, 0)   AS valor,
         ROW_NUMBER() OVER (PARTITION BY id ORDER BY id) AS n
  FROM bruto
)
SELECT id, cliente, cidade, valor FROM limpo WHERE n = 1 ORDER BY id
"""
for linha in cur.execute(consulta):
    print(linha)
print("linhas antes:", cur.execute("SELECT COUNT(*) FROM bruto").fetchone()[0])

# Datas em Python: converter DD/MM/AAAA para AAAA-MM-DD
def padroniza(d):
    if "/" in d:
        dia, mes, ano = d.split("/")
        return f"{ano}-{mes}-{dia}"
    return d
print(padroniza("07/03/2024"), padroniza("2024-03-08"))

# Saída real (executado nesta máquina):
# (1, 'ANA', 'SAO PAULO', 120.5)
# (2, 'BRUNO', 'SAO PAULO', 0)
# (3, 'CARLA', 'RECIFE', 98.0)
# (4, 'DIEGO', 'RECIFE', 110.0)
# linhas antes: 5
# 2024-03-07 2024-03-08`
          ),
          sl(
            'Boas práticas e privacidade na limpeza',
            'Verifique sempre o antes e o depois: contagem de linhas, de nulos e de duplicatas. Se a limpeza descartou linhas, registre quantas e por quê. Mantenha as regras em código versionado, para que outras pessoas entendam e repitam. Do ponto de vista de privacidade, a limpeza é um bom momento para aplicar minimização: não carregue para a camada limpa colunas pessoais que a análise não usa. E cuidado com logs: ao registrar linhas descartadas, grave o id e o motivo, não o conteúdo pessoal da linha.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Por que é recomendado manter o arquivo bruto intacto e gravar o dado limpo em outro lugar?', 'a', [
          'Para poder refazer a limpeza do zero se uma regra estiver errada, sem perder a informação original',
          'Porque arquivos limpos são sempre maiores que os brutos e precisam de outro disco',
          'Porque o arquivo bruto é mais rápido para consultas do que o limpo',
          'Porque a lei proíbe qualquer alteração em arquivos de dados, então toda limpeza deve ser feita em cópia separada'
        ], 'Guardar o bruto permite reprocessar quando se descobre um erro nas regras. Tamanho e velocidade não são o motivo, e nenhuma regra geral proíbe alterar cópias de trabalho.'),
        mcq('q2', 'Qual formato de data é mais seguro para ordenar corretamente mesmo quando armazenado como texto?', 'd', [
          'DD/MM/AAAA, pois o dia aparece primeiro e é a unidade mais usada',
          'MM/DD/AAAA, pois o mês separa melhor os períodos do ano e o texto ordena corretamente por mês e depois por dia',
          'Qualquer formato serve, porque o texto sempre ordena por data',
          'AAAA-MM-DD, pois a ordem alfabética coincide com a ordem cronológica'
        ], 'Com o ano primeiro, comparar texto equivale a comparar datas. Nos formatos com dia ou mês na frente, "01/12" vem antes de "02/01" mesmo sendo dezembro depois de janeiro, e nem todos os formatos ordenam bem.'),
        mcq('q3', 'Uma coluna de quantidade de itens tem nulos quando o cliente não comprou nada. Qual tratamento é razoável?', 'd', [
          'Descartar todas as linhas com nulo, perdendo os clientes que não compraram',
          'Preencher com a média das outras quantidades, inventando compras que não ocorreram',
          'Apagar a coluna inteira da tabela limpa',
          'Preencher com 0, pois neste caso a ausência realmente significa nenhum item'
        ], 'Quando nulo equivale a "nenhum", 0 é fiel ao significado. Descartar tira justamente quem não comprou, e a média e a remoção da coluna distorcem ou perdem informação.'),
        fill('q4', 'Complete a função do SQL que devolve o primeiro valor não nulo (usada para trocar nulo por 0).', `SELECT ___(valor, 0) FROM bruto`, ['COALESCE'], 'COALESCE(valor, 0) devolve valor quando existe e 0 quando é nulo. Escrito em maiúscula ou minúscula, funciona do mesmo jeito.'),
        mcq('q5', 'Na consulta com ROW_NUMBER() OVER (PARTITION BY id ORDER BY id) e filtro n = 1, o que acontece com um id que aparece três vezes?', 'b', [
          'As três linhas permanecem na tabela, pois o filtro n = 1 só remove os ids que aparecem uma única vez',
          'Ele recebe os números 1, 2 e 3, e só a linha numerada 1 permanece no resultado',
          'Nenhuma permanece, pois o filtro remove todo id repetido',
          'As três viram uma só linha somando seus valores numéricos'
        ], 'ROW_NUMBER numera dentro de cada partição; o filtro n = 1 mantém uma cópia por id. Ele não apaga todo o grupo nem soma valores.'),
        mcq('q6', 'Você vai converter "03/04/2024" para AAAA-MM-DD, mas não sabe se a fonte usa dia/mês ou mês/dia. O que fazer?', 'd', [
          'Assumir dia/mês, porque a maioria dos sistemas brasileiros usa esse padrão e o risco de erro é pequeno',
          'Converter nas duas ordens e manter a que parecer mais bonita',
          'Ignorar a coluna de data, pois datas não são úteis em análises',
          'Descobrir o padrão da fonte (documentação ou datas como 25/03) antes de converter'
        ], 'Converter com a ordem errada troca março e abril sem avisar. Confirme com a fonte; datas com dia maior que 12 (como 25/03) revelam a ordem. Assumir ou ignorar a coluna é arriscado.'),
        mcq('q7', 'Qual prática de limpeza respeita melhor a minimização de dados pessoais?', 'a', [
          'Não levar para a camada limpa as colunas pessoais que a análise não usa',
          'Copiar todas as colunas, caso algum dia sejam úteis',
          'Gravar no log o conteúdo completo das linhas descartadas, para facilitar depuração',
          'Manter nomes e CPFs na tabela de análise, mas com letras maiúsculas'
        ], 'Minimização é coletar e manter só o necessário para a finalidade. Copiar tudo, logar conteúdo pessoal e só trocar a caixa não reduzem exposição.'),
        fill('q8', 'Complete com a função de texto do Python que remove espaços do início e do fim.', `nome = "  Ana ".___()`, ['strip'], 'strip() remove espaços das pontas; lstrip e rstrip removem só de um lado.')
      ]
    },
    {
      id: 'bdb-33-estatistica-descritiva-em-escala',
      title: 'Estatística descritiva em escala',
      goal: 'Resumir grandes conjuntos de dados com média, mediana, percentis e desvio, e entender por que a média pode enganar.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Resumir milhões de números em poucos',
            'Estatística descritiva é o conjunto de medidas que resumem dados: em vez de olhar um milhão de valores, olhamos alguns números que descrevem o conjunto. As principais: média (soma dividida pela quantidade), mediana (o valor do meio quando tudo está ordenado), percentil (o valor abaixo do qual está uma certa porcentagem dos dados) e desvio padrão (o quanto os valores costumam se afastar da média). Em Big Data esses resumos são a primeira coisa que se calcula: eles dizem rapidamente se os dados parecem razoáveis.'
          ),
          sl(
            'Média e mediana: quando divergem',
            'A média é sensível a valores extremos: um único valor muito alto a puxa para cima. A mediana não liga para o tamanho dos extremos, só para a posição. Exemplo: sete pessoas ganham cerca de 3000 e uma ganha 120000. A média fica perto de 17000, valor que descreve ninguém, enquanto a mediana fica perto de 3100, que descreve a maioria. Por isso, em dados com cauda longa, como renda, tempo de resposta e tamanho de compra, a mediana (e os percentis) conta uma história mais fiel que a média. Quando média e mediana são muito diferentes, é sinal de assimetria ou de outliers.'
          ),
          sl(
            'Percentis e desvio padrão',
            'O percentil 50 é a própria mediana; o percentil 90 (p90) é o valor abaixo do qual estão 90% dos dados, ou seja, só 10% ficam acima. Em sistemas, p90 e p99 de tempo de resposta mostram a experiência dos usuários mais lentos, algo que a média esconde. O desvio padrão mede o espalhamento: valores todos próximos da média dão desvio pequeno; muito dispersos dão desvio grande. Cuidado: com um outlier gigante o desvio também explode, como no exemplo executado a seguir. O desvio sozinho não diz se a distribuição é simétrica; olhe-o junto com média e mediana.'
          ),
          sl(
            'Calculando com o módulo statistics (executado)',
            'O módulo statistics da biblioteca padrão do Python calcula essas medidas. O código foi executado de verdade. mean e median dão média e mediana; pstdev é o desvio padrão de uma população inteira; quantiles com n=100 devolve os 99 pontos de corte dos percentis (o item de índice 49 é o p50 e o de índice 89 é o p90). Note a distância entre média e mediana causada pelo salário de 120000.',
            `import statistics as st

# Salarios FICTICIOS (em unidades) de uma empresa pequena; um e muito alto
sal = [3000, 3200, 3100, 2900, 3300, 3000, 3150, 120000]
print("media  :", round(st.mean(sal), 1))
print("mediana:", st.median(sal))
print("desvio :", round(st.pstdev(sal), 1))
q = st.quantiles(sal, n=100, method="inclusive")
print("p50:", q[49], "| p90:", round(q[89], 1))

# Media incremental: nao guarda os dados, so a media e a contagem
media, n = 0.0, 0
for x in sal:
    n += 1
    media += (x - media) / n
print("media incremental:", round(media, 1), "| n:", n)

# Saída real (executado nesta máquina):
# media  : 17706.2
# mediana: 3125.0
# desvio : 38663.6
# p50: 3125.0 | p90: 38310.0
# media incremental: 17706.2 | n: 8`
          ),
          sl(
            'Média incremental: sem guardar os dados',
            'Em escala, às vezes os dados não cabem na memória ou chegam em fluxo contínuo (streaming) e não dá para guardar tudo. Aí usamos cálculo incremental: mantemos só a média atual e a contagem, e atualizamos a cada valor novo com a fórmula media = media + (x - media) / n. É o que o final do código acima faz, e o resultado é igual ao da média comum. Essa ideia, resumir sem guardar tudo, é a base de contadores e agregações em streaming. Atenção: percentis exatos exigem os dados ordenados, por isso sistemas grandes usam versões aproximadas deles.'
          ),
          sl(
            'Armadilhas ao resumir dados',
            'Primeira: a média de médias só é correta quando os grupos têm o mesmo tamanho; senão é preciso ponderar pela quantidade. Segunda: resumir esconde subgrupos, e uma média única pode misturar populações muito diferentes. Terceira: mostrar só uma medida (a média) é escolher a que mais convém; mostre média, mediana e algum percentil. Quarta: antes de resumir, limpe (lição anterior): nulos disfarçados como -1 corrompem qualquer estatística.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Em uma empresa, sete funcionários ganham cerca de 3000 e um diretor ganha 120000. Qual medida descreve melhor o salário típico?', 'b', [
          'A média, que fica perto de 17000 e usa todos os valores do conjunto, por isso representa bem a maioria',
          'A mediana, que fica perto de 3000 e não é puxada pelo valor extremo',
          'O desvio padrão, que resume o salário em um número só',
          'O valor máximo, pois mostra o limite que a empresa paga'
        ], 'A mediana ignora a grandeza dos extremos e representa a maioria. A média é puxada pelo diretor, o desvio mede espalhamento (não o valor típico) e o máximo descreve só um caso.'),
        mcq('q2', 'O p90 do tempo de resposta de um serviço é 2 segundos. O que isso significa?', 'c', [
          'A resposta média é de 2 segundos para todos os usuários',
          '90% das respostas levaram exatamente 2 segundos',
          '90% das respostas levaram até 2 segundos, e 10% levaram mais que isso',
          'A resposta média do serviço é de 2 segundos, sendo 90% das medições iguais ou abaixo desse valor médio'
        ], 'Percentil 90 é o valor abaixo do qual estão 90% dos dados. Não é a média, não é igualdade exata e não fala de falhas.'),
        mcq('q3', 'Quando a média de um conjunto é muito maior que a mediana, o que isso costuma indicar?', 'd', [
          'Os dados estão todos muito próximos uns dos outros',
          'Os dados contêm muitos nulos que foram contados como zero, o que abaixa a mediana e mantém a média alta',
          'A mediana foi calculada incorretamente pela biblioteca',
          'Há valores extremamente altos puxando a média, ou seja, distribuição assimétrica com cauda longa'
        ], 'Média bem acima da mediana é a assinatura de poucos valores muito grandes. Dados próximos teriam média e mediana parecidas, e a mediana calculada pelo módulo é confiável.'),
        fill('q4', 'Complete a fórmula da média incremental: a nova média soma à antiga a diferença do valor novo dividida pela contagem.', `media = media + (x - media) / ___`, ['n'], 'Dividimos por n, a quantidade de valores vistos até agora (incluindo o novo). Assim a média é atualizada sem guardar os dados.'),
        mcq('q5', 'Um sistema recebe valores em fluxo contínuo e não pode guardá-los. Qual técnica permite manter a média?', 'a', [
          'Guardar apenas a média atual e a contagem, atualizando a cada valor novo',
          'Guardar todos os valores em disco e recalcular tudo do início a cada valor novo que chega ao sistema',
          'Guardar só o último valor recebido, que representa a média',
          'Esperar o fluxo terminar para somar tudo de uma vez'
        ], 'Média e contagem bastam para atualizar a média. Guardar tudo ou esperar o fim não funciona com fluxos grandes e contínuos, e o último valor não representa o conjunto.'),
        mcq('q6', 'A loja A tem 10 vendas com média 100; a loja B tem 990 vendas com média 50. Qual é a média geral correta?', 'b', [
          '75, pois é a média simples entre 100 e 50, que trata as duas lojas como se tivessem a mesma importância',
          'Perto de 50,5, calculada ponderando cada média pela quantidade de vendas',
          'Perto de 100, pois a loja A tem o maior valor médio',
          'Não é possível calcular sem os valores individuais de cada venda'
        ], '(10x100 + 990x50) / 1000 = 50,5. A média simples das médias (75) ignora os tamanhos dos grupos, e a loja A pesa pouco. Médias e contagens bastam para a conta.'),
        mcq('q7', 'Por que mostrar apenas a média em um relatório pode ser enganoso?', 'c', [
          'Porque a média é matematicamente errada para qualquer conjunto grande',
          'Porque a média só funciona com números inteiros e sempre dá erro quando os dados têm casas decimais ou nulos',
          'Ela esconde assimetria e subgrupos; mediana e percentis completam o quadro',
          'Porque a média muda sempre que o relatório é impresso'
        ], 'A média é uma medida válida, mas sozinha oculta extremos e grupos. Ela serve para números não inteiros também e não muda sem os dados mudarem.'),
        fill('q8', 'Complete com o nome da medida estatística que é o valor do meio dos dados ordenados.', `valor_do_meio = statistics.___(valores)`, ['median'], 'median devolve o valor central da lista ordenada, sem se deixar puxar pelos extremos.')
      ]
    },
    {
      id: 'bdb-34-amostragem',
      title: 'Amostragem: olhar uma parte para entender o todo',
      goal: 'Entender amostra x população, os tipos de amostragem aleatória e estratificada e como o viés de amostragem distorce conclusões.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'População e amostra',
            'População é o conjunto completo sobre o qual você quer concluir algo (todos os clientes, todos os pedidos do ano). Amostra é um subconjunto dela, usado quando analisar tudo seria caro ou lento. Mesmo em Big Data amostrar é comum: para explorar dados, testar uma ideia ou treinar um primeiro modelo, 1% bem escolhido costuma ser suficiente e roda em segundos em vez de horas. A pergunta central é sempre: essa amostra representa a população? Se não representa, as conclusões não valem para o todo.'
          ),
          sl(
            'Amostragem aleatória simples',
            'Na amostragem aleatória simples cada item da população tem a mesma chance de ser escolhido. É como sortear nomes de um chapéu. Em código usamos random.sample(populacao, k). Repare em duas coisas: a escolha aleatória elimina a preferência humana (como pegar "os primeiros que apareceram") e, com muitos itens, a amostra tende a se parecer com o todo. Mas o acaso pode falhar: grupos pequenos podem ficar sub-representados ou nem aparecer na amostra.'
          ),
          sl(
            'Amostragem estratificada',
            'Estratificar é dividir a população em grupos (estratos), como regiões, faixas de idade ou tipos de cliente, e sortear dentro de cada grupo na mesma proporção. Assim cada estrato fica representado de forma garantida, inclusive os pequenos. Exemplo: se 5% dos clientes vivem em uma região, a amostra estratificada de 100 terá cerca de 5 deles, enquanto a aleatória simples pode ter 3 ou 8. Use estratificação quando existem grupos importantes e diferentes entre si.'
          ),
          sl(
            'Viés de amostragem',
            'Viés de amostragem é quando o jeito de escolher a amostra favorece certos itens, e ela deixa de representar a população. Exemplos: pegar os 100 primeiros registros de um arquivo ordenado por região (viés de conveniência, pois eles são todos da mesma região); pesquisar só quem respondeu espontaneamente (viés de autosseleção); analisar só clientes que ficaram, ignorando os que saíram (viés de sobrevivência). Um viés não some aumentando a amostra: mil registros ruins continuam ruins. Só um método de escolha melhor resolve.'
          ),
          sl(
            'Amostras em código, com semente (executado)',
            'O código abaixo foi executado. A "semente" (random.seed) fixa a sequência de números aleatórios: com a mesma semente, o sorteio se repete, o que torna o experimento reprodutível. Criamos uma população fictícia de 1000 clientes ordenada por região (800 do Sul, 150 do Norte, 50 do Centro) e comparamos: os 100 primeiros (enviesados), uma amostra aleatória simples e uma estratificada de 10% por região. Os números exatos dependem da semente; o que importa é a comparação.',
            `import random
from collections import Counter
random.seed(42)

# Populacao FICTICIA: 1000 clientes em 3 regioes (a lista esta ordenada por regiao)
pop = ([("Sul", random.gauss(100, 10)) for _ in range(800)] +
       [("Norte", random.gauss(60, 10)) for _ in range(150)] +
       [("Centro", random.gauss(200, 10)) for _ in range(50)])
media = lambda xs: sum(v for _, v in xs) / len(xs)
print("media real da populacao:", round(media(pop), 1))

# Amostra ruim: so os 100 primeiros da lista (vies de conveniencia)
print("100 primeiros           :", round(media(pop[:100]), 1))

# Amostra aleatoria simples de 100
simples = random.sample(pop, 100)
print("aleatoria simples       :", round(media(simples), 1))
print("regioes na simples      :", dict(Counter(r for r, _ in simples)))

# Amostra estratificada: 10% de cada regiao
estrat = []
for reg in ("Sul", "Norte", "Centro"):
    grupo = [x for x in pop if x[0] == reg]
    estrat += random.sample(grupo, len(grupo) // 10)
print("estratificada (10%)     :", round(media(estrat), 1))
print("regioes na estratificada:", dict(Counter(r for r, _ in estrat)))

# Saída real (executado nesta máquina):
# media real da populacao: 98.8
# 100 primeiros           : 100.6
# aleatoria simples       : 93.8
# regioes na simples      : {'Sul': 81, 'Norte': 16, 'Centro': 3}
# estratificada (10%)     : 98.0
# regioes na estratificada: {'Sul': 80, 'Norte': 15, 'Centro': 5}`
          ),
          sl(
            'Como ler o resultado e boas práticas',
            'A média dos 100 primeiros ficou próxima da real por coincidência dos dados fictícios, mas a composição por região mostra o problema: eles são todos do Sul. Já a estratificada garante 80 do Sul, 15 do Norte e 5 do Centro, a proporção da população. Boas práticas: documente como a amostra foi escolhida e a semente; confira se a composição da amostra se parece com a da população; não conclua sobre grupos que quase não aparecem; e lembre que amostrar dados pessoais continua sendo tratar dados pessoais, com as mesmas regras de acesso e finalidade.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Em uma amostragem aleatória simples, qual é a garantia principal?', 'c', [
          'Cada grupo da população aparece exatamente na proporção real',
          'Os itens mais importantes são escolhidos primeiro',
          'Cada item da população tem a mesma chance de ser escolhido',
          'A amostra é sempre idêntica à população em média e em composição'
        ], 'Igual chance para todos é a definição. Proporção garantida é característica da estratificada, importância não entra no sorteio e o acaso pode produzir diferenças.'),
        mcq('q2', 'Um arquivo está ordenado por região e um analista usa as 1000 primeiras linhas como amostra. Qual é o problema?', 'b', [
          'Nenhum, porque 1000 linhas sempre bastam para representar qualquer arquivo',
          'Viés de conveniência: as linhas iniciais vêm de uma região só e não representam o conjunto',
          'A amostra ficou pequena demais, e basta aumentar para 10000 linhas pegas do começo do mesmo arquivo ordenado',
          'O problema é a semente aleatória, que não foi definida'
        ], 'Escolher o começo do arquivo ordenado cria viés; aumentar a quantidade pelo mesmo método não corrige. Não houve sorteio, então a semente nem se aplica.'),
        mcq('q3', 'Quando a amostragem estratificada é mais indicada que a aleatória simples?', 'a', [
          'Quando há grupos importantes e de tamanhos desiguais que precisam estar representados',
          'Quando a população é pequena e homogênea e todos os itens são parecidos entre si em todas as características',
          'Quando não se sabe nada sobre os dados nem sobre seus grupos',
          'Quando se quer que a escolha dependa da vontade do analista'
        ], 'Estratificar garante presença de cada grupo, útil com grupos desiguais. Em população homogênea a aleatória simples basta, e a escolha por vontade do analista é justamente viés.'),
        fill('q4', 'Complete com a função que fixa a sequência de números aleatórios para tornar o sorteio reprodutível.', `random.___(42)`, ['seed'], 'random.seed(42) inicia o gerador com a semente 42: o mesmo código repete o mesmo sorteio.'),
        mcq('q5', 'Uma pesquisa de satisfação só considera clientes que ainda estão ativos. Qual viés isso representa?', 'b', [
          'Viés de estratificação, pois os clientes foram separados em grupos',
          'Viés de sobrevivência: quem saiu, e talvez estivesse insatisfeito, não foi ouvido',
          'Viés de confirmação, pois quem analisa escolheu a conclusão antes de olhar os dados',
          'Viés de semente, pois o sorteio foi repetido'
        ], 'Ignorar quem saiu faz o resultado parecer melhor que a realidade. Estratificar não é viés por si, facilidade de contato não elimina o problema e não houve sorteio com semente.'),
        mcq('q6', 'Uma amostra enviesada de 1000 itens foi ampliada para 100000 itens pelo mesmo método. O que acontece com o viés?', 'd', [
          'Desaparece, pois mais dados corrigem qualquer erro de coleta',
          'Diminui na proporção do aumento da amostra',
          'Aumenta na mesma proporção, pois amostras maiores multiplicam o erro de coleta original',
          'Continua existindo, pois o método de escolha segue favorecendo os mesmos itens'
        ], 'Quantidade não corrige método. O viés vem de como se escolhe, então amostra maior apenas dá mais certeza em uma resposta errada.'),
        mcq('q7', 'Qual cuidado de privacidade se aplica a uma amostra de dados pessoais?', 'c', [
          'Por ser pequena em relação à população, deixa de ser dado pessoal e dispensa as regras de acesso',
          'Pode ser compartilhada livremente, pois é só um pedaço',
          'Ela continua sendo dado pessoal e segue as mesmas regras de acesso e finalidade',
          'Só precisa de proteção se a amostra for maior que 10% da população'
        ], 'Um recorte de dados pessoais ainda identifica pessoas, então vale o mesmo controle. Tamanho da amostra não retira a proteção.'),
        fill('q8', 'Complete com o nome do tipo de amostragem que sorteia dentro de cada grupo na mesma proporção.', `amostragem ___  # sorteio por grupo (estrato)`, ['estratificada'], 'Estratificada: divide em estratos e sorteia em cada um, mantendo a proporção da população.')
      ]
    },
    {
      id: 'bdb-35-visualizacao-e-bi',
      title: 'Visualização de dados e BI',
      goal: 'Escolher o gráfico certo para cada pergunta, entender o papel de dashboards e BI e evitar armadilhas que enganam o leitor.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Visualizar é comunicar',
            'Visualização de dados é transformar números em imagens (gráficos, mapas, tabelas coloridas) para que pessoas enxerguem padrões que a tabela esconde. BI (Business Intelligence, ou inteligência de negócios) é o conjunto de práticas e ferramentas que transforma dados da empresa em relatórios e painéis para apoiar decisões. Um gráfico bom responde a UMA pergunta com clareza; um gráfico ruim exige que o leitor adivinhe a pergunta. Nesta lição não geramos imagens: descrevemos como elas devem ser e usamos até um gráfico feito de texto para ver o efeito das escolhas.'
          ),
          sl(
            'Qual gráfico para qual pergunta',
            'Comece pela pergunta. Comparar categorias (vendas por loja): gráfico de barras, pois comprimentos se comparam bem. Ver evolução no tempo (vendas por mês): gráfico de linhas, pois a inclinação mostra a tendência. Ver partes de um todo com poucas fatias (3 a 5): barras empilhadas ou, com cuidado, pizza. Ver relação entre duas medidas numéricas (preço x quantidade vendida): gráfico de dispersão, um ponto por item. Ver como os valores se espalham (tempo de resposta): histograma, que conta quantos itens caem em cada faixa. Ver intensidade em duas dimensões (dia da semana x hora): mapa de calor. Se a pergunta é "qual o valor exato", uma tabela é melhor que qualquer gráfico.'
          ),
          sl(
            'Dashboard: o painel de controle',
            'Dashboard é uma tela que reúne os indicadores principais em um só lugar, com filtros (período, região) e atualização periódica. Serve para acompanhar a saúde do negócio sem escrever consulta. Um bom dashboard tem poucos indicadores bem escolhidos (KPIs, os indicadores-chave de desempenho), hierarquia clara (o mais importante em destaque), mesma unidade e escala em gráficos comparáveis e indicação de quando os dados foram atualizados pela última vez. Erro comum: colocar tudo que existe na tela; o excesso esconde o que importa. Outro: mostrar indicadores sem definição, e cada pessoa entender "cliente ativo" de um jeito.'
          ),
          sl(
            'Armadilhas que enganam',
            'Eixo cortado: começar o eixo vertical de um gráfico de barras longe de zero faz diferenças pequenas parecerem enormes. Escala diferente: dois gráficos lado a lado com escalas diferentes induzem comparações falsas. Pizza com muitas fatias ou fatias parecidas: o olho não compara ângulos bem. Cores sem significado ou sem contraste, inclusive para quem tem daltonismo (não dependa só de vermelho x verde). Correlação mostrada como causa: duas linhas que sobem juntas não provam que uma causa a outra. Média sem contexto: lembre a lição de estatística, mostre também a dispersão.'
          ),
          sl(
            'Efeito do eixo cortado (executado)',
            'Abaixo, um "gráfico de barras" em texto, executado de verdade: cada # vale 5 unidades de venda. No primeiro, o eixo começa em zero e as barras são proporcionais. No segundo, o eixo foi cortado em 40: Jan some e Abr parece seis vezes maior que Mar, embora 70 seja pouco mais que 48. O dado é o mesmo, o que muda é a impressão. Ao criar gráficos de barras, comece o eixo em zero.',
            `# Vendas FICTICIAS por mes: um "grafico de barras" em texto
vendas = {"Jan": 40, "Fev": 55, "Mar": 48, "Abr": 70}
for mes, v in vendas.items():
    print(f"{mes} | {'#' * (v // 5)} {v}")
# Armadilha: se o eixo comecasse em 40, Jan pareceria "zero" e Abr, enorme
minimo = 40
print("--- eixo cortado em 40 ---")
for mes, v in vendas.items():
    print(f"{mes} | {'#' * ((v - minimo) // 5)} {v}")

# Saída real (executado nesta máquina):
# Jan | ######## 40
# Fev | ########### 55
# Mar | ######### 48
# Abr | ############## 70
# --- eixo cortado em 40 ---
# Jan |  40
# Fev | ### 55
# Mar | # 48
# Abr | ###### 70`
          ),
          sl(
            'Visualização e privacidade',
            'Um painel pode vazar dados pessoais sem que ninguém perceba: uma tabela com nomes e CPFs "só para conferência", um mapa que marca a casa de cada cliente, um filtro que, ao selecionar um grupo de 2 pessoas, expõe o salário delas. Boas práticas: mostrar dados agregados em vez de linhas individuais; esconder ou agrupar categorias com poucos indivíduos; dar acesso ao painel só a quem precisa (privilégio mínimo, tema da lição de segurança); e revisar o que cada filtro permite descobrir. Em BI, quem pode ver o quê é parte do projeto, não um detalhe de depois.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Você quer mostrar como as vendas variaram mês a mês ao longo de um ano. Qual gráfico é o mais adequado?', 'c', [
          'Gráfico de pizza, com uma fatia para cada mês, pois mostra bem a proporção de cada período no total',
          'Gráfico de dispersão, com um ponto para cada venda individual',
          'Gráfico de linhas, pois a inclinação mostra a tendência ao longo do tempo',
          'Uma tabela sem ordem, para evitar sugerir tendência'
        ], 'Linhas destacam evolução temporal. Pizza com doze fatias é ilegível, dispersão serve para relacionar duas medidas e a tabela desordenada atrapalha a leitura.'),
        mcq('q2', 'Qual é o efeito de cortar o eixo vertical de um gráfico de barras em um valor alto, e não em zero?', 'd', [
          'As barras ficam mais precisas, pois o gráfico passa a mostrar mais detalhe nas diferenças entre os valores',
          'Nenhum efeito, pois os valores continuam escritos nos eixos',
          'Os valores menores são removidos do conjunto de dados',
          'Pequenas diferenças parecem enormes, pois o comprimento das barras deixa de ser proporcional ao valor'
        ], 'Barras comunicam por comprimento; com o eixo cortado, o olho compara tamanhos que não refletem as razões reais. Os rótulos não desfazem a impressão visual e o dado em si não é removido.'),
        mcq('q3', 'Qual pergunta é melhor respondida por um histograma?', 'd', [
          'Qual loja vendeu mais no mês, comparando os totais de cada uma lado a lado',
          'Quanto cada produto representa do total em três categorias',
          'Como o preço se relaciona com a quantidade vendida',
          'Como os tempos de resposta se distribuem entre faixas de duração'
        ], 'Histograma conta itens por faixa e mostra a forma da distribuição. Comparar lojas usa barras, partes de um todo usam barras empilhadas ou pizza e relação entre duas medidas usa dispersão.'),
        fill('q4', 'Complete com a sigla dos indicadores-chave de desempenho que um dashboard deve destacar.', `Indicadores principais do painel: ___`, ['KPI', 'KPIs'], 'KPI vem de Key Performance Indicator, indicador-chave de desempenho: poucas medidas escolhidas que resumem o que importa.'),
        mcq('q5', 'Um dashboard mostra uma tabela com nome completo e CPF de todos os clientes "para conferência". Qual é a melhor correção?', 'd', [
          'Manter a tabela, mas com fonte menor para dificultar a leitura',
          'Manter a tabela, mas exibi-la apenas em telas dentro do escritório da empresa',
          'Trocar a tabela por um gráfico colorido com os mesmos dados pessoais',
          'Mostrar apenas dados agregados e liberar detalhes pessoais só para quem precisa, com registro de acesso'
        ], 'Minimização e privilégio mínimo pedem agregados e acesso restrito. Fonte menor não protege, o ambiente interno também trata dado pessoal e mudar o formato visual não reduz a exposição.'),
        mcq('q6', 'Duas linhas em um gráfico sobem juntas ao longo do ano: venda de sorvetes e afogamentos. O que se pode concluir?', 'a', [
          'Só que variam juntos; correlação não prova causa, e uma terceira variável (o calor) pode explicar ambas',
          'Que o sorvete causa afogamentos e que a venda deveria ser reduzida nos meses mais quentes do ano',
          'Que os afogamentos causam aumento nas vendas de sorvete',
          'Que os dados estão com erro, pois duas linhas não deveriam subir juntas'
        ], 'Variar junto não indica causa; aqui o calor explica as duas. Afirmar causa em qualquer direção é erro de interpretação, e as linhas subirem juntas não é erro de dados.'),
        mcq('q7', 'Um dashboard tem 30 gráficos, cores variadas e indicadores sem definição. Qual é o principal problema?', 'd', [
          'Falta de gráficos de pizza, que resumem melhor qualquer conjunto de indicadores em um só quadro',
          'Falta de atualização automática, que resolveria o excesso de informação',
          'Não há problema, pois mais gráficos significam mais transparência',
          'O excesso e a falta de definição escondem o que importa e permitem interpretações diferentes'
        ], 'Painéis eficazes têm poucos KPIs bem definidos. Pizza não resume tudo melhor, atualizar não reduz a poluição e quantidade não equivale a clareza.'),
        fill('q8', 'Complete com o tipo de gráfico adequado para comparar as vendas de várias lojas (categorias).', `Comparar categorias: gráfico de ___`, ['barras', 'barra'], 'Barras comparam categorias porque comprimentos alinhados são fáceis de comparar.')
      ]
    },
    {
      id: 'bdb-36-ciencia-de-dados-e-ml-visao-geral',
      title: 'Ciência de dados e machine learning: visão geral',
      goal: 'Entender o que é machine learning, onde o Big Data entra, a separação treino/teste e os cuidados básicos, sem matemática pesada.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é machine learning',
            'Machine learning (aprendizado de máquina) é fazer o computador descobrir regras a partir de exemplos, em vez de um programador escrever cada regra. Em vez de codificar "se o cliente usa menos de 6 horas por semana, ele provavelmente vai cancelar", entregamos milhares de clientes com o resultado conhecido (cancelou ou ficou) e o algoritmo encontra o padrão. O resultado desse aprendizado é um modelo: uma função que recebe características de um caso novo (as features) e devolve uma previsão. Ciência de dados é a área mais ampla que combina estatística, programação e conhecimento do negócio para extrair respostas dos dados.'
          ),
          sl(
            'Onde o Big Data entra',
            'Modelos aprendem melhor com mais exemplos variados, e Big Data entrega volume e variedade. Mas o trabalho de dados costuma ser a parte maior do projeto: coletar, limpar, juntar fontes e criar as features consomem boa parte do tempo, e a qualidade (lição 31) decide o resultado. Em escala, o treino pode ser distribuído em vários computadores, e há ainda o pipeline que entrega os dados ao modelo e o serviço que usa o modelo no dia a dia. Dados enviesados ou sujos produzem modelos enviesados ou imprecisos, só que mais rápido e em maior volume.'
          ),
          sl(
            'Tipos de problema',
            'Aprendizado supervisionado: os exemplos vêm com a resposta correta (rótulo). Classificação prevê uma categoria (spam ou não, cancelou ou ficou); regressão prevê um número (valor do imóvel, demanda do mês). Aprendizado não supervisionado: sem rótulos, o algoritmo procura estrutura, como agrupar clientes parecidos (clusterização). Existem ainda outras famílias, como recomendação e aprendizado por reforço, que ficam para cursos específicos. Antes de escolher técnica, defina a pergunta de negócio: o que será decidido com a previsão?'
          ),
          sl(
            'Treino e teste: o cuidado mais importante',
            'Um modelo pode "decorar" os exemplos em vez de aprender o padrão geral; isso se chama sobreajuste (overfitting). Para detectar, separamos os dados em duas partes: treino (para o modelo aprender) e teste (guardado, nunca usado no treino, para medir como ele se sai em dados novos). Uma divisão comum é 80% treino e 20% teste, feita depois de embaralhar. Se o desempenho no treino for ótimo e no teste for ruim, houve sobreajuste. Comparar também com uma linha de base (um palpite simples, como sempre prever a classe mais comum) mostra se o modelo realmente agrega valor.'
          ),
          sl(
            'Um modelo minúsculo, executado',
            'O código a seguir foi executado. Ele gera 200 clientes fictícios (horas de uso por semana e se cancelaram), embaralha, separa 160 para treino e 40 para teste, e o "modelo" é só um limite de horas: se o cliente usa menos que o limite, prevê cancelamento. O código procura o limite que mais acerta no treino e depois mede no teste, comparando com a linha de base de sempre prever "ficou". Com apenas 40 exemplos de teste o resultado oscila muito: aqui o teste saiu até melhor que o treino, o que é um acaso e não uma regra. Com amostras maiores o teste fica mais confiável.',
            `import random
random.seed(1)

# Dados FICTICIOS: horas de uso por semana -> cliente cancelou (1) ou ficou (0)
dados = []
for _ in range(200):
    horas = random.uniform(0, 20)
    cancelou = 1 if (horas < 6 and random.random() < 0.85) or random.random() < 0.05 else 0
    dados.append((horas, cancelou))

random.shuffle(dados)                       # embaralhar antes de separar
treino, teste = dados[:160], dados[160:]    # 80% treino, 20% teste

# "Modelo" simplissimo: escolher o limite de horas que mais acerta no TREINO
def acuracia(base, limite):
    return sum((h < limite) == bool(c) for h, c in base) / len(base)
melhor = max((l / 2 for l in range(2, 40)), key=lambda l: acuracia(treino, l))
print("limite aprendido (horas):", melhor)
print("acerto no treino:", round(acuracia(treino, melhor), 2))
print("acerto no teste :", round(acuracia(teste, melhor), 2))
# Linha de base: sempre prever "ficou"
print("linha de base   :", round(sum(c == 0 for _, c in teste) / len(teste), 2))

# Saída real (executado nesta máquina):
# limite aprendido (horas): 6.0
# acerto no treino: 0.88
# acerto no teste : 0.97
# linha de base   : 0.72`
          ),
          sl(
            'Cuidados: vazamento, viés e privacidade',
            'Vazamento de dados (data leakage) é quando informação do teste ou do futuro escapa para o treino, por exemplo uma feature que só existe depois do cancelamento. O modelo parece ótimo nos testes e falha no uso real. Viés: se os dados de treino não representam todos os grupos, as previsões serão piores para os sub-representados (veja a lição de ética). Privacidade: dados de treino costumam ser pessoais; aplique minimização (use só as features necessárias), pseudonimização e controle de acesso, e lembre que modelos podem reter traços dos dados com os quais foram treinados. Decisões automatizadas sobre pessoas merecem explicação e revisão humana.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a diferença central entre programar uma regra e usar machine learning?', 'c', [
          'No machine learning o computador não precisa de dados para funcionar, pois as regras vêm prontas de fábrica',
          'Programar regras sempre exige mais dados que machine learning',
          'No machine learning o algoritmo encontra as regras a partir de exemplos, em vez de um programador escrever cada uma',
          'Machine learning só funciona com texto e não com números'
        ], 'A essência é aprender o padrão a partir de exemplos. Sem dados o aprendizado não existe, regras explícitas não exigem dados de treino, e há aplicações com números, imagens e outros tipos.'),
        mcq('q2', 'Por que separar uma parte dos dados para teste e nunca usá-la no treino?', 'c', [
          'Para deixar o treino mais rápido, usando menos dados',
          'Para que o modelo veja os dados de teste antes e ajuste seus parâmetros a eles',
          'Para medir o desempenho em dados que o modelo nunca viu e detectar sobreajuste',
          'Porque os dados de teste são menos importantes e podem ser descartados'
        ], 'Só dados nunca vistos mostram se houve generalização. Velocidade não é o objetivo, testar com os mesmos dados do treino esconde o sobreajuste e o teste é essencial.'),
        mcq('q3', 'Um modelo tem 99% de acerto no treino e 60% no teste. O que isso sugere?', 'd', [
          'Subajuste: o modelo é simples demais para aprender o padrão e por isso erra também nos próprios dados de treino',
          'O modelo está ótimo, pois 99% é o que importa',
          'O conjunto de teste deveria ser descartado por ser menor',
          'Sobreajuste: o modelo decorou os exemplos de treino e não generaliza'
        ], 'Grande diferença entre treino e teste caracteriza sobreajuste. Subajuste teria resultado ruim também no treino, o acerto no treino não é o que vale e o teste é a medida honesta.'),
        fill('q4', 'Complete com o nome do tipo de aprendizado em que os exemplos vêm com a resposta correta (rótulo).', `Aprendizado ___ = exemplos com resposta conhecida`, ['supervisionado'], 'No aprendizado supervisionado cada exemplo traz o rótulo; classificação e regressão são suas formas mais comuns.'),
        mcq('q5', 'Prever o valor de venda de um imóvel é qual tipo de problema?', 'a', [
          'Regressão, pois a saída é um número',
          'Classificação, pois imóveis pertencem a categorias',
          'Clusterização, pois não há resposta conhecida',
          'Nenhum, pois preços não podem ser previstos'
        ], 'Quando a saída é numérica contínua, é regressão. Classificação prevê categorias e clusterização agrupa sem rótulo.'),
        mcq('q6', 'Uma feature do modelo de cancelamento é "motivo do cancelamento registrado pelo atendente". Qual é o problema?', 'b', [
          'Nenhum problema, pois quanto mais colunas o modelo recebe, melhor ele fica, venham de quando vierem',
          'Vazamento: a informação só existe depois do cancelamento, e o modelo parecerá melhor do que é',
          'Sobreajuste, pois o motivo é uma coluna de texto',
          'Viés de amostragem, pois só alguns clientes têm atendente'
        ], 'A feature usa informação do futuro em relação ao momento da previsão, o que caracteriza vazamento. Mais features não resolvem, o tipo de coluna não define sobreajuste e a questão não é como a amostra foi escolhida.'),
        mcq('q7', 'Qual prática de privacidade combina com o treino de modelos com dados pessoais?', 'd', [
          'Copiar a base completa para o notebook de cada cientista, para ganhar velocidade',
          'Treinar com nomes e CPFs completos, pois o modelo aprende a ignorar o que não ajuda na previsão',
          'Compartilhar a base de treino com terceiros, pois o modelo é a parte sensível',
          'Usar só as features necessárias, pseudonimizar o que for possível e restringir o acesso aos dados'
        ], 'Minimização, pseudonimização e acesso restrito reduzem o risco. Espalhar cópias, manter identificadores completos e compartilhar a base ampliam a exposição.'),
        fill('q8', 'Complete com a palavra que nomeia o problema de um modelo decorar os exemplos de treino.', `Quando o modelo decora o treino, há ___`, ['sobreajuste', 'overfitting'], 'Sobreajuste (overfitting) é quando o modelo vai bem no treino e mal em dados novos.')
      ]
    },
    {
      id: 'bdb-37-papeis-em-dados',
      title: 'Papéis em projetos de dados',
      goal: 'Distinguir as funções típicas em equipes de dados e saber quem faz o quê, do pipeline à governança.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Dados é trabalho de equipe',
            'Um projeto de dados raramente é feito por uma pessoa só. Há etapas diferentes (coletar, armazenar, limpar, analisar, modelar, publicar, proteger) e cada uma pede habilidades distintas. Os nomes dos cargos variam entre empresas, e uma pessoa pode acumular papéis em equipes pequenas, mas as funções abaixo aparecem com frequência. Conhecê-las ajuda a saber a quem pedir o quê e qual caminho de carreira combina com você.'
          ),
          sl(
            'Engenheiro de dados e arquiteto',
            'Engenheiro de dados constrói e mantém a infraestrutura que leva o dado da fonte ao uso: pipelines de ingestão, ETL/ELT, armazenamento em lagos e warehouses, garantia de qualidade e desempenho. É quem faz os dados chegarem limpos, no horário e confiáveis. Arquiteto de dados desenha o quadro geral: quais plataformas usar, como os sistemas se conectam, como organizar zonas e modelos, quais padrões seguir, equilibrando custo, desempenho e segurança. O engenheiro é mais mão na massa; o arquiteto olha o conjunto e as decisões duradouras.'
          ),
          sl(
            'Analista e cientista de dados',
            'Analista de dados (ou de BI) responde perguntas do negócio com os dados já disponíveis: consultas SQL, relatórios, dashboards, explicações dos números ("por que as vendas caíram no Sul?"). Cientista de dados vai além: usa estatística e machine learning para prever e descobrir padrões, desenha experimentos e testa hipóteses. Na prática as fronteiras se misturam, mas o foco do analista é descrever e explicar o presente e o passado, enquanto o do cientista inclui prever e modelar.'
          ),
          sl(
            'Engenheiro de ML e MLOps',
            'Engenheiro de machine learning leva o modelo do notebook do cientista para o uso real: empacota, publica como serviço, garante que roda rápido, que usa os mesmos dados de treino e de produção, e monitora se o desempenho cai com o tempo. MLOps (Machine Learning Operations) é o conjunto de práticas que automatiza esse ciclo: versionar dados e modelos, treinar de novo, testar, implantar e monitorar. Sem esse papel, muitos modelos ficam presos como experimentos e nunca chegam à produção.'
          ),
          sl(
            'DataOps, governança e proteção de dados',
            'DataOps aplica ao mundo dos dados as boas práticas de DevOps: automação, testes, versionamento e monitoramento dos pipelines, para entregar dados de forma rápida e confiável. Governança de dados define regras: quem é dono de cada conjunto de dados, qual é a definição oficial de cada indicador, quem pode acessar o quê, por quanto tempo guardar e como documentar (catálogo e metadados). Aparecem aqui o dono do dado (responsável pelo conteúdo), o curador/steward (cuida da qualidade e das definições) e, no Brasil, o encarregado de proteção de dados, pessoa de contato com titulares e autoridade segundo a LGPD (visão geral; confirme atribuições com orientação jurídica). A governança é o que transforma dados em ativo confiável.'
          ),
          sl(
            'Quem faz o quê: um exemplo e dicas',
            'Cenário: a empresa quer prever cancelamentos. O engenheiro de dados cria o pipeline que reúne uso e cobrança em um lago; a governança define que o CPF é mascarado e quem acessa a base; o analista explora o histórico e define os indicadores; o cientista treina o modelo; o engenheiro de ML o publica e monitora; o arquiteto garante que tudo se encaixa na plataforma; o negócio decide o que fazer com as previsões. Dica: para quem está começando, SQL, Python e noções de qualidade e privacidade servem a quase todos os papéis; a especialização vem depois.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Quem é o responsável principal por construir os pipelines que levam o dado da fonte ao lago ou warehouse?', 'd', [
          'O analista de BI, que desenha os dashboards finais',
          'O cientista de dados, que cuida apenas dos modelos',
          'O encarregado de proteção de dados, que cuida de contatos com titulares',
          'O engenheiro de dados'
        ], 'Construir e manter pipelines é a função central do engenheiro de dados. Os demais têm outros focos: dashboards, modelos e relacionamento com titulares e autoridade.'),
        mcq('q2', 'Um gestor pergunta "por que as vendas caíram no Sul no último trimestre?". Quem tipicamente responde?', 'b', [
          'O engenheiro de ML, treinando um modelo de aprendizado profundo para estimar as vendas do próximo trimestre',
          'O analista de dados, usando consultas e relatórios sobre os dados existentes',
          'O arquiteto de dados, redesenhando a plataforma',
          'O engenheiro de dados, reescrevendo o pipeline de ingestão'
        ], 'Explicar o passado com dados disponíveis é o trabalho do analista. Treinar modelo, redesenhar a plataforma ou reescrever o pipeline não respondem à pergunta de negócio.'),
        mcq('q3', 'O que o engenheiro de machine learning faz que o cientista de dados, em geral, não faz?', 'c', [
          'Define os indicadores do negócio e as metas da empresa para o próximo ano, junto à diretoria',
          'Escolhe quais pessoas podem acessar dados pessoais',
          'Leva o modelo para produção como serviço e monitora seu desempenho ao longo do tempo',
          'Cria os gráficos do dashboard executivo'
        ], 'Operacionalizar e monitorar modelos é a marca do engenheiro de ML. Metas, acessos e dashboards ficam com negócio, governança e BI.'),
        fill('q4', 'Complete com a sigla das práticas de operação de machine learning (versionar, implantar e monitorar modelos).', `Ciclo automatizado de modelos em produção: ___`, ['MLOps'], 'MLOps aplica automação e boas práticas de operação ao ciclo de vida de modelos de machine learning.'),
        mcq('q5', 'Duas áreas definem "cliente ativo" de formas diferentes e os relatórios divergem. Qual prática de governança resolve?', 'b', [
          'Apagar um dos relatórios e manter só o outro sem explicação',
          'Definir uma definição oficial do indicador, com dono responsável, documentada em um catálogo',
          'Aumentar o servidor para que os cálculos fiquem iguais',
          'Deixar cada área usar a própria definição e publicar os dois números lado a lado, sem rótulo e sem explicação'
        ], 'Governança padroniza definições e atribui responsável. Apagar sem explicar, aumentar servidor ou deixar números sem rótulo não removem a divergência.'),
        mcq('q6', 'Qual papel desenha o quadro geral da plataforma de dados, decidindo padrões e como os sistemas se conectam?', 'b', [
          'O analista de dados',
          'O arquiteto de dados',
          'O engenheiro de ML',
          'O curador de dados (steward)'
        ], 'Arquitetura é visão de conjunto e decisões duradouras. O analista foca em perguntas, o engenheiro de ML em modelos em produção e o steward em qualidade e definições.'),
        mcq('q7', 'Qual é o foco principal de DataOps?', 'd', [
          'Escolher a paleta de cores e o tipo de fonte dos dashboards da empresa, mantendo a identidade visual',
          'Treinar modelos com os algoritmos mais recentes',
          'Escrever contratos de uso de dados com clientes',
          'Aplicar automação, testes, versionamento e monitoramento aos pipelines de dados'
        ], 'DataOps é DevOps para dados: pipelines confiáveis e automatizados. Cores, treino de modelos e contratos pertencem a outras funções.'),
        fill('q8', 'Complete com o papel que cuida da qualidade e das definições dos dados dentro da governança (o "curador").', `curador de dados = data ___`, ['steward'], 'Data steward cuida das definições, da qualidade e do uso correto de um conjunto de dados.')
      ]
    },
    {
      id: 'bdb-46-ferramentas-do-dia-a-dia',
      title: 'Ferramentas do dia a dia',
      goal: 'Conhecer a linha de comando, os notebooks, o controle de versão, os ambientes virtuais e os formatos de entrega, e aplicar o princípio da reprodutibilidade.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que as ferramentas importam',
            'Quem trabalha com dados passa o dia em um pequeno conjunto de ferramentas, e o objetivo comum é a REPRODUTIBILIDADE: outra pessoa (ou você, daqui a seis meses) consegue repetir a análise e obter o mesmo resultado. Para isso é preciso saber: qual comando rodou, com qual código, sobre qual versão dos dados, em qual ambiente de software. Esta lição apresenta as cinco peças: linha de comando, notebooks, controle de versão, ambientes virtuais e formatos de entrega. Não é preciso instalar nada: os exemplos usam comandos básicos e Python da biblioteca padrão. Veja também os cursos de Linux e de Python do catálogo para se aprofundar.'
          ),
          sl(
            'Linha de comando',
            'A LINHA DE COMANDO (terminal, shell) é uma interface de texto em que você digita comandos. Em dados ela é útil para inspecionar arquivos grandes sem abri-los inteiros e para encadear passos. Comandos comuns: wc -l conta linhas; head -n 2 mostra as 2 primeiras linhas; tail -n +2 mostra tudo a partir da linha 2 (pula o cabeçalho); cut -d, -f2 pega a segunda coluna de um CSV separado por vírgula; sort ordena; uniq -c conta repetições de linhas consecutivas iguais (por isso vem depois do sort); grep texto filtra linhas. O símbolo | (pipe) liga a saída de um comando à entrada do próximo, formando uma linha de montagem; o > grava a saída em um arquivo. O exemplo foi executado em um shell tipo Bash (no Windows há equivalentes com outros nomes):',
            `printf 'id,loja,valor\\n1,Norte,10.5\\n2,Sul,20.0\\n3,Norte,5.25\\n4,Centro,7.0\\n' > vendas.csv

wc -l vendas.csv
head -n 2 vendas.csv
tail -n +2 vendas.csv | cut -d, -f2 | sort | uniq -c
grep Norte vendas.csv

# Saída real (executado em um shell tipo Bash; os espaços do uniq -c variam):
# 5 vendas.csv
# id,loja,valor
# 1,Norte,10.5
#       1 Centro
#       2 Norte
#       1 Sul
# 1,Norte,10.5
# 3,Norte,5.25`
          ),
          sl(
            'Notebooks',
            'Um NOTEBOOK (como os do Jupyter) é um documento interativo que mistura células de código, resultados (tabelas, gráficos) e texto explicativo. É excelente para explorar dados e contar a história de uma análise, e muito usado por analistas e cientistas de dados. Cuidados: 1) as células podem ser executadas fora de ordem, deixando o estado do notebook inconsistente; antes de compartilhar, reinicie e execute tudo do início ao fim. 2) A saída das células é gravada dentro do arquivo: se você mostrou uma tabela com dados pessoais, ela fica no notebook e vai junto para quem receber ou para o repositório; limpe as saídas ou use dados fictícios e agregados. 3) Código de produção, que roda todo dia em um pipeline, deve virar scripts ou módulos testáveis. Aqui o notebook é apresentado só como conceito.'
          ),
          sl(
            'Controle de versão com git',
            'CONTROLE DE VERSÃO registra o histórico de mudanças dos arquivos. No git, o REPOSITÓRIO guarda o histórico, um COMMIT é um registro de mudanças com uma mensagem (git commit -m "mensagem") e um BRANCH (ramo) é uma linha paralela de trabalho. Para código, é indispensável: permite voltar, comparar e colaborar. Mas atenção ao que NÃO vai para o repositório: 1) arquivos grandes de dados (o histórico guarda todas as versões e o repositório fica pesado; guarde os dados em armazenamento próprio e versione só o código e a descrição dos dados); 2) segredos (senhas, chaves) e 3) dados pessoais. O arquivo .gitignore lista padrões que o git deve ignorar. Se um segredo foi commitado por engano, apagar depois não basta, pois fica no histórico: revogue e troque o segredo. Para dados, versionar significa identificar a versão (data, número, hash do conteúdo) e registrar a origem; existem ferramentas específicas para isso. O exemplo cria uma pasta de teste e mostra o git ignorando o que está no .gitignore:',
            `git init -q .
mkdir dados_brutos
echo x > dados_brutos/grande.parquet
echo "senha=<SEGREDO>" > .env
echo "print(1)" > analise.py
printf 'dados_brutos/\\n*.parquet\\n.env\\n' > .gitignore
git status --short

# Saída real (executado em uma pasta de teste vazia, com vendas.csv já criado):
# ?? .gitignore
# ?? analise.py
# ?? vendas.csv`
          ),
          sl(
            'Ambientes virtuais e reprodutibilidade',
            'Um AMBIENTE VIRTUAL (em Python, venv) é uma pasta isolada com as bibliotecas de UM projeto, para que projetos diferentes não briguem por versões. Um arquivo de requisitos (por exemplo requirements.txt) lista as bibliotecas e as versões FIXADAS (pacote==versão, com a versão real do seu projeto no lugar de <VERSAO>); assim, outra pessoa recria o mesmo ambiente. Outros ingredientes da reprodutibilidade: fixar a SEMENTE dos números aleatórios (mesma semente, mesmos números, como já visto nas lições anteriores) e saber qual versão dos dados foi usada. Um jeito simples de identificar uma versão de dados é o HASH do conteúdo (lição 39): qualquer mudança nos dados muda o hash. O código executado calcula o hash de duas versões fictícias de um dataset e confere que a semente repete os sorteios:',
            `import hashlib, random

def hash_dataset(linhas):
    h = hashlib.sha256()
    for l in linhas:
        h.update(l.encode("utf-8"))
    return h.hexdigest()[:12]

v1 = ["1,Norte,10.5", "2,Sul,20.0"]
v2 = v1 + ["3,Norte,5.25"]
print("v1:", hash_dataset(v1))
print("v1 de novo:", hash_dataset(v1))
print("v2:", hash_dataset(v2))

random.seed(42)
print([random.randint(1, 100) for _ in range(5)])
random.seed(42)
print([random.randint(1, 100) for _ in range(5)])

# Saída real (executado nesta máquina):
# v1: 13edfe7d3f6d
# v1 de novo: 13edfe7d3f6d
# v2: ac3042de726d
# [82, 15, 4, 95, 36]
# [82, 15, 4, 95, 36]`
          ),
          sl(
            'Formatos de entrega',
            'Entregar é parte do trabalho (lição 35). Escolha o formato pelo público: um RELATÓRIO em HTML ou PDF para quem decide; um DASHBOARD para acompanhamento contínuo; uma TABELA exportada (CSV) para quem vai continuar a análise; uma API ou tabela publicada em um banco para outros sistemas; um NOTEBOOK exportado para colegas técnicos. Antes de compartilhar, revise: há dados pessoais ou segredos escondidos (colunas, saídas, metadados do arquivo)? O resultado pode ser agregado em vez de linha a linha? Quem recebe tem permissão e finalidade? Documente o que foi feito (fonte, versão dos dados, regras de limpeza), porque é isso que permite repetir e auditar a análise.'
          )
        ]
      },
      questions: [
        mcq('q1', 'No comando "cut -d, -f2 vendas.csv | sort | uniq -c", qual é o papel do símbolo | (pipe)?', 'a', [
          'Ligar a saída de um comando à entrada do comando seguinte',
          'Comentar a linha, de modo que o comando seguinte não seja executado',
          'Separar as colunas do CSV, como se fosse uma vírgula extra',
          'Gravar a saída do comando em um arquivo chamado sort'
        ], 'O pipe encadeia comandos, passando a saída de um como entrada do próximo. Gravar em arquivo é o papel do >, e o pipe não comenta linhas nem separa colunas do CSV.'),
        mcq('q2', 'Uma analista vai enviar um notebook a colegas. Uma das células exibiu uma tabela com dados pessoais de clientes. Qual é o cuidado correto?', 'c', [
          'Executar as células fora de ordem, pois isso apaga as tabelas anteriores',
          'Nada precisa ser feito, porque o notebook só guarda o código e não os resultados mostrados',
          'Limpar as saídas ou usar dados fictícios e agregados, pois a saída fica gravada no arquivo',
          'Renomear o arquivo do notebook, o que impede quem receber de ver as saídas das células'
        ], 'As saídas das células são gravadas no arquivo do notebook e acompanham quem o receber. Renomear o arquivo não esconde nada, e executar fora de ordem só causa inconsistência.'),
        mcq('q3', 'O que deve ficar FORA de um repositório git, por meio do .gitignore ou de armazenamento próprio?', 'b', [
          'O código-fonte das análises e os scripts do pipeline, porque o histórico de mudanças deles pesa muito',
          'Arquivos de dados muito grandes, arquivos com segredos e arquivos com dados pessoais',
          'Os arquivos de requisitos com as versões das bibliotecas, porque mudam a cada execução',
          'A descrição do projeto e as instruções de uso, para não revelar a organização do trabalho'
        ], 'Dados grandes, segredos e dados pessoais não pertencem ao repositório. Código, documentação e requisitos são justamente o que se versiona para permitir reproduzir o trabalho.'),
        fill('q4', 'Complete o comando git que registra no histórico um conjunto de mudanças com uma mensagem.', `git ___ -m "limpeza das colunas de data"`, ['commit'], 'git commit -m registra um commit (ponto no histórico) com a mensagem informada.'),
        mcq('q5', 'Uma equipe fixa as versões das bibliotecas em um arquivo de requisitos e usa um ambiente virtual por projeto. Qual é o principal benefício?', 'd', [
          'O código passa a executar mais rápido em qualquer máquina, independentemente do hardware',
          'Os dados deixam de precisar de controle de acesso, pois o ambiente é isolado',
          'As bibliotecas se atualizam sozinhas para a versão mais recente, evitando falhas de segurança',
          'Qualquer pessoa consegue recriar o mesmo ambiente, e um projeto não quebra o outro'
        ], 'Ambiente isolado com versões fixadas dá reprodutibilidade e evita conflitos entre projetos. Ele não acelera o código, não substitui controle de acesso e fixar versões é o oposto de atualizar sozinho.'),
        mcq('q6', 'Ao calcular o hash do conteúdo de um dataset hoje e de novo na semana seguinte, o valor mudou. O que isso indica?', 'c', [
          'O arquivo foi comprimido, e a compressão mantém o hash igual, portanto o erro é do script',
          'O computador foi reiniciado, e por isso o cálculo do hash dá um valor diferente a cada dia',
          'O conteúdo do arquivo mudou (qualquer alteração produz outro hash), então a versão dos dados não é a mesma',
          'O hash é aleatório e muda a cada cálculo, então não serve para comparar versões'
        ], 'Mesmo conteúdo gera o mesmo hash; hash diferente indica conteúdo diferente. Reiniciar não altera o resultado, o hash não é aleatório, e o raciocínio sobre compressão está invertido.'),
        mcq('q7', 'Qual formato de entrega é mais adequado para uma diretoria que precisa acompanhar indicadores todos os dias, sem mexer nos dados?', 'a', [
          'Um dashboard atualizado com resultados agregados',
          'Um notebook com o código completo, para que a diretoria execute as células em ordem',
          'Uma pasta com os arquivos brutos e o histórico do repositório para consulta',
          'Um CSV com todas as linhas brutas dos clientes enviado por e-mail a cada atualização'
        ], 'Dashboard com dados agregados serve ao acompanhamento contínuo e expõe menos dados. CSV bruto, notebook e pasta bruta exigem trabalho técnico do público e ampliam a exposição de dados pessoais.'),
        fill('q8', 'Complete a linha que fixa a semente dos números aleatórios para que o sorteio seja reproduzível.', `import random
random.___(42)
print(random.randint(1, 100))`, ['seed'], 'random.seed(42) fixa a semente: com a mesma semente, a sequência de números aleatórios se repete.')
      ]
    },
    {
      id: 'bdb-38-nuvem-e-big-data',
      title: 'Nuvem e Big Data',
      goal: 'Entender serviços gerenciados, armazenamento de objetos, o modelo de pagar pelo uso e as vantagens e riscos de usar a nuvem para dados.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é a nuvem',
            'Nuvem (cloud computing) é usar computadores, armazenamento e serviços de outra empresa pela internet, alugando conforme a necessidade, em vez de comprar e manter servidores próprios. Você pede recursos por uma interface ou por código e recebe em minutos; quando não precisa mais, devolve. Para Big Data isso é atraente porque o volume de dados e a necessidade de processamento variam muito, e comprar máquinas para o pico deixaria tudo parado no resto do tempo. Neste curso falamos de categorias de serviço, não de marcas: os produtos mudam, o conceito fica.'
          ),
          sl(
            'Serviços gerenciados',
            'Em um serviço gerenciado, o provedor cuida da instalação, das atualizações, dos backups e da disponibilidade; você usa. Exemplos de categorias: armazenamento de objetos, data warehouse em nuvem, bancos de dados gerenciados, processamento de dados sob demanda e filas/streaming gerenciados. Vantagem: menos trabalho operacional e mais tempo para o problema do negócio. Custo: menos controle sobre detalhes internos e dependência do provedor. Alternativa é instalar tudo você mesmo (autogerenciado) em máquinas alugadas, com mais controle e mais trabalho.'
          ),
          sl(
            'Armazenamento de objetos',
            'Armazenamento de objetos guarda dados como objetos: cada arquivo (o objeto) fica em um recipiente (um bucket, ou "balde") e é identificado por um nome (a chave), sem as pastas reais de um sistema de arquivos comum. É barato, escala para volumes enormes e é a base de muitos lagos de dados. Como regra geral, objetos são gravados inteiros e não editados no meio: para mudar, grava-se um novo. Um bom uso é guardar arquivos de dados brutos e em formatos colunares (lição de formatos). Um erro grave e comum: deixar um bucket com acesso público por engano e expor dados.'
          ),
          sl(
            'Pagar pelo uso: como pensar no custo',
            'No modelo de pagar pelo uso você é cobrado pelo que consome (armazenamento guardado, processamento por hora, dados transferidos), e não por uma máquina fixa. Isso vale a pena quando a carga é irregular. Quando o uso é alto e constante, um custo fixo pode compensar mais. O exemplo executado usa unidades abstratas (não são preços reais) para mostrar a lógica do ponto de equilíbrio. O risco prático: um processamento mal escrito ou esquecido ligado gera conta alta; por isso se usam limites, alertas de orçamento e desligamento automático.',
            `# Comparacao didatica em UNIDADES ABSTRATAS de custo (nao sao precos reais)
fixo_por_mes = 100          # servidor proprio: custo fixo, use ou nao
por_hora_de_uso = 0.5       # servico sob demanda: paga por hora usada
for horas in (20, 100, 200, 400):
    sob_demanda = horas * por_hora_de_uso
    print(f"{horas:>3} h/mes -> fixo: {fixo_por_mes:>5.1f} | sob demanda: {sob_demanda:>5.1f}")

# Saída real (executado nesta máquina):
#  20 h/mes -> fixo: 100.0 | sob demanda:  10.0
# 100 h/mes -> fixo: 100.0 | sob demanda:  50.0
# 200 h/mes -> fixo: 100.0 | sob demanda: 100.0
# 400 h/mes -> fixo: 100.0 | sob demanda: 200.0`
          ),
          sl(
            'Vantagens da nuvem para dados',
            'Elasticidade: aumentar ou reduzir recursos conforme a demanda. Rapidez: ambiente pronto em minutos. Separação entre armazenamento e processamento: guardar muito dado barato e ligar poder de cálculo só quando necessário. Durabilidade e replicação em vários locais (conceitos vistos na lição de replicação). Variedade de serviços prontos, incluindo segurança e monitoramento. Alcance global para equipes distribuídas.'
          ),
          sl(
            'Riscos e responsabilidades: privacidade e segurança',
            'Dependência de um fornecedor (lock-in): trocar de provedor pode ser caro. Custos imprevistos. Latência e custo de transferência ao mover dados. Configuração errada: a maior fonte de incidentes em nuvem é erro de configuração do cliente, como acesso público indevido ou credenciais expostas em código. Privacidade: a LGPD se aplica a dados pessoais mesmo que estejam em servidores de terceiros, e a organização continua responsável por escolher provedores adequados e por transferências internacionais (visão geral; busque orientação jurídica). Modelo de responsabilidade compartilhada: o provedor protege a infraestrutura; você protege seus dados, acessos e configurações. Defesas: criptografia, privilégio mínimo, MFA, logs de auditoria, e segredos em cofre (nunca no código).'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que caracteriza um serviço gerenciado em nuvem?', 'b', [
          'Você instala e atualiza o software em máquinas que o provedor aluga',
          'O provedor cuida de instalação, atualizações, backups e disponibilidade, e você usa o serviço',
          'Você instala e atualiza o software em máquinas que o provedor aluga, e cuida sozinho dos backups e da disponibilidade',
          'O serviço funciona sem nenhuma configuração por parte do cliente'
        ], 'Gerenciado significa que a operação é do provedor. Instalar e atualizar é o modelo autogerenciado, a propriedade dos dados continua com a organização e configuração ainda cabe ao cliente.'),
        mcq('q2', 'Em armazenamento de objetos, o que é um bucket?', 'b', [
          'Uma máquina dedicada que processa as consultas SQL de todas as equipes que usam o serviço de dados',
          'O recipiente que agrupa objetos, cada um identificado por uma chave',
          'Um formato de arquivo compactado de dados',
          'Uma cópia de segurança automática do banco'
        ], 'Bucket é o contêiner de objetos. Não é máquina de processamento, formato nem backup.'),
        mcq('q3', 'Quando o pagamento por uso tende a valer mais a pena que um custo fixo?', 'c', [
          'Quando o uso é alto e constante o dia inteiro, todos os dias, pois assim a cobrança por hora sai mais barata',
          'Quando a empresa não consegue estimar nenhum custo',
          'Quando a carga é irregular, com picos curtos e longos períodos de pouco uso',
          'Quando o volume de dados é sempre exatamente o mesmo'
        ], 'Pagar só pelo que usa favorece cargas irregulares. Com uso alto e constante, o custo fixo pode compensar; cenários sem previsibilidade ou estáveis não definem a vantagem sozinhos.'),
        fill('q4', 'Complete com o nome do recipiente que agrupa objetos no armazenamento de objetos.', `Cada objeto fica em um ___ e tem uma chave`, ['bucket'], 'Bucket é o contêiner no qual objetos são guardados e identificados por chaves.'),
        mcq('q5', 'Qual é uma causa muito comum de vazamento de dados na nuvem?', 'b', [
          'O provedor apagar objetos para economizar espaço',
          'Configuração errada pelo cliente, como um bucket com acesso público ou credencial no código',
          'A criptografia impedir a leitura dos próprios arquivos pelos usuários autorizados, que perdem acesso aos dados',
          'A internet cobrar por cada acesso ao serviço'
        ], 'Erros de configuração do cliente são a causa clássica. As outras opções não descrevem fontes reais de vazamento.'),
        mcq('q6', 'No modelo de responsabilidade compartilhada, o que cabe ao cliente?', 'c', [
          'Proteger as instalações físicas do provedor, como os prédios, o controle de entrada e o fornecimento de energia',
          'Nada, pois o provedor assume toda a segurança',
          'Proteger seus dados, seus acessos e a configuração dos serviços que usa',
          'Apenas pagar a fatura em dia'
        ], 'O provedor protege a infraestrutura; o cliente cuida dos dados, acessos e configurações. Instalações físicas são do provedor e a segurança não é inteiramente delegada.'),
        mcq('q7', 'Dados pessoais de clientes brasileiros foram colocados em servidores de um provedor de nuvem. O que muda em relação à LGPD?', 'd', [
          'A LGPD deixa de valer, pois os dados saíram da empresa',
          'A responsabilidade passa totalmente ao provedor',
          'Os dados passam a ser anonimizados automaticamente',
          'Nada muda quanto à responsabilidade de proteger e tratar os dados conforme a lei; a organização segue responsável'
        ], 'A obrigação de proteger dados pessoais acompanha o dado, esteja onde estiver. Esse é um resumo geral, e vale buscar orientação jurídica. O provedor não assume tudo e a nuvem não anonimiza.'),
        fill('q8', 'Complete com o termo usado para a dependência excessiva de um fornecedor, que dificulta trocar de provedor.', `dependência do fornecedor = ___-in`, ['lock', 'Lock'], 'Lock-in é a dificuldade de sair de um provedor por causa de formatos, serviços e custos específicos.')
      ]
    },
    {
      id: 'bdb-39-privacidade-e-lgpd-desde-o-inicio',
      title: 'Privacidade e LGPD desde o início',
      goal: 'Distinguir dado pessoal de dado sensível, aplicar finalidade e minimização, diferenciar anonimização de pseudonimização e mascarar dados fictícios em Python.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Dado pessoal e dado sensível',
            'Dado pessoal é qualquer informação que identifica uma pessoa ou pode identificá-la: nome, CPF, e-mail, telefone, endereço, número de IP, identificadores de aparelho, localização. Dado pessoal sensível, segundo a LGPD (Lei 13.709/2018), é uma categoria com proteção reforçada, que inclui informações como origem racial ou étnica, convicção religiosa, opinião política, saúde, vida sexual, dados genéticos e biométricos. O titular é a pessoa a quem os dados se referem. Atenção: dados "sem nome" ainda podem identificar quando combinados (CEP + data de nascimento + sexo podem apontar uma única pessoa). Esta lição é uma visão geral e não substitui orientação jurídica.'
          ),
          sl(
            'Finalidade, necessidade e minimização',
            'A LGPD organiza o tratamento de dados em princípios. Três são os mais práticos para quem trabalha com dados. Finalidade: coletar e usar dados para um propósito legítimo, específico e informado ao titular, e não para "qualquer coisa que a gente inventar depois". Necessidade (minimização): coletar só o mínimo necessário para aquela finalidade. Segurança: proteger contra acessos indevidos e incidentes. Em Big Data a tentação é guardar tudo "porque pode ser útil", mas isso aumenta o risco e vai contra a minimização. Pergunta-guia: eu preciso mesmo deste campo para esta finalidade? Se não, não colete ou não carregue.'
          ),
          sl(
            'Anonimização x pseudonimização',
            'Anonimização é tornar o dado impossível de ligar a uma pessoa, considerando meios razoáveis; se for realmente anônimo, deixa de ser dado pessoal para a LGPD. Pseudonimização é trocar o identificador (o CPF, por exemplo) por um código, mantendo a possibilidade de refazer a ligação com uma informação separada (uma chave ou tabela). Pseudonimizar NÃO é anonimizar: o dado continua sendo pessoal, pois a ligação pode ser refeita, e por isso ainda exige proteção. Anonimizar de verdade é difícil: cruzar bases pode reidentificar. Erro comum: aplicar um hash simples em um CPF e chamar de anônimo. Como há poucos CPFs possíveis, é possível testar todos e descobrir o original. Use HMAC com chave secreta (guardada em cofre) ou um sal secreto, e trate o resultado como pseudonimizado.'
          ),
          sl(
            'Técnicas básicas de proteção',
            'Mascaramento: mostrar só parte do dado (u***@example.com). Generalização: trocar um valor exato por uma faixa (idade 34 vira 30-39). Supressão: remover o campo. Pseudonimização por HMAC: código estável para o mesmo valor, útil para contar e cruzar sem expor o identificador. Agregação: publicar totais em vez de linhas. Cada técnica reduz o risco, mas nenhuma é mágica: combine com controle de acesso e com a avaliação do que sobra de identificável.'
          ),
          sl(
            'Mascarando e pseudonimizando dados fictícios (executado)',
            'O código abaixo foi executado, com clientes totalmente fictícios (CPF e e-mails claramente inventados). Em pseudonimo(), hmac.new usa uma chave e o algoritmo SHA-256 para gerar um código; só os 12 primeiros caracteres são mantidos para a leitura ficar curta (em uso real você pode manter mais). A chave aqui é um texto de demonstração: em produção ela vem de um cofre de segredos e nunca fica no código. Perceba o que a saída NÃO tem: nome e CPF completos. Isso é minimização na prática. O último print mostra que o mesmo CPF gera sempre o mesmo código com a mesma chave.',
            `import hmac, hashlib

# Dados FICTICIOS
clientes = [
    {"nome": "Maria Exemplo", "cpf": "000.000.000-00", "email": "usuario1@example.com", "idade": 34, "cidade": "Recife"},
    {"nome": "Jose Exemplo",  "cpf": "111.111.111-11", "email": "usuario2@example.com", "idade": 58, "cidade": "Recife"},
]
# Em producao a chave vem de um cofre de segredos (<CHAVE>); aqui e so demonstracao
CHAVE = b"<CHAVE-DE-DEMONSTRACAO>"

def pseudonimo(valor):
    # HMAC-SHA256: mesmo valor + mesma chave -> mesmo codigo; sem a chave nao se refaz
    return hmac.new(CHAVE, valor.encode(), hashlib.sha256).hexdigest()[:12]

def mascara_email(e):
    usuario, dominio = e.split("@")
    return usuario[0] + "***@" + dominio

def faixa_idade(i):
    base = (i // 10) * 10
    return f"{base}-{base + 9}"

for c in clientes:
    print({
        "id_pseudo": pseudonimo(c["cpf"]),
        "email": mascara_email(c["email"]),
        "faixa_idade": faixa_idade(c["idade"]),
        "cidade": c["cidade"],
    })
# Nome e CPF completos NAO foram copiados: minimizacao
print(pseudonimo("000.000.000-00") == pseudonimo("000.000.000-00"))

# Saída real (executado nesta máquina):
# {'id_pseudo': '9b20ee6fdf93', 'email': 'u***@example.com', 'faixa_idade': '30-39', 'cidade': 'Recife'}
# {'id_pseudo': '45edb0b6ab9d', 'email': 'u***@example.com', 'faixa_idade': '50-59', 'cidade': 'Recife'}
# True`
          ),
          sl(
            'Ciclo de vida, retenção e eliminação',
            'Dados têm ciclo de vida: coleta, uso, armazenamento, compartilhamento e eliminação. Defina por quanto tempo cada dado será guardado (retenção) e elimine quando a finalidade acabar ou quando houver um pedido válido do titular, conforme a lei. Em lagos de dados com arquivos imutáveis, eliminar um registro é difícil: é preciso reescrever arquivos ou usar formatos de tabela que suportam exclusão. Pense nisso no projeto, não depois. Direitos do titular (acesso, correção, eliminação, entre outros) exigem que você saiba onde os dados da pessoa estão: catálogo e linhagem ajudam. E, nos logs, não grave dados pessoais.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual das opções é um dado pessoal sensível segundo a LGPD?', 'a', [
          'Informação sobre a saúde de uma pessoa',
          'O nome da cidade em que um cliente mora',
          'O número de pedidos feitos por um cliente no mês',
          'O nome de um produto comprado'
        ], 'Saúde faz parte da categoria sensível, de proteção reforçada. As demais são dados comuns (embora, combinadas, possam identificar alguém).'),
        mcq('q2', 'Uma equipe quer guardar todos os campos de um cadastro "porque podem ser úteis no futuro". Que princípio isso contraria?', 'a', [
          'Necessidade (minimização): deve-se coletar só o necessário para a finalidade informada',
          'Disponibilidade: o sistema precisa estar no ar o tempo todo, e guardar tudo garante o acesso a qualquer momento',
          'Integridade: os dados não podem ser alterados depois',
          'Portabilidade: o titular poderia transferir os dados'
        ], 'Guardar tudo "por via das dúvidas" fere a minimização e a finalidade. Disponibilidade, integridade e portabilidade tratam de outros temas.'),
        mcq('q3', 'Um analista aplica hash simples (sem chave) a CPFs e afirma que a base está anonimizada. Qual é a falha?', 'a', [
          'O universo de CPFs é pequeno, então é possível testar todos e descobrir o original; o dado segue pessoal',
          'Hash não funciona em texto, só em números',
          'Hash é irreversível, então a base está de fato anonimizada',
          'O problema é que o hash gera códigos longos demais'
        ], 'Por força bruta, hash sem segredo sobre um conjunto pequeno pode ser revertido, e o resultado é, no máximo, pseudonimização. Hash funciona em texto, ser irreversível não basta, e o tamanho do código não é o problema.'),
        fill('q4', 'Complete com a técnica que troca o identificador por um código mantendo a possibilidade de refazer a ligação com uma informação separada.', `Trocar CPF por código reversível com chave: ___`, ['pseudonimização', 'pseudonimizacao', 'pseudonimizar'], 'Na pseudonimização a ligação pode ser refeita com uma informação à parte, por isso o dado continua pessoal.'),
        mcq('q5', 'Qual transformação é uma generalização?', 'b', [
          'Trocar o e-mail por u***@example.com',
          'Trocar a idade 34 pela faixa 30-39',
          'Remover a coluna de CPF',
          'Calcular um HMAC do CPF'
        ], 'Generalizar é substituir um valor exato por uma faixa mais ampla. As outras são mascaramento, supressão e pseudonimização.'),
        mcq('q6', 'Por que a eliminação de dados é um desafio em lagos com arquivos imutáveis?', 'c', [
          'Porque a lei proíbe qualquer eliminação de dados em lagos',
          'Porque o provedor de nuvem cobra uma taxa extra a cada arquivo apagado, o que inviabiliza a exclusão',
          'Porque apagar um registro exige reescrever arquivos ou usar formatos de tabela que permitem exclusão',
          'Porque o armazenamento em nuvem sempre exclui sozinho o que não é usado'
        ], 'Arquivos imutáveis não são editados no meio, então a exclusão pontual precisa ser planejada. Não há proibição, a leitura é normal e a exclusão automática por desuso não é regra.'),
        mcq('q7', 'Em um log de pipeline, qual registro é adequado quando uma linha é descartada?', 'c', [
          'A linha inteira com nome e CPF, para facilitar a investigação',
          'O e-mail do cliente, pois é o identificador mais fácil de achar',
          'O id da linha e o motivo do descarte, sem o conteúdo pessoal',
          'Nada, pois logs não devem existir em pipelines'
        ], 'Logs úteis e seguros guardam referência e motivo, não dados pessoais. Gravar a linha ou o e-mail expõe dados e eliminar logs elimina a auditoria.'),
        fill('q8', 'Complete com o nome do princípio de coletar apenas o mínimo necessário para a finalidade.', `princípio da ___ de dados = coletar o mínimo`, ['minimização', 'minimizacao', 'necessidade'], 'Minimização (necessidade) limita a coleta ao que é preciso para a finalidade declarada.')
      ]
    },
    {
      id: 'bdb-40-seguranca-basica-de-dados',
      title: 'Segurança básica de dados',
      goal: 'Aplicar controle de acesso com privilégio mínimo, criptografia em repouso e em trânsito, backups e gestão de segredos.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Proteger dados é proteger três coisas',
            'Lembre da tríade: confidencialidade (só quem pode lê), integridade (o dado não muda sem autorização) e disponibilidade (acessível quando preciso). Em plataformas de dados, as ameaças vão de erro humano (apagar uma tabela, publicar um bucket) a ataques externos e uso indevido por pessoas de dentro. Defesa em camadas: nenhuma medida sozinha basta; várias medidas independentes reduzem a chance de um único erro causar um desastre. Este é um resumo; o curso de Cibersegurança aprofunda.'
          ),
          sl(
            'Controle de acesso e privilégio mínimo',
            'Autenticação confirma quem é a pessoa (senha forte, MFA); autorização define o que ela pode fazer. Privilégio mínimo: dar a cada pessoa, e a cada programa, só as permissões necessárias para o trabalho. Na prática: papéis (analista lê agregados; engenheiro lê detalhes; poucos administradores veem dados pessoais), contas separadas para pessoas e para sistemas, revisão periódica de quem tem acesso e remoção rápida quando alguém sai da equipe. Erro comum: dar acesso de administrador "para facilitar". Também se usa controle por coluna e por linha, para esconder campos pessoais de quem não precisa.'
          ),
          sl(
            'Criptografia em repouso e em trânsito',
            'Criptografia transforma dados em um formato ilegível sem a chave. Em repouso: dados guardados em disco, bancos e buckets são criptografados, de modo que quem obtiver o arquivo sem a chave não consiga ler. Em trânsito: dados que viajam pela rede usam um canal criptografado (TLS, o mesmo que dá o cadeado do HTTPS), para que ninguém no caminho leia ou altere. Cuidado com o mito: criptografar não resolve acesso indevido de quem já tem permissão, e a chave precisa ser protegida (em um serviço de gestão de chaves), separada dos dados. Use algoritmos e bibliotecas consolidados, nunca invente criptografia própria.'
          ),
          sl(
            'Backup e integridade',
            'Backup é uma cópia dos dados guardada separadamente para recuperação após erro, falha ou ataque (incluindo ransomware, que criptografa seus dados e pede resgate). Boa prática: ter mais de uma cópia, em mais de um lugar, ao menos uma isolada da rede principal, também protegida por criptografia e controle de acesso, e TESTAR a restauração periodicamente: backup que nunca foi restaurado é uma esperança, não uma garantia. Para checar integridade usamos um resumo (hash, como SHA-256): se qualquer byte mudar, o resumo muda. Replicação não é backup: se alguém apagar o dado, a réplica apaga também (veja a lição de replicação).'
          ),
          sl(
            'Controle de acesso e integridade em código (executado)',
            'O código a seguir foi executado. A função pode() consulta um dicionário de papéis e devolve falso para papéis desconhecidos (negar por padrão é uma boa regra). Na segunda parte, calculamos o SHA-256 de um "backup" e de duas cópias: a cópia idêntica dá o mesmo resumo e a cópia com um dígito alterado dá resumo diferente, revelando a corrupção.',
            `import hashlib

# Controle de acesso minimo: cada papel enxerga so o necessario (privilegio minimo)
PERMISSOES = {
    "analista": {"vendas_agregadas"},
    "engenheiro": {"vendas_agregadas", "vendas_detalhadas"},
    "admin": {"vendas_agregadas", "vendas_detalhadas", "dados_pessoais"},
}
def pode(papel, recurso):
    return recurso in PERMISSOES.get(papel, set())   # papel desconhecido: nada

print(pode("analista", "dados_pessoais"))
print(pode("engenheiro", "vendas_detalhadas"))
print(pode("visitante", "vendas_agregadas"))

# Integridade do backup: o SHA-256 muda se qualquer byte mudar
original = b"id,valor\\n1,10\\n2,20\\n"
copia_ok = b"id,valor\\n1,10\\n2,20\\n"
copia_ruim = b"id,valor\\n1,10\\n2,21\\n"
h = lambda b: hashlib.sha256(b).hexdigest()[:16]
print(h(original) == h(copia_ok), h(original) == h(copia_ruim))

# Saída real (executado nesta máquina):
# False
# True
# False
# True False`
          ),
          sl(
            'Segredos, logs e auditoria',
            'Segredos são senhas, chaves de API, tokens e strings de conexão. Nunca os coloque no código, em repositórios, em notebooks compartilhados ou em logs. Guarde em um cofre de segredos (ou, no mínimo, em variáveis de ambiente), use placeholders como <SEGREDO> em exemplos e troque imediatamente qualquer segredo que vazou. Consultas ao banco devem ser parametrizadas (valores passados à parte, nunca colados no texto do SQL) para evitar injeção. Registre quem acessou o quê e quando (auditoria), mas sem gravar dados pessoais nos logs, e monitore acessos incomuns. Plano de resposta: saiba o que fazer e quem avisar se houver um incidente; a LGPD prevê comunicação em certos casos (visão geral, consulte orientação jurídica).'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que significa o princípio do privilégio mínimo?', 'a', [
          'Dar a cada pessoa e sistema apenas as permissões necessárias para sua tarefa',
          'Dar a todos acesso total, mas por pouco tempo, e retirar as permissões logo depois de cada tarefa concluída',
          'Permitir que cada pessoa escolha as próprias permissões',
          'Restringir o acesso apenas dos usuários que mudaram de equipe'
        ], 'Permissões mínimas reduzem o estrago de erros e abusos. Acesso total, autoconcessão e restrição seletiva não correspondem ao princípio.'),
        mcq('q2', 'Qual é a diferença entre criptografia em repouso e em trânsito?', 'a', [
          'Em repouso protege dados guardados (disco, banco, bucket); em trânsito protege dados que viajam pela rede',
          'Em repouso protege dados na rede; em trânsito protege dados no disco',
          'Ambas protegem apenas contra erros de digitação',
          'Em repouso é para dados pessoais e em trânsito é para dados não pessoais'
        ], 'A diferença está de onde o dado está: guardado ou em movimento. As outras opções invertem os conceitos ou os confundem com outra função.'),
        mcq('q3', 'Uma empresa replica seu banco em dois locais e afirma ter backup. Um erro apaga uma tabela. O que acontece?', 'a', [
          'A exclusão se propaga à réplica, então replicação não substitui backup',
          'A réplica mantém a tabela intacta, pois replicar é fazer backup',
          'A tabela volta sozinha em alguns minutos por padrão',
          'Nada acontece, pois a empresa tem dois locais e um erro humano não atinge a réplica'
        ], 'A réplica espelha as mudanças, inclusive exclusões e corrupções. Backup é cópia independente em um ponto do tempo.'),
        fill('q4', 'Complete com a sigla do protocolo que criptografa dados em trânsito (o que dá o cadeado do HTTPS).', `Dados em trânsito protegidos por ___`, ['TLS', 'SSL'], 'TLS é o protocolo de segurança de transporte usado, por exemplo, em conexões HTTPS.'),
        mcq('q5', 'Onde uma chave de API de um serviço de dados deve ficar?', 'c', [
          'No código-fonte, em uma variável chamada SENHA',
          'Em um notebook compartilhado com a equipe, junto das consultas, para todos usarem a mesma credencial',
          'Em um cofre de segredos ou variável de ambiente, fora do código e do repositório',
          'No log da aplicação, para facilitar a depuração'
        ], 'Segredos ficam em cofre ou ambiente e nunca em código, notebooks ou logs, que são copiados, compartilhados e guardados.'),
        mcq('q6', 'Qual prática torna um backup realmente confiável?', 'd', [
          'Fazer o backup uma vez, arquivar em outro disco e nunca mais abrir, para evitar corromper a cópia',
          'Guardar todas as cópias no mesmo servidor do original',
          'Apagar os backups antigos assim que o novo é criado',
          'Testar a restauração periodicamente e manter uma cópia isolada'
        ], 'Restauração testada comprova que o backup serve, e cópia isolada resiste a ataques. Backup nunca testado, no mesmo servidor ou sem versões anteriores é frágil.'),
        mcq('q7', 'Por que usar consultas SQL parametrizadas?', 'c', [
          'Porque consultas parametrizadas são sempre mais rápidas que as demais',
          'Porque o banco passa a criptografar automaticamente os resultados devolvidos ao usuário',
          'Porque os valores são passados separados do texto do SQL, evitando que dados digitados sejam interpretados como comandos',
          'Porque dispensam o controle de acesso ao banco'
        ], 'Parâmetros separam código de dado e previnem injeção. Não criptografam resultados nem substituem o controle de acesso, e o ganho de velocidade não é a razão.'),
        fill('q8', 'Complete com o nome do princípio de permissões que dá apenas o necessário (privilégio ___).', `privilégio ___`, ['mínimo', 'minimo'], 'Privilégio mínimo: nada além do necessário para executar a tarefa.')
      ]
    },
    {
      id: 'bdb-41-etica-e-vies',
      title: 'Ética e viés em dados',
      goal: 'Reconhecer como o viés entra nos dados, por que a representatividade importa, os riscos de decisões automatizadas e a necessidade de transparência.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Dados não são neutros',
            'É comum achar que "os dados falam por si". Mas dados são produzidos por pessoas e sistemas, que decidem o que medir, quem registrar e como categorizar. Viés é uma distorção sistemática que favorece ou prejudica certos grupos ou resultados. Ele pode estar nos dados (quem aparece neles), no modelo (como aprende) ou no uso (como a decisão é aplicada). Ética em dados é perguntar não só "dá para fazer?" mas "deveria?" e "quem pode ser prejudicado?".'
          ),
          sl(
            'De onde vem o viés',
            'Viés histórico: os dados refletem desigualdades do passado; um modelo treinado com decisões antigas de contratação tende a repeti-las. Viés de representatividade: certos grupos aparecem pouco na base, e o modelo erra mais com eles. Viés de medição: o que se mede é um substituto imperfeito do que importa (usar o número de consultas médicas como substituto de doença favorece quem tem acesso fácil à saúde). Viés de amostragem: vimos na lição de amostragem. Viés de rótulo: as respostas "corretas" foram atribuídas por pessoas com seus próprios vieses.'
          ),
          sl(
            'Representatividade na prática',
            'Representatividade é a base refletir os grupos para os quais o resultado será usado. Se 95% dos exemplos são de um grupo, o modelo aprende bem esse grupo e mal os demais. O problema fica escondido porque o acerto médio geral continua alto: o grupo pequeno pesa pouco na média. Por isso é essencial medir o desempenho POR grupo, não só o geral. O exemplo executado a seguir mostra isso com números fictícios de uma base com 950 linhas de um grupo e 50 de outro.',
            `import random
from collections import Counter
random.seed(3)

# Historico FICTICIO de aprovacoes de credito: o grupo B quase nao aparece nos dados
hist = [("A", random.random() < 0.7) for _ in range(950)] + \\
       [("B", random.random() < 0.7) for _ in range(50)]
print("linhas por grupo:", dict(Counter(g for g, _ in hist)))

# Com poucos exemplos, a taxa estimada do grupo B e bem menos confiavel
for g in ("A", "B"):
    ap = [a for gg, a in hist if gg == g]
    print(g, "taxa de aprovacao:", round(sum(ap) / len(ap), 2), "| n =", len(ap))

# O erro em B pesa pouco na media geral: um modelo ruim para B quase nao a derruba
acerto_geral = (950 * 0.90 + 50 * 0.60) / 1000
print("acerto geral (A 90%, B 60%):", acerto_geral)

# Saída real (executado nesta máquina):
# linhas por grupo: {'A': 950, 'B': 50}
# A taxa de aprovacao: 0.7 | n = 950
# B taxa de aprovacao: 0.64 | n = 50
# acerto geral (A 90%, B 60%): 0.885`
          ),
          sl(
            'Decisões automatizadas',
            'Quando um sistema decide ou recomenda algo que afeta pessoas (crédito, vaga de emprego, preço, atendimento), os erros se repetem em escala e podem parecer objetivos só porque vêm de uma máquina. Cuidados: manter pessoa responsável pela decisão; oferecer caminho de contestação e revisão humana; avaliar o impacto antes de lançar; testar desempenho por grupo; monitorar depois. A LGPD prevê o direito do titular de solicitar revisão de decisões tomadas unicamente com base em tratamento automatizado que afetem seus interesses (visão geral; consulte orientação jurídica).'
          ),
          sl(
            'Transparência e explicabilidade',
            'Transparência é deixar claro quais dados foram usados, para qual finalidade e como a decisão é tomada. Explicabilidade é a capacidade de dizer, em termos compreensíveis, por que o sistema chegou a determinado resultado. Modelos mais simples costumam ser mais fáceis de explicar; modelos complexos podem exigir técnicas adicionais. Documente a origem dos dados, as limitações conhecidas e os usos adequados e inadequados do modelo. Uma boa prática é registrar, de forma resumida, um "cartão do modelo" com essas informações.'
          ),
          sl(
            'Perguntas práticas para o projeto',
            'Antes de usar dados para decidir sobre pessoas, pergunte: Quem está nos dados e quem está de fora? O que a variável realmente mede? A finalidade é legítima e informada? Usamos dado sensível ou algo que o substitui indiretamente (como CEP no lugar de origem étnica)? Medimos o resultado por grupo? Há revisão humana e caminho para contestar? Quem responde se der errado? Respondê-las cedo, com participação de áreas jurídica, negócio e das pessoas afetadas, custa menos que corrigir o dano depois.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um modelo de seleção treinado com decisões antigas de contratação passa a repetir preferências do passado. Que tipo de viés é esse?', 'b', [
          'Viés de sobrevivência, pois só os candidatos que foram aprovados no passado aparecem na base de treino',
          'Viés histórico: os dados refletem desigualdades que o modelo aprende a reproduzir',
          'Viés de semente, causado pela fixação da aleatoriedade',
          'Viés de formato, causado por datas escritas de modos diferentes'
        ], 'Treinar com decisões passadas carrega o padrão do passado. As outras opções tratam de outros problemas.'),
        mcq('q2', 'Um modelo tem 88% de acerto geral, mas só 60% no grupo que representa 5% da base. Por que o número geral esconde o problema?', 'c', [
          'Porque o acerto geral é sempre calculado só com o grupo maior',
          'Porque 88% é um valor inválido para modelos de classificação',
          'Porque o grupo pequeno pesa pouco na média geral',
          'Porque o grupo pequeno deve ser removido para não atrapalhar'
        ], 'A média é dominada pelo grupo majoritário; o desempenho por grupo revela a diferença. Não se calcula só com o maior, 88% é válido e remover o grupo agrava o problema.'),
        mcq('q3', 'Qual é a medida mais útil para detectar um problema de representatividade?', 'b', [
          'Aumentar o número de colunas da base para que o modelo tenha mais informações sobre cada grupo',
          'Medir o desempenho do modelo separadamente para cada grupo',
          'Medir apenas o acerto geral em todos os dados',
          'Treinar o modelo mais vezes com o mesmo conjunto'
        ], 'Análise por grupo expõe diferenças que o geral oculta. Mais colunas, só a média e repetir o mesmo treino não resolvem.'),
        fill('q4', 'Complete com o termo que designa a base refletir os grupos para os quais o resultado será usado.', `A base precisa ter boa ___`, ['representatividade'], 'Representatividade é a base espelhar os grupos relevantes para o uso do resultado.'),
        mcq('q5', 'Um sistema nega crédito automaticamente. Qual cuidado é adequado?', 'b', [
          'Esconder o critério usado na decisão, para que ninguém consiga contestar o resultado nem pedir revisão',
          'Oferecer revisão humana e um caminho para contestar a decisão',
          'Confiar no resultado por vir de uma máquina objetiva',
          'Impedir que a pessoa saiba que houve decisão automatizada'
        ], 'Revisão humana e contestação reduzem danos de erros e vieses. Esconder, confiar cegamente ou ocultar a automação vão contra a transparência.'),
        mcq('q6', 'Uma equipe remove a coluna "origem étnica", mas mantém o CEP, que está fortemente ligado a ela. O que pode acontecer?', 'd', [
          'Nada, pois qualquer variável que não seja sensível é neutra',
          'Nada, pois o modelo enxerga só números e não consegue identificar grupos de pessoas',
          'O viés desaparece automaticamente com a remoção da coluna',
          'O CEP pode funcionar como substituto indireto e o modelo continua tratando grupos de forma desigual'
        ], 'Variáveis substitutas (proxies) reintroduzem a informação removida. Remover a coluna não garante neutralidade e o modelo continua funcionando.'),
        mcq('q7', 'O que é explicabilidade em um sistema que decide sobre pessoas?', 'c', [
          'Publicar o código-fonte completo do modelo em uma rede social, sem explicar o que ele significa',
          'Garantir que o modelo tenha 100% de acerto',
          'Poder dizer, em termos compreensíveis, por que o sistema chegou àquele resultado',
          'Guardar os dados em formato mais compacto'
        ], 'Explicabilidade é dar razões compreensíveis para a decisão. Publicar código, acerto perfeito e compactação são outras coisas.'),
        fill('q8', 'Complete com o nome da distorção sistemática que favorece ou prejudica certos grupos nos dados ou modelos.', `distorção sistemática = ___`, ['viés', 'vies', 'bias'], 'Viés é a distorção sistemática que favorece ou prejudica certos grupos ou resultados.')
      ]
    },
    {
      id: 'bdb-42-casos-de-uso-por-setor',
      title: 'Casos de uso de Big Data por setor',
      goal: 'Ver, em alto nível, como saúde, varejo, finanças, transporte, agro e cidades inteligentes usam dados, e os cuidados de cada área.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Do conceito ao uso',
            'Tudo o que você viu (volume, variedade, velocidade, pipelines, armazenamento, análise) aparece em setores muito diferentes. Em todos eles o padrão se repete: coletar dados de várias fontes, tratá-los, analisá-los e usar o resultado para decidir melhor. Os exemplos a seguir são descrições gerais e didáticas, sem números, e não representam nenhuma empresa específica. Em cada setor existem também regras e cuidados próprios, que veremos no fim de cada exemplo.'
          ),
          sl(
            'Saúde e varejo',
            'Saúde: prontuários, exames, imagens e sensores de monitoramento alimentam análises para apoiar diagnósticos, otimizar o uso de leitos e identificar surtos. Cuidado: dados de saúde são sensíveis e exigem proteção reforçada, controle de acesso e finalidade bem definida; a decisão final deve ficar com profissionais. Varejo: registros de compras, navegação em lojas virtuais e estoque ajudam a prever demanda, recomendar produtos, ajustar o estoque e entender o comportamento do cliente. Cuidado: monitoramento excessivo de pessoas e uso de dados sem transparência; mantenha finalidade clara e dados mínimos.'
          ),
          sl(
            'Finanças e transporte',
            'Finanças: bancos e meios de pagamento analisam transações em tempo quase real para detectar fraudes (padrões fora do normal), avaliar risco de crédito e personalizar ofertas. Cuidado: decisões de crédito automatizadas podem trazer viés; é preciso explicabilidade e possibilidade de revisão. Há regulação específica e normas de segurança de dados de pagamento (por exemplo, o padrão PCI DSS, só mencionado aqui). Transporte e logística: dados de GPS, sensores de veículos e pedidos permitem planejar rotas, prever atrasos e manutenção de frotas e coordenar entregas. Cuidado: localização é dado pessoal e revela rotina; prefira agregação e retenção curta.'
          ),
          sl(
            'Agro e cidades inteligentes',
            'Agro: sensores de solo, imagens de satélite e drones, previsão do clima e dados de máquinas ajudam a decidir quando plantar, irrigar e colher, e a prever produtividade. Cuidado: confiabilidade dos sensores, qualidade dos dados e dependência de conectividade no campo. Cidades inteligentes: sensores de tráfego, transporte público, consumo de energia e água e chamados de serviços permitem gerir fluxo, planejar serviços e responder a emergências. Cuidado: câmeras e dados de mobilidade podem levar à vigilância excessiva; precisam de transparência, finalidade limitada, anonimização/agregação e governança pública.'
          ),
          sl(
            'O que os casos têm em comum',
            'Em todos aparecem as mesmas perguntas de engenharia: de onde vêm os dados (fontes e velocidade), onde guardar (lago, warehouse), como processar (lote ou streaming) e como garantir qualidade. E as mesmas perguntas de responsabilidade: dados pessoais, sensíveis, viés, segurança e transparência. Setores mais regulados (saúde, finanças) tendem a exigir mais controles e documentação. Em nenhum caso o dado substitui o julgamento humano: ele melhora a decisão, não a elimina.'
          ),
          sl(
            'Como analisar um caso novo',
            'Use um roteiro simples para qualquer setor: 1) Qual é a decisão ou problema? 2) Quais dados ajudariam e de quais fontes? 3) Os dados chegam em lote ou em fluxo? 4) Há dados pessoais ou sensíveis, e qual a finalidade? 5) Que riscos de viés existem e quem pode ser prejudicado? 6) Como saber se funcionou (que métrica)? 7) Quem decide e quem responde? Esse roteiro vale tanto para analisar uma proposta de projeto quanto para criticar uma notícia sobre "inteligência dos dados".'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é o uso típico de dados de transações em tempo quase real no setor financeiro?', 'b', [
          'Prever o clima da próxima semana para decidir quando plantar e quando irrigar as lavouras',
          'Detectar padrões fora do normal que indiquem fraude',
          'Planejar rotas de caminhões de entrega',
          'Monitorar o consumo de água de uma cidade'
        ], 'Fraudes são detectadas por padrões anômalos em transações. Clima, rotas e consumo urbano pertencem a agro, transporte e cidades inteligentes.'),
        mcq('q2', 'Por que dados de saúde exigem cuidado reforçado?', 'b', [
          'Porque são sempre os maiores arquivos de qualquer organização',
          'Porque são dados sensíveis, e seu uso indevido pode causar danos sérios às pessoas',
          'Porque exigem sistemas operacionais próprios, que não podem ser usados em outros setores',
          'Porque só podem ser lidos por máquinas, nunca por pessoas'
        ], 'A sensibilidade do dado de saúde justifica proteção reforçada. Tamanho, formato e leitor humano não são o motivo.'),
        mcq('q3', 'No transporte e logística, por que dados de localização pedem cuidado?', 'd', [
          'Porque o GPS só funciona em áreas rurais, e nas cidades os dados de posição são imprecisos demais para usar',
          'Porque localização não pode ser usada para calcular rotas',
          'Porque dados de localização são sempre falsos',
          'Porque revelam rotinas e lugares frequentados, ou seja, informação pessoal'
        ], 'Trajetórias expõem hábitos de uma pessoa, daí prefira agregação e retenção curta. Usar localização em rotas é legítimo e os dados não são falsos por natureza.'),
        fill('q4', 'Complete com o setor que usa sensores de solo, imagens de satélite e previsão do tempo para decidir irrigação e colheita.', `Setor que usa sensores de solo e satélite: ___`, ['agro', 'agricultura', 'agronegócio', 'agronegocio'], 'Agro (agricultura) combina sensores, imagens e clima para decisões de plantio, irrigação e colheita.'),
        mcq('q5', 'Qual risco é típico de cidades inteligentes com câmeras e dados de mobilidade?', 'd', [
          'Falta de dados, pois cidades não produzem informação',
          'Impossibilidade de armazenar imagens, pois câmeras urbanas não geram arquivos',
          'Perda automática do sinal em todas as ruas',
          'Vigilância excessiva sem transparência nem finalidade limitada'
        ], 'Coleta ampla de imagens e deslocamentos pode virar monitoramento; por isso finalidade limitada, agregação e governança. As demais opções não são riscos reais descritos.'),
        mcq('q6', 'Em um projeto de varejo que recomenda produtos, qual prática respeita melhor a privacidade?', 'c', [
          'Guardar tudo o que o cliente fez na internet, em qualquer site, para entender melhor suas preferências',
          'Compartilhar o histórico individual com qualquer parceiro interessado',
          'Usar só os dados necessários para recomendar e informar o cliente sobre isso',
          'Ocultar do cliente que existe recomendação personalizada'
        ], 'Minimização e transparência combinam com a finalidade. As demais coletam em excesso, compartilham sem controle ou escondem o uso.'),
        mcq('q7', 'Ao analisar um caso de uso novo em qualquer setor, qual é a primeira pergunta do roteiro?', 'c', [
          'Qual ferramenta é a mais famosa do mercado e qual fornecedor tem a melhor propaganda',
          'Quantos servidores serão comprados',
          'Qual é a decisão ou problema que os dados devem ajudar a resolver',
          'Em qual cor serão os gráficos'
        ], 'Tudo parte do problema de negócio. Ferramenta, servidores e cores vêm depois, se necessárias.'),
        fill('q8', 'Complete com o setor em que a detecção de fraude em transações é um caso de uso clássico.', `Fraude em transações: setor de ___`, ['finanças', 'financas', 'financeiro'], 'No setor financeiro, bancos e meios de pagamento usam dados de transações para identificar fraudes.')
      ]
    },
    {
      id: 'bdb-47-ciclo-de-um-projeto-de-dados',
      title: 'O ciclo de um projeto de dados',
      goal: 'Percorrer as etapas de um projeto de dados (do entendimento do negócio ao monitoramento), formular as perguntas certas, definir métricas de sucesso e reconhecer os riscos de cada etapa.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'As etapas do ciclo',
            'Projetos de dados bem-sucedidos seguem um ciclo, e não uma linha reta. Um modelo clássico, o CRISP-DM, descreve as fases em conceito (aqui adaptadas): 1) entender o NEGÓCIO (qual decisão queremos melhorar); 2) entender e COLETAR os dados; 3) PREPARAR (limpar, transformar, juntar); 4) MODELAR ou ANALISAR; 5) AVALIAR (o resultado responde à pergunta?); 6) ENTREGAR (relatório, dashboard, sistema); 7) MONITORAR (acompanhar se continua valendo). A ideia central: é um ciclo ITERATIVO. Ao avaliar você pode descobrir que faltam dados e voltar à coleta; ao monitorar, descobre que o mundo mudou e recomeça. Na lição 43 você percorreu uma versão mínima dessas etapas; aqui está o mapa completo.'
          ),
          sl(
            'Perguntas certas antes de coletar',
            'O erro mais caro é coletar e processar dados sem saber para quê. Antes de qualquer coleta, responda por escrito: 1) Qual DECISÃO ou ação este trabalho vai apoiar? 2) Quem vai usar o resultado e como? 3) Como saberemos que deu certo (métrica de sucesso e valor mínimo aceitável)? 4) Que dados são necessários, e já existem? 5) Há dado pessoal? Qual a finalidade e qual o mínimo necessário (minimização, lição 39)? 6) Quais restrições de prazo, custo e risco? Exemplo ruim: "vamos analisar tudo sobre os clientes". Exemplo bom: "reduzir cancelamentos: identificar quais clientes têm maior chance de cancelar no próximo mês, para o time de atendimento entrar em contato". Uma pergunta clara delimita os dados, a análise e o fim do projeto.'
          ),
          sl(
            'Coletar, entender e preparar',
            'Na coleta, confira fonte, permissão de uso e finalidade (lição 3). Ao ENTENDER os dados, faça perfil: quantas linhas, que colunas, nulos, duplicatas, formatos, outliers (lição 31) e um dicionário de dados (lição 30) que descreva cada coluna. PREPARAR costuma ser a etapa que mais consome tempo: limpar, padronizar, juntar fontes, criar novas colunas. Boas práticas: manter o dado bruto intacto, registrar cada regra de limpeza e usar código reproduzível (lição 46). Riscos aqui: qualidade ruim leva a conclusões ruins (entra lixo, sai lixo), amostra enviesada leva a conclusões injustas (lições 34 e 41) e dados pessoais desnecessários ampliam o risco sem ajudar a pergunta.'
          ),
          sl(
            'Modelar, avaliar e escolher a métrica',
            'MODELAR ou ANALISAR é aplicar a técnica: um resumo estatístico, uma consulta SQL, um modelo de aprendizado de máquina (lição 36). AVALIAR é conferir se o resultado serve ao negócio, usando uma MÉTRICA DE SUCESSO definida ANTES de olhar os resultados, para não escolher a métrica depois só porque ela favorece o resultado. Cuidado: a métrica precisa refletir o objetivo. Veja o exemplo fictício: 1000 clientes, 50 cancelam (5%). Um "modelo" bobo que prevê que NINGUÉM cancela acerta 95% das previsões (acurácia alta!) e não encontra nenhum dos cancelamentos, que era o objetivo. Moral: acerto geral pode enganar quando uma classe é rara; defina a métrica pelo objetivo (aqui, quantos dos 50 cancelamentos foram encontrados) e compare com uma referência simples antes de comemorar. O código foi executado (dados gerados, sem dado real):',
            `import random
random.seed(5)

# dados FICTICIOS: 1000 clientes, so 50 cancelam (5%)
clientes = [{"cancelou": i < 50} for i in range(1000)]
random.shuffle(clientes)

def modelo_bobo(cliente):
    return False            # preve que NINGUEM cancela

acertos = sum(1 for c in clientes if modelo_bobo(c) == c["cancelou"])
print("acuracia do modelo bobo: %.1f%%" % (100 * acertos / len(clientes)))

total_cancel = sum(1 for c in clientes if c["cancelou"])
achados = sum(1 for c in clientes if c["cancelou"] and modelo_bobo(c))
print("cancelamentos encontrados: %d de %d" % (achados, total_cancel))

# Saída real (executado nesta máquina):
# acuracia do modelo bobo: 95.0%
# cancelamentos encontrados: 0 de 50`
          ),
          sl(
            'Entregar e monitorar',
            'ENTREGAR é colocar o resultado em uso: relatório, dashboard, tabela publicada, modelo em um sistema. Documente premissas, limitações, versão dos dados e responsável. Controle quem acessa e entregue o mais agregado possível. Defina também a RETENÇÃO: por quanto tempo os dados e as cópias intermediárias serão guardados e como serão eliminados (desafio em lagos e arquivos imutáveis, lição 17). MONITORAR é acompanhar se o resultado continua válido: os dados mudam com o tempo (novos produtos, novos hábitos, mudança no sistema de origem) e um modelo ou indicador pode piorar sem aviso. Esse fenômeno chama-se DERIVA (drift): as características dos dados, ou a relação entre dados e resultado, se afastam do que existia na época da construção. Monitore a qualidade dos dados, a métrica de sucesso e o uso real do resultado; se piorar, o ciclo recomeça.'
          ),
          sl(
            'Riscos em cada etapa',
            'Resumo dos riscos. NEGÓCIO: pergunta vaga, métrica errada, expectativa irreal. DADOS: coleta sem finalidade, excesso de dados pessoais, falta de base para uso, fonte duvidosa. PREPARAÇÃO: erros na limpeza que distorcem o resultado (por exemplo, preencher nulos com zero), vazamento em arquivos intermediários e logs com dados pessoais. MODELAGEM: viés dos dados reproduzido nas decisões, discriminação, falta de explicação (lição 41). AVALIAÇÃO: acurácia enganosa, teste com os mesmos dados do treino. ENTREGA: acesso amplo demais, dados pessoais em relatórios e planilhas circulando por e-mail. MONITORAMENTO: ninguém acompanha e o resultado envelhece. Um bom hábito é uma revisão curta de risco ao final de cada etapa, com a pessoa responsável pela privacidade e pela segurança. LGPD aqui é só visão geral: não substitui orientação jurídica.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Em qual ordem aparecem, de forma geral, as etapas de um projeto de dados descritas na lição?', 'd', [
          'Entrega do relatório, modelagem, coleta, preparação, avaliação e monitoramento do negócio',
          'Preparação, entrega, entendimento do negócio, avaliação, coleta e modelagem dos dados',
          'Coleta de tudo o que for possível, modelagem, preparação, entrega e, por fim, a definição da pergunta de negócio',
          'Negócio, coleta e entendimento dos dados, preparação, modelagem ou análise, avaliação, entrega, monitoramento'
        ], 'A pergunta de negócio orienta tudo, e o monitoramento fecha o ciclo. As outras ordens colocam coleta, entrega ou modelagem antes de saber o que se quer, ou entregam antes de preparar e avaliar.'),
        mcq('q2', 'Por que se diz que o ciclo de um projeto de dados é iterativo?', 'b', [
          'Porque o projeto só termina quando os dados da empresa inteira forem coletados',
          'Porque achados em uma etapa podem exigir voltar a etapas anteriores, como coletar mais dados',
          'Porque cada etapa precisa ser repetida exatamente dez vezes antes de avançar',
          'Porque a etapa de entrega é executada antes da avaliação e repetida depois'
        ], 'Iterativo significa que o aprendizado de uma etapa realimenta as anteriores. Não existe número fixo de repetições, coletar tudo não é objetivo e a entrega vem depois da avaliação.'),
        mcq('q3', 'Qual é a melhor pergunta para iniciar um projeto de dados em uma operadora de assinaturas?', 'c', [
          'Quais ferramentas de big data a empresa deve comprar antes de olhar os dados disponíveis?',
          'Qual é o gráfico mais bonito que podemos fazer com a tabela de clientes?',
          'Quais clientes têm maior chance de cancelar no próximo mês, para o time de atendimento agir?',
          'Como armazenar todos os dados dos clientes pelo maior tempo possível, caso sejam úteis um dia?'
        ], 'Uma boa pergunta liga dados a uma decisão, a um público e a um prazo. As outras partem da ferramenta, acumulam dados sem finalidade ou miram a aparência em vez do uso.'),
        fill('q4', 'Complete com a última etapa do ciclo, em que se acompanha se o resultado continua válido ao longo do tempo.', `etapas = ["negocio", "dados", "preparar", "modelar", "avaliar", "entregar", "___"]`, ['monitorar'], 'Monitorar acompanha a qualidade dos dados e a métrica de sucesso depois da entrega e pode reiniciar o ciclo se algo piorar.'),
        mcq('q5', 'No exemplo, 5% dos clientes cancelam e o modelo bobo prevê que ninguém cancela, com 95% de acerto geral. Qual é a conclusão correta?', 'a', [
          'A acurácia engana quando uma classe é rara; é preciso uma métrica ligada ao objetivo, como cancelamentos encontrados',
          'O modelo é bom porque erra apenas 5%, que é o mesmo percentual de cancelamentos',
          'A métrica deve ser escolhida depois de olhar os resultados, para destacar o melhor número',
          'O modelo é excelente, pois 95% é uma nota alta e basta para entrar em produção'
        ], 'O modelo bobo acerta muito e não encontra nenhum cancelamento, que era o objetivo. A métrica deve refletir o objetivo e ser definida antes, e não depois, de olhar o resultado.'),
        mcq('q6', 'Por que definir a métrica de sucesso ANTES de analisar os resultados?', 'd', [
          'Porque o sistema recusa executar a análise sem uma métrica pré-registrada',
          'Porque métricas só podem ser calculadas antes da coleta dos dados',
          'Porque a métrica define quais dados pessoais devem ser coletados, sem restrição de finalidade',
          'Para não escolher depois a métrica que favorece o resultado, e para avaliar com um critério combinado'
        ], 'Fixar o critério antes evita viés de escolha. Métricas são calculadas sobre dados já coletados, finalidade e minimização limitam a coleta, e nenhuma ferramenta exige o registro prévio.'),
        mcq('q7', 'Um modelo entregue há um ano passou a errar mais, porque os hábitos dos clientes mudaram e os dados atuais são diferentes dos dados da época do treino. Como se chama esse fenômeno?', 'b', [
          'Replicação, pois os dados antigos foram copiados para outro nó',
          'Deriva (drift)',
          'Particionamento, pois os clientes passaram a ser divididos por faixa de data',
          'Compactação, pois os arquivos antigos foram reduzidos de tamanho'
        ], 'Deriva é o afastamento entre os dados atuais e os da época da construção, e é motivo para monitorar. Replicação, particionamento e compactação são técnicas de armazenamento e não explicam a piora do modelo.'),
        fill('q8', 'Complete com o nome do fenômeno em que os dados se afastam dos usados na construção e o modelo piora (aceita-se o termo em português ou em inglês).', `# Quando os dados mudam com o tempo e o modelo piora, ocorre a ___ dos dados.`, ['drift', 'deriva'], 'Deriva (drift) é o afastamento entre os dados atuais e os usados na construção; monitorar permite detectá-la a tempo.')
      ]
    },
    {
      id: 'bdb-43-seu-primeiro-projeto-de-dados',
      title: 'Seu primeiro projeto de dados, ponta a ponta',
      goal: 'Executar um mini projeto completo (gerar dados fictícios, limpar, agregar com SQL e concluir) e sair com um checklist de boas práticas e próximos passos.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O roteiro do projeto',
            'Vamos juntar o que você aprendeu em um projeto pequeno, mas completo. Pergunta de negócio: "qual loja vendeu mais e qual tem o maior ticket médio?". Etapas: 1) obter dados (aqui gerados, fictícios, simulando um CSV de vendas); 2) inspecionar a qualidade; 3) limpar; 4) carregar em um banco (SQLite) e agregar com SQL; 5) concluir e apontar limitações. Mesmo em escala maior o roteiro é o mesmo: o que muda são as ferramentas (pipelines, lagos, processamento distribuído).'
          ),
          sl(
            'Passo 1 e 2: gerar e inspecionar',
            'Os dados são fictícios e gerados com uma semente (reprodutível). De propósito inserimos defeitos reais do dia a dia: um nome de loja com espaços e caixa diferente ("  norte "), valores vazios (nulos) em algumas linhas e um id repetido. Ao ler o CSV com csv.DictReader, cada linha vira um dicionário com os nomes das colunas. Inspecionar antes de limpar é essencial: quantas linhas, quantos nulos, quantas repetições. Neste caso, o código mostra a contagem de linhas lidas.'
          ),
          sl(
            'Passo 3: limpar',
            'A limpeza segue as regras decididas por escrito: normalizar o nome da loja (strip e title), descartar linhas sem valor (a pergunta de negócio precisa do valor, e preencher com zero distorceria a média), e remover duplicatas por id mantendo a primeira. Cada regra tem uma consequência, e registramos quantas linhas sobraram. Note que não tocamos no dado bruto: a lista original continua disponível, e gravamos o resultado em outra lista.'
          ),
          sl(
            'Passo 4 e 5: SQL e conclusão (executado)',
            'O código abaixo reúne os três passos e foi executado. Ele carrega as linhas limpas em uma tabela SQLite com id como chave primária (que também impede duplicatas) e usa GROUP BY para somar, contar e tirar a média por loja. A consulta é parametrizável e, como o exemplo não recebe dados externos, não há risco de injeção; em programas reais use sempre parâmetros. A saída mostra, em ordem decrescente de total, quantas vendas válidas cada loja teve, a soma e o ticket médio.',
            `import csv, io, random, sqlite3
random.seed(11)

# 1) Gerar dados FICTICIOS de vendas (como se viessem de um CSV)
lojas = ["Centro", "Norte", "Sul"]
buf = io.StringIO()
w = csv.writer(buf)
w.writerow(["id", "loja", "valor"])
for i in range(1, 31):
    loja = random.choice(lojas + ["  norte "])                         # sujeira: espacos e caixa
    valor = "" if i % 11 == 0 else round(random.uniform(20, 200), 2)   # nulos
    w.writerow([i, loja, valor])
w.writerow([5, "Sul", 99.9])                                           # id repetido (duplicata)
buf.seek(0)
linhas = list(csv.DictReader(buf))
print("linhas lidas:", len(linhas))

# 2) Limpar: padronizar loja, descartar valor vazio, remover id repetido
vistos, limpas = set(), []
for r in linhas:
    if r["valor"] == "" or r["id"] in vistos:
        continue
    vistos.add(r["id"])
    limpas.append((int(r["id"]), r["loja"].strip().title(), float(r["valor"])))
print("linhas limpas:", len(limpas))

# 3) Carregar no SQLite e agregar com SQL
con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE vendas (id INTEGER PRIMARY KEY, loja TEXT, valor REAL)")
con.executemany("INSERT INTO vendas VALUES (?, ?, ?)", limpas)
consulta = "SELECT loja, COUNT(*), ROUND(SUM(valor),2), ROUND(AVG(valor),2) FROM vendas GROUP BY loja ORDER BY 3 DESC"
for loja, qtd, total, media in con.execute(consulta):
    print(loja, qtd, total, media)

# Saída real (executado nesta máquina):
# linhas lidas: 31
# linhas limpas: 28
# Norte 13 1434.36 110.34
# Centro 8 835.25 104.41
# Sul 7 591.01 84.43`
          ),
          sl(
            'Concluindo com responsabilidade',
            'Resultado: Norte teve o maior total e o maior ticket médio; Sul o menor. Mas uma boa conclusão traz limitações: a amostra é de poucas linhas fictícias, três linhas foram descartadas (duas sem valor e uma duplicada) e a diferença pode ser acaso; com dados reais, você investigaria se os nulos se concentram em alguma loja, o que enviesaria o resultado. Comunique também o que foi decidido na limpeza. Regra geral: afirme o que os dados sustentam, mostre as limitações e evite exagerar.'
          ),
          sl(
            'Checklist de boas práticas e próximos passos',
            'Checklist: 1) Defina a pergunta antes de mexer nos dados. 2) Colete só o necessário e tenha uma finalidade (privacidade desde o início). 3) Guarde o bruto intacto. 4) Meça a qualidade (nulos, duplicatas, formatos, outliers). 5) Limpe por código, com regras documentadas. 6) Pseudonimize ou mascare dados pessoais; nunca use dados reais em exemplos. 7) Controle quem acessa e proteja segredos. 8) Resuma com mediana e percentis, não só média. 9) Descreva limitações e vieses. 10) Seja reprodutível (semente, código versionado). Próximos passos: aprofundar SQL e Python, estudar modelagem, processamento distribuído e orquestração de pipelines nos módulos seguintes deste curso, e praticar com dados abertos adequados, sempre respeitando licença e privacidade.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a primeira etapa de um projeto de dados bem conduzido?', 'a', [
          'Definir a pergunta de negócio que os dados devem responder',
          'Escolher o gráfico mais bonito e a paleta de cores do relatório que será apresentado',
          'Comprar o maior servidor disponível',
          'Apagar as linhas com defeitos antes de olhá-las'
        ], 'Sem pergunta clara, não há como julgar quais dados coletar e como limpar. Gráfico, hardware e apagamento sem inspeção vêm depois ou são prejudiciais.'),
        mcq('q2', 'No projeto, por que as linhas sem valor foram descartadas em vez de preenchidas com zero?', 'a', [
          'Porque zero distorceria a média, e a pergunta de negócio depende do valor',
          'Porque nulos nunca podem ser preenchidos em nenhum projeto e qualquer preenchimento é considerado fraude',
          'Porque o banco SQLite não aceita o número zero',
          'Porque descartar linhas é mais rápido que preencher'
        ], 'Preencher com zero faria vendas inexistentes puxarem o ticket médio para baixo. Preencher pode ser correto em outros contextos, SQLite aceita zero e a velocidade não é o critério.'),
        mcq('q3', 'Qual é o papel da chave primária (PRIMARY KEY) na tabela vendas do projeto?', 'c', [
          'Ordenar automaticamente a tabela pelo valor da venda, da maior para a menor, em cada consulta',
          'Criptografar os valores das vendas',
          'Garantir que cada id apareça só uma vez, impedindo duplicatas na tabela',
          'Calcular a média por loja'
        ], 'A chave primária exige unicidade do id. Ela não ordena por valor, não criptografa e não calcula médias.'),
        fill('q4', 'Complete a cláusula SQL que agrupa as vendas por loja antes de somar.', `SELECT loja, SUM(valor) FROM vendas ___ BY loja`, ['GROUP'], 'GROUP BY agrupa as linhas pelo valor da coluna indicada, e as funções de agregação resumem cada grupo.'),
        mcq('q5', 'Na saída do projeto, a loja Norte aparece com 13 vendas e total 1434.36. Como calcular o ticket médio dela?', 'd', [
          'Multiplicar o total pela quantidade de vendas, o que dá o faturamento acumulado da loja',
          'Somar a quantidade de vendas ao total',
          'Pegar o menor valor entre as vendas da loja',
          'Dividir o total pela quantidade de vendas (1434.36 / 13)'
        ], 'Média é soma dividida pela quantidade, resultado próximo de 110,34 como na saída. Multiplicar ou somar não dá média, e o menor valor é outra medida.'),
        mcq('q6', 'Uma boa conclusão do projeto deve incluir qual elemento?', 'a', [
          'As limitações: poucas linhas, linhas descartadas e a possibilidade de a diferença ser acaso',
          'Apenas a loja vencedora e o total vendido, sem explicar as decisões nem as limitações dos dados',
          'A garantia de que o resultado vale para todas as lojas do mundo',
          'A remoção das informações sobre limpeza para simplificar'
        ], 'Conclusões honestas mostram o que os dados sustentam e onde falham. Resumir sem contexto, generalizar demais e esconder decisões enfraquecem a confiança.'),
        mcq('q7', 'Qual item do checklist trata especificamente de privacidade?', 'b', [
          'Resumir com mediana e percentis, em vez de usar apenas a média, ao reportar os valores',
          'Pseudonimizar ou mascarar dados pessoais e nunca usar dados reais em exemplos',
          'Ser reprodutível com semente e código versionado',
          'Definir a pergunta antes de mexer nos dados'
        ], 'Pseudonimização, máscara e dados fictícios protegem pessoas. As demais são boas práticas, mas de estatística, reprodutibilidade e planejamento.'),
        fill('q8', 'Complete com a função de agregação do SQL que calcula a média.', `SELECT loja, ___(valor) FROM vendas GROUP BY loja`, ['AVG'], 'AVG calcula a média dos valores de cada grupo, ignorando nulos.')
      ]
    },
    {
      id: 'bdb-48-mapa-do-ecossistema-de-big-data',
      title: 'Mapa do ecossistema de Big Data',
      goal: 'Revisar o nível iniciante com um mapa de camadas (fontes a governança), saber quando Big Data não é a resposta e conhecer os próximos passos.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O mapa em camadas',
            'Revisão final do nível iniciante. Um ecossistema de dados pode ser visto em camadas, do dado nascendo até virar decisão: FONTES (de onde vêm os dados) > INGESTÃO (trazer para a plataforma) > ARMAZENAMENTO (guardar) > PROCESSAMENTO (transformar e calcular) > ORQUESTRAÇÃO (agendar e coordenar as etapas) > CONSUMO (relatórios, SQL, dashboards, modelos). Atravessando todas as camadas está a GOVERNANÇA E SEGURANÇA: catálogo, qualidade, privacidade, acesso, auditoria e ética. Ferramentas mudam o tempo todo; as camadas e os conceitos por trás delas são estáveis. Quando aparecer um produto novo, pergunte: em que camada ele atua, e que problema de escala ele resolve?'
          ),
          sl(
            'Fontes e ingestão',
            'FONTES: sistemas operacionais, sensores, logs, redes sociais, arquivos (lição 3), em formatos estruturados, semiestruturados e não estruturados (lições 5, 6 e 45), descritos pelos Vs (lição 2). INGESTÃO: levar o dado das fontes para a plataforma, por lote ou por fluxo (lição 20), com ETL ou ELT (lição 18) e com cuidado de privacidade desde a entrada: coletar o mínimo, mascarar ou pseudonimizar cedo. Em um pipeline (lição 19), cada etapa precisa ser confiável: reexecutável, com validação e sem dados pessoais nos logs. Erro comum: ingerir tudo "por via das dúvidas", acumulando risco, custo e um pântano de dados (lição 17).'
          ),
          sl(
            'Armazenamento',
            'ARMAZENAMENTO: onde e como o dado fica. Layout por linha ou por coluna (lição 11); bancos relacionais com SQL para transações (lição 12) e NoSQL por padrão de acesso (lição 14); OLTP para operar e OLAP para analisar (lição 15); data warehouse para dados organizados e modelados (lição 16); data lake e lakehouse para dados em formatos variados e em grande volume (lição 17); sistemas de arquivos distribuídos que dividem os arquivos em blocos entre máquinas (lição 21); e armazenamento de objetos na nuvem (lição 38). Para sobreviver em escala, o dado é particionado (lição 22) e replicado (lição 23), lembrando que replicação não substitui backup. Criptografia em repouso e controle de acesso mínimo valem em todos os lugares (lição 40).'
          ),
          sl(
            'Processamento e orquestração',
            'PROCESSAMENTO: calcular sobre muitos dados. Quando uma máquina não basta (lições 9 e 10), divide-se o trabalho em pedaços independentes que rodam em paralelo (lição 44): é a base do MapReduce (lições 24 e 25), do ecossistema Hadoop (lição 26) e do Spark e seus DataFrames (lições 27 e 28), que ganham velocidade mantendo dados em memória (lição 29). ORQUESTRAÇÃO: coordenar quando e em que ordem as etapas de um pipeline rodam, repetir o que falhou e avisar quando algo quebra (ferramentas como o Airflow, citadas só pelo nome e papel). Um workflow de dados costuma ser um grafo de tarefas com dependências: a tarefa de limpeza só roda depois que a ingestão termina. O nível intermediário aprofunda orquestração e reprocessamento seguro.'
          ),
          sl(
            'Consumo e governança',
            'CONSUMO: quem usa o dado: analistas com SQL e agregações (lições 12 e 13), estatística (lição 33), amostragem (lição 34), visualização e BI (lição 35), ciência de dados e aprendizado de máquina (lição 36), por equipes com papéis distintos (lição 37) e com ferramentas do dia a dia (lição 46), seguindo o ciclo do projeto (lição 47). GOVERNANÇA E SEGURANÇA, em todas as camadas: metadados, esquema e catálogo (lição 30), qualidade (lições 31 e 32), privacidade e LGPD (lição 39), segurança (lição 40) e ética (lição 41). O código executado reúne o mapa em um dicionário que liga cada camada às lições do nível iniciante e o imprime:',
            `mapa = {
    "fontes":        [3, 5, 6, 45],
    "ingestao":      [18, 19, 20],
    "armazenamento": [11, 14, 16, 17, 21],
    "processamento": [22, 24, 27, 44],
    "orquestracao":  [19],
    "consumo":       [12, 35, 36],
    "governanca":    [30, 39, 40],
}
for camada, licoes in mapa.items():
    print(camada.ljust(14), licoes)

def precisa_de_cluster(gb_dados, gb_ram, horas_aceitaveis, gb_por_hora):
    cabe = gb_dados <= gb_ram
    horas = gb_dados / gb_por_hora
    return (not cabe) or horas > horas_aceitaveis

print(precisa_de_cluster(5, 16, 1, 50))
print(precisa_de_cluster(2000, 16, 1, 50))

# Saída real (executado nesta máquina):
# fontes         [3, 5, 6, 45]
# ingestao       [18, 19, 20]
# armazenamento  [11, 14, 16, 17, 21]
# processamento  [22, 24, 27, 44]
# orquestracao   [19]
# consumo        [12, 35, 36]
# governanca     [30, 39, 40]
# False
# True`
          ),
          sl(
            'Quando Big Data NÃO é a resposta',
            'Big Data tem custo de complexidade, de operação e de risco (mais máquinas, mais cópias, mais superfície de ataque). Ele NÃO é a resposta quando: 1) o dado cabe com folga na memória de uma máquina e o tempo é aceitável (lição 9); 2) o problema é melhor resolvido com uma consulta SQL, um índice ou um formato mais eficiente; 3) ninguém definiu a pergunta (lição 47); 4) os dados são de baixa qualidade, e escalar só espalha o problema; 5) a privacidade não está resolvida, pois escala multiplica o risco. A função do exemplo aplica um critério simples da lição 9: precisa de cluster apenas se os dados não cabem na memória ou se o tempo estimado excede o aceitável. Com 5 GB e 16 GB de RAM, não precisa; com 2 TB, sim. É uma simplificação didática: decisões reais consideram também custo, disponibilidade e equipe.'
          ),
          sl(
            'Próximos passos',
            'Parabéns por concluir o nível iniciante! No nível INTERMEDIÁRIO você aprofunda cada camada: formatos colunares como Parquet e ORC e a compressão por dentro; modelagem dimensional (fato e dimensão, star schema); SQL avançado (window functions, CTEs e planos de execução); Spark em detalhe e um job completo em PySpark; streaming (janelas, watermarks, Kafka e CDC); orquestração, qualidade e observabilidade; governança, LGPD em pipelines e segurança de dados em plataformas. O nível avançado trata de arquitetura e operação em maior escala. Dica de estudo: refaça o mini projeto da lição 43 com dados fictícios novos, aplicando o ciclo da lição 47 e as ferramentas da lição 46, e anote em qual camada do mapa cada decisão ficou.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Em qual camada do mapa fica a tarefa de agendar a execução das etapas de um pipeline e repetir a que falhou?', 'b', [
          'Fontes, pois é onde os dados nascem e as falhas começam',
          'Orquestração',
          'Consumo, pois quem usa os dados decide quando reexecutar',
          'Armazenamento, pois é o disco que controla a ordem das tarefas'
        ], 'Orquestração coordena ordem, agendamento, repetição e alertas das etapas. Fontes geram dados, consumo usa os resultados e armazenamento guarda; nenhum deles coordena a execução.'),
        mcq('q2', 'Uma equipe precisa guardar milhões de imagens e vídeos em formatos variados, sem esquema fixo. Qual camada e qual conceito do mapa se encaixam melhor?', 'c', [
          'Orquestração, pois ela guarda os arquivos enquanto agenda as tarefas',
          'Armazenamento em um banco relacional com uma coluna para cada pixel da imagem',
          'Armazenamento em data lake ou armazenamento de objetos, com metadados no catálogo',
          'Consumo, pois dashboards são o local correto para guardar os arquivos originais'
        ], 'Arquivos não estruturados vão para um lago ou armazenamento de objetos, e o catálogo guarda os metadados. Tabela com coluna por pixel é inviável, e orquestração e dashboards não armazenam os originais.'),
        mcq('q3', 'Qual dessas afirmações sobre governança e segurança no mapa é correta?', 'd', [
          'Entram apenas na camada de consumo, quando o relatório já está pronto',
          'Podem ser deixadas para depois que a plataforma crescer, pois não afetam o desenho inicial',
          'Ficam restritas ao armazenamento, pois é onde existem dados guardados',
          'Atravessam todas as camadas, da ingestão ao consumo, em vez de ficarem em uma etapa isolada'
        ], 'Privacidade, qualidade, catálogo e acesso se aplicam a cada camada, desde a coleta. Deixá-los para o fim ou para uma única etapa é a origem de vazamentos e de pântanos de dados.'),
        fill('q4', 'Complete com a camada que traz o dado das fontes para a plataforma (em lote ou em fluxo).', `# fontes > ___ > armazenamento > processamento > orquestracao > consumo`, ['ingestao', 'ingestão'], 'Ingestão é a camada que leva os dados das fontes para a plataforma, em lote ou em fluxo.'),
        mcq('q5', 'Uma empresa tem uma tabela de 3 GB, uma máquina com 16 GB de memória e aceita esperar 30 minutos pelo relatório. O que é mais sensato?', 'a', [
          'Resolver com uma máquina só, otimizando a consulta, sem montar um cluster',
          'Adotar processamento em fluxo, porque dados em tabela só podem ser analisados em tempo real',
          'Montar um cluster de dezenas de máquinas, pois toda análise de dados corporativos exige Big Data',
          'Dividir a tabela em milhares de partições pequenas antes de qualquer medida de tempo'
        ], 'O dado cabe com folga e o tempo é aceitável, então uma máquina resolve. Cluster, fluxo e partições em excesso adicionam complexidade e custo sem necessidade medida.'),
        mcq('q6', 'Qual é uma situação em que Big Data provavelmente NÃO é a resposta?', 'c', [
          'Os dados chegam em fluxo contínuo e precisam de alertas em poucos segundos',
          'Os dados vêm de muitas fontes e formatos e precisam de processamento em muitos nós',
          'A pergunta de negócio ainda não foi definida e os dados têm qualidade baixa',
          'O volume cresce rapidamente e já não cabe na memória nem no disco de uma máquina'
        ], 'Sem pergunta e com dados ruins, escalar só espalha o problema. As outras situações descrevem justamente os motivos que justificam ferramentas de escala: velocidade, volume e variedade.'),
        mcq('q7', 'Ao conhecer uma ferramenta nova de dados, qual é a melhor pergunta para situá-la no mapa?', 'd', [
          'Qual é a versão mais recente, para decorar os comandos?',
          'Quantas outras empresas a utilizam no momento?',
          'Qual é o nome mais famoso entre as ferramentas da mesma categoria?',
          'Em que camada ela atua e que problema de escala ela resolve?'
        ], 'Camada e problema resolvido são conceitos estáveis, que permitem comparar produtos. Fama, popularidade e versão mudam com o tempo e não dizem se a ferramenta serve ao seu caso.'),
        fill('q8', 'Complete com o nome da camada transversal que cuida de catálogo, qualidade, privacidade, acesso e ética em todas as outras.', `# camada transversal: ___ e seguranca`, ['governanca', 'governança'], 'Governança (junto com segurança) atravessa todas as camadas do ecossistema, definindo regras de qualidade, privacidade, acesso e uso.')
      ]
    },
  ]
};

// Módulo "Avançado" do curso de Big Data — parte A (armazenamento, estruturas e motores). Cada lição tem
// 8 questões (3 múltipla escolha + 1 lacuna, duas vezes). Ver ../../index.js para o formato. Todo código
// mostrado como executado foi rodado de verdade (Python 3 só com biblioteca padrão e SQLite); conceitos
// de sistemas distribuídos são SIMULAÇÕES didáticas em Python puro. Dados fictícios, segredos <placeholder>,
// nenhuma versão, benchmark ou preço é afirmado. LGPD só em visão geral, sem substituir orientação jurídica.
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
  id: 'avancado-bigdata',
  levelKey: 'advanced',
  order: 3,
  title: 'Big Data Avançado',
  subtitle: 'Internos de armazenamento e motores: HDFS, objetos, LSM, Parquet, otimizador, Spark, Flink e exactly-once, além de arquitetura, operação e governança em escala',
  accent: '#f59e0b',
  lessons: [
    {
      id: 'bda-01-cap-e-pacelc-em-dados',
      title: 'CAP e PACELC em sistemas de dados',
      goal: 'Usar CAP e PACELC para decidir, por operação, entre consistência, disponibilidade e latência em plataformas de dados replicadas.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Por que dados replicados forçam escolhas',
            'Em escala, os dados são copiados (replicados) em várias máquinas, racks e até regiões, para sobreviver a falhas e ficar perto de quem lê. Só que as cópias precisam se falar pela rede, e a rede falha: cabos, switches, congestionamento. Chamamos de partição de rede a situação em que dois grupos de nós continuam vivos mas não conseguem se comunicar. Neste módulo avançado, cada mecanismo tem um custo: o objetivo agora é saber qual custo você está pagando. Para a teoria de consenso e replicação, veja o curso de Computação Distribuída; aqui o ângulo é a decisão em plataformas de dados.'
          ),
          sl(
            'O teorema CAP, sem mitos',
            'CAP descreve o que acontece DURANTE uma partição. Consistência (C, no sentido de linearizabilidade): toda leitura enxerga a escrita mais recente. Disponibilidade (A): toda requisição a um nó vivo recebe resposta (não um erro). Tolerância a partição (P): o sistema continua operando apesar da partição. Como partições de rede acontecem de verdade, P não é opcional: a escolha real é, durante a partição, recusar operações para manter C (sistema CP) ou responder com o que se tem e aceitar divergência (sistema AP). O mito é "escolha 2 de 3" como se fosse um menu fixo: um sistema sem partição pode ter C e A ao mesmo tempo.'
          ),
          sl(
            'Simulação: CP recusa, AP diverge',
            'Duas réplicas, A e B, separadas por uma partição. No modo CP a escrita em A é recusada por falta de quórum, e a leitura continua consistente (v1 nos dois). No modo AP a escrita é aceita em A, mas B ainda responde v1: o cliente que lê em B enxerga um dado velho até a partição curar e as réplicas se reconciliarem. Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo.',
            `# 2 replicas A e B; particao de rede entre elas
class Replica:
    def __init__(self, nome):
        self.nome, self.valor = nome, 'v1'

a, b = Replica('A'), Replica('B')
particionado = True

def escrever(alvo, outro, valor, modo):
    if particionado and modo == 'CP':
        return 'ERRO: sem quorum, escrita recusada'
    alvo.valor = valor
    if not particionado:
        outro.valor = valor
    return 'ok'

for modo in ('CP', 'AP'):
    a.valor = b.valor = 'v1'
    print(modo, 'escrita em A:', escrever(a, b, 'v2', modo))
    print(modo, 'leitura em B:', b.valor, '| leitura em A:', a.valor)

# saída (execução real):
# CP escrita em A: ERRO: sem quorum, escrita recusada
# CP leitura em B: v1 | leitura em A: v1
# AP escrita em A: ok
# AP leitura em B: v1 | leitura em A: v2`
          ),
          sl(
            'PACELC: e quando NÃO há partição?',
            'CAP só fala da partição, que é rara; o dia a dia é outro. PACELC completa: se há Partição (P), escolha entre Disponibilidade e Consistência (A/C); senão (Else, E), escolha entre Latência e Consistência (L/C). Replicar de forma síncrona para várias réplicas ou regiões garante leituras atuais, mas cada escrita espera a réplica mais lenta: mais latência. Replicar de forma assíncrona responde rápido, mas a réplica pode estar atrasada. Por isso se fala em PA/EL (prioriza disponibilidade e latência) e PC/EC (prioriza consistência sempre). A classificação de um produto depende da configuração: confira a documentação do produto na versão em uso.'
          ),
          sl(
            'Aplicando em plataformas de dados',
            'Decida por operação, não por produto. Commit de uma tabela ACID (aprovar qual é a versão atual da tabela) precisa de uma ordem única: é CP, porque dois commits concorrentes divergentes corromperiam a tabela. Ingestão de eventos de telemetria aceita perder um pouco de frescor: AP/EL é adequado, e deduplicar depois. Um relatório de BI sobre réplica de leitura aceita atraso de segundos. Quórum configurável (R + W > N, visto no intermediário) permite deslocar o ponto: W alto e R alto favorecem consistência com mais latência; W=1 favorece disponibilidade e velocidade com risco de divergência, que exige regra de reconciliação (por exemplo, última escrita vence ou merge por regra de negócio).'
          ),
          sl(
            'Armadilhas e privacidade',
            'Duas confusões frequentes: o C do CAP (linearizabilidade, ordem global de operações) NÃO é o C do ACID (invariantes de integridade do banco), e "disponível" no CAP significa responder a toda requisição, não "estar no ar na maioria do tempo". Outra armadilha é a replicação multirregião e a LGPD: cada réplica é uma cópia do dado pessoal e define em que lugar ele reside; eliminar um dado a pedido do titular precisa alcançar todas as réplicas, e num sistema AP há uma janela em que a cópia atrasada ainda mostra o dado. Isto é visão geral e não substitui orientação jurídica.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O time precisa decidir como o commit de uma tabela ACID deve se comportar quando uma partição separa os nós que coordenam o commit. Qual escolha protege a integridade da tabela?', 'd', [
          'Comportar-se como AP: aceitar commits nos dois lados da partição e reconciliar depois fundindo as versões da tabela',
          'Comportar-se como AP, porque a disponibilidade de escrita é mais importante que a ordem dos commits',
          'Desligar a replicação dos metadados durante a partição para que cada nó decida sozinho qual versão é a atual',
          'CP: recusar o commit sem quórum, aceitando indisponibilidade temporária para manter uma única versão atual'
        ], 'Dois lados aceitando commits criariam versões divergentes da tabela, e fundir arquivos de dados e metadados não é trivial. Recusar sem quórum sacrifica A, mas preserva uma ordem única. Priorizar A por princípio ignora o custo de integridade, e desligar a replicação do metadado só multiplica o problema.'),
        mcq('q2', 'Na simulação AP, depois da escrita aceita em A durante a partição, a leitura em B devolve v1. O que isso demonstra?', 'c', [
          'Que o sistema perdeu a escrita de v2, pois a réplica B é a fonte da verdade e sobrescreveu A',
          'Que a leitura em B violou a disponibilidade, porque um nó vivo deveria recusar a leitura de dado velho',
          'Que o sistema escolheu responder sempre, e por isso a réplica B pode estar atrasada até a partição curar e haver reconciliação',
          'Que a escrita falhou silenciosamente em A, e só B guarda o valor correto neste momento'
        ], 'No modo AP, a escrita em A foi aceita e B responde com o que tem: leitura velha, mas disponível. Nada foi perdido: a reconciliação ocorre depois. Recusar a leitura seria o comportamento CP, e A guarda v2.'),
        mcq('q3', 'Qual pergunta o PACELC acrescenta ao CAP?', 'c', [
          'Qual a probabilidade de ocorrer uma partição de rede em cada data center da empresa',
          'Quantas réplicas são necessárias para que o sistema tolere uma partição sem perder dados',
          'O que priorizar quando NÃO há partição: menor latência ou consistência mais forte',
          'Qual formato de arquivo reduz a latência de leitura quando a replicação é assíncrona'
        ], 'O trecho "Else" do PACELC trata do funcionamento normal: replicação síncrona dá consistência com mais latência; assíncrona dá velocidade com leitura possivelmente atrasada. As outras opções tratam de probabilidade de falha, contagem de réplicas e formato de arquivo, que não são o ponto do PACELC.'),
        fill('q4', 'Complete: sem partição (Else), o trade-off do PACELC é entre consistência e ___.', `PACELC = se Partição: A ou C; Else: ___ ou C`, ['latência', 'latencia', 'latency'], 'No Else, replicar de forma síncrona melhora a consistência e piora a latência, e vice-versa.'),
        mcq('q5', 'Um colega diz: "vamos escolher CA, porque assim não precisamos nos preocupar com partição". Qual a resposta mais precisa?', 'd', [
          'Correto, desde que se use hardware de rede redundante, o que elimina as partições em qualquer data center',
          'Correto, porque CA descreve sistemas que operam só dentro de uma região e por isso são imunes a falhas',
          'Incorreto, porque CAP exige que o sistema escolha obrigatoriamente uma única das três propriedades',
          'Partições acontecem em redes reais, então o sistema terá de abrir mão de C ou de A em algum momento'
        ], 'A tolerância a partição não é uma escolha quando a rede pode falhar: o que se decide é o que sacrificar durante a partição. Redundância reduz a chance, mas não elimina; uma região única também sofre partição interna; e o teorema não diz "só uma das três".'),
        mcq('q6', 'Um dashboard financeiro mostra que um estorno ainda não aparece na réplica de leitura, e o cliente reclama. O sistema é PA/EL. Qual diagnóstico é coerente?', 'b', [
          'Bug de integridade: transações ACID não deveriam permitir que nenhuma réplica ficasse atrás da primária',
          'Replicação assíncrona trocou frescor por latência e disponibilidade: o atraso é esperado nessa escolha',
          'Falha do formato de arquivo, que descartou a linha do estorno durante a compactação das réplicas',
          'Erro de particionamento por hash, que enviou o estorno para uma réplica que não existe mais'
        ], 'PA/EL aceita leituras atrasadas em troca de latência e disponibilidade. Se o requisito exige leitura imediata, a operação deve usar leitura na primária ou consistência mais forte. As demais explicações não têm relação com o atraso observado.'),
        mcq('q7', 'Um titular pede a eliminação dos seus dados, e a plataforma replica em três regiões de forma assíncrona. O que a arquitetura exige?', 'b', [
          'Apagar só na região primária, porque as réplicas são descartadas quando o dado original some',
          'Eliminar em todas as réplicas e backups, ciente de que cópias atrasadas ainda têm o dado',
          'Nada de especial, porque o teorema CAP garante que as réplicas sempre ficam idênticas',
          'Converter o dado em formato colunar, o que o anonimiza automaticamente em todas as regiões'
        ], 'Cada réplica é uma cópia do dado pessoal. Em replicação assíncrona há atraso, então o processo deve confirmar a eliminação em todas as cópias. Réplicas não somem sozinhas, CAP não garante igualdade, e formato colunar não anonimiza.'),
        fill('q8', 'Complete: com N=3 réplicas e W=2, a leitura enxerga a escrita mais recente se R for pelo menos ___ (regra R + W > N).', `N = 3
W = 2
# R + W > N  ->  R + 2 > 3  ->  R >= ___`, ['2', 'dois'], 'R + W > N garante que o conjunto lido intersecta o conjunto escrito: 2 + 2 > 3.')
      ]
    },
    {
      id: 'bda-02-consenso-e-coordenacao-em-plataformas-de-dados',
      title: 'Consenso e coordenação em plataformas de dados',
      goal: 'Entender para que plataformas de dados usam serviços de coordenação (líder, leases, metadados) e como evitar split-brain com fencing.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Para que servem os serviços de coordenação',
            'Quase toda plataforma de dados distribuída precisa que os nós concordem sobre poucos fatos: quem é o líder (o NameNode ativo, o controlador de um cluster de mensagens, o gerenciador de jobs), quem está vivo (membership), qual a configuração atual e quem detém um lock. Para isso usam um serviço de coordenação, um conjunto pequeno de nós (tipicamente 3 ou 5) que implementa consenso por dentro. Neste curso NÃO reexplicamos Raft nem Paxos (veja o curso de Computação Distribuída): o foco é como as plataformas de dados USAM esse serviço e onde ele dá errado. Que produto cumpre o papel depende da plataforma e da versão; consulte a documentação.'
          ),
          sl(
            'Eleição de líder com lease',
            'Um líder único evita que dois nós façam a mesma tarefa (por exemplo, dois "controladores" decidindo a posição de partições). A técnica comum é o lease: o nó obtém uma concessão com prazo (TTL) no serviço de coordenação e precisa renová-la com heartbeats. Se ele para de renovar (caiu, travou, isolou-se da rede), o lease expira e outro nó assume. O prazo é um trade-off: TTL curto detecta falha rápido, mas gera falsos positivos (um pico de carga derruba o líder sem necessidade); TTL longo evita eleições espúrias, mas deixa o cluster sem líder por mais tempo numa falha real.'
          ),
          sl(
            'O perigo: o líder velho que não sabe que perdeu',
            'Cenário clássico: o líder 1 sofre uma pausa longa (coleta de lixo da JVM, swap, rede lenta). Seu lease expira, o líder 2 assume e começa a escrever. O líder 1 acorda, não percebeu que o tempo passou, ainda acredita ser líder e escreve também. Resultado: split-brain, dois líderes ativos e dados sobrescritos. Verificar "eu sou líder?" antes de escrever não basta, porque a pausa pode ocorrer DEPOIS da verificação e antes da escrita. Relógio local não resolve: não há garantia de que dois nós concordem sobre o tempo.'
          ),
          sl(
            'Fencing token: quem decide é o recurso protegido',
            'A solução é o fencing token: a cada nova eleição, o serviço de coordenação entrega um número estritamente crescente. O líder inclui o token em toda escrita, e o armazenamento (o recurso protegido) guarda o maior token já visto e REJEITA qualquer escrita com token menor. Assim, mesmo que o líder velho acorde convencido de que manda, sua escrita é barrada pela outra ponta. A defesa fica na borda do recurso, não na crença do cliente. Na simulação abaixo, o token 1 é rejeitado depois do token 2. Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo.',
            `# Fencing token: o lock service entrega um numero crescente a cada novo lider
class Armazenamento:
    def __init__(self):
        self.maior_token, self.dado = 0, None
    def gravar(self, token, valor):
        if token < self.maior_token:
            return f'REJEITADO token {token} (ja vi {self.maior_token})'
        self.maior_token, self.dado = token, valor
        return f'aceito token {token}'

arm = Armazenamento()
print('lider 1:', arm.gravar(1, 'plano-A'))
# lider 1 pausa (GC longo); sessao expira; lider 2 assume
print('lider 2:', arm.gravar(2, 'plano-B'))
print('lider 1 acorda, ainda acha que e lider:', arm.gravar(1, 'plano-A-velho'))
print('estado final:', arm.dado)

# saída (execução real):
# lider 1: aceito token 1
# lider 2: aceito token 2
# lider 1 acorda, ainda acha que e lider: REJEITADO token 1 (ja vi 2)
# estado final: plano-B`
          ),
          sl(
            'Metadados: poucos, pequenos, fora do caminho dos dados',
            'Serviços de coordenação são pensados para pouco dado e muita confiabilidade: kilobytes por entrada, volume baixo de escrita, e todas as escritas passam pelo líder do consenso e por quórum (são relativamente lentas). Por isso NÃO se guardam ali os dados de negócio nem os arquivos: ele guarda ponteiros e estado de controle (quem é o líder, qual o próximo offset de metadado, qual a versão da configuração). Regra de projeto: o caminho dos dados (leitura e escrita em volume) não passa pelo serviço de coordenação; só as decisões de controle passam. Usar o coordenador como banco de dados é um erro comum que o derruba, e com ele a plataforma inteira.'
          ),
          sl(
            'Falhas do próprio coordenador e segurança',
            'O serviço de coordenação é um ponto crítico: sem quórum (por exemplo, 2 de 3 nós fora), ele para de aceitar escritas, e as plataformas que dependem dele perdem a capacidade de eleger líder ou mudar configuração, embora possam continuar servindo leituras por algum tempo. Planeje: número ímpar de nós em domínios de falha distintos, monitoramento de latência de commit, e limites de uso por aplicação. Segurança: ele guarda a topologia e, às vezes, configurações com segredos; use autenticação entre nós e clientes, criptografia em trânsito, controle de acesso por caminho e mantenha segredos fora dali (guarde só referências, como <SEGREDO>, para um cofre).'
          )
        ]
      },
      questions: [
        mcq('q1', 'Dois jobs de um mesmo pipeline escreveram o mesmo diretório de saída ao mesmo tempo após um failover, e o resultado ficou corrompido. O log mostra que o primeiro líder teve uma pausa de GC de 20 segundos com lease de 10. Qual correção ataca a causa?', 'd', [
          'Aumentar a frequência dos heartbeats do líder velho para que ele renove o lease durante a pausa',
          'Fazer o líder consultar o relógio local antes de cada escrita e parar se o lease parecer vencido',
          'Reduzir o TTL para 2 segundos, de modo que o lease expire antes de qualquer pausa de GC',
          'Fencing token: o armazenamento rejeita escrita com token menor que o maior já visto'
        ], 'Durante a pausa o processo não executa nada, nem heartbeats; e a verificação antes da escrita pode ser seguida de nova pausa. Relógios locais não são confiáveis, e TTL menor só aumenta falsos positivos. O token verificado pelo recurso fecha a janela de forma garantida.'),
        mcq('q2', 'Um engenheiro propõe armazenar no serviço de coordenação o catálogo completo de 50 milhões de arquivos de um data lake. Qual o problema?', 'd', [
          'O serviço de coordenação não consegue guardar nomes de arquivos porque só aceita números como valores',
          'Seria correto, porque o consenso garante a durabilidade do catálogo, o que justifica usar o serviço como banco',
          'O problema é só de segurança, pois o catálogo ficaria visível para os nós da rede interna',
          'O serviço foi projetado para poucos dados de controle e escritas por quórum; esse volume o sobrecarrega e ameaça a plataforma inteira'
        ], 'Coordenadores servem a estado de controle pequeno; volume alto de metadados deve ficar em um sistema próprio (catálogo, tabela de metadados). Eles aceitam texto, a garantia de durabilidade não torna o uso adequado, e o problema central é de capacidade e latência.'),
        mcq('q3', 'Qual é o papel do heartbeat na eleição baseada em lease?', 'b', [
          'Sincronizar o relógio dos nós para que concordem sobre a hora exata da próxima eleição',
          'Renovar o lease dentro do TTL para provar que o líder continua vivo e conectado',
          'Copiar os dados do líder para os seguidores a cada intervalo, garantindo réplicas idênticas',
          'Avisar o armazenamento do maior fencing token para que ele rejeite escritas antigas'
        ], 'O heartbeat renova o lease; se parar, o lease expira e outro nó assume. Sincronização de relógio, replicação de dados e rejeição por token são mecanismos distintos.'),
        fill('q4', 'Complete com o mecanismo: o recurso protegido rejeita escrita com número menor que o maior visto, chamado fencing ___.', `if token < maior_token:
    return 'REJEITADO'   # fencing ___`, ['token'], 'O fencing token é o número crescente entregue a cada eleição e checado pelo armazenamento.'),
        mcq('q5', 'Um cluster tem falsos failovers frequentes durante picos de carga, e cada failover causa minutos de reprocessamento. O que ajustar primeiro?', 'a', [
          'Elevar o TTL do lease, aceitando detecção mais lenta de falhas reais',
          'Reduzir o TTL, porque eleições mais rápidas diminuem o tempo de reprocessamento',
          'Remover o lease e deixar o líder atual no cargo até que um administrador o troque manualmente',
          'Dobrar o número de nós de coordenação, o que impede que um líder seja considerado morto'
        ], 'Falsos positivos vêm de TTL curto demais para a variação de carga; subir o TTL troca velocidade por estabilidade. TTL menor piora, eleição manual deixa o cluster sem líder em falhas reais, e mais nós não mudam o critério de expiração.'),
        mcq('q6', 'O serviço de coordenação perdeu o quórum (2 de 3 nós fora). Qual efeito é mais provável nas plataformas que dependem dele?', 'a', [
          'Não elegem líder nem mudam configuração até recuperar o quórum, embora tarefas em curso possam seguir',
          'Elegem líderes independentes em cada nó, o que mantém o serviço disponível sem perdas',
          'Passam a gravar os dados de negócio direto no coordenador sobrevivente, que assume o papel dos nós perdidos',
          'Perdem imediatamente os dados armazenados, pois o quórum é o único lugar onde eles existem'
        ], 'Sem quórum o consenso não avança: não há decisões novas. Eleger líderes independentes causaria split-brain; coordenadores não guardam dados de negócio; e os dados das plataformas ficam em seus próprios armazenamentos.'),
        mcq('q7', 'Sobre segredos de conexão usados por jobs de dados e a plataforma de coordenação, qual prática está correta?', 'c', [
          'Gravar a senha em texto simples no nó de configuração, protegendo o acesso por firewall',
          'Gravar a senha em base64 no coordenador, que já a torna ilegível para quem inspeciona o serviço',
          'Guardar só uma referência (<SEGREDO>) a um cofre, com acesso por caminho e tráfego cifrado',
          'Colocar a senha no nome do nó para que as aplicações a encontrem sem consultar o conteúdo'
        ], 'O coordenador replica o dado para vários nós e aparece em logs e snapshots; segredos devem ficar em cofre, com referência. Firewall não substitui controle de acesso, base64 não é criptografia e nomes de nós são amplamente visíveis.'),
        fill('q8', 'Complete: o líder precisa renovar o ___ periodicamente (heartbeat) antes que o TTL expire, ou outro nó assume.', `# o nó mantém a liderança enquanto renovar o ___ dentro do TTL`, ['lease'], 'Lease é a concessão com prazo; enquanto é renovada, o líder se mantém.')
      ]
    },
    {
      id: 'bda-03-hdfs-internos',
      title: 'HDFS por dentro',
      goal: 'Entender NameNode, DataNode, blocos, replicação com rack awareness e erasure coding, e diagnosticar problemas típicos como arquivos pequenos.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'NameNode e DataNode: metadados separados dos dados',
            'O HDFS (sistema de arquivos distribuído do Hadoop) divide o trabalho em dois papéis. O NameNode guarda os METADADOS: a árvore de diretórios, o mapa arquivo -> lista de blocos e o mapa bloco -> DataNodes que o contêm. Esse mapa fica na memória para ser rápido, e as mudanças são registradas em um log durável (edit log) com checkpoints periódicos da imagem (fsimage). Os DataNodes guardam os BLOCOS em disco local, enviam heartbeats ao NameNode e relatórios de blocos (block reports). O cliente pergunta ao NameNode onde estão os blocos, mas lê e escreve os dados diretamente nos DataNodes: os dados não passam pelo NameNode.'
          ),
          sl(
            'Blocos grandes e o problema dos arquivos pequenos',
            'Um arquivo é cortado em blocos de tamanho grande (o valor padrão é da ordem de 128 MB, configurável). Blocos grandes reduzem o número de entradas de metadados e fazem a leitura ser sequencial em vez de muitos seeks. Um arquivo de 400 MB com bloco de 128 MB vira 4 blocos (três cheios e um parcial de 16 MB, que ocupa só o que tem). Cada arquivo e cada bloco consomem memória do NameNode, então milhões de arquivos minúsculos sobrecarregam o NameNode sem usar quase nenhum espaço em disco: é o clássico problema dos arquivos pequenos (small files). A defesa é compactar/combinar arquivos em arquivos grandes, num formato colunar particionado.'
          ),
          sl(
            'Replicação e rack awareness',
            'Para tolerar falhas, cada bloco é replicado (fator padrão 3). Rack awareness significa que o NameNode conhece a topologia (qual nó está em qual rack, o armário com switch próprio) e a usa na política de posicionamento: 1ª réplica no nó do escritor, 2ª em um nó de OUTRO rack, 3ª em outro nó do MESMO rack da segunda. Assim o bloco sobrevive à perda de um nó E à perda de um rack inteiro, e a escrita cruza o link entre racks só uma vez. Quando um DataNode morre (deixa de enviar heartbeats), o NameNode identifica blocos sub-replicados e manda recriar as cópias em outros nós.'
          ),
          sl(
            'Simulação: posicionando réplicas e recriando',
            'A simulação cria 2 racks de 3 nós, posiciona os blocos de um arquivo de 400 MB com a política acima, derruba um DataNode e lista os blocos sub-replicados. Observe: cada bloco tem réplicas em 2 racks, e a perda de n4 deixa os blocos afetados com 2 cópias, que o sistema recria. (A escolha aleatória usa seed, então a saída é reprodutível.) Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo.',
            `import random
random.seed(7)
racks = {'r1': ['n1', 'n2', 'n3'], 'r2': ['n4', 'n5', 'n6']}
rack_de = {n: r for r, ns in racks.items() for n in ns}

def posicionar(writer):
    r1 = writer
    outra = [n for n in rack_de if rack_de[n] != rack_de[r1]]
    r2 = random.choice(outra)
    r3 = random.choice([n for n in racks[rack_de[r2]] if n != r2])
    return [r1, r2, r3]

bloco_mb, arquivo_mb = 128, 400
blocos = -(-arquivo_mb // bloco_mb)
mapa = {f'blk_{i}': posicionar('n1') for i in range(blocos)}
for b, reps in mapa.items():
    print(b, reps, [rack_de[n] for n in reps])

morto = 'n4'
print('--- DataNode', morto, 'caiu ---')
for b, reps in mapa.items():
    if morto in reps:
        vivas = [n for n in reps if n != morto]
        novo = random.choice([n for n in rack_de if n not in reps and n != morto])
        print(b, 'sub-replicado:', len(vivas), 'copias; recriar em', novo)

print('--- custo de armazenamento para 1000 MB ---')
print('replicacao x3:', 1000 * 3, 'MB')
print('erasure RS(6,3):', round(1000 * (6 + 3) / 6), 'MB')

# saída (execução real):
# blk_0 ['n1', 'n5', 'n4'] ['r1', 'r2', 'r2']
# blk_1 ['n1', 'n5', 'n4'] ['r1', 'r2', 'r2']
# blk_2 ['n1', 'n4', 'n5'] ['r1', 'r2', 'r2']
# blk_3 ['n1', 'n5', 'n4'] ['r1', 'r2', 'r2']
# --- DataNode n4 caiu ---
# blk_0 sub-replicado: 2 copias; recriar em n6
# blk_1 sub-replicado: 2 copias; recriar em n2
# blk_2 sub-replicado: 2 copias; recriar em n2
# blk_3 sub-replicado: 2 copias; recriar em n2
# --- custo de armazenamento para 1000 MB ---
# replicacao x3: 3000 MB
# erasure RS(6,3): 1500 MB`
          ),
          sl(
            'Erasure coding: menos espaço, mais conta',
            'Replicar 3 vezes custa 3x o tamanho do dado. Erasure coding divide o dado em k pedaços e calcula m pedaços de paridade; qualquer k dos k+m reconstroem o original. Com RS(6,3): 6 de dados + 3 de paridade, tolera a perda de 3 pedaços e custa (6+3)/6 = 1,5x, metade do espaço da replicação tripla. O preço: reconstruir um pedaço perdido exige ler vários outros (muita rede e CPU), leituras degradadas ficam lentas, e a técnica não combina bem com arquivos pequenos (os blocos viram fatias ainda menores). Resultado prático: replicação para dados quentes e pequenos; erasure coding para dados frios e grandes.'
          ),
          sl(
            'Operação, segurança e eliminação de dados',
            'Alta disponibilidade do NameNode: um NameNode único é ponto único de falha; usa-se par ativo/standby com um mecanismo compartilhado de log (conforme a documentação do produto na versão em uso). Segurança: autenticação forte (por exemplo Kerberos), permissões e ACLs por caminho, criptografia em trânsito e criptografia em repouso (zonas de criptografia), e log de auditoria de acessos sem registrar o conteúdo dos dados. LGPD e eliminação: o HDFS é voltado a arquivos imutáveis (anexar sim, editar no meio não), então apagar um dado pessoal exige reescrever o arquivo; além disso, arquivos removidos podem ir para uma lixeira por tempo configurável, e snapshots mantêm versões antigas. Inclua isso no desenho de retenção.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um arquivo de 400 MB é gravado no HDFS com blocos de 128 MB e fator de replicação 3. Quantos blocos lógicos ele tem e quanto espaço em disco ocupa no total?', 'a', [
          '4 blocos, cerca de 1200 MB: o último bloco usa só seu tamanho real e cada bloco tem 3 cópias',
          '3 blocos; ocupa 384 MB, pois o fator de replicação divide o arquivo entre os DataNodes',
          '4 blocos; ocupa 1536 MB, pois o último bloco reserva os 128 MB inteiros nas 3 cópias',
          '12 blocos; ocupa 400 MB, pois cada réplica é um bloco lógico independente e o dado é guardado uma vez'
        ], 'Blocos: 128 + 128 + 128 + 16 = 400 MB, ou seja 4. Com 3 réplicas: 400 x 3 = 1200 MB (o bloco parcial não reserva espaço extra). Dividir pelo fator de replicação está errado, reservar o bloco inteiro também, e réplicas multiplicam o espaço físico em vez de ser blocos lógicos extras.'),
        mcq('q2', 'Por que a política de posicionamento coloca uma réplica em outro rack?', 'b', [
          'Para distribuir a carga de CPU do NameNode entre os racks, já que cada rack tem seu próprio NameNode',
          'Para que o bloco continue disponível se um rack inteiro (por exemplo, o switch do armário) falhar',
          'Para que o cliente leia do rack mais distante e assim equilibre o tráfego da rede',
          'Para reduzir o espaço ocupado, pois blocos em racks diferentes são comprimidos em conjunto'
        ], 'Falhas costumam afetar um rack inteiro; ter cópia fora dele preserva a disponibilidade. Só há um NameNode ativo, ler do mais distante pioraria a latência e a compressão não depende de racks.'),
        mcq('q3', 'Um DataNode deixa de enviar heartbeats por vários minutos. Qual a ação do NameNode?', 'b', [
          'Apagar todos os arquivos que tinham algum bloco naquele nó, para evitar leitura inconsistente',
          'Marcá-lo como morto, identificar blocos sub-replicados e agendar cópias em outros DataNodes',
          'Pausar todas as escritas do cluster até que o administrador reinicie o nó com problema',
          'Copiar os blocos do nó morto lendo diretamente do disco dele, que continua acessível por padrão'
        ], 'O NameNode monitora heartbeats e relatórios de blocos e restaura o fator de replicação a partir das cópias restantes. Apagar arquivos, parar o cluster ou ler de disco de nó morto não correspondem ao comportamento.'),
        fill('q4', 'Complete: com RS(6,3), o custo de armazenamento é (6+3)/6 = ___ vezes o tamanho do dado original.', `custo = (6 + 3) / 6   # = ___ x`, ['1.5', '1,5', '1.50'], 'RS(6,3) guarda 9 pedaços para cada 6 de dados: 1,5x, contra 3x da replicação tripla.'),
        mcq('q5', 'Um pipeline grava 10 milhões de arquivos de poucos KB por dia no HDFS. O NameNode começa a ficar lento e com pouca memória, apesar de o disco estar quase vazio. Qual o diagnóstico e a correção?', 'd', [
          'Falta de DataNodes: adicionar discos aos DataNodes reduz a pressão de memória do NameNode',
          'Fator de replicação alto demais: baixá-lo para 1 elimina as entradas de metadados',
          'Blocos grandes demais: reduzir o tamanho do bloco para 1 MB aumenta a capacidade do NameNode',
          'Problema de arquivos pequenos: cada arquivo e bloco ocupa memória no NameNode; consolidar em arquivos grandes resolve'
        ], 'O gargalo é de metadados em memória, proporcional ao número de objetos, não ao espaço. Mais disco não ajuda, replicação 1 remove tolerância a falhas sem tirar entradas, e blocos menores aumentariam o número de entradas.'),
        mcq('q6', 'Uma equipe quer reduzir custo guardando 2 anos de histórico raramente lido. Qual escolha de armazenamento no HDFS faz sentido?', 'a', [
          'Erasure coding: dado frio e grande, custo perto da metade, e reconstrução cara raramente ocorre',
          'Replicação 5x, porque dado raramente lido precisa do maior número possível de cópias',
          'Erasure coding aplicado também às tabelas quentes de ingestão, pois a leitura degradada é igual à normal',
          'Replicação 1x, que dispensa paridade e elimina qualquer risco de perda do histórico'
        ], 'Dados frios e grandes são o caso ideal de erasure coding. Replicação 5x aumenta custo sem necessidade; dados quentes sofrem com a leitura degradada e a reconstrução; fator 1 perde o dado na primeira falha de disco.'),
        mcq('q7', 'Um titular pede eliminação de seus dados, que estão em arquivos HDFS de um dataset de 3 anos. O que a equipe deve considerar?', 'c', [
          'Executar um UPDATE direto no bloco, pois o HDFS permite editar bytes no meio do arquivo',
          'Nada: ao deletar o arquivo todas as cópias, snapshots e derivados desaparecem imediatamente',
          'Reescrever os arquivos sem os registros e tratar lixeira, snapshots e cópias derivadas',
          'Mudar o fator de replicação para 1, que deixa o dado inacessível para o titular'
        ], 'O HDFS favorece arquivos imutáveis, então a remoção de registros exige reescrita; lixeira e snapshots podem manter versões, e derivados (agregados, cópias) também precisam ser tratados. Editar no meio não é suportado, apagar não elimina snapshots, e replicação não é controle de privacidade.'),
        fill('q8', 'Complete com o componente: o ___ guarda os metadados (mapa arquivo -> blocos), enquanto os DataNodes guardam os blocos.', `# arquivo -> blocos -> DataNodes
# quem guarda esse mapa em memória: o ___`, ['namenode', 'name node'], 'O NameNode mantém o namespace e o mapa de blocos; os dados fluem direto entre cliente e DataNodes.')
      ]
    },
    {
      id: 'bda-04-armazenamento-de-objetos',
      title: 'Armazenamento de objetos para dados',
      goal: 'Distinguir objeto, arquivo e bloco, entender chaves planas, imutabilidade, consistência e custo, e desenhar o layout do lake para analítica.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Bloco, arquivo e objeto',
            'Bloco: bytes endereçados por posição (offset) em um dispositivo, sem noção de nome; é a base de bancos de dados e discos de máquinas virtuais. Arquivo: nome em uma hierarquia de pastas, com operações como renomear (atômico), anexar e editar no meio, e permissões no estilo POSIX. Objeto: um blob de bytes mais metadados, identificado por uma CHAVE em um espaço plano (bucket), acessado por uma API HTTP simples (PUT, GET, DELETE, LIST). Objetos são IMUTÁVEIS: para mudar um byte, grava-se o objeto inteiro de novo, criando uma nova versão. Armazenamento de objetos estilo S3 é a base da maioria dos data lakes na nuvem por ser barato, durável e escalável.'
          ),
          sl(
            'Chaves planas, prefixos e delimitadores',
            'Não existem pastas de verdade: a chave "lake/vendas/dt=2025-01-01/p0.parquet" é UMA string. A "pasta" é uma convenção: a API de listagem aceita um prefixo e um delimitador (normalmente "/") e agrupa as chaves como se fossem diretórios. Consequências: listar muitos objetos é uma operação paginada e relativamente lenta; "renomear uma pasta" não existe, é copiar cada objeto para a nova chave e apagar o antigo (custo proporcional ao número de objetos e sem atomicidade). A simulação mostra a listagem por prefixo e quantos objetos um rename copiaria. Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo.',
            `chaves = ['lake/vendas/dt=2025-01-01/p0.parquet', 'lake/vendas/dt=2025-01-01/p1.parquet',
          'lake/vendas/dt=2025-01-02/p0.parquet', 'lake/clientes/p0.parquet', 'lake/README.txt']

def listar(prefixo, delim='/'):
    # imita a listagem por prefixo + delimitador de um object store (sem diretorios reais)
    arquivos, prefixos = [], set()
    for k in chaves:
        if not k.startswith(prefixo):
            continue
        resto = k[len(prefixo):]
        if delim in resto:
            prefixos.add(prefixo + resto.split(delim)[0] + delim)
        else:
            arquivos.append(k)
    return arquivos, sorted(prefixos)

print(listar('lake/'))
print(listar('lake/vendas/'))
# "renomear" pasta = copiar cada objeto + apagar o antigo
a_mover = [k for k in chaves if k.startswith('lake/vendas/dt=2025-01-01/')]
print('objetos copiados num rename de pasta:', len(a_mover))

# saída (execução real):
# (['lake/README.txt'], ['lake/clientes/', 'lake/vendas/'])
# ([], ['lake/vendas/dt=2025-01-01/', 'lake/vendas/dt=2025-01-02/'])
# objetos copiados num rename de pasta: 2`
          ),
          sl(
            'Consistência e commit sem rename atômico',
            'O modelo de consistência de objetos varia por produto e mudou ao longo do tempo (já foi eventual para algumas operações, como listar logo após gravar); confira a documentação do produto na versão em uso. O ponto estável é: sem rename atômico de pastas, um job que grava muitos arquivos e "publica" renomeando o diretório pode deixar leitores vendo resultado parcial se falhar no meio. Por isso formatos de tabela transacionais (Delta Lake, Iceberg, Hudi) não dependem de renomear: eles gravam os arquivos de dados e depois publicam UM arquivo de metadado que lista a nova versão, usando uma operação atômica de "criar se não existir" quando o armazenamento oferece. Quem vê o novo arquivo vê a versão completa; quem não vê, vê a anterior.'
          ),
          sl(
            'Custo: espaço é barato, requisições e saída não',
            'Em geral, armazenar bytes em objetos é barato, mas o custo total tem três partes: espaço guardado (que depende da classe, quente ou fria), número de requisições (listar, ler, gravar) e transferência para fora da região ou da nuvem (egress). Ler 1 milhão de arquivos de 10 KB gera 1 milhão de requisições de leitura, e cada uma tem latência própria; ler 100 arquivos de 100 MB gera 100. O mesmo volume de bytes, custos e tempos muito diferentes. Por isso layouts com muitos arquivos minúsculos são ruins em tempo E em custo. Não afirmamos preços aqui: eles mudam; o que fica é a forma da conta.'
          ),
          sl(
            'Layout para analítica',
            'Boas práticas conceituais: arquivos grandes o suficiente para amortizar a latência por requisição (da ordem de dezenas a centenas de MB), em formato colunar (Parquet), particionados por colunas de filtro frequente e baixa cardinalidade, como data. Particionar por colunas de alta cardinalidade (id de usuário) cria milhões de pastas e arquivos minúsculos. Compacte periodicamente os arquivos pequenos que a ingestão contínua gera. Alguns produtos sugerem espalhar prefixos para distribuir carga; siga a documentação do produto na versão em uso. Nomes de chave aparecem em logs e listagens: nunca inclua dado pessoal (CPF, e-mail) no nome do objeto.'
          ),
          sl(
            'Segurança, versionamento e eliminação',
            'Princípios: acesso por mínimo privilégio (políticas por prefixo, papéis em vez de chaves fixas), buckets nunca públicos por padrão, criptografia em repouso e em trânsito, e log de acessos sem conteúdo pessoal. Atenção ao versionamento: com ele ligado, "apagar" um objeto apenas cria um marcador e as versões antigas continuam guardadas (e cobradas); para eliminar de verdade um dado pessoal é preciso remover as versões também. Já os recursos de retenção imutável (WORM, bloqueio de objeto) impedem apagar até o prazo, o que pode conflitar com pedidos de eliminação: defina a finalidade e o prazo com o jurídico antes de ativar. Regras de ciclo de vida movem ou expiram dados automaticamente e ajudam a cumprir retenção.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um job precisa "renomear" a pasta dt=2025-01-01 com 10.000 objetos para publicar o resultado. O que realmente acontece em um armazenamento de objetos?', 'c', [
          'Só o prefixo é alterado em uma operação atômica de metadado, e os objetos permanecem onde estão',
          'O armazenamento bloqueia a bucket inteira até que os objetos tenham o novo nome',
          'Cada um dos 10.000 objetos é copiado para a nova chave e o antigo é apagado, sem operação atômica única',
          'A operação falha, pois objetos só aceitam renomeação quando criados com versionamento desligado'
        ], 'Como a pasta é só um prefixo na chave, renomear é copiar + apagar objeto a objeto, com custo proporcional e sem atomicidade. Não existe renomeação de prefixo atômica, nem bloqueio de bucket, nem restrição por versionamento.'),
        mcq('q2', 'Uma listagem com prefixo "lake/vendas/" e delimitador "/" retorna dois "prefixos comuns" (dt=2025-01-01/ e dt=2025-01-02/). O que isso mostra?', 'b', [
          'Que o armazenamento tem uma tabela de diretórios internos que registra as pastas criadas',
          'Que a hierarquia é calculada a partir de chaves planas, agrupando por delimitador',
          'Que os objetos foram movidos para duas pastas físicas separadas em discos diferentes',
          'Que cada partição é uma tabela independente com seu próprio esquema e catálogo'
        ], 'O servidor agrupa as chaves que compartilham o texto até o delimitador. Não há diretórios físicos, nem relação com discos ou com tabelas.'),
        mcq('q3', 'A equipe ativou versionamento no bucket e apagou os objetos que continham dados de um titular, mas uma auditoria ainda os encontra. Por quê?', 'a', [
          'O delete só criou um marcador: as versões anteriores continuam guardadas até serem removidas explicitamente ou expirarem',
          'A auditoria usa cache, e os objetos já foram removidos fisicamente do bucket',
          'Versionamento replica o objeto em outra região, que precisa ser apagada em um ciclo semanal',
          'Os objetos eram mutáveis e o delete só zerou o conteúdo, preservando o nome da chave'
        ], 'Com versionamento, o delete cria um marcador; as versões antigas permanecem. Cache de auditoria, replicação semanal e mutabilidade não descrevem o mecanismo.'),
        fill('q4', 'Complete: um objeto é ___: para alterar um byte, grava-se o objeto inteiro de novo.', `PUT chave=relatorio.csv  # cria a versao 1
PUT chave=relatorio.csv  # novo objeto inteiro: o objeto e ___`, ['imutável', 'imutavel', 'imutaveis', 'imutáveis'], 'Objetos são imutáveis; não há edição no meio, apenas substituição do objeto inteiro.'),
        mcq('q5', 'Uma tabela é particionada por user_id (milhões de valores distintos), e as consultas ficaram lentas e caras. Qual a causa mais provável?', 'd', [
          'O formato colunar não funciona com chaves numéricas e força leitura linha a linha',
          'O armazenamento de objetos limita o número de colunas de uma tabela particionada',
          'A criptografia em repouso é recalculada a cada consulta para cada partição lida',
          'Milhões de partições com arquivos minúsculos inflam listagem e requisições'
        ], 'Particionar por alta cardinalidade multiplica prefixos e arquivos pequenos, aumentando listagem e requisições. As demais explicações não correspondem a limitações reais descritas.'),
        mcq('q6', 'Dois jobs gravam novas versões da mesma tabela ao mesmo tempo no armazenamento de objetos. Como um formato de tabela transacional evita que um sobrescreva o outro?', 'a', [
          'Cria o próximo arquivo de metadado por escrita atômica condicional; quem perde refaz a tentativa',
          'Os jobs reservam todo o bucket com um lock distribuído gravado no arquivo de dados mais antigo',
          'Os jobs renomeiam atomicamente a pasta da tabela para publicar, e o último a renomear vence',
          'O armazenamento serializa as gravações por ordem de chegada e funde os arquivos de dados dos dois'
        ], 'O mecanismo é publicar a versão N+1 por uma escrita condicional atômica; o conflito é detectado e o perdedor reexecuta a validação. Rename de pasta não é atômico, lock global de bucket não é usado e o armazenamento não funde dados.'),
        mcq('q7', 'Qual afirmação sobre custo é correta ao comparar ler 1 milhão de arquivos de 10 KB e 100 arquivos de 100 MB (mesmo volume)?', 'a', [
          'O primeiro gera 10.000 vezes mais requisições, somando latência e custo mesmo com os mesmos bytes',
          'Custam o mesmo, pois o preço depende apenas do total de bytes lidos',
          'O segundo é mais caro, porque arquivos grandes são cobrados proporcionalmente ao tamanho do arquivo individual',
          'O primeiro é mais barato, pois arquivos pequenos são servidos a partir de cache gratuito da própria bucket'
        ], '1.000.000 / 100 = 10.000 vezes mais requisições. O custo total tem componentes de requisições e latência além de bytes; nada indica cobrança progressiva por arquivo grande ou cache gratuito.'),
        fill('q8', 'Complete: no armazenamento de objetos a chave é ___: não existem pastas reais, só prefixos por convenção.', `# chave = "lake/vendas/dt=2025-01-01/p0.parquet"
# espaco de nomes: ___ (sem diretorios de verdade)`, ['plana', 'plano', 'flat'], 'O espaço de chaves é plano; a aparência de pastas vem de prefixos e delimitadores.')
      ]
    },
    {
      id: 'bda-05-lsm-tree-e-b-tree',
      title: 'LSM-tree e B-tree',
      goal: 'Comparar B-tree e LSM-tree, entender memtable, SSTables, compaction, tombstones e bloom filter, e escolher a estrutura pela carga de trabalho.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'B-tree: atualizar no lugar',
            'Bancos relacionais clássicos guardam dados em uma B-tree: páginas de tamanho fixo organizadas em árvore, ordenadas pela chave. Ler uma chave custa poucos acessos de página (a árvore é rasa). Atualizar é modificar a página NO LUGAR: encontra a página, altera, escreve de volta, com um log de escrita antecipada (WAL) para sobreviver a falhas. O custo é a escrita aleatória: cada atualização pode tocar uma página em um ponto qualquer do disco, e mesmo uma pequena mudança reescreve a página inteira. Excelente para leituras pontuais e transações; mais pesada para ingestão contínua em altíssimo volume.'
          ),
          sl(
            'LSM-tree: tornar toda escrita sequencial',
            'A LSM-tree (Log-Structured Merge-tree) evita escrita aleatória. Fluxo de escrita: (1) a escrita vai ao WAL (para durabilidade) e à memtable, uma estrutura ordenada em memória; (2) quando a memtable enche, é descarregada (flush) de uma vez para um arquivo imutável e ordenado, a SSTable. Nunca se altera uma SSTable. Leitura: procura-se na memtable e depois nas SSTables, da mais nova para a mais antiga; vale a primeira ocorrência da chave. Apagar não remove nada: grava-se um marcador, o tombstone, que "esconde" as versões antigas.'
          ),
          sl(
            'Compaction e os três tipos de amplificação',
            'Com o tempo há muitas SSTables, e ler fica lento (precisa olhar várias). A compaction faz o merge de SSTables em novas, mantendo só a versão mais recente de cada chave e descartando tombstones junto com os dados que escondiam. Estratégias comuns (conceito): por tamanho (junta SSTables parecidas, menos escrita extra, mais espaço e leitura) ou em níveis (mantém poucas SSTables por faixa de chaves, melhor leitura e espaço, mais escrita extra). O trade-off tem nome: amplificação de escrita (bytes gravados por byte do usuário), de leitura (quantas estruturas consultar) e de espaço (dados mortos ainda guardados). Não se otimiza as três ao mesmo tempo.'
          ),
          sl(
            'Bloom filter: evitar ler quem não tem',
            'Para uma chave que não está em uma SSTable, ler seria desperdício. Cada SSTable guarda um filtro de Bloom: uma tabela de bits com k funções hash. Ao inserir, ligam-se k bits; ao consultar, se algum dos k bits está desligado, a chave DEFINITIVAMENTE não existe; se todos estão ligados, ela TALVEZ exista (falso positivo possível). Ou seja: nunca há falso negativo, só falso positivo, e este apenas custa uma leitura desnecessária. Quanto mais bits por chave, menos falsos positivos. É o que faz leituras de chaves inexistentes serem baratas numa LSM.'
          ),
          sl(
            'Mini LSM em Python, executada',
            'O código implementa memtable com limite de 3 chaves, flush para SSTables ordenadas, Bloom filter por SSTable, tombstone (valor None) e compaction. Repare: depois dos seis puts há 2 SSTables; get de "a" devolve 10 (a mais nova vence); get de "b" devolve None (o tombstone escondeu o 2); depois da compaction, uma só SSTable, sem "b" nem a versão antiga de "a". Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo.',
            `import hashlib

class Bloom:
    def __init__(self, m=64, k=3):
        self.m, self.k, self.bits = m, k, 0
    def _hs(self, key):
        for i in range(self.k):
            yield int(hashlib.sha256(f'{i}{key}'.encode()).hexdigest(), 16) % self.m
    def add(self, key):
        for h in self._hs(key):
            self.bits |= 1 << h
    def talvez(self, key):
        return all(self.bits >> h & 1 for h in self._hs(key))

TOMB = None

class LSM:
    def __init__(self, limite=3):
        self.mem, self.sst, self.limite, self.lidas = {}, [], limite, 0
    def put(self, k, v):
        self.mem[k] = v
        if len(self.mem) >= self.limite:
            self.flush()
    def flush(self):
        dados = dict(sorted(self.mem.items()))
        bf = Bloom()
        for k in dados:
            bf.add(k)
        self.sst.append((dados, bf))
        self.mem = {}
    def get(self, k):
        if k in self.mem:
            return self.mem[k]
        for dados, bf in reversed(self.sst):      # mais nova primeiro
            if not bf.talvez(k):
                continue                           # bloom evita ler a SSTable
            self.lidas += 1
            if k in dados:
                return dados[k]
        return 'nao existe'
    def compactar(self):
        total = {}
        for dados, _ in self.sst:
            total.update(dados)                    # nova sobrescreve antiga
        total = {k: v for k, v in sorted(total.items()) if v is not TOMB}
        bf = Bloom()
        for k in total:
            bf.add(k)
        self.sst = [(total, bf)]

db = LSM()
for k, v in [('a', 1), ('b', 2), ('c', 3), ('a', 10), ('d', 4), ('b', TOMB)]:
    db.put(k, v)
print('SSTables:', len(db.sst), [list(d.items()) for d, _ in db.sst])
print('get a ->', db.get('a'), '| get b ->', db.get('b'), '| get zz ->', db.get('zz'))
print('leituras de SSTable ate aqui:', db.lidas)
db.compactar()
print('apos compactacao:', len(db.sst), 'SSTable', list(db.sst[0][0].items()))
print('get b ->', db.get('b'))

# saída (execução real):
# SSTables: 2 [[('a', 1), ('b', 2), ('c', 3)], [('a', 10), ('b', None), ('d', 4)]]
# get a -> 10 | get b -> None | get zz -> nao existe
# leituras de SSTable ate aqui: 2
# apos compactacao: 1 SSTable [('a', 10), ('c', 3), ('d', 4)]
# get b -> nao existe`
          ),
          sl(
            'Escolhendo, e a eliminação de dados',
            'Regra de bolso: carga com muita escrita e ingestão contínua (métricas, eventos, séries temporais) combina com LSM; carga de leituras pontuais, atualizações no lugar e transações curtas combina com B-tree. Armadilhas da LSM: muitos tombstones acumulados deixam leituras lentas (precisam ser varridos até a compaction), e picos de compaction competem por disco e CPU com o tráfego do usuário. Privacidade: um DELETE numa LSM é um tombstone; o dado físico permanece nas SSTables antigas até a compaction (e em backups). Para eliminar dado pessoal, planeje compaction forçada, retenção de backup e, quando cabível, criptografia com chave por titular, cuja destruição inutiliza as cópias (crypto-shredding).'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma plataforma de telemetria recebe milhões de escritas por segundo e quase nunca atualiza registros. Qual estrutura de armazenamento é mais adequada?', 'b', [
          'B-tree, porque atualiza páginas no lugar e garante a menor quantidade de escrita aleatória',
          'LSM-tree: escritas viram gravações sequenciais em memória e arquivos imutáveis ordenados',
          'B-tree, pois a leitura por chave é mais rápida e escrita não precisa de otimização',
          'Nenhuma das duas, porque estruturas ordenadas não suportam alto volume de escrita'
        ], 'A LSM foi desenhada para ingestão pesada: memtable em memória, flush sequencial. A B-tree faz escrita aleatória por página, e as estruturas ordenadas aguentam volume desde que seja sequencial.'),
        mcq('q2', 'Na consulta de uma chave, o filtro de Bloom de uma SSTable responde "não". O que o motor faz?', 'c', [
          'Lê a SSTable mesmo assim, porque o Bloom pode ter falsos negativos',
          'Remove a SSTable do disco, já que ela não contém a chave procurada',
          'Pula a SSTable sem lê-la, pois a chave definitivamente não está lá',
          'Reinicia o Bloom filter com mais bits e repete a consulta na mesma SSTable'
        ], 'Um bit desligado prova ausência: não há falso negativo, então a leitura é evitada. O filtro não apaga arquivos nem é reiniciado por consulta.'),
        mcq('q3', 'Por que o delete numa LSM grava um tombstone em vez de remover a chave?', 'b', [
          'Porque o tombstone libera o espaço em disco imediatamente na SSTable onde a chave estava',
          'SSTables são imutáveis: o marcador esconde versões antigas até a compaction',
          'Porque a memtable não consegue guardar chaves sem valor e precisa de um marcador numérico',
          'Porque o tombstone faz o Bloom filter da SSTable esquecer a chave apagada'
        ], 'Sem poder alterar arquivos antigos, a LSM registra a exclusão como nova escrita. Espaço só é liberado na compaction, a memtable guarda qualquer valor e o Bloom não é atualizado pelo tombstone.'),
        fill('q4', 'Complete: um filtro de Bloom nunca gera falso ___ (se diz que não existe, não existe).', `# bits desligados => a chave DEFINITIVAMENTE nao existe
# o filtro de Bloom nunca tem falso ___`, ['negativo', 'negativos'], 'O Bloom admite falsos positivos (talvez exista), mas nunca falsos negativos.'),
        mcq('q5', 'Depois de uma carga com muitos deletes, as leituras numa LSM ficaram lentas e o disco está cheio de dados "apagados". Qual diagnóstico e ação?', 'b', [
          'Falta de índices secundários; criar um B-tree sobre a chave resolve a lentidão de leitura',
          'Muitos tombstones e SSTables antigas ainda não compactadas; executar/ajustar a compaction elimina dados mortos e reduz a leitura',
          'A memtable está pequena; aumentar o limite faz o disco liberar os registros removidos',
          'O Bloom filter está desligado; religá-lo remove os tombstones das SSTables antigas'
        ], 'Tombstones e versões antigas persistem até a compaction e obrigam a ler vários arquivos. Índice secundário, memtable maior ou Bloom não removem dados mortos.'),
        mcq('q6', 'Qual afirmação descreve melhor o trade-off da compaction em níveis em relação à por tamanho?', 'c', [
          'Reduz a escrita extra e a leitura ao mesmo tempo, sem custo adicional',
          'Aumenta o espaço usado e a escrita extra, mas elimina totalmente a amplificação de leitura',
          'Melhora leitura e espaço ao custo de mais escrita extra (maior amplificação de escrita)',
          'Substitui a necessidade de WAL, porque os níveis já garantem durabilidade'
        ], 'Não se otimizam as três amplificações juntas: níveis consultam menos arquivos e desperdiçam menos espaço, mas reescrevem mais. O WAL continua necessário para durabilidade da memtable.'),
        mcq('q7', 'Na simulação, get("a") devolve 10, embora a SSTable mais antiga contenha a=1. Por quê?', 'a', [
          'A busca vai da SSTable mais nova à mais antiga, e a primeira ocorrência vale',
          'Porque a compaction já havia removido a=1 antes da primeira leitura',
          'Porque a SSTable mais antiga é consultada primeiro e sobrescrita pela nova',
          'Porque o Bloom filter converte o valor 1 em 10 ao confirmar a presença da chave'
        ], 'A ordem de busca é do mais novo ao mais antigo; na simulação a compaction só acontece depois. O Bloom só diz "talvez" ou "não" e não transforma valores.'),
        fill('q8', 'Complete: a escrita vai primeiro para a ___ (estrutura ordenada em memória) e, quando enche, vira uma SSTable.', `# put -> WAL + ___ (em memoria) -> flush -> SSTable`, ['memtable'], 'A memtable acumula as escritas ordenadas em memória até o flush.')
      ]
    },
    {
      id: 'bda-06-parquet-internos-e-pushdown',
      title: 'Parquet por dentro e pushdown',
      goal: 'Entender row groups, páginas, encodings e estatísticas do Parquet e como predicate e projection pushdown evitam ler dados.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Anatomia de um arquivo colunar',
            'Um arquivo Parquet é dividido em row groups (grupos de linhas, na faixa de dezenas a centenas de MB). Dentro de cada row group, cada coluna vira um column chunk, e cada chunk é cortado em páginas, a unidade de codificação e compressão. No FIM do arquivo fica o footer: esquema, localização de cada chunk e estatísticas. Por isso o leitor começa pelo rodapé: lê poucos bytes do final, descobre onde está cada coisa e só então busca os trechos necessários. Isso é essencial em armazenamento de objetos, onde ler uma faixa de bytes é barato e ler o arquivo inteiro não é.'
          ),
          sl(
            'Encodings: reduzir antes de comprimir',
            'Antes da compressão genérica (Snappy, Zstd, conforme configuração), cada página passa por codificações que exploram a regularidade de UMA coluna: dicionário (valores repetidos viram códigos pequenos, ótimo para baixa cardinalidade, como país ou status), RLE (sequências repetidas viram par valor+contagem), delta (guarda diferenças, bom para timestamps e ids crescentes) e empacotamento de bits (usa só os bits necessários). Colunar comprime bem porque valores da mesma coluna são parecidos. Uma coluna com valores quase únicos (UUID) não se beneficia de dicionário: o dicionário cresce e deixa de compensar.'
          ),
          sl(
            'Estatísticas e predicate pushdown',
            'Cada chunk (e, conforme o produto, cada página) guarda estatísticas: mínimo, máximo e número de nulos. Predicate pushdown é usar o filtro da consulta para pular dados sem lê-los: para WHERE id >= 16, um row group com máximo de id igual a 15 é descartado inteiro. Ele só consegue provar ausência (se min/max excluem o predicado); se o intervalo contém o valor, o grupo precisa ser lido, e pode não ter linha nenhuma que passe. Por isso o pushdown depende da ORDEM dos dados: se a coluna está ordenada ou agrupada, os intervalos são estreitos e quase tudo é pulado; se está espalhada, todo grupo tem min/max largos e nada é pulado.'
          ),
          sl(
            'Projection pushdown',
            'Projection pushdown é ler só as colunas que a consulta usa. Como cada coluna tem seus próprios chunks contíguos, SELECT SUM(valor) lê apenas os chunks de "valor" e ignora o resto do arquivo. A combinação dos dois pushdowns reduz drasticamente os bytes lidos: poda de colunas (projeção) e poda de grupos (predicado). Erro comum: SELECT * em tabela larga anula a projeção e lê tudo; outro, aplicar função sobre a coluna no filtro (WHERE UPPER(pais) = \'BR\'), o que pode impedir o uso das estatísticas, dependendo do motor.'
          ),
          sl(
            'Simulação: pulando row groups',
            'A simulação cria 20 linhas fictícias, as agrupa em row groups de 5 linhas, calcula min/max por grupo e executa SELECT SUM(valor) WHERE id >= 16: só 1 dos 4 grupos é lido, e só a coluna usada. Também mostra codificação por dicionário em uma coluna de texto repetido. Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo.',
            `linhas = [(i, 'BR' if i % 5 else 'AR', i * 10) for i in range(1, 21)]   # (id, pais, valor)
GRUPO = 5
grupos = []
for i in range(0, len(linhas), GRUPO):
    pedaco = linhas[i:i + GRUPO]
    cols = list(zip(*pedaco))
    grupos.append({'id': (min(cols[0]), max(cols[0])), 'valor': (min(cols[2]), max(cols[2])),
                   'pais_dic': sorted(set(cols[1])), 'dados': pedaco})
for n, g in enumerate(grupos):
    print('grupo', n, 'id', g['id'], 'valor', g['valor'], 'dic', g['pais_dic'])

# SELECT SUM(valor) WHERE id >= 16
lidos = 0
soma = 0
for g in grupos:
    if g['id'][1] < 16:
        continue                      # predicate pushdown: pula o grupo inteiro
    lidos += 1
    soma += sum(v for i, p, v in g['dados'] if i >= 16)   # so a coluna usada
print('grupos lidos:', lidos, 'de', len(grupos), '| soma:', soma)
# dicionario: texto repetido vira codigo pequeno
dic = {'AR': 0, 'BR': 1}
print('codificado:', [dic[l[1]] for l in linhas[:10]])

# saída (execução real):
# grupo 0 id (1, 5) valor (10, 50) dic ['AR', 'BR']
# grupo 1 id (6, 10) valor (60, 100) dic ['AR', 'BR']
# grupo 2 id (11, 15) valor (110, 150) dic ['AR', 'BR']
# grupo 3 id (16, 20) valor (160, 200) dic ['AR', 'BR']
# grupos lidos: 1 de 4 | soma: 900
# codificado: [1, 1, 1, 1, 0, 1, 1, 1, 1, 0]`
          ),
          sl(
            'Trade-offs e segurança',
            'Tamanho do row group: grandes comprimem melhor e leem de forma mais sequencial, mas exigem mais memória para escrever e o pulo é grosseiro; pequenos permitem pulo fino, porém aumentam metadados e leituras. Muitos arquivos pequenos pioram tudo (cada um tem footer e requisição própria). Ordenar ou agrupar por colunas de filtro frequente na escrita melhora muito o pushdown. Segurança: estatísticas min/max são metadados que revelam valores reais (a menor e a maior data de nascimento, por exemplo), então trate-os como dado sensível ao compartilhar só o footer. Alguns ecossistemas oferecem criptografia modular, com chaves diferentes por coluna (conforme a documentação do produto na versão em uso), útil para proteger colunas com dado pessoal.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Na simulação, SELECT SUM(valor) WHERE id >= 16 leu 1 de 4 row groups. Qual informação permitiu pular os outros três?', 'c', [
          'O dicionário de países, que indicou que esses grupos só tinham valores repetidos',
          'A ordem das colunas no esquema, que coloca id à frente de valor',
          'O máximo de id dos outros grupos (5, 10 e 15) é menor que 16',
          'O número de linhas por grupo, que era igual e por isso permitiu dispensar três deles'
        ], 'Estatísticas min/max por grupo provam que o filtro não pode ser satisfeito. Dicionário, ordem de colunas e contagem de linhas não decidem sobre o predicado.'),
        mcq('q2', 'Uma tabela tem a coluna data_evento com valores espalhados aleatoriamente entre os arquivos. Consultas filtrando por um dia leem quase tudo. Qual a causa?', 'c', [
          'O Parquet não guarda estatísticas para colunas do tipo data, por isso o filtro é aplicado linha a linha',
          'A compressão Snappy impede que o leitor consulte o rodapé do arquivo antes de ler as colunas',
          'Cada row group contém datas de todo o período, então min/max são largos e o predicate pushdown não consegue excluir nenhum grupo',
          'Os row groups estão grandes demais; só reduzir o tamanho a 1 linha por grupo resolveria o problema'
        ], 'Estatísticas existem, mas intervalos largos não excluem nada; a solução é escrever os dados ordenados/agrupados pela data. Datas têm estatísticas, a compressão não bloqueia o rodapé e 1 linha por grupo seria inviável pelos metadados.'),
        mcq('q3', 'O que é projection pushdown?', 'd', [
          'Aplicar o filtro WHERE dentro do arquivo antes de decodificar as páginas de cada coluna',
          'Empurrar a junção entre duas tabelas para dentro do formato de arquivo, reduzindo shuffle',
          'Projetar o esquema do arquivo em outro formato antes de comprimir os dados',
          'Ler apenas os column chunks das colunas que a consulta referencia'
        ], 'Projeção se refere às colunas selecionadas; o filtro por linhas é predicate pushdown; a junção não é feita pelo formato e conversão de esquema não é projeção.'),
        fill('q4', 'Complete: para pular um row group, o leitor compara o valor do filtro com o mínimo e o ___ das estatísticas.', `# pular se: id_filtro < minimo  ou  id_filtro > ___ do grupo`, ['máximo', 'maximo', 'max'], 'Min e max formam o intervalo; se o valor está fora dele, o grupo não pode conter a linha.'),
        mcq('q5', 'Uma coluna user_uuid (valores quase todos distintos) é codificada por dicionário e o arquivo cresce em vez de diminuir. Por quê?', 'c', [
          'Dicionários só funcionam com números inteiros, então texto vira bytes sem compressão',
          'O RLE e o dicionário são mutuamente exclusivos, e a combinação duplica os dados',
          'O dicionário teria quase todos os valores, e os códigos não economizam nada',
          'O Parquet descarta o dicionário na gravação e guarda cada valor em uma página separada'
        ], 'Dicionário compensa quando há poucos valores distintos e muitas repetições. Com alta cardinalidade o dicionário é do tamanho dos dados. Funciona com texto, RLE e dicionário podem coexistir, e o dicionário não é descartado.'),
        mcq('q6', 'Uma equipe quer ajustar o tamanho do row group. Qual trade-off é correto?', 'a', [
          'Grupos maiores comprimem melhor, mas podam grosso e exigem mais memória na escrita',
          'Grupos maiores melhoram o pushdown, pois há mais estatísticas por arquivo',
          'Grupos menores reduzem o volume de metadados e a memória do escritor sem outro efeito',
          'O tamanho do grupo não influencia o desempenho, só o tamanho final do footer'
        ], 'Grupo maior = melhor compressão e leitura sequencial, mas menos pontos de poda e mais memória de escrita; grupo menor = poda fina e mais metadados. As alternativas invertem ou negam o efeito.'),
        mcq('q7', 'Para compartilhar um dataset com um parceiro, a equipe pretende enviar só os footers dos arquivos Parquet "porque não têm dados". Qual risco ignoraram?', 'd', [
          'Footers contêm só o esquema, sem valores ou contagens de colunas',
          'O footer é criptografado por padrão e ficaria ilegível para o parceiro sem a chave certa',
          'O risco é só de desempenho, pois o parceiro não conseguiria abrir o arquivo sem as páginas',
          'Estatísticas min/max e contagens podem revelar valores reais de colunas sensíveis, então o footer também exige controle de acesso'
        ], 'Estatísticas guardam valores de fato (menor e maior), o que pode ser dado pessoal ou sensível. Footers não vêm criptografados por padrão e o risco é de privacidade, não de abertura do arquivo.'),
        fill('q8', 'Complete: o leitor começa lendo o ___ (rodapé do arquivo), onde estão o esquema e as estatísticas.', `# 1) ler o final do arquivo: o ___ (esquema + estatisticas)
# 2) ler so os chunks necessarios`, ['footer', 'rodapé', 'rodape'], 'O footer fica no fim do arquivo e orienta quais trechos ler.')
      ]
    },
    {
      id: 'bda-43-layout-fisico-clustering-e-data-skipping',
      title: 'Layout físico, clustering e data skipping',
      goal: 'Entender como a ordem das linhas nos arquivos decide quantos arquivos uma consulta consegue descartar, e o custo de manter esse layout.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Layout físico: a ordem das linhas importa',
            'Layout físico é o modo como as linhas de uma tabela são distribuídas entre arquivos: qual linha vai em qual arquivo e em que ordem. Na lição de Parquet você viu que cada arquivo guarda estatísticas (mínimo e máximo de cada coluna). DATA SKIPPING é usar essas estatísticas para descartar arquivos inteiros sem lê-los: se a consulta pede dia = 10 e o arquivo tem dias de 40 a 70, ele não pode conter a resposta. Só que o descarte depende do layout. Se as linhas chegam em ordem aleatória, TODO arquivo contém dias de 0 a 99, o intervalo mínimo-máximo cobre qualquer valor e nada é descartado, apesar de as estatísticas existirem. CLUSTERING é organizar os dados para que valores parecidos fiquem juntos nos mesmos arquivos, e assim as estatísticas passem a discriminar. Erro comum: achar que ter estatísticas basta; o que importa é o quão estreita é a faixa de cada arquivo.'
          ),
          sl(
            'Simulação: três layouts, mesma consulta',
            'Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. O código cria 20 mil linhas fictícias (dia, loja, cliente_id), divide em 40 arquivos de 500 linhas e calcula as estatísticas de cada arquivo. Depois conta quantos arquivos três layouts (ordem de chegada, ordenado por dia e z-order) precisam ler para três consultas. A parte final testa um filtro de igualdade em cliente_id usando um bloom filter por arquivo e mede o que acontece quando chegam linhas novas sem reorganizar. Os números dependem da semente aleatória fixa; com outra semente, os valores mudam um pouco, mas o padrão se mantém.',
            `import random, hashlib
random.seed(7)
N, ARQ = 20000, 500            # 20 mil linhas, 500 por arquivo -> 40 arquivos
# linha = (dia 0..99, loja 0..99, cliente_id)
linhas = [(random.randrange(100), random.randrange(100), 100000 + i) for i in range(N)]
random.shuffle(linhas)

def em_arquivos(rs):
    return [rs[i:i + ARQ] for i in range(0, len(rs), ARQ)]

def estat(arquivos):  # min/max por coluna de cada arquivo (o 'rodape' do arquivo)
    return [[(min(r[c] for r in f), max(r[c] for r in f)) for c in (0, 1)] for f in arquivos]

def lidos(est, col, lo, hi):  # arquivos que NAO podem ser descartados pelas estatisticas
    return sum(1 for e in est if e[col][1] >= lo and e[col][0] <= hi)

def zorder(d, l):  # intercala os bits de dia e loja (7 bits cada)
    z = 0
    for b in range(7):
        z |= ((d >> b) & 1) << (2 * b) | ((l >> b) & 1) << (2 * b + 1)
    return z

layouts = {
    'chegada': linhas,
    'ordenado por dia': sorted(linhas, key=lambda r: r[0]),
    'z-order(dia,loja)': sorted(linhas, key=lambda r: zorder(r[0], r[1])),
}
print('arquivos:', len(em_arquivos(linhas)))
for nome, rs in layouts.items():
    est = estat(em_arquivos(rs))
    print(f'{nome:18s} dia=10: {lidos(est,0,10,10):2d}  loja=10: {lidos(est,1,10,10):2d}  dia=10 e loja=10: {sum(1 for e in est if e[0][0]<=10<=e[0][1] and e[1][0]<=10<=e[1][1]):2d}')

# bloom por arquivo para igualdade em coluna sem ordem (cliente_id)
def bits(x, m=4096, k=3):
    h = hashlib.sha256(str(x).encode()).digest()
    return [int.from_bytes(h[2*i:2*i+2], 'big') % m for i in range(k)]
def bloom(f):
    s = set()
    for r in f:
        s.update(bits(r[2]))
    return s
fs = em_arquivos(layouts['ordenado por dia'])
blooms = [bloom(f) for f in fs]
alvo = 100000 + 12345
cand = sum(1 for b in blooms if all(p in b for p in bits(alvo)))
print('cliente_id exato: por min/max', sum(1 for f in fs if min(r[2] for r in f) <= alvo <= max(r[2] for r in f)), 'arquivos; por bloom', cand, 'arquivo(s)')

# custo de reorganizar e envelhecimento do layout
print('reorganizar reescreve', N, 'linhas (todas)')
novas = [(random.randrange(100), random.randrange(100), 200000 + i) for i in range(5000)]
fs2 = em_arquivos(layouts['ordenado por dia']) + em_arquivos(novas)   # novos chegam fora de ordem
est2 = estat(fs2)
print('apos 5000 linhas novas (sem reorganizar): arquivos', len(fs2), ' dia=10 le', lidos(est2, 0, 10, 10))

# Saída real (executado nesta máquina):
# arquivos: 40
# chegada            dia=10: 40  loja=10: 40  dia=10 e loja=10: 40
# ordenado por dia   dia=10:  2  loja=10: 40  dia=10 e loja=10:  2
# z-order(dia,loja)  dia=10: 13  loja=10:  9  dia=10 e loja=10:  1
# cliente_id exato: por min/max 40 arquivos; por bloom 1 arquivo(s)
# reorganizar reescreve 20000 linhas (todas)
# apos 5000 linhas novas (sem reorganizar): arquivos 50  dia=10 le 12`
          ),
          sl(
            'Lendo os resultados',
            'Na ordem de chegada, as três consultas leem 40 de 40 arquivos: estatísticas existem e não ajudam. Ordenado por dia, a consulta por dia lê 2 arquivos (cada dia tem cerca de 200 linhas e cabe em um ou dois arquivos de 500), mas a consulta só por loja continua lendo 40: a ordenação favorece a primeira coluna da ordem e não ajuda as outras. O z-order dá um meio-termo: dia lê 13, loja lê 9 e a consulta com as duas condições lê 1. Ou seja, nenhuma ordem é a melhor para todas as consultas. A escolha do layout é decisão sobre qual padrão de filtro é mais frequente e mais caro. Antes de escolher, olhe as consultas reais: quais colunas aparecem nos filtros e quanto custa cada uma.'
          ),
          sl(
            'Z-order como conceito',
            'Ordenar por duas colunas (dia, depois loja) deixa as linhas muito bem agrupadas por dia, mas dentro de cada dia as lojas ficam espalhadas, então um filtro só por loja não ganha. O Z-order (ordem em curva Z) é uma ideia para filtros em várias colunas: intercalar os bits dos valores das colunas em um único número (função zorder do código) e ordenar por ele. Valores próximos em ambas as colunas ficam próximos na ordem final, então cada coluna ganha um pouco de agrupamento. O custo do meio-termo é que a consulta por uma coluna só lê mais arquivos do que leria se aquela coluna fosse a ordenação principal (13 contra 2 para dia). Quanto mais colunas entram no z-order, mais diluído é o ganho de cada uma. Produtos oferecem variações dessa ideia (ordenação multidimensional, curvas de preenchimento do espaço); os nomes e comandos mudam, por isso conferir a documentação do produto na versão em uso. Erro comum: colocar muitas colunas no clustering "por garantia".'
          ),
          sl(
            'Bloom por arquivo: igualdade em coluna sem ordem',
            'Para colunas de alta cardinalidade como um identificador (cliente_id, cada valor quase único), min/max não ajuda: a faixa de qualquer arquivo cobre quase todo o espaço de valores, mesmo ordenando por outra coluna. Um bloom filter por arquivo (visto na lição de estruturas probabilísticas) resolve filtros de IGUALDADE: cada arquivo guarda um pequeno conjunto de bits; ao consultar um identificador, calcula-se a posição dos bits e, se algum não estiver ligado, o arquivo certamente não contém o valor e é descartado. A garantia é assimétrica: o bloom pode dar falso positivo (diz "talvez" e o arquivo é lido à toa), mas nunca falso negativo (nunca descarta um arquivo que contém o valor). No código, min/max deixou os 40 arquivos como candidatos e o bloom reduziu a 1. Limites: ele não serve para faixas (maior que, entre) e ocupa espaço extra por arquivo, que cresce se o filtro for dimensionado para menos falsos positivos.'
          ),
          sl(
            'Custo de reorganizar e envelhecimento do layout',
            'O layout não é de graça nem permanente. Reorganizar significa reescrever os dados: o código imprime que as 20 mil linhas (todas) são reescritas, e em produção isso é leitura mais escrita de volume enorme, com custo de máquina e de armazenamento. Além disso, o layout envelhece: depois de 5 mil linhas novas chegando fora de ordem, o número de arquivos lidos para dia = 10 subiu de 2 para 12, porque os 10 arquivos novos cobrem todos os dias. A prática de engenharia é reorganizar de forma incremental e focada: só as partições recentes ou as mais consultadas, em janelas de baixo uso, e medir se o ganho de leitura paga o custo de escrita. Privacidade: reorganizar reescreve arquivos, mas em formatos com snapshots (lição de formatos de tabela) os arquivos antigos continuam existindo, ligados a versões anteriores, até serem expirados. Se um dado pessoal foi removido na nova versão, ele ainda pode estar nos arquivos velhos, então planeje a expiração de snapshots junto com a política de eliminação, sem substituir orientação jurídica. Checklist: quais filtros dominam? Qual coluna ordenar? Qual a frequência de reorganização? Quanto custa? Quando expirar versões antigas?'
          )
        ]
      },
      questions: [
        mcq('q1', 'Em uma tabela de 40 arquivos, a consulta dia = 10 leu 40 arquivos com os dados em ordem de chegada e 2 depois de ordenar por dia. O que mudou para explicar a diferença?', 'b', [
          'Os arquivos ficaram menores e por isso cada leitura individual passou a ser mais rápida, já que o motor lê menos bytes por arquivo aberto',
          'Cada arquivo passou a cobrir uma faixa estreita de dias, então mínimo e máximo permitem descartar a maioria',
          'As estatísticas só passaram a existir depois da ordenação, antes os arquivos não tinham mínimo nem máximo',
          'A ordenação comprimiu os dados e o motor passou a ler menos bytes de cada arquivo inteiro'
        ], 'O descarte depende de a faixa mínimo-máximo de cada arquivo ser estreita; ordenar por dia faz isso. O tamanho dos arquivos não mudou, as estatísticas já existiam (eram inúteis porque a faixa cobria tudo) e a compressão não é o que descarta arquivos.'),
        mcq('q2', 'Os dados estão ordenados por dia. Uma consulta filtra só por loja e lê os 40 arquivos. A equipe filtra muito por dia e por loja. Qual decisão faz sentido?', 'd', [
          'Concluir que as estatísticas estão corrompidas e recalculá-las, pois a ordenação deveria ajudar qualquer coluna',
          'Ordenar por loja em vez de por dia, o que passa a favorecer o filtro por loja e continua atendendo bem o filtro por dia',
          'Aumentar o tamanho dos arquivos para que cada um contenha todas as lojas e o filtro as descarte melhor, reduzindo a quantidade de arquivos a abrir',
          'Avaliar um clustering multidimensional como o z-order, aceitando que cada coluna ganhe menos do que ganharia sozinha'
        ], 'Ordenar por uma coluna só agrupa essa coluna; o z-order divide o agrupamento entre as duas, com ganho menor em cada uma. As estatísticas estão corretas, trocar a coluna de ordenação só muda qual consulta é favorecida, e arquivos maiores com lojas variadas reduzem a capacidade de descarte.'),
        mcq('q3', 'Um bloom filter por arquivo é usado em um filtro cliente_id = X. Qual erro ele pode cometer?', 'a', [
          'Indicar que o arquivo talvez contenha X quando não contém, causando uma leitura desnecessária',
          'Descartar um arquivo que contém X, perdendo uma linha do resultado',
          'Retornar linhas erradas no resultado final, pois ele substitui a leitura do arquivo e devolve valores aproximados',
          'Falhar em colunas de alta cardinalidade, pois só funciona com poucos valores distintos'
        ], 'O bloom admite falso positivo (leitura à toa) e não admite falso negativo. Ele não devolve linhas, apenas decide se o arquivo vale a leitura, e por isso funciona bem justamente com muitos valores distintos.'),
        fill('q4', 'Complete com o termo (em inglês) que nomeia o descarte de arquivos inteiros usando as estatísticas mínimo e máximo, sem lê-los.', `# data ___: descartar arquivos pelas estatisticas min/max sem le-los`, ['skipping'], 'Data skipping é o descarte de arquivos que, pelas estatísticas, não podem conter linhas da consulta.'),
        mcq('q5', 'Depois de 5 mil linhas novas chegarem fora de ordem em uma tabela bem agrupada, a mesma consulta por dia passa de 2 para 12 arquivos lidos. Qual é o diagnóstico e a ação adequada?', 'c', [
          'O motor de consulta degradou; reiniciar o cluster restaura o descarte de arquivos',
          'As estatísticas dos arquivos antigos ficaram inválidas e precisam ser apagadas para que o motor as recalcule',
          'O layout envelheceu porque os arquivos novos cobrem uma faixa ampla de dias; reorganizar de forma incremental, focando nas partições recentes',
          'O volume total cresceu e a consulta fica mais lenta na mesma proporção, sem relação com a ordem'
        ], 'Arquivos novos sem ordem têm faixas largas e não são descartados; a correção é reorganizar, de preferência só o que mudou para limitar o custo. Reiniciar não muda arquivos, as estatísticas antigas continuam corretas e a piora aqui é maior que o crescimento proporcional do volume.'),
        mcq('q6', 'Uma equipe quer reorganizar toda uma tabela enorme todo dia para manter o layout perfeito. Qual é o principal problema dessa política?', 'a', [
          'Reorganizar reescreve dados, então o custo de leitura e escrita pode superar a economia nas consultas',
          'Reorganizar apaga as estatísticas dos arquivos, e as consultas deixam de funcionar corretamente até a próxima coleta',
          'O layout só pode ser alterado uma vez, pois depois de agrupado o formato dos arquivos fica fixo',
          'A reorganização altera o resultado das consultas, pois muda a ordem em que as linhas aparecem'
        ], 'O trade-off é custo de reescrita contra ganho na leitura, por isso a reorganização deve ser focada e medida. Os arquivos novos têm estatísticas, o layout pode ser refeito quantas vezes se queira e a ordem física não altera o resultado lógico de uma consulta.'),
        mcq('q7', 'Um pedido de eliminação de dados pessoais foi atendido reorganizando e reescrevendo os arquivos de uma tabela com snapshots. Uma auditoria acha os dados nos arquivos antigos. Qual é a explicação provável?', 'd', [
          'A reorganização copiou os dados para um segundo sistema que o time esqueceu de configurar',
          'Reescrever arquivos não remove dados pessoais, e só a criptografia em repouso resolve isso',
          'O formato colunar mantém uma cópia permanente de cada valor dentro de suas estatísticas',
          'Versões anteriores da tabela ainda referenciam os arquivos antigos até que os snapshots sejam expirados e os arquivos limpos'
        ], 'Em formatos com snapshots, a nova versão não apaga fisicamente o que as versões antigas ainda usam; é preciso expirar versões e limpar. Não houve cópia a outro sistema, reescrever pode remover dados (se os arquivos antigos forem limpos) e as estatísticas guardam mínimo e máximo, não uma cópia de cada valor. Ressalva: a obrigação legal concreta exige orientação jurídica.'),
        fill('q8', 'Complete com o nome da função da lição que intercala os bits das colunas e define a ordem do clustering multidimensional.', `ordenado = sorted(linhas, key=lambda r: ___(r[0], r[1]))`, ['zorder'], 'A função zorder intercala os bits de dia e loja e produz o número usado para ordenar.')
      ]
    },
    {
      id: 'bda-07-execucao-vetorizada-e-codegen',
      title: 'Execução vetorizada e geração de código',
      goal: 'Entender por que processar em lotes e fundir operadores reduz o custo por linha, e quando isso não ajuda.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'O modelo linha a linha (Volcano)',
            'Muitos motores clássicos usam o modelo iterador (Volcano): cada operador (filtro, projeção, agregação) expõe uma função next() que devolve UMA linha, e o operador de cima chama next() no de baixo. É simples e elegante, mas caro em escala: para cada linha e cada operador há uma chamada de função, desvios imprevisíveis para o processador e dados espalhados na memória. Com milhões de linhas, o tempo é dominado por esse "custo de controle", não pela conta em si. O custo por chamada é pequeno, mas multiplicado por bilhões de valores vira o gargalo.'
          ),
          sl(
            'Execução vetorizada: lotes de valores',
            'Na execução vetorizada cada next() devolve um lote (batch) de, por exemplo, mil valores de uma coluna. O operador roda um laço curto e simples sobre o lote inteiro: uma chamada por lote, não por valor, o que amortiza o custo de controle. Como os valores da coluna ficam contíguos e do mesmo tipo, o laço usa bem o cache do processador e pode usar instruções SIMD (uma instrução opera vários valores). Lotes pequenos demais perdem o ganho; grandes demais não cabem no cache. Filtros normalmente não copiam o lote: marcam quais posições passaram (vetor de seleção) e o próximo operador só olha essas.'
          ),
          sl(
            'Geração de código (codegen)',
            'Outra técnica ataca as chamadas ENTRE operadores: em vez de montar um pipeline de operadores genéricos, o motor gera código (e o compila em tempo de execução) para um único laço que faz leitura, filtro e projeção juntos, mantendo os valores em registradores do processador. Isso se chama whole-stage code generation em alguns motores. Ganho: some o custo de chamadas e de materializar resultados intermediários. Custos: tempo para gerar e compilar (ruim para consultas curtas), código gigante que o compilador não otimiza, e depuração mais difícil. Motores diferentes escolhem vetorização, codegen ou ambos.'
          ),
          sl(
            'Demonstração em Python (tempos variam)',
            'O código soma o dobro de 1 milhão de valores de duas formas: uma chamada de função por valor e processamento em lotes de 1024 valores com a soma feita em código nativo do Python. Em Python o ganho vem da soma nativa, não de SIMD, mas ilustra a ideia: menos chamadas de alto nível por valor. Os tempos variam por máquina e por execução; use só a ordem de grandeza relativa e não como afirmação sobre qualquer tecnologia.',
            `import time
N = 1_000_000
dados = list(range(N))

def linha_a_linha(xs):
    total = 0
    def add(a, b):
        return a + b                      # uma chamada por valor
    for x in xs:
        total = add(total, x * 2)
    return total

def em_lotes(xs, tam=1024):
    total = 0
    for i in range(0, len(xs), tam):
        lote = xs[i:i + tam]
        total += 2 * sum(lote)            # aritmetica do lote em codigo nativo
    return total

for f in (linha_a_linha, em_lotes):
    t = time.perf_counter()
    r = f(dados)
    d = time.perf_counter() - t
    print(f.__name__, r, f'{d*1000:.0f} ms')

# saída (execução real, varia por máquina e por execução):
# linha_a_linha 999999000000 56 ms
# em_lotes 999999000000 6 ms`
          ),
          sl(
            'Quando a vetorização NÃO ajuda',
            'Quebram o ganho: UDFs (funções do usuário) linha a linha, que obrigam a converter o lote em linhas, chamar sua função por linha e reconverter (em PySpark isso ainda cruza a fronteira entre processos, com serialização); expressões com muitos desvios condicionais; e tipos complexos aninhados. Alternativas: usar funções internas do motor, expressões SQL em vez de UDF e, quando for inevitável, UDFs vetorizadas que recebem colunas inteiras por lote (conforme a documentação do produto). Além disso, se a consulta é limitada por I/O de rede, por shuffle ou por skew, acelerar a CPU quase não muda o tempo total: meça antes de otimizar.'
          ),
          sl(
            'Diagnóstico e dados sensíveis',
            'Sinais de que a CPU é o gargalo: executores com CPU alta e pouco I/O, planos cheios de UDFs ou de conversões linha-coluna (conforme o plano de execução mostra). Sinais de que não é: tempo parado esperando shuffle ou leitura, poucas tarefas muito mais lentas que as demais. Ao depurar código gerado ou planos, lembre que planos, código gerado e logs de execução podem conter literais da consulta: não coloque dado pessoal (CPFs, e-mails) em literais SQL nem em nomes de colunas, porque esses textos viram metadados espalhados em logs e interfaces de monitoramento.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma consulta filtra e soma 5 bilhões de valores e fica limitada por CPU. O motor chama uma função por valor entre os operadores. Qual mudança de execução ataca esse custo?', 'd', [
          'Aumentar o fator de replicação do armazenamento para que mais máquinas leiam o mesmo valor',
          'Converter a coluna para texto, o que simplifica a comparação feita em cada chamada',
          'Executar cada operador em um processo separado, para que as chamadas aconteçam em paralelo',
          'Processar em lotes de valores (vetorização), de modo que cada chamada de operador trate muitos valores de uma vez'
        ], 'O custo é de controle por valor; lotes amortizam essa chamada. Replicação não altera a CPU, converter para texto piora e separar operadores em processos adiciona comunicação.'),
        mcq('q2', 'Qual o efeito principal de a execução vetorizada operar sobre colunas contíguas do mesmo tipo?', 'b', [
          'Eliminar a necessidade de ler o rodapé do arquivo antes de processar os lotes',
          'Melhor uso do cache e instruções SIMD sobre vários valores por vez',
          'Garantir que o resultado da consulta não dependa da ordem das linhas do arquivo',
          'Permitir que o filtro seja aplicado sem acessar a coluna filtrada em disco'
        ], 'Dados contíguos e homogêneos favorecem cache e SIMD. Isso não tem relação com o rodapé, com ordem de linhas nem com leitura de colunas.'),
        mcq('q3', 'Por que o código gerado (codegen) pode ser pior que o interpretado para consultas curtas?', 'c', [
          'Porque o código gerado perde a capacidade de usar filtros e projeções',
          'Porque o codegen só funciona com dados em formato texto, que são mais lentos para consultas curtas',
          'Gerar e compilar tem custo fixo que não é compensado com poucas linhas',
          'Porque o código gerado usa mais memória que o plano interpretado'
        ], 'O compilador em tempo de execução tem custo fixo; em consultas curtas ele domina. Filtros e projeções continuam disponíveis, o codegen não depende de texto e o uso de memória não é pior por definição.'),
        fill('q4', 'Complete: no modelo Volcano, cada operador chama ___() no operador filho para pedir a próxima linha.', `class Filtro:
    def ___(self):   # devolve a proxima linha`, ['next', '__next__'], 'next() é a interface do modelo iterador: uma linha por chamada.'),
        mcq('q5', 'Um job PySpark usa uma UDF Python para calcular um campo em 2 bilhões de linhas e é muito mais lento que a versão com função SQL interna. Qual a explicação?', 'c', [
          'Funções SQL internas rodam em memória e UDFs em disco, por isso há diferença',
          'UDFs são compiladas para código de máquina só quando o job termina',
          'A UDF perde os lotes e paga serialização ao cruzar para o processo Python',
          'A UDF aumenta o número de partições, o que gera mais shuffle do que a função interna'
        ], 'UDFs linha a linha perdem a execução vetorizada e pagam serialização entre processos. A diferença não é memória versus disco, UDFs não são compiladas só no fim e não alteram partições por si.'),
        mcq('q6', 'Um job está lento porque 3 tarefas de um estágio demoram 20 vezes mais que as outras. A equipe quer migrar para um motor com execução vetorizada. O que esperar?', 'd', [
          'Ganho enorme, porque a vetorização redistribui automaticamente as chaves entre as tarefas',
          'Ganho garantido, pois toda lentidão em tarefas individuais vem de custo de chamadas',
          'Piora do desempenho, porque lotes aumentam o desbalanceamento entre tarefas',
          'Pouco ganho: o gargalo é desbalanceamento (skew), que a vetorização da CPU não corrige'
        ], 'Quando poucas tarefas concentram o trabalho, o tempo total depende delas; acelerar a CPU de todas ajuda pouco. Vetorização não redistribui chaves, nem toda lentidão vem de chamadas, e lotes não criam skew.'),
        mcq('q7', 'Qual prática protege dados pessoais ao analisar planos de execução e logs de um motor?', 'a', [
          'Evitar dado pessoal em literais SQL e nomes de colunas, que planos e logs registram',
          'Desativar o codegen, já que o código gerado é o único lugar onde literais aparecem',
          'Usar lotes menores, o que impede que valores sensíveis entrem nos logs de execução',
          'Nada é necessário, porque planos de execução são sempre descartados ao final da consulta'
        ], 'Literais e nomes aparecem em planos, UI e logs persistentes. Desligar codegen não resolve, tamanho de lote não afeta logs, e planos frequentemente ficam registrados.'),
        fill('q8', 'Complete: processar em ___ (batches de valores) amortiza o custo de cada chamada entre muitos valores.', `# 1 chamada por ___ de 1024 valores, em vez de 1024 chamadas`, ['lotes', 'lote', 'batches', 'batch'], 'Um lote reúne muitos valores por chamada, diluindo o custo de controle.')
      ]
    },
    {
      id: 'bda-08-otimizador-por-custo-e-estatisticas',
      title: 'Otimizador por custo e estatísticas',
      goal: 'Entender cardinalidade, seletividade, histogramas e ordem de joins, e diagnosticar planos ruins causados por estatísticas.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Regras versus custo',
            'Uma consulta SQL descreve o resultado, não o caminho. O otimizador transforma o plano lógico em um plano físico. Otimizações por regras são sempre vantajosas e não dependem dos dados: empurrar filtros para perto da leitura (predicate pushdown), podar colunas, simplificar expressões constantes. Já a escolha entre planos equivalentes (qual índice, qual algoritmo de join, qual ordem de joins) depende do tamanho dos dados: é o otimizador por custo (CBO). Ele estima o custo de cada alternativa (linhas processadas, I/O, rede) e escolhe a mais barata, se as estimativas forem boas.'
          ),
          sl(
            'Estatísticas: o combustível do CBO',
            'As estimativas vêm de estatísticas guardadas por tabela e coluna: número de linhas, valores distintos, nulos, mínimo e máximo, e opcionalmente histogramas (distribuição dos valores em faixas). Elas são coletadas por um comando explícito (ANALYZE ou equivalente) e ficam desatualizadas quando os dados mudam muito. Estatística velha é a causa mais comum de planos ruins: o otimizador acredita que uma tabela tem 100 linhas quando já tem 100 milhões e escolhe, por exemplo, broadcast de uma tabela enorme. Regra prática: recoletar após cargas grandes.'
          ),
          sl(
            'Seletividade e cardinalidade',
            'Seletividade é a fração de linhas que passam por um filtro (0 a 1). Cardinalidade é o número de linhas de um resultado. Estimativa: cardinalidade de saída = linhas de entrada x seletividade. Para dois filtros combinados, os otimizadores assumem independência e MULTIPLICAM as seletividades. Exemplo: tabela de 10.000 linhas, 10% com cidade=\'SP\' e 10% com estado=\'SP\': estimativa = 10.000 x 0,1 x 0,1 = 100 linhas. Só que cidade e estado são correlacionadas (toda cidade \'SP\' está no estado \'SP\'): a realidade pode ser 1.000 linhas, ou seja, 10 vezes mais. Subestimar a cardinalidade leva a planos que parecem baratos e explodem em tempo.'
          ),
          sl(
            'Ordem de joins',
            'Com várias tabelas, a ordem dos joins muda o tamanho dos resultados intermediários, e portanto o custo. Exemplo: A tem 1 milhão de linhas, B tem 1.000 e C tem 100; B filtra A para 1.000 linhas e C filtra para 10. Juntar A com B primeiro e depois com C processa um intermediário de 1.000 linhas; juntar A com C primeiro (se o resultado for 10.000) processa 10 vezes mais. O número de ordens possíveis cresce de forma explosiva com o número de tabelas, então o otimizador usa programação dinâmica ou heurísticas. Se a estimativa de cardinalidade está errada, ele escolhe a ordem errada.'
          ),
          sl(
            'SQLite: ANALYZE e EXPLAIN QUERY PLAN',
            'Experimento executado: duas tabelas fictícias, 20.000 pedidos (1% com status "novo") e 1.000 clientes, com índices. A saída mostra o plano antes e depois do ANALYZE, a tabela sqlite_stat1 e a seletividade real. Observe que o plano MUDOU depois das estatísticas, e que a estatística do índice de status diz "10000" linhas por valor, uma média entre os dois valores (20.000 linhas divididas por 2 valores distintos), enquanto "pago" tem 19.800 e "novo" tem de fato 200 linhas: médias escondem assimetria. Histogramas são o recurso que captura isso. A saída pode variar entre versões do SQLite.',
            `import sqlite3
con = sqlite3.connect(':memory:')
con.executescript('''
CREATE TABLE cliente(id INTEGER PRIMARY KEY, pais TEXT);
CREATE TABLE pedido(id INTEGER PRIMARY KEY, cliente_id INT, status TEXT);
CREATE INDEX ix_ped_cli ON pedido(cliente_id);
CREATE INDEX ix_ped_status ON pedido(status);
CREATE INDEX ix_cli_pais ON cliente(pais);
''')
con.executemany('INSERT INTO cliente VALUES (?,?)',
                [(i, 'BR' if i <= 990 else 'XX') for i in range(1, 1001)])
con.executemany('INSERT INTO pedido VALUES (?,?,?)',
                [(i, 1 + i % 1000, 'novo' if i % 100 == 0 else 'pago') for i in range(1, 20001)])
q = '''SELECT c.id FROM pedido p JOIN cliente c ON c.id = p.cliente_id
       WHERE p.status = 'novo' AND c.pais = 'BR' '''

def plano(rotulo):
    print(rotulo)
    for r in con.execute('EXPLAIN QUERY PLAN ' + q):
        print('  ', r[3])

plano('antes do ANALYZE:')
con.execute('ANALYZE')
print('sqlite_stat1:')
for r in con.execute('SELECT tbl, idx, stat FROM sqlite_stat1 ORDER BY tbl, idx'):
    print('  ', r)
plano('depois do ANALYZE:')
# cardinalidade real do filtro (seletividade)
n_tot = con.execute('SELECT COUNT(*) FROM pedido').fetchone()[0]
n_novo = con.execute("SELECT COUNT(*) FROM pedido WHERE status='novo'").fetchone()[0]
print('seletividade de status=novo:', n_novo, '/', n_tot, '=', n_novo / n_tot)

# saída (execução real, varia por máquina e por execução):
# antes do ANALYZE:
#    SEARCH p USING INDEX ix_ped_status (status=?)
#    SEARCH c USING INTEGER PRIMARY KEY (rowid=?)
# sqlite_stat1:
#    ('cliente', 'ix_cli_pais', '1000 500')
#    ('pedido', 'ix_ped_cli', '20000 20')
#    ('pedido', 'ix_ped_status', '20000 10000')
# depois do ANALYZE:
#    SEARCH c USING COVERING INDEX ix_cli_pais (pais=?)
#    SEARCH p USING INDEX ix_ped_cli (cliente_id=?)
# seletividade de status=novo: 200 / 20000 = 0.01`
          ),
          sl(
            'Diagnóstico, hints e privacidade das estatísticas',
            'Diagnóstico: compare as linhas estimadas com as reais (EXPLAIN ANALYZE ou a interface do motor). Uma diferença de ordens de grandeza indica estatística velha, correlação ignorada ou assimetria sem histograma. Remédios: recoletar estatísticas (inclusive de colunas usadas em filtros e joins), criar histogramas, reescrever o filtro para algo que o motor consiga estimar, e, em último caso, usar hints, tendo o cuidado de que forçam um plano que pode envelhecer mal. Privacidade: estatísticas e histogramas guardam valores reais (mínimo, máximo, valores frequentes) de colunas, inclusive sensíveis; trate o catálogo de estatísticas como dado com controle de acesso, e considere excluir colunas sensíveis da coleta, conforme a documentação do produto.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma tabela tem 10.000 linhas. Dois filtros independentes têm seletividades de 0,2 e 0,05. Qual a cardinalidade estimada após aplicar os dois?', 'b', [
          '2.000 linhas, pois o otimizador usa o filtro mais fraco para evitar subestimar',
          '100 linhas (10.000 x 0,2 x 0,05)',
          '500 linhas, pois o otimizador usa o filtro mais seletivo e ignora o outro',
          '12.500 linhas, pois as seletividades se somam quando há dois filtros'
        ], 'Sob independência, multiplicam-se as seletividades: 10.000 x 0,2 = 2.000; 2.000 x 0,05 = 100. Escolher só um filtro, ou somar, não é o modelo de independência.'),
        mcq('q2', 'Depois de uma carga que multiplicou por 1.000 o tamanho da tabela de pedidos, uma consulta passou a ter broadcast da tabela de pedidos e estourou memória. Qual a causa mais provável?', 'a', [
          'Estatísticas desatualizadas: o otimizador ainda via a tabela pequena e escolheu broadcast',
          'O otimizador por regras reordenou o filtro para depois do join, o que aumentou a tabela',
          'O armazenamento de objetos reduziu o tamanho dos arquivos, aumentando o número de partições',
          'A seletividade foi calculada com histogramas, que superestimam a tabela'
        ], 'O CBO usa o tamanho estimado: com estatística velha, decide pelo cenário antigo. Regras não reordenam o filtro para depois, número de arquivos não muda o plano assim, e histogramas não superestimam sempre.'),
        mcq('q3', 'Por que o otimizador assume independência entre filtros, e qual o risco?', 'd', [
          'Porque as colunas de uma mesma tabela são independentes por definição do modelo relacional',
          'Porque guardar a correlação seria proibido pela LGPD, e por isso o motor a ignora',
          'Porque a independência garante estimativas exatas, e o único risco é de desempenho na rede',
          'Por simplicidade de cálculo; se as colunas são correlacionadas, a cardinalidade fica subestimada e o plano pode ser ruim'
        ], 'A premissa simplifica; em dados correlacionados (cidade e estado) a multiplicação subestima. Colunas podem ser correlacionadas, a LGPD não proíbe isso e a independência não garante exatidão.'),
        fill('q4', 'Complete: cardinalidade estimada = linhas de entrada x ___.', `linhas = 10000
cardinalidade = linhas * ___   # fracao de linhas que passa pelo filtro`, ['seletividade'], 'Seletividade é a fração de linhas que satisfaz o filtro.'),
        mcq('q5', 'No experimento SQLite, sqlite_stat1 mostra 10000 linhas por valor do índice de status, mas "novo" tem só 200. O que isso ensina?', 'c', [
          'Que o SQLite calculou errado e o ANALYZE precisa ser executado de novo para corrigir',
          'Que o índice de status é inválido e deveria ser removido da tabela de pedidos',
          'Médias escondem assimetria: sem histograma, valores raros são superestimados',
          'Que valores raros são sempre filtrados de forma mais cara que valores comuns'
        ], 'O resumo único por índice (média) não distingue valores raros e comuns. Não é erro de cálculo nem índice inválido; e filtrar valores raros com índice costuma ser barato, não caro.'),
        mcq('q6', 'Em qual situação um otimizador por custo traz mais benefício que as regras fixas?', 'a', [
          'Escolher ordem e algoritmo de join pelo tamanho das tabelas intermediárias',
          'Empurrar um filtro de WHERE para antes de uma projeção, o que vale em qualquer dado',
          'Simplificar uma expressão como 1 + 1 para 2 antes de executar a consulta',
          'Remover colunas que a consulta não usa antes da leitura dos arquivos'
        ], 'Ordem e algoritmo de join dependem do tamanho dos dados e exigem estimativa. As outras três são otimizações por regras (pushdown, constante, poda) válidas independentemente do tamanho.'),
        mcq('q7', 'Um time quer coletar histogramas de todas as colunas, inclusive uma de data de nascimento, e deixar o catálogo de estatísticas legível a toda a empresa. Qual o cuidado?', 'b', [
          'Cuidado desnecessário, pois estatísticas são agregados e portanto anonimizados automaticamente',
          'Histogramas e min/max revelam valores reais; restringir acesso e excluir colunas sensíveis',
          'Converter os histogramas para texto, o que os torna ilegíveis para quem não tem acesso aos dados',
          'Coletar a cada hora, pois estatísticas renovadas com frequência não identificam ninguém'
        ], 'Valores extremos e frequentes aparecem nas estatísticas; agregado não é anonimização. Texto não protege e frequência de coleta não muda a exposição.'),
        fill('q8', 'Complete: para recalcular as estatísticas no SQLite, usamos o comando ___.', `con.execute('___')   # coleta estatisticas e preenche sqlite_stat1`, ['analyze'], 'ANALYZE coleta estatísticas das tabelas e índices.')
      ]
    },
    {
      id: 'bda-09-planos-distribuidos-e-exchange',
      title: 'Planos distribuídos e operadores de troca',
      goal: 'Entender o operador exchange, os particionamentos hash, range e broadcast, e como estágios formam um pipeline distribuído.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'O operador de troca (exchange)',
            'Um plano distribuído é uma árvore de operadores executada em muitas partições ao mesmo tempo. Operadores como filtro e projeção trabalham em cada partição sem se falar. Mas JOIN, GROUP BY e ORDER BY exigem que linhas relacionadas estejam juntas: o operador de troca (exchange, chamado shuffle em alguns motores) redistribui as linhas entre partições pela rede, escrevendo e lendo dados intermediários. Ele é o ponto mais caro do plano distribuído (rede, disco, serialização), então boa parte da otimização é evitá-lo, reduzi-lo ou fazê-lo sobre menos dados.'
          ),
          sl(
            'Hash, range, broadcast',
            'Particionamento por hash: aplica uma função hash à chave e escolhe a partição pelo resto; todas as linhas com a mesma chave caem juntas (base de join e group by), mas chaves muito frequentes geram partições enormes (skew). Particionamento por range: define intervalos ordenados de chaves e manda cada linha à partição do seu intervalo (base de ORDER BY global); os limites são estimados por amostragem, e uma amostra ruim cria partições desiguais. Broadcast: copia uma tabela pequena inteira para todas as partições, e a tabela grande NÃO se move. Também existe round-robin (distribuição uniforme sem relação com chave) e partição única (tudo em um lugar, para o resultado final).'
          ),
          sl(
            'Simulação: quanto cada estratégia move',
            'A simulação junta 12 pedidos com 6 clientes em 4 partições. Por hash move as linhas de AMBAS as tabelas (12+6=18); por broadcast copia os clientes para cada uma das 4 partições (6x4=24) e nenhum pedido se move. Aqui o broadcast move MAIS linhas, porque a tabela "pequena" nem é tão pequena frente à grande; com 1 milhão de pedidos e 1.000 clientes, o broadcast seria enormemente mais barato. A regra é custo = tamanho da tabela pequena x número de partições, comparado ao tamanho de ambas. Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo.',
            `import zlib, bisect
NP = 4
pedidos = [(i, f'c{i % 6}', i) for i in range(12)]     # (id, chave cliente, valor)
clientes = [(f'c{i}', f'nome{i}') for i in range(6)]
h = lambda k: zlib.crc32(k.encode()) % NP

def shuffle_hash(tabela, pos):
    parts = [[] for _ in range(NP)]
    for r in tabela:
        parts[h(r[pos])].append(r)
    return parts

pp, cp = shuffle_hash(pedidos, 1), shuffle_hash(clientes, 0)
print('hash: linhas por particao pedidos', [len(p) for p in pp], 'clientes', [len(p) for p in cp])
join = [(p[0], c[1]) for i in range(NP) for p in pp[i] for c in cp[i] if p[1] == c[0]]
print('join por hash:', len(join), 'linhas; linhas movidas:', len(pedidos) + len(clientes))
# broadcast: so a tabela pequena viaja, copiada para cada particao
print('broadcast: linhas movidas', len(clientes) * NP)
# range partitioning por id
limites = [3, 6, 9]
rp = [[] for _ in range(NP)]
for r in pedidos:
    rp[bisect.bisect_left(limites, r[0])].append(r[0])
print('range por id:', rp)

# saída (execução real):
# hash: linhas por particao pedidos [2, 4, 2, 4] clientes [1, 2, 1, 2]
# join por hash: 12 linhas; linhas movidas: 18
# broadcast: linhas movidas 24
# range por id: [[0, 1, 2, 3], [4, 5, 6], [7, 8, 9], [10, 11]]`
          ),
          sl(
            'Pipelines de estágios e reaproveitamento',
            'O motor corta o plano em estágios nos pontos de exchange: dentro de um estágio, operadores estreitos são encadeados no mesmo laço sobre cada partição; entre estágios há uma barreira (todos os dados do estágio anterior devem estar prontos e escritos antes de o seguinte ler). Oportunidades: se a tabela JÁ está particionada pela chave de join (por exemplo, gravada com bucketing pela mesma chave e mesmo número de partições), o exchange pode ser omitido; se um agrupamento seguinte usa a mesma chave de um particionamento já feito, reaproveita-se. Escolher chaves de particionamento alinhadas com os joins mais frequentes é uma decisão de modelagem.'
          ),
          sl(
            'Reduzir antes de mover',
            'Dois truques reduzem o volume trocado. Primeiro, empurrar filtros e projeções para antes do exchange (só as linhas e colunas necessárias viajam). Segundo, agregação parcial (combiner): antes de redistribuir para um GROUP BY, cada partição já soma localmente por chave, e só os totais parciais viajam; no destino somam-se os parciais. Contar 1 milhão de eventos de 1.000 chaves pode mover algo como 1.000 linhas por partição em vez de milhões. Funciona para agregações combináveis (soma, contagem, mínimo, máximo); não ajuda para algumas como mediana exata.'
          ),
          sl(
            'Falhas comuns, operação e segurança',
            'Problemas típicos: skew de hash (uma partição recebe a chave quente), número de partições mal ajustado (poucas = tarefas gigantes e spill; demais = overhead de agendamento), broadcast de tabela que cresceu e passou a estourar a memória dos executores, e range com amostra enviesada. Segurança: o tráfego de exchange atravessa a rede interna e é gravado em disco local dos executores: ative criptografia de trânsito e de dados intermediários quando houver dado pessoal (conforme a documentação do produto), restrinja acesso aos discos temporários e garanta a limpeza dos arquivos de shuffle ao final, pois contêm cópias dos dados.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma tabela de fatos tem 1 milhão de linhas, uma dimensão tem 1.000 linhas, e há 50 partições. Qual estratégia de join move menos linhas?', 'c', [
          'Shuffle por hash das duas tabelas, que move só 1.000 linhas por ser limitado à dimensão',
          'Particionamento por range na dimensão, que dispensa mover a tabela de fatos mas copia a dimensão 1.000 vezes',
          'Broadcast da dimensão: 1.000 x 50 = 50.000 linhas, contra cerca de 1.001.000 no shuffle por hash',
          'Round-robin das duas tabelas, que garante que as linhas relacionadas ficam na mesma partição'
        ], 'Broadcast: 50.000 linhas. Hash: 1.000.000 + 1.000. Hash não move só a dimensão, range não é a estratégia para esse join e round-robin não alinha chaves.'),
        mcq('q2', 'Um ORDER BY global sobre uma tabela distribuída exige qual tipo de particionamento antes da ordenação local?', 'b', [
          'Hash: como a função hash preserva a ordem das chaves, concatenar as partições já ordena tudo',
          'Range: intervalos ordenados de chave, de modo que a concatenação das partições ordenadas resulte na ordenação global',
          'Broadcast: todas as partições recebem uma cópia completa para ordenar cada uma por inteiro',
          'Round-robin: distribui por turnos e, por isso, mantém linhas vizinhas na mesma partição'
        ], 'Range garante que a partição 0 tem as menores chaves e assim por diante. Hash espalha chaves sem ordem, broadcast copia tudo para todos e round-robin ignora a chave.'),
        mcq('q3', 'Para que serve a agregação parcial antes do exchange?', 'd', [
          'Substituir o exchange por um broadcast da tabela grande, o que elimina a troca de dados',
          'Garantir que o resultado seja aproximado, porque somas parciais perdem precisão',
          'Permitir que a mediana exata seja calculada sem precisar ver cada valor',
          'Reduzir o volume trocado: cada partição soma por chave e só os parciais viajam'
        ], 'Combinar localmente reduz linhas a trocar sem mudar o resultado em agregações combináveis (soma, contagem, min, max). Não é broadcast, não aproxima e não serve para mediana exata.'),
        fill('q4', 'Complete: para que o mesmo cliente caia sempre na mesma partição usamos particionamento por ___.', `partição = ___(chave) % N   # funcao que espalha as chaves`, ['hash'], 'Hash do valor da chave, módulo o número de partições, coloca a mesma chave na mesma partição.'),
        mcq('q5', 'Um join com broadcast funcionou por meses e agora falha com falta de memória nos executores. A dimensão cresceu 200 vezes. O que fazer?', 'c', [
          'Aumentar o número de partições da tabela de fatos, o que reduz a cópia da dimensão em cada executor',
          'Trocar para round-robin, que divide a dimensão de forma equilibrada e evita a cópia',
          'Rever a estratégia: desativar o broadcast para essa tabela ou reduzir seu tamanho (filtros/colunas), voltando a um join por shuffle',
          'Ignorar, pois o broadcast é mais rápido e a falta de memória é transitória'
        ], 'Broadcast copia a tabela inteira a cada executor; quando cresce demais, não cabe. Mais partições na tabela de fatos não diminuem a cópia, round-robin não faz join correto e o erro não é transitório.'),
        mcq('q6', 'Uma tabela foi gravada com bucketing por cliente_id em 64 baldes, e a outra também. O join por cliente_id ainda mostra um exchange no plano. O que verificar?', 'c', [
          'Se a tabela está em formato texto, pois bucketing só funciona com CSV',
          'Se o fator de replicação do armazenamento é 3, que habilita o reaproveitamento',
          'Se o número de baldes e a função de hash combinam e o motor reconhece o bucketing',
          'Se o join está escrito com LEFT JOIN, pois só joins externos aproveitam o particionamento'
        ], 'Evitar o exchange exige particionamento compatível (mesma chave, mesmo número, mesma função) e suporte do motor. Formato texto, replicação e tipo de join não são a condição.'),
        mcq('q7', 'Qual medida de segurança é pertinente para o exchange quando as linhas incluem dados pessoais?', 'a', [
          'Criptografar tráfego e arquivos intermediários e limpar o shuffle ao final do trabalho',
          'Nenhuma, pois o tráfego interno entre executores nunca contém dados pessoais',
          'Aumentar o número de partições, o que torna cada pedaço dos dados anônimo',
          'Substituir o hash por range, que torna a distribuição das linhas impossível de inspecionar'
        ], 'O shuffle carrega cópias das linhas pela rede e pelo disco local; cifrar e limpar reduz exposição. Partições maiores ou outro tipo de particionamento não anonimizam nada.'),
        fill('q8', 'Complete: o operador que redistribui linhas entre partições pela rede é o ___ (também chamado shuffle).', `# Join/GroupBy/OrderBy => operador de ___ entre estagios`, ['exchange', 'shuffle', 'troca'], 'Exchange (ou shuffle) é o operador de troca de dados entre partições.')
      ]
    },
    {
      id: 'bda-44-algoritmos-de-join-e-agregacao',
      title: 'Algoritmos de join e agregação',
      goal: 'Comparar nested loop, hash join e sort-merge, agregação por hash e por ordenação, e entender o spill em disco quando a memória não basta.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Três formas de juntar tabelas',
            'Um JOIN combina linhas de duas tabelas que têm o mesmo valor na chave (por exemplo, o id do cliente). O otimizador escolhe um ALGORITMO físico para executá-lo, e a escolha muda muito o custo. (1) NESTED LOOP: para cada linha da tabela A, percorre toda a tabela B comparando as chaves; com |A| e |B| linhas faz |A| x |B| comparações. Simples e sem memória extra, ruim em tabelas grandes, mas bom quando um lado é minúsculo ou existe um índice na chave do outro. (2) HASH JOIN: constrói uma tabela hash na memória com o lado menor (fase de construção) e percorre o lado maior consultando-a (fase de prova); custo proporcional a |A| + |B|, mas exige memória para o lado de construção e só serve para igualdade. (3) SORT-MERGE: ordena os dois lados pela chave e percorre ambos em paralelo, como um zíper; depois de ordenado o custo é |A| + |B|, e funciona também para condições de desigualdade, além de aproveitar dados que já vêm ordenados. Erro comum: achar que existe um algoritmo sempre melhor; a escolha depende de tamanhos, memória, ordenação existente e tipo de condição.'
          ),
          sl(
            'Implementações executadas: join e agregação',
            'Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. O código gera 200 clientes e 2000 pedidos fictícios (alguns pedidos apontam para clientes que não existem, então o join interno os descarta), implementa os três algoritmos e conta as operações de cada um (no sort-merge a contagem mostra só os passos do zíper; a ordenação prévia custa a mais). Depois implementa a agregação por hash, a agregação por ordenação e uma versão da agregação por hash com limite de grupos em memória, que grava em arquivos temporários as linhas que não cabem (spill) e as processa depois por partição.',
            `import random, os, tempfile, pickle
from collections import defaultdict
random.seed(3)
clientes = [(i, f'cliente_{i:03d}') for i in range(200)]                 # (id, nome ficticio)
pedidos = [(p, random.randrange(250), random.randrange(10, 500)) for p in range(2000)]  # (pedido, cliente_id, valor); ids >=200 nao existem

def nested_loop(cs, ps):
    comp, out = 0, []
    for c in cs:
        for p in ps:
            comp += 1
            if c[0] == p[1]:
                out.append((c[1], p[0], p[2]))
    return out, comp

def hash_join(cs, ps):
    tabela = {c[0]: c for c in cs}                  # fase de construcao (lado pequeno)
    out = []
    for p in ps:                                     # fase de prova (lado grande)
        c = tabela.get(p[1])
        if c:
            out.append((c[1], p[0], p[2]))
    return out, len(cs) + len(ps)

def sort_merge(cs, ps):
    a, b = sorted(cs, key=lambda x: x[0]), sorted(ps, key=lambda x: x[1])
    i = j = passos = 0
    out = []
    while i < len(a) and j < len(b):
        passos += 1
        if a[i][0] < b[j][1]: i += 1
        elif a[i][0] > b[j][1]: j += 1
        else:
            out.append((a[i][1], b[j][0], b[j][2])); j += 1   # cliente unico: avanca so o lado dos pedidos
    return out, passos

res = {}
for f in (nested_loop, hash_join, sort_merge):
    out, custo = f(clientes, pedidos)
    res[f.__name__] = sorted(out)
    print(f'{f.__name__:12s} linhas={len(out)} operacoes={custo}')
print('mesmo resultado:', res['nested_loop'] == res['hash_join'] == res['sort_merge'])

# agregacao: soma de valor por cliente, com limite de memoria em numero de grupos
def agg_hash(ps, limite):
    mem, pico = defaultdict(int), 0
    for p in ps:
        mem[p[1]] += p[2]
        pico = max(pico, len(mem))
    return dict(mem), pico, 0

def agg_hash_spill(ps, limite, particoes=4):
    mem, tmp, spills = defaultdict(int), [], 0
    arqs = [tempfile.TemporaryFile() for _ in range(particoes)]
    for p in ps:
        if p[1] in mem or len(mem) < limite:
            mem[p[1]] += p[2]
        else:                                        # grupo novo e memoria cheia: grava no disco
            pickle.dump(p, arqs[hash(p[1]) % particoes]); spills += 1
    total = dict(mem)
    for a in arqs:                                   # cada particao e agregada depois, sozinha
        a.seek(0); pend = []
        while True:
            try: pend.append(pickle.load(a))
            except EOFError: break
        sub, _, _ = agg_hash(pend, limite)
        for k, v in sub.items(): total[k] = total.get(k, 0) + v
        a.close()
    return total, len(mem), spills

def agg_sort(ps):
    s = sorted(ps, key=lambda p: p[1]); out = {}
    for p in s:                                       # grupos chegam juntos: so 1 acumulador
        out[p[1]] = out.get(p[1], 0) + p[2]
    return out

ref = agg_sort(pedidos)
h, pico, _ = agg_hash(pedidos, None)
s, mem_final, nspill = agg_hash_spill(pedidos, 50)
print('grupos:', len(ref), '| hash: pico em memoria =', pico, '| igual a ordenacao:', h == ref)
print('hash com limite de 50 grupos: spill de', nspill, 'linhas | resultado igual:', s == ref)

# Saída real (executado nesta máquina):
# nested_loop  linhas=1611 operacoes=400000
# hash_join    linhas=1611 operacoes=2200
# sort_merge   linhas=1611 operacoes=1811
# mesmo resultado: True
# grupos: 250 | hash: pico em memoria = 250 | igual a ordenacao: True
# hash com limite de 50 grupos: spill de 1559 linhas | resultado igual: True`
          ),
          sl(
            'Lendo a saída dos joins',
            'Os três algoritmos devolvem exatamente as mesmas 1611 linhas (a última linha do bloco confirma). O que muda é o custo: o nested loop fez 400 mil comparações (200 x 2000), o hash join 2200 operações (200 para construir mais 2000 para provar) e o sort-merge 1811 passos de zíper. O ganho do hash e do merge cresce rápido com o tamanho: com um milhão de linhas de cada lado, o nested loop faria um trilhão de comparações, enquanto os outros dois ficam na casa de milhões. Em sistemas distribuídos, o que você viu no operador exchange se combina com isso: primeiro os dados são redistribuídos por hash da chave (ou um lado é transmitido por broadcast) e depois cada nó executa localmente um destes algoritmos sobre a sua parte.'
          ),
          sl(
            'Agregação por hash e por ordenação',
            'AGREGAÇÃO (somar valor por cliente) pode usar duas estratégias. Por HASH: mantém um dicionário chave -> acumulador e atualiza a cada linha; passa uma vez pelos dados, mas a memória cresce com o número de grupos distintos (cardinalidade da chave), não com o número de linhas. Por ORDENAÇÃO: ordena pela chave de modo que as linhas de cada grupo cheguem juntas e basta um acumulador por vez; usa pouca memória no momento de agregar, mas paga a ordenação (ou aproveita dados já ordenados, como no layout clusterizado). No código, a agregação por hash chegou a 250 grupos em memória e produziu o mesmo resultado que a ordenação. A pergunta de engenharia é: quantos grupos distintos existem? Somar por dia (poucos grupos) cabe em qualquer lugar; somar por identificador de usuário (milhões de grupos) pode estourar a memória.'
          ),
          sl(
            'Spill em disco: quando não cabe em memória',
            'Quando a tabela hash (de um join ou de uma agregação) excede a memória reservada para o operador, o motor tem duas más opções: falhar ou usar o disco. SPILL é gravar temporariamente em disco o que não cabe e processar depois. Estratégia clássica (grace hash): particionar as linhas excedentes por hash da chave em P arquivos temporários; todas as linhas de uma mesma chave caem na mesma partição, então cada partição pode ser agregada (ou unida) sozinha, uma de cada vez, com memória limitada. No código, com limite de 50 grupos e 250 grupos distintos, 1559 linhas foram para o disco e o resultado final continuou idêntico. O preço é I/O extra: cada linha gravada é lida de novo. Por isso spill transforma uma etapa rápida em lenta, mas evita a falha do job. (Observação do código: na fase final cada partição é agregada sem limite, o que é uma simplificação; um sistema real aplica o mesmo limite recursivamente, repartindo partições grandes.)'
          ),
          sl(
            'Diagnóstico e escolha na prática',
            'Sintomas e causas. Job que ficou lento de repente e o plano mostra operador "spill" ou "disk" no hash join ou na agregação: a memória por tarefa ficou pequena para a cardinalidade, ou um lado do join cresceu e deixou de ser o lado pequeno. Join com milhões de linhas lento com plano de nested loop: faltam estatísticas ou índice, o otimizador achou que um lado era minúsculo (ligação com a lição do otimizador por custo). Muito skew: uma chave concentra linhas e a partição dela estoura sozinha, mesmo com o resto equilibrado. Ações: reduzir o que entra no operador (filtrar e projetar antes), escolher a menor entrada como lado de construção, dar mais memória por tarefa, aumentar o número de partições, usar dados já ordenados para o sort-merge e tratar chaves quentes. Privacidade: arquivos temporários de spill podem conter dados pessoais em claro; eles ficam em disco local do nó, então use criptografia do disco ou do armazenamento temporário e garanta que sejam apagados ao fim do job, e não registre linhas de dados em logs de plano.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma tabela de 100 mil pedidos precisa ser unida a uma tabela de 50 clientes, com condição de igualdade na chave. Qual algoritmo costuma ser mais adequado?', 'c', [
          'Nested loop em que cada cliente percorre a tabela de pedidos, pois é o que menos usa memória e basta para esse caso',
          'Sort-merge, porque uma ordenação completa dos pedidos é necessária em qualquer join',
          'Hash join, construindo a tabela hash com os 50 clientes e provando com os pedidos',
          'Qualquer um custa o mesmo, pois o resultado é igual e o otimizador não considera custo'
        ], 'O lado pequeno cabe com folga em uma tabela hash e o custo é de cerca de 100050 operações. O nested loop faria 5 milhões de comparações, a ordenação dos pedidos é custo desnecessário aqui e, mesmo com resultado igual, os custos são muito diferentes.'),
        mcq('q2', 'Um join com condição de desigualdade (por exemplo, data do evento entre início e fim de uma vigência) não pode usar hash join. Por quê?', 'a', [
          'A tabela hash só encontra chaves iguais; faixas e desigualdades exigem ordenação ou comparação entre linhas',
          'A tabela hash não suporta datas, só números inteiros',
          'O hash join só funciona dentro de um único nó e não em ambiente distribuído',
          'A desigualdade produz resultados diferentes conforme o algoritmo, e o hash join foi descartado por esse motivo'
        ], 'O hash localiza o bucket de um valor exato, então só serve para igualdade; sort-merge ou nested loop tratam faixas. Datas podem ser chaves de hash, o hash join também roda distribuído (depois do exchange) e todos os algoritmos corretos produzem o mesmo resultado.'),
        mcq('q3', 'No código da lição, o nested loop fez 400000 comparações e o hash join 2200 para o mesmo resultado. Se cada tabela dobrar de tamanho, o que se espera?', 'd', [
          'Os dois dobram, pois cada algoritmo processa o dobro de linhas',
          'O nested loop dobra e o hash join quadruplica, pois a tabela hash cresce mais depressa',
          'O custo não muda, pois o paralelismo absorve o aumento de volume',
          'O nested loop quadruplica, pois é produto dos tamanhos, e o hash join cerca de dobra'
        ], 'Nested loop é |A| x |B|, então dobrar os dois lados quadruplica; o hash join é |A| + |B| e dobra. As outras opções invertem as ordens de crescimento ou ignoram que o volume por si só não é absorvido sem mais recursos.'),
        fill('q4', 'Complete com o nome da operação de gravar temporariamente em disco o que não cabe na memória de um operador.', `# quando a tabela hash estoura a memoria, o motor faz ___ para o disco (e processa por particao depois)`, ['spill'], 'Spill é o derramamento temporário para o disco quando o operador excede a memória reservada.'),
        mcq('q5', 'Uma agregação por hash por identificador de usuário (milhões de grupos distintos) falha por falta de memória, enquanto a agregação por dia (365 grupos) roda bem. Qual é a explicação?', 'b', [
          'A agregação por usuário lê mais colunas, e por isso precisa de mais memória por linha',
          'A memória da agregação por hash cresce com o número de grupos distintos, não com o de linhas',
          'A agregação por dia é feita por ordenação e a por usuário é feita por hash',
          'O identificador de usuário não pode ser usado como chave de agrupamento em sistemas distribuídos'
        ], 'A tabela de acumuladores tem um item por grupo, então milhões de grupos pesam muito mais que 365. O número de colunas lidas não é a causa dada, nenhuma regra fixa sorteia o método por tipo de chave e agrupar por identificador é permitido (e comum).'),
        mcq('q6', 'No spill por partições (grace hash), por que as linhas excedentes são separadas em arquivos pelo hash da chave, e não de forma aleatória?', 'd', [
          'Para que cada arquivo temporário fique ordenado e dispense a fase de agregação',
          'Para espalhar os dados igualmente entre os nós do cluster, evitando comunicação pela rede',
          'Para comprimir melhor os arquivos temporários, pois linhas de uma mesma chave juntas ocupam menos espaço em disco e isso é o objetivo',
          'Para que todas as linhas de uma mesma chave caiam na mesma partição e cada partição possa ser processada sozinha'
        ], 'Garantir que uma chave não se divida entre partições é o que permite agregar ou unir cada partição de forma independente. O hash não ordena os arquivos, o spill é local ao nó e não distribui entre nós, e compressão não é o objetivo.'),
        mcq('q7', 'Uma equipe percebe que arquivos temporários de spill de um job ficam no disco local dos nós depois do término e contêm linhas com dados pessoais em claro. Qual é a medida adequada?', 'c', [
          'Aceitar o risco, pois arquivos temporários não são considerados dados da plataforma',
          'Desativar o spill em todos os jobs, mesmo que eles passem a falhar por falta de memória',
          'Criptografar o armazenamento temporário, apagar os arquivos ao fim do job e evitar registrar linhas de dados em logs',
          'Manter os arquivos temporários indefinidamente no disco local, pois eles aceleram jobs futuros e só são removidos no próximo ciclo de manutenção'
        ], 'Spill é cópia real de dados pessoais, então precisa de proteção em repouso e de descarte ao fim do job, sem expor linhas nos logs. Considerar esses arquivos fora do escopo é falha de governança, desativar o spill só troca o problema por falhas e mantê-los indefinidamente prolonga a exposição.'),
        fill('q8', 'Complete com o nome do algoritmo de join que ordena os dois lados pela chave e os percorre em paralelo, como um zíper (complete a segunda palavra do nome).', `# join por ordenacao: sort-___ (ordena os dois lados e percorre juntos)`, ['merge'], 'O sort-merge ordena e depois faz a fusão (merge) dos dois lados em uma única passada.')
      ]
    },
    {
      id: 'bda-10-spark-internos-dag-stages-tungsten',
      title: 'Spark por dentro: DAG, stages e Tungsten',
      goal: 'Entender como o Spark transforma código em job, stages e tasks, o papel do shuffle e a ideia do Tungsten, e usar isso para diagnosticar a interface do Spark.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Driver, executores e avaliação preguiçosa',
            'Em uma aplicação Spark o driver roda o seu programa e planeja o trabalho; os executores (processos nas máquinas do cluster) executam as tarefas; o gerenciador de cluster (YARN, Kubernetes, etc.) fornece os recursos. As transformações (filter, map, join, groupBy) são preguiçosas: apenas constroem um plano. O trabalho só começa quando uma ação (count, collect, write) é chamada: cada ação dispara um job. Entender isso explica por que um erro em uma transformação só aparece na ação, e por que reexecutar a mesma ação refaz o cálculo, se nada foi persistido (cache).'
          ),
          sl(
            'DAGScheduler: de job a stages e tasks',
            'O plano é um grafo acíclico dirigido (DAG) de operações. O DAGScheduler o corta em stages nas dependências largas (wide), onde há shuffle: cada stage é um trecho de operações estreitas (narrow: filter, map) que podem ser encadeadas sem trocar dados. Cada stage vira um conjunto de tasks, uma por partição de dados: um stage com 8 partições tem 8 tasks, que podem rodar em paralelo conforme os cores disponíveis. O TaskScheduler envia as tasks aos executores. Um stage só começa quando todos os stages dos quais depende terminaram: a barreira do shuffle.'
          ),
          sl(
            'Simulação: cortando o plano em stages',
            'A simulação percorre uma lista de operações marcadas como estreitas ou largas e abre um novo stage a cada operação larga: reduceByKey e join cortam o plano em 3 stages, com 8, 4 e 4 tasks (total 16). Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo.',
            `# Cortar um plano em estagios: operacao 'estreita' continua no estagio; 'larga' (shuffle) abre outro
plano = [('read', 'estreita'), ('filter', 'estreita'), ('map', 'estreita'),
         ('reduceByKey', 'larga'), ('map', 'estreita'), ('join', 'larga'), ('write', 'estreita')]
estagios, atual = [], []
for op, tipo in plano:
    if tipo == 'larga':
        estagios.append(atual)       # fecha o estagio anterior (termina em shuffle write)
        atual = []                   # a nova etapa comeca lendo o shuffle
    atual.append(op)
estagios.append(atual)
for i, e in enumerate(estagios):
    print('estagio', i, e)
particoes = [8, 4, 4]
print('tasks por estagio:', particoes, '| total:', sum(particoes))

# saída (execução real):
# estagio 0 ['read', 'filter', 'map']
# estagio 1 ['reduceByKey', 'map']
# estagio 2 ['join', 'write']
# tasks por estagio: [8, 4, 4] | total: 16`
          ),
          sl(
            'Shuffle e tolerância a falhas',
            'No shuffle, cada task do stage anterior (lado map) escreve seus dados particionados em arquivos no disco local do executor, e as tasks do stage seguinte (lado reduce) buscam as partes que lhes cabem de todos os executores. Por isso o shuffle é caro: serialização, disco, rede. Tolerância a falhas: o Spark guarda a linhagem (lineage), a receita de como cada partição foi calculada; se um executor morre e leva consigo arquivos de shuffle ou partições em cache, o Spark recalcula só o que foi perdido a partir da linhagem, sem reiniciar o job inteiro (um serviço externo de shuffle ou checkpoint pode reduzir esse custo, conforme a documentação).'
          ),
          sl(
            'Tungsten: memória binária e código gerado',
            'Tungsten é o nome do esforço de execução do Spark SQL que ataca o custo de objetos da JVM. Ideias: guardar linhas em formato binário compacto (em vez de objetos Java, que têm cabeçalhos e ponteiros e pressionam o coletor de lixo); gerenciar a memória por conta própria, inclusive fora do heap da JVM (off-heap, se habilitado), com o espaço liberado explicitamente; layouts amigáveis ao cache do processador; e geração de código para fundir operadores (lição de execução vetorizada). O conceito é estável; nomes de configuração e padrões mudam entre versões: consulte a documentação do produto. Exemplo ilustrativo, não executado aqui: df.groupBy("pais").count().explain() mostra o plano físico e os pontos de exchange.',
            `# ilustrativo, nao executado aqui (sintaxe sujeita a mudanca: confira a documentacao)
df = spark.read.parquet("<CAMINHO_DO_LAKE>/vendas")
resumo = df.filter("valor > 0").groupBy("pais").count()   # transformacoes: nada executa
resumo.explain()      # mostra o plano fisico, com o Exchange do groupBy
resumo.write.parquet("<CAMINHO_SAIDA>")                    # acao: dispara o job`
          ),
          sl(
            'Lendo a interface do Spark e cuidado com dados',
            'Na interface web do Spark, procure: quantos stages e tasks; tempo mínimo, mediano e máximo das tasks de um stage (uma task muito acima da mediana indica skew); volume de shuffle read/write; spill para disco; tempo de GC. Esses sinais guiam o ajuste. Privacidade: nomes de colunas, literais de consulta e o plano ficam nos logs de eventos e na interface, que muitas vezes são retidos e acessíveis a muita gente; não coloque dado pessoal em literais, mascare o que for exibido e restrinja o acesso e a retenção desses logs. Credenciais nunca vão em código nem em parâmetros visíveis: use referências a um cofre (<SEGREDO>).'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um job lê dados, aplica filter e map, faz um reduceByKey, depois um map e um join, e grava o resultado. Quantos stages ele terá?', 'a', [
          '3 stages, pois reduceByKey e join são dependências largas que cortam o plano',
          '2 stages, pois só o join cria um novo stage; reduceByKey é tratado como estreito',
          '5 stages, pois cada transformação cria um stage próprio, estreita ou larga',
          '1 stage, pois o Spark funde todo o job em um único laço por partição'
        ], 'Stages abrem a cada shuffle: leitura+filter+map; reduceByKey+map; join+write. Operações estreitas se encadeiam, e reduceByKey também troca dados. Funde-se só entre shuffles.'),
        mcq('q2', 'Uma tabela de entrada tem 200 partições e o stage de leitura roda com 50 cores. Quantas tasks esse stage tem e como são executadas?', 'd', [
          '50 tasks, uma por core, cada uma lendo 4 partições em sequência',
          '200 tasks, todas simultâneas, pois o Spark cria cores adicionais quando faltam',
          '1 task, que lê as 200 partições e divide os dados entre os cores em seguida',
          '200 tasks (uma por partição), executadas em ondas de até 50 em paralelo'
        ], 'Tasks = partições; o paralelismo máximo é o número de cores disponíveis, então 200 tasks em ondas de 50. Não se cria uma task por core nem cores sob demanda.'),
        mcq('q3', 'O que significa dizer que o Spark avalia de forma preguiçosa?', 'b', [
          'O Spark executa as transformações lentamente de propósito para economizar energia dos executores',
          'Transformações só montam um plano; o trabalho é feito quando uma ação é chamada',
          'O Spark ignora transformações que não alteram o resultado final e executa só as que usam o cache',
          'O Spark guarda automaticamente os resultados intermediários em disco para consultar depois'
        ], 'Preguiçoso é planejar primeiro e executar só na ação. Não é lentidão proposital, não se limita ao cache e não persiste tudo automaticamente.'),
        fill('q4', 'Complete: um novo stage começa onde há uma dependência ___ (que exige shuffle).', `# filter, map  -> dependencia estreita (mesmo stage)
# reduceByKey, join -> dependencia ___ (novo stage)`, ['larga', 'wide', 'ampla'], 'Dependências largas exigem redistribuir dados e portanto delimitam stages.'),
        mcq('q5', 'Na interface do Spark, um stage mostra mediana de task de 4 s e máximo de 3 minutos, e o stage inteiro demora 3 minutos. Qual o diagnóstico?', 'c', [
          'Falta de cores: dobrar os cores faria todas as tasks caírem para a mediana',
          'Falha de rede aleatória: reexecutar o job resolveria porque o problema é transitório',
          'Skew: poucas tasks têm muito mais dados, e o stage espera a mais lenta; investigar a chave quente ou a partição desigual',
          'Excesso de partições: reduzir de 200 para 1 faria o job terminar na mediana de 4 s'
        ], 'Uma task muito acima da mediana, e o stage pela barreira acompanha a mais lenta, é típico de skew. Mais cores não aceleram a task enviesada, e 1 partição seria pior.'),
        mcq('q6', 'Um executor morre e leva arquivos de shuffle de um stage já concluído. O que o Spark faz?', 'a', [
          'Recalcula só as partições perdidas pela linhagem, sem reiniciar o job',
          'Cancela o job e exige que o usuário o execute desde o começo',
          'Procura os dados no driver, que guarda cópia de todas as partições',
          'Ignora a perda e segue com os dados que restaram, gerando um resultado parcial'
        ], 'A linhagem permite refazer só o necessário. O driver não guarda cópia dos dados, e resultado parcial violaria a correção.'),
        mcq('q7', 'Qual o principal ganho do formato binário e da memória gerenciada do Tungsten?', 'c', [
          'Eliminar a necessidade de shuffle em joins e agrupamentos',
          'Garantir que os dados não sejam gravados em disco durante a execução',
          'Menos objetos da JVM e menos pressão sobre o GC',
          'Substituir a linhagem como mecanismo de tolerância a falhas'
        ], 'Representar linhas de forma compacta e gerenciar memória reduz objetos e GC. Não elimina shuffle, spill ainda existe e a tolerância a falhas continua baseada em linhagem.'),
        fill('q8', 'Complete: transformações são preguiçosas; só uma ___ (como count ou write) dispara a execução do job.', `df2 = df.filter("valor > 0")   # transformacao: nao executa
df2.count()                    # ___: dispara o job`, ['ação', 'acao', 'action'], 'Ações forçam o cálculo; transformações apenas descrevem o plano.')
      ]
    },
    {
      id: 'bda-11-spark-memoria-serializacao-e-gc',
      title: 'Spark: memória, serialização e GC',
      goal: 'Entender a divisão de memória do executor, spill, serialização e pressão de GC, e diagnosticar executores perdidos e estouros de memória.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Para onde vai a memória de um executor',
            'Cada executor é um processo da JVM com um heap (memória gerenciada pelo coletor de lixo). Conceitualmente o heap se divide em: uma parte reservada para o sistema; a memória unificada, repartida entre execução (buffers de shuffle, joins, ordenações e agregações, que são temporários) e armazenamento (cache de dados persistidos e variáveis de broadcast); e o restante para estruturas do usuário e metadados. A fronteira entre execução e armazenamento é flexível: a execução pode tomar espaço do armazenamento, removendo blocos em cache, mas o armazenamento só avança até um limite protegido. As frações são configuráveis, com padrões que mudam entre versões: confira a documentação.'
          ),
          sl(
            'Cálculo de exemplo',
            'Com um heap de 4.096 MB, uma reserva de 300 MB e 60% da memória restante como unificada, a memória unificada é (4096 - 300) x 0,6, cerca de 2.278 MB; metade dela (1.139 MB) é a faixa protegida do armazenamento, e ficam cerca de 1.518 MB para o usuário e outras estruturas. Valores ilustrativos: o ponto é que a memória útil para execução é bem menor que o heap total, e que o número de cores por executor divide essa execução entre as tasks em paralelo. O código do próximo slide simula o spill de uma ordenação.'
          ),
          sl(
            'Spill: quando a execução não cabe',
            'Quando um shuffle, ordenação ou agregação não cabe na memória de execução, o Spark derrama (spill) dados para o disco, em pedaços ordenados, e depois faz o merge desses pedaços. Funciona e evita falha, mas custa I/O e serialização, e aparece na interface como "spill (memory/disk)". Remédios: mais partições (cada task processa menos dados), mais memória por task (menos cores por executor ou heap maior), reduzir colunas e linhas antes do shuffle. A simulação ordena 20 números com capacidade de 6 por vez: 4 corridas ordenadas (spills) e um merge final. Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo.',
            `import heapq, random
random.seed(1)
# 1) divisao de memoria (modelo ilustrativo; fracoes sao configuraveis)
heap_mb = 4096
reservada = 300
unificada = (heap_mb - reservada) * 0.6
armazenamento_min = unificada * 0.5
print('memoria unificada (MB):', round(unificada), '| armazenamento protegido (MB):', round(armazenamento_min))
print('restante para usuario/estruturas:', round(heap_mb - reservada - unificada), 'MB')

# 2) spill: ordenar mais dados do que cabe na "memoria" usando corridas ordenadas em disco simulado
dados = [random.randrange(1000) for _ in range(20)]
CAP = 6
corridas = []
for i in range(0, len(dados), CAP):
    corridas.append(sorted(dados[i:i + CAP]))     # cada corrida seria gravada em disco (spill)
print('corridas (spills):', len(corridas), corridas)
final = list(heapq.merge(*corridas))              # merge das corridas ordenadas
print('ordenado:', final == sorted(dados))

# saída (execução real):
# memoria unificada (MB): 2278 | armazenamento protegido (MB): 1139
# restante para usuario/estruturas: 1518 MB
# corridas (spills): 4 [[64, 137, 582, 782, 821, 867], [120, 261, 460, 483, 507, 779], [96, 214, 388, 499, 667, 807], [29, 914]]
# ordenado: True`
          ),
          sl(
            'Serialização',
            'Serializar é transformar um objeto em bytes para enviar pela rede (shuffle, broadcast), guardar em disco ou em cache serializado; desserializar é o caminho inverso. A serialização padrão de objetos Java é flexível, mas lenta e volumosa; serializadores mais compactos, como o Kryo, são mais rápidos e ocupam menos espaço, em troca de exigir o registro das classes usadas (conforme a documentação do produto). Com DataFrames e Spark SQL, as linhas já ficam em formato binário interno (Tungsten) e isso reduz o custo de serializar. UDFs em Python adicionam outro custo: os dados cruzam a fronteira entre a JVM e o processo Python, o que também significa serialização.'
          ),
          sl(
            'Pressão de GC',
            'O coletor de lixo (GC) da JVM pausa a aplicação para limpar objetos. Muitos objetos pequenos vivos por muito tempo (por exemplo, milhões de objetos Java por linha em cache não serializado) deixam o GC lento, com pausas longas. Sintomas: coluna "GC time" alta na interface, tasks lentas sem I/O, e executores marcados como perdidos porque a pausa impediu o heartbeat (lembre do lease da lição de coordenação). Remédios: usar DataFrames (menos objetos), cache serializado, reduzir cores por executor para diminuir a competição, ajustar o tamanho do heap e do coletor, e filtrar cedo. Executores gigantescos aumentam a pausa: mais executores menores costumam equilibrar.'
          ),
          sl(
            'Diagnóstico e segurança',
            'Roteiro: (1) erro de memória no driver geralmente é um collect/toPandas grande demais ou um broadcast enorme: traga menos dados, escreva em arquivo; (2) erro de memória em executor: partições grandes, skew ou join mal dimensionado: mais partições, tratar o skew; (3) executores perdidos: olhe GC e a memória do contêiner (a JVM usa também memória fora do heap, e a soma pode passar do limite do contêiner e ser encerrada pelo orquestrador); (4) spill alto: ajuste partições e memória. Segurança: spill, shuffle e dumps de heap contêm dados em claro (inclusive pessoais): ative a criptografia de dados em disco local quando houver dado pessoal (conforme a documentação do produto), limite o acesso a diretórios temporários e apague dumps após a análise.'
          )
        ]
      },
      questions: [
        mcq('q1', 'A interface do Spark mostra spill de vários GB para disco em um stage de ordenação, e o stage está lento. Qual medida ataca a causa?', 'a', [
          'Aumentar o número de partições (ou a memória por task), para que cada task ordene menos dados na memória',
          'Reduzir o número de partições para 1, de modo que a ordenação aconteça em um só lugar',
          'Aumentar o fator de replicação do armazenamento, o que reduz o uso da memória de execução',
          'Trocar o formato de saída para texto, que dispensa a memória de execução da ordenação'
        ], 'Spill ocorre quando os dados da task não cabem na memória; dividir em mais partições ou dar mais memória por task reduz isso. Uma única partição piora, replicação não influencia a execução e o formato de saída não elimina a ordenação.'),
        mcq('q2', 'Executores são marcados como perdidos periodicamente, e a coluna de GC mostra tempos longos. Qual a explicação mais provável?', 'd', [
          'O orquestrador de cluster remove executores que usam mais de 50% da CPU',
          'O formato Parquet derruba o executor quando o arquivo tem mais de 128 MB',
          'O driver encerra executores sem tasks a cada 10 minutos, independentemente do GC',
          'Pausas longas de GC impedem heartbeats, e o driver dá o executor por perdido'
        ], 'Um processo pausado pelo GC não responde ao heartbeat; o driver o declara perdido. Os outros motivos não correspondem a regras reais nesse cenário.'),
        mcq('q3', 'Qual a diferença prática entre a serialização padrão de objetos Java e um serializador compacto como o Kryo?', 'a', [
          'Kryo costuma ser mais rápido e gerar bytes menores, exigindo registrar classes e seguir a documentação do produto',
          'Kryo guarda os objetos sem serializar, mantendo-os na JVM em todos os nós',
          'A serialização Java é mais compacta, mas só funciona em shuffle, não em cache',
          'Kryo substitui o coletor de lixo e elimina as pausas durante a serialização'
        ], 'Serializadores compactos economizam tempo e espaço nos shuffles e caches. Kryo continua serializando, não é mais compacta a serialização Java e não substitui o GC.'),
        fill('q4', 'Complete: quando a execução não cabe na memória, os dados são derramados em disco, o que se chama ___.', `# execucao > memoria disponivel -> gravar pedacos ordenados no disco: ___`, ['spill', 'spilling'], 'Spill é o derramamento para o disco quando a memória de execução não basta.'),
        mcq('q5', 'A execução precisa de mais memória e o armazenamento tem blocos em cache. O que acontece no modelo de memória unificada?', 'd', [
          'O armazenamento tem prioridade absoluta e a execução faz spill imediatamente',
          'O Spark encerra o executor e inicia outro com um heap maior automaticamente',
          'Os blocos em cache são movidos para o driver, que libera espaço no executor',
          'A execução pode tomar espaço do cache, só até o limite protegido'
        ], 'Execução e armazenamento compartilham a memória unificada: a execução pode invadir o cache até o limite protegido. Não há prioridade absoluta, redimensionamento automático nem migração para o driver.'),
        mcq('q6', 'Um job termina com erro de memória no driver logo após um collect() sobre o resultado de um join. Qual a correção mais adequada?', 'b', [
          'Aumentar o número de executores, pois o collect é distribuído entre eles',
          'Não trazer tudo ao driver: agregar, usar limit ou gravar em arquivo distribuído',
          'Trocar o serializador para Kryo, que impede o collect de usar a memória do driver',
          'Reduzir as partições do join para 1, de modo que o resultado caiba no executor'
        ], 'collect() leva tudo ao driver, que é um único processo. Mais executores não ajudam, Kryo não evita isso e 1 partição não elimina a carga do driver.'),
        mcq('q7', 'Um cluster usa executores com 32 cores e heap enorme, e sofre pausas longas de GC. Qual ajuste costuma ajudar?', 'b', [
          'Aumentar ainda mais o heap de cada executor e o número de cores por executor',
          'Usar executores menores, reduzindo a competição por memória e o trabalho do GC',
          'Desativar o coletor de lixo para que a aplicação não pare durante o processamento',
          'Aumentar o fator de replicação do cache para que o GC limpe menos objetos'
        ], 'Heaps gigantes ampliam pausas e muitos cores competem por memória. Desativar o GC não é possível na JVM e replicação do cache não reduz o trabalho de limpeza.'),
        fill('q8', 'Complete: transformar objetos em bytes para enviar pela rede ou guardar em disco chama-se ___.', `bytes = ___(objeto)   # ida (e a volta e a desserializacao)`, ['serialização', 'serializacao', 'serialization', 'serializar'], 'Serialização é a conversão de objetos em bytes e é um custo central de shuffles e caches.')
      ]
    },
    {
      id: 'bda-12-spark-skew-e-aqe',
      title: 'Spark: skew, AQE e salting',
      goal: 'Diagnosticar skew, entender o que a execução adaptativa (AQE) faz em tempo de execução e aplicar salting quando necessário.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Skew: a partição que atrasa todo mundo',
            'Skew é a distribuição desigual de dados entre partições. Em um shuffle por hash, todas as linhas com a mesma chave vão para a mesma partição; se uma chave é muito mais frequente que as demais (um cliente enorme, um valor padrão como "desconhecido", ou NULL), uma task recebe volumes gigantes enquanto as outras terminam rápido. Como o estágio só termina quando a última task acaba, a mais lenta define o tempo total. Sinais: na interface, o máximo de tempo/dados de task muito acima da mediana, spill concentrado em poucas tasks e executores ociosos esperando.'
          ),
          sl(
            'AQE: reotimizar com estatísticas reais',
            'A execução adaptativa de consultas (AQE, em inglês Adaptive Query Execution) decide partes do plano DURANTE a execução, usando o tamanho real dos dados dos estágios de shuffle já concluídos. Três ações típicas: (1) juntar partições pequenas pós-shuffle (coalesce), evitando milhares de tasks minúsculas; (2) dividir partições enviesadas em joins (skew join), repartindo a partição grande em pedaços processados por várias tasks; (3) trocar o algoritmo de join, por exemplo passando para broadcast quando, na prática, um lado ficou pequeno depois dos filtros. Funcionalidades, padrões e limites mudam entre versões: confira a documentação do produto na versão em uso.'
          ),
          sl(
            'Ilustrativo: habilitando e observando a AQE',
            'O código abaixo é ILUSTRATIVO, não executado aqui, e os nomes de configuração podem mudar entre versões: confira a documentação. Ele mostra a ideia de ligar a execução adaptativa e seus três recursos e de olhar o plano final, que na interface aparece como "AdaptiveSparkPlan". Lembre-se de que a AQE precisa materializar os estágios de shuffle para ver tamanhos reais, e que não resolve todos os casos de skew (por exemplo, uma agregação sobre uma única chave quente).',
            `# ilustrativo, nao executado aqui (confira os nomes na documentacao da versao em uso)
spark.conf.set("spark.sql.adaptive.enabled", "true")
spark.conf.set("spark.sql.adaptive.coalescePartitions.enabled", "true")
spark.conf.set("spark.sql.adaptive.skewJoin.enabled", "true")
resultado = fatos.join(dim, "cliente_id")
resultado.explain()      # procure AdaptiveSparkPlan no plano`
          ),
          sl(
            'Salting: espalhar a chave quente na mão',
            'Quando a AQE não resolve (agregações em chave quente, ou joins que ela não cobre), usa-se salting: acrescentar um sufixo aleatório (o sal) à chave para espalhá-la em várias partições. Na agregação são duas etapas: (1) agregar por chave+sal, que distribui a chave quente em N partições; (2) remover o sal e somar os parciais. A simulação executada mostra o efeito: com a chave "quente" respondendo por 80% dos eventos, a maior partição tinha 84 de 100 linhas; com sal de 4 valores a maior cai para 47, e o total da chave quente continua 80. Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo.',
            `import zlib, random
from collections import Counter
random.seed(3)
NP = 4
eventos = ['quente'] * 80 + [f'k{i}' for i in range(20)]
h = lambda k: zlib.crc32(k.encode()) % NP
print('sem salting:', sorted(Counter(h(k) for k in eventos).values(), reverse=True))
SALT = 4
salgados = [f'{k}#{random.randrange(SALT)}' for k in eventos]
print('com salting:', sorted(Counter(h(k) for k in salgados).values(), reverse=True))
parcial = Counter(salgados)                       # etapa 1: agrega por chave+sal
final = Counter()
for k, n in parcial.items():
    final[k.split('#')[0]] += n                   # etapa 2: remove o sal
print('total quente:', final['quente'], '(igual ao original: 80)')
# AQE: juntar particoes pequenas ate um alvo
tamanhos = [3, 2, 40, 1, 2, 3, 2, 30]
alvo = 40
res, atual = [], []
for t in tamanhos:
    if atual and sum(atual) + t > alvo:
        res.append(atual)
        atual = []
    atual.append(t)
res.append(atual)
print('antes:', len(tamanhos), 'particoes; depois:', len(res), res)

# saída (execução real):
# sem salting: [84, 6, 6, 4]
# com salting: [47, 43, 6, 4]
# total quente: 80 (igual ao original: 80)
# antes: 8 particoes; depois: 3 [[3, 2], [40], [1, 2, 3, 2, 30]]`
          ),
          sl(
            'Salting em joins e alternativas',
            'Em um join, o sal é aplicado à chave do lado grande e enviesado (aleatório de 0 a N-1), e o lado pequeno é REPLICADO N vezes, uma cópia para cada valor de sal, para que cada combinação encontre seu par. Custo: o lado pequeno cresce N vezes, então N deve ser modesto. Alternativas: isolar as chaves quentes (tratá-las em um join separado, com broadcast, e as demais no join normal); tratar NULL (chaves nulas não casam em joins de igualdade e causam skew, filtre ou substitua antes); pré-agregar para reduzir linhas antes do shuffle; e simplesmente aumentar as partições quando o problema é volume geral.'
          ),
          sl(
            'A escolha, em ordem',
            'Ordem sugerida diante de uma task lenta: (1) confirmar que é skew, olhando a distribuição de tamanho das tasks e as chaves mais frequentes; (2) tratar o óbvio: filtrar NULLs e valores padrão, pré-agregar; (3) usar a AQE e verificar se o plano mudou; (4) se persistir, aplicar salting ou isolar a chave quente; (5) medir de novo. Erros comuns: sal grande demais (replica demais o lado pequeno), esquecer de remover o sal antes da segunda etapa (resultado errado, com várias linhas por chave), e salgar uma agregação não combinável. Cada etapa tem custo: não otimize às cegas.'
          ),
          sl(
            'Privacidade ao investigar skew',
            'Para achar a chave quente, é comum listar as chaves mais frequentes. Se a chave for um identificador pessoal (CPF, e-mail, id de cliente), esse relatório é dado pessoal: faça a análise em ambiente com acesso controlado, use um identificador pseudonimizado (HMAC com chave secreta <CHAVE>) ou mostre só contagens agregadas por faixa, e não cole essas listas em tickets, chats ou logs. Lembre também que pseudonimizar não é anonimizar: quem tem a chave, ou pode cruzar com outra base, ainda pode reidentificar. Prefira investigar a distribuição (quantas chaves têm mais de N linhas) a expor as chaves em si.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Na simulação sem salting, a distribuição de linhas por partição foi [84, 6, 6, 4]. Como o tempo do estágio é afetado?', 'd', [
          'Fica proporcional à média (25 linhas), pois as tasks rodam em paralelo e se compensam',
          'Fica determinado pela menor partição, já que ela libera o executor para as demais',
          'Não é afetado, desde que o número de partições seja igual ao número de cores',
          'Acompanha a partição de 84 linhas, pois o estágio só acaba com a última task'
        ], 'A barreira do estágio faz o tempo seguir a task mais lenta. A média não vale porque não há compensação entre tasks, a menor partição não limita nada e igualar partições a cores não corrige o desequilíbrio dos dados.'),
        mcq('q2', 'Depois de um filtro, um dos lados do join ficou pequeno, embora o plano inicial previsse sort-merge. Qual recurso da AQE muda isso?', 'b', [
          'A divisão de partições enviesadas, que reparte a partição grande em pedaços',
          'Troca de join em runtime, passando para broadcast ao ver o tamanho real',
          'O coalesce de partições, que junta partições pequenas após o shuffle',
          'A reordenação das colunas, que escolhe a coluna de menor tamanho como chave'
        ], 'Quando as estatísticas reais mostram um lado pequeno, o plano pode usar broadcast. A divisão de skew e o coalesce tratam outros problemas, e reordenar colunas não existe como recurso.'),
        mcq('q3', 'Uma agregação por cliente_id está lenta porque 30% das linhas têm cliente_id NULL. Qual a abordagem mais adequada?', 'a', [
          'Tratar os NULLs antes (filtrar, separar ou atribuir uma chave dedicada com sal), pois todos caem na mesma partição do shuffle',
          'Aumentar o fator de replicação da tabela, o que distribui os NULLs entre os nós',
          'Trocar o formato para CSV, que não envia os valores nulos ao shuffle',
          'Ligar o broadcast na tabela de fatos, de modo que cada executor receba uma cópia'
        ], 'NULL é uma chave como outra no agrupamento e vai toda para uma partição. Replicação de armazenamento não afeta o shuffle, CSV não muda isso e broadcast da tabela grande é inviável.'),
        fill('q4', 'Complete: em chave_salgada = chave + "#" + número_aleatório, o sufixo "#N" é chamado de ___.', `chave_salgada = chave + "#" + str(random.randrange(4))   # o sufixo e o ___`, ['sal', 'salt'], 'O sal é o sufixo aleatório que espalha uma chave quente em várias partições.'),
        mcq('q5', 'Uma equipe aplicou salting em uma agregação, mas o resultado final ficou com várias linhas por cliente. O que provavelmente esqueceram?', 'c', [
          'Aumentar o número de valores de sal, o que combina as linhas duplicadas',
          'Ativar a AQE, que remove o sal automaticamente ao final da consulta',
          'A segunda etapa, que remove o sal e soma os parciais por chave original',
          'Converter a chave para inteiro, o que impede a divisão em partes diferentes'
        ], 'Após agregar por chave+sal, é preciso remover o sal e somar de novo. Mais sal piora, a AQE não conhece o sal e o tipo da chave não resolve.'),
        mcq('q6', 'Qual o custo do salting em um join, ao replicar o lado pequeno N vezes?', 'b', [
          'O lado grande passa a ter N vezes mais linhas, pois cada linha recebe N sais ao mesmo tempo',
          'O lado pequeno passa a ter N vezes mais linhas, então N deve ser modesto',
          'Custo zero, pois a replicação é feita em memória, sem passar pelo shuffle',
          'O join passa a retornar N vezes mais linhas no resultado final'
        ], 'Cada valor de sal exige uma cópia do lado pequeno; o lado grande recebe um sal só por linha. O custo existe, e o resultado correto não é multiplicado porque cada linha grande casa com uma única cópia.'),
        mcq('q7', 'Para investigar a chave quente, um engenheiro cola no chat a lista dos 100 CPFs mais frequentes da tabela de clientes. Qual é o problema e a prática melhor?', 'c', [
          'Não há problema, pois CPFs repetidos muitas vezes deixam de ser dados pessoais por serem comuns',
          'O problema é só de formato; basta remover os pontos e hífens para anonimizar',
          'Expõe dado pessoal; analisar a distribuição por faixas ou usar identificadores pseudonimizados com acesso controlado',
          'O problema é de desempenho; a lista deveria ser gerada com collect() em vez de agregação'
        ], 'CPFs identificam pessoas, mesmo se frequentes; devem ser tratados com minimização e acesso restrito. Remover pontuação não anonimiza e o collect não tem relação com privacidade.'),
        fill('q8', 'Complete: a AQE junta partições pequenas após o shuffle, operação chamada coalesce de ___ pequenas.', `# AQE: coalesce de ___ pequenas (evita milhares de tasks minusculas)`, ['partições', 'particoes', 'partitions', 'partição', 'particao'], 'O coalesce de partições reduz o número de tasks após o shuffle ao juntar partições pequenas.')
      ]
    },
    {
      id: 'bda-13-flink-estado-e-checkpoints',
      title: 'Flink: estado e checkpoints',
      goal: 'Entender estado gerenciado, barreiras de checkpoint (estilo Chandy-Lamport) e a recuperação com rewind da fonte, e operar checkpoints com segurança.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Estado: a memória do streaming',
            'Um job de streaming que conta eventos por usuário precisa lembrar contagens entre eventos: isso é estado. No Flink o estado é gerenciado pelo framework: o estado chaveado (keyed state) é particionado por chave (cada chave tem seu valor, por exemplo a contagem do usuário) e fica no operador que processa aquela chave; o estado de operador (operator state) pertence ao operador inteiro, como os offsets de uma fonte. O estado pode viver na memória ou em um banco embutido em disco (para estados maiores que a memória). Como o estado é a "verdade" do job, perdê-lo numa falha significaria resultados errados: daí o checkpoint.'
          ),
          sl(
            'Checkpoint: um retrato consistente do job inteiro',
            'O checkpoint é um snapshot periódico e consistente de TODO o estado do job mais as posições de leitura das fontes (offsets), gravado em armazenamento durável. O desafio: o job é distribuído e os dados continuam fluindo; como tirar um retrato coerente sem parar tudo? A resposta é inspirada no algoritmo de snapshot de Chandy-Lamport: o coordenador injeta nas fontes uma barreira, marcador especial numérico (checkpoint N) que flui junto com os dados. Tudo que vem antes da barreira pertence ao checkpoint N; o que vem depois, ao seguinte.'
          ),
          sl(
            'Como a barreira atravessa o grafo',
            'A fonte, ao receber a barreira, registra seu offset e a repassa. Um operador com várias entradas espera a barreira N chegar em TODAS elas (alinhamento: enquanto isso, processa as entradas que já a entregaram só depois, para não misturar dados de antes e depois). Ao alinhar, grava o snapshot do seu estado e repassa a barreira. Quando todos os operadores e sinks confirmam, o checkpoint N está completo. Detalhe operacional: com contrapressão (backpressure), as barreiras ficam presas atrás de dados e os checkpoints demoram ou expiram; existem variantes não alinhadas para esse caso (conforme a documentação do produto na versão em uso).'
          ),
          sl(
            'Simulação: checkpoint, falha e recuperação',
            'A simulação processa 8 eventos fictícios contando por chave. Tira um checkpoint após 4 eventos (guardando offset e estado), processa mais 2, "falha" (perde o que estava em memória) e recupera: restaura o estado E volta a fonte ao offset 4, reprocessando. O resultado final é idêntico ao da execução sem falhas. Na segunda parte, restaurar só o estado sem voltar a fonte perde eventos, mostrando por que estado e offset precisam ser gravados juntos. Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo.',
            `import copy
eventos = [('a', 1), ('b', 1), ('a', 1), ('c', 1), ('a', 1), ('b', 1), ('a', 1), ('c', 1)]

class Job:
    def __init__(self):
        self.offset, self.estado, self.ckpt = 0, {}, None
    def processar(self, n):
        while self.offset < len(eventos) and n > 0:
            k, v = eventos[self.offset]
            self.estado[k] = self.estado.get(k, 0) + v
            self.offset += 1
            n -= 1
    def barreira(self):    # snapshot atomico de (offset da fonte, estado do operador)
        self.ckpt = copy.deepcopy((self.offset, self.estado))
        print('checkpoint:', self.ckpt)
    def recuperar(self):
        self.offset, self.estado = copy.deepcopy(self.ckpt)
        print('restaurado para offset', self.offset, self.estado)

ref = Job()
ref.processar(99)
j = Job()
j.processar(4)
j.barreira()
j.processar(2)
print('antes da falha: offset', j.offset, j.estado)
j.recuperar()                    # falha: perde o estado em memoria
j.processar(99)
print('final:', j.estado, '| igual ao sem falha:', j.estado == ref.estado)
# restaurar so o estado, sem voltar a fonte: erro
j2 = Job()
j2.processar(4)
j2.barreira()
j2.processar(2)
j2.estado = copy.deepcopy(j2.ckpt[1])      # offset segue em 6
j2.processar(99)
print('so estado restaurado:', j2.estado, '(perdeu eventos)')

# saída (execução real):
# checkpoint: (4, {'a': 2, 'b': 1, 'c': 1})
# antes da falha: offset 6 {'a': 3, 'b': 2, 'c': 1}
# restaurado para offset 4 {'a': 2, 'b': 1, 'c': 1}
# final: {'a': 4, 'b': 2, 'c': 2} | igual ao sem falha: True
# checkpoint: (4, {'a': 2, 'b': 1, 'c': 1})
# so estado restaurado: {'a': 3, 'b': 1, 'c': 2} (perdeu eventos)`
          ),
          sl(
            'Recuperação, checkpoint versus savepoint',
            'Na falha, o job é reiniciado a partir do último checkpoint completo: cada operador restaura seu estado, as fontes voltam aos offsets gravados e os dados posteriores são reprocessados (por isso a fonte precisa ser reexecutável, como um log de mensagens). Isso dá consistência EXACTLY-ONCE do estado interno: o estado reflete cada evento uma única vez. Efeitos externos (gravar em banco, enviar mensagem) podem se repetir no reprocessamento, e é o tema da próxima lição. Checkpoints são automáticos e geridos pelo framework para recuperação; savepoints são snapshots disparados pelo operador, para atualizar versão do job, mudar paralelismo ou migrar, e têm retenção sob controle de quem os cria.'
          ),
          sl(
            'Operação, retenção e segurança',
            'Intervalo de checkpoint: curto significa menos reprocessamento e recuperação mais rápida, porém mais sobrecarga de I/O e de latência; longo significa o contrário. Estados que crescem sem limite (uma entrada por usuário, para sempre) estouram armazenamento e deixam checkpoints lentos: defina TTL (tempo de vida) do estado para expirar chaves inativas, o que também é retenção de dados pessoais: estado por usuário é dado pessoal e deve seguir a finalidade e o prazo definidos. Segurança: o armazenamento dos checkpoints e savepoints contém cópias do estado, então aplique criptografia em repouso, controle de acesso e política de remoção; não grave segredos no estado, e restrinja quem pode restaurar um savepoint antigo, pois ele ressuscita dados que podem já ter sido eliminados.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Na simulação, o job restaura só o estado do checkpoint, mas a fonte continua no offset 6. O que acontece com os eventos entre os offsets 4 e 6?', 'd', [
          'São reprocessados automaticamente, pois o estado restaurado guarda uma cópia dos dados brutos',
          'São contados duas vezes, pois o estado restaurado já inclui esses eventos',
          'Nada acontece, porque o estado de cada chave é recalculado do zero ao final do job',
          'São perdidos: a fonte não os reenvia e o resultado final fica incorreto'
        ], 'O estado restaurado corresponde ao offset 4; sem voltar a fonte, os eventos 4 a 5 jamais são reaplicados. O estado não guarda dados brutos nem os duplica, e não é recalculado do zero.'),
        mcq('q2', 'Qual a função da barreira de checkpoint?', 'b', [
          'Parar todos os operadores até que os dados em trânsito sejam gravados em disco',
          'Marcar o corte do fluxo entre o checkpoint N e o resto, sem parar o job',
          'Criptografar os dados que passam pelo grafo e impedir a leitura por outros operadores',
          'Distribuir as chaves entre os operadores de forma equilibrada em cada checkpoint'
        ], 'A barreira flui com os dados e delimita o checkpoint, dispensando a parada global. Não é parada, criptografia nem balanceamento de chaves.'),
        mcq('q3', 'Um operador com duas entradas recebe a barreira N de uma delas e continua recebendo dados da outra. O que faz o alinhamento?', 'a', [
          'Segura os dados da entrada que já entregou a barreira até a outra entregar a sua, mantendo a fronteira do checkpoint consistente',
          'Descarta os dados da entrada atrasada para não esperar pela barreira dela',
          'Grava o snapshot imediatamente e ignora a barreira que ainda não chegou',
          'Duplica os dados das duas entradas para que ambas compartilhem o mesmo estado'
        ], 'Sem alinhar, dados pós-barreira de uma entrada se misturariam a dados pré-barreira de outra, quebrando a consistência. Descartar, ignorar e duplicar não preservam o corte.'),
        fill('q4', 'Complete: o snapshot do checkpoint guarda o estado dos operadores e o ___ (posição de leitura) da fonte.', `checkpoint = (___, estado)   # posicao de leitura da fonte + estado`, ['offset', 'offsets', 'posição', 'posicao'], 'Guardar o offset junto com o estado permite reprocessar exatamente o que veio depois do checkpoint.'),
        mcq('q5', 'Um job sobe o intervalo de checkpoint de 10 segundos para 30 minutos. Qual consequência é esperada?', 'd', [
          'Recuperação mais rápida, porque cada checkpoint contém mais estado e dispensa reprocessamento',
          'Perda de dados na falha, pois eventos entre checkpoints deixam de ser entregues',
          'Sem efeito, desde que o estado caiba em memória do operador',
          'Menos sobrecarga normal, mas recuperação mais lenta por haver mais a reprocessar'
        ], 'Intervalo maior reduz o custo corrente e aumenta o trabalho refeito após falha. Os eventos não são perdidos (a fonte é reprocessada), e o intervalo influencia a recuperação independentemente do tamanho do estado.'),
        mcq('q6', 'O estado de um job guarda uma entrada por usuário e cresce sem parar; os checkpoints demoram cada vez mais. Qual o ajuste adequado?', 'b', [
          'Desativar os checkpoints, pois estados grandes tornam o snapshot inviável',
          'Definir TTL do estado para expirar usuários inativos, controlando o tamanho e respeitando a retenção do dado pessoal',
          'Aumentar a frequência dos checkpoints para que cada um grave menos dados',
          'Duplicar o estado em memória, o que acelera a gravação do checkpoint'
        ], 'TTL limita o crescimento e a retenção. Sem checkpoints a recuperação perde consistência; checkpoints mais frequentes sobrecarregam; duplicar o estado só consome mais memória.'),
        mcq('q7', 'Qual a diferença entre checkpoint e savepoint?', 'c', [
          'Checkpoints guardam só offsets, enquanto savepoints guardam só estado',
          'Savepoints são gerados automaticamente a cada barreira, e checkpoints só manualmente',
          'Checkpoints são automáticos; savepoints são manuais, para atualizar ou migrar',
          'Checkpoints servem para auditoria, e savepoints, para limpar o estado expirado'
        ], 'Ambos são snapshots de estado, mas com propósito e gatilho diferentes. Checkpoints guardam estado e offsets, e savepoints são manuais; nenhum é de auditoria nem de limpeza.'),
        fill('q8', 'Complete: as ___ de checkpoint viajam junto com os dados pelo grafo do job e delimitam cada snapshot.', `# a fonte injeta uma ___ numerada (checkpoint N) no fluxo de dados`, ['barreiras', 'barreira', 'barriers', 'barrier'], 'As barreiras são os marcadores que fluem com os dados e delimitam o checkpoint.')
      ]
    },
    {
      id: 'bda-14-exactly-once-ponta-a-ponta',
      title: 'Exactly-once ponta a ponta',
      goal: 'Compor fonte reexecutável, estado com checkpoint e sinks idempotentes ou transacionais para obter efeito exactly-once, e conhecer seus limites.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'O que "exactly-once" realmente promete',
            'Em um pipeline há três etapas: fonte, processamento e sink (destino). Falhas obrigam a reprocessar, e reprocessar repete efeitos. "Exactly-once" ponta a ponta quer dizer que o EFEITO observável no destino acontece uma vez, mesmo que o processamento ocorra mais de uma vez internamente. Não é mágica: é composição de três peças. (1) Fonte reexecutável, que permite voltar a ler a partir de um offset. (2) Estado com checkpoint consistente, como na lição anterior. (3) Sink idempotente ou transacional. Se uma peça falha, a garantia vira, no melhor caso, at-least-once, com duplicados.'
          ),
          sl(
            'Sink idempotente',
            'Uma operação é idempotente se repetir produz o mesmo resultado que fazer uma vez. Um INSERT sem chave (append) NÃO é: o replay cria duplicados. Um upsert por chave (grava ou sobrescreve a linha daquela chave) é idempotente: reprocessar o evento p2 reescreve a mesma linha. A chave precisa ser DETERMINÍSTICA, derivada do próprio evento (o id do pedido, ou fonte+partição+offset): chaves geradas no momento da gravação (um UUID novo, um timestamp de agora) mudam a cada tentativa e anulam a idempotência. Limites: serve quando o resultado é sobrescrever estado, e não para efeitos cumulativos como "somar 10 ao saldo".'
          ),
          sl(
            'Sink transacional: commit em duas fases',
            'Quando o destino suporta transações, usa-se um commit em duas fases ligado ao checkpoint. Fase 1 (pre-commit): ao chegar a barreira, o sink conclui o que escreveu em uma área de staging ou transação aberta, ainda INVISÍVEL para os leitores. Fase 2 (commit): quando o checkpoint N é confirmado como completo por todos, torna visível o trabalho daquele checkpoint. Se houver falha antes da conclusão do checkpoint, aborta-se o que estava pendente e se reprocessa. Se a falha ocorrer entre o pre-commit e o commit, na recuperação o sink recebe do checkpoint restaurado os identificadores das transações pré-confirmadas e as efetiva, sem duplicar. O checkpoint é o coordenador da decisão.'
          ),
          sl(
            'Simulação: append, upsert, 2PC e deduplicação',
            'A simulação executada mostra: append puro com replay gera 5 linhas para 3 eventos; upsert por chave mantém 3; um sink com staging só mostra os dados depois do commit e some com o abort; e a deduplicação por id de evento remove os repetidos. Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo.',
            `eventos = [('p1', 10), ('p2', 20), ('p3', 30)]
# 1) sink nao idempotente + replay -> duplicado
saldo = []
for e in eventos:
    saldo.append(e)
for e in eventos[1:]:
    saldo.append(e)      # replay apos falha (at-least-once)
print('append puro:', len(saldo), 'linhas')
# 2) sink idempotente: upsert por chave
tab = {}
for e in eventos + eventos[1:]:
    tab[e[0]] = e[1]
print('upsert por chave:', len(tab), 'linhas')

# 3) 2PC: pre-commit em area de staging; commit so quando o checkpoint fecha
class SinkTx:
    def __init__(self):
        self.visivel, self.staging, self.pronto = [], [], []
    def escrever(self, e):
        self.staging.append(e)
    def pre_commit(self):
        self.pronto = list(self.staging)
        self.staging = []
    def commit(self):
        self.visivel += self.pronto
        self.pronto = []
    def abort(self):
        self.staging, self.pronto = [], []

s = SinkTx()
s.escrever(eventos[0])
s.escrever(eventos[1])
s.pre_commit()
print('apos pre-commit visivel:', s.visivel)
s.commit()
print('apos commit visivel:', s.visivel)
s.escrever(eventos[2])
s.abort()                 # falha antes do checkpoint
print('apos abort visivel:', s.visivel)
# 4) deduplicacao por id
vistos, saida = set(), []
for e in eventos + eventos + [('p4', 40)]:
    if e[0] in vistos:
        continue
    vistos.add(e[0])
    saida.append(e)
print('dedup:', [x[0] for x in saida])

# saída (execução real):
# append puro: 5 linhas
# upsert por chave: 3 linhas
# apos pre-commit visivel: []
# apos commit visivel: [('p1', 10), ('p2', 20)]
# apos abort visivel: [('p1', 10), ('p2', 20)]
# dedup: ['p1', 'p2', 'p3', 'p4']`
          ),
          sl(
            'Deduplicação e seus limites',
            'Quando o sink não é idempotente nem transacional, deduplica-se por um identificador único do evento: guarda-se o conjunto de ids já vistos e descartam-se repetições. Cuidados: o conjunto de ids cresce, então se usa uma janela ou TTL (ids antigos expiram); uma duplicata que chega depois da janela passa. Escolha a janela pelo maior atraso de reentrega esperado. Também há custo de estado e de consulta por evento. Efeitos externos que não são transacionais, como enviar um e-mail ou chamar uma API de terceiros, são na prática at-least-once: use uma chave de idempotência (idempotency key) enviada ao serviço, quando ele aceita, para que o repetido seja ignorado.'
          ),
          sl(
            'Latência, isolamento e privacidade',
            'Custos: com 2PC, o dado só fica visível após o checkpoint completar, então a latência fim a fim passa a depender do intervalo de checkpoint. Consumidores do destino devem ler apenas dados confirmados (isolamento "read committed", conforme o produto); se leem o staging, enxergam dados que podem ser abortados. Transações pendentes têm timeout: se a recuperação demorar mais que ele, o destino pode abortá-las e perder dados. Privacidade: ids de deduplicação e chaves de idempotência não devem conter dado pessoal bruto (use ids técnicos ou HMAC com <CHAVE>); o estado de deduplicação tem retenção e finalidade; e reprocessar a partir de um log antigo pode ressuscitar registros já eliminados, então alinhe a retenção do log com os pedidos de eliminação.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um pipeline com fonte reexecutável e estado com checkpoint grava em uma tabela com INSERT simples, sem chave. Após uma falha e recuperação, aparecem linhas duplicadas. Qual o diagnóstico?', 'd', [
          'O estado do checkpoint foi corrompido, e o job reprocessou eventos que não deveriam ser lidos',
          'A fonte entregou o mesmo evento duas vezes por erro; trocar a fonte resolveria',
          'O checkpoint é tirado cedo demais; aumentar o intervalo evita o replay após a falha',
          'O sink não é idempotente nem transacional: o replay após o checkpoint reescreve eventos já gravados, gerando duplicados'
        ], 'O estado interno ficou correto, mas o efeito externo foi repetido no reprocessamento. Não é corrupção, o replay é esperado e intervalo maior aumenta o replay.'),
        mcq('q2', 'Qual escolha de chave torna o upsert realmente idempotente?', 'a', [
          'O id do pedido, igual a cada reprocessamento',
          'Gerar um UUID novo a cada gravação para evitar colisões entre tentativas',
          'Usar o timestamp do momento da gravação, que garante uma ordem única das linhas',
          'Usar um contador interno do sink que cresce a cada tentativa de escrita'
        ], 'Chave determinística derivada do evento faz com que a repetição reescreva a mesma linha. UUID, timestamp e contador mudam a cada tentativa e criam linhas novas.'),
        mcq('q3', 'No commit em duas fases do sink, quando o commit (fase 2) é executado?', 'a', [
          'Depois que o checkpoint N foi confirmado como completo por todos os operadores',
          'Imediatamente após cada evento escrito, para minimizar a latência',
          'Antes da chegada da barreira, para que o pre-commit já encontre os dados visíveis',
          'Só ao encerrar o job, quando os dados já foram gravados'
        ], 'O commit é atado ao checkpoint: só então o trabalho daquele ciclo fica visível. Commit por evento ou antes da barreira quebra a coordenação, e esperar o fim do job impede o uso em streaming.'),
        fill('q4', 'Complete: no sink transacional, o ciclo é escrever, pre-commit e ___ depois que o checkpoint se completa.', `escrever -> pre_commit -> ___   # so apos o checkpoint completar`, ['commit', 'efetivar'], 'O commit efetiva a transação e torna os dados visíveis, depois do checkpoint.'),
        mcq('q5', 'A falha ocorre depois do pre-commit e antes do commit. Como o sistema garante que os dados não se percam nem dupliquem?', 'd', [
          'O sink aborta as transações pré-confirmadas e o job reprocessa tudo desde o início da fonte',
          'O sink escreve novamente os dados do checkpoint, pois não sabe se o commit chegou a ocorrer',
          'O sink descarta o staging e mantém só os dados já visíveis antes do checkpoint',
          'O sink recebe do checkpoint as transações pré-confirmadas e as efetiva'
        ], 'O checkpoint registra as transações pré-confirmadas, permitindo efetivá-las. Abortar perderia dados já consolidados no estado, regravar duplicaria e descartar o staging os perderia.'),
        mcq('q6', 'Um job de e-mails marketing usa um provedor externo sem transações e sem chave de idempotência. Após uma recuperação, alguns clientes recebem a mensagem duas vezes. O que explica isso?', 'd', [
          'O checkpoint do job falhou em salvar o estado, o que causa envios em dobro',
          'A fonte reexecutável envia cada evento duas vezes quando o job é reiniciado',
          'O job usou exactly-once demais, e a sobreposição das garantias gera repetição',
          'Sem idempotência no destino, é at-least-once: o replay repete a chamada'
        ], 'Sem controle no destino, não há como evitar a repetição da chamada no reprocessamento. A causa não é falha do checkpoint, duplicação da fonte nem excesso de garantia.'),
        mcq('q7', 'A deduplicação guarda os ids vistos por 1 hora. Um evento reentregue 3 horas depois do original passa duplicado. Qual o ajuste?', 'b', [
          'Reduzir a janela para 1 minuto, pois ids guardados por menos tempo evitam duplicados tardios',
          'Alinhar a janela ao maior atraso de reentrega, ou tornar o sink idempotente',
          'Guardar os ids indefinidamente, o que não tem custo de estado, porque ids são pequenos',
          'Remover a deduplicação, já que eventos tardios por definição não se repetem'
        ], 'A janela precisa cobrir o atraso máximo de reentrega; o estado cresce com ela, o que pode motivar o sink idempotente. Reduzir a janela piora, guardar tudo tem custo e eventos tardios podem repetir.'),
        fill('q8', 'Complete: upsert por chave determinística torna o sink ___, ou seja, repetir a operação não muda o resultado.', `# gravar a mesma chave de novo reescreve a mesma linha: operacao ___`, ['idempotente', 'idempotent'], 'Idempotência significa que aplicar a operação várias vezes tem o mesmo efeito de aplicá-la uma só.')
      ]
    },
    {
      id: 'bda-45-transacoes-e-isolamento-em-dados-distribuidos',
      title: 'Transações e isolamento em dados distribuídos',
      goal: 'Entender níveis de isolamento, snapshot isolation, write skew e o controle de concorrência otimista usado em tabelas de lago.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Transação e isolamento',
            'Uma TRANSAÇÃO agrupa leituras e escritas que devem valer juntas ou não valer. ISOLAMENTO responde: o que uma transação enxerga das outras que rodam ao mesmo tempo? Quanto mais forte o isolamento, menos surpresas e mais custo de coordenação. Níveis, do mais fraco ao mais forte. READ COMMITTED: só lê dados já confirmados, mas duas leituras da mesma linha na mesma transação podem dar valores diferentes (leitura não repetível), porque entre elas alguém confirmou uma mudança. SNAPSHOT ISOLATION (SI): a transação enxerga uma fotografia do banco no instante em que começou; leituras repetidas dão o mesmo valor, e se duas transações escrevem a mesma linha, a primeira a confirmar vence e a outra aborta. SERIALIZABLE: o resultado é equivalente a executar as transações uma de cada vez, em alguma ordem. Erro comum: achar que snapshot isolation é igual a serializável; não é, como o slide seguinte mostra. Na lição de CAP e PACELC você viu o preço de consistência em dados replicados; aqui o foco é a concorrência entre transações, e o curso de Computação Distribuída aprofunda consenso e replicação.'
          ),
          sl(
            'Simulação: SI, write skew e serializável',
            'Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. O código implementa um banco com versões (cada escrita confirmada cria uma versão com um carimbo de tempo) e transações que leem de um snapshot. Cenário clássico de WRITE SKEW: a regra de negócio é "pelo menos uma pessoa de plantão"; Ana e Beto estão de plantão e cada um, ao mesmo tempo, verifica se há duas pessoas e então pede folga para si. Como escrevem linhas DIFERENTES, não há conflito de escrita. O modo "serializável" acrescenta a validação do que foi LIDO. Depois o código mostra a leitura repetida no snapshot e uma tabela de lago com commit otimista por versão.',
            `class Banco:
    def __init__(self, inicial):
        self.ts = 0
        self.versoes = {k: [(0, v)] for k, v in inicial.items()}   # chave -> [(ts_commit, valor)]
    def ler(self, chave, ts):                                      # ultima versao ate o snapshot ts
        return [v for t, v in self.versoes[chave] if t <= ts][-1]
    def ultimo_ts(self, chave):
        return self.versoes[chave][-1][0]

class Tx:
    def __init__(self, banco):
        self.b, self.snap, self.leu, self.escreveu = banco, banco.ts, set(), {}
    def ler(self, k):
        self.leu.add(k); return self.escreveu.get(k, self.b.ler(k, self.snap))
    def escrever(self, k, v):
        self.escreveu[k] = v
    def commit(self, modo):
        b = self.b
        for k in self.escreveu:                                    # SI: primeiro a confirmar vence
            if b.ultimo_ts(k) > self.snap: return 'ABORTA (conflito de escrita em ' + k + ')'
        if modo == 'serializavel':                                 # tambem valida o que foi LIDO
            for k in self.leu:
                if b.ultimo_ts(k) > self.snap: return 'ABORTA (leitura ficou velha: ' + k + ')'
        b.ts += 1
        for k, v in self.escreveu.items(): b.versoes[k].append((b.ts, v))
        return 'ok'

def plantao(modo):
    # regra de negocio: pelo menos 1 pessoa de plantao. Duas pessoas pedem folga ao mesmo tempo.
    b = Banco({'ana': 'plantao', 'beto': 'plantao'})
    t1, t2 = Tx(b), Tx(b)
    for t, eu in ((t1, 'ana'), (t2, 'beto')):
        em_plantao = [k for k in ('ana', 'beto') if t.ler(k) == 'plantao']
        if len(em_plantao) >= 2: t.escrever(eu, 'folga')
    r = (t1.commit(modo), t2.commit(modo))
    n = sum(1 for k in ('ana', 'beto') if b.ler(k, b.ts) == 'plantao')
    print(f'{modo:13s} commits={r} pessoas de plantao no final={n}')

plantao('snapshot')
plantao('serializavel')

# leitura repetida: snapshot x read committed
b = Banco({'saldo': 100}); t = Tx(b)
a = t.ler('saldo'); b.ts += 1; b.versoes['saldo'].append((b.ts, 150))
print('snapshot: 1a leitura', a, '2a leitura', t.ler('saldo'), '| read committed leria', b.ler('saldo', b.ts))

# concorrencia otimista em tabela de lago: commit = trocar a versao esperada
class Tabela:
    def __init__(self): self.versao, self.arquivos, self.log = 0, {'a1', 'a2', 'a3'}, []
    def commit(self, base, add, rem):
        if self.versao != base:                                    # alguem confirmou depois do meu snapshot
            removidos_depois = set().union(*[r for v, r in self.log if v > base]) if self.log else set()
            if rem & removidos_depois: return 'CONFLITO real (mexeram nos mesmos arquivos)'
        self.versao += 1; self.arquivos = (self.arquivos - rem) | add; self.log.append((self.versao, rem))
        return f'ok -> versao {self.versao}'

t = Tabela(); base = t.versao
print('escritor A (reescreve a1):', t.commit(base, {'a1n'}, {'a1'}))
print('escritor B (reescreve a2), base antiga:', t.commit(base, {'a2n'}, {'a2'}))
print('escritor C (reescreve a1), base antiga:', t.commit(base, {'a1m'}, {'a1'}))
print('arquivos finais:', sorted(t.arquivos))

# Saída real (executado nesta máquina):
# snapshot      commits=('ok', 'ok') pessoas de plantao no final=0
# serializavel  commits=('ok', 'ABORTA (leitura ficou velha: ana)') pessoas de plantao no final=1
# snapshot: 1a leitura 100 2a leitura 100 | read committed leria 150
# escritor A (reescreve a1): ok -> versao 1
# escritor B (reescreve a2), base antiga: ok -> versao 2
# escritor C (reescreve a1), base antiga: CONFLITO real (mexeram nos mesmos arquivos)
# arquivos finais: ['a1n', 'a2n', 'a3']`
          ),
          sl(
            'Lendo a saída: o que o write skew revela',
            'Em snapshot, as duas transações confirmam com sucesso e o resultado final tem 0 pessoas de plantão: a regra foi violada, embora cada transação, sozinha, estivesse correta. Cada uma leu uma fotografia em que as duas estavam de plantão e escreveu uma linha diferente; o teste "primeiro a confirmar vence" só olha linhas escritas em comum, e aqui não havia nenhuma. WRITE SKEW é essa anomalia: decisões baseadas em uma leitura que deixa de ser verdadeira por causa de escritas concorrentes em linhas distintas. No modo serializável, a segunda transação aborta porque algo que ela LEU (a linha da Ana) mudou depois do seu snapshot, e o final tem 1 pessoa de plantão. Defesas: usar nível serializável quando houver regra que envolve várias linhas, materializar o conflito (ambas escrevem uma linha de controle comum) ou impor a regra por restrição no banco. Cada defesa tem custo: mais abortos e novas tentativas.'
          ),
          sl(
            'Leitura repetida e o preço do isolamento',
            'Na parte intermediária do código: a transação em snapshot lê saldo 100, outra confirma 150, e a segunda leitura continua dando 100, enquanto um read committed leria 150. Isso é uma leitura repetível: bom para relatórios que precisam de números consistentes durante a execução. Mas há um preço: as versões antigas precisam ser mantidas enquanto houver transações que as enxergam, e transações longas seguram versões velhas, o que aumenta espaço e atrapalha limpeza. Em plataformas de dados, uma consulta analítica de horas sobre uma tabela com muita escrita é um exemplo. Resumo dos trade-offs: isolamento mais fraco dá mais vazão e mais anomalias possíveis; mais forte dá menos anomalias e mais coordenação, espera ou aborto. A escolha deve ser por operação: um relatório tolera snapshot, uma regra de saldo ou estoque pode exigir mais.'
          ),
          sl(
            'Concorrência otimista em tabelas de lago',
            'Tabelas de lago (formatos como Iceberg, Delta e Hudi, vistos na lição de snapshots e commits) usam CONCORRÊNCIA OTIMISTA: cada escritor trabalha sem bloquear, escrevendo arquivos novos de dados, e só no final tenta o COMMIT, que é a troca atômica do ponteiro de metadados da versão que ele viu para a nova versão. Se outra pessoa confirmou nesse meio-tempo, o commit falha e o escritor precisa verificar se há conflito real. No código: o escritor A reescreve o arquivo a1 e confirma (versão 1); o escritor B, que partiu da versão antiga, reescreve a2, que ninguém tocou, e confirma depois de reconciliar (versão 2); o escritor C, também com base antiga, reescreve a1, que A já substituiu, e recebe CONFLITO real. A granularidade da verificação define o desempenho: conferir só a versão da tabela inteira causa muitos conflitos falsos; conferir os arquivos ou partições tocados permite escritas simultâneas em partes diferentes. Quando há conflito, o escritor refaz o trabalho (nova tentativa), o que pode ser caro em operações grandes. Detalhes e garantias exatas variam conforme a documentação do produto na versão em uso.'
          ),
          sl(
            'Diagnóstico e práticas',
            'Sintomas. Falhas frequentes de commit em um job que reescreve partições grandes enquanto outro job atualiza as mesmas partições: conflito real; separe as janelas, particione de modo que os escritores toquem partes distintas, ou serialize os jobs. Resultados que violam regras de negócio sem erro algum: suspeite de write skew em nível snapshot. Leituras que enxergam dados de "meio" de uma operação: isolamento fraco demais. Tabela que cresce porque versões antigas não são limpas: há leitores ou transações muito longos. Práticas: escolher o isolamento por operação, manter transações curtas, tornar as operações de escrita idempotentes para poder repetir a tentativa depois de abortar (veja a lição de exactly-once), medir a taxa de conflitos e de novas tentativas e documentar quais regras envolvem várias linhas. Segurança e privacidade: logs de transações abortadas ou conflitos devem registrar identificadores técnicos e nomes de tabela, não valores de dados pessoais; e uma exclusão por motivo de privacidade é uma escrita como qualquer outra, sujeita aos mesmos conflitos, então teste esse fluxo sob concorrência.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma transação em read committed lê o saldo duas vezes, e entre as leituras outra transação confirma uma mudança. O que acontece?', 'a', [
          'A segunda leitura pode ver o novo valor, o que é uma leitura não repetível',
          'A segunda leitura repete o valor da primeira, pois a transação mantém seu snapshot inicial',
          'A transação aborta automaticamente, porque a linha foi alterada durante a execução',
          'A segunda leitura retorna um valor parcial, misturando dados confirmados e não confirmados'
        ], 'Read committed enxerga o que já foi confirmado no momento de cada leitura, então a repetição pode mudar. Manter o valor da primeira leitura é o comportamento do snapshot, a transação só aborta em conflito de escrita e o nível lê apenas dados confirmados, nunca parciais.'),
        mcq('q2', 'Na simulação, duas pessoas pedem folga ao mesmo tempo e o sistema em snapshot deixa 0 pessoas de plantão. Por que os dois commits foram aceitos?', 'c', [
          'O banco tem um defeito de implementação, pois duas escritas simultâneas deveriam abortar para proteger as regras de negócio',
          'As transações escreveram a mesma linha, mas o carimbo de tempo igual impediu a detecção',
          'Cada transação escreveu uma linha diferente, então a verificação de conflito de escrita não encontrou nada',
          'O nível snapshot não cria versões, por isso não distingue o que cada transação leu'
        ], 'Snapshot só detecta conflito quando duas transações escrevem a mesma linha; aqui as linhas eram distintas, e é exatamente o write skew. Não é defeito, a linha escrita não era a mesma e o snapshot cria versões justamente para isolar as leituras.'),
        mcq('q3', 'Uma regra de negócio envolve a soma de várias linhas (por exemplo, limite total de crédito de um grupo), e os jobs rodam em snapshot. O que fazer para evitar violações por write skew?', 'b', [
          'Aumentar o tempo de vida das versões antigas, pois quanto mais versões existirem, menor o risco',
          'Usar nível serializável nesses fluxos, ou fazer as transações escreverem uma linha de controle comum para forçar o conflito',
          'Trocar para read committed, que detecta conflitos entre leituras e escritas de linhas distintas',
          'Reduzir o tamanho das transações a uma única escrita, o que elimina qualquer regra entre linhas'
        ], 'Serializável valida leituras, e a linha de controle comum transforma o conflito invisível em conflito de escrita. Manter versões antigas não muda a detecção, read committed é mais fraco que snapshot e uma escrita por transação não impede que duas transações tomem decisões com base em leituras que ficam desatualizadas.'),
        fill('q4', 'Complete com o nome da anomalia em que duas transações leem o mesmo estado, escrevem linhas diferentes e juntas violam uma regra.', `# duas transacoes, linhas diferentes, regra quebrada: write ___`, ['skew'], 'Write skew é a anomalia típica do snapshot isolation com escritas em linhas distintas baseadas em leituras comuns.'),
        mcq('q5', 'No exemplo da tabela de lago, o escritor B, com base antiga, confirma com sucesso, e o escritor C, também com base antiga, recebe conflito. Qual é a diferença entre os dois casos?', 'd', [
          'B confirmou primeiro por ter um carimbo de tempo menor, e C foi punido por chegar depois independentemente dos arquivos',
          'C usava um formato de arquivo diferente do de B, o que invalida a reescrita',
          'O catálogo aceita só dois escritores e rejeitou o terceiro por limite de concorrência',
          'B reescreveu um arquivo que ninguém alterou depois da sua base; C reescreveu um arquivo que A já havia substituído'
        ], 'O conflito é real quando os conjuntos de arquivos tocados se sobrepõem; B e A mexeram em arquivos distintos. A ordem de chegada não decide sozinha, o formato era o mesmo e não existe limite fixo de dois escritores.'),
        mcq('q6', 'Dois jobs reescrevem as mesmas partições de uma tabela de lago, e um deles falha todo dia com erro de conflito no commit. Qual ação reduz o problema de forma mais direta?', 'c', [
          'Remover o controle de concorrência do catálogo, para que os dois commits sejam aceitos e os jobs deixem de falhar por conflito',
          'Aumentar a memória dos executores, pois o conflito é consequência de lentidão de processamento',
          'Separar as janelas ou particionar para que os jobs toquem partes diferentes, e permitir nova tentativa',
          'Desligar o versionamento de arquivos, e com isso os commits deixam de ser rejeitados'
        ], 'O conflito é lógico (mesmos arquivos), então a solução é não sobrepor o trabalho ou serializar as tentativas. Remover a verificação causaria perda de atualizações, memória não resolve conflito de dados e o versionamento é o que permite o commit atômico.'),
        mcq('q7', 'Um job de eliminação de dados pessoais, rodando em paralelo a uma carga, falha por conflito de commit e o time decide apenas ignorar o erro. Qual é a consequência provável?', 'b', [
          'Nada muda, pois o commit que falha é desfeito e refeito automaticamente pelo catálogo',
          'A exclusão pode não ter sido aplicada, deixando dados pessoais que deveriam ter sido eliminados, então a tentativa deve ser repetida e verificada',
          'Os dados eliminados voltam como cópia em outros sistemas, que passam a ficar duplicados',
          'A carga em paralelo também é revertida, e as duas operações ficam sem efeito'
        ], 'Commit falho significa que a nova versão não foi publicada; sem nova tentativa e checagem, os dados continuam. O catálogo não repete sozinho, não há cópia espalhada por causa do erro e a carga que confirmou antes permanece válida.'),
        fill('q8', 'Complete com o nome do tipo de controle de concorrência em que cada escritor trabalha sem bloquear e só verifica conflito no commit.', `# controle de concorrencia ___: trabalha sem travas e valida so no commit`, ['otimista'], 'O controle otimista assume que conflitos são raros, valida no commit e repete se houver conflito.')
      ]
    },
    {
      id: 'bda-15-kafka-internos',
      title: 'Kafka por dentro: segmentos, réplicas e consumer groups',
      goal: 'Entender como um log distribuído guarda, replica, apaga e entrega mensagens, e diagnosticar perda, ordem e rebalanceamento.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'A partição é um log segmentado',
            'No curso Intermediário você viu tópicos, partições e offsets. Por dentro, cada partição é um LOG append-only: mensagens só são anexadas ao final, e cada uma recebe um offset crescente. Para não ter um arquivo gigante, o log é dividido em SEGMENTOS. Só o último segmento (o ATIVO) recebe escritas; os anteriores são fechados e imutáveis. Cada segmento tem um arquivo de dados e arquivos de ÍNDICE (esparsos: guardam uma entrada a cada tanto de dados, não uma por mensagem) que mapeiam offset -> posição no arquivo, e timestamp -> offset. O nome do segmento é o offset base (o primeiro offset que ele contém). Para ler o offset N: busca binária pelo segmento cuja base é a maior que não passa de N, o índice aponta a posição aproximada e uma leitura sequencial curta chega à mensagem. Consequência: ler e escrever é sequencial no disco, e apagar dados velhos é apagar arquivos inteiros (barato). Erro comum: achar que o broker \'apaga a mensagem 7\'. Ele não edita o meio do log: só descarta segmentos ou reescreve segmentos fechados (compactação).'
          ),
          sl(
            'Simulação: log segmentado, compactação e retenção',
            'Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo (arquivos em disco, índices de verdade, páginas de memória do sistema operacional). O log abaixo rola de segmento a cada 4 registros. Observe: ler(5) usa busca binária pelas bases dos segmentos; a compactação esvazia o segmento 0 porque todas as chaves dele (a, b, c) têm valor mais novo adiante; a retenção apaga segmentos inteiros e o ler(0) deixa de achar o dado.',
            `import bisect

class Segmento:
    def __init__(self, base):
        self.base = base          # primeiro offset do segmento (nome do arquivo no disco real)
        self.registros = []       # (offset, chave, valor)

class Log:
    def __init__(self, max_por_segmento=4):
        self.max = max_por_segmento
        self.segmentos = [Segmento(0)]
        self.proximo = 0

    def anexar(self, chave, valor):
        seg = self.segmentos[-1]
        if len(seg.registros) >= self.max:      # segmento cheio: "rola" para um novo
            seg = Segmento(self.proximo)
            self.segmentos.append(seg)
        seg.registros.append((self.proximo, chave, valor))
        self.proximo += 1
        return self.proximo - 1

    def ler(self, offset):
        bases = [s.base for s in self.segmentos]
        i = bisect.bisect_right(bases, offset) - 1   # busca binária no "índice" de segmentos
        if i < 0:
            return None
        seg = self.segmentos[i]
        for reg in seg.registros:
            if reg[0] == offset:
                return reg
        return None

    def retencao(self, manter_segmentos):
        # apaga segmentos inteiros e antigos; o ativo (último) nunca é apagado
        while len(self.segmentos) > manter_segmentos:
            self.segmentos.pop(0)

    def compactar(self):
        # mantém só o último valor de cada chave nos segmentos fechados
        fechados, ativo = self.segmentos[:-1], self.segmentos[-1]
        ultimo = {}
        for seg in fechados:
            for off, k, v in seg.registros:
                ultimo[k] = off
        for seg in fechados:
            seg.registros = [r for r in seg.registros if ultimo[r[1]] == r[0]]

def mostrar(log):
    for s in log.segmentos:
        print("segmento base=%d:" % s.base, [(o, k, v) for o, k, v in s.registros])

log = Log(4)
for i, (k, v) in enumerate([("a", 1), ("b", 1), ("a", 2), ("c", 1), ("b", 2), ("a", 3),
                            ("d", 1), ("c", 2), ("a", 4), ("b", 3)]):
    log.anexar(k, v)
mostrar(log)
print("ler(5) ->", log.ler(5))
print("--- compactação ---")
log.compactar()
mostrar(log)
print("--- retenção (manter 2 segmentos) ---")
log.retencao(2)
mostrar(log)
print("ler(0) ->", log.ler(0))

# --- saída (executada de verdade) ---
# segmento base=0: [(0, 'a', 1), (1, 'b', 1), (2, 'a', 2), (3, 'c', 1)]
# segmento base=4: [(4, 'b', 2), (5, 'a', 3), (6, 'd', 1), (7, 'c', 2)]
# segmento base=8: [(8, 'a', 4), (9, 'b', 3)]
# ler(5) -> (5, 'a', 3)
# --- compactação ---
# segmento base=0: []
# segmento base=4: [(4, 'b', 2), (5, 'a', 3), (6, 'd', 1), (7, 'c', 2)]
# segmento base=8: [(8, 'a', 4), (9, 'b', 3)]
# --- retenção (manter 2 segmentos) ---
# segmento base=4: [(4, 'b', 2), (5, 'a', 3), (6, 'd', 1), (7, 'c', 2)]
# segmento base=8: [(8, 'a', 4), (9, 'b', 3)]
# ler(0) -> None`
          ),
          sl(
            'Réplicas: líder, seguidores, ISR e acks',
            'Cada partição tem um LÍDER, que recebe escritas e leituras, e SEGUIDORES, que copiam o log do líder. O ISR (in-sync replicas) é o conjunto de réplicas que estão em dia com o líder. Se o líder cai, um novo líder é eleito entre as réplicas em ISR, e nenhum dado confirmado como replicado se perde. O produtor escolhe quanto esperar por confirmação (acks): acks=0 não espera nada (mais rápido, pode perder sem saber); acks=1 espera só o líder gravar (se o líder cair antes de os seguidores copiarem, a mensagem some após a eleição); acks=all espera todas as réplicas do ISR (mais seguro e mais lento). Quantas réplicas em sincronia são exigidas para aceitar uma escrita é configurável (conforme a documentação do produto na versão em uso). Eleger líder fora do ISR (eleição \'suja\') devolve disponibilidade mas pode perder mensagens: é um trade-off de CAP/PACELC, tema da primeira lição do módulo. Em transporte, use TLS entre clientes e brokers e controle de acesso (ACLs) por tópico: dado pessoal em trânsito não pode trafegar aberto.',
            `# ilustrativo, não executado aqui (sintaxe sujeita a mudar entre versões; confira a documentação)
produtor = Produtor(
    servidores=["broker1:9093"],   # porta com TLS; credenciais: <SEGREDO> via cofre, nunca no código
    acks="all",                    # espera o ISR inteiro
    idempotente=True,              # tenta evitar duplicatas em reenvio
)
produtor.enviar("pedidos", chave="pedido-1", valor="pago")`
          ),
          sl(
            'Retenção x compactação e o apagamento de dados',
            'Há duas políticas de limpeza. RETENÇÃO (delete): o broker descarta segmentos fechados por idade ou por tamanho total; serve para fluxos de eventos (cliques, logs), onde o histórico longo não importa. COMPACTAÇÃO: para cada CHAVE, o broker mantém só o último valor, reescrevendo segmentos fechados; serve para \'estado atual por chave\' (último perfil de cada cliente), e o tópico vira uma tabela em log. Um valor nulo para a chave é um TOMBSTONE: depois de compactado, a chave desaparece. Pontos de atenção: a compactação não é instantânea (o segmento ativo e os mais novos não são tocados), então apagar um dado pessoal por tombstone leva tempo e não alcança cópias já consumidas, replicadas ou em backup. Retenção curta é minimização de dados: guarde só o necessário para a finalidade. Erro comum: usar dado pessoal em claro como CHAVE de mensagem; a chave persiste e circula. Prefira um identificador pseudonimizado (HMAC com segredo guardado à parte; pseudonimizar NÃO é anonimizar).'
          ),
          sl(
            'Ordenação e partições',
            'A ordem das mensagens só é garantida DENTRO de uma partição. Entre partições não há ordem global, pois elas são lidas em paralelo. Por isso se usa uma chave: o produtor calcula partição = hash(chave) mod número de partições, e todos os eventos da mesma chave caem na mesma partição, em ordem. Armadilha clássica: aumentar o número de partições muda o resultado do mod, e eventos novos de uma chave podem ir para outra partição enquanto os antigos ficam na anterior; quem lê as duas em paralelo pode ver os eventos fora de ordem. Outra armadilha: chave com muito volume vira partição quente (desbalanceio), e a vazão fica limitada por ela. A simulação abaixo (dados fictícios) mostra a distribuição por chave e, no final, o rebalanceamento visto no próximo slide.',
            `import zlib

def particao(chave, n):
    return zlib.crc32(chave.encode()) % n

eventos = [("pedido-1", "criado"), ("pedido-2", "criado"), ("pedido-1", "pago"),
           ("pedido-3", "criado"), ("pedido-1", "enviado"), ("pedido-2", "pago")]
n = 3
parts = {p: [] for p in range(n)}
for k, v in eventos:
    parts[particao(k, n)].append((k, v))
for p, lst in parts.items():
    print("particao", p, lst)

def atribuir(particoes, consumidores):
    # estratégia "range" simplificada: fatias contíguas
    consumidores = sorted(consumidores)
    res = {c: [] for c in consumidores}
    for i, p in enumerate(particoes):
        res[consumidores[i * len(consumidores) // len(particoes)]].append(p)
    return res

print("--- rebalanceamento (6 partições) ---")
print("2 consumidores:", atribuir(range(6), ["c1", "c2"]))
print("3 consumidores:", atribuir(range(6), ["c1", "c2", "c3"]))
print("c2 caiu       :", atribuir(range(6), ["c1", "c3"]))
print("8 consumidores:", atribuir(range(6), ["c%d" % i for i in range(1, 9)]))

# --- saída (executada de verdade) ---
# particao 0 [('pedido-1', 'criado'), ('pedido-2', 'criado'), ('pedido-1', 'pago'), ('pedido-1', 'enviado'), ('pedido-2', 'pago')]
# particao 1 []
# particao 2 [('pedido-3', 'criado')]
# --- rebalanceamento (6 partições) ---
# 2 consumidores: {'c1': [0, 1, 2], 'c2': [3, 4, 5]}
# 3 consumidores: {'c1': [0, 1], 'c2': [2, 3], 'c3': [4, 5]}
# c2 caiu       : {'c1': [0, 1, 2], 'c3': [3, 4, 5]}
# 8 consumidores: {'c1': [0], 'c2': [1], 'c3': [2], 'c4': [], 'c5': [3], 'c6': [4], 'c7': [5], 'c8': []}`
          ),
          sl(
            'Consumer groups e rebalanceamento',
            'Consumidores com o mesmo group id formam um GRUPO: cada partição é lida por no máximo UM consumidor do grupo, e um consumidor pode ler várias partições. Logo o paralelismo máximo de um grupo é o número de partições: na saída anterior, com 8 consumidores e 6 partições, dois ficam ociosos. Quando um consumidor entra, sai ou deixa de responder, ocorre um REBALANCEAMENTO: as partições são redistribuídas (como mostra o \'c2 caiu\'), e durante esse processo o consumo do grupo pode pausar. Cada consumidor registra seu progresso confirmando (commit) o offset; se ele cair depois de processar e ANTES de confirmar, quem assumir relê desde o último offset confirmado e processa de novo: entrega \'pelo menos uma vez\'. A defesa é processamento idempotente (reprocessar a mesma mensagem não muda o resultado), assunto que se conecta à lição 14 sobre exactly-once. Rebalanceamentos muito frequentes costumam indicar consumidores lentos ou instáveis: investigue o tempo de processamento por lote antes de adicionar consumidores.',
            `# trecho da saída executada acima (6 partições)
# 3 consumidores: {'c1': [0, 1], 'c2': [2, 3], 'c3': [4, 5]}
# c2 caiu       : {'c1': [0, 1, 2], 'c3': [3, 4, 5]}`
          )
        ]
      },
      questions: [
        mcq('q1', 'Um consumidor precisa ler a partir do offset 100000 de uma partição com dezenas de segmentos. Como o broker chega rápido a esse ponto?', 'a', [
          'Escolhe o segmento pelo offset base (busca binária), usa o índice esparso para achar a posição aproximada e lê sequencialmente até o offset',
          'Lê o log desde o offset zero, descartando mensagens, até contar 100000, pois o disco é sequencial e isso é rápido o bastante',
          'Mantém em memória uma tabela com uma entrada por mensagem de todos os tópicos, apontando a posição exata no disco de cada offset, atualizada a cada escrita para que a busca seja instantânea',
          'Pergunta ao líder quantas mensagens existem em cada segmento e soma os tamanhos até chegar ao offset pedido, sem usar índices'
        ], 'O nome do segmento é o offset base, então uma busca binária escolhe o arquivo certo; o índice esparso aproxima a posição e uma leitura sequencial curta termina o trabalho. Ler do zero seria linear no tamanho da partição; uma tabela com uma entrada por mensagem não cabe em memória em escala; e somar tamanhos ignora justamente a estrutura de índices que o log mantém.'),
        mcq('q2', 'Uma equipe usa acks=1. O líder confirma a escrita, cai antes de os seguidores copiarem e um seguidor assume. O que acontece com a mensagem e qual ajuste ataca a causa?', 'c', [
          'A mensagem continua disponível, pois todo seguidor copia o log em tempo real; o ajuste correto é reduzir a retenção para liberar espaço nos brokers',
          'A mensagem se perde por falta de partições; o ajuste é aumentar o número de partições do tópico para que o líder tenha mais seguidores',
          'A mensagem se perde, pois o novo líder não a tinha; acks=all faz o produtor esperar o ISR inteiro antes de considerar a escrita confirmada',
          'A mensagem vai para a próxima partição do tópico automaticamente, e o ajuste é ativar compactação para o novo líder reconstruir o histórico'
        ], 'Com acks=1 a confirmação vem só do líder; se ele cai antes da replicação, o eleito não tem a mensagem, e acks=all exige o ISR em dia antes da confirmação. Seguidores copiam com atraso, então a mensagem pode ser perdida; retenção e partições não controlam a durabilidade da confirmação; e compactação não recupera o que nunca foi replicado.'),
        mcq('q3', 'Um tópico compactado recebeu, na ordem, (user-1, v1), (user-2, v1), (user-1, v2), (user-1, v3) em segmentos já fechados. O que resta para user-1 depois da compactação?', 'c', [
          'As três versões de user-1, porque a compactação só comprime os bytes e não remove registros antigos de uma chave',
          '(user-1, v1), pois o primeiro registro de cada chave é o que define a identidade da chave no log compactado',
          'Apenas (user-1, v3), o último valor da chave; as versões v1 e v2 são descartadas',
          'Nenhum registro de user-1, porque a compactação remove todas as chaves que receberam mais de uma atualização'
        ], 'Compactação mantém o último valor de cada chave nos segmentos fechados, transformando o tópico em estado atual por chave. Ela não é compressão de bytes, não preserva o primeiro valor e não apaga chaves só por terem sido atualizadas; somente um tombstone (valor nulo) faz a chave sumir.'),
        fill('q4', 'Complete: a ordem das mensagens só é garantida dentro de uma ___ do tópico.', `# ordem garantida somente dentro de uma unidade do tópico
unidade_com_ordem = "___"`, ['partição', 'particao', 'partition'], 'Cada partição é um log ordenado; entre partições não há ordem global, e a chave serve para mandar eventos relacionados à mesma partição.'),
        mcq('q5', 'Um tópico de pedidos tinha 3 partições e passou a ter 6. Depois disso, o serviço de entrega recebeu o evento \'enviado\' de um pedido antes do \'pago\'. Qual é a explicação mais provável?', 'b', [
          'O líder da partição antiga perdeu o evento \'pago\' durante a expansão e o produtor reenviou depois, o que acontece ao adicionar partições, porque o broker precisa recriar as réplicas nessa etapa',
          'O mod do hash mudou: eventos novos da chave foram para outra partição e os antigos ficaram na anterior, lidas em paralelo por consumidores diferentes',
          'A retenção do tópico foi reiniciada quando as partições dobraram, e o broker reordena as mensagens por tamanho para otimizar o disco',
          'O consumer group embaralha as mensagens ao fazer commit de offsets, e por isso a ordem deixa de valer assim que existem mais de três partições'
        ], 'A partição é hash(chave) mod N, então mudar N reencaminha chaves; a ordem por chave só vale enquanto a chave permanece na mesma partição. Não há perda automática do evento ao expandir; retenção não reordena por tamanho; e commit de offset registra progresso, não altera a ordem das mensagens.'),
        mcq('q6', 'Um grupo de consumidores lê um tópico de 6 partições e acumula atraso (lag). A equipe sobe de 6 para 10 consumidores no mesmo grupo e o atraso não melhora. Qual é a leitura correta?', 'b', [
          'O broker limita cada grupo a seis conexões simultâneas, e mais consumidores só aumentam a latência; a solução é criar um segundo grupo para o mesmo trabalho e dividir os consumidores entre os dois',
          'Cada partição só é lida por um consumidor do grupo, então 4 ficaram ociosos; é preciso mais partições (cuidando da ordem por chave) ou processar mais rápido por mensagem',
          'Os consumidores extras precisam de offsets próprios; basta reiniciar o grupo para o broker redistribuir as mensagens individualmente entre os dez',
          'O atraso se deve ao ISR pequeno nos brokers; aumentar o número de consumidores só funciona depois de ligar a compactação de log no tópico'
        ], 'O paralelismo máximo de um grupo é o número de partições; consumidores além disso ficam sem partição. Criar outro grupo duplicaria o processamento em vez de dividir; mensagens não são distribuídas individualmente dentro de um grupo; e ISR ou compactação não têm relação com o lag de leitura.'),
        mcq('q7', 'Um consumidor processa um lote, grava o resultado no banco e cai antes de confirmar o offset. Após o rebalanceamento, outro consumidor assume a partição. O que ocorre e qual é a defesa?', 'c', [
          'O lote é descartado porque o offset não foi confirmado, e a defesa é gravar o resultado no banco antes de qualquer leitura para recuperar o que sumiu',
          'O broker detecta o processamento no banco e confirma o offset sozinho em nome do consumidor que caiu, evitando qualquer repetição',
          'O novo consumidor relê desde o último offset confirmado e reprocessa o lote; a defesa é processar de forma idempotente, para que repetir não altere o resultado',
          'O novo consumidor começa do fim da partição, ignorando o lote, e a defesa é reduzir a retenção para que o lote antigo expire logo'
        ], 'Sem confirmação, o progresso registrado é o anterior, então quem assume relê o lote: o efeito pode ser aplicado duas vezes, e a idempotência (por exemplo, chave única ou upsert) torna a repetição inofensiva. O lote não é descartado; o broker não enxerga o banco; e o consumidor novo retoma do offset confirmado, não do fim.'),
        fill('q8', 'Complete o ajuste do produtor para esperar a confirmação de todas as réplicas em sincronia (ISR).', `acks = "___"   # espera o ISR inteiro antes de confirmar`, ['all', 'todas', '-1'], 'acks=all (equivalente a -1 em alguns clientes, conforme a documentação) faz o produtor aguardar as réplicas em sincronia; é a escolha para durabilidade, ao custo de latência.')
      ]
    },
    {
      id: 'bda-16-lambda-e-kappa',
      title: 'Arquiteturas Lambda e Kappa',
      goal: 'Comparar as arquiteturas Lambda (batch + speed + serving) e Kappa (só streaming reprocessável) e escolher entre elas com trade-offs claros.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'O dilema: resultado exato e resultado fresco',
            'Processamento em lote (batch) recalcula tudo sobre todo o histórico: resultado exato, mas atrasado (horas). Streaming processa cada evento ao chegar: resultado fresco, mas historicamente mais difícil de acertar (eventos atrasados, duplicatas, estado). As arquiteturas Lambda e Kappa (nomes de ARQUITETURAS, não de produtos) buscam os dois. Exemplo: um painel de vendas precisa mostrar \'vendas do último minuto\' (fresco) e também números fechados do mês, exatos e auditáveis. Antes de comparar, fixe o vocabulário: dataset mestre é a cópia imutável e completa dos eventos brutos; view é um resultado derivado dele (como a contagem por produto); reprocessar é recalcular views a partir do bruto, por exemplo depois de corrigir um erro de lógica.'
          ),
          sl(
            'Lambda: três camadas',
            'A arquitetura Lambda divide o trabalho. (1) Camada BATCH: periodicamente recalcula as views a partir do dataset mestre inteiro (exata, lenta). (2) Camada SPEED: processa só os eventos recentes, ainda não cobertos pelo último batch, com resultado incremental (rápida, às vezes aproximada). (3) Camada SERVING: expõe as views para consulta e combina o resultado do batch com o da speed. Quando um novo batch termina, ele \'assume\' o período que a speed cobria, e a speed descarta esse trecho. A grande vantagem: a correção. Se a lógica da speed estava errada ou chegaram dados atrasados, o próximo batch conserta o histórico.',
            `eventos brutos (imutáveis) ---> [BATCH: recalcula tudo, a cada N horas] ---> view_batch --+
        |                                                                                 +--> [SERVING] -> consulta
        +-------------------------> [SPEED: só o que é novo, em segundos] -> view_rt ---+

resposta = view_batch (até a hora H) + view_rt (de H até agora)`
          ),
          sl(
            'O custo da Lambda: duas lógicas para o mesmo resultado',
            'A cobrança aparece na manutenção. A mesma regra de negócio (por exemplo, \'o que conta como venda válida\') precisa existir em duas bases de código, às vezes em ferramentas diferentes. Se divergirem, o painel mostra um número na speed e outro, minutos depois, quando o batch assume: a pessoa de negócio vê o valor \'mudar sozinho\' e perde confiança. Há ainda duas infraestruturas para operar, monitorar e testar, e o trabalho de costurar as duas saídas na serving. Diagnóstico típico: \'o número do dashboard muda quando o batch roda\'. Quase sempre é regra duplicada com pequenas diferenças (arredondamento, tratamento de nulos, fuso horário, deduplicação).'
          ),
          sl(
            'Kappa: só streaming, reprocessando pelo log',
            'A Kappa simplifica: existe uma única camada de processamento por streaming e um LOG durável e reproduzível de eventos (por exemplo, um tópico com retenção longa, conceito da lição anterior). Reprocessar vira uma operação do próprio streaming: sobe-se uma NOVA versão do job com a lógica corrigida, ela lê o log desde o início (ou desde um ponto antigo) e escreve em uma nova tabela de saída; quando alcança o presente e confere com a antiga, o consumo é trocado para a nova tabela e a antiga é descartada. Uma só lógica, um só sistema. As exigências: o log precisa reter histórico suficiente (custo de armazenamento), o job precisa produzir o mesmo resultado ao reler (determinismo, tempo de evento em vez de tempo de relógio) e o reprocessamento completo pode demorar e ser caro.'
          ),
          sl(
            'Quando escolher cada uma',
            'Lambda ainda faz sentido quando: o algoritmo batch é muito diferente do incremental (treino de modelos, junções gigantes e históricas que não cabem em estado de streaming), a exatidão histórica é regulatória e há equipe para manter dois caminhos. Kappa faz sentido quando: a lógica é a mesma em tempo real e no histórico, o log pode reter o histórico necessário e o estado do job é gerenciável. Na prática atual, muitas plataformas usam uma terceira via: escrever o streaming em TABELAS ACID (lições 19 e 20) que servem tanto a leituras em lote quanto em tempo quase real, reduzindo duas camadas a uma, sem eliminar o trade-off de custo e latência. Critérios de decisão: tolerância a erro numérico temporário, tamanho do histórico, custo de armazenamento do log, maturidade da equipe e necessidade de correção retroativa.'
          ),
          sl(
            'Privacidade nas duas arquiteturas',
            'Cópias demais multiplicam o risco. Na Lambda, dado pessoal pode estar no dataset mestre, na view batch, na view speed e na serving; um pedido de eliminação de titular precisa alcançar todas (e os backups, conforme política e orientação jurídica). Na Kappa, o log retido por muito tempo é o alvo: retenção longa de eventos com dado pessoal exige base de finalidade, minimização (pseudonimizar ou remover campos antes de gravar no log), criptografia em repouso e em trânsito e controle de acesso por tópico. Em ambas: logs de aplicação sem dado pessoal, auditoria de quem leu o quê e prazos de retenção definidos por finalidade. Isso não substitui orientação jurídica; a LGPD é citada aqui só em visão geral.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um painel mostra 1.204 vendas às 10h59 e, às 11h05, quando o job batch termina, o mesmo período passa a mostrar 1.187. A arquitetura é Lambda. Qual é a causa mais provável?', 'b', [
          'O armazenamento do dataset mestre perde eventos a cada execução do batch, e a speed é a única camada que guarda os números corretos',
          'A lógica da camada speed e a do batch divergem em algum detalhe, como deduplicação ou tratamento de nulos, e o batch corrige o histórico ao assumir',
          'A camada serving soma as duas views duas vezes por segurança, e o batch remove essa duplicação programada no fim de cada hora depois de conferir o total do dataset mestre',
          'O streaming está configurado com a janela errada e, por isso, nenhum dado antigo pode ser reprocessado pelo batch depois de uma falha'
        ], 'O sintoma \'número muda quando o batch roda\' é típico de regras duplicadas com diferenças sutis: o batch, mais exato, sobrescreve a estimativa da speed. O dataset mestre é imutável e completo; a serving não soma em dobro por design; e janela errada não impede o batch de recalcular o histórico.'),
        mcq('q2', 'Uma equipe descobre um bug na regra de cálculo de desconto em um pipeline Kappa, em produção há seis meses. Qual é o caminho de correção compatível com a arquitetura?', 'c', [
          'Editar os registros incorretos diretamente na tabela de saída, já que o log é só um buffer temporário e não tem valor histórico na arquitetura',
          'Desligar o streaming por seis meses de dados e construir um segundo pipeline batch separado, que passa a ser a fonte oficial dos números, mantendo o antigo para consulta histórica durante a migração',
          'Subir uma nova versão do job com a regra corrigida, relendo o log desde o início para uma nova tabela, e trocar o consumo quando ela alcançar o presente',
          'Corrigir a regra daqui para frente, pois os eventos já processados não podem ser relidos nem recalculados depois de gravados no log'
        ], 'O ponto da Kappa é que o log reproduzível permite reprocessar com a mesma tecnologia: nova versão do job, nova saída, troca controlada. Editar a saída à mão deixa a regra e o dado inconsistentes; criar um pipeline batch reintroduz a segunda base de código; e dizer que o log não pode ser relido contradiz a premissa da arquitetura (desde que a retenção cubra o período).'),
        mcq('q3', 'Uma empresa precisa retreinar semanalmente um modelo com todo o histórico de cinco anos e, ao mesmo tempo, mostrar métricas de último minuto. Qual arquitetura tem o argumento mais forte?', 'a', [
          'Lambda, ou uma plataforma equivalente com caminho batch separado, porque o algoritmo de treino histórico difere do incremental e a camada speed cobre o último minuto',
          'Kappa pura, porque ler cinco anos de log em um job de streaming é sempre mais barato que um job batch dedicado a recomputar o histórico, sem precisar de armazenamento adicional para o histórico antigo',
          'Nenhuma das duas, pois arquiteturas de dados só se aplicam a relatórios e não suportam treino de modelos em nenhuma etapa do pipeline',
          'Kappa com retenção de um dia, pois o modelo se retreina sozinho a cada evento recebido sem precisar do histórico de cinco anos'
        ], 'Quando o processamento histórico é qualitativamente diferente do incremental (treino sobre cinco anos), manter um caminho batch ao lado do speed é razoável. Ler anos de log em streaming costuma ser caro e lento, retenção de um dia não alimenta treino histórico, e arquiteturas de dados também cobrem treino de modelos.'),
        fill('q4', 'Complete: na arquitetura Lambda, a camada que combina o resultado do batch com o da speed para consulta chama-se ___.', `camadas = ["batch", "speed", "___"]  # a que serve as views combinadas`, ['serving', 'serviço', 'servico', 'serve'], 'A camada serving expõe as views e junta o resultado do batch (histórico exato) ao da speed (recente).'),
        mcq('q5', 'Na Kappa, o time quer reprocessar o mês passado, mas o tópico tem retenção de três dias. O que isso revela sobre o desenho?', 'a', [
          'A premissa de reprocessar pelo log falha: a retenção precisa cobrir o histórico que se pretende recalcular, ou é preciso um armazenamento frio com o histórico',
          'Nada, porque a Kappa recalcula tudo a partir do estado interno do job, que guarda indefinidamente todos os eventos que já passaram por ele',
          'Que o tópico deve ser compactado, pois compactação aumenta automaticamente a retenção para o período necessário ao reprocessamento',
          'Que o job deve ser reescrito em batch, o que elimina a necessidade de qualquer fonte de dados histórica para recalcular o mês anterior e dispensa o log, já que o resultado fica salvo no próprio código'
        ], 'Reprocessar exige que a fonte (log ou arquivo histórico) ainda tenha os eventos. O estado do job não guarda eventos brutos; compactação reduz o histórico a um valor por chave em vez de ampliá-lo; e qualquer recálculo, em batch ou streaming, precisa dos dados de origem.'),
        mcq('q6', 'Um titular pede a eliminação de seus dados. A empresa usa Lambda com dataset mestre imutável, view batch, view speed e serving. Qual conclusão técnica é correta (sem substituir orientação jurídica)?', 'd', [
          'Basta apagar a linha na serving, pois as demais camadas se atualizam sozinhas assim que a consulta final deixa de retornar o registro',
          'A imutabilidade do mestre garante que o dado já não é pessoal, pois eventos antigos perdem a ligação com o titular com o passar do tempo',
          'Basta aguardar a próxima execução do batch, que por definição reescreve o dataset mestre e remove sozinho qualquer dado de titulares, mesmo que existam cópias derivadas e backups',
          'O pedido precisa ser tratado em todas as camadas e cópias, e a imutabilidade do mestre exige um mecanismo próprio de eliminação ou de reescrita controlada'
        ], 'Dado derivado e dado bruto vivem em várias cópias; a eliminação deve alcançá-las (e a política de backups), e arquivos imutáveis pedem reescrita ou eliminação planejada. Apagar só a serving deixa o dado nas outras camadas; o tempo não anonimiza nada; e o batch lê o mestre, não o reescreve por conta própria.'),
        mcq('q7', 'Qual afirmação descreve melhor o trade-off Lambda x Kappa?', 'a', [
          'A Lambda troca simplicidade por correção retroativa fácil via batch; a Kappa simplifica ao ter uma lógica só, mas depende de log retido e de reprocessamento caro',
          'A Kappa exige duas bases de código e a Lambda uma só, porque a Lambda processa tudo em streaming e a Kappa em lotes noturnos',
          'As duas têm o mesmo custo operacional, e a única diferença é que a Lambda é usada com Kafka e a Kappa com armazenamento de objetos',
          'A Lambda elimina a necessidade de dataset mestre, enquanto a Kappa o exige imutável; ambas dispensam qualquer controle de privacidade'
        ], 'Lambda: duas camadas de processamento (mais manutenção) em troca de recomputar o histórico em batch; Kappa: um caminho só, ao custo de reter o log e de reprocessamentos completos demorados. As alternativas invertem as arquiteturas, igualam custos sem base e ignoram que privacidade vale para ambas.'),
        fill('q8', 'Complete o termo: na Kappa, refazer um resultado depois de corrigir a lógica chama-se ___ (reler o log com a nova versão).', `acao = "___"  # recalcular as views a partir do bruto`, ['reprocessamento', 'reprocessar', 'reprocessing'], 'Reprocessamento é reler o histórico com a lógica corrigida e gerar a nova saída; na Kappa ele ocorre pelo próprio log.')
      ]
    },
    {
      id: 'bda-17-event-sourcing-e-cqrs',
      title: 'Event sourcing e CQRS',
      goal: 'Entender o log de eventos como fonte da verdade, derivar projeções, reconstruir estado e separar escrita de leitura (CQRS), incluindo o impacto na privacidade.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Estado atual x histórico de eventos',
            'Em um banco tradicional guardamos o ESTADO ATUAL: a conta tem saldo 80, e a cada operação sobrescrevemos o número. Quem chegou a 80, quando e por quê? Perdido. EVENT SOURCING inverte: o que se guarda, de forma imutável e em ordem, são os FATOS (\'Depositou 100\', \'Sacou 30\'); o estado atual é DERIVADO ao aplicar os eventos em sequência. O log de eventos é a fonte da verdade; qualquer estado é uma consequência reconstruível. Ganhos: auditoria natural, \'viagem no tempo\' (qual era o estado ontem?), capacidade de criar novas visões depois e de reprocessar após corrigir um bug. Eventos têm nomes no passado e descrevem algo que já aconteceu (\'PedidoPago\'), diferentes de comandos (\'PagarPedido\'), que são pedidos que podem ser recusados.'
          ),
          sl(
            'Simulação: reconstruir, voltar no tempo, snapshot e outra projeção',
            'Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo (armazenamento, concorrência, versões). A função aplicar é a regra de negócio; reconstruir percorre os eventos. Note: estado no seq 3 mostra o passado; o snapshot (um instantâneo do estado em um seq) evita reler tudo; e uma segunda projeção (contagem por tipo) sai do MESMO log sem mexer na primeira. O saque inválido (500) está registrado como fato, mas a projeção o ignora pela regra.',
            `# Event sourcing: o log de eventos é a fonte da verdade; o saldo é só uma projeção.
eventos = [
    {"seq": 1, "conta": "A", "tipo": "Depositou", "valor": 100},
    {"seq": 2, "conta": "A", "tipo": "Sacou", "valor": 30},
    {"seq": 3, "conta": "B", "tipo": "Depositou", "valor": 50},
    {"seq": 4, "conta": "A", "tipo": "Sacou", "valor": 500},   # tentativa inválida registrada
    {"seq": 5, "conta": "B", "tipo": "Sacou", "valor": 20},
    {"seq": 6, "conta": "A", "tipo": "Depositou", "valor": 10},
]

def aplicar(saldos, ev):
    s = saldos.get(ev["conta"], 0)
    if ev["tipo"] == "Depositou":
        s += ev["valor"]
    elif ev["tipo"] == "Sacou" and ev["valor"] <= s:
        s -= ev["valor"]            # saque acima do saldo é ignorado pela projeção
    saldos[ev["conta"]] = s

def reconstruir(eventos, ate=None):
    saldos = {}
    for ev in eventos:
        if ate is not None and ev["seq"] > ate:
            break
        aplicar(saldos, ev)
    return saldos

print("estado atual     :", reconstruir(eventos))
print("estado no seq 3  :", reconstruir(eventos, ate=3))   # viagem no tempo

# projeção incremental com checkpoint (snapshot)
snapshot = {"seq": 3, "estado": reconstruir(eventos, ate=3)}
estado = dict(snapshot["estado"])
for ev in eventos:
    if ev["seq"] > snapshot["seq"]:
        aplicar(estado, ev)
print("snapshot + resto :", estado)

# nova projeção (outra "visão" do mesmo log): contagem de operações por tipo
cont = {}
for ev in eventos:
    cont[ev["tipo"]] = cont.get(ev["tipo"], 0) + 1
print("projecao 2       :", cont)

# --- saída (executada de verdade) ---
# estado atual     : {'A': 80, 'B': 30}
# estado no seq 3  : {'A': 70, 'B': 50}
# snapshot + resto : {'A': 80, 'B': 30}
# projecao 2       : {'Depositou': 3, 'Sacou': 3}`
          ),
          sl(
            'Projeções e CQRS',
            'PROJEÇÃO (ou read model) é uma visão derivada dos eventos, otimizada para uma consulta: saldo por conta, extrato, ranking. CQRS (Command Query Responsibility Segregation) é separar o modelo de ESCRITA do de LEITURA. Lado de escrita: recebe um comando, valida contra o estado atual, e se aceitar registra um evento. Lado de leitura: um processo assina os eventos e atualiza as projeções (em tabela relacional, índice de busca, cache...), cada uma moldada ao que a tela precisa. Como a projeção é atualizada DEPOIS do evento, a leitura é eventualmente consistente: logo após escrever, a consulta pode ainda mostrar o valor antigo. Erro comum: esperar leitura imediata da própria escrita sem desenhar para isso (por exemplo, mostrar o resultado do comando na resposta, ou aguardar a projeção alcançar aquele evento). CQRS pode existir sem event sourcing, e vice-versa; combinam bem, mas são decisões independentes.'
          ),
          sl(
            'Reconstrução, snapshots, evolução e idempotência',
            'Reconstruir percorrendo milhões de eventos fica lento: por isso se guardam snapshots periódicos (estado + número do último evento incluído) e se reaplica só o resto, como na simulação. Atenção a pontos de falha: (1) EVOLUÇÃO DE ESQUEMA: eventos antigos continuam no log com o formato antigo, então a leitura precisa tolerar versões (campos novos opcionais, conversão de eventos antigos ao ler). Nunca reescreva o passado. (2) IDEMPOTÊNCIA da projeção: ao reprocessar após falha, o mesmo evento pode chegar duas vezes, e aplicar duas vezes um \'somar 100\' corrompe o saldo; guarde o último seq aplicado e ignore repetidos. (3) ORDEM: eventos de uma mesma entidade devem ser aplicados na ordem (a chave de partição, da lição 15, ajuda). (4) CORREÇÃO: erro de dado se corrige com um novo evento compensatório (\'EstornoRealizado\'), não editando o evento antigo.'
          ),
          sl(
            'Quando usar e quando não usar',
            'Use quando auditoria e histórico são requisitos centrais (finanças, logística, conformidade), quando várias visões diferentes do mesmo fato são necessárias, ou quando a capacidade de reprocessar compensa a complexidade. Evite quando o domínio é simples (um cadastro CRUD), quando o histórico não importa, quando a equipe não domina consistência eventual, ou quando a consulta \'valor atual\' precisa ser sempre imediatamente consistente e simples. Custos reais: mais componentes, curva de aprendizado, dificuldade de consultas ad hoc no log bruto, versionamento de eventos e volume de armazenamento. Event sourcing não é \'banco de dados melhor\': é uma troca consciente de simplicidade por rastreabilidade e flexibilidade.'
          ),
          sl(
            'Privacidade: eventos imutáveis e dados pessoais',
            'O log é imutável por desenho, o que conflita com eliminar dados pessoais quando um titular pede (sempre com orientação jurídica sobre o que deve ser eliminado, anonimizado ou retido por obrigação legal). Estratégias de arquitetura: (1) MINIMIZAR: não gravar dado pessoal no evento; guardar só um identificador pseudonimizado (HMAC com segredo guardado à parte; pseudonimizar NÃO é anonimizar, pois quem tem a chave religa o dado) e manter os dados pessoais em um cadastro separado que pode ser apagado. (2) CRIPTO-ELIMINAÇÃO (crypto-shredding): cifrar os campos pessoais com uma chave por titular; para eliminar, destrói-se a chave e o conteúdo antigo fica ilegível. Exige gestão de chaves sólida e cuidado para não deixar cópias em claro em projeções, logs ou backups. (3) Projeções também têm dado pessoal e precisam ser reconstruídas ou limpas. Criptografe em repouso e em trânsito e registre acessos (auditoria sem dado pessoal nos logs).'
          )
        ]
      },
      questions: [
        mcq('q1', 'Em event sourcing, qual é a fonte da verdade e como se obtém o saldo atual de uma conta?', 'c', [
          'A tabela de saldos, que é atualizada a cada comando; o log de eventos é só um registro opcional de auditoria e pode ser apagado depois',
          'O último evento da conta, que já contém o saldo total acumulado e dispensa a leitura dos eventos anteriores em qualquer situação',
          'O log imutável de eventos; o saldo é derivado aplicando em ordem os eventos da conta, ou um snapshot mais os eventos seguintes',
          'O cache de consultas, que guarda o saldo calculado e é a única cópia confiável quando o log e o banco divergem entre si'
        ], 'O estado é uma consequência do log: reaplica-se a sequência (com snapshot para acelerar). A tabela de saldos é uma projeção, não a verdade; um evento descreve um fato, não o total; e o cache é cópia derivada que pode ser descartada e reconstruída.'),
        mcq('q2', 'Descobre-se um bug na regra que calcula o saldo, em produção há meses. Em event sourcing, qual é a abordagem coerente com o padrão?', 'd', [
          'Editar os eventos antigos para refletirem o cálculo certo, já que o log precisa espelhar a regra de negócio vigente na data da consulta',
          'Apagar o log e pedir aos usuários que reenviem seus comandos, pois o histórico incorreto não tem utilidade depois que a regra muda',
          'Manter o bug nos dados históricos e aplicar a regra corrigida só a partir de hoje, porque reconstruir projeções não é suportado pelo padrão',
          'Corrigir a regra e reconstruir as projeções relendo os eventos, que permanecem intactos, validando o resultado antes de trocar a visão antiga'
        ], 'Como o estado é derivado, corrigir o código e reconstruir a projeção a partir de eventos imutáveis é o caminho natural. Reescrever eventos destrói a auditoria; apagar o log elimina a fonte da verdade; e a reconstrução de projeções é justamente uma vantagem do padrão.'),
        mcq('q3', 'Um usuário envia uma alteração de endereço e, ao recarregar a tela imediatamente, vê o endereço antigo. O sistema usa CQRS com projeção assíncrona. Qual é o diagnóstico?', 'b', [
          'O evento foi perdido, pois CQRS grava a escrita em uma base e a leitura em outra, sem relação entre elas, e portanto não há como corrigir',
          'Consistência eventual: a projeção de leitura ainda não aplicou o evento; a tela pode usar o resultado do comando ou aguardar a projeção alcançar o evento',
          'O comando foi rejeitado silenciosamente, já que em CQRS a leitura reflete o estado exato do instante da escrita e nunca atrasa',
          'O snapshot expirou, e o sistema precisa ser reiniciado para que as consultas voltem a enxergar eventos gravados nos últimos minutos'
        ], 'A projeção é atualizada depois do evento, então há uma janela em que a leitura está atrasada; o desenho deve tratar isso. CQRS não perde eventos por separar modelos, a leitura em geral NÃO é instantânea, e snapshots não expiram de forma a esconder eventos recentes.'),
        fill('q4', 'Complete: um instantâneo periódico do estado, usado para não reler todos os eventos, chama-se ___.', `# estado + número do último evento aplicado
tecnica = "___"`, ['snapshot', 'checkpoint', 'instantâneo', 'instantaneo'], 'O snapshot guarda o estado em certo ponto do log; reconstrói-se aplicando só os eventos posteriores a ele.'),
        mcq('q5', 'Uma projeção que soma depósitos foi reiniciada após uma falha e reprocessou 200 eventos já aplicados; os saldos ficaram acima do real. O que deveria existir?', 'b', [
          'Mais réplicas do log de eventos, pois a duplicação de aplicação decorre de falta de cópias do dado na camada de armazenamento',
          'Idempotência: registrar o último seq aplicado (ou chave única por evento) e ignorar eventos repetidos ao reprocessar',
          'Uma janela de tempo menor no consumidor, de modo que eventos antigos sejam descartados após poucos segundos de espera pelo sistema',
          'Compactação do log por chave, que remove automaticamente os eventos que a projeção já tenha aplicado pelo menos uma vez'
        ], 'Reprocessar é normal em falhas; a projeção precisa tolerar repetições, guardando até onde já aplicou. Réplicas não impedem aplicar duas vezes, janela curta descartaria eventos legítimos e compactar o log apagaria fatos que são a fonte da verdade.'),
        mcq('q6', 'Quando event sourcing é uma escolha ruim?', 'd', [
          'Em sistemas financeiros com exigência de auditoria completa, pois o padrão impede registrar qualquer operação inválida de forma permanente, o que o torna incompatível com ambientes regulados',
          'Em domínios com várias visões do mesmo dado, já que o padrão só permite uma projeção por log de eventos para evitar conflito',
          'Em plataformas que precisam reprocessar após corrigir erros, porque eventos imutáveis tornam a correção de lógica impossível depois',
          'Em um cadastro simples, sem requisito de histórico, onde o custo de eventos, projeções e consistência eventual supera qualquer benefício'
        ], 'O padrão paga seu custo quando histórico, auditoria, múltiplas visões ou reprocessamento importam; em um CRUD simples só acrescenta complexidade. As outras alternativas descrevem benefícios do padrão como se fossem proibições, e vários projetos têm diversas projeções do mesmo log.'),
        mcq('q7', 'Um evento \'CadastroCriado\' contém nome e CPF em claro e está em um log imutável. Chega um pedido de eliminação de titular. Qual projeto reduziria o problema desde o início (sem substituir orientação jurídica)?', 'c', [
          'Reescrever manualmente os blocos do log, sem registro, já que logs imutáveis podem ser editados livremente por quem opera o armazenamento',
          'Trocar o CPF por um hash simples sem sal e declarar o dado anonimizado, porque funções de hash são irreversíveis e eliminam o vínculo com o titular',
          'Não gravar dado pessoal no evento: guardar um identificador pseudonimizado e manter os dados em cadastro apagável, ou cifrar campos com chave por titular e destruir a chave',
          'Aumentar a retenção do log para garantir que o dado fique disponível se o titular voltar a solicitar o que já foi eliminado'
        ], 'Minimizar e separar (ou cripto-eliminar) permite atender pedidos sem reescrever o passado. Editar o log às escondidas quebra auditoria; hash simples de CPF é facilmente revertido por tentativa (espaço pequeno) e pseudonimizar não é anonimizar; ampliar a retenção agrava o risco.'),
        fill('q8', 'Complete: uma visão derivada dos eventos e otimizada para uma consulta específica chama-se ___.', `# saldo_por_conta, extrato, ranking...
conceito = "___"  # read model`, ['projeção', 'projecao', 'projection', 'read model'], 'Projeção (read model) é uma visão derivada dos eventos, reconstruível a qualquer momento a partir do log.')
      ]
    },
    {
      id: 'bda-18-joins-e-estado-em-streaming',
      title: 'Joins e estado em streaming',
      goal: 'Entender joins stream-stream e stream-tabela, janelas de join, crescimento do estado e TTL, e diagnosticar perdas e estouros de estado.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Por que juntar fluxos é mais difícil que juntar tabelas',
            'Em SQL em lote, um JOIN enxerga as duas tabelas completas. Em streaming, os dados não terminam e chegam em ordens e atrasos diferentes: a impressão de um anúncio pode chegar antes ou depois do clique. Para juntar, o sistema precisa GUARDAR (estado) o que já viu de um lado, esperando o parceiro do outro lado. Isso traz três perguntas: quanto tempo esperar pelo parceiro? Quanto estado guardar? O que fazer se o parceiro chegar depois do prazo? Estado e checkpoints já apareceram nas lições sobre Flink, e janelas e watermarks no curso Intermediário; aqui o foco é o join e o custo de memória que ele cria.'
          ),
          sl(
            'Join stream-stream com janela, e stream-tabela',
            'STREAM-STREAM: os dois lados são fluxos; só se casam eventos cuja diferença de tempo cabe em uma JANELA DE JOIN (ex.: clique em até 10 s após a impressão da mesma \'ad\'). Cada lado guarda no estado os eventos recentes para casar com os que chegam do outro. STREAM-TABELA (enriquecimento): um lado é um fluxo e o outro uma tabela de consulta (como \'plano do usuário\'); para cada evento, busca-se o valor corrente da tabela. Não há janela, mas há uma armadilha: o valor da tabela pode mudar entre o evento e a consulta, ou a chave pode não existir ainda (\'desconhecido\'). A tabela costuma ser alimentada por um fluxo de mudanças (changelog) mantido em estado local, ou consultada em um serviço externo (mais lento, e mais um ponto de falha). A simulação abaixo (didática, Python puro) mostra os dois casos e o crescimento do estado.',
            `from collections import defaultdict

# stream-stream join com janela: clique casa com impressão da mesma 'ad' em até 10s
JANELA = 10
impressoes = {}   # estado: ad -> lista de tempos
TTL = 10          # descarta estado mais antigo que o watermark - TTL

def processar(evento, wm):
    tipo, ad, t = evento
    saidas = []
    if tipo == "imp":
        impressoes.setdefault(ad, []).append(t)
    else:
        for ti in impressoes.get(ad, []):
            if 0 <= t - ti <= JANELA:
                saidas.append((ad, ti, t))
    # limpeza de estado
    for a in list(impressoes):
        impressoes[a] = [x for x in impressoes[a] if x >= wm - TTL]
        if not impressoes[a]:
            del impressoes[a]
    return saidas

fluxo = [("imp", "ad1", 1), ("imp", "ad2", 2), ("clk", "ad1", 5), ("imp", "ad1", 8),
         ("clk", "ad2", 20), ("clk", "ad1", 30), ("imp", "ad3", 31)]
wm = 0
for ev in fluxo:
    wm = max(wm, ev[2])
    print(ev, "-> join:", processar(ev, wm), "| estado:", {a: len(v) for a, v in impressoes.items()})

print("--- stream x tabela (enriquecimento) ---")
tabela = {"u1": "free", "u2": "premium"}
for evento in [("u1", "login"), ("u2", "login"), ("u3", "login")]:
    plano = tabela.get(evento[0], "desconhecido")   # busca o valor atual da tabela
    print(evento, "->", plano)
tabela["u1"] = "premium"
print(("u1", "compra"), "->", tabela.get("u1"))

print("--- sem TTL o estado só cresce ---")
estado = []
for t in range(1, 1001):
    estado.append(t)
print("itens no estado sem limpeza:", len(estado))
estado = [x for x in estado if x >= 1000 - 10]
print("itens com TTL=10          :", len(estado))

# --- saída (executada de verdade) ---
# ('imp', 'ad1', 1) -> join: [] | estado: {'ad1': 1}
# ('imp', 'ad2', 2) -> join: [] | estado: {'ad1': 1, 'ad2': 1}
# ('clk', 'ad1', 5) -> join: [('ad1', 1, 5)] | estado: {'ad1': 1, 'ad2': 1}
# ('imp', 'ad1', 8) -> join: [] | estado: {'ad1': 2, 'ad2': 1}
# ('clk', 'ad2', 20) -> join: [] | estado: {}
# ('clk', 'ad1', 30) -> join: [] | estado: {}
# ('imp', 'ad3', 31) -> join: [] | estado: {'ad3': 1}
# --- stream x tabela (enriquecimento) ---
# ('u1', 'login') -> free
# ('u2', 'login') -> premium
# ('u3', 'login') -> desconhecido
# ('u1', 'compra') -> premium
# --- sem TTL o estado só cresce ---
# itens no estado sem limpeza: 1000
# itens com TTL=10          : 11`
          ),
          sl(
            'Lendo a simulação: o que o estado faz',
            'Três observações da saída acima. (1) O clique de ad1 em t=5 casou com a impressão de t=1 (diferença 4, dentro de 10); a impressão de t=8 ficou à espera. (2) O clique de ad2 em t=20 NÃO gerou resultado: a impressão de t=2 já estava fora da janela (diferença 18), e foi descartada pelo TTL. Quando o parceiro chega depois do prazo, o join o perde, e isso precisa ser aceito como regra de negócio ou tratado (janela maior, join externo emitindo \'sem par\'). (3) Sem limpeza o estado cresce sem parar (1000 itens), com TTL ficam 11: o estado é proporcional à janela multiplicada pela taxa de eventos. Erro comum: esquecer o limite de tempo em um join stream-stream; o job funciona nos testes e estoura a memória semanas depois.',
            `# trecho da saída executada acima
# ('clk', 'ad1', 5)  -> join: [('ad1', 1, 5)]
# ('clk', 'ad2', 20) -> join: []   (impressão de t=2 já expirou)
# itens no estado sem limpeza: 1000
# itens com TTL=10          : 11`
          ),
          sl(
            'Crescimento de estado, TTL e chaves quentes',
            'O estado de um join fica em memória/disco local do operador (com checkpoint, visto nas lições sobre Flink) particionado por chave do join. Controles: (1) TTL: descartar estado mais velho que o watermark menos um prazo, definido pela janela de negócio. (2) Janela proporcional: dobrar a janela dobra o estado. (3) Estado grande exige armazenamento de estado em disco (LSM-tree, vista antes) e checkpoints incrementais; checkpoints longos aumentam o tempo de recuperação. (4) CHAVE QUENTE (skew): se uma chave concentra muitos eventos (um anúncio muito popular), a partição dela fica sobrecarregada e seu estado é desproporcional; mitigue com pré-agregação, subdivisão da chave (salting) ou limites. (5) Monitore o tamanho do estado ao longo do tempo: curva que só sobe é sinal de falta de TTL.'
          ),
          sl(
            'Falhas e armadilhas de correção',
            'Eventos ATRASADOS: se chegam depois do watermark, o estado do parceiro pode já ter sido descartado, e o join perde o par silenciosamente; meça o percentual de eventos descartados. DUPLICATAS (reentrega de mensagens, lição 15) geram pares repetidos: deduplique por id de evento antes do join ou torne a saída idempotente. JOIN EXTERNO (outer): para emitir \'impressão sem clique\' o sistema só pode decidir depois que a janela fecha, então a saída tem atraso mínimo igual à janela. SEMÂNTICA DE TEMPO: use tempo de evento, não de processamento, senão o resultado muda ao reprocessar. ENRIQUECIMENTO: a versão da tabela usada deve ser a vigente no tempo do evento se a regra de negócio exigir (preço no momento da compra), não a de agora.'
          ),
          sl(
            'Privacidade e segurança do estado',
            'O estado de um join é uma cópia de dados, muitas vezes com identificadores de pessoas (usuário, dispositivo, endereço IP). Trate-o como dado de produção: (1) minimize: junte por identificador pseudonimizado (HMAC com segredo guardado à parte; isso NÃO é anonimizar), não por e-mail ou CPF em claro; (2) TTL é também política de retenção: a janela define quanto tempo o dado pessoal fica retido no estado; (3) checkpoints e snapshots de estado vão para armazenamento: criptografe em repouso, restrinja acesso e defina prazo de expiração; (4) logs do job não devem imprimir eventos completos. (5) Em enriquecimento com tabela de clientes, exponha só os campos necessários à finalidade. Isto é visão geral técnica e não substitui orientação jurídica sobre LGPD.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Num join stream-stream entre impressões e cliques (janela de 10 s), um clique chega 18 s depois da impressão correspondente e não aparece no resultado. Qual é a explicação correta?', 'd', [
          'O join stream-stream só funciona quando as duas mensagens chegam no mesmo milissegundo, e qualquer atraso invalida o casamento e, por isso, cliques tardios exigem reiniciar o job a cada tentativa de reenvio',
          'O broker apagou a impressão por compactação, e a solução é trocar a chave do join por outra com menos atualizações por minuto',
          'A janela de join mede o tamanho do lote de entrada, e 18 segundos excedem o número máximo de eventos permitidos por janela',
          'A diferença de tempo excede a janela do join, e o estado da impressão já pode ter sido descartado; é regra do desenho, não perda de dados na rede'
        ], 'A janela define a diferença máxima de tempo para casar eventos e o TTL limpa o que ficou fora dela; para pegar cliques tardios é preciso ampliar a janela (com mais estado) ou aceitar a perda. Não exige simultaneidade, não depende de compactação do broker e a janela é de tempo, não de contagem.'),
        mcq('q2', 'Um job com join stream-stream roda bem por três semanas e depois falha com falta de memória; o gráfico do tamanho do estado só sobe. Qual é a causa mais provável e a correção?', 'b', [
          'Falta de partições no tópico de saída, pois o estado do join é gravado na saída e cresce com o número de partições dela',
          'Ausência de TTL ou de limite de tempo no estado do join; configurar expiração ligada à janela de negócio e monitorar o tamanho do estado',
          'O watermark está adiantado demais; basta desligar o watermark para que o estado seja descartado de forma instantânea após cada evento',
          'O job usa tempo de evento em vez de tempo de processamento, o que dobra o consumo de memória e exige trocar o modelo de tempo'
        ], 'Estado sem expiração acumula para sempre, e o sintoma de curva crescente por semanas é clássico; TTL proporcional à janela resolve. O estado fica no operador, não no tópico de saída; sem watermark o sistema não sabe quando expirar nada; e tempo de evento é o modelo correto, não a causa do vazamento.'),
        mcq('q3', 'Num enriquecimento stream-tabela, um evento de compra de ontem é enriquecido com o preço da tabela de hoje, mudando o valor do relatório. O que corrigir?', 'a', [
          'Usar a versão da tabela vigente no tempo do evento (ou gravar o preço no próprio evento), em vez do valor corrente no momento do processamento',
          'Trocar o join por um join stream-stream sem janela, que devolve o primeiro valor já visto da tabela de preços, evitando que a tabela precise ser mantida em estado ou consultada',
          'Reduzir o TTL para zero, porque assim a tabela de preços é consultada apenas uma vez por dia e o relatório não oscila',
          'Desligar o enriquecimento e recalcular tudo manualmente em planilha, já que a tabela de preços nunca deve participar de pipelines'
        ], 'A regra de negócio quer o preço na data da compra, então a consulta deve ser temporal (ou o preço já vem no evento). Um join sem janela acumularia estado sem fim, TTL zero descartaria todo o estado útil, e tabelas de referência participam de pipelines normalmente.'),
        fill('q4', 'Complete o conceito: o tempo máximo de vida de um item no estado, depois do qual ele é descartado, chama-se ___.', `estado = limpar_se_mais_velho_que(ttl)  # sigla de "time to live": ___`, ['ttl', 'time to live'], 'TTL (time to live) limita a vida do estado, e portanto o consumo de memória e o tempo de retenção de dado pessoal.'),
        mcq('q5', 'Um anúncio muito popular concentra 60% dos cliques; a partição que o recebe está sempre atrasada e com estado enorme. Qual é o diagnóstico e uma mitigação?', 'd', [
          'Falta de réplicas do tópico; aumentar o fator de replicação equilibra o estado do join entre as partições automaticamente',
          'Excesso de consumidores no grupo; reduzir o número de consumidores para um garante que a ordem seja preservada e a carga se equilibre',
          'Janela curta demais; encurtá-la ainda mais faz o estado da chave popular desaparecer, sem afetar a correção dos resultados',
          'Chave quente (skew): pré-agregar antes do join ou subdividir a chave (salting) distribui a carga e o estado entre mais partições'
        ], 'Dados distribuídos por chave sofrem quando uma chave concentra volume; pré-agregar ou usar salting reparte o trabalho. Replicação protege contra falhas, não equilibra carga; um único consumidor agravaria o atraso; e encurtar a janela perderia pares válidos.'),
        mcq('q6', 'Por que um LEFT/OUTER join em streaming (\'impressão sem clique\') só pode emitir o resultado \'sem par\' depois de um atraso?', 'b', [
          'Porque o resultado \'sem par\' precisa ser gravado em disco antes de ser emitido, e a gravação demora exatamente o tamanho da janela',
          'Porque só sabe que o par não veio depois que a janela do join se fecha; antes disso o clique ainda pode chegar',
          'Porque joins externos usam o tempo de processamento, que é medido a cada hora cheia do relógio',
          'Porque o broker retém mensagens nulas por um período fixo antes de entregá-las ao job de streaming que fará a junção'
        ], 'Decidir ausência exige esperar o prazo em que o par ainda poderia chegar, então a latência mínima é a janela (acrescida do atraso do watermark). Gravação em disco, relógio horário e retenção de nulos no broker não têm relação com isso.'),
        mcq('q7', 'Para minimizar risco de privacidade em um join por usuário, qual prática é adequada (sem substituir orientação jurídica)?', 'c', [
          'Juntar por e-mail em claro, por ser mais fácil depurar, e confiar que o estado interno de um job de streaming nunca é lido por outras pessoas',
          'Guardar o estado do join indefinidamente para auditoria, já que o estado do operador não é considerado cópia de dados pessoais',
          'Juntar por identificador pseudonimizado (HMAC com segredo guardado à parte), TTL mínimo necessário e checkpoints criptografados com acesso restrito',
          'Aplicar um hash sem sal ao CPF, o que torna o dado anonimizado e dispensa os demais controles de segurança sobre o estado'
        ], 'O estado é cópia de dados: pseudonimizar o identificador, limitar a retenção via TTL e proteger checkpoints reduz exposição. Chave em claro amplia o dano de qualquer vazamento, retenção indefinida contradiz minimização e hash simples de CPF é reversível por tentativa, além de pseudonimização não ser anonimização.'),
        fill('q8', 'Complete: no join stream-stream, o intervalo de tempo em que dois eventos podem se casar chama-se janela de ___.', `# janela de ___: intervalo máximo entre impressão e clique
segundos = 10`, ['join', 'junção', 'juncao'], 'A janela de join limita a diferença de tempo entre os eventos que podem ser combinados e, com isso, o estado necessário.')
      ]
    },
    {
      id: 'bda-46-views-materializadas-e-computacao-incremental',
      title: 'Views materializadas e computação incremental',
      goal: 'Comparar recomputar e atualizar incrementalmente um resultado, entender deltas, atraso e consistência, e saber quando a atualização incremental não funciona.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'O que é uma view materializada',
            'Uma VIEW comum é só uma consulta salva: toda vez que alguém a usa, o motor refaz o cálculo sobre as tabelas de origem. Uma VIEW MATERIALIZADA guarda também o RESULTADO em disco, como uma tabela: ler é rápido, porque o cálculo já foi feito. O preço é manter o resultado em dia quando a origem muda. Exemplo: total de vendas por loja sobre uma tabela de milhões de linhas; materializar guarda quatro linhas (uma por loja) e o painel lê só elas. Duas estratégias de atualização (refresh). RECOMPUTAR: apagar o resultado e refazer a consulta inteira, simples e sempre correta, mas o custo é proporcional ao tamanho TOTAL da origem a cada refresh. INCREMENTAL: aplicar só as mudanças desde o último refresh, com custo proporcional ao tamanho das mudanças. Em big data o contraste decide viabilidade: recomputar toda a história a cada minuto pode ser impossível, e aplicar só o novo pode ser barato. Erro comum: tratar a view materializada como se fosse sempre idêntica à origem; ela é uma cópia derivada e pode estar atrasada.'
          ),
          sl(
            'Simulação em SQLite: recomputar x incremental',
            'O código usa SQLite (execução real) e três tabelas: vendas (a origem), delta (registro das mudanças desde o último refresh: cada linha traz a loja, a variação do valor e a variação da quantidade) e resumo (a view materializada). A função recomputar refaz o GROUP BY sobre toda a origem; a função incremental soma os deltas ao resumo com um upsert (INSERT ... ON CONFLICT DO UPDATE, que insere a loja nova ou soma à existente) e esvazia a tabela de deltas. Depois o código confere se o resumo é igual ao cálculo direto, testa uma exclusão (que vira delta negativo) e mostra o caso do máximo. Dados totalmente fictícios, gerados com semente fixa.',
            `import sqlite3, random
random.seed(5)
db = sqlite3.connect(':memory:')
db.executescript('''
CREATE TABLE vendas(id INTEGER PRIMARY KEY, loja TEXT, valor INTEGER);
CREATE TABLE delta(loja TEXT, d_valor INTEGER, d_qtd INTEGER);        -- registro de mudancas
CREATE TABLE resumo(loja TEXT PRIMARY KEY, total INTEGER, qtd INTEGER); -- "view materializada"
''')
lojas = ['norte', 'sul', 'leste', 'oeste']
def inserir(n, ini):
    for i in range(ini, ini + n):
        loja, valor = random.choice(lojas), random.randrange(10, 200)
        db.execute('INSERT INTO vendas VALUES (?,?,?)', (i, loja, valor))
        db.execute('INSERT INTO delta VALUES (?,?,1)', (loja, valor))
inserir(10000, 0)

def recomputar():                      # custo: le TODAS as linhas da tabela base
    db.execute('DELETE FROM resumo')
    db.execute('INSERT INTO resumo SELECT loja, SUM(valor), COUNT(*) FROM vendas GROUP BY loja')
    db.execute('DELETE FROM delta')
    return db.execute('SELECT COUNT(*) FROM vendas').fetchone()[0]

def incremental():                     # custo: le so as mudancas desde o ultimo refresh
    lidas = db.execute('SELECT COUNT(*) FROM delta').fetchone()[0]
    db.execute('''INSERT INTO resumo SELECT loja, SUM(d_valor), SUM(d_qtd) FROM delta GROUP BY loja
                  ON CONFLICT(loja) DO UPDATE SET total = total + excluded.total, qtd = qtd + excluded.qtd''')
    db.execute('DELETE FROM delta')
    return lidas

def verdade():
    return db.execute('SELECT loja, SUM(valor), COUNT(*) FROM vendas GROUP BY loja ORDER BY loja').fetchall()
def view():
    return db.execute('SELECT * FROM resumo ORDER BY loja').fetchall()

print('1o refresh completo: leu', recomputar(), 'linhas')
inserir(100, 10000)
print('view atrasada (antes do refresh) igual a verdade?', view() == verdade())
print('refresh incremental: leu', incremental(), 'linhas | igual a verdade?', view() == verdade())

# correcao e exclusao viram deltas NEGATIVOS
linha = db.execute('SELECT id, loja, valor FROM vendas WHERE id = 5').fetchone()
db.execute('DELETE FROM vendas WHERE id = 5')
db.execute('INSERT INTO delta VALUES (?,?,-1)', (linha[1], -linha[2]))
print('apos exclusao + delta negativo: leu', incremental(), 'linha | igual?', view() == verdade())

# MAX nao e incremental sob exclusao: sem o valor antigo nao da para saber o novo maximo
mx = db.execute('SELECT id, valor FROM vendas WHERE loja="sul" ORDER BY valor DESC LIMIT 1').fetchone()
print('maximo da loja sul:', mx[1], '-> ao excluir essa linha, o novo maximo exige reler a loja:',
      db.execute('SELECT COUNT(*) FROM vendas WHERE loja="sul"').fetchone()[0], 'linhas')

# Saída real (executado nesta máquina):
# 1o refresh completo: leu 10000 linhas
# view atrasada (antes do refresh) igual a verdade? False
# refresh incremental: leu 100 linhas | igual a verdade? True
# apos exclusao + delta negativo: leu 1 linha | igual? True
# maximo da loja sul: 199 -> ao excluir essa linha, o novo maximo exige reler a loja: 2518 linhas`
          ),
          sl(
            'Lendo a saída: custo, atraso e correção',
            'O primeiro refresh completo leu 10000 linhas. Entraram 100 vendas novas: antes do refresh, o resumo está diferente da verdade (resultado atrasado: é o trade-off de consistência da view materializada). O refresh incremental leu só 100 linhas (a quantidade de mudanças, e não o tamanho total) e deixou o resumo igual ao cálculo direto. A exclusão da venda 5 foi tratada com um delta NEGATIVO (valor negado, quantidade -1), e o incremental leu 1 linha e continuou correto. Isso funciona porque SUM e COUNT são operações que admitem DESFAZER: somar -v desfaz somar +v. Uma atualização de valor vira dois deltas, um negativo com o valor antigo e um positivo com o novo. Por isso o registro de mudanças deve guardar o valor ANTIGO, não só o novo.'
          ),
          sl(
            'Quando o incremental não basta',
            'Nem toda agregação é incremental sob exclusões. MAX e MIN não se desfazem: se a linha excluída era a de maior valor, o novo máximo só se descobre relendo os dados do grupo; no código, a loja sul tem máximo 199 e excluí-lo exigiria reler as 2518 linhas da loja. Contagem de distintos exata, mediana e percentis têm problema parecido (soluções aproximadas com sketches, vistas na lição de estruturas probabilísticas, ajudam). Joins também complicam: a mudança de uma linha de uma tabela pode afetar muitas linhas do resultado. Alternativas: recomputar apenas os GRUPOS afetados (a loja do dado alterado), manter estruturas auxiliares (por exemplo, um índice ordenado por grupo para o máximo), ou aceitar recomputação periódica completa como correção de deriva. Regra prática: se a operação for somável e desfazível, incremental é seguro; se não for, defina a fronteira entre incremental e recomputação parcial. Lembre também que erros acumulam: um delta perdido ou aplicado duas vezes corrompe o resumo para sempre, então refresh incremental deve ser idempotente ou transacional (veja exactly-once) e deve ter uma conferência periódica contra o cálculo completo.'
          ),
          sl(
            'Atraso, consistência e quem usa a view',
            'Há três escolhas de quando atualizar. (1) Imediata, junto com cada escrita na origem: resultado sempre fresco, mas cada escrita fica mais lenta e acoplada. (2) Periódica (a cada N minutos): barata, com atraso conhecido e limitado. (3) Sob demanda: atualiza quando alguém pede. A decisão deve ser guiada por um SLO de frescor (lição de confiabilidade): o painel diário aceita horas; um alerta de fraude, segundos. Dois cuidados de consistência. Primeiro, o resultado reflete um instante só se o refresh ler a origem de forma consistente (um snapshot, como na lição de isolamento); caso contrário, o resumo mistura estados. Segundo, quem lê deve saber o frescor: exponha a data da última atualização junto com o número. Em lagos e warehouses em nuvem, o recurso existe com nomes e limitações diferentes (quais consultas permitem atualização incremental varia conforme a documentação do produto na versão em uso). Streaming é o mesmo raciocínio em contínuo: o estado de uma agregação em janela é uma view materializada atualizada por deltas.'
          ),
          sl(
            'Custo, privacidade e checklist',
            'Custo: a view materializada troca armazenamento extra e custo de refresh por leitura barata. Vale a pena quando a consulta é cara, lida muitas vezes e tolera algum atraso. Não vale quando a origem muda mais depressa do que a view é lida, pois você paga refresh sem aproveitar. Privacidade: uma view materializada é uma CÓPIA derivada e herda as obrigações da origem. Se agregar por pessoa ou por pequenas faixas, ela pode guardar dado pessoal; aplique controle de acesso, retenção e eliminação a ela também. No pedido de exclusão de uma pessoa, o dado some da origem, mas permanece nos resumos até o próximo refresh (e para sempre se o resumo guardar o valor da pessoa sem delta de remoção), então inclua as views materializadas no inventário de dados e no processo de eliminação. Prefira agregar em níveis que não identifiquem indivíduos. Checklist: a operação é somável e desfazível? Há registro de mudanças com valor antigo? Qual o SLO de frescor? Como detectar deriva? Há conferência periódica? A view está no inventário de privacidade? Qual o custo de refresh comparado ao ganho de leitura? Esta lição não substitui orientação jurídica sobre eliminação de dados.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma view materializada guarda o total de vendas por loja de uma tabela com milhões de linhas. Qual é a vantagem principal e o custo associado?', 'd', [
          'Garantia de resultado idêntico à origem, ao custo de leituras mais lentas do que as de uma view comum sem materialização',
          'Eliminação do armazenamento da origem, pois o resumo substitui as linhas originais',
          'Cálculo mais barato da origem, ao custo de perder a possibilidade de agregação em outras dimensões',
          'Leitura rápida, pois o resultado já está calculado, ao custo de armazenar a cópia e mantê-la atualizada'
        ], 'Materializar troca espaço e custo de refresh por leitura barata. A view materializada pode estar atrasada, não substitui a origem e a origem continua disponível para outras agregações.'),
        mcq('q2', 'Entram 100 vendas novas em uma origem de 10 mil linhas, e o refresh incremental lê só 100 linhas. De que depende o custo desse tipo de refresh?', 'b', [
          'Do tamanho total da origem, pois o resultado precisa ser conferido linha a linha',
          'Do tamanho das mudanças desde o último refresh, e não do tamanho total da origem',
          'Do número de colunas da origem, independentemente da quantidade de linhas alteradas',
          'Do número de leitores da view, que cada vez que consultam provocam o recálculo'
        ], 'No incremental, só os deltas são lidos. O tamanho total da origem é o custo do recomputar, o número de colunas não é o fator principal e o refresh não é disparado por leitores.'),
        mcq('q3', 'Uma venda é excluída e o resumo continua correto porque foi aplicado um delta negativo. Por que isso funciona com SUM e COUNT, mas não com MAX?', 'c', [
          'MAX exige mais memória do que SUM, e o motor recusa deltas negativos nessa operação',
          'SUM e COUNT guardam os valores do grupo e por isso encontram o que remover',
          'SUM e COUNT permitem desfazer uma parcela com a operação inversa, enquanto o novo máximo exige reler os valores restantes',
          'MAX é calculado só na origem e não pode ser materializado'
        ], 'Somar o valor negativo desfaz a soma; para o máximo, sem os demais valores não há como saber o próximo maior. Os resumos de SUM e COUNT guardam só o acumulado, e MAX pode ser materializado (com recomputação do grupo afetado).'),
        fill('q4', 'Complete com o nome da operação que insere a linha se a chave não existe e soma à existente se já existe (conflito na chave).', `INSERT INTO resumo SELECT loja, SUM(d_valor), SUM(d_qtd) FROM delta GROUP BY loja
ON CONFLICT(loja) DO ___ SET total = total + excluded.total`, ['update'], 'ON CONFLICT DO UPDATE atualiza a linha existente (upsert) em vez de falhar.'),
        mcq('q5', 'Um painel lê o resumo logo após 100 vendas serem inseridas e antes do próximo refresh, e vê números diferentes dos da origem. Qual é a leitura correta da situação?', 'a', [
          'É o atraso esperado de uma view materializada; o frescor aceitável deve estar definido como um SLO e a data da última atualização, visível',
          'É um bug de corrupção, e o resumo deve ser apagado e recalculado após cada escrita',
          'É um erro dos leitores, que deveriam consultar a origem para evitar divergências',
          'É uma falha do upsert, que não deveria permitir qualquer diferença temporária entre origem e resumo'
        ], 'A divergência temporária é inerente ao refresh periódico; o que importa é o atraso estar dentro do SLO e ser visível. Não é corrupção, mandar todos à origem anula o ganho da view e o upsert só entra no refresh.'),
        mcq('q6', 'Uma equipe precisa do máximo por grupo atualizado quando há exclusões, e o refresh incremental simples calcula valores errados. Qual abordagem é adequada?', 'b', [
          'Aplicar deltas negativos também ao máximo, pois a subtração funciona para qualquer agregação',
          'Recomputar só os grupos afetados pelas exclusões, ou manter uma estrutura auxiliar ordenada por grupo',
          'Parar de aceitar exclusões na origem, pois a view materializada exige tabelas só de inserção para manter os resultados corretos',
          'Trocar o máximo pela média, para que o incremental volte a funcionar sem outras mudanças'
        ], 'Reler só os grupos tocados limita o custo e corrige o máximo; uma estrutura auxiliar também resolve. Subtrair não funciona para MAX, proibir exclusões ignora requisitos (inclusive de privacidade) e trocar a métrica muda o significado do resultado.'),
        mcq('q7', 'Uma pessoa pede a eliminação de seus dados. Eles somem da tabela de origem, mas o inventário de dados do time não lista as views materializadas. Qual é o risco?', 'a', [
          'O dado pessoal pode permanecer em resumos e cópias derivadas, fora do processo de eliminação',
          'Risco algum, pois views materializadas são recalculadas na hora a cada leitura e não guardam dados',
          'A origem volta a ter os dados, pois a view materializada os devolve no próximo refresh',
          'A eliminação passa a valer só para a primeira cópia, e as demais viram anônimas automaticamente'
        ], 'Views materializadas armazenam resultado e podem conter dado pessoal derivado, então precisam estar no inventário e na eliminação. Elas não recalculam a cada leitura, não repovoam a origem e nenhuma cópia vira anônima por si só. Detalhes legais exigem orientação jurídica.'),
        fill('q8', 'Complete com o nome da estratégia que refaz a consulta inteira sobre toda a origem a cada refresh.', `# atualizacao por ___: apaga o resumo e refaz o GROUP BY sobre todas as linhas`, ['recomputar', 'recomputacao', 'recomputação'], 'Recomputar é a estratégia simples e correta cujo custo cresce com o tamanho total da origem.')
      ]
    },
    {
      id: 'bda-19-iceberg-e-delta-internos',
      title: 'Formatos de tabela por dentro: snapshots, manifestos e commits',
      goal: 'Entender como formatos abertos de tabela (estilo Iceberg e Delta) dão transações a arquivos imutáveis: metadados em camadas, snapshots, concorrência otimista, compactação e limpeza.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'O problema: arquivos soltos não são uma tabela',
            'No armazenamento de objetos (visto nas lições sobre HDFS e objetos) cada arquivo é gravado inteiro e não há transação entre arquivos. Se um job grava 50 arquivos Parquet e cai no 30o, quem lê vê a tabela pela metade. Se dois jobs gravam ao mesmo tempo, um pode sobrescrever o trabalho do outro. Listar diretórios com milhões de arquivos para descobrir \'o que pertence à tabela\' é lento. Um FORMATO DE TABELA resolve isso com uma ideia: a tabela é definida por METADADOS que dizem exatamente quais arquivos a compõem em cada versão; os arquivos de dados em si nunca são alterados. Quem manda é a lista nos metadados, não o conteúdo do diretório. Iceberg, Delta Lake e Hudi são produtos que implementam essa ideia com desenhos diferentes; aqui você aprende o conceito estável (a documentação do produto, na versão em uso, traz os detalhes).'
          ),
          sl(
            'Metadados em camadas',
            'Um desenho típico (estilo Iceberg) tem camadas, de cima para baixo: (1) um PONTEIRO no catálogo, que aponta para o arquivo de metadados atual (é a única coisa trocada atomicamente a cada commit); (2) o ARQUIVO DE METADADOS: esquema, particionamento e a lista de SNAPSHOTS; (3) cada snapshot aponta para uma lista de MANIFESTOS; (4) cada manifesto lista ARQUIVOS DE DADOS, com estatísticas por arquivo (mínimo e máximo de colunas, contagem de linhas); (5) os arquivos de dados (por exemplo, Parquet, visto na lição sobre seus internos). Um desenho alternativo (estilo Delta) mantém um LOG ORDENADO de ações (adicionou arquivo X, removeu arquivo Y), com checkpoints periódicos que resumem o log para a leitura não precisar percorrê-lo inteiro. O conceito é o mesmo: versão da tabela = lista de arquivos, definida por metadados imutáveis. Vantagens da hierarquia: um commit reaproveita manifestos antigos, e o planejador de consulta lê metadados pequenos, não o diretório.',
            `catálogo: tabela_pedidos -> metadados-v7.json
metadados-v7.json  -> snapshots: [s5, s6, s7]  (s7 é o atual)
snapshot s7        -> lista de manifestos: [m3, m9]
manifesto m9       -> [arquivo_a.parquet (min=1,max=100,linhas=40), arquivo_b.parquet (...)]`
          ),
          sl(
            'Snapshots: leitura isolada, viagem no tempo e poda',
            'Um SNAPSHOT é a lista completa de arquivos da tabela em um instante, imutável. Quem começa uma leitura escolhe um snapshot e o usa até o fim: mesmo que outro job faça commit no meio, a leitura vê um estado consistente (isolamento por snapshot). Isso dá VIAGEM NO TEMPO (ler a tabela como era no snapshot 2) e auditoria. As estatísticas por arquivo permitem PODA: para WHERE id = 500, o planejador pula todo arquivo cujo intervalo mínimo-máximo não contém 500, sem abrir os arquivos de dados (a ideia de predicate pushdown vista em Parquet). Erro comum: acreditar que apagar linhas \'remove\' o dado. Um novo snapshot deixa de apontar para o arquivo antigo, mas o arquivo continua no armazenamento, acessível por snapshots antigos, até a limpeza. Isso importa muito para eliminação de dados pessoais (próxima lição).'
          ),
          sl(
            'Simulação: commits, conflito, compactação e órfãos',
            'Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo (manifestos, catálogos, estatísticas, formatos reais). O \'commit\' só vale se a base lida ainda é a versão atual (concorrência otimista); o escritor Y lê a versão 2, mas X confirma primeiro, e o commit de Y falha e precisa ser refeito sobre a versão 3. A compactação troca vários arquivos pequenos por um grande em um novo snapshot, sem alterar o resultado da leitura. Por fim, \'órfãos\' são arquivos que nenhum snapshot RETIDO referencia.',
            `import json

class Tabela:
    # simulação didática: snapshots -> manifestos -> arquivos de dados
    def __init__(self):
        self.snapshots = []          # lista de snapshots imutáveis
        self.arquivos = {}           # nome -> linhas (o "armazenamento de objetos")
        self.versao = 0              # ponteiro de metadados atual (troca atômica)

    def snapshot_atual(self):
        return self.snapshots[self.versao - 1] if self.versao else {"arquivos": []}

    def commit(self, base, adicionar, remover=()):
        # concorrência otimista: só vale se a base ainda é a versão atual
        if base != self.versao:
            return False
        for nome, linhas in adicionar.items():
            self.arquivos[nome] = linhas
        atuais = [a for a in self.snapshot_atual()["arquivos"] if a not in remover]
        novo = {"id": self.versao + 1, "arquivos": atuais + list(adicionar)}
        self.snapshots.append(novo)
        self.versao += 1
        return True

    def ler(self, snap_id=None):
        snap = self.snapshots[(snap_id or self.versao) - 1]
        return sorted(l for a in snap["arquivos"] for l in self.arquivos[a])

t = Tabela()
print("commit 1:", t.commit(0, {"f1": [1, 2, 3]}))
print("commit 2:", t.commit(1, {"f2": [4, 5]}))
# dois escritores leem a versão 2 ao mesmo tempo
print("escritor X:", t.commit(2, {"f3": [6]}))
print("escritor Y:", t.commit(2, {"f4": [7]}), "(conflito: base velha)")
print("escritor Y de novo:", t.commit(3, {"f4": [7]}))
print("leitura atual :", t.ler())
print("viagem no tempo (snapshot 2):", t.ler(2))

# compactação: troca arquivos pequenos por um grande, em novo snapshot
todos = t.ler()
print("compactar:", t.commit(4, {"grande": todos}, remover=["f1", "f2", "f3", "f4"]))
print("leitura após compactar:", t.ler())
print("arquivos no armazenamento:", sorted(t.arquivos))

# limpeza: arquivos que nenhum snapshot retido referencia
def orfaos(t, snaps_retidos):
    em_uso = {a for i in snaps_retidos for a in t.snapshots[i - 1]["arquivos"]}
    return sorted(set(t.arquivos) - em_uso)

print("órfãos se reter só o snapshot 5:", orfaos(t, [5]))
print("órfãos se reter snapshots 4 e 5:", orfaos(t, [4, 5]))

# --- saída (executada de verdade) ---
# commit 1: True
# commit 2: True
# escritor X: True
# escritor Y: False (conflito: base velha)
# escritor Y de novo: True
# leitura atual : [1, 2, 3, 4, 5, 6, 7]
# viagem no tempo (snapshot 2): [1, 2, 3, 4, 5]
# compactar: True
# leitura após compactar: [1, 2, 3, 4, 5, 6, 7]
# arquivos no armazenamento: ['f1', 'f2', 'f3', 'f4', 'grande']
# órfãos se reter só o snapshot 5: ['f1', 'f2', 'f3', 'f4']
# órfãos se reter snapshots 4 e 5: []`
          ),
          sl(
            'Concorrência otimista e seus limites',
            'Na concorrência OTIMISTA ninguém trava nada: cada escritor grava seus arquivos de dados, depois tenta o commit atômico (trocar o ponteiro) condicionado a \'a versão ainda é a que li\'. Se outro commit entrou antes, o escritor detecta o conflito e refaz: pode só reaplicar sobre a nova base (se as mudanças não tocam os mesmos arquivos) ou falhar (se ambos reescrevem os mesmos arquivos). Boa para muitos escritores em partes diferentes da tabela; ruim quando muitos escritores disputam os mesmos arquivos (o custo dos retries e do trabalho jogado fora cresce). Diagnóstico típico: \'jobs falham por conflito de commit toda hora\' indica escritas concorrentes na mesma partição; separar por partição, serializar escritas ou agrupar atualizações reduz o problema. Dependência técnica: o armazenamento ou o catálogo precisa oferecer uma operação atômica de \'trocar se ainda for a versão X\' (conforme a documentação do produto na versão em uso).'
          ),
          sl(
            'Manutenção: compactação, expiração e arquivos órfãos',
            'Três tarefas periódicas mantêm a tabela saudável. (1) COMPACTAÇÃO de arquivos pequenos: ingestão frequente cria milhares de arquivos minúsculos, que deixam o planejamento e a leitura lentos (problema dos \'arquivos pequenos\'); reescreve-se em arquivos maiores em um novo snapshot. (2) EXPIRAÇÃO de snapshots: define-se por quanto tempo manter histórico (viagem no tempo); snapshots antigos expirados deixam de proteger seus arquivos. (3) LIMPEZA DE ÓRFÃOS: apaga arquivos que nenhum snapshot retido usa, vindos de escritas que falharam antes do commit ou de snapshots expirados. Cuidado: use uma idade mínima, senão a limpeza pode apagar arquivos de uma escrita em andamento que ainda não fez commit. Segurança: o acesso aos arquivos e ao catálogo deve seguir mínimo privilégio, com criptografia em repouso e em trânsito e auditoria de quem lê ou apaga; reter muitos snapshots é também reter dados antigos (inclusive pessoais) por mais tempo: defina a retenção por finalidade.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um job de ingestão gravou 30 de 50 arquivos de dados e caiu antes de confirmar o commit. Em uma tabela com formato de tabela transacional, o que um leitor vê e o que sobra no armazenamento?', 'a', [
          'A tabela continua na versão anterior, pois os metadados não apontam para os 30 arquivos novos; eles ficam órfãos até a limpeza',
          'A tabela passa a mostrar os 30 arquivos já gravados, e o job é reiniciado depois para completar os 20 restantes sem mudar a versão lida',
          'O armazenamento apaga automaticamente os 30 arquivos no instante da falha, porque o formato monitora cada processo de escrita em execução',
          'O leitor recebe um erro de leitura em todas as consultas até que alguém restaure manualmente o diretório inteiro a partir de um backup anterior'
        ], 'A versão visível é definida pelos metadados, que só mudam no commit atômico; arquivos gravados sem commit são invisíveis e viram órfãos a limpar depois. Mostrar a tabela pela metade é exatamente o que o formato evita, o armazenamento não monitora processos de escrita e a falha não deixa a tabela ilegível.'),
        mcq('q2', 'Dois escritores leem a versão 7 e tentam fazer commit ao mesmo tempo; o primeiro conclui, o segundo falha. Qual é a explicação e a conduta correta do segundo?', 'd', [
          'O catálogo bloqueou o segundo escritor por falta de permissão de escrita; a conduta é conceder permissão administrativa e repetir o comando sem reler a versão',
          'O armazenamento de objetos aceita um único escritor por tabela em qualquer momento, então o segundo deve esperar o primeiro encerrar sua sessão por completo',
          'Os arquivos do segundo foram apagados pelo primeiro, e a conduta é gravá-los novamente sobre os mesmos nomes de arquivo já usados pelo primeiro escritor',
          'A condição \'a versão ainda é a 7\' deixou de valer; ele deve reler a nova versão, checar se há conflito com seus arquivos e refazer o commit'
        ], 'É o padrão de concorrência otimista: o commit é condicionado à versão lida; ao falhar, reler, validar conflitos e refazer é o caminho. Não é falta de permissão, não há limite de um escritor por tabela (o desenho existe para permitir vários) e sobrescrever nomes de arquivo quebraria a imutabilidade.'),
        mcq('q3', 'Uma consulta com WHERE id = 500 lê muito menos arquivos do que a tabela tem. Qual mecanismo dos metadados explica isso?', 'c', [
          'O formato converte a tabela em uma única linha por snapshot, de modo que qualquer filtro encontra a resposta no arquivo de metadados',
          'O catálogo copia os dados da consulta anterior para um cache de resultados, que é reaproveitado automaticamente por qualquer WHERE parecido',
          'As estatísticas mínimo-máximo por arquivo nos manifestos permitem descartar, no planejamento, arquivos cujo intervalo de id não contém 500',
          'Os snapshots antigos são lidos primeiro e, como são menores, o filtro termina antes de a leitura chegar aos arquivos de dados mais recentes'
        ], 'Estatísticas por arquivo guardadas nos manifestos permitem poda de arquivos sem abri-los. A tabela não é reduzida a uma linha, cache de resultados é outra coisa (e não é o mecanismo de poda), e snapshots antigos não são lidos antes para filtrar.'),
        fill('q4', 'Complete: a lista imutável e completa dos arquivos de uma tabela em determinado instante chama-se ___.', `# versão da tabela = lista de arquivos, imutável
estrutura = "___"`, ['snapshot', 'instantâneo', 'instantaneo'], 'O snapshot define o estado da tabela em um instante; leitores o usam do início ao fim, e ele permite viagem no tempo.'),
        mcq('q5', 'Um pipeline de microlotes faz um commit por minuto e, depois de três meses, as consultas ficaram lentas mesmo sem aumento de dados. Qual é o diagnóstico mais provável e a ação?', 'a', [
          'Acúmulo de arquivos pequenos e de metadados; rodar compactação periódica e expirar snapshots antigos',
          'O esquema da tabela ficou grande demais; a ação é recriar a tabela em outro formato de arquivo a cada três meses para zerar os metadados',
          'Faltam partições no armazenamento de objetos; a ação é aumentar a quantidade de buckets até cada arquivo ter seu próprio diretório separado',
          'A concorrência otimista degrada com o tempo de vida da tabela; a ação é trocar para locks pessimistas bloqueando leituras durante cada commit'
        ], 'Muitos commits pequenos geram milhares de arquivos e manifestos, e o planejamento e a leitura sofrem; compactar e expirar snapshots resolve. Recriar a tabela sem motivo é custo à toa, ter um diretório por arquivo agrava a listagem, e a concorrência otimista não degrada por idade da tabela.'),
        mcq('q6', 'A equipe configurou a limpeza de órfãos sem idade mínima e, em um dia de ingestão pesada, jobs falharam com arquivos de dados ausentes. O que provavelmente ocorreu?', 'c', [
          'A compactação reescreveu os arquivos de dados no mesmo caminho, e a solução é executar a compactação durante a madrugada em vez de durante o dia',
          'O snapshot atual foi expirado por engano, e os jobs precisam ser reiniciados com o snapshot mais antigo disponível para reconstruir o estado atual',
          'A limpeza removeu arquivos gravados por escritas em andamento, ainda sem commit, que pareciam órfãos; é preciso exigir idade mínima dos arquivos',
          'O ponteiro do catálogo foi apontado para um arquivo de dados em vez de um arquivo de metadados, o que ocorre quando a tabela ultrapassa mil arquivos'
        ], 'Arquivos de uma escrita que ainda não fez commit não aparecem em nenhum snapshot e parecem órfãos; a idade mínima protege escritas em curso. Compactação grava arquivos novos em vez de reescrever o mesmo caminho, o snapshot atual não é expirado pela limpeza de órfãos e o ponteiro não troca de tipo ao crescer a tabela.'),
        mcq('q7', 'Por que apagar linhas de uma tabela em formato transacional não elimina fisicamente o dado do armazenamento de imediato?', 'd', [
          'Porque o formato grava cada dado apagado em um arquivo de lixeira criptografado, que só o administrador do catálogo consegue ver e abrir',
          'Porque o armazenamento de objetos replica cada arquivo por mil vezes, e a remoção precisa percorrer as réplicas em ordem alfabética',
          'Porque a operação de DELETE ofusca os valores no arquivo original, e a leitura de snapshots antigos mostra os valores já ofuscados e depois remove o rastro quando o ponteiro do catálogo é trocado',
          'O novo snapshot deixa de referenciar os arquivos antigos, mas eles permanecem no armazenamento e em snapshots retidos até a expiração e a limpeza'
        ], 'Arquivos são imutáveis: apagar linhas gera nova versão sem apontar para eles, mas eles continuam acessíveis por snapshots anteriores até a expiração e a limpeza física. Não existe lixeira criptografada própria do formato, o número de réplicas é invenção, e nada é ofuscado no arquivo original.'),
        fill('q8', 'Complete: o tipo de controle de concorrência em que cada escritor grava e só no commit verifica se a base mudou chama-se concorrência ___.', `# commit condicionado a "a versão ainda é a que li"
concorrencia = "___"`, ['otimista', 'optimistic'], 'Na concorrência otimista não há travas durante a escrita; o conflito é detectado no commit e o escritor refaz o trabalho se necessário.')
      ]
    },
    {
      id: 'bda-20-merge-upsert-e-delete-em-lakes',
      title: 'MERGE, upsert e delete em lagos de dados',
      goal: 'Comparar copy-on-write e merge-on-read, entender arquivos de delete e planejar a eliminação de dados pessoais em arquivos imutáveis, com ressalva jurídica.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Atualizar em arquivos imutáveis',
            'Arquivos Parquet (vistos nas lições anteriores) não são editados no lugar: para mudar uma linha é preciso gerar arquivos novos. Mesmo assim, pipelines precisam de UPSERT (atualizar se a chave existe, inserir se não) e DELETE: sincronizar um cadastro vindo de outro sistema (captura de mudanças, CDC), corrigir erros, atender pedidos de titulares. Em SQL isso aparece como MERGE: casa a tabela de destino com uma tabela de mudanças pela chave e define o que fazer quando casa e quando não casa. O desafio é COMO o formato de tabela (lição anterior) implementa isso sem editar arquivos: há duas estratégias, com custos opostos.',
            `-- ilustrativo, não executado aqui (sintaxe varia entre produtos e versões; confira a documentação)
MERGE INTO clientes AS d
USING mudancas AS m ON d.id = m.id
WHEN MATCHED AND m.op = 'D' THEN DELETE
WHEN MATCHED THEN UPDATE SET d.plano = m.plano
WHEN NOT MATCHED THEN INSERT (id, plano) VALUES (m.id, m.plano);`
          ),
          sl(
            'Copy-on-write x merge-on-read',
            'COPY-ON-WRITE (COW): ao alterar ou apagar uma linha, reescreve o arquivo inteiro que a contém, sem a linha antiga ou com a nova versão, e registra um novo snapshot. Leitura simples e rápida (os arquivos já estão \'limpos\'); escrita cara (amplificação de escrita: mudar 1 linha reescreve milhares). MERGE-ON-READ (MOR): a escrita só grava um pequeno arquivo com as mudanças (novas linhas ou marcas de remoção) e deixa os arquivos de dados intactos; quem LÊ aplica as mudanças ao combinar os dois (amplificação de leitura). Escrita barata e atualização frequente viável; leitura mais lenta até que uma COMPACTAÇÃO incorpore as mudanças aos arquivos de dados. Regra de decisão: muitas atualizações pequenas e frequentes (CDC contínuo) favorecem MOR; leituras pesadas com atualizações raras e em lote favorecem COW. Erro comum: usar MOR e esquecer de compactar, deixando cada leitura pagar cada vez mais.'
          ),
          sl(
            'Arquivos de delete e vetores de delete',
            'No MOR, como se marca uma linha removida? Três técnicas, vistas em formatos de tabela (nomes e detalhes conforme a documentação do produto na versão em uso). (1) DELETE POR POSIÇÃO: o arquivo de delete diz \'no arquivo f1, a linha 2 foi removida\'; leitura rápida (basta pular posições), mas exige saber a posição exata. (2) DELETE POR IGUALDADE: o arquivo diz \'remova toda linha com id = 2\'; barato de escrever (não precisa ler o dado antes), mais caro de aplicar na leitura (compara chaves com todas as linhas). (3) VETOR (bitmap) DE DELETE: um mapa de bits por arquivo, em que cada bit indica linha removida; compacto e rápido de aplicar. Em todos os casos o dado original continua no arquivo de dados até a compactação reescrevê-lo.'
          ),
          sl(
            'Simulação: custo de COW, marca de MOR e compactação',
            'Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. Dados fictícios. Compare: COW reescreveu 3 linhas para apagar 1; MOR não reescreveu nada, mas o arquivo f1 ainda contém o registro apagado, e a leitura precisa do filtro. A compactação do MOR produz um arquivo novo sem a linha. Note a última linha da saída: o arquivo antigo continua existindo até a limpeza.',
            `# copy-on-write x merge-on-read; dados fictícios
dados = {"f1": [(1, "ana", "x"), (2, "bia", "y"), (3, "caio", "z")]}

# --- COPY-ON-WRITE: apagar o id 2 reescreve o arquivo inteiro
def cow_delete(arquivos, alvo):
    novos, reescritas = {}, 0
    for nome, linhas in arquivos.items():
        if any(l[0] == alvo for l in linhas):
            novos[nome + "'"] = [l for l in linhas if l[0] != alvo]
            reescritas += len(linhas)
        else:
            novos[nome] = linhas
    return novos, reescritas

cow, custo = cow_delete(dados, 2)
print("COW   : arquivos =", cow, "| linhas reescritas =", custo)

# --- MERGE-ON-READ: grava só um arquivo de delete; a leitura aplica o filtro
deletes = {"f1": {2}}                      # posições/ids removidos por arquivo
def mor_ler(arquivos, deletes):
    out = []
    for nome, linhas in arquivos.items():
        out += [l for l in linhas if l[0] not in deletes.get(nome, set())]
    return out
print("MOR   : lido =", mor_ler(dados, deletes), "| linhas reescritas = 0")
print("MOR   : o arquivo f1 ainda contém o dado:", dados["f1"][1])

# --- compactação do MOR aplica os deletes de verdade
def compactar(arquivos, deletes):
    return {n + "-c": [l for l in ls if l[0] not in deletes.get(n, set())] for n, ls in arquivos.items()}
comp = compactar(dados, deletes)
print("MOR compactado:", comp)
print("o dado antigo sumiu do arquivo novo; o arquivo f1 antigo ainda existe até a limpeza (snapshots/backups)")

# --- saída (executada de verdade) ---
# COW   : arquivos = {"f1'": [(1, 'ana', 'x'), (3, 'caio', 'z')]} | linhas reescritas = 3
# MOR   : lido = [(1, 'ana', 'x'), (3, 'caio', 'z')] | linhas reescritas = 0
# MOR   : o arquivo f1 ainda contém o dado: (2, 'bia', 'y')
# MOR compactado: {'f1-c': [(1, 'ana', 'x'), (3, 'caio', 'z')]}
# o dado antigo sumiu do arquivo novo; o arquivo f1 antigo ainda existe até a limpeza (snapshots/backups)`
          ),
          sl(
            'Eliminar dados pessoais de um lago: o que realmente é preciso',
            'Quando um titular de dados exerce o direito de eliminação (LGPD, em visão geral; os casos em que a eliminação é obrigatória, devida ou não cabe, por exemplo por guarda legal, dependem de análise jurídica, e este curso não substitui orientação especializada), o DELETE lógico NÃO basta. O dado permanece em: arquivos antigos até a compactação; snapshots retidos (viagem no tempo); arquivos órfãos; backups e réplicas; tabelas derivadas (agregados, features, extrações); caches; logs; e cópias com terceiros. Um plano técnico de eliminação costuma ter: (1) LOCALIZAR o titular em todo o lago (por isso o identificador pseudonimizado e o catálogo com classificação de dados pessoais); (2) apagar nas tabelas de origem (MERGE/DELETE); (3) compactar para reescrever os arquivos; (4) expirar os snapshots antigos e limpar órfãos; (5) tratar tabelas derivadas, extrações e backups conforme a política; (6) registrar o atendimento (sem guardar o dado pessoal no registro). Projeto que ajuda desde o início: particionar ou organizar dados por um identificador que facilite localizar o titular, e minimizar o que é gravado.',
            `-- ilustrativo, não executado aqui; parâmetros ligados por bind, nunca por concatenação de texto
DELETE FROM eventos WHERE id_pseudonimo = ?;
-- depois: compactar os arquivos afetados, expirar snapshots antigos, limpar órfãos
-- e tratar tabelas derivadas e backups conforme a política da organização`
          ),
          sl(
            'Prazos, auditoria e trade-offs',
            'Eliminar de verdade tem custo: compactar reescreve dados, expirar snapshots reduz a viagem no tempo (e a capacidade de reproduzir resultados antigos), e backups imutáveis só se renovam pela rotação da retenção. Um desenho responsável combina: retenção curta por padrão, minimização, criptografia por titular quando possível (cripto-eliminação: destruir a chave inutiliza as cópias cifradas, desde que não haja cópias em claro), rotina periódica de compactação e limpeza e documentação do fluxo para auditoria. O prazo que a organização assume perante titulares e autoridades é uma decisão jurídica e de governança, não um número técnico: documente o que o sistema consegue cumprir e quando. Segurança: restrinja quem pode executar DELETE e MERGE em dados pessoais e registre cada execução em log de auditoria sem o dado pessoal.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um pipeline CDC aplica milhares de pequenas atualizações por minuto em uma tabela grande, e a gravação com copy-on-write está muito lenta. Qual ajuste atende ao caso?', 'd', [
          'Manter copy-on-write e aumentar o tamanho dos arquivos de dados, pois arquivos maiores reduzem a quantidade de linhas reescritas por atualização feita',
          'Trocar o formato de arquivo para texto simples, já que arquivos de texto podem ser editados no lugar sem reescrever nenhuma linha vizinha',
          'Desativar o MERGE e inserir cada mudança como nova linha sem chave, deixando a leitura escolher qualquer versão da linha ao consultar',
          'Usar merge-on-read, que grava só as mudanças em arquivos pequenos, e agendar compactação para limitar o custo de leitura'
        ], 'Muitas atualizações pequenas frequentes favorecem MOR: escrita barata, com compactação controlando a amplificação de leitura. Arquivos maiores aumentam o custo do copy-on-write (mais linhas reescritas por mudança), texto simples não resolve a imutabilidade do formato analítico e remover a chave torna as versões indistinguíveis.'),
        mcq('q2', 'Uma tabela merge-on-read está há meses sem compactação e as consultas pioraram a cada semana. Qual é o motivo?', 'a', [
          'Cada leitura precisa aplicar um volume crescente de arquivos de delete e de mudanças sobre os arquivos de dados, e a compactação é o que os incorpora',
          'Os arquivos de dados de merge-on-read se degradam com o tempo de armazenamento e precisam ser regravados por causa do desgaste do disco e o desempenho só volta ao normal quando a tabela inteira é recriada em outro local',
          'O merge-on-read guarda todas as versões de cada linha na memória do cliente, e essa memória não é liberada até o próximo reinício do cluster',
          'A tabela perde as estatísticas de mínimo e máximo quando passa de um mês, e todas as consultas passam a ler os arquivos de forma aleatória'
        ], 'No MOR a escrita adia o custo para a leitura; sem compactação os arquivos de delete se acumulam e cada consulta paga mais para mesclá-los. Arquivos imutáveis não se degradam por tempo, a leitura não depende de memória acumulada do cliente e estatísticas por arquivo não expiram.'),
        mcq('q3', 'Após um DELETE de um titular em uma tabela com viagem no tempo de 90 dias, o dado ainda é recuperável lendo um snapshot antigo. O que é preciso para eliminá-lo fisicamente (sem substituir orientação jurídica)?', 'c', [
          'Nada além do DELETE, porque a viagem no tempo exibe versões já filtradas dos dados, sem qualquer informação do titular apagado nas versões',
          'Renomear a tabela, pois um novo nome torna os snapshots antigos inacessíveis e remove os arquivos físicos associados ao nome anterior e dispensa a limpeza de qualquer arquivo no armazenamento',
          'Compactar os arquivos afetados, expirar os snapshots que ainda referenciam o dado e limpar os arquivos órfãos, tratando também derivadas e backups',
          'Reiniciar o catálogo, que reconstrói a lista de arquivos de dados e descarta automaticamente os que contêm linhas marcadas como removidas'
        ], 'O dado continua em arquivos referenciados por snapshots retidos, então é preciso reescrever (compactar), expirar o histórico e limpar o que sobrou, além de lidar com cópias derivadas e backups. O DELETE sozinho só cria nova versão, renomear não apaga arquivos e reiniciar o catálogo não remove dados físicos.'),
        fill('q4', 'Complete: a estratégia em que a escrita só grava as mudanças e a leitura as aplica chama-se ___-on-read.', `# estratégia: grava só um arquivo de delete e deixa a leitura mesclar
estrategia = "___-on-read"`, ['merge', 'merge-on-read'], 'Merge-on-read adia a mesclagem para o momento da leitura, tornando a escrita barata.'),
        mcq('q5', 'Qual situação favorece copy-on-write em vez de merge-on-read?', 'a', [
          'Uma tabela consultada intensamente por dashboards e atualizada raramente em lotes noturnos, em que a leitura rápida pesa mais que o custo da escrita',
          'Uma tabela que recebe milhares de atualizações por minuto de um sistema de captura de mudanças e é lida uma vez por semana',
          'Uma tabela temporária, de vida curta, que nunca será compactada e em que a escrita barata é o único requisito de desempenho',
          'Uma tabela com atualizações aleatórias por chave em quase todos os arquivos, escritas continuamente e lidas por poucos usuários e consultadas em relatórios mensais de auditoria'
        ], 'COW paga na escrita (reescreve arquivos) para entregar leitura limpa; compensa quando há muita leitura e pouca atualização. Os outros cenários têm escrita frequente ou leitura rara, em que pagar na escrita é desvantajoso e MOR com compactação serve melhor.'),
        mcq('q6', 'Um MERGE por igualdade apaga as linhas com id = 2 em um arquivo de delete por igualdade. Qual é o custo característico dessa técnica?', 'd', [
          'Escrever é caro, porque é preciso reescrever o arquivo de dados, e a leitura é rápida porque o filtro está embutido no arquivo',
          'A técnica só funciona com chaves numéricas sequenciais, e qualquer outra chave exige recriar a tabela com um novo esquema',
          'A técnica elimina fisicamente o dado no momento da escrita do arquivo de delete, sem necessidade de compactação posterior',
          'Escrever é barato, pois não é preciso localizar a linha, mas a leitura precisa comparar chaves de todas as linhas dos arquivos afetados'
        ], 'Delete por igualdade é registrado sem ler os dados (escrita barata), mas aplicar na leitura exige comparar chaves, ao contrário do delete por posição. Reescrever o arquivo é o que o COW faz, não há restrição de chaves numéricas, e o dado só some fisicamente depois de compactar, expirar e limpar.'),
        mcq('q7', 'Qual registro de atendimento a um pedido de eliminação segue boas práticas de privacidade?', 'd', [
          'Guardar o nome, o CPF e o histórico completo do titular na planilha de atendimento, para provar o que foi apagado em caso de dúvida',
          'Não registrar nada, para evitar que o próprio registro seja considerado tratamento de dados e submetido a alguma exigência regulatória',
          'Gravar o conteúdo apagado em um arquivo de auditoria criptografado e mantê-lo indefinidamente, caso o titular peça sua devolução e liberar o acesso à equipe de análise para conferência periódica',
          'Registrar data, tabelas tratadas e etapas executadas com um identificador do pedido, sem copiar o dado pessoal eliminado para o registro'
        ], 'O registro deve demonstrar que o fluxo foi cumprido sem recriar o dado pessoal: identificador do pedido, escopo e etapas. Copiar o dado para o log desfaz a eliminação, não registrar nada impede auditoria e prestação de contas, e guardar o conteúdo apagado, mesmo cifrado, contraria o objetivo do pedido.'),
        fill('q8', 'Complete: a tarefa que reescreve os arquivos de dados incorporando as marcas de delete, de modo que o arquivo novo não contenha mais a linha antiga, chama-se ___.', `# junta arquivos de dados + arquivos de delete em arquivos novos
tarefa = "___"`, ['compactação', 'compactacao', 'compaction'], 'A compactação reescreve os dados aplicando os deletes; só depois dela (e da expiração de snapshots e da limpeza) a linha some fisicamente.')
      ]
    },
    {
      id: 'bda-21-data-mesh-e-produtos-de-dados',
      title: 'Data mesh e produtos de dados',
      goal: 'Entender os princípios do data mesh, o que é um produto de dados com contrato, a governança federada e quando NÃO adotar essa abordagem.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'O problema que o data mesh tenta resolver',
            'Em muitas empresas, uma equipe central de dados recebe pedidos de todas as áreas: ingerir a tabela de um sistema, ajustar uma regra, criar um relatório. Ela vira gargalo: filas longas, e a equipe central não entende o negócio de cada área (ela precisa adivinhar o significado de campos que quem gera o dado conhece bem). DATA MESH (termo de uma abordagem organizacional e arquitetural, não um produto) propõe descentralizar: quem conhece o dado, o domínio de negócio, também é responsável por entregá-lo bem para os outros. Antes de avançar, o vocabulário: DOMÍNIO é uma área de negócio com fronteiras claras (pedidos, pagamentos, logística); CONSUMIDOR é quem usa o dado de outro domínio (análise, outro serviço, modelos).'
          ),
          sl(
            'Os quatro princípios',
            '(1) PROPRIEDADE POR DOMÍNIO: o domínio que gera o dado responde por ele ponta a ponta (qualidade, atualização, esquema), em vez de jogá-lo para uma equipe central. (2) DADO COMO PRODUTO: cada conjunto de dados oferecido a outros é tratado como produto, com dono, documentação, nível de serviço e foco no consumidor. (3) PLATAFORMA SELF-SERVICE: uma equipe de plataforma entrega ferramentas e padrões (armazenamento, pipelines, catálogo, segurança) para que os domínios criem seus produtos sem reinventar infraestrutura nem abrir chamados. (4) GOVERNANÇA FEDERADA COMPUTACIONAL: regras globais (classificação de dados pessoais, retenção, padrões de identificadores) definidas em conjunto por representantes dos domínios e aplicadas automaticamente pela plataforma, em código, e não por comitê manual. Sem os quatro, o resultado tende a virar caos: cada domínio faz do seu jeito e ninguém consegue juntar os dados.'
          ),
          sl(
            'O produto de dados e o contrato de dados',
            'Um PRODUTO DE DADOS tem características: descobrível (está no catálogo), endereçável (tem endereço estável para acesso), auto-descritivo (esquema, significado dos campos e exemplos), confiável (qualidade medida e SLA de frescor), seguro (acesso por política, dados pessoais classificados e protegidos) e interoperável (identificadores e formatos padrão para cruzar com outros produtos). O CONTRATO DE DADOS é o acordo explícito entre produtor e consumidores: esquema, semântica, frescor, qualidade esperada, política de mudança (como avisar antes de quebrar o esquema), responsável e classificação de dados pessoais. Ele permite testar automaticamente se o produtor cumpre o prometido. Erro comum: chamar de \'produto\' uma tabela copiada sem dono, sem documentação e sem prazo de atualização.',
            `{
  "produto": "pedidos_confirmados",
  "dono": "dominio-pedidos",
  "esquema": [
    {"campo": "id_pedido", "tipo": "texto", "pessoal": false},
    {"campo": "id_cliente_pseudonimo", "tipo": "texto", "pessoal": true,
     "nota": "pseudonimizado por HMAC; NAO e anonimo"},
    {"campo": "valor_total", "tipo": "decimal", "pessoal": false}
  ],
  "frescor_maximo_minutos": 15,
  "retencao_dias": 365,
  "mudancas": "aviso previo de 30 dias antes de remover campo"
}`
          ),
          sl(
            'Governança federada: global onde precisa, local onde dá',
            'A governança federada divide responsabilidades. GLOBAL (todos seguem): o que é dado pessoal e como é marcado, regras de retenção e de acesso mínimo, formato de identificadores compartilhados (para a junção de produtos entre domínios), requisitos de catálogo e de linhagem. LOCAL (cada domínio decide): modelagem interna, ferramentas dentro dos padrões da plataforma, cadência de entrega. \'Computacional\' significa que a política vira código: a plataforma recusa publicar um produto sem dono, sem classificação de dados pessoais ou sem criptografia em repouso, em vez de depender de revisão manual. Isso também melhora a privacidade: cada produto declara seus campos pessoais, o acesso é concedido por finalidade e a linhagem mostra onde um dado pessoal foi parar, o que é essencial para atender titulares e investigar incidentes.'
          ),
          sl(
            'Prós, contras e custos',
            'Prós: menos gargalo central, dados melhores por quem os conhece, escala organizacional (muitas equipes entregando em paralelo), responsabilização clara. Contras e custos reais: exige maturidade de engenharia de dados em cada domínio (nem toda equipe tem), duplica esforços se a plataforma for fraca, pode gerar inconsistência de definições (o que é \'cliente ativo\'?) sem governança forte, aumenta a necessidade de catálogo, contratos e testes, e demanda mudança cultural (o domínio precisa aceitar responsabilidade que antes era \'de TI\'). A pergunta-chave não é \'data mesh é melhor?\', e sim \'onde está nosso gargalo?\': se o problema é organizacional e de escala, descentralizar pode ajudar; se é técnico e pontual, talvez não.'
          ),
          sl(
            'Quando NÃO usar',
            'Evite (ou adie) quando: a organização é pequena, com poucos domínios e uma equipe de dados que atende bem; não existe plataforma mínima (sem catálogo, sem automação de pipeline, a descentralização vira cada um por si); os domínios não têm pessoas com capacidade de engenharia de dados e a empresa não quer investir nisso; o problema real é qualidade de dado na origem, e não organização; ou quando a motivação é \'moda\', sem dor concreta. Alternativa saudável: começar com uma plataforma central bem feita, nomear donos para os principais conjuntos de dados, adotar contratos de dados e catálogo, e descentralizar por etapas, um domínio piloto de cada vez. Princípios úteis (dono claro, contrato, catálogo) funcionam mesmo sem adotar o modelo completo.'
          ),
          sl(
            'Privacidade e segurança em um mesh',
            'Descentralizar não dilui a responsabilidade pelo dado pessoal; ela precisa estar mais clara. Pontos de atenção: cada produto declara seus campos pessoais e a finalidade; a plataforma aplica criptografia em repouso e em trânsito por padrão; o acesso é por papel e por finalidade, com mínimo privilégio e revisão periódica; produtos derivados herdam a classificação dos campos pessoais (linhagem); mascaramento ou pseudonimização por padrão para consumidores que não precisam do dado identificado; logs de auditoria de acesso sem o dado pessoal; e um fluxo comum de eliminação de titular que alcance todos os domínios. Quem é controlador ou operador em cada relação é uma definição jurídica da organização (a LGPD é citada só em visão geral); a arquitetura apenas torna possível cumprir o que for definido.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma equipe central de dados tem fila de seis meses para atender pedidos de dez áreas, e as áreas reclamam que a equipe não entende seus dados. Qual princípio do data mesh ataca diretamente esse problema?', 'a', [
          'Propriedade por domínio: quem gera e conhece o dado passa a responder por entregá-lo bem aos demais, em vez de depender da fila central',
          'Governança federada: reunir um comitê mensal com representantes de todas as áreas para aprovar manualmente cada pedido de ingestão de dados novos',
          'Plataforma self-service: contratar mais pessoas para a equipe central até a fila diminuir, mantendo o conhecimento do negócio fora das áreas',
          'Interoperabilidade: padronizar o formato dos arquivos entre as áreas, o que dispensa a necessidade de alguém conhecer o significado dos campos'
        ], 'A raiz é o conhecimento do dado estar longe de quem o entrega; atribuir a responsabilidade ao domínio resolve o gargalo e a falta de contexto. Um comitê manual cria outra fila, aumentar a equipe central mantém o desencontro de conhecimento e padronizar formatos não transmite a semântica do dado.'),
        mcq('q2', 'Qual descrição corresponde a um produto de dados, e não a uma simples tabela copiada?', 'c', [
          'Qualquer tabela exportada para o lago de dados, pois estar no armazenamento central já a transforma em produto disponível para consumo e catalogada por quem a exportou na primeira vez em que ela foi usada',
          'Uma tabela publicada com o nome do domínio no título e sem documentação, para que cada consumidor descubra os campos por tentativa',
          'Conjunto de dados com dono, documentação do esquema e significado, SLA de frescor, qualidade medida, acesso por política e presença no catálogo',
          'Um relatório em planilha enviado por e-mail toda segunda-feira, que o responsável atualiza quando se lembra de fazer isso'
        ], 'Produto significa responsabilidade e foco no consumidor: dono, contrato (esquema, frescor, qualidade), segurança e descoberta. Estar no lago, ter um título bonito ou circular por e-mail não oferece nenhuma dessas garantias.'),
        mcq('q3', 'O que significa \'governança federada computacional\' no data mesh?', 'b', [
          'Um comitê central que revisa por escrito cada produto de dados e decide manualmente se pode ser publicado ou não de acordo com um calendário trimestral definido pela diretoria',
          'Regras globais definidas em conjunto pelos domínios e aplicadas automaticamente pela plataforma, por exemplo recusar publicar produto sem classificação de dados pessoais',
          'A liberdade de cada domínio escolher suas próprias regras de segurança e de retenção, sem padrões comuns entre os domínios',
          'A obrigação de armazenar todos os dados de todos os domínios em um único banco de dados federado operado pela equipe de plataforma'
        ], 'Federada: regras globais construídas em colaboração; computacional: automatizadas em código na plataforma. Revisão manual central não escala, ausência de padrões inviabiliza juntar dados e um banco único contradiz a descentralização do modelo.'),
        fill('q4', 'Complete: o acordo explícito entre quem produz e quem consome um produto de dados (esquema, frescor, qualidade, política de mudança) chama-se contrato de ___.', `# dono + esquema + frescor + qualidade + política de mudança
documento = "contrato de ___"`, ['dados', 'data'], 'O contrato de dados formaliza o que o produto promete e permite testes automáticos de cumprimento.'),
        mcq('q5', 'Uma empresa de 30 pessoas, com duas pessoas de dados que atendem bem os pedidos e nenhuma plataforma de automação, quer \'fazer data mesh porque está na moda\'. Qual é a recomendação mais sensata?', 'd', [
          'Adotar o mesh completo imediatamente, dividindo as duas pessoas de dados entre dez domínios, para que cada um crie sua própria infraestrutura e dispensando qualquer padrão comum entre os domínios na fase inicial',
          'Extinguir a equipe de dados e orientar cada área a manter suas planilhas, já que o mesh dispensa qualquer padrão comum de plataforma',
          'Comprar uma ferramenta de catálogo e declarar a empresa um mesh, pois o catálogo é o único requisito para que o modelo funcione',
          'Adiar o mesh: consolidar a plataforma central, nomear donos para os principais conjuntos, adotar contratos e catálogo, e descentralizar só se surgir gargalo real'
        ], 'Sem dor concreta, sem plataforma e com equipe pequena, descentralizar cria custo sem benefício; os princípios úteis (dono, contrato, catálogo) funcionam sem o modelo completo. Dividir poucas pessoas entre muitos domínios sem plataforma gera caos, o mesh exige padrões comuns e ferramenta alguma substitui as decisões organizacionais.'),
        mcq('q6', 'Dois domínios definem \'cliente ativo\' de formas diferentes e a diretoria recebe números conflitantes. Qual aspecto do mesh falhou e qual é a correção?', 'a', [
          'A governança global de definições e identificadores; é preciso um padrão acordado para métricas e entidades compartilhadas, descrito nos contratos',
          'A plataforma self-service, que deveria bloquear qualquer produto com definição diferente da definição do domínio concorrente, sem nenhum acordo prévio',
          'A propriedade por domínio, e a correção é devolver todos os dados à equipe central, que passa a definir todas as métricas sozinha',
          'O armazenamento, que precisa ser migrado para um formato de tabela diferente para que o número de clientes ativos coincida entre os domínios'
        ], 'Definições compartilhadas são tema de governança federada: acordo entre domínios e registro em contratos e catálogo. A plataforma não decide semântica sozinha, voltar ao modelo central desfaz o ganho de escala e trocar o formato de armazenamento não muda a definição do negócio.'),
        mcq('q7', 'Em um mesh, um produto derivado combina dados de dois domínios, e um deles contém campos pessoais. Qual prática de privacidade é adequada (sem substituir orientação jurídica)?', 'b', [
          'Tratar o derivado como dado não pessoal por ser outro produto, pois a classificação vale para o domínio que gerou o dado original',
          'O produto derivado herdar a classificação dos campos pessoais (linhagem), aplicar acesso por finalidade e mascarar ou pseudonimizar para quem não precisa do dado identificado',
          'Copiar os campos pessoais para uma planilha de cada consumidor, para que o acesso seja controlado individualmente pelo próprio consumidor',
          'Remover o contrato de dados do derivado, porque a classificação de dados pessoais só é obrigatória em produtos do domínio de origem e deixar a revisão de acesso para quando houver algum incidente'
        ], 'Linhagem e herança de classificação evitam que dado pessoal \'perca\' a marca ao ser derivado; acesso por finalidade e mascaramento reduzem exposição. Planilhas individuais multiplicam cópias fora de controle e o derivado continua tratando o mesmo dado pessoal, com ou sem contrato.'),
        fill('q8', 'Complete: o princípio que diz que quem gera o dado responde por ele ponta a ponta é a propriedade por ___.', `# primeiro princípio do data mesh
principio_1 = "___"`, ['domínio', 'dominio', 'domain'], 'Propriedade por domínio atribui a responsabilidade pelo dado à área de negócio que o gera e o conhece.')
      ]
    },
    {
      id: 'bda-22-arquitetura-de-plataforma-de-dados',
      title: 'Arquitetura de uma plataforma de dados',
      goal: 'Mapear as camadas de uma plataforma de dados (ingestão, armazenamento, processamento, serviço, governança e observabilidade), as decisões e trade-offs de cada uma e um checklist de projeto.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Visão geral: seis camadas e o que cada uma decide',
            'Uma plataforma de dados é o conjunto de capacidades que leva dado da origem até a decisão. Seis camadas ajudam a organizar o desenho: INGESTÃO (como o dado entra: lote, captura de mudanças, streaming), ARMAZENAMENTO (onde e em que formato fica), PROCESSAMENTO (como é transformado), SERVIÇO (como é consumido: SQL e painéis, APIs, features, busca), GOVERNANÇA (quem pode o quê, o que significa, de onde veio) e OBSERVABILIDADE (como saber se está saudável). Não se trata de escolher produtos, e sim de decidir responsabilidades e trade-offs; ferramentas mudam, as perguntas ficam. Todas as camadas precisam de segurança, e as duas últimas atravessam as quatro primeiras.',
            `origens --> [INGESTÃO] --> [ARMAZENAMENTO] --> [PROCESSAMENTO] --> [SERVIÇO] --> consumo
   ^ GOVERNANÇA (acesso, catálogo, linhagem, retenção) atravessa todas as camadas ^
   ^ OBSERVABILIDADE (frescor, volume, esquema, custo) atravessa todas as camadas ^`
          ),
          sl(
            'Ingestão e armazenamento',
            'INGESTÃO: lote (simples, atraso previsível), captura de mudanças de bancos (CDC; baixa carga na origem, mantém histórico de alterações) e streaming de eventos (baixa latência, mais complexidade). Decisões: contrato de esquema com a origem, tratamento de dados duplicados e atrasados, reprocessamento (guardar o bruto sem alterações), e minimização na entrada (não ingerir colunas pessoais sem finalidade). ARMAZENAMENTO: armazenamento de objetos com formato aberto de tabela (lições 19 e 20) organizado em zonas: bruta (como chegou, acesso restrito), refinada (limpa, tipada, pseudonimizada) e curada (pronta para consumo, modelada). Decisões: formato de arquivo e de tabela, particionamento, política de retenção por zona, criptografia em repouso com gestão de chaves, separação por ambiente (desenvolvimento, homologação, produção) e cópias para recuperação de desastres (definir quanto dado se aceita perder, o RPO, e quanto tempo se aceita ficar fora, o RTO).'
          ),
          sl(
            'Processamento e serviço',
            'PROCESSAMENTO: lote para volume (Spark e motores SQL), streaming para baixa latência (Flink, Spark em fluxo), orquestração para dependências e reexecução (Airflow), transformações versionadas em código com testes (dbt-style, no sentido de transformar com SQL versionado). Decisões: idempotência (rodar duas vezes dá o mesmo resultado, para permitir reexecução), tamanho e custo de cluster, isolamento entre cargas (um job pesado não pode derrubar o painel executivo), e testes de qualidade nos limites entre camadas. SERVIÇO: data warehouse em nuvem ou motor SQL sobre o lago para análise e painéis; APIs de dados; feature stores para modelos (lição 28); índices de busca. Decisões: latência e concorrência de consulta, camada semântica (métricas definidas uma só vez), cache, controle de custo por consulta e acesso linha/coluna conforme o perfil de cada consumidor.'
          ),
          sl(
            'Governança e observabilidade',
            'GOVERNANÇA: catálogo de dados (o que existe, dono, significado), classificação de dados pessoais, controle de acesso por papel e finalidade com mínimo privilégio, mascaramento dinâmico, LINHAGEM (de qual tabela veio cada coluna, e quem consome), política de retenção e de eliminação, auditoria de acessos. OBSERVABILIDADE: monitorar a saúde do DADO, não só da máquina. Cinco sinais típicos: frescor (quando foi a última atualização?), volume (chegou o esperado?), esquema (mudou algum campo?), distribuição (valores de repente nulos ou fora de faixa?) e linhagem de impacto (quem quebra se este dado falhar?). Mais custo por job e por consulta, e falhas de pipeline com alertas que apontem o responsável. Erro comum: monitorar CPU do cluster e só descobrir que o dado parou quando um executivo reclama do painel.'
          ),
          sl(
            'Trade-offs de decisão',
            'Pares de tensão que aparecem em todo desenho: LATÊNCIA x CUSTO x COMPLEXIDADE (streaming é mais fresco e mais caro de operar; lote é mais simples e mais atrasado: precise com negócio o quão fresco precisa ser); FLEXIBILIDADE x GOVERNANÇA (dado bruto aberto acelera exploração e amplia o risco de privacidade); CENTRALIZAÇÃO x AUTONOMIA (lição anterior sobre mesh); GERENCIADO x AUTOGERENCIADO (menos operação com serviços gerenciados, em troca de dependência do fornecedor e menos controle fino; avalie custo total e saída); FORMATOS ABERTOS x CONVENIÊNCIA INTEGRADA (reduz dependência, pode exigir mais montagem); DESEMPENHO x ISOLAMENTO (compartilhar cluster poupa custo e permite interferência). Sem números mágicos: cada decisão depende do volume, do perfil de uso e das restrições legais da organização, e deve ser registrada com o motivo e as alternativas descartadas (registro de decisão de arquitetura).'
          ),
          sl(
            'Segurança transversal e checklist',
            'Segurança não é uma camada: é requisito em todas. Checklist de projeto, para revisar antes de colocar em produção: (1) mapa de dados pessoais, finalidade e base de tratamento definidos com o jurídico (visão geral de LGPD; não substitui orientação especializada); (2) criptografia em repouso e em trânsito (TLS), chaves em serviço de gestão, nunca no código; segredos como <SEGREDO> em cofre; (3) identidade e acesso: contas de serviço com mínimo privilégio, acesso humano com autenticação forte e revisão periódica; (4) pseudonimização e mascaramento por padrão fora das zonas restritas; (5) retenção e eliminação definidas por zona e por finalidade, incluindo backups; (6) auditoria de acesso e de mudanças, com logs sem dado pessoal; (7) ambientes separados e sem cópia de dado real de produção para desenvolvimento (use dados sintéticos); (8) qualidade e observabilidade com alertas e responsável; (9) testes de recuperação de desastre; (10) custo monitorado por equipe e por carga; (11) documentação e catálogo atualizados; (12) plano de resposta a incidentes que inclua comunicação, conforme orientação jurídica.',
            `# Checklist resumido (ilustrativo, adapte à sua organização)
[ ] dados pessoais mapeados e classificados
[ ] criptografia em repouso e em trânsito; chaves em gestão própria
[ ] mínimo privilégio; revisão de acessos
[ ] zonas: bruta restrita, refinada pseudonimizada, curada modelada
[ ] retenção e eliminação definidas (inclui backups)
[ ] observabilidade: frescor, volume, esquema, distribuição, custo
[ ] dev/homologação sem dado real; dados sintéticos
[ ] recuperação de desastre testada (RPO e RTO definidos)`
          )
        ]
      },
      questions: [
        mcq('q1', 'Um painel executivo mostra números parados há dois dias, mas o cluster está com CPU normal e nenhum alerta disparou. Qual lacuna do desenho a situação revela?', 'b', [
          'Falta de poder de CPU no cluster, pois pipelines parados sempre indicam máquinas subdimensionadas e sem capacidade de processamento e alertas de carga ainda não configurados',
          'Falta de observabilidade do dado: não há alerta de frescor e de volume por tabela, apenas monitoramento de infraestrutura',
          'Falta de particionamento no painel, já que consultas executivas devem rodar diretamente sobre a zona bruta para refletir o dado mais recente e sem passar pela camada de transformação',
          'Falta de criptografia em trânsito, que costuma interromper pipelines ao exigir novos certificados entre as camadas de armazenamento'
        ], 'Monitorar a saúde do dado (frescor, volume, esquema, distribuição) detecta pipeline parado mesmo com infraestrutura saudável. CPU normal descarta subdimensionamento, consultar a zona bruta não é solução e criptografia em trânsito não explica números parados sem alertas.'),
        mcq('q2', 'Uma equipe quer ingerir um cadastro de clientes do sistema transacional para o lago sem sobrecarregar a origem e mantendo o histórico de alterações. Qual estratégia de ingestão é mais adequada?', 'd', [
          'Lote completo a cada minuto com uma consulta SELECT sobre a tabela inteira, que mantém a origem sincronizada',
          'Exportar planilhas semanais enviadas por e-mail pelos responsáveis de cada área, que as carregam manualmente no lago',
          'Streaming de cliques do site, porque eventos de navegação substituem o cadastro e dispensam qualquer ingestão do sistema de origem',
          'Captura de mudanças (CDC) lendo o log de transações da origem, aplicando as mudanças no destino sem consultas pesadas'
        ], 'CDC acompanha as alterações pelo log, com baixo impacto e histórico das mudanças. Lotes completos a cada minuto sobrecarregam a origem, planilhas por e-mail não têm controle nem segurança e eventos de navegação são outro dado, não o cadastro.'),
        mcq('q3', 'Qual organização de zonas no armazenamento favorece a privacidade e o reprocessamento?', 'c', [
          'Uma única zona aberta a todos os analistas, onde o bruto e o limpo ficam juntos para facilitar a exploração do dado completo',
          'Zonas separadas por ordem alfabética dos nomes das tabelas, porque assim cada analista encontra seu dado com mais facilidade',
          'Zona bruta com acesso restrito e retenção curta, zona refinada com dados limpos e pseudonimizados, e zona curada modelada para consumo',
          'A zona curada, descartando o bruto assim que a transformação termina, o que impede reprocessar depois de qualquer correção'
        ], 'Separar por nível de refinamento permite restringir o bruto (mais sensível), pseudonimizar cedo e reprocessar a partir do bruto quando a lógica muda. Uma zona única aberta amplia riscos, ordem alfabética não é critério de governança e descartar o bruto elimina a capacidade de reprocessar.'),
        fill('q4', 'Complete: a camada que reúne catálogo, controle de acesso, classificação de dados pessoais e linhagem chama-se ___.', `camadas = ["ingestão", "armazenamento", "processamento", "serviço", "___", "observabilidade"]`, ['governança', 'governanca', 'governance'], 'A governança define quem pode acessar o quê, o significado dos dados, de onde vieram e por quanto tempo ficam.'),
        mcq('q5', 'O time quer usar dados reais de produção em homologação \'para testar de verdade\'. Qual é a alternativa recomendada?', 'c', [
          'Copiar a base de produção inteira, porque o ambiente de homologação tem a mesma equipe e, portanto, o mesmo nível de confiança',
          'Copiar a produção e trocar a senha do banco de homologação por uma senha diferente da de produção',
          'Usar dados sintéticos ou amostras mascaradas e pseudonimizadas, mantendo o dado real de produção restrito ao ambiente de produção',
          'Liberar a cópia às sextas-feiras para reduzir o impacto de qualquer vazamento ocorrido durante a semana'
        ], 'Ambientes de teste costumam ter controles mais frouxos, então dado real não deve circular lá; dados sintéticos ou mascarados permitem testar sem o risco. Mesma equipe não implica mesmo controle de acesso, trocar a senha não protege o conteúdo copiado, e dia da semana não reduz exposição.'),
        mcq('q6', 'Uma consulta de ciência de dados pesada deixa o painel executivo lento no mesmo cluster compartilhado. Qual decisão de arquitetura trata a causa?', 'c', [
          'Aumentar a retenção de snapshots, pois mais histórico reduz a competição entre consultas sobre os mesmos arquivos do lago',
          'Mover o painel para a zona bruta, onde os arquivos não têm índices e as consultas, por isso, competem menos entre si',
          'Isolar cargas: filas ou clusters separados e limites de recurso por carga, com prioridade para o que atende ao negócio em tempo real',
          'Desativar a criptografia em repouso, que consome CPU e é a única razão para a lentidão em clusters compartilhados e substituir o painel por uma planilha atualizada manualmente'
        ], 'A interferência vem de compartilhar recursos sem isolamento; separar cargas e impor limites resolve. Reter mais snapshots não afeta a competição por CPU, a zona bruta é mais lenta e menos adequada a painéis, e desligar criptografia comprometeria a segurança sem tratar a causa.'),
        mcq('q7', 'O que o par \'RPO e RTO\' define em um plano de recuperação de desastre?', 'c', [
          'RPO é o tempo de ida ao banco de dados e RTO o tempo de volta, medidos em cada consulta executada pelos usuários',
          'RPO é o número de réplicas do dado e RTO o número de zonas de disponibilidade em que o cluster pode operar ao mesmo tempo em cada região contratada',
          'RPO é o quanto de dado a organização aceita perder; RTO é por quanto tempo aceita ficar sem o serviço',
          'RPO é a retenção legal dos dados pessoais e RTO o prazo para atender pedidos de titulares, ambos definidos por lei'
        ], 'RPO (ponto de recuperação) limita a perda de dados aceitável e RTO (tempo de recuperação) limita a indisponibilidade aceitável, e ambos orientam backups e réplicas. As demais definições confundem com latência de consulta, fator de replicação e prazos legais.'),
        fill('q8', 'Complete: rodar o mesmo pipeline duas vezes sobre os mesmos dados e obter o mesmo resultado, sem duplicar, é a propriedade da ___.', `# permite reexecutar o job após uma falha sem corromper o resultado
propriedade = "___"`, ['idempotência', 'idempotencia', 'idempotent'], 'Idempotência permite reexecução segura de jobs e é base para recuperar de falhas sem duplicar dados.')
      ]
    },
    {
      id: 'bda-23-bloom-hyperloglog-count-min',
      title: 'Estruturas probabilísticas: Bloom, HyperLogLog e Count-Min',
      goal: 'Implementar e entender três sketches clássicos (pertinência, cardinalidade e frequência), seus erros, tamanhos e quando usar cada um.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Responder com memória fixa, aceitando um erro conhecido',
            'Algumas perguntas ficam caras em escala: \'este e-mail já foi visto?\', \'quantos usuários DISTINTOS visitaram o site?\', \'quantas vezes esta página apareceu?\'. A resposta exata exige guardar todos os itens (um conjunto ou dicionário que cresce sem limite). As ESTRUTURAS PROBABILÍSTICAS (ou sketches) guardam um resumo de tamanho FIXO e respondem com um erro pequeno e de natureza conhecida. Três ideias comuns a todas: (1) usam funções de HASH para transformar cada item em números pseudoaleatórios; (2) o tamanho do resumo é escolhido de acordo com o erro tolerado; (3) em geral são MESCLÁVEIS: dois sketches de máquinas diferentes se combinam em um, o que casa com processamento distribuído. Nos exemplos, uma função hash baseada em SHA-256 com uma \'semente\' diferente simula várias funções hash independentes. Todos os itens são fictícios.'
          ),
          sl(
            'Bloom filter: o item está no conjunto?',
            'O Bloom filter é um vetor de m bits, inicialmente zero, mais k funções hash. Para ADICIONAR um item, calcula-se k posições e liga-se esses k bits. Para CONSULTAR, verifica-se se os k bits estão ligados. Se algum está desligado, o item DEFINITIVAMENTE nunca foi adicionado (não existe falso negativo). Se todos estão ligados, o item PROVAVELMENTE foi adicionado: outros itens podem ter ligado esses mesmos bits por acaso (FALSO POSITIVO). Não é possível remover itens (desligar um bit afetaria outros itens) e o filtro não devolve o item, só responde sim/não. A taxa de falsos positivos cai com mais bits por item e depende de k (há um k ótimo). Uso típico: um \'porteiro\' barato antes de uma consulta cara, como um banco LSM (visto antes) que evita ler o disco quando o filtro garante que a chave não está no arquivo.',
            `import hashlib, math, random

def h(item, seed):
    d = hashlib.sha256(("%d:%s" % (seed, item)).encode()).digest()
    return int.from_bytes(d[:8], "big")

# ---------- Bloom filter ----------
class Bloom:
    def __init__(self, m, k):
        self.m, self.k, self.bits = m, k, bytearray(m)
    def add(self, x):
        for s in range(self.k):
            self.bits[h(x, s) % self.m] = 1
    def __contains__(self, x):
        return all(self.bits[h(x, s) % self.m] for s in range(self.k))

n = 1000
b = Bloom(m=10000, k=7)
for i in range(n):
    b.add("usuario%d@example.com" % i)
print("Bloom: falsos negativos:", sum(("usuario%d@example.com" % i) not in b for i in range(n)))
fp = sum(("outro%d@example.com" % i) in b for i in range(10000))
print("Bloom: falsos positivos em 10000 consultas:", fp, "(%.2f%%)" % (fp / 100))
print("Bloom: memoria = %d bytes (%d bits) para %d itens" % (b.m // 8, b.m, n))
print("Bloom: teoria (1-e^(-kn/m))^k = %.2f%%" % (100 * (1 - math.exp(-7 * n / 10000)) ** 7))

# --- saída (executada de verdade) ---
# Bloom: falsos negativos: 0
# Bloom: falsos positivos em 10000 consultas: 84 (0.84%)
# Bloom: memoria = 1250 bytes (10000 bits) para 1000 itens
# Bloom: teoria (1-e^(-kn/m))^k = 0.82%`
          ),
          sl(
            'HyperLogLog: quantos itens distintos?',
            'A ideia: se os hashes dos itens são bem espalhados, a MAIOR sequência de zeros iniciais (ou a posição do primeiro bit 1) observada indica quantos itens distintos já vimos: ver um hash com 10 zeros iniciais é raro (chance de cerca de 1 em 1024), então provavelmente vimos algo como mil itens. Um único máximo é muito ruidoso, então o HyperLogLog divide os itens em m registradores (os primeiros bits do hash escolhem o registrador), guarda o máximo em cada um e combina todos com uma média harmônica. O erro padrão é aproximadamente 1,04 dividido pela raiz de m: com 1024 registradores, cerca de 3%. Repetir o mesmo item não muda nada (o mesmo hash), por isso conta DISTINTOS. Dois HLL se mesclam pegando o máximo por registrador: união sem contar duas vezes. Erro é estatístico: em uma execução pode ficar acima ou abaixo do valor típico (veja os 7% abaixo, acima dos 3% típicos).',
            `import hashlib, math, random

def h(item, seed):
    d = hashlib.sha256(("%d:%s" % (seed, item)).encode()).digest()
    return int.from_bytes(d[:8], "big")

# ---------- HyperLogLog ----------
class HLL:
    def __init__(self, p=10):
        self.p, self.m = p, 1 << p
        self.reg = [0] * self.m
    def add(self, x):
        v = h(x, 99)
        idx = v >> (64 - self.p)                     # primeiros p bits escolhem o registrador
        resto = v & ((1 << (64 - self.p)) - 1)
        rank = (64 - self.p) - resto.bit_length() + 1  # posicao do 1o bit 1
        self.reg[idx] = max(self.reg[idx], rank)
    def estimar(self):
        alpha = 0.7213 / (1 + 1.079 / self.m)
        e = alpha * self.m * self.m / sum(2.0 ** -r for r in self.reg)
        zeros = self.reg.count(0)
        if e <= 2.5 * self.m and zeros:
            e = self.m * math.log(self.m / zeros)    # correcao para cardinalidades pequenas
        return e

for real in (100, 10000, 200000):
    hl = HLL(10)
    for i in range(real):
        hl.add("visitante-%d" % i)
    est = hl.estimar()
    print("HLL: real=%6d estimado=%8.0f erro=%.1f%%" % (real, est, 100 * abs(est - real) / real))
print("HLL: 1024 registradores; erro teorico ~ 1.04/sqrt(m) = %.1f%%" % (100 * 1.04 / math.sqrt(1024)))

# --- saída (executada de verdade) ---
# HLL: real=   100 estimado=     102 erro=1.9%
# HLL: real= 10000 estimado=   10013 erro=0.1%
# HLL: real=200000 estimado=  186012 erro=7.0%
# HLL: 1024 registradores; erro teorico ~ 1.04/sqrt(m) = 3.2%`
          ),
          sl(
            'Count-Min Sketch: quantas vezes cada item?',
            'O Count-Min Sketch é uma tabela de d linhas por w colunas de contadores, com uma função hash por linha. Para ADICIONAR um item, soma-se 1 na posição que o hash de cada linha indica. Para ESTIMAR, lê-se a posição de cada linha e devolve-se o MÍNIMO. Como itens diferentes podem colidir na mesma posição, os contadores só ficam maiores que o real: a estimativa NUNCA é menor que a contagem verdadeira (superestima). Colunas demais evitam colisões; o erro cresce quando w é pequeno em relação ao número de itens e ao total de eventos, e mais linhas (d) reduzem a chance de todas as posições colidirem ao mesmo tempo. Itens muito frequentes são estimados quase certos; itens raros, que colidem com os frequentes, são os mais distorcidos em termos relativos. Na saída, a tabela estreita (4 x 40) mostra um item com real 1 estimado como 10.',
            `import hashlib, math, random

def h(item, seed):
    d = hashlib.sha256(("%d:%s" % (seed, item)).encode()).digest()
    return int.from_bytes(d[:8], "big")

# ---------- Count-Min Sketch ----------
class CMS:
    def __init__(self, w, d):
        self.w, self.d = w, d
        self.t = [[0] * w for _ in range(d)]
    def add(self, x, c=1):
        for r in range(self.d):
            self.t[r][h(x, r) % self.w] += c
    def est(self, x):
        return min(self.t[r][h(x, r) % self.w] for r in range(self.d))

random.seed(7)
cms = CMS(w=40, d=4)
real = {}
for _ in range(20000):
    x = "pagina-%d" % int(random.paretovariate(1.2))
    real[x] = real.get(x, 0) + 1
    cms.add(x)
top = sorted(real, key=real.get, reverse=True)[:5]
for x in top:
    print("CMS: %-12s real=%5d estimado=%5d" % (x, real[x], cms.est(x)))
raros = [x for x in real if real[x] <= 2][:3]
for x in raros:
    print("CMS: %-12s real=%5d estimado=%5d" % (x, real[x], cms.est(x)))
print("CMS: tabela %dx%d = %d contadores para %d chaves distintas" % (cms.d, cms.w, cms.d * cms.w, len(real)))

# --- saída (executada de verdade) ---
# CMS: pagina-1     real=11421 estimado=11423
# CMS: pagina-2     real= 3271 estimado= 3276
# CMS: pagina-3     real= 1546 estimado= 1556
# CMS: pagina-4     real=  864 estimado=  866
# CMS: pagina-5     real=  542 estimado=  546
# CMS: pagina-270   real=    1 estimado=   10
# CMS: pagina-110   real=    2 estimado=    3
# CMS: pagina-148   real=    2 estimado=    6
# CMS: tabela 4x40 = 160 contadores para 153 chaves distintas`
          ),
          sl(
            'Qual estrutura para qual pergunta',
            'Resumo de decisão. Pergunta: \'já vi este item?\' (pertinência) -> Bloom filter; erro: falso positivo, nunca falso negativo; memória: bits proporcionais ao número de itens e à taxa desejada; operações: adicionar, consultar, mesclar (OU de bits); não remove. Pergunta: \'quantos itens distintos?\' (cardinalidade) -> HyperLogLog; erro: relativo (cerca de 1,04/raiz de m), para cima ou para baixo; memória: m registradores, quase independente da cardinalidade; mescla por máximo. Pergunta: \'quantas vezes este item apareceu?\' (frequência) -> Count-Min Sketch; erro: só para cima, proporcional ao total de eventos dividido por w; memória: d x w contadores; soma de tabelas para mesclar; não lista os mais frequentes por si só (precisa de uma estrutura de heavy hitters, próxima lição). Quando NÃO usar: quando é preciso resposta exata (faturamento, auditoria, contagem legalmente exigida), quando o conjunto cabe confortavelmente em memória, ou quando falso positivo tem custo alto e não há confirmação posterior.'
          ),
          sl(
            'Armadilhas e privacidade',
            'Armadilhas técnicas: dimensionar o Bloom para N itens e inserir muito mais (a taxa de falsos positivos sobe rápido, fica perto de 100%); usar função hash fraca ou parecida entre linhas (os erros deixam de ser independentes); interpretar erro médio como erro máximo; usar CMS e tomar a contagem de itens raros como verdade. Privacidade: um sketch parece anônimo (\'só números\'), mas NÃO É anonimização automática. Um Bloom filter com e-mails permite que quem conhece um e-mail teste se ele está no conjunto (revela pertinência, e a lista de e-mails prováveis é fácil de adivinhar); compartilhá-lo com terceiros é compartilhar uma informação sobre pessoas. Sketches também podem ser combinados com outros dados para reidentificar. Trate-os conforme o dado que resumem: minimize o que entra (use identificador pseudonimizado com HMAC e segredo guardado à parte; pseudonimizar NÃO é anonimizar), restrinja acesso e defina retenção. Isto é visão geral, não orientação jurídica.'
          ),
          sl(
            'Resumo para revisão',
            'Bloom: m bits e k hashes; \'não\' é certeza, \'sim\' é provável; falsos positivos crescem com a ocupação. HLL: registradores guardam o máximo de zeros iniciais; erro cerca de 1,04/raiz de m; mescla por máximo; conta distintos. CMS: d x w contadores; estimativa é o mínimo; nunca subestima; w maior reduz erro. Todos: tamanho fixo, erro conhecido, mescláveis, sem remoção simples (os Bloom e CMS simples não removem). Antes de usar, pergunte: o erro é aceitável para a decisão? Há como confirmar no dado exato quando importa? O sketch resume dado pessoal?'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um Bloom filter responde \'não\' para o e-mail usuario@example.com. O que isso garante?', 'a', [
          'Que o e-mail nunca foi adicionado ao filtro, pois pelo menos um dos bits consultados estaria ligado se ele tivesse sido inserido',
          'Que o e-mail provavelmente não foi adicionado, com uma pequena chance de ter sido inserido e apagado depois por uma operação de remoção',
          'Que o e-mail foi adicionado, mas o filtro perdeu o rastro dele por falta de memória, e a verificação precisa ser repetida mais adiante',
          'Nada, porque um filtro de Bloom só consegue afirmar com certeza respostas positivas, enquanto as negativas dependem da taxa de erro'
        ], 'O \'não\' vem de um bit desligado entre as posições do item; como adicionar liga todas elas, o item jamais foi inserido. Não há remoção em um Bloom simples, a memória não faz o filtro \'esquecer\' itens inseridos, e a assimetria é a oposta: erro só existe nos \'sim\', que podem ser falsos positivos.'),
        mcq('q2', 'Um cadastro usa um Bloom filter para bloquear e-mails já registrados e um usuário novo é recusado por engano. Qual é a explicação e uma correção adequada?', 'c', [
          'Falso negativo: o filtro esqueceu o e-mail verdadeiro; a correção é aumentar o número de funções hash até zerar completamente o erro',
          'Defeito de hardware nos bits do filtro; a correção é reiniciar o serviço, pois o vetor é reconstruído sem nenhum erro a cada partida',
          'Falso positivo: bits ligados por outros itens coincidiram; trate o \'sim\' do filtro como \'talvez\' e confirme no banco antes de recusar',
          'Erro de ordenação dos itens inseridos; a correção é inserir os e-mails em ordem alfabética para que os bits de cada um não se sobreponham'
        ], 'Recusar quem não está cadastrado é falso positivo, característica esperada do Bloom; ele funciona como pré-filtro e o \'sim\' deve ser confirmado na fonte exata. O Bloom não gera falso negativo, a causa é estatística (colisões), não hardware, e a ordem de inserção não altera as posições dos hashes.'),
        mcq('q3', 'Dois servidores mantêm, cada um, um HyperLogLog dos visitantes do dia e há muitos visitantes em comum. Como obter o total de distintos sem contar duas vezes?', 'd', [
          'Somar as duas estimativas, porque cada servidor contou visitantes distintos dentro de si e a união é o total dos dois valores calculados',
          'Multiplicar as duas estimativas e extrair a raiz quadrada, que corrige a sobreposição quando há visitantes comuns entre os servidores',
          'Escolher a maior das duas estimativas, pois o servidor com mais visitantes contém os visitantes do servidor menor por completo',
          'Mesclar os dois sketches pegando o máximo em cada registrador e estimar a partir do resultado; os visitantes repetidos não são somados duas vezes'
        ], 'Mesclar por máximo por registrador equivale ao sketch do conjunto união; o mesmo visitante gera o mesmo hash e o mesmo registrador, então não duplica. Somar conta os comuns duas vezes, a raiz do produto não tem justificativa e a maior estimativa ignora visitantes exclusivos do outro servidor.'),
        fill('q4', 'Complete: o Count-Min Sketch pode superestimar uma frequência, mas jamais ___ a frequência real.', `# estimativa = min(contadores)  =>  estimativa >= real
# o sketch pode superestimar, mas jamais ___ a frequência real`, ['subestima', 'subestimar', 'subestimará', 'subestimara'], 'Como colisões só somam contagem alheia, os contadores nunca ficam abaixo do real; o mínimo entre as linhas reduz o excesso, sem eliminar a superestimação.'),
        mcq('q5', 'No Count-Min Sketch, a página rara \'pagina-270\' (1 acesso real) foi estimada em 10, enquanto as páginas muito acessadas ficaram quase exatas. Qual é a explicação e a correção?', 'a', [
          'Colisões com itens frequentes em uma tabela estreita inflaram os contadores da página rara; aumentar a largura w (e, se preciso, d) reduz o erro',
          'O sketch aleatoriamente soma acessos de outros dias; a correção é reiniciar os contadores todo dia, já que o erro depende apenas da data',
          'Páginas raras têm hash de baixa qualidade em qualquer implementação, e a correção é trocar a função hash por uma criptográfica mais lenta',
          'Erro de leitura do mínimo: o correto é devolver o maior valor das linhas, pois assim as páginas raras deixam de ser distorcidas pelo sketch'
        ], 'O contador de um item raro divide posições com itens muito frequentes quando a tabela é estreita; mais colunas reduzem colisões. A data não participa da estimativa, a qualidade do hash não depende do item ser raro e devolver o máximo só pioraria a superestimação.'),
        mcq('q6', 'Um time precisa (a) saber se um ID já foi processado, (b) contar usuários distintos por dia e (c) estimar quantas vezes cada produto foi visto. Qual associação é adequada?', 'b', [
          '(a) HyperLogLog, (b) Count-Min Sketch, (c) Bloom filter, porque o formato dos hashes combina com a natureza de cada pergunta',
          '(a) Bloom filter, (b) HyperLogLog, (c) Count-Min Sketch',
          '(a) Count-Min Sketch, (b) Bloom filter, (c) HyperLogLog, pois contar eventos repetidos é o forte de cada uma dessas três estruturas',
          'Qualquer uma das três, indiferentemente, já que todas responderam com o mesmo erro e a mesma garantia nos exemplos da aula'
        ], 'Pertinência pede Bloom; cardinalidade (distintos) pede HLL; frequência por item pede CMS. As trocas confundem as perguntas com as ferramentas, e as três diferem tanto na pergunta quanto na natureza do erro (falso positivo, relativo, só para cima).'),
        mcq('q7', 'Uma equipe quer compartilhar com um parceiro um Bloom filter com e-mails de clientes \'porque são só bits\'. Qual é a avaliação correta (sem substituir orientação jurídica)?', 'a', [
          'O parceiro pode testar e-mails conhecidos e saber quais estão no conjunto; isso revela informação sobre pessoas e deve ser tratado como dado pessoal potencial',
          'Está anonimizado, pois o filtro não guarda os e-mails em si e é impossível saber se um e-mail específico faz parte do conjunto para quem recebe, mesmo que conheça a lista de clientes de antemão',
          'É seguro desde que o filtro seja enviado compactado, porque a compactação impede qualquer teste de pertinência por quem o recebe',
          'Só há risco se o parceiro conseguir reconstruir a lista inteira de e-mails, já que testar um único e-mail por vez não revela nada'
        ], 'Testar um e-mail conhecido já revela pertinência, e e-mails são fáceis de adivinhar em grande volume; logo o filtro continua resumindo dado de pessoas. Não guardar o valor literal não é anonimização, compactar não impede consulta e revelar um a um já é uma exposição de dado pessoal.'),
        fill('q8', 'Complete: o Bloom filter nunca produz falsos ___ (dizer que o item não está quando ele foi adicionado).', `# se o filtro diz "não", o item certamente não foi adicionado:
# a estrutura nunca produz falsos ___`, ['negativos', 'negativo'], 'O erro do Bloom é só de falso positivo; o \'não\' é sempre confiável porque adicionar liga todos os bits do item.')
      ]
    },
    {
      id: 'bda-24-top-k-e-algoritmos-de-streaming',
      title: 'Top-K e algoritmos de streaming',
      goal: 'Aplicar amostragem em reservatório, heavy hitters (Misra-Gries e Space-Saving) e janelas deslizantes para analisar fluxos infinitos com memória limitada.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Fluxos que não cabem em memória e não podem ser relidos',
            'Em um fluxo de eventos contínuo, o sistema vê cada evento uma vez e tem memória limitada. Perguntas típicas: \'dê-me uma amostra representativa dos eventos\', \'quais são os itens mais frequentes (top-K)?\', \'qual é a soma dos últimos 5 minutos?\'. Os ALGORITMOS DE STREAMING respondem com UMA passagem e memória fixa (ou quase), aceitando aproximação quando preciso. Eles complementam os sketches da lição anterior (Count-Min conta, mas não lista os frequentes) e as janelas de streaming do curso Intermediário. Dados dos exemplos: números e rótulos fictícios gerados no próprio código, com semente fixa para o resultado ser reproduzível.'
          ),
          sl(
            'Amostragem em reservatório',
            'Problema: guardar uma amostra de k itens, de modo que cada item do fluxo tenha a mesma chance de estar nela, sem saber de antemão quantos itens virão. Solução (Algoritmo R): guarde os k primeiros; para o item de índice i (a partir de k), sorteie j entre 0 e i; se j < k, o item substitui a posição j do reservatório. Assim, cada item (do primeiro ao último) termina na amostra com probabilidade k dividido pelo total de itens vistos, uniformemente. Utilidade: depurar um fluxo de logs, estimar métricas, alimentar testes, amostrar sem guardar tudo. Erro comum: pegar os primeiros N registros como \'amostra\': ela refletiria só o começo do dia (viés de seleção). A segunda linha da saída confirma a uniformidade: cada um dos 10 itens apareceu cerca de 6000 vezes em 20000 amostras de tamanho 3 (esperado 20000 x 3 / 10 = 6000).',
            `import random
from collections import deque, Counter

# ---------- Reservoir sampling (k=5) ----------
random.seed(42)
def reservoir(fluxo, k):
    amostra = []
    for i, x in enumerate(fluxo):
        if i < k:
            amostra.append(x)
        else:
            j = random.randint(0, i)      # 0..i inclusive
            if j < k:
                amostra[j] = x
    return amostra
print("amostra de 5 em 1.000.000:", reservoir(range(1_000_000), 5))
cont = Counter()
for _ in range(20000):
    for x in reservoir(range(10), 3):
        cont[x] += 1
print("frequencia de cada item (esperado ~6000):", [cont[i] for i in range(10)])

# --- saída (executada de verdade) ---
# amostra de 5 em 1.000.000: [626707, 992653, 958249, 233427, 799064]
# frequencia de cada item (esperado ~6000): [5929, 6158, 6095, 6022, 5983, 6015, 5892, 5929, 5910, 6067]`
          ),
          sl(
            'Heavy hitters: Misra-Gries e Space-Saving',
            'HEAVY HITTERS são os itens que aparecem mais que uma fração do total. MISRA-GRIES com k-1 contadores: se o item já tem contador, some 1; se há contador livre, crie com 1; senão, subtraia 1 de TODOS os contadores e apague os que zerarem. Garantia: todo item com frequência maior que n/k (n = total de eventos) sobrevive ao final; os contadores subestimam a frequência real, e podem restar itens raros (falsos candidatos) que precisam de uma segunda passagem ou de checagem para confirmar. SPACE-SAVING com k contadores: se o item existe, some 1; se há espaço, crie; senão, ele REMOVE o menor contador e o novo item HERDA essa contagem mais 1. Superestima, mas nunca perde um item realmente frequente e o erro de cada contagem é limitado pelo menor contador. Escolha: Misra-Gries subestima e Space-Saving superestima; ambos usam memória proporcional a k.'
          ),
          sl(
            'Simulação: heavy hitters e janela deslizante',
            'Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. O fluxo tem 1000 eventos: A=400, B=250, C=100 e 250 itens raros (cada um 1 vez). Com k=5 (4 contadores), a garantia vale para frequência acima de 1000/5 = 200: A e B sobrevivem, mas C (100) não é garantido, e de fato foi perdido; sobraram 2 raros, com contagem 1 (candidatos falsos). No Space-Saving, os raros que herdaram contagem aparecem com 175 e 174, superestimados mesmo tendo aparecido uma vez: por isso a lista é de CANDIDATOS e precisa de validação. Por fim, a janela deslizante mantém uma soma móvel retirando os eventos expirados do início da fila.',
            `import random
from collections import deque, Counter

# ---------- Misra-Gries (heavy hitters) ----------
def misra_gries(fluxo, k):
    c = {}
    for x in fluxo:
        if x in c:
            c[x] += 1
        elif len(c) < k - 1:
            c[x] = 1
        else:
            for y in list(c):
                c[y] -= 1
                if c[y] == 0:
                    del c[y]
    return c

random.seed(1)
fluxo = ["A"] * 400 + ["B"] * 250 + ["C"] * 100 + [("raro%d" % i) for i in range(250)]
random.shuffle(fluxo)
print("real     :", Counter(fluxo).most_common(3))
print("Misra-Gries (k=5, 4 contadores):", misra_gries(fluxo, 5))

# ---------- Space-Saving ----------
def space_saving(fluxo, k):
    c = {}
    for x in fluxo:
        if x in c:
            c[x] += 1
        elif len(c) < k:
            c[x] = 1
        else:
            menor = min(c, key=c.get)
            c[x] = c.pop(menor) + 1       # herda a contagem do menor (superestima)
    return c
print("Space-Saving (k=4):", sorted(space_saving(fluxo, 4).items(), key=lambda kv: -kv[1]))

# ---------- Janela deslizante ----------
class JanelaSoma:
    def __init__(self, largura):
        self.largura, self.q, self.soma = largura, deque(), 0
    def add(self, t, v):
        self.q.append((t, v)); self.soma += v
        while self.q[0][0] <= t - self.largura:   # expira eventos fora da janela
            self.soma -= self.q.popleft()[1]
        return self.soma
j = JanelaSoma(5)
print("soma movel (janela 5):", [j.add(t, 1 if t % 3 else 4) for t in range(12)])

# --- saída (executada de verdade) ---
# real     : [('A', 400), ('B', 250), ('C', 100)]
# Misra-Gries (k=5, 4 contadores): {'A': 284, 'B': 134, 'raro71': 1, 'raro117': 1}
# Space-Saving (k=4): [('A', 400), ('B', 251), ('raro117', 175), ('raro71', 174)]
# soma movel (janela 5): [4, 5, 6, 10, 11, 8, 11, 11, 8, 11, 11, 8]`
          ),
          sl(
            'Janelas deslizantes',
            'Uma janela TUMBLING (fixa) divide o tempo em blocos sem sobreposição (0-5, 5-10); uma janela DESLIZANTE (sliding) avança continuamente e sempre cobre \'os últimos N segundos\'. Na solução exata, mantém-se uma fila de duas pontas (deque) com os eventos da janela e a soma corrente: ao chegar um evento, soma-se; os eventos que saíram da janela são retirados do início e subtraídos. O custo por evento é amortizado constante, em vez de recalcular tudo a cada evento. O trade-off é a memória: a janela guarda todos os eventos do intervalo, o que cresce com a taxa de eventos. Se isso for caro, usa-se aproximação por baldes (agregar por minuto e descartar baldes antigos), aceitando granularidade menor na borda da janela. Atenção: use o tempo do evento (e watermark para atrasados), como visto no curso Intermediário, não o relógio da máquina.'
          ),
          sl(
            'Armadilhas, comparação e privacidade',
            'Armadilhas: tratar a saída de heavy hitters como lista exata; esquecer que garantias dependem de k grande o bastante para a fração de interesse; amostrar por \'primeiros N\' (viés) ou por regras que correlacionam com o que se mede; janelas sem limite de tempo (estado que nunca expira). Privacidade: top-K e amostras podem expor pessoas. Se o item é uma consulta de busca, um nome ou um endereço, um item raro no \'top\' pode identificar alguém; publique apenas resultados com contagem mínima (um limiar), agregue por categorias, e pseudonimize o identificador (HMAC com segredo guardado à parte; pseudonimizar NÃO é anonimizar). Uma amostra de dados pessoais continua sendo dado pessoal: aplique retenção curta, controle de acesso e criptografia, e não copie amostras para ambientes de teste sem mascaramento. Visão geral técnica, que não substitui orientação jurídica.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um time precisa guardar uma amostra de 1000 eventos de um fluxo diário de tamanho desconhecido, e todos os eventos devem ter a mesma chance de entrar. Qual técnica atende?', 'd', [
          'Guardar os primeiros 1000 eventos do dia, já que ocorrem em ordem cronológica e representam o conjunto do fluxo sem enviesar a amostra',
          'Guardar um evento a cada mil, a partir do início do dia, o que mantém a mesma chance para qualquer evento, mesmo para fluxos com picos',
          'Guardar todos os eventos até a memória acabar e descartar os mais antigos, o que preserva uma amostra uniforme do dia inteiro',
          'Amostragem em reservatório: guarda os k primeiros e, para o i-ésimo item, o substitui em uma posição sorteada com probabilidade k/(i+1)'
        ], 'O reservatório dá a cada item a mesma probabilidade de permanecer, mesmo com tamanho desconhecido. Os primeiros 1000 representam só o início (viés); um a cada mil pode alinhar-se a padrões periódicos e não ajusta ao tamanho desconhecido; descartar os mais antigos favorece o fim do fluxo.'),
        mcq('q2', 'Com Misra-Gries e k=5 sobre 1000 eventos, um item aparece 150 vezes e não está nos contadores no final. Isso contradiz o algoritmo?', 'd', [
          'Sim, pois qualquer item com mais de 100 ocorrências deveria ser mantido, já que o algoritmo garante todos os itens relativamente frequentes',
          'Sim, pois o algoritmo mantém os itens com maior contagem, e 150 supera a contagem dos itens raros que sobraram nos contadores',
          'Não, mas só porque o item aparece em mais de uma janela de tempo; em um fluxo sem janelas, o algoritmo nunca descarta nenhum item',
          'Não: a garantia vale para frequência acima de n/k = 200, e 150 está abaixo, então o item pode ter sido descartado'
        ], 'O limite da garantia é n/k: itens acima de 200 sobrevivem, abaixo disso não há promessa. A garantia não cobre \'qualquer item com mais de 100\', as subtrações de contadores podem eliminar um item de 150 mesmo com raros sobrando e o algoritmo descarta itens com ou sem janelas.'),
        mcq('q3', 'No Space-Saving, o item \'raro117\' aparece no final com contagem 175, mas ocorreu apenas uma vez. Qual é a explicação?', 'b', [
          'O item foi contado 175 vezes porque o fluxo repete itens raros em pequenos grupos, e o algoritmo detecta essa repetição escondida nos dados, e o resultado de 175 é o valor correto para o item',
          'Ao entrar, herdou a contagem do menor contador removido e somou 1, então a contagem superestima; é preciso validar candidatos antes de tratar como frequente',
          'Houve um erro de execução na simulação, pois o Space-Saving garante contagens exatas quando o número de contadores é maior que três',
          'O algoritmo soma a contagem de todos os itens removidos ao novo item, o que garante que a soma dos contadores seja menor que n'
        ], 'O mecanismo do Space-Saving é herdar o menor contador ao despejar um item, o que gera superestimação limitada; por isso a saída é uma lista de candidatos. Não há repetições escondidas, a contagem exata não é prometida e a soma dos contadores é igual a n, não menor.'),
        fill('q4', 'Complete: a estrutura da biblioteca padrão usada para a janela deslizante, com remoção eficiente no início, é o ___ (fila de duas pontas).', `from collections import ___   # fila de duas pontas
fila = deque()`, ['deque'], 'O deque permite adicionar no fim e remover do início em tempo constante, ideal para expirar eventos da janela.'),
        mcq('q5', 'Um painel recalcula a soma dos últimos 10 minutos relendo todos os eventos da janela a cada novo evento, e o custo está explodindo. Qual mudança resolve?', 'd', [
          'Aumentar o tamanho da janela para 60 minutos, o que reduz a quantidade de recálculos por hora e o custo total do painel',
          'Usar amostragem em reservatório sobre os eventos da janela para somar uma amostra e apresentar o resultado como se fosse exato',
          'Trocar o painel por uma janela tumbling de um dia, que dispensa qualquer estado e responde com a soma exata dos últimos 10 minutos',
          'Manter a soma corrente e uma fila: somar o evento novo e subtrair os expirados do início, evitando recalcular a janela inteira'
        ], 'A atualização incremental troca o custo proporcional ao tamanho da janela por custo amortizado constante por evento. Janela maior piora o recálculo, a amostra muda a resposta (aproximada) sem ser anunciada e uma janela de um dia não responde ao que o painel mostra.'),
        mcq('q6', 'Uma equipe quer publicar o \'top 20 de termos mais pesquisados\' por usuário de um app, e alguns termos raros do topo contêm nomes de pessoas. Qual medida reduz o risco (sem substituir orientação jurídica)?', 'b', [
          'Publicar a lista completa com nomes, porque os termos foram digitados voluntariamente pelos usuários e, por isso, não geram risco de identificação',
          'Publicar apenas itens acima de uma contagem mínima, agregar por categoria e usar identificadores pseudonimizados, revisando o que aparece no topo',
          'Substituir cada nome por um hash simples sem segredo, que torna a lista anonimizada e permitiria publicá-la sem qualquer outra medida',
          'Reduzir k para 1 e publicar o termo mais frequente, o que elimina a possibilidade de qualquer nome aparecer nas contagens'
        ], 'Limiar mínimo de contagem e agregação reduzem a chance de itens raros (potencialmente identificáveis) aparecerem, e a pseudonimização com segredo protege o identificador. Termos digitados podem ser dado pessoal, hash simples de nomes é reversível por tentativa e k=1 ainda pode expor um termo identificável.'),
        mcq('q7', 'Para depurar um problema que ocorre em qualquer horário, alguém propõe guardar uma amostra dos logs do dia pegando os primeiros 5000 registros. Qual é o problema?', 'a', [
          'Viés de seleção: os primeiros registros só representam o início do dia; uma amostragem em reservatório cobriria o dia todo com chances iguais',
          'Nenhum: os primeiros registros do dia são sempre representativos, porque o sistema se comporta do mesmo modo durante as 24 horas',
          'O problema é o tamanho: 5000 registros é pouco, e qualquer amostra com menos de um milhão deixa de representar o fluxo',
          'A amostra não funcionaria porque logs são dados pessoais e não podem ser amostrados, apagados por completo em cada ciclo diário'
        ], 'Escolher o começo do fluxo concentra a amostra em um período específico; o reservatório garante probabilidade uniforme sobre o dia inteiro. O comportamento muda ao longo do dia, não existe tamanho mágico de um milhão e logs podem ser amostrados (com cuidado de privacidade, como retenção curta e mascaramento).'),
        fill('q8', 'Complete: no Misra-Gries com k contadores, itens com frequência acima de n/___ são garantidos no resultado.', `# limite de garantia, com k contadores no algoritmo
limite = n / ___`, ['k'], 'Com k-1 contadores (aqui chamado de k por simplicidade), o limite é n/k: acima dele o item sobrevive às subtrações.')
      ]
    },
    {
      id: 'bda-25-hashing-consistente-e-rebalanceamento',
      title: 'Hashing consistente e rebalanceamento',
      goal: 'Entender por que o módulo simples move quase todas as chaves ao mudar de nó, como o anel e os nós virtuais limitam a movimentação, e quais problemas permanecem.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'O problema: distribuir chaves entre nós que mudam',
            'Para distribuir dados (ou cache) entre N servidores, a ideia mais simples é nó = hash(chave) mod N. Funciona enquanto N não muda. Quando um servidor entra ou cai, N muda, e quase TODAS as chaves passam a ter um novo dono: em um cache, isso significa quase todas as consultas errarem de uma vez (uma \'avalanche\' sobre o banco de origem); em um banco distribuído, significa mover enormes volumes de dados. O HASHING CONSISTENTE foi desenhado para que, ao mudar o número de nós, só uma fração pequena das chaves mude de dono. Conceitos do curso de Computação Distribuída (replicação, falhas) se aplicam; aqui o foco é o mapeamento chave -> nó e o custo de rebalancear.'
          ),
          sl(
            'O anel e os nós virtuais',
            'Imagine o espaço de saída da função hash como um ANEL (o maior valor volta ao menor). Cada nó é posicionado no anel pelo hash do seu nome. Uma chave também é posicionada pelo seu hash e pertence ao primeiro nó encontrado andando no sentido horário. Se um nó novo entra, ele só assume as chaves do trecho do anel logo antes dele (antes de pertencerem ao nó seguinte); as demais chaves não mudam de dono. Se um nó sai, suas chaves passam ao seguinte. Problema: com poucos nós, as posições aleatórias deixam arcos de tamanhos muito diferentes (desbalanceamento). Solução: NÓS VIRTUAIS: cada servidor físico aparece em muitos pontos do anel (por exemplo, 100). Com muitos pontos, as fatias se equilibram e, quando um servidor entra ou sai, o trabalho é espalhado por muitos vizinhos, não por um só.'
          ),
          sl(
            'Simulação: módulo simples x anel x nós virtuais',
            'Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. 10000 chaves fictícias. Primeiro, o módulo simples (4 para 5 nós); depois o anel com 1 nó virtual por servidor e com 100. Observe: (1) o módulo move cerca de 80% das chaves (apenas 20% ficam, pois a chance de mod 4 e mod 5 coincidirem é baixa); (2) no anel todas as chaves que mudam vão PARA O NÓ NOVO, nunca entre nós antigos; (3) com 1 ponto por nó a carga fica muito desigual (de 720 a 3780 chaves); com 100 fica próxima (de 2368 a 2684). O ideal ao adicionar o quinto nó seria mover 1/5, ou 20% das chaves, e a execução com 100 pontos moveu 15%: o novo nó recebeu um pouco menos que sua fatia ideal, variação normal de um sorteio.',
            `import hashlib, bisect

def h(s):
    return int(hashlib.sha256(s.encode()).hexdigest()[:8], 16)

class Anel:
    def __init__(self, nos, vnos=1):
        self.vnos = vnos
        self.pontos = []                 # (posicao, no), ordenado
        for n in nos:
            self.adicionar(n)
    def adicionar(self, n):
        for i in range(self.vnos):
            bisect.insort(self.pontos, (h("%s#%d" % (n, i)), n))
    def remover(self, n):
        self.pontos = [p for p in self.pontos if p[1] != n]
    def dono(self, chave):
        i = bisect.bisect(self.pontos, (h(chave), "")) % len(self.pontos)   # 1o no no sentido horario
        return self.pontos[i][1]

chaves = ["k%d" % i for i in range(10000)]

# modulo simples: trocar de 4 para 5 nos
mod4 = {c: h(c) % 4 for c in chaves}
mod5 = {c: h(c) % 5 for c in chaves}
mov = sum(mod4[c] != mod5[c] for c in chaves)
print("hash %% N: 4->5 nos move %d de 10000 chaves (%.1f%%)" % (mov, mov / 100))

for v in (1, 100):
    a = Anel(["n1", "n2", "n3", "n4"], vnos=v)
    antes = {c: a.dono(c) for c in chaves}
    carga = {n: sum(1 for c in chaves if antes[c] == n) for n in ["n1", "n2", "n3", "n4"]}
    a.adicionar("n5")
    depois = {c: a.dono(c) for c in chaves}
    mov = sum(antes[c] != depois[c] for c in chaves)
    ok = all(depois[c] == "n5" for c in chaves if antes[c] != depois[c])
    print("anel vnos=%3d: carga por no antes %s" % (v, sorted(carga.values())))
    print("               adicionar n5 move %d chaves (%.1f%%); todas foram para n5? %s" % (mov, mov / 100, ok))

# --- saída (executada de verdade) ---
# hash % N: 4->5 nos move 8017 de 10000 chaves (80.2%)
# anel vnos=  1: carga por no antes [720, 2309, 3191, 3780]
#                adicionar n5 move 200 chaves (2.0%); todas foram para n5? True
# anel vnos=100: carga por no antes [2368, 2419, 2529, 2684]
#                adicionar n5 move 1504 chaves (15.0%); todas foram para n5? True`
          ),
          sl(
            'Replicação e falhas no anel',
            'Para tolerar falhas, cada chave é gravada nos N nós seguintes no anel (a \'lista de preferência\', contando apenas servidores físicos distintos). Se o dono principal cai, os seguintes já têm cópia, e leituras e escritas continuam (conforme o nível de consistência escolhido, tema de quorum do curso Intermediário e de CAP/PACELC). Nós virtuais também ajudam aqui: quando um servidor cai, suas fatias são herdadas por muitos servidores diferentes, e não despejadas sobre um único vizinho, o que evitaria sobrecarregá-lo e derrubá-lo em cascata. Servidores mais potentes recebem mais nós virtuais, cuidando da heterogeneidade. O hashing consistente é o princípio por trás da distribuição de dados em vários bancos NoSQL e caches distribuídos (o conceito; detalhes conforme a documentação do produto em uso). Alternativas conceituais: hash por intervalos de chave com tabela de partições e \'rendezvous hashing\'.'
          ),
          sl(
            'Rebalancear custa: tráfego, tempo e risco',
            'Mover o mínimo não significa que mover é grátis. Ao adicionar um nó, os dados que passam a pertencer a ele precisam ser COPIADOS de outros nós pela rede, enquanto o sistema continua atendendo. Cuidados: limitar a velocidade de transferência para não degradar o serviço; adicionar um nó por vez; monitorar o progresso; ter plano de reversão; decidir se leituras vão aos nós antigos ou novos durante a transição; e validar a integridade do dado copiado. Também não confie em hashing para tudo: ele distribui CHAVES, não carga. Uma chave muito popular (chave quente) continua sobrecarregando um único nó; é preciso outras técnicas (cache à frente, replicar leituras da chave, dividir a chave em sub-chaves). O desbalanceamento por tamanho de valores também existe (uma chave com valor gigante).'
          ),
          sl(
            'Segurança, localização de dados e resumo',
            'Hashing é neutro quanto a geografia e a políticas: um anel espalhado entre regiões pode colocar dado pessoal em local não permitido pela política da organização ou por exigência legal sobre localização de dados (tema para análise jurídica). Em ambientes com restrição, use anéis por região ou regras de posicionamento que respeitem a política. Além disso: criptografe o tráfego entre nós (TLS) e os dados em repouso, autentique nós que entram no anel (um nó malicioso inserido receberia dados), restrinja a administração do cluster e registre mudanças de topologia em log de auditoria, sem dados pessoais nos logs. Resumo: módulo simples move quase tudo; o anel move só o necessário; nós virtuais equilibram carga e espalham o custo de falhas; rebalancear continua custando e exige cuidado operacional.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um cache distribuído usa nó = hash(chave) mod N, com N=4. A equipe adiciona um quinto servidor e, logo depois, o banco de origem é sobrecarregado. Qual é o diagnóstico?', 'c', [
          'O quinto servidor roubou todas as chaves dos servidores antigos e agora responde sozinho, o que o deixa lento e atrai as consultas ao banco de origem',
          'A função hash deixou de ser determinística quando N passou de 4 para 5, e passou a devolver posições diferentes a cada nova consulta',
          'Ao mudar N, cerca de 80% das chaves passaram a mapear para outro nó, e as consultas erraram o cache de uma vez, indo ao banco',
          'O cache perdeu as chaves do servidor novo, mas a sobrecarga se deve ao banco não ter sido configurado para o quinto servidor'
        ], 'No módulo simples, mudar N altera o resultado do mod de quase toda chave, causando uma onda de misses no cache. O novo servidor não rouba tudo de uma vez, o hash segue determinístico (o que muda é o divisor) e o problema decorre do remapeamento amplo, não de falha de configuração do banco.'),
        mcq('q2', 'Em um anel de hashing consistente com nós n1..n4, o nó n5 é adicionado. Quais chaves mudam de dono?', 'b', [
          'Todas as chaves, pois adicionar um ponto ao anel recalcula a posição de cada chave e redistribui os donos completamente',
          'Somente as que passam a ser atendidas por n5, vindas dos nós que antes cobriam o trecho do anel agora assumido por n5; as demais permanecem',
          'Metade das chaves de cada nó antigo, porque o anel divide a carga igualmente entre todos os nós no momento da entrada e todas elas vão para o nó que tiver mais espaço livre naquele momento',
          'Só as chaves do nó n4, porque o novo nó é inserido logo depois do último nó antigo, e as outras chaves não são avaliadas'
        ], 'No anel, uma chave só troca de dono se o novo ponto cair entre ela e seu dono antigo; por isso todas as chaves que se movem vão para o nó novo, como a simulação confirmou. As outras alternativas supõem recálculo global, divisão igual automática ou uma posição fixa do nó novo.'),
        mcq('q3', 'Com 1 ponto por servidor, a carga ficou entre 720 e 3780 chaves por nó. Com 100 pontos por servidor, ficou entre 2368 e 2684. O que explica a melhora?', 'b', [
          'Os nós virtuais deixam o hash mais seguro criptograficamente, e a segurança maior faz as chaves se espalharem com mais uniformidade no disco',
          'Com muitos pontos por servidor, as fatias do anel se aproximam do tamanho médio, e a soma de muitos arcos pequenos reduz a variação de carga',
          'Com 100 pontos, o servidor passa a ter 100 vezes mais memória disponível, o que equilibra as chaves de forma automática entre os nós',
          'A função hash é trocada por outra mais rápida quando há nós virtuais, e a velocidade maior é a causa do equilíbrio entre os nós'
        ], 'Um único ponto aleatório deixa um arco aleatório muito variável; somar muitos arcos pequenos aproxima cada servidor da média (efeito de muitas amostras). Nós virtuais não alteram segurança, memória física nem a função hash usada.'),
        fill('q4', 'Complete: cada servidor físico aparecendo em muitos pontos do anel, para equilibrar a carga, são os nós ___.', `pontos_por_servidor = 100   # nós ___ por servidor físico`, ['virtuais', 'virtual', 'virtuais (vnodes)', 'vnodes', 'vnode'], 'Nós virtuais (vnodes) espalham cada servidor em vários pontos do anel, equilibrando carga e distribuindo o impacto de entradas e saídas.'),
        mcq('q5', 'Em um anel com nós virtuais, um servidor físico cai. Qual vantagem aparece em relação a um anel de um ponto por servidor?', 'd', [
          'O servidor caído deixa de existir para o anel e suas chaves ficam sem dono até o administrador repor um servidor equivalente no mesmo lugar',
          'O servidor seguinte no anel passa a receber todas as chaves, e as cópias de segurança são movidas para o nó que estiver com mais memória livre',
          'Todas as chaves do cluster são redistribuídas por módulo simples, o que garante equilíbrio perfeito entre os servidores restantes',
          'As fatias do servidor caído são herdadas por muitos servidores diferentes, evitando sobrecarregar um único vizinho e uma falha em cascata'
        ], 'Com muitos pontos, o arco de cada servidor é vizinho de arcos de muitos outros, então a carga é dividida entre vários; com um ponto, um único vizinho absorve tudo e pode cair em seguida. As chaves não ficam sem dono, e o anel não volta ao módulo simples.'),
        mcq('q6', 'Uma única chave (um produto em promoção) recebe 40% das consultas e o nó dela está sempre saturado, mesmo com anel e nós virtuais. Qual é a leitura correta?', 'b', [
          'Faltam nós virtuais; aumentar de 100 para 1000 pontos por servidor divide a mesma chave entre vários servidores ao mesmo tempo',
          'Hashing distribui chaves, não carga por chave; a chave quente exige outras técnicas, como cache à frente, réplicas de leitura ou dividir a chave em sub-chaves',
          'O anel está mal configurado; basta recalcular o hash da chave quente com outra semente para que ela passe a ser atendida por todos os nós',
          'É um problema de armazenamento em disco do nó; trocar o disco por um mais rápido elimina a saturação causada por uma única chave'
        ], 'Uma chave tem sempre uma posição no anel (e, portanto, um dono principal); mais pontos não a dividem. Mudar a semente apenas troca o dono, e a saturação vem do volume de requisições, não do disco. Cache, réplicas de leitura e sub-chaves tratam diretamente a concentração.'),
        mcq('q7', 'Uma empresa espalha dados de clientes em um anel que cobre duas regiões, e a política interna exige que dados de certos clientes fiquem em uma região específica. O que o hashing consistente puro oferece?', 'd', [
          'Garantia automática, porque a função hash escolhe o nó mais próximo do cliente, respeitando a região de origem do dado e a política de retenção do cliente',
          'Garantia parcial, desde que se use mais de 100 nós virtuais, pois a quantidade de pontos determina a região onde o dado é guardado',
          'Garantia total quando o tráfego é criptografado, já que a criptografia de transporte impede que o dado seja gravado em outra região e o nó de destino for autenticado por certificado',
          'Nenhuma garantia de localização: o anel posiciona pelo hash da chave, então é preciso anéis por região ou regras de posicionamento que respeitem a política'
        ], 'O hash ignora geografia e política; localização exige desenho explícito (anel por região, restrições de posicionamento). O hash não considera proximidade, a quantidade de pontos não atribui região e a criptografia de transporte protege o tráfego, não o local de armazenamento. A análise do requisito legal é jurídica.'),
        fill('q8', 'Complete: a técnica que posiciona chaves e nós em um anel, movendo só uma pequena fração das chaves quando o número de nós muda, chama-se hash ___.', `tecnica = "hash ___"   # chaves e nós em um anel`, ['consistente', 'consistent'], 'Hashing consistente limita o remapeamento de chaves quando nós entram ou saem.')
      ]
    },
    {
      id: 'bda-26-grafos-em-escala-pregel',
      title: 'Grafos em escala: o modelo Pregel',
      goal: 'Entender o processamento de grafos distribuído no modelo BSP/Pregel (vértices, mensagens, supersteps e barreira), simular PageRank e diagnosticar custos e riscos de privacidade.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Por que grafos são difíceis em escala',
            'Um GRAFO é um conjunto de vértices (pessoas, páginas, contas) ligados por arestas (amizades, links, transferências). Muitas perguntas sobre grafos são ITERATIVAS e dependem dos vizinhos: importância de uma página (PageRank), componentes conexos, caminho mais curto, detecção de comunidades, fraude por redes de contas. Se cada iteração for um job de lote que relê e regrava o grafo inteiro (como em MapReduce, lições anteriores), o custo de I/O domina. Além disso, grafos reais têm vértices com graus muito diferentes (poucos \'hubs\' com milhões de arestas) e arestas que atravessam máquinas, o que gera comunicação de rede intensa.'
          ),
          sl(
            'O modelo BSP/Pregel',
            'O modelo Pregel (nome do sistema que popularizou a ideia; o conceito é o BSP, Bulk Synchronous Parallel) pensa \'como um vértice\'. O grafo é particionado entre máquinas e fica na memória. A computação acontece em SUPERSTEPS: em cada um, todo vértice ativo (1) lê as mensagens enviadas a ele no superstep anterior, (2) atualiza seu valor, (3) envia mensagens aos vizinhos, (4) opcionalmente \'vota para parar\'. Entre um superstep e o seguinte há uma BARREIRA: ninguém começa o superstep s+1 antes de todos terminarem o s, e as mensagens enviadas em s só chegam em s+1. O algoritmo termina quando todos os vértices estão parados e não há mensagens em trânsito (ou quando se atinge um critério de convergência). Vantagens: o grafo não é relido do disco a cada iteração; só mensagens trafegam; o modelo é simples de raciocinar e de recuperar após falha.'
          ),
          sl(
            'PageRank como mensagens',
            'PageRank atribui importância a cada vértice: uma página é importante se páginas importantes apontam para ela. Em cada superstep, cada vértice envia aos seus vizinhos de saída uma fração do seu valor (valor dividido pelo número de arestas de saída). Cada vértice soma as mensagens que recebeu e atualiza: novo = (1 - d)/N + d x soma, onde d (por exemplo 0,85) é o fator de amortecimento e N o número de vértices. Repete-se até a variação máxima entre dois supersteps ficar abaixo de um limite. Observações úteis: um vértice sem arestas de entrada mantém o valor mínimo (1 - d)/N; a soma dos valores se mantém em 1 quando não há vértices sem saída (o exemplo respeita isso).'
          ),
          sl(
            'Simulação: supersteps, barreira e arestas cortadas',
            'Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo (várias máquinas, trocas de mensagens pela rede, combinadores, tolerância a falhas). Grafo fictício de 4 vértices. A primeira fase de cada superstep envia mensagens a uma caixa de entrada; só depois da barreira cada vértice atualiza seu valor com as mensagens da sua caixa. A saída mostra os primeiros supersteps, a convergência (delta abaixo de 1e-6) e quantas arestas cruzam partições (máquinas diferentes): cada aresta cortada é uma mensagem de rede.',
            `# Simulacao BSP/Pregel: PageRank em grafo ficticio
grafo = {"A": ["B", "C"], "B": ["C"], "C": ["A"], "D": ["C"]}
N = len(grafo)
valor = {v: 1.0 / N for v in grafo}
d = 0.85

for superstep in range(1, 101):
    # fase 1: cada vertice envia mensagens (valor/grau) aos vizinhos
    caixa = {v: [] for v in grafo}
    for v, vizinhos in grafo.items():
        for w in vizinhos:
            caixa[w].append(valor[v] / len(vizinhos))
    # --- barreira: ninguem avanca antes de todos terminarem de enviar ---
    # fase 2: cada vertice atualiza seu valor com as mensagens recebidas
    novo = {v: (1 - d) / N + d * sum(caixa[v]) for v in grafo}
    delta = max(abs(novo[v] - valor[v]) for v in grafo)
    valor = novo
    if superstep in (1, 2, 3) or delta < 1e-6:
        print("superstep %2d:" % superstep, {v: round(x, 4) for v, x in valor.items()}, "delta=%.2e" % delta)
    if delta < 1e-6:
        break
print("soma dos valores:", round(sum(valor.values()), 4))

# particionamento por vertice: mensagens que cruzam maquinas
particao = {"A": 0, "B": 0, "C": 1, "D": 1}
cruzam = sum(1 for v, ws in grafo.items() for w in ws if particao[v] != particao[w])
total = sum(len(ws) for ws in grafo.values())
print("arestas que cruzam maquinas: %d de %d" % (cruzam, total))

# --- saída (executada de verdade) ---
# superstep  1: {'A': 0.25, 'B': 0.1437, 'C': 0.5687, 'D': 0.0375} delta=3.19e-01
# superstep  2: {'A': 0.5209, 'B': 0.1437, 'C': 0.2978, 'D': 0.0375} delta=2.71e-01
# superstep  3: {'A': 0.2906, 'B': 0.2589, 'C': 0.413, 'D': 0.0375} delta=2.30e-01
# superstep 28: {'A': 0.3725, 'B': 0.1958, 'C': 0.3941, 'D': 0.0375} delta=4.83e-07
# soma dos valores: 1.0
# arestas que cruzam maquinas: 3 de 5`
          ),
          sl(
            'Custos reais: particionamento, vértices quentes e falhas',
            'PARTICIONAMENTO: arestas que cruzam máquinas viram tráfego de rede (na simulação, 3 de 5). Boas partições mantêm vértices muito conectados juntos, mas calcular a partição ideal é difícil, e em grafos com hubs sempre sobram arestas cortadas. VÉRTICES DE GRAU ALTO: um vértice \'celebridade\' envia e recebe milhões de mensagens e atrasa o superstep, pois a barreira espera o mais lento; mitigações: COMBINADORES (somar mensagens antes de enviar, quando a operação permite) e divisão do vértice entre máquinas (particionamento por arestas). CONVERGÊNCIA: o número de supersteps depende do grafo e da tolerância; defina um limite máximo. FALHAS: o sistema grava CHECKPOINTS do estado a cada alguns supersteps; se uma máquina cair, volta-se ao último checkpoint e recalcula (custo de gravar versus custo de refazer, o mesmo trade-off visto em Flink). ALTERNATIVAS: motores sobre dataflow (grafos em Spark), bancos de grafos para consultas em tempo real (Neo4j), cada um com perfil de uso próprio.'
          ),
          sl(
            'Privacidade e segurança em dados de grafo',
            'O grafo é, por natureza, informação sobre RELAÇÕES entre pessoas: quem fala com quem, quem transfere dinheiro a quem. Mesmo sem nomes, a estrutura pode reidentificar: uma pessoa com um padrão de conexões único pode ser reconhecida ao cruzar com outra fonte. Por isso, pseudonimizar os identificadores (HMAC com segredo guardado à parte; pseudonimizar NÃO é anonimizar) não basta para considerar um grafo anônimo. Boas práticas: minimizar quais arestas e atributos entram; definir finalidade (fraude, recomendação) e retenção; restringir acesso a saídas individuais (por exemplo, \'pontuação de importância por pessoa\') e preferir agregados; criptografar tráfego entre máquinas durante os supersteps e dados em repouso; registrar auditoria de quem consultou o quê (sem copiar o dado pessoal para o log); e submeter usos de alto impacto (decisões sobre pessoas, como crédito ou fraude) à análise jurídica e de transparência, conforme a LGPD em visão geral.'
          )
        ]
      },
      questions: [
        mcq('q1', 'No modelo Pregel, uma mensagem enviada por um vértice no superstep 3 é lida pelo destinatário em qual momento?', 'a', [
          'No superstep 4, depois da barreira que termina o superstep 3',
          'Ainda no superstep 3, assim que a mensagem chega à caixa de entrada do destinatário, antes da barreira entre os supersteps',
          'No superstep 1 da próxima execução do job, pois as mensagens ficam guardadas em disco até o programa ser reiniciado por completo',
          'Em qualquer superstep futuro escolhido ao acaso pelo sistema, de modo a equilibrar a carga entre as máquinas do cluster'
        ], 'A barreira separa os supersteps: mensagens enviadas em s só ficam visíveis em s+1, o que dá um modelo determinístico e fácil de raciocinar. Ler no mesmo superstep quebraria a sincronização; guardar para outra execução ou sortear o momento tornaria o resultado imprevisível.'),
        mcq('q2', 'Uma equipe calcula PageRank em um grafo grande com um job de lote por iteração, relendo e regravando o grafo inteiro a cada vez, e acha lento. Qual vantagem principal o modelo Pregel traz?', 'c', [
          'Elimina a necessidade de comunicação de rede, porque cada vértice é processado em uma única máquina e dispensa trocar mensagens com outros',
          'Substitui o cálculo iterativo por uma fórmula fechada, de modo que o resultado do PageRank sai em um único passo sem convergência',
          'Mantém o grafo particionado em memória e só troca mensagens entre supersteps, evitando reler e regravar o grafo inteiro a cada iteração',
          'Permite que cada vértice execute em ordem aleatória, sem barreira, o que acelera a convergência na maioria dos casos de forma garantida'
        ], 'O ganho de Pregel é evitar o custo de I/O por iteração, mantendo o estado do grafo em memória e trocando apenas mensagens. A rede continua em uso (arestas cortadas), o PageRank continua iterativo e a barreira é parte do modelo que dá previsibilidade.'),
        mcq('q3', 'Na simulação, o vértice D (sem arestas de entrada) terminou com 0,0375 e nunca mudou depois do superstep 1. Por quê?', 'a', [
          'Sem mensagens recebidas, seu valor é só (1 - d)/N = 0,15/4 = 0,0375, constante a cada superstep',
          'O vértice D foi desligado por votar para parar logo no primeiro superstep, e o valor 0,0375 é o resultado da sua última mensagem',
          'O vértice D recebe mensagens de todos os outros, mas o fator de amortecimento 0,85 zera a soma, restando só um valor residual',
          'Houve um erro de arredondamento no cálculo, e o valor deveria subir a cada superstep até igualar o de C, como acontece com os demais'
        ], 'A fórmula é (1 - d)/N + d x soma das mensagens; sem arestas de entrada a soma é zero, e restam 0,15/4. D não vota para parar nem recebe mensagens, o amortecimento não zera somas e não há erro de arredondamento.'),
        fill('q4', 'Complete: o ponto em que nenhum vértice começa o próximo superstep antes de todos terminarem o atual chama-se ___.', `# ---- ___ ----  ninguém avança antes de todos terminarem o superstep atual`, ['barreira', 'barrier'], 'A barreira sincroniza os supersteps, e é nela que o vértice mais lento determina o tempo do superstep.'),
        mcq('q5', 'Na partição da simulação (A e B na máquina 0, C e D na máquina 1), 3 das 5 arestas cruzam máquinas. Qual é a consequência prática e o caminho de melhoria?', 'a', [
          'Cada aresta cortada vira mensagem pela rede; é melhor particionar de forma a manter vértices muito conectados juntos, sabendo que em grafos com hubs sempre sobram cortes',
          'Nenhuma consequência: mensagens entre máquinas custam o mesmo que dentro da mesma máquina, e a divisão do grafo não afeta o tempo do superstep desde que o grafo caiba na memória de cada uma',
          'As arestas cortadas são descartadas pelo sistema e o resultado é calculado só com as arestas locais, o que melhora a precisão do PageRank',
          'O sistema duplica o grafo inteiro em cada máquina para eliminar o corte, sem custo extra de memória ou de sincronização das cópias'
        ], 'Arestas cortadas geram tráfego de rede, em geral mais lento que a comunicação local; partições que mantêm comunidades juntas reduzem cortes, mas hubs impedem eliminá-los. Cortes não são descartados (o resultado ficaria errado) e duplicar o grafo trocaria rede por memória e sincronização.'),
        mcq('q6', 'Um vértice com milhões de seguidores atrasa todos os supersteps, e o job só avança no ritmo dele. Qual técnica ajuda?', 'b', [
          'Remover a barreira entre supersteps para que os outros vértices avancem sem esperar, aceitando que leiam mensagens em tempos diferentes e que o resultado final dependa da ordem de chegada',
          'Combinadores que somam mensagens antes de enviá-las, e dividir o vértice entre máquinas (particionamento por arestas) para repartir o trabalho',
          'Aumentar o número de vértices do grafo duplicando cada vértice comum, o que dilui a carga do vértice popular entre as cópias',
          'Reduzir o fator de amortecimento d para zero, o que elimina as mensagens enviadas pelos vértices de grau alto em todos os supersteps'
        ], 'A barreira espera o mais lento, então reduzir mensagens (combinadores) e repartir o vértice entre máquinas atacam o gargalo. Sem barreira o modelo perde previsibilidade, duplicar vértices comuns não alivia o hub e d=0 mudaria o próprio problema (todos os valores ficam iguais).'),
        mcq('q7', 'Uma equipe pseudonimiza os identificadores de um grafo de transferências entre contas e o publica a pesquisadores, afirmando que ficou anônimo. Qual é a avaliação correta (sem substituir orientação jurídica)?', 'b', [
          'Está anônimo, porque sem nomes e CPFs não existe nenhuma informação restante capaz de identificar alguém, mesmo com padrões de conexão únicos e sem acesso a outras bases de dados externas',
          'Pseudonimizar não é anonimizar: a estrutura de conexões pode reidentificar pessoas ao cruzar com outras fontes, então é preciso minimizar, controlar o acesso e avaliar o risco',
          'Está anônimo se os pesquisadores assinarem um termo, pois o termo transforma automaticamente os dados em informações não pessoais',
          'Só é problema se o grafo tiver mais de um milhão de vértices; abaixo disso a estrutura de conexões não consegue identificar ninguém e se os pesquisadores forem de outro país'
        ], 'Relações formam padrões únicos que permitem reidentificação mesmo sem nomes; pseudonimização reduz o risco, mas não é anonimização. Termo assinado não muda a natureza do dado e não existe limiar de tamanho que garanta anonimato.'),
        fill('q8', 'Complete: na simulação do PageRank, o critério de parada é a variação máxima entre dois supersteps (a variável ___) ficar abaixo de 1e-6.', `delta = max(abs(novo[v] - valor[v]) for v in grafo)
if ___ < 1e-6:
    break`, ['delta'], 'A variável delta mede quanto os valores mudaram entre supersteps; abaixo do limite, considera-se que o algoritmo convergiu.')
      ]
    },
    {
      id: 'bda-47-dados-geoespaciais-e-indices-espaciais',
      title: 'Dados geoespaciais e índices espaciais',
      goal: 'Entender coordenadas e distância, usar grade e geohash como índice espacial para consultas de vizinhança e tratar a localização como dado pessoal sensível.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Coordenadas e distância',
            'Um ponto na Terra é descrito por LATITUDE (norte-sul, de -90 a 90 graus) e LONGITUDE (leste-oeste, de -180 a 180). Cuidado com a ordem: algumas ferramentas usam (lat, lon) e outras (lon, lat), e trocar as duas é um erro comum que coloca pontos no lugar errado do mapa. Um grau de latitude vale cerca de 111 km em qualquer lugar, mas um grau de longitude encolhe conforme se aproxima dos polos (proporcional ao cosseno da latitude); por isso a distância NÃO é a distância euclidiana entre os números de graus. A fórmula de HAVERSINE calcula a distância sobre uma esfera (o código a usa, com raio médio da Terra de 6371000 metros). Ela é uma aproximação, boa para muitos usos analíticos; aplicações que exigem precisão usam modelos mais exatos do formato da Terra. Consulta de vizinhança, o problema desta lição: "quais pontos estão a até 500 metros de um alvo?". A solução ingênua calcula a distância do alvo contra TODOS os pontos, custo proporcional ao total, inviável com bilhões de pontos.'
          ),
          sl(
            'Índice espacial: grade e geohash',
            'Ideia central: transformar posição em uma CHAVE de célula, de modo que pontos próximos caiam na mesma célula ou em células vizinhas; assim o índice (ou a partição) permite buscar só as células perto do alvo. GRADE: divide o mapa em quadrados de tamanho fixo (célula = (piso(lat / passo), piso(lon / passo))). GEOHASH: divide a Terra recursivamente ao meio, alternando longitude e latitude, e codifica os bits em uma string base 32; quanto MAIS caracteres, menor a célula, e células próximas compartilham prefixo (o prefixo de um geohash é a célula maior que contém a menor). Isso é útil porque um índice por prefixo de texto, ou o particionamento por prefixo em um lago, já resolve a busca. Outras estruturas fazem o mesmo papel (árvores R, quadtrees, sistemas de células hierárquicas); os nomes e funções disponíveis variam conforme a documentação do produto na versão em uso. Armadilhas: pontos muito próximos, mas separados por uma borda de célula, têm chaves diferentes (por isso é preciso consultar também as células vizinhas); e células de tamanho fixo em graus mudam de tamanho real conforme a latitude.'
          ),
          sl(
            'Implementação executada: grade e geohash',
            'Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. O código gera 5000 pontos FICTÍCIOS e sintéticos em um retângulo qualquer de coordenadas (não representam pessoas nem lugares reais). Faz a busca por força bruta, depois pela grade (primeiro só a célula do alvo, depois a célula mais as 8 vizinhas) e confere se o resultado é igual ao exato. Em seguida implementa o geohash, mostra como a precisão muda o número de células e quantos pontos cada uma contém, aplica uma regra de privacidade (só publicar células com ao menos K pontos) e simula a inferência de residência a partir da trilha de uma pessoa fictícia.',
            `import random, math
from collections import defaultdict, Counter
random.seed(11)
# 5000 pontos FICTICIOS numa regiao retangular qualquer (nao sao pessoas nem lugares reais)
pts = [(i, random.uniform(-23.60, -23.50), random.uniform(-46.70, -46.60)) for i in range(5000)]

def haversine(la1, lo1, la2, lo2):                      # distancia em metros sobre a esfera
    R = 6371000
    p1, p2 = math.radians(la1), math.radians(la2)
    a = math.sin((p2 - p1) / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(math.radians(lo2 - lo1) / 2) ** 2
    return 2 * R * math.asin(math.sqrt(a))

alvo = (-23.55, -46.65); raio = 500
exato = sorted(i for i, la, lo in pts if haversine(la, lo, *alvo) <= raio)

# grade: celula = (lat // passo, lon // passo), passo ~ 0.005 grau (~550 m)
PASSO = 0.005
def celula(la, lo): return (math.floor(la / PASSO), math.floor(lo / PASSO))
grade = defaultdict(list)
for i, la, lo in pts: grade[celula(la, lo)].append((i, la, lo))
cx, cy = celula(*alvo)
so_minha = grade[(cx, cy)]
vizinhas = [p for dx in (-1, 0, 1) for dy in (-1, 0, 1) for p in grade[(cx + dx, cy + dy)]]
def filtra(cands): return sorted(i for i, la, lo in cands if haversine(la, lo, *alvo) <= raio)
print('forca bruta: examina', len(pts), 'pontos | achados', len(exato))
print('so a celula do alvo: candidatos', len(so_minha), '| achados', len(filtra(so_minha)))
print('celula + 8 vizinhas: candidatos', len(vizinhas), '| achados', len(filtra(vizinhas)), '| igual ao exato:', filtra(vizinhas) == exato)

# geohash: intercala bits de longitude e latitude e codifica em base 32
B32 = '0123456789bcdefghjkmnpqrstuvwxyz'
def geohash(la, lo, n):
    lat, lon, bits, par, h, ch = [-90.0, 90.0], [-180.0, 180.0], 0, True, '', 0
    while len(h) < n:
        rng, v = (lon, lo) if par else (lat, la)
        meio = (rng[0] + rng[1]) / 2
        if v >= meio: ch = ch * 2 + 1; rng[0] = meio
        else: ch = ch * 2; rng[1] = meio
        par = not par; bits += 1
        if bits == 5: h += B32[ch]; bits, ch = 0, 0
    return h
print('geohash do alvo:', [geohash(*alvo, n) for n in (4, 5, 6, 7)])
for n in (4, 5, 6, 7):                                  # tamanho aproximado da celula, medido pelo codigo
    c = Counter(geohash(la, lo, n) for _, la, lo in pts)
    print(f'precisao {n}: {len(c):4d} celulas ocupadas, mediana de pontos por celula = {sorted(c.values())[len(c)//2]}')

# privacidade: so publicar celulas com pelo menos K pontos (k-anonimato por celula)
K = 5
c6 = Counter(geohash(la, lo, 6) for _, la, lo in pts)
print(f'precisao 6: celulas com >= {K} pontos: {sum(1 for v in c6.values() if v >= K)} de {len(c6)}')
# trilha de UMA pessoa ficticia: a celula mais frequente a noite sugere a casa
trilha = [(-23.5321 + random.gauss(0, .0004), -46.6612 + random.gauss(0, .0004)) for _ in range(30)]
casa = Counter(geohash(la, lo, 7) for la, lo in trilha).most_common(1)[0]
print('celula mais frequente da trilha noturna (inferencia de residencia):', casa)

# Saída real (executado nesta máquina):
# forca bruta: examina 5000 pontos | achados 38
# so a celula do alvo: candidatos 15 | achados 9
# celula + 8 vizinhas: candidatos 119 | achados 38 | igual ao exato: True
# geohash do alvo: ['6gyf', '6gyf4', '6gyf42', '6gyf42y']
# precisao 4:    2 celulas ocupadas, mediana de pontos por celula = 2687
# precisao 5:   12 celulas ocupadas, mediana de pontos por celula = 535
# precisao 6:  190 celulas ocupadas, mediana de pontos por celula = 28
# precisao 7: 3228 celulas ocupadas, mediana de pontos por celula = 1
# precisao 6: celulas com >= 5 pontos: 187 de 190
# celula mais frequente da trilha noturna (inferencia de residencia): ('6gyf4hn', 27)`
          ),
          sl(
            'Lendo a saída: candidatos, vizinhas e precisão',
            'Força bruta examinou 5000 pontos e achou 38 dentro de 500 m. Usando só a célula do alvo, o código examinou 15 candidatos e achou apenas 9: ERRADO, porque o círculo de busca atravessa bordas de célula. Com a célula e as 8 vizinhas, examinou 119 candidatos e achou os mesmos 38 do cálculo exato. Dois pontos de engenharia: (1) o índice só FILTRA candidatos (poucos por célula), e a distância exata ainda é calculada nos candidatos (passo de refinamento); (2) a célula deve ter tamanho de pelo menos o raio da busca, senão as vizinhas imediatas não bastam (aqui a célula tem cerca de 510 a 550 m). No geohash, o alvo gera 6gyf (4 caracteres), 6gyf4, 6gyf42 e 6gyf42y: cada caractere extra reduz a célula. Com precisão 4 há só 2 células ocupadas, com mediana de 2687 pontos cada (grande demais para filtrar); com precisão 7 há 3228 células, mediana de 1 ponto (fina demais, muitas células por consulta). Escolher a precisão é o equilíbrio entre candidatos por célula e quantidade de células consultadas.'
          ),
          sl(
            'Localização é dado pessoal sensível na prática',
            'Localização é um dos dados mais reveladores que existem: poucos pontos de uma trilha identificam uma pessoa (o local onde passa a noite sugere a residência, o local diário de dia sugere o trabalho) e revelam hábitos, saúde, crenças, relacionamentos. Ao final do código, 30 pontos fictícios ao redor de um mesmo ponto geram uma célula de precisão 7 que concentra 27 deles: a inferência de residência é trivial. Cuidados: (1) MINIMIZAR: colete só a precisão necessária; para estatísticas de área, a célula de precisão 6 pode bastar, e o ponto exato nem precisa ser guardado. (2) K-ANONIMATO por célula: só publique células com ao menos K registros (no código, 187 das 190 células de precisão 6 passam com K = 5); isso reduz, mas não elimina, o risco, porque combinar células com horários ainda pode reidentificar (veja a lição de privacidade avançada). (3) Reduzir precisão e atrasar a publicação; remover trilhas completas e manter agregados. (4) Retenção curta e controle de acesso estrito; criptografia em repouso e em trânsito. (5) Pseudonimizar o identificador do dispositivo não anonimiza a trilha: o próprio caminho identifica. (6) Atenção a logs e a mapas de calor públicos. Em termos legais, a LGPD trata dados pessoais com bases legais e finalidade; trate localização com cautela reforçada e busque orientação jurídica, pois esta lição não a substitui.'
          ),
          sl(
            'Checklist de projeto geoespacial',
            'Antes de construir. Qual a pergunta (vizinhança, dentro de um polígono, rota)? Qual a precisão necessária? Qual o raio típico de busca e, então, o tamanho da célula? As consultas cruzam bordas (incluir vizinhas)? A ordem das coordenadas está padronizada (lat, lon) em todo o pipeline? Qual o sistema de referência usado? Dados em movimento? Para o desempenho: indexar ou particionar pela chave da célula (veja a lição de layout físico: ordenar pela célula agrupa pontos próximos nos mesmos arquivos e dá data skipping espacial); evitar células quentes em centros urbanos, onde uma célula de tamanho fixo concentra muita coisa (skew; células de tamanho adaptativo ajudam). Para a privacidade: o ponto exato é realmente necessário? Qual retenção? Quem acessa? Há agregação com limite mínimo? A trilha é pessoal mesmo sem nome? A finalidade está documentada? Lembre que um mapa com poucos pontos pode identificar alguém.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um time calcula a distância entre dois pontos como a raiz da soma dos quadrados das diferenças de latitude e longitude em graus. Qual é o problema?', 'c', [
          'Um grau de latitude vale um número diferente de metros em cada ponto da Terra, e por isso a diferença em graus é inútil',
          'A fórmula só funciona com números inteiros, e coordenadas têm casas decimais',
          'Um grau de longitude vale menos metros conforme a latitude aumenta, então a distância fica distorcida',
          'Distâncias geográficas só podem ser calculadas por serviços externos de mapas, e não por código próprio'
        ], 'A longitude encolhe com o cosseno da latitude, por isso a euclidiana em graus distorce (haversine corrige). A latitude varia pouco (cerca de 111 km por grau), números decimais não são problema e o cálculo próprio é possível.'),
        mcq('q2', 'Uma busca por pontos a 500 m usando apenas a célula do alvo (grade com célula de cerca de 500 m) retornou 9 de 38 resultados corretos. Qual é a causa e a correção?', 'd', [
          'A grade é um índice aproximado e não pode dar o resultado exato; é preciso aceitar a perda de resultados',
          'Os pontos fora da célula do alvo tiveram coordenadas gravadas com erro e precisam ser corrigidos',
          'A célula está grande demais; reduzi-la pela metade resolve, pois assim a célula do alvo passa a cobrir os resultados da busca',
          'O círculo de busca atravessa bordas de célula; deve-se consultar a célula e suas vizinhas e depois filtrar pela distância exata'
        ], 'Pontos dentro do raio podem estar em células vizinhas; incluir as 8 vizinhas e refinar pela distância recupera os 38. A grade com vizinhas é exata depois do refinamento, os dados não têm erro e reduzir a célula agrava o problema.'),
        mcq('q3', 'No geohash, o que acontece ao aumentar o número de caracteres de 5 para 7?', 'a', [
          'A célula fica menor e mais específica, e o prefixo de 5 caracteres continua sendo a célula maior que a contém',
          'A célula fica maior e agrupa mais pontos, pois mais caracteres significam mais bits de área',
          'A chave deixa de ser prefixo da anterior, pois cada precisão recalcula o código inteiro',
          'O geohash passa a representar mais pontos distintos, mas todas as células mantêm o mesmo tamanho independentemente da precisão'
        ], 'Cada caractere refina a divisão do mapa, e as células menores ficam dentro da maior de mesmo prefixo. Mais bits significam célula menor, o prefixo é preservado por construção e o tamanho muda com a precisão.'),
        fill('q4', 'Complete com o nome da fórmula que calcula a distância entre dois pontos sobre uma esfera, usada no código da lição.', `def ___(la1, lo1, la2, lo2):  # distancia em metros sobre a esfera`, ['haversine'], 'Haversine é a fórmula usual para a distância entre coordenadas sobre uma esfera.'),
        mcq('q5', 'Em uma cidade grande, a célula de tamanho fixo do centro concentra milhões de pontos e as de bairros afastados têm poucos. Qual problema isso causa?', 'b', [
          'Perda de privacidade nas células, pois a célula grande vira dado público e passa a identificar quem está dentro dela',
          'Skew: a tarefa ou partição da célula central fica sobrecarregada, enquanto as outras ficam ociosas',
          'Distância errada nos bairros afastados, pois a grade ajusta o raio da Terra por célula',
          'Impossibilidade de usar geohash, que só funciona com densidade uniforme de pontos'
        ], 'Densidade desigual cria células quentes e desbalanceia o trabalho (skew); células adaptativas ajudam. A privacidade depende do número de registros e da identificação possível, não do tamanho da célula; a distância é calculada à parte e o geohash funciona com qualquer densidade.'),
        mcq('q6', 'Uma empresa guarda trilhas de localização de dispositivos pseudonimizados (sem nome) e afirma que, sem nome, os dados são anônimos. Qual é a falha nessa conclusão?', 'd', [
          'A pseudonimização é ilegal quando aplicada a dados de localização, e por isso o dado perde a validade',
          'Os dispositivos têm nome gravado no hardware, que se mistura à trilha',
          'A trilha só é pessoal se a precisão do ponto for superior à de um geohash de 4 caracteres',
          'A própria trilha identifica: o local frequente à noite e de dia sugere residência e trabalho, então segue sendo dado pessoal'
        ], 'Pseudonimizar não é anonimizar, e trilhas reidentificam por padrões de rotina. A pseudonimização é uma técnica legítima, o dispositivo não grava nomes no hardware e a precisão é só um dos fatores. A classificação legal exige orientação jurídica.'),
        mcq('q7', 'Um mapa de calor público será gerado a partir de pontos individuais. Qual combinação de medidas reduz melhor o risco de reidentificação?', 'a', [
          'Agregar por células de precisão reduzida, suprimir células com poucos registros e não publicar as trilhas originais',
          'Publicar os pontos exatos, pois o mapa de calor esconde naturalmente os indivíduos',
          'Trocar o identificador por um hash simples e manter os pontos, pois o hash anonimiza',
          'Manter os dados exatos, mas restringir o mapa a usuários que prometeram por escrito não identificar ninguém a partir dele'
        ], 'Reduzir precisão, impor um mínimo por célula e não expor trilhas reduz o risco (sem eliminá-lo). Mapas de calor com pontos exatos revelam trajetos, um hash do identificador é pseudonimização e promessas não são controle técnico.'),
        fill('q8', 'Complete com o nome da operação que, em uma consulta de vizinhança, calcula a distância exata só nos candidatos do índice.', `# o indice filtra candidatos; depois vem o ___ pela distancia exata (haversine)`, ['refinamento', 'refino'], 'O índice espacial devolve candidatos e o refinamento confere a distância exata para eliminar falsos candidatos.')
      ]
    },
    {
      id: 'bda-27-busca-vetorial-e-embeddings',
      title: 'Busca vetorial e embeddings',
      goal: 'Entender embeddings como vetores, medir similaridade por cosseno, implementar busca exata, compreender o conceito de busca aproximada (ANN) e o trade-off entre recall e latência.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Embeddings: significado como números',
            'Um EMBEDDING é uma lista de números (um VETOR) que representa um item (texto, imagem, produto, usuário) de modo que itens parecidos fiquem com vetores próximos. Quem produz o vetor é um modelo treinado; a lista tem tamanho fixo, a DIMENSÃO (algumas centenas ou milhares de números em modelos reais; 4 nos exemplos). Cada número isolado não tem significado humano; o que importa é a geometria: \'gato\' e \'cachorro\' ficam perto, \'carro\' fica longe. Usos: busca semântica (achar documentos por significado, e não só por palavras iguais), recomendação, detecção de duplicatas, perguntas e respostas sobre documentos. Os vetores dos exemplos são fictícios e escritos à mão; embeddings reais vêm de modelos e não são mostrados aqui. Como todo dado derivado, um embedding de texto pessoal continua ligado a uma pessoa: trate-o conforme o dado de origem.'
          ),
          sl(
            'Medindo semelhança: produto escalar e cosseno',
            'Para comparar dois vetores a e b: o PRODUTO ESCALAR é a soma dos produtos posição a posição (a1 x b1 + a2 x b2 + ...). A NORMA de um vetor é a raiz da soma dos quadrados dos seus números (o comprimento). A SIMILARIDADE DO COSSENO é o produto escalar dividido pelo produto das normas: mede o ângulo entre os vetores, vai de -1 (opostos) a 1 (mesma direção), e ignora o comprimento (multiplicar um vetor por 10 não muda o cosseno). A distância euclidiana mede a separação entre os pontos e é sensível ao comprimento. Se os vetores já foram normalizados (norma 1), cosseno e produto escalar coincidem, e muitos sistemas normalizam para comparar mais rápido. Erro comum: comparar vetores produzidos por modelos de embedding DIFERENTES (ou versões diferentes do mesmo modelo): os espaços não são compatíveis.'
          ),
          sl(
            'Busca exata em Python: custo linear',
            'A busca EXATA compara a consulta com todos os vetores e devolve os k mais parecidos (força bruta). Implementação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. Os 6 vetores iniciais são fictícios de 4 dimensões; depois a simulação gera vetores aleatórios de 64 dimensões (com semente fixa) para contar o custo. Veja: o custo cresce linearmente com o número de vetores (10x mais vetores, 10x mais comparações, e cada comparação custa uma multiplicação por dimensão). Por fim, uma \'aproximação ingênua\' (olhar só 20% da base escolhida ao acaso) acerta o melhor vizinho em apenas cerca de um quarto das consultas, um primeiro contato com o conceito de recall.',
            `import math, random

# Embeddings ficticios de 4 dimensoes (na vida real: centenas de dimensoes, produzidas por um modelo)
docs = {
    "gato":      [0.9, 0.1, 0.0, 0.2],
    "cachorro":  [0.8, 0.2, 0.1, 0.3],
    "leao":      [0.7, 0.0, 0.1, 0.1],
    "carro":     [0.1, 0.9, 0.2, 0.0],
    "moto":      [0.2, 0.8, 0.3, 0.1],
    "aviao":     [0.0, 0.7, 0.9, 0.1],
}

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def norma(a):
    return math.sqrt(dot(a, a))

def cosseno(a, b):
    return dot(a, b) / (norma(a) * norma(b))

def buscar(consulta, docs, k=3):
    # busca EXATA (forca bruta): compara com todos os vetores
    pont = [(cosseno(consulta, v), nome) for nome, v in docs.items()]
    return sorted(pont, reverse=True)[:k]

for s, nome in buscar([0.85, 0.15, 0.05, 0.25], docs):
    print("%.3f  %s" % (s, nome))

# Custo da busca exata cresce linearmente com o numero de vetores
random.seed(0)
dim = 64
for n in (1000, 10000):
    base = [[random.gauss(0, 1) for _ in range(dim)] for _ in range(n)]
    q = [random.gauss(0, 1) for _ in range(dim)]
    comparacoes = 0
    melhor = (-2, None)
    for i, v in enumerate(base):
        comparacoes += 1
        c = cosseno(q, v)
        if c > melhor[0]:
            melhor = (c, i)
    print("n=%6d dim=%d -> %d comparacoes, multiplicacoes ~ %d" % (n, dim, comparacoes, comparacoes * dim))

# Recall de uma "aproximacao": comparar so com uma amostra de 20% da base
random.seed(1)
base = [[random.gauss(0, 1) for _ in range(dim)] for _ in range(5000)]
amostra = random.sample(range(5000), 1000)
acertos = 0
consultas = 100
for _ in range(consultas):
    q = [random.gauss(0, 1) for _ in range(dim)]
    exato = max(range(5000), key=lambda i: cosseno(q, base[i]))
    aprox = max(amostra, key=lambda i: cosseno(q, base[i]))
    acertos += (exato == aprox)
print("recall@1 da aproximacao ingenua (20%% da base): %.2f" % (acertos / consultas))

# --- saída (executada de verdade) ---
# 0.994  gato
# 0.994  cachorro
# 0.972  leao
# n=  1000 dim=64 -> 1000 comparacoes, multiplicacoes ~ 64000
# n= 10000 dim=64 -> 10000 comparacoes, multiplicacoes ~ 640000
# recall@1 da aproximacao ingenua (20% da base): 0.25`
          ),
          sl(
            'Busca aproximada (ANN): trocar precisão por velocidade',
            'Com milhões de vetores, a busca exata fica lenta e cara. A BUSCA APROXIMADA DE VIZINHOS MAIS PRÓXIMOS (ANN, approximate nearest neighbors) usa um índice para olhar só uma pequena parte da base e devolve vizinhos \'muito prováveis\', podendo errar alguns. Famílias de técnicas (conceito; detalhes conforme a documentação do produto em uso): (1) GRAFOS DE NAVEGAÇÃO: cada vetor liga-se a vizinhos próximos, e a busca \'caminha\' pelo grafo em direção à consulta; (2) PARTIÇÃO POR CLUSTERS: agrupa os vetores, e a busca vasculha só os clusters mais próximos da consulta; (3) QUANTIZAÇÃO: comprime cada vetor em códigos curtos, economizando memória à custa de precisão; (4) HASHING sensível à vizinhança. A qualidade se mede por RECALL@k: de todos os k vizinhos verdadeiros (os da busca exata), que fração o índice devolveu. Parâmetros típicos (quantos clusters visitar, quão larga é a busca no grafo) giram o botão recall x latência: mais esforço, mais recall, mais lento.'
          ),
          sl(
            'Em uma plataforma: filtros, atualização e avaliação',
            'Pontos de engenharia: (1) BUSCA HÍBRIDA: combinar filtros por metadados (data, idioma, permissão) com a busca vetorial; o filtro aplicado antes ou depois muda desempenho e qualidade. (2) ATUALIZAÇÃO: índices ANN têm custo para inserir e para apagar; muitos sistemas marcam como removido e reconstroem depois (conceito parecido com merge-on-read, lição 20). (3) VERSIONAMENTO: ao trocar o modelo de embedding, todos os vetores precisam ser recalculados e o índice reconstruído; guarde a versão do modelo junto de cada vetor. (4) AVALIAÇÃO: use a busca exata em uma amostra como gabarito para medir recall@k do índice aproximado antes de ir para produção e depois periodicamente; sem isso, ninguém sabe quanto se perde. (5) CUSTO: vetores grandes ocupam muita memória (n x dimensão x bytes por número), o que pesa na escolha de quantização. Não faça afirmações de desempenho de produtos sem medir no seu dado e na sua infraestrutura.'
          ),
          sl(
            'Privacidade e segurança em busca vetorial',
            'Embeddings não são \'anônimos só porque são números\': conforme o modelo e o dado, é possível inferir informação sobre o texto original e vincular vetores a pessoas; trate-os como dado derivado do mesmo nível de sensibilidade. Riscos e controles: (1) CONTROLE DE ACESSO: a busca precisa respeitar permissões por documento; se o filtro de permissão não entrar na consulta, um usuário pode receber trechos que não deveria ver (falha comum em sistemas de perguntas e respostas sobre documentos). (2) ELIMINAÇÃO: ao apagar um documento ou o dado de um titular, apague também seus vetores, metadados e caches, e planeje a reconstrução do índice (os vetores podem permanecer em arquivos até a compactação). (3) MINIMIZAÇÃO: não gere embeddings de campos pessoais sem finalidade; mascare antes. (4) LOGS: consultas dos usuários podem conter dados pessoais; não registre o texto bruto sem necessidade, e defina retenção. (5) Criptografia em repouso e em trânsito e auditoria de acesso. Visão geral técnica; a LGPD é citada só em alto nível e não substitui orientação jurídica.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Dois vetores apontam na mesma direção, mas o segundo tem o triplo do comprimento do primeiro. O que se espera da similaridade do cosseno entre eles?', 'a', [
          'Valor 1, pois o cosseno mede apenas o ângulo entre os vetores e ignora o comprimento',
          'Valor 3, porque o cosseno multiplica as normas dos dois vetores, e o segundo é três vezes maior que o primeiro',
          'Valor 0, porque vetores de comprimentos diferentes são considerados ortogonais, mesmo apontando na mesma direção no espaço',
          'Um valor entre 0 e 1 que cai quanto maior for a diferença de comprimento, penalizando vetores muito longos em relação aos curtos'
        ], 'O cosseno é o produto escalar dividido pelo produto das normas, de modo que a escala se cancela e só resta o ângulo; mesma direção dá 1. Não multiplica normas, ortogonalidade depende do ângulo (90 graus) e a penalização por comprimento seria característica da distância euclidiana, não do cosseno.'),
        mcq('q2', 'Na simulação, 1000 vetores de dimensão 64 exigiram 64000 multiplicações na busca exata e 10000 vetores exigiram 640000. Quantas multiplicações são esperadas para 100000 vetores da mesma dimensão?', 'd', [
          'Cerca de 1.280.000, pois o custo cresce com o logaritmo do número de vetores e dobra a cada dez vezes mais dados',
          'Cerca de 64.000.000, pois o custo cresce com o quadrado do número de vetores, já que cada vetor é comparado com todos os outros',
          'Cerca de 640.000, pois o custo se estabiliza depois de dez mil vetores graças ao uso de índices na busca exata de força bruta',
          'Cerca de 6.400.000, pois o custo cresce linearmente com o número de vetores'
        ], 'A busca exata compara a consulta com cada vetor, custo proporcional a n x dimensão: dez vezes mais vetores, dez vezes mais multiplicações (64000, 640000, 6400000). Não é logarítmico, não é quadrático (a consulta é comparada com n vetores, não com n x n pares) e a força bruta não usa índice para se estabilizar.'),
        mcq('q3', 'Um índice aproximado devolve, para cada consulta, apenas 7 dos 10 vizinhos verdadeiros (os que a busca exata devolveria). Qual é o recall@10 e o que fazer se o negócio exigir mais?', 'c', [
          '0,3; reduzir o esforço da busca do índice para que ele erre menos vizinhos e responda mais rápido ao mesmo tempo',
          '0,7; trocar a similaridade do cosseno pela distância euclidiana, que aumenta o recall sem custo adicional de tempo',
          '0,7; aumentar o esforço de busca do índice (mais clusters visitados ou busca mais larga) e aceitar mais latência, medindo de novo contra a busca exata',
          '1,0; como o índice devolveu vizinhos próximos, todo resultado devolvido conta como acerto, independentemente de pertencer à busca exata'
        ], 'Recall@k é a fração dos k vizinhos verdadeiros recuperados: 7/10 = 0,7. Subir o recall costuma custar latência (mais esforço), e deve ser medido contra a busca exata. 0,3 é a fração que falta, reduzir esforço piora o recall, trocar a métrica não garante ganho sem custo e \'próximo\' não equivale a \'vizinho verdadeiro\'.'),
        fill('q4', 'Complete: a medida que compara dois vetores pelo ângulo entre eles, ignorando o comprimento, é a similaridade do ___.', `def similaridade(a, b):
    return dot(a, b) / (norma(a) * norma(b))   # similaridade do ___`, ['cosseno', 'cosine'], 'Dividir o produto escalar pelo produto das normas resulta no cosseno do ângulo entre os vetores.'),
        mcq('q5', 'Uma equipe atualiza o modelo de embeddings para uma nova versão, mas mantém no índice os vetores antigos e passa a gerar as consultas com o modelo novo. Os resultados ficam estranhos. Por quê?', 'c', [
          'O índice se corrompe sempre que a dimensão é a mesma, e a correção é reduzir a dimensão dos vetores novos para metade',
          'A similaridade do cosseno só funciona entre vetores criados no mesmo dia, e o problema se resolve esperando o índice se atualizar',
          'Vetores de modelos diferentes vivem em espaços não compatíveis; é preciso recalcular todos os vetores com o modelo novo e reconstruir o índice',
          'Modelos novos produzem vetores com norma zero para consultas antigas, e o índice descarta essas consultas silenciosamente'
        ], 'Cada modelo (ou versão) define seu próprio espaço; comparar consultas novas com documentos antigos mistura espaços, então todos os vetores devem ser recalculados e reindexados. As demais explicações inventam regras sobre dimensão, data e norma zero.'),
        mcq('q6', 'Um sistema de perguntas sobre documentos corporativos usa busca vetorial e um usuário recebe um trecho de um documento ao qual não deveria ter acesso. Qual é a falha mais provável?', 'a', [
          'O filtro de permissões não foi aplicado na consulta; é preciso aplicar controle de acesso por documento antes ou junto da busca',
          'O índice aproximado é inseguro por natureza; a correção é trocar a busca aproximada pela exata, que impede qualquer vazamento',
          'Os embeddings foram criptografados com chave fraca; a correção é aumentar a dimensão dos vetores para dificultar a leitura',
          'O usuário tem permissão implícita porque os vetores são números; a correção é remover o texto dos documentos do repositório'
        ], 'A busca devolve o que é mais parecido, não o que é permitido; sem filtro de permissão na consulta, qualquer trecho similar pode vir. Trocar exata/aproximada não cria controle de acesso, a dimensão não protege nada e \'ser número\' não concede permissão.'),
        mcq('q7', 'Um titular pede a eliminação de seus dados, e seus textos viraram embeddings em um índice vetorial. Qual abordagem é adequada (sem substituir orientação jurídica)?', 'b', [
          'Nada, pois vetores são números e, por isso, deixam de ser dado pessoal assim que o modelo de embedding os gera',
          'Apagar documentos, vetores, metadados e caches ligados ao titular, e planejar a reconstrução ou compactação do índice, além de tratar backups e derivados',
          'Apagar só o documento original, porque o índice reconstrói os vetores sozinho a partir do que ainda existir no armazenamento e confiar que os caches e backups expiram por conta própria',
          'Aplicar um hash ao vetor e mantê-lo no índice, o que o torna anônimo e preserva a qualidade da busca para os outros usuários'
        ], 'Embeddings derivam de dado pessoal e podem permanecer em índices, arquivos e backups; é preciso eliminar todas as cópias ligadas ao titular. Vetores não deixam de ser pessoais por serem números, apagar só o original deixa os vetores e hash de vetor destrói a utilidade da busca sem garantir anonimato.'),
        fill('q8', 'Complete: a busca que compara a consulta com todos os vetores, sem índice e sem erro, chama-se busca ___.', `# percorre todos os vetores: custo linear, resultado sem erro
tipo_de_busca = "___"`, ['exata', 'exact', 'força bruta', 'forca bruta', 'brute force'], 'A busca exata (força bruta) é o gabarito para medir o recall de índices aproximados.')
      ]
    },
    {
      id: 'bda-28-ml-distribuido-e-mlops',
      title: 'ML distribuído e MLOps',
      goal: 'Compreender paralelismo de dados e de modelo, servidor de parâmetros e all-reduce, feature stores, monitoramento de deriva (drift) e reprodutibilidade em produção.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Do notebook à produção: falhas silenciosas',
            'Treinar um modelo em um notebook é a parte fácil. Colocar em produção traz um ciclo: coletar dados, gerar FEATURES (as variáveis de entrada do modelo, como \'idade\' ou \'gasto médio\'), treinar, validar, implantar, monitorar e retreinar. O que muda em relação a software comum: um modelo pode continuar respondendo \'normalmente\' e estar cada vez pior (FALHA SILENCIOSA), porque os dados do mundo mudam. MLOps é o conjunto de práticas (automação, versionamento, monitoramento, governança) para operar esse ciclo com confiabilidade, como DevOps faz para software. Este módulo trata do lado de dados e plataforma: treino em escala, features consistentes, vigilância e reprodutibilidade.'
          ),
          sl(
            'Treino distribuído: paralelismo de dados e de modelo',
            'Dois jeitos de dividir o trabalho. PARALELISMO DE DADOS: cada trabalhador (worker) tem uma CÓPIA COMPLETA do modelo e processa um pedaço diferente dos dados; depois, os trabalhadores combinam os ajustes calculados (gradientes), geralmente pela média, e todos atualizam seu modelo igualmente. É o mais comum quando o modelo cabe em um dispositivo. PARALELISMO DE MODELO: o modelo é grande demais para uma máquina, então suas partes (camadas ou fatias de camadas) ficam em dispositivos diferentes, e os dados passam por eles em sequência ou em pipeline. Como combinar os ajustes? SERVIDOR DE PARÂMETROS: uma ou mais máquinas guardam os parâmetros; trabalhadores enviam gradientes e baixam parâmetros novos (pode virar gargalo). ALL-REDUCE: os trabalhadores trocam gradientes diretamente entre si em um padrão (por exemplo, em anel) até todos terem a soma, sem servidor central. Trade-offs: comunicação (a rede vira o limite), sincronia (esperar o mais lento atrasa todos; modo assíncrono é mais rápido, mas usa parâmetros desatualizados e pode piorar a convergência) e tolerância a falhas (checkpoints periódicos do modelo). Conceitual: não executado aqui.'
          ),
          sl(
            'Feature store: features iguais no treino e na produção',
            'Um problema clássico é o TRAINING-SERVING SKEW: a feature \'gasto médio nos últimos 30 dias\' é calculada em SQL no treino e reimplementada em outro código na produção, com pequenas diferenças (arredondamento, fuso, nulos), e o modelo recebe, em produção, entradas que nunca viu. Uma FEATURE STORE centraliza as definições: um armazenamento OFFLINE (histórico completo, para treino e análise) e um ONLINE (último valor por chave, baixa latência, para inferência), alimentados pela mesma definição. Outro ponto crítico é a CORREÇÃO TEMPORAL (point-in-time): ao montar o conjunto de treino, cada exemplo deve usar só os valores de features que existiam NAQUELE momento; usar o valor atual de uma feature para um evento passado vaza o futuro e infla artificialmente a métrica de validação (vazamento de dados). Formatos de tabela com viagem no tempo (lição 19) ajudam a reconstruir o passado. Governança: features derivadas de dados pessoais herdam sua classificação, acesso e retenção.'
          ),
          sl(
            'Deriva (drift): quando o mundo muda',
            'DERIVA DE DADOS (data drift): a distribuição das ENTRADAS muda em relação ao treino (a idade média dos clientes sobe porque a empresa entrou em outro público). DERIVA DE CONCEITO (concept drift): a RELAÇÃO entre entrada e resposta muda (o mesmo perfil de cliente, antes bom pagador, passa a atrasar por causa de uma crise). A deriva de conceito só se mede com rótulos (os resultados reais), que muitas vezes chegam com atraso; a deriva de dados pode ser vista logo, comparando a distribuição atual com a do treino. Uma medida usada é o PSI (Population Stability Index): divide o valor em faixas e soma, sobre as faixas, (p_atual - p_treino) x ln(p_atual / p_treino). Valores perto de zero indicam estabilidade; a regra de bolso \'maior que 0,2 pede atenção\' é só um ponto de partida a calibrar por caso, não uma lei. Na simulação, a média de uma feature fictícia \'idade\' desloca-se semana a semana e o PSI cresce.',
            `import random, math, statistics

random.seed(3)

# Feature "idade" ficticia: treino vs producao (producao desloca a media aos poucos)
treino = [random.gauss(35, 8) for _ in range(5000)]

def psi(esperado, atual, bins=10):
    # Population Stability Index: compara distribuicoes em faixas definidas pelo treino
    lo, hi = min(esperado), max(esperado)
    larg = (hi - lo) / bins
    def proporcoes(xs):
        cont = [0] * bins
        for x in xs:
            i = min(max(int((x - lo) / larg), 0), bins - 1)
            cont[i] += 1
        return [(c + 0.5) / (len(xs) + 0.5 * bins) for c in cont]   # suavizacao p/ evitar log(0)
    pe, pa = proporcoes(esperado), proporcoes(atual)
    return sum((a - e) * math.log(a / e) for e, a in zip(pe, pa))

for semana, desloc in enumerate([0, 0, 2, 4, 8, 12]):
    prod = [random.gauss(35 + desloc, 8) for _ in range(2000)]
    print("semana %d: media=%.1f  PSI=%.3f  %s" % (
        semana, statistics.mean(prod), psi(treino, prod),
        "ALERTA" if psi(treino, prod) > 0.2 else "ok"))

# erro do modelo so aparece quando ha rotulos (atrasados); a deriva de entrada avisa antes
print("limiar didatico: PSI > 0.2 = alerta (regra de bolso, nao lei; calibrar por caso)")

# --- saída (executada de verdade) ---
# semana 0: media=35.1  PSI=0.006  ok
# semana 1: media=34.9  PSI=0.007  ok
# semana 2: media=36.9  PSI=0.051  ok
# semana 3: media=38.7  PSI=0.215  ALERTA
# semana 4: media=42.7  PSI=0.869  ALERTA
# semana 5: media=46.9  PSI=2.162  ALERTA
# limiar didatico: PSI > 0.2 = alerta (regra de bolso, nao lei; calibrar por caso)`
          ),
          sl(
            'O que fazer ao detectar deriva, e reprodutibilidade',
            'Ao receber o alerta: investigar a causa (dado quebrado na origem? mudança real do mundo? mudança de esquema?), comparar métricas com rótulos quando chegarem, decidir entre corrigir o pipeline, retreinar com dados recentes ou reverter o modelo. REPRODUTIBILIDADE é poder refazer o treino e obter o mesmo modelo, e é o que permite auditar e corrigir. Versione: o CÓDIGO (controle de versão), os DADOS (snapshot da tabela de treino, ver viagem no tempo na lição 19), a CONFIGURAÇÃO (hiperparâmetros), as SEMENTES aleatórias e o AMBIENTE (versões de bibliotecas; contêineres, veja o curso de Containers). Registre cada modelo com sua linhagem (qual código, qual dado, quais métricas) em um registro de modelos. Implante com cuidado: execução em \'sombra\' (o modelo novo roda sem decidir nada, para comparar), implantação canário (pequena fração do tráfego) e rollback rápido. Teste o pipeline (qualidade de dados, esquema, métricas mínimas) antes de promover o modelo.'
          ),
          sl(
            'Privacidade, segurança e governança em ML',
            'Dados pessoais em ML pedem atenção extra. (1) MINIMIZAÇÃO E FINALIDADE: treine só com as variáveis necessárias para a finalidade declarada; remova ou pseudonimize identificadores (HMAC com segredo guardado à parte; pseudonimizar NÃO é anonimizar). (2) MEMORIZAÇÃO: modelos podem reter informação de dados de treino e, em certos ataques, deixá-la vazar; o modelo pode, portanto, ser considerado derivado de dados pessoais, o que influi em acesso, retenção e eliminação (tema jurídico delicado: pedidos de titulares podem exigir reavaliar ou retreinar modelos, conforme análise jurídica). (3) LOGS de predição frequentemente contêm entradas pessoais: minimize, defina retenção, controle o acesso. (4) DECISÕES AUTOMATIZADAS que afetam pessoas (crédito, contratação) pedem transparência, revisão humana e monitoramento de viés; a LGPD trata do assunto em visão geral, e a aplicação ao seu caso exige orientação jurídica. (5) SEGURANÇA: proteja artefatos de modelo, feature store e dados de treino com criptografia, acesso mínimo e auditoria; não use dados reais de produção em ambientes de experimento sem mascaramento; segredos como <SEGREDO> em cofre.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um modelo cabe com folga na memória de uma GPU, mas o conjunto de treino é enorme e o treino está lento. Qual estratégia de distribuição é a mais natural?', 'b', [
          'Paralelismo de modelo: dividir as camadas do modelo entre vários dispositivos, o que acelera o treino mesmo quando o modelo já cabe em um só',
          'Paralelismo de dados: copiar o modelo em vários trabalhadores, dar a cada um um pedaço dos dados e combinar os gradientes a cada passo',
          'Reduzir o tamanho do lote até 1 exemplo, que aproveita mais os dispositivos e elimina a necessidade de comunicação entre eles',
          'Gravar o conjunto de treino em um único arquivo e ler com um único processo, já que o gargalo do treino é a abertura de arquivos'
        ], 'Quando o modelo cabe em um dispositivo e o dado é grande, replicar o modelo e repartir os dados reduz o tempo por época; a troca é combinar gradientes. O paralelismo de modelo adiciona comunicação sem necessidade nesse caso, lote de 1 aproveita mal o hardware e um único leitor não paraleliza nada.'),
        mcq('q2', 'No treino com paralelismo de dados, a média de gradientes é feita por um servidor de parâmetros central, e a rede dele satura quando se adicionam trabalhadores. Qual alternativa conceitual reduz esse gargalo?', 'c', [
          'Mover todos os trabalhadores para a mesma máquina física do servidor de parâmetros, o que remove a necessidade de comunicação de rede',
          'Fazer cada trabalhador treinar um modelo independente e escolher aleatoriamente um deles no final, sem combinar nada durante o treino',
          'All-reduce, em que os trabalhadores trocam gradientes entre si (por exemplo, em anel) e todos obtêm a soma sem passar por um servidor central',
          'Enviar os gradientes por e-mail criptografado ao servidor, o que reduz a carga de rede e dispensa a sincronização entre trabalhadores'
        ], 'All-reduce distribui a comunicação entre os pares, evitando o ponto único de congestionamento. Concentrar em uma máquina limita o paralelismo, modelos independentes não combinam o aprendizado dos dados e e-mail não é meio de transporte de gradientes em treino.'),
        mcq('q3', 'Um modelo teve ótima métrica de validação, mas em produção rende muito pior. Descobre-se que, no conjunto de treino, cada exemplo usou o valor ATUAL de uma feature, e não o valor da data do evento. Qual é o problema?', 'a', [
          'Vazamento do futuro por falta de correção temporal (point-in-time): o treino viu informação que não existia na data, inflando a validação',
          'Deriva de conceito, porque o mundo mudou entre a validação e a produção, e a solução é aumentar o número de camadas do modelo',
          'Paralelismo de modelo mal configurado, pois as features atuais ficam em dispositivos diferentes das features de data do evento',
          'Erro de arredondamento do servidor de parâmetros, que arredonda as features atuais e dessincroniza o treino em cada época'
        ], 'Usar o valor atual de uma feature para um evento passado vaza informação do futuro, o que infla a validação e não se repete em produção; a feature store com correção temporal evita isso. Não é deriva (ocorre no treino, antes do deploy), nem configuração de paralelismo, nem arredondamento de servidor.'),
        fill('q4', 'Complete: quando os trabalhadores têm cada um uma cópia completa do modelo e processam pedaços diferentes dos dados, o paralelismo é de ___.', `# cópia do modelo em cada worker; dados divididos
paralelismo = "de ___"`, ['dados', 'data'], 'No paralelismo de dados o modelo é replicado e os dados são repartidos; os gradientes são combinados a cada passo.'),
        mcq('q5', 'Na simulação de deriva, a média da feature \'idade\' passou de 35 para cerca de 38,7 na semana 3 e o PSI cruzou 0,2 pela primeira vez. Qual é a conduta mais adequada?', 'd', [
          'Retreinar imediatamente com os dados da semana 3, sem investigar, pois PSI acima de 0,2 prova que o modelo está errado e descartar o modelo anterior para evitar ter duas versões em produção',
          'Ignorar o alerta até o PSI passar de 2, porque o limiar de 0,2 é uma lei estabelecida e pequenas derivas nunca importam',
          'Desligar o monitoramento, pois o alerta mostra que a medida de PSI é incorreta que a média muda mais de uma unidade',
          'Investigar a causa (pipeline quebrado ou mudança real) e comparar com rótulos quando houver, antes de decidir entre retreinar, corrigir o pipeline ou reverter'
        ], 'PSI é sinal, não veredito: a conduta é diagnosticar a causa e checar o desempenho real antes de escolher a ação. Retreinar às cegas pode reforçar um dado quebrado, o limiar 0,2 é regra de bolso (não lei) a calibrar, e desligar o monitor elimina o aviso que funcionou.'),
        mcq('q6', 'Um modelo de crédito continua com PSI baixo em todas as features, mas a inadimplência real dos aprovados subiu depois de uma crise econômica. Qual fenômeno explica a situação?', 'b', [
          'Deriva de dados, porque o PSI baixo prova que a distribuição das entradas mudou muito e que o modelo precisa de novas features',
          'Deriva de conceito: a relação entre o perfil e o pagamento mudou, o que só se vê com rótulos, mesmo sem mudança na distribuição das entradas',
          'Training-serving skew, pois a feature store online deve ter sido apagada e o modelo recebe entradas nulas em produção',
          'Paralelismo de dados insuficiente, já que o modelo foi treinado com poucos trabalhadores e não aprendeu a relação entre perfil e pagamento'
        ], 'As entradas parecem estáveis, mas o resultado mudou: é deriva de conceito, detectada por rótulos (desempenho real). PSI baixo indica ausência de deriva de dados, não prova skew, e paralelismo de treino não explica uma mudança do mundo depois do deploy.'),
        mcq('q7', 'Um auditor pede para refazer o modelo de seis meses atrás e obter o mesmo resultado. O que a equipe precisa ter guardado?', 'd', [
          'O arquivo do modelo treinado, porque ele contém a descrição completa de como foi construído e dos dados usados',
          'Somente o código-fonte do treino, já que o dado de treino pode ser regenerado pela mesma fonte sem diferença alguma',
          'As métricas finais, pois um modelo com a mesma métrica é, por definição, o mesmo modelo para fins de auditoria e o relatório de validação assinado pela equipe responsável',
          'Versão do código, snapshot dos dados de treino, configuração, sementes e ambiente, registrados junto do modelo com suas métricas'
        ], 'Reprodutibilidade exige todos os insumos: código, dados (snapshot), hiperparâmetros, sementes e ambiente, com linhagem no registro de modelos. O arquivo do modelo não registra como foi gerado, a fonte de dados muda ao longo do tempo e métricas iguais não implicam modelos iguais.'),
        fill('q8', 'Complete: quando as entradas em produção mudam de distribuição em relação ao treino, o fenômeno chama-se ___ de dados.', `# a distribuição das entradas mudou em relação ao treino
fenomeno = "___ de dados"`, ['deriva', 'drift'], 'Deriva de dados (data drift) é a mudança na distribuição das entradas; pode ser detectada comparando a distribuição atual com a do treino.')
      ]
    },
    {
      id: 'bda-29-dados-e-ia-generativa',
      title: 'Dados e IA generativa',
      goal: 'Entender o papel dos dados no treino e no RAG, os riscos de vazamento de dados pessoais e de prompt e como governar fontes, licenças e permissões.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Dados são a matéria-prima de um modelo generativo',
            'Um modelo generativo aprende padrões a partir de grandes volumes de texto, imagem ou código. Três usos de dados convivem: dados de TREINO (formam o modelo base), dados de AJUSTE (adaptam o modelo a um domínio ou estilo) e dados de AVALIAÇÃO (medem a qualidade e não podem ter sido vistos no treino). Os problemas clássicos de engenharia de dados reaparecem: qualidade (texto duplicado ou lixo piora o resultado), viés (o modelo reflete o que viu), proveniência (de onde veio cada documento) e contaminação (exemplos de avaliação que vazaram para o treino fazem a nota parecer melhor do que é). Como o modelo é um artefato derivado dos dados, um erro de dado vira um erro de comportamento difícil de localizar depois.'
          ),
          sl(
            'RAG como arquitetura de dados',
            'RAG (geração aumentada por recuperação) evita retreinar o modelo: em vez de ensinar o conteúdo ao modelo, o sistema BUSCA trechos relevantes em uma base própria e os coloca no prompt como contexto. O fluxo é um pipeline de dados: ingestão dos documentos, limpeza, quebra em trechos (chunks), geração de vetores (embeddings), gravação em um índice vetorial (veja a lição de busca vetorial), e, na consulta, recuperação dos trechos mais próximos, montagem do prompt e resposta. Vantagens: o conhecimento fica atualizável (basta reindexar), rastreável (dá para citar a fonte do trecho) e controlável (dá para remover um documento). A qualidade da resposta depende da qualidade da ingestão e da recuperação, não só do modelo.'
          ),
          sl(
            'Onde o dado pessoal escapa',
            'Há quatro rotas comuns de vazamento. (1) Treino ou ajuste com dados pessoais: o modelo pode memorizar trechos e reproduzi-los, e remover um dado de um modelo já treinado é difícil. (2) Prompt enviado a um serviço de terceiros: tudo que entra no prompt (nome, documento, histórico) sai do seu ambiente, e o contrato do fornecedor define o que ele pode guardar. (3) Logs de prompts e respostas guardados sem controle, que viram um segundo banco de dados pessoais. (4) Recuperação que ignora permissões: o índice mistura documentos de áreas diferentes e a busca devolve para um usuário um trecho que ele não poderia abrir no sistema de origem. Erro comum: proteger o banco original e esquecer que o índice vetorial e os logs são cópias do dado.'
          ),
          sl(
            'Defesas: minimizar, filtrar e mascarar',
            'As defesas são conhecidas da engenharia de dados. Minimizar: só entra no índice ou no prompt o que a finalidade exige. Filtrar por permissão NA RECUPERAÇÃO: cada trecho carrega metadados de quem pode vê-lo, e a busca descarta o que o usuário não pode acessar ANTES de montar o contexto (filtrar depois da resposta é tarde: o dado já foi para o prompt). Mascarar dados pessoais que a tarefa não precisa (e-mail, documento) antes de enviar. Definir retenção curta para logs de prompts e restringir quem os lê. O código abaixo é uma simulação didática em Python puro, com busca por palavras no lugar de vetores: o conceito de filtrar e mascarar é o mesmo, o sistema real é muito mais complexo.',
            `import re

# base de documentos FICTICIA; cada trecho tem um "dono" de permissao
trechos = [
    {'id': 1, 'grupo': 'publico', 'texto': 'A politica de reembolso permite devolucao em ate sete dias.'},
    {'id': 2, 'grupo': 'financeiro', 'texto': 'O reembolso do cliente usuario@example.com foi aprovado, CPF 000.000.000-00.'},
    {'id': 3, 'grupo': 'publico', 'texto': 'O prazo de entrega depende da regiao do cliente.'},
]

def pontua(pergunta, texto):
    a = set(re.findall(r'\\w+', pergunta.lower()))
    b = set(re.findall(r'\\w+', texto.lower()))
    return len(a & b)

def mascara(texto):
    texto = re.sub(r'[\\w.]+@[\\w.]+', '<EMAIL>', texto)
    return re.sub(r'\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2}', '<CPF>', texto)

def recupera(pergunta, grupos_do_usuario, k=2):
    # 1) filtra por permissao ANTES de ranquear; 2) ranqueia; 3) mascara
    visiveis = [t for t in trechos if t['grupo'] in grupos_do_usuario]
    ranq = sorted(visiveis, key=lambda t: pontua(pergunta, t['texto']), reverse=True)[:k]
    return [mascara(t['texto']) for t in ranq]

q = 'reembolso do cliente'
print('usuario comum   :', recupera(q, {'publico'}))
print('equipe financeiro:', recupera(q, {'publico', 'financeiro'}))

# Saída real (executado nesta máquina):
# usuario comum   : ['O prazo de entrega depende da regiao do cliente.', 'A politica de reembolso permite devolucao em ate sete dias.']
# equipe financeiro: ['O reembolso do cliente <EMAIL> foi aprovado, CPF <CPF>.', 'O prazo de entrega depende da regiao do cliente.']`
          ),
          sl(
            'Direitos autorais e licenças (visão geral)',
            'Documentos usados em treino, ajuste ou em uma base de RAG têm origem e condições de uso: licença, termos do site, contrato com o cliente, autoria. Perguntas de governança: temos o direito de usar esta fonte para esta finalidade? A licença permite uso comercial e derivação? Houve pedido de exclusão (opt-out) que precisamos respeitar? Como registramos de onde veio cada documento para provar isso depois? As regras jurídicas sobre treino de modelos variam por país e estão em evolução; este curso não afirma o que é permitido. A prática de engenharia é registrar a proveniência e a licença de cada fonte como metadado, para que uma decisão jurídica posterior possa ser aplicada sobre o inventário.'
          ),
          sl(
            'Governança de ponta a ponta e ressalva',
            'Uma governança mínima para IA generativa: inventário das fontes (origem, licença, dono, base legal quando há dado pessoal), classificação de sensibilidade, registro de quais versões de dados alimentaram cada modelo ou índice, avaliação com dados separados, revisão humana em usos de alto impacto, e processo para atender solicitações de titulares (o RAG facilita remover um documento; um modelo já treinado não). A LGPD, em visão geral, pede finalidade, necessidade, transparência e segurança no tratamento de dados pessoais, o que vale também para dados que alimentam IA. Esta lição é conteúdo técnico e educacional e não substitui orientação jurídica: decisões sobre base legal, contratos com fornecedores e direitos autorais devem passar pelo jurídico e pelo encarregado de dados da organização.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma equipe mede a qualidade do seu modelo com um conjunto de perguntas e obtém nota excelente. Depois descobre que parte dessas perguntas, com as respostas, estava nos dados de ajuste. Qual problema ocorreu?', 'a', [
          'Contaminação entre treino e avaliação: a nota superestima a qualidade real do modelo',
          'Overfitting de hardware: o servidor de treino usou memória demais e distorceu as notas finais',
          'Drift de dados em produção: a distribuição de entrada mudou depois do lançamento do modelo',
          'Falha de disponibilidade do índice vetorial durante a medição, que inflou os resultados'
        ], 'Quando exemplos de avaliação vazam para o treino ou ajuste, o modelo apenas reproduz o que viu e a nota deixa de medir generalização. Memória de servidor, drift em produção e disponibilidade do índice não explicam uma nota inflada num teste com dados já vistos.'),
        mcq('q2', 'Em um sistema RAG corporativo, o índice vetorial foi construído com documentos de todas as áreas, sem metadados de acesso. Um estagiário pergunta sobre salários e recebe trechos de um documento restrito do RH. Qual é a causa raiz?', 'c', [
          'O modelo generativo decidiu por conta própria ignorar as políticas e revelou o conteúdo restrito',
          'O fornecedor do modelo vazou os dados durante o treino, o que não tem relação com o índice',
          'A recuperação não aplica a permissão do documento de origem, e o índice virou uma cópia sem controle de acesso',
          'A pergunta estava mal escrita e deveria ter sido bloqueada por um filtro de palavras no front-end, segundo a política da empresa'
        ], 'O índice é uma cópia dos dados; sem metadados de permissão e filtro na busca, qualquer usuário recebe qualquer trecho. O modelo apenas usa o contexto que recebe, o treino do fornecedor não participa e filtro de palavras no front-end não substitui controle de acesso nos dados.'),
        mcq('q3', 'Qual é o momento correto de aplicar o filtro de permissões em um fluxo RAG?', 'c', [
          'Depois de gerar a resposta, apagando da tela os trechos sensíveis que aparecerem',
          'No momento da ingestão, removendo os documentos sigilosos do índice para todos os usuários',
          'Antes de ranquear e montar o contexto, descartando tudo o que o usuário não pode ver',
          'Pedindo ao próprio modelo, no prompt, que não revele conteúdo restrito quando perceber que ele é sensível'
        ], 'Filtrar antes garante que o dado restrito nem chega ao prompt. Depois da resposta o conteúdo já foi usado e pode ter sido registrado em log; remover tudo do índice impede o uso legítimo por quem tem acesso; instrução no prompt não é controle de segurança confiável.'),
        fill('q4', 'Complete com o termo que designa a prática de trocar partes sensíveis (e-mail, CPF) por marcadores antes de enviar texto ao modelo.', `def preparar(texto):
    return ___(texto)  # troca e-mail por <EMAIL> e CPF por <CPF>`, ['mascara', 'mascarar', 'mascaramento'], 'Mascarar é substituir o dado sensível por um marcador antes de ele sair do ambiente; é a ideia da função mostrada na lição.'),
        mcq('q5', 'Uma área quer registrar todos os prompts e respostas de um assistente interno, sem prazo, para melhorar o produto. Qual é a preocupação principal sob a ótica de privacidade?', 'b', [
          'Os logs ocupam espaço em disco e encarecem o armazenamento, o que é um tema financeiro e não de privacidade, e portanto deve ser tratado fora da governança',
          'Os logs acumulam dados pessoais digitados pelos usuários e viram uma base sem finalidade, retenção e acesso definidos',
          'Os prompts são públicos por natureza e não podem conter nada que mereça proteção',
          'Logs de texto não podem ser criptografados, portanto qualquer proteção técnica é inviável'
        ], 'Prompts reais contêm dados pessoais; sem finalidade, retenção curta e controle de acesso, o log vira um segundo repositório de risco. Custo é outro tema, prompts não são públicos e logs podem ser cifrados.'),
        mcq('q6', 'Por que o RAG é, em geral, mais simples de governar do que ajustar o modelo com os mesmos documentos quando surge um pedido de exclusão de um documento?', 'b', [
          'O RAG não armazena cópias dos documentos, então não há nada a excluir quando chega um pedido',
          'Remover o documento do índice e reindexar tira o conteúdo da fonte de contexto, enquanto um modelo treinado pode ter memorizado o trecho',
          'Modelos ajustados são criptografados de forma irreversível e a lei dispensa a exclusão nesses casos',
          'No RAG o modelo esquece automaticamente os documentos depois de cada pergunta e o índice é apagado sozinho, enquanto o modelo ajustado precisa ser retreinado do zero a cada pedido'
        ], 'No RAG o conhecimento mora no índice, que é um dado gerenciável; no modelo ajustado ele está difuso nos pesos. O índice guarda trechos (cópias), o ajuste não é cifrado de forma a dispensar exclusão e o índice só se apaga se alguém apagar.'),
        mcq('q7', 'Antes de incluir um conjunto de documentos de terceiros em uma base de RAG comercial, qual medida de governança é a mais adequada?', 'c', [
          'Assumir que tudo que está acessível na internet pode ser usado livremente, pois não há donos',
          'Pedir ao modelo para avaliar se os documentos têm direitos autorais antes da ingestão',
          'Registrar origem e licença de cada fonte como metadado e validar o uso com o jurídico',
          'Remover o nome do autor de cada documento, para que a origem não possa ser questionada'
        ], 'Sem inventário de origem e licença não há como aplicar uma decisão jurídica depois. Acessível não significa livre de direitos; o modelo não é fonte de verdade jurídica; apagar autoria só piora a rastreabilidade.'),
        fill('q8', 'Complete com o nome do processo que gera vetores numéricos de cada trecho para permitir busca por similaridade.', `# ingestao -> limpeza -> chunks -> ___ -> indice vetorial
# pergunta -> busca no indice -> prompt -> resposta`, ['embedding', 'embeddings'], 'Embeddings são os vetores que representam o significado dos trechos e permitem a busca por similaridade no índice.')
      ]
    },
    {
      id: 'bda-30-seguranca-avancada-de-plataformas',
      title: 'Segurança avançada de plataformas de dados',
      goal: 'Aplicar privilégio mínimo, segregação, gestão de chaves e segredos, auditoria e isolamento multi-inquilino em uma plataforma de dados, em visão defensiva.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Modelo de ameaças de uma plataforma de dados',
            'Uma plataforma de dados concentra muito valor em poucos lugares: lago de arquivos, warehouse, catálogo, orquestrador, credenciais de conexão. Pensar defensivamente é listar CATEGORIAS de risco e a defesa de cada uma: credencial vazada ou com permissão demais (defesa: privilégio mínimo e rotação); insider com acesso amplo (defesa: segregação e auditoria); configuração errada que expõe um armazenamento (defesa: bloqueio por padrão e revisão automática); pipeline que injeta dado malicioso (defesa: validação e isolamento); cópia de dado em ambientes menos protegidos (defesa: mascaramento em não produção). A pergunta de projeto é: se esta credencial vazar hoje, qual o raio de impacto?'
          ),
          sl(
            'Privilégio mínimo e segregação',
            'Privilégio mínimo: cada pessoa, serviço ou job recebe SÓ as permissões que a tarefa exige, no menor escopo e pelo menor tempo. Um job que lê a pasta de vendas não precisa de escrita nem de acesso à pasta de RH. Segregação: separar funções e ambientes. Desenvolvimento, homologação e produção em contas ou projetos distintos; quem aprova uma mudança não é quem a executa; quem administra a plataforma não lê, por padrão, o conteúdo dos dados. Erro comum: usar uma única credencial de administrador compartilhada por todos os pipelines por comodidade: se ela vazar, TUDO vaza e a auditoria não distingue quem fez o quê. Prefira papéis por função e identidades individuais ou por serviço.'
          ),
          sl(
            'Gestão de chaves e KMS (conceito)',
            'Criptografia em repouso protege o disco, mas quem protege a CHAVE? Um serviço de gestão de chaves (KMS, key management service) guarda chaves mestras, realiza as operações de cifrar e decifrar sem expor a chave, registra cada uso e permite rotação e desativação. O padrão comum é a criptografia de envelope: cada conjunto de dados é cifrado por uma chave de dados, e essa chave de dados é cifrada por uma chave mestra do KMS. Assim trocar a mestra não exige recifrar petabytes: só reembrulhar as chaves de dados. Benefício extra: negar a permissão de uso da chave a um papel impede que ele leia o dado mesmo que alcance o arquivo. Erro comum: guardar a chave junto do dado cifrado ou no código.'
          ),
          sl(
            'Segredos e auditoria',
            'Segredos (senhas de banco, tokens de API) não vão no código, em arquivos versionados nem em variáveis impressas em logs. Ficam em um cofre de segredos, entregues ao job em tempo de execução, com rotação periódica e escopo mínimo; no código só aparecem placeholders como <SEGREDO>. Auditoria responde quem acessou qual dado, quando e com qual identidade: logs de acesso ao armazenamento, de consultas, de mudanças de permissão e de uso de chaves, guardados em local separado e com proteção contra alteração. O log de auditoria deve registrar identificadores e ações, não o conteúdo dos dados pessoais, para não virar um novo vazamento. Sem auditoria, uma investigação de incidente vira adivinhação.'
          ),
          sl(
            'Isolamento multi-inquilino',
            'Em uma plataforma que atende vários clientes ou áreas (inquilinos), o risco central é o dado de um aparecer para outro. Há um espectro de isolamento: bancos ou contas separados por inquilino (mais forte, mais caro e trabalhoso de operar), esquemas separados no mesmo banco, ou tabelas compartilhadas com uma coluna de inquilino e filtro obrigatório em toda consulta (mais barato, mais frágil: um filtro esquecido vaza dados). Controles que reduzem o risco: políticas de linha aplicadas pelo próprio banco em vez de confiar em cada consulta, chaves de criptografia por inquilino, cotas para um inquilino não esgotar os recursos dos outros e testes automatizados que tentam ler dados de outro inquilino e devem falhar. Escolha o isolamento conforme a sensibilidade e o custo aceitável.'
          ),
          sl(
            'Defesa em camadas e checklist',
            'Nenhum controle sozinho basta; as camadas se complementam. Rede privada e acesso mínimo à rede; identidade forte com autenticação multifator para humanos; autorização por papel; criptografia em trânsito e em repouso com chaves em KMS; segredos em cofre; auditoria imutável; revisão periódica de permissões (acessos que ninguém usa são removidos); mascaramento fora de produção; plano de resposta a incidentes. Checklist de revisão: quem pode ler este dado? Qual o raio de impacto se esta credencial vazar? Onde estão as cópias? Quem é avisado de um acesso incomum? A lição é defensiva: o objetivo é reduzir superfície e impacto, e detectar cedo. Em caso de dados pessoais, lembre da LGPD em visão geral: segurança adequada é um dever, e a orientação jurídica da organização deve validar as medidas.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um job de relatório precisa apenas ler duas tabelas de vendas, mas roda com a credencial do administrador do lago porque era mais rápido de configurar. Qual é o principal risco?', 'b', [
          'O job ficará mais lento, porque credenciais de administrador têm limite de requisições menor',
          'Se a credencial vazar ou o job for comprometido, o raio de impacto é a plataforma inteira, e a auditoria não distingue o que foi feito',
          'Não há risco adicional, pois o job só executa as leituras que o código dele faz',
          'O único efeito é o aumento da fatura, pois contas administrativas são cobradas de forma diferente pelo provedor, sem qualquer impacto na segurança ou na auditoria dos acessos'
        ], 'Permissão acima do necessário amplia o impacto de qualquer comprometimento e mistura identidades na trilha de auditoria. Desempenho e fatura não são o ponto, e o argumento de que o código só lê ignora que credencial vazada pode ser usada por outro.'),
        mcq('q2', 'Em criptografia de envelope, qual é a vantagem de proteger as chaves de dados com uma chave mestra em um KMS?', 'c', [
          'Os dados passam a ficar armazenados sem criptografia, pois a mestra os protege à distância, o que simplifica a operação',
          'A chave mestra é gravada ao lado dos arquivos para facilitar a recuperação por qualquer usuário',
          'Rotacionar ou desativar a mestra se resolve reembrulhando as chaves de dados, sem recifrar todo o volume',
          'A criptografia deixa de ser necessária em trânsito, porque a mestra já cobre a comunicação'
        ], 'A hierarquia permite trocar a camada de cima sem mexer nos dados. Os dados continuam cifrados, a mestra não fica junto dos arquivos (isso anularia a proteção) e o trânsito precisa de TLS à parte.'),
        mcq('q3', 'Um desenvolvedor commitou, por engano, uma senha de banco em um repositório. Qual é a sequência de resposta mais adequada?', 'a', [
          'Revogar e rotacionar a senha imediatamente, mover o segredo para um cofre e verificar nos logs se houve uso indevido',
          'Apagar o commit do histórico e considerar o assunto encerrado, pois ninguém mais viu o arquivo, já que o repositório não é público',
          'Trocar o nome da variável no código para dificultar que alguém reconheça a senha',
          'Aguardar a próxima rotação trimestral, já que o repositório é privado e restrito à equipe'
        ], 'Segredo exposto deve ser considerado comprometido: revoga-se, rotaciona-se e audita-se. Apagar o histórico não desfaz cópias, renomear variável não protege nada e esperar a rotação mantém a janela de risco aberta.'),
        fill('q4', 'Complete com o princípio que manda dar a cada identidade apenas as permissões que a tarefa exige.', `# principio do ___ privilegio: cada job recebe so o que precisa, no menor escopo`, ['minimo', 'mínimo', 'menor'], 'Privilégio mínimo limita o dano de um erro ou comprometimento ao necessário para a tarefa.'),
        mcq('q5', 'Uma plataforma usa uma tabela compartilhada com coluna id_inquilino e confia em cada analista para incluir o filtro. Um relatório esquecido de filtrar mostrou dados de outro cliente. Qual melhoria ataca a causa?', 'a', [
          'Aplicar políticas de linha no próprio banco e testes automáticos que tentam ler dados de outro inquilino',
          'Treinar os analistas para lembrarem do filtro e manter o desenho como está',
          'Trocar o nome da coluna para algo menos óbvio, de modo que ninguém a omita sem querer',
          'Exportar a tabela para planilhas por cliente e enviar por e-mail interno aos responsáveis, uma vez por mês, para conferência'
        ], 'O controle precisa ser imposto pela plataforma, não pela memória das pessoas, e testado continuamente. Treinamento isolado deixa a fragilidade, renomear a coluna não força o filtro e planilhas por e-mail criam cópias fora de controle.'),
        mcq('q6', 'Qual o conteúdo mais adequado de um log de auditoria de acesso a dados em uma plataforma que trata dados pessoais?', 'd', [
          'A cópia integral das linhas lidas, para facilitar a reconstrução do que o usuário viu',
          'O horário, pois identidade e recurso podem expor informações sobre os funcionários',
          'Os erros de sistema, já que acessos bem-sucedidos são irrelevantes para investigações e as tentativas de login recusadas bastam para a auditoria',
          'Identidade, ação, recurso acessado, horário e resultado, sem gravar o conteúdo dos dados pessoais lidos'
        ], 'Auditoria precisa mostrar quem fez o quê, onde e quando, mas copiar o conteúdo transforma o log em outro repositório de dados pessoais. Horário sozinho não permite investigar, e acessos bem-sucedidos são justamente o que se investiga.'),
        mcq('q7', 'A equipe vai copiar a base de produção para homologação com o objetivo de testar uma migração. Qual cuidado de segurança e privacidade se aplica?', 'a', [
          'Mascarar ou substituir dados pessoais por sintéticos, pois não produção costuma ter controles mais frouxos',
          'Copiar integralmente, porque homologação precisa ser idêntica e o time já tem acesso a produção',
          'Copiar os dados dos últimos dias e manter a mesma permissão ampla da equipe de desenvolvimento, reduzindo assim o volume exposto',
          'Copiar sem mascarar mas desligar a auditoria, para não registrar dados pessoais nos logs'
        ], 'Ambientes de teste costumam ter menos proteção e mais gente com acesso; mascarar ou usar dados sintéticos reduz o impacto de um vazamento. Reduzir o período não elimina o dado pessoal e desligar a auditoria remove a detecção.'),
        fill('q8', 'Complete com o nome do serviço conceitual que guarda chaves mestras, executa cifrar e decifrar sem expor a chave e registra o uso.', `# dado --cifrado com chave de dados--> chave de dados --cifrada pela mestra--> ___`, ['kms'], 'O KMS (serviço de gestão de chaves) guarda as chaves mestras e centraliza permissão, rotação e auditoria do seu uso.')
      ]
    },
    {
      id: 'bda-31-privacidade-avancada-k-anonimato-e-dp',
      title: 'Privacidade avançada: k-anonimato e privacidade diferencial',
      goal: 'Entender reidentificação, k-anonimato, l-diversidade e privacidade diferencial com ruído de Laplace, e implementar versões simples em dados fictícios.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Retirar o nome não anonimiza',
            'Pseudonimizar (trocar o nome por um código ou hash) NÃO é anonimizar: a pessoa continua identificável se for possível ligá-la ao registro por outros dados. Atributos que, combinados, apontam para uma pessoa são os QUASE-IDENTIFICADORES: idade, CEP, sexo, data de nascimento, profissão. Um resultado clássico de pesquisa mostrou que poucos quase-identificadores bastam para tornar muita gente única em uma base. Reidentificação por ligação ocorre quando um atacante cruza a base "anônima" com outra fonte (cadastro público, rede social) que contém os mesmos quase-identificadores e o nome. Por isso anonimização séria exige medir o risco, e não apenas remover a coluna de nome. A LGPD, em visão geral, trata dado anonimizado como fora do seu escopo só quando a reidentificação não é razoavelmente possível; a avaliação deve envolver o jurídico.'
          ),
          sl(
            'k-anonimato',
            'Um conjunto de dados tem k-anonimato quando cada combinação de quase-identificadores aparece em pelo menos k registros: cada pessoa se "esconde" em um grupo de k ou mais. Com k = 3, quem sabe a idade e o CEP de alguém encontra no mínimo 3 linhas candidatas. Para chegar lá usa-se GENERALIZAÇÃO (idade 27 vira faixa 20-29; CEP 01310 vira 013**) e SUPRESSÃO (remover linhas ou valores raros demais). O custo é perda de utilidade: quanto maior o k e mais grosseira a generalização, menos detalhe sobra para análise. O código abaixo é uma simulação didática com dados fictícios: calcula o k real antes e depois de generalizar.',
            `from collections import Counter

pessoas = [
    ('Pessoa A', 23, '01310', 'gripe'),
    ('Pessoa B', 27, '01311', 'gripe'),
    ('Pessoa C', 29, '01312', 'asma'),
    ('Pessoa D', 34, '04050', 'asma'),
    ('Pessoa E', 36, '04051', 'diabetes'),
    ('Pessoa F', 38, '04052', 'diabetes'),
    ('Pessoa G', 52, '22040', 'gripe'),
    ('Pessoa H', 55, '22041', 'gripe'),
    ('Pessoa I', 57, '22042', 'gripe'),
]

def generaliza(idade, cep):
    faixa = (idade // 10) * 10
    return (f'{faixa}-{faixa + 9}', cep[:3] + '**')

def k_anonimato(linhas):
    grupos = Counter(generaliza(i, c) for _, i, c, _ in linhas)
    return min(grupos.values()), grupos

k, grupos = k_anonimato(pessoas)
print('k =', k)
for g, n in sorted(grupos.items()):
    print(g, n)

# l-diversidade: quantos valores sensiveis distintos por grupo
sens = {}
for _, i, c, d in pessoas:
    sens.setdefault(generaliza(i, c), set()).add(d)
for g, s in sorted(sens.items()):
    print(g, 'l =', len(s), sorted(s))

# sem generalizar: cada combinacao exata e unica
exato = Counter((i, c) for _, i, c, _ in pessoas)
print('k sem generalizar =', min(exato.values()))

# Saída real (executado nesta máquina):
# k = 3
# ('20-29', '013**') 3
# ('30-39', '040**') 3
# ('50-59', '220**') 3
# ('20-29', '013**') l = 2 ['asma', 'gripe']
# ('30-39', '040**') l = 2 ['asma', 'diabetes']
# ('50-59', '220**') l = 1 ['gripe']
# k sem generalizar = 1`
          ),
          sl(
            'Limite do k-anonimato: l-diversidade',
            'A saída acima mostra o limite: o grupo 50-59 / 220** tem 3 pessoas (k = 3), mas as três têm o mesmo valor sensível (gripe). Quem sabe que alguém pertence ao grupo descobre sua doença sem saber qual linha é a dele: é o ataque de HOMOGENEIDADE. A l-diversidade exige que cada grupo tenha pelo menos l valores sensíveis distintos; na saída, os dois primeiros grupos têm l = 2 e o terceiro l = 1, então a base não passa em l = 2. Existem refinamentos (como t-proximidade), mas a lição é a mesma: proteger a combinação de quase-identificadores não basta se o atributo sensível não variar dentro do grupo. Também há o ataque de conhecimento prévio: se o atacante já exclui candidatos do grupo, o k efetivo cai.'
          ),
          sl(
            'Privacidade diferencial: a ideia',
            'Em vez de transformar a base, a privacidade diferencial (DP) controla o que uma CONSULTA revela. Garantia intuitiva: o resultado publicado muda muito pouco se uma pessoa qualquer entrar ou sair da base, então ninguém consegue inferir com confiança se você estava nela. Para isso adiciona-se ruído calibrado ao resultado. A SENSIBILIDADE da consulta é o quanto uma pessoa pode alterar a resposta (uma contagem muda no máximo 1). O parâmetro EPSILON mede o nível de privacidade: epsilon pequeno significa mais ruído e mais privacidade; epsilon grande, menos ruído e menos privacidade. O mecanismo de Laplace soma ao valor verdadeiro um ruído da distribuição de Laplace com escala igual a sensibilidade dividida por epsilon.'
          ),
          sl(
            'Ruído de Laplace na prática e orçamento',
            'A simulação abaixo (Python puro, semente fixa) aplica o mecanismo de Laplace a uma contagem. O erro médio cai quando o epsilon sobe, que é o trade-off privacidade x utilidade. O ponto mais importante vem no fim: cada consulta respondida gasta privacidade. Se o mesmo analista repete a consulta, a média das respostas desfaz o ruído. Por isso a DP trabalha com um ORÇAMENTO de privacidade: a soma dos epsilons gastos é limitada, e acima disso o sistema para de responder. Implementações reais cuidam de detalhes (aritmética de ponto flutuante, composição, limites de sensibilidade) que esta simulação ignora: use bibliotecas revisadas em produção.',
            `import random

def laplace(escala, rng):
    # diferenca de duas exponenciais independentes ~ Laplace(0, escala)
    return rng.expovariate(1 / escala) - rng.expovariate(1 / escala)

def conta_dp(verdadeiro, epsilon, rng):
    sensibilidade = 1  # uma pessoa muda a contagem em no maximo 1
    return verdadeiro + laplace(sensibilidade / epsilon, rng)

rng = random.Random(42)
verdadeiro = 120
for eps in (0.1, 1.0, 5.0):
    amostras = [conta_dp(verdadeiro, eps, rng) for _ in range(1000)]
    erro = sum(abs(a - verdadeiro) for a in amostras) / len(amostras)
    print(f'epsilon={eps}: exemplo={amostras[0]:.1f}  erro medio={erro:.2f}')

# consultas repetidas: a media das respostas desfaz o ruido (orcamento de privacidade)
rng = random.Random(7)
resp = [conta_dp(verdadeiro, 1.0, rng) for _ in range(500)]
print('media de 500 consultas com eps=1:', round(sum(resp) / len(resp), 2), '(gasto total = 500 x 1.0 = 500.0)')

# Saída real (executado nesta máquina):
# epsilon=0.1: exemplo=129.9  erro medio=10.03
# epsilon=1.0: exemplo=119.1  erro medio=1.04
# epsilon=5.0: exemplo=119.9  erro medio=0.20
# media de 500 consultas com eps=1: 119.96 (gasto total = 500 x 1.0 = 500.0)`
          ),
          sl(
            'Escolhendo a técnica',
            'k-anonimato e l-diversidade preparam uma TABELA para publicação ou compartilhamento: é simples de explicar, mas frágil contra conhecimento externo e perde detalhe. A privacidade diferencial protege RESULTADOS agregados de consultas e dá uma garantia matemática que resiste a conhecimento externo, ao custo de ruído e de gerir o orçamento; funciona bem para estatísticas e mal para o dado linha a linha. Dados pessoais de baixo risco em contexto interno podem pedir só minimização e controle de acesso; risco alto pede avaliação formal. Nenhuma técnica elimina a análise de risco nem a orientação jurídica: o que é anonimização suficiente depende do contexto, dos dados externos disponíveis e da lei.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma base de saúde fictícia teve nomes trocados por códigos, mas manteve data de nascimento, CEP e sexo. Por que ela ainda é arriscada?', 'c', [
          'Os códigos aleatórios podem ser desfeitos facilmente olhando a ordem das linhas na tabela, sem nenhuma outra informação',
          'A data de nascimento é protegida por lei e, por isso, não pode estar em uma base',
          'Esses quase-identificadores, cruzados com outra fonte que tenha nome, podem reidentificar as pessoas',
          'O CEP é um dado público e, portanto, sua presença torna a base automaticamente pública'
        ], 'Pseudonimizar não impede ligação por quase-identificadores. A ordem das linhas não é o problema, a afirmação sobre a lei é falsa e a existência pública de um CEP não torna a base pública.'),
        mcq('q2', 'Uma tabela tem k = 5 em relação a idade em faixas e CEP parcial. O que isso garante?', 'd', [
          'Cada pessoa tem exatamente 5 atributos protegidos por criptografia de campo',
          'O atributo sensível, como diagnóstico, tem 5 valores distintos em cada grupo',
          'A base resiste a qualquer conhecimento externo que o atacante venha a possuir',
          'Cada combinação de faixa e CEP parcial aparece em pelo menos 5 registros'
        ], 'k-anonimato fala do tamanho mínimo dos grupos de quase-identificadores. Não é criptografia, não garante diversidade do atributo sensível (isso é l-diversidade) e não protege contra conhecimento prévio que elimine candidatos.'),
        mcq('q3', 'Na saída da lição, o grupo de 50-59 anos e CEP 220** tem 3 pessoas, todas com diagnóstico gripe. Qual ataque isso permite?', 'b', [
          'Injeção de SQL: o diagnóstico repetido nas linhas permite alterar a consulta que o analista executa no banco',
          'Homogeneidade: quem sabe que alguém está no grupo descobre o diagnóstico sem identificar a linha',
          'Negação de serviço: grupos pequenos sobrecarregam o servidor de consultas',
          'Força bruta: o diagnóstico repetido facilita adivinhar senhas dos titulares'
        ], 'Se todos do grupo compartilham o valor sensível, o k-anonimato não impede a inferência; é o ataque de homogeneidade, que a l-diversidade busca mitigar. As outras opções não têm relação com a estrutura dos dados.'),
        fill('q4', 'Complete com o nome do parâmetro da privacidade diferencial que, quanto menor, mais ruído e mais privacidade.', `escala_do_ruido = sensibilidade / ___  # epsilon pequeno -> ruido grande`, ['epsilon', 'ε'], 'A escala do ruído de Laplace é sensibilidade/epsilon: epsilon pequeno gera ruído maior e mais privacidade.'),
        mcq('q5', 'Uma contagem com sensibilidade 1 é publicada com epsilon = 0,1 na simulação da lição. Qual é a consequência esperada?', 'b', [
          'Resposta exata, pois a sensibilidade 1 anula o ruído',
          'Erro médio relativamente alto (ordem de uma dezena), em troca de maior privacidade',
          'Erro quase zero, pois epsilon pequeno significa pouca perturbação',
          'Erro idêntico ao de epsilon = 5, pois o ruído independe do parâmetro, já que a sensibilidade é a mesma'
        ], 'A escala do ruído é 1/0,1 = 10, logo o erro médio fica em torno de 10 (a saída mostrou cerca de 10). Epsilon pequeno aumenta o ruído, e este depende diretamente do parâmetro.'),
        mcq('q6', 'Um analista pode repetir 500 vezes a mesma consulta com DP, cada resposta com epsilon = 1. A média dá quase o valor exato. O que a falha ensina?', 'd', [
          'O ruído de Laplace é inválido e deve ser trocado por um ruído fixo e idêntico a cada resposta',
          'Basta aumentar a sensibilidade da consulta para que a média volte a ficar inexata',
          'O problema só ocorre em contagens e desaparece em somas, médias e histogramas de qualquer tamanho',
          'Respostas repetidas gastam o orçamento de privacidade; é preciso limitar o epsilon total'
        ], 'Cada resposta vaza um pouco; a composição de consultas exige orçamento total. Ruído fixo e repetido seria pior, mudar a sensibilidade não resolve a composição e o efeito vale para outros agregados.'),
        mcq('q7', 'Uma empresa quer publicar para parceiros uma tabela linha a linha com poucos campos, e também um painel de estatísticas agregadas. Qual combinação é mais coerente?', 'c', [
          'Aplicar privacidade diferencial linha a linha na tabela, pois o ruído torna cada valor inofensivo e ainda útil',
          'Remover a coluna de nome da tabela e do painel, que já basta como anonimização',
          'Generalizar e checar k-anonimato e l-diversidade na tabela, e usar privacidade diferencial no painel agregado',
          'Publicar o painel com os valores exatos e a tabela com hashes dos nomes no lugar dos nomes'
        ], 'Técnicas de tabela servem à publicação linha a linha; DP serve a resultados agregados. DP linha a linha destrói a utilidade, remover o nome não anonimiza e hash de nome é pseudonimização.'),
        fill('q8', 'Complete com o nome do conjunto de atributos como idade, CEP e sexo, que combinados podem apontar para uma pessoa.', `# atributos que, combinados, reidentificam: ___-identificadores`, ['quase', 'quasi'], 'Quase-identificadores não identificam sozinhos, mas combinados permitem ligar o registro a uma pessoa.')
      ]
    },
    {
      id: 'bda-48-compartilhamento-seguro-e-clean-rooms',
      title: 'Compartilhamento seguro e clean rooms',
      goal: 'Aplicar segurança por linha e por coluna com visões seguras, entender o compartilhamento entre organizações, clean rooms, contratos e auditoria.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Segurança por linha e por coluna',
            'Controle de acesso por tabela é grosseiro demais: quase sempre diferentes papéis podem ver partes diferentes dos mesmos dados. SEGURANÇA POR LINHA (row-level security) filtra QUAIS linhas cada papel enxerga (a analista da região norte só vê a região norte). SEGURANÇA POR COLUNA (column-level) controla QUAIS colunas aparecem e COMO: pode ocultar a coluna, mascarar (mostrar só o domínio de um e-mail, ou os últimos dígitos de um documento) ou pseudonimizar (substituir por um identificador técnico com HMAC e chave guardada em cofre). Uma VISÃO SEGURA é uma visão (consulta salva) que embute essas regras; o papel recebe permissão para a visão e NENHUMA para a tabela base, de modo que o único caminho de acesso aplica as regras. Vantagem: a regra mora em um lugar só, perto dos dados, e não em cada aplicação. Erros comuns: dar acesso à tabela base "só por enquanto", esquecer que uma coluna filtrada ainda pode vazar por outra (um filtro por região e uma coluna de cidade), e mascarar na interface mas não no banco, onde qualquer consulta direta ignora a máscara. Esses recursos existem com nomes e sintaxes diferentes nos produtos; conferir a documentação do produto na versão em uso.'
          ),
          sl(
            'Simulação: política por linha e coluna, auditoria e clean room',
            'Simulação didática em Python puro (e SQLite real): o conceito é o mesmo, o sistema real é muito mais complexo. O código cria oito pedidos fictícios com nome, e-mail (usuario@example.com) e CPF claramente fictício; uma tabela de política mapeia cada papel à região permitida; visões seguras expõem apenas id, região, domínio do e-mail e valor (linha filtrada pela política, colunas pessoais removidas ou mascaradas). A função consultar é o único caminho de acesso e grava uma auditoria que registra papel, texto da consulta e número de linhas, sem guardar os dados retornados. Na parte final, duas organizações comparam listas de e-mails fictícios pseudonimizados com HMAC (a chave é gerada no código só para a demonstração; no mundo real, <CHAVE> fica em cofre), e a resposta só é liberada se a interseção atingir um mínimo. O código constrói o texto SQL com f-string a partir de constantes internas fixas para a demonstração; em produção, as regras são aplicadas pelo próprio motor e os valores de entrada vêm por parâmetros.',
            `import sqlite3, hmac, hashlib, random
random.seed(2)
db = sqlite3.connect(':memory:')
db.executescript('''
CREATE TABLE pedidos(id INTEGER, regiao TEXT, nome TEXT, email TEXT, cpf TEXT, valor INTEGER);
CREATE TABLE politica(papel TEXT, regiao TEXT);              -- linhas permitidas por papel
CREATE TABLE auditoria(papel TEXT, consulta TEXT, linhas INTEGER);  -- sem dado pessoal no log
''')
regioes = ['norte', 'sul']
for i in range(1, 9):
    db.execute('INSERT INTO pedidos VALUES (?,?,?,?,?,?)',
               (i, regioes[i % 2], f'pessoa {i}', f'usuario{i}@example.com', f'000.000.{i:03d}-00', 50 * i))
db.executemany('INSERT INTO politica VALUES (?,?)', [('analista_norte', 'norte'), ('analista_sul', 'sul')])

# visao segura por papel: filtro de LINHA (WHERE) + mascara de COLUNA (sem nome/cpf; email so o dominio)
for papel in ('analista_norte', 'analista_sul'):
    db.execute(f"""CREATE VIEW v_{papel} AS
        SELECT id, regiao, substr(email, instr(email, '@')) AS dominio, valor
        FROM pedidos WHERE regiao = (SELECT regiao FROM politica WHERE papel = '{papel}')""")

def consultar(papel, sql):                       # unico caminho de acesso: a visao do papel + auditoria
    linhas = db.execute(sql.replace('VISAO', 'v_' + papel)).fetchall()
    db.execute('INSERT INTO auditoria VALUES (?,?,?)', (papel, sql, len(linhas)))
    return linhas

print('analista_norte:', consultar('analista_norte', 'SELECT * FROM VISAO'))
print('analista_sul total:', consultar('analista_sul', 'SELECT SUM(valor) FROM VISAO'))
print('colunas da visao:', [d[0] for d in db.execute('SELECT * FROM v_analista_norte').description])
print('auditoria:', db.execute('SELECT * FROM auditoria').fetchall())

# clean room (conceito): duas organizacoes comparam listas SEM trocar os e-mails
CHAVE = bytes(random.getrandbits(8) for _ in range(16))      # no mundo real: <CHAVE> em cofre, nunca no codigo
def pseudo(e): return hmac.new(CHAVE, e.encode(), hashlib.sha256).hexdigest()
org_a = {f'usuario{i}@example.com' for i in range(1, 41)}
org_b = {f'usuario{i}@example.com' for i in range(31, 71)}
ha, hb = {pseudo(e) for e in org_a}, {pseudo(e) for e in org_b}
MIN = 10                                                     # limite minimo para liberar a resposta
org_c = {f'usuario{i}@example.com' for i in range(38, 60)}
hc = {pseudo(e) for e in org_c}
for nome, outro in (('A x B', hb), ('A x C', hc)):
    inter = len(ha & outro)
    print('interseccao', nome, ':', inter if inter >= MIN else 'bloqueada (abaixo do minimo)')
print('amostra do que circula:', sorted(ha)[0][:16], '... (pseudonimo, ainda dado pessoal; nao e anonimo)')

# Saída real (executado nesta máquina):
# analista_norte: [(2, 'norte', '@example.com', 100), (4, 'norte', '@example.com', 200), (6, 'norte', '@example.com', 300), (8, 'norte', '@example.com', 400)]
# analista_sul total: [(800,)]
# colunas da visao: ['id', 'regiao', 'dominio', 'valor']
# auditoria: [('analista_norte', 'SELECT * FROM VISAO', 4), ('analista_sul', 'SELECT SUM(valor) FROM VISAO', 1)]
# interseccao A x B : 10
# interseccao A x C : bloqueada (abaixo do minimo)
# amostra do que circula: 05a5c83f18dbf091 ... (pseudonimo, ainda dado pessoal; nao e anonimo)`
          ),
          sl(
            'Lendo a saída: o que cada papel enxerga',
            'A analista do norte recebe só as quatro linhas da região norte, e as colunas são id, regiao, dominio e valor: nome, CPF e o e-mail completo não aparecem. A analista do sul consulta a soma da sua região e recebe 800. A auditoria registra duas consultas e a quantidade de linhas de cada uma, sem nenhum dado pessoal no log (o log de acesso não deve virar uma nova base de dados pessoais). Na parte do clean room, a interseção de A com B tem 10 elementos e é liberada porque atinge o mínimo configurado; a interseção de A com C teria 3 e é bloqueada. O mínimo evita consultas que isolam poucas pessoas: perguntar a interseção repetidas vezes com listas ligeiramente diferentes pode revelar a presença de uma pessoa específica, por isso um sistema real também limita a quantidade e a forma das consultas. O pseudônimo que circula (como o hash exibido na saída) AINDA é dado pessoal, não é anônimo: quem tem a chave ou a lista original consegue reidentificar.'
          ),
          sl(
            'Compartilhamento entre organizações',
            'Compartilhar dados com outra organização amplia o risco: o dado sai do seu controle. Padrões de compartilhamento, do mais para o menos exposto. (1) Cópia: você exporta arquivos e a outra parte os guarda; não há como revogar o que já foi copiado. (2) Acesso a uma visão segura no seu ambiente: a outra parte consulta sem copiar, você revoga a qualquer momento e aplica as políticas de linha e coluna e a auditoria. (3) Compartilhamento por mecanismo da plataforma (alguns data warehouses em nuvem e formatos de tabela oferecem compartilhamento sem cópia física; os recursos exatos variam conforme a documentação do produto na versão em uso). (4) Dados agregados ou sintéticos em vez dos brutos, sempre que a finalidade permitir. Princípios: finalidade específica, mínimo necessário, prazo definido e revogação planejada. Um erro comum é compartilhar por conveniência o conjunto mais amplo "para o caso de precisar".'
          ),
          sl(
            'Clean rooms e computação confidencial',
            'Um CLEAN ROOM é um ambiente controlado onde duas ou mais partes juntam seus dados para uma análise combinada (por exemplo, quantos clientes uma empresa e um parceiro têm em comum) SEM que cada parte veja os dados brutos da outra. Mecanismos típicos: ligação por identificador pseudonimizado com chave combinada, consultas permitidas apenas de um conjunto aprovado, limite mínimo de agregação (como no código), ruído de privacidade diferencial (lição anterior) e saída restrita a agregados. A COMPUTAÇÃO CONFIDENCIAL (conceito) executa o processamento em um ambiente isolado por hardware, onde nem o operador da infraestrutura consegue inspecionar os dados em uso, complementando a criptografia em repouso e em trânsito; as garantias dependem do produto e da configuração. Limites: um clean room reduz a exposição, mas não é um selo de conformidade: o resultado ainda pode revelar informação sobre indivíduos se as regras forem frouxas, e dado pseudonimizado continua sendo pessoal. Erro comum: tratar "clean room" como sinônimo de "anônimo".'
          ),
          sl(
            'Contratos, auditoria, ressalva jurídica e checklist',
            'Tecnologia sem contrato e sem auditoria não basta. Contratos e acordos de compartilhamento definem finalidade, categorias de dados, papéis de cada parte, prazo, medidas de segurança, proibição de tentar reidentificar, regras para subcontratação, tratamento de incidentes e devolução ou eliminação ao fim. Auditoria: registrar quem acessou qual visão, quando e quantas linhas, sem gravar o conteúdo; revisar acessos periodicamente (acessos que ninguém usa devem ser revogados); alertar sobre volume anormal. A responsabilidade jurídica depende de como as partes são classificadas (por exemplo, controlador e operador na LGPD, Lei 13.709/2018), de bases legais e de transferência internacional: esta lição NÃO substitui orientação jurídica; envolva o jurídico e o encarregado de dados antes de compartilhar. Checklist: qual a finalidade? O mínimo necessário foi definido? O acesso é por visão segura (sem a tabela base)? Há filtros de linha e máscaras de coluna aplicados no motor? Existe limite mínimo de agregação e limite de consultas? O log é livre de dados pessoais? Há contrato, prazo e plano de revogação? Quem revisa os acessos e quando?'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma analista da região norte não deve ver pedidos do sul, nem nomes e CPFs. Qual desenho entrega isso com a regra em um só lugar?', 'b', [
          'A mesma tabela base para as duas regiões, com a aplicação de relatórios escondendo as colunas na tela',
          'Uma visão segura com filtro por região e sem as colunas pessoais, com permissão só na visão e nenhuma na tabela base',
          'Uma cópia manual da tabela para cada região, mantida por scripts de cada equipe',
          'Permissão de leitura na tabela base, com um acordo verbal para não consultar o que não for da sua região nem as colunas pessoais'
        ], 'A visão segura aplica linha e coluna no motor, e o papel não tem outro caminho de acesso. Esconder na tela deixa consultas diretas livres, cópias manuais multiplicam regras e dados, e acordo verbal não é controle técnico.'),
        mcq('q2', 'Uma visão filtra por região, mas expõe também a coluna cidade e uma coluna com o último endereço de entrega. Qual risco permanece?', 'a', [
          'Colunas auxiliares podem revelar dados que a regra pretendia proteger e permitir identificar pessoas mesmo sem nome',
          'Risco algum, pois o filtro por linha já resolve a questão de privacidade',
          'A visão passa a ser uma tabela física, o que dobra o custo de armazenamento',
          'O motor passa a ignorar o filtro de região quando há mais de três colunas expostas na mesma visão, tornando o filtro sem efeito'
        ], 'Cada coluna exposta deve ser avaliada, pois o endereço é dado pessoal mesmo sem nome. O filtro por linha não protege colunas, a visão não vira tabela física e o motor não desativa filtros por contagem de colunas.'),
        mcq('q3', 'Duas organizações comparam clientes em comum usando e-mails pseudonimizados com HMAC. O que é correto afirmar sobre esses valores?', 'd', [
          'São dados anônimos, pois um hash não pode ser relacionado a uma pessoa',
          'Deixam de ser pessoais só por serem trocados entre organizações diferentes',
          'Só são pessoais se a chave do HMAC tiver menos de 16 bytes, pois chaves curtas permitem testar todas as combinações',
          'Continuam sendo dado pessoal, pois quem tem a chave ou a lista de origem consegue reidentificar'
        ], 'Pseudonimizar não é anonimizar: a ligação com a pessoa pode ser refeita por quem tiver a chave ou os dados originais. Um hash com chave é reversível por comparação, a troca entre organizações não muda a natureza do dado e o tamanho da chave afeta a segurança, não a classificação.'),
        fill('q4', 'Complete com a palavra em inglês que nomeia o controle de acesso por linha (___-level security).', `-- ___-level security: cada papel ve so as linhas que lhe cabem`, ['row'], 'Row-level security é o controle por linha; a segurança por coluna tem o par column-level.'),
        mcq('q5', 'No clean room do código, a interseção de A com C tem apenas 3 pessoas e a resposta é bloqueada. Qual é o motivo de existir esse mínimo?', 'c', [
          'O HMAC só funciona quando há pelo menos dez elementos em cada lista de entrada',
          'Interseções pequenas são mais lentas de calcular, e o bloqueio existe para proteger o desempenho do sistema compartilhado',
          'Resultados com poucas pessoas podem isolar ou confirmar a presença de indivíduos específicos',
          'O mínimo é uma regra fixa de lei e vale igualmente para qualquer tipo de análise'
        ], 'Um limite mínimo evita respostas que apontam pessoas específicas (reidentificação por diferença). O HMAC não depende do tamanho das listas, o motivo não é desempenho e o valor do mínimo é decisão de projeto, não regra legal universal.'),
        mcq('q6', 'Uma equipe afirma que, por usar um clean room, os dados compartilhados estão automaticamente anonimizados e a conformidade está garantida. Qual é a avaliação correta?', 'a', [
          'Clean room reduz exposição, mas o resultado ainda pode revelar indivíduos e a conformidade exige base legal, contrato e orientação jurídica',
          'A afirmação está correta, pois clean rooms removem os identificadores antes da análise',
          'A afirmação está correta apenas se o ambiente usar criptografia em trânsito',
          'A afirmação está errada porque clean rooms só funcionam com dados sintéticos'
        ], 'O clean room é um controle técnico entre vários; a conformidade depende de finalidade, base legal, contrato e regras de saída. Não remove identificadores por si, a criptografia em trânsito é insuficiente sozinha e clean rooms trabalham com dados reais sob regras.'),
        mcq('q7', 'O log de auditoria de uma visão segura passa a gravar o resultado completo de cada consulta, incluindo nomes e e-mails, para facilitar investigações. Qual é o problema?', 'd', [
          'Risco algum, pois logs de auditoria ficam fora do escopo de qualquer política de proteção de dados',
          'O log passa a ser mais lento para consultar, mas a segurança melhora',
          'O problema é só de armazenamento, pois nomes e e-mails ocupam muito espaço',
          'O log vira uma nova base de dados pessoais, difícil de proteger e de eliminar; basta registrar papel, consulta, horário e número de linhas'
        ], 'Auditoria deve registrar quem, quando, o quê e quantas linhas, sem duplicar os dados pessoais. Logs não estão fora de escopo, o ganho de segurança é negado pela cópia e o problema central é de privacidade, não de espaço.'),
        fill('q8', 'Complete com o nome da visão que embute filtros de linha e máscaras de coluna e é a única permissão dada ao papel.', `CREATE VIEW v_analista_norte AS SELECT id, valor FROM pedidos WHERE regiao = "norte"  -- visao ___ (sem acesso a tabela base)`, ['segura'], 'A visão segura aplica as regras de acesso, e o papel não tem permissão sobre a tabela base.')
      ]
    },
    {
      id: 'bda-32-governanca-e-conformidade-avancada',
      title: 'Governança e conformidade avançada',
      goal: 'Aprofundar retenção e descarte, residência de dados, avaliação de impacto, trilhas de auditoria e classificação automática, com ressalvas jurídicas.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Retenção e descarte como política executável',
            'Guardar dados para sempre aumenta custo e risco: cada dado pessoal retido sem necessidade amplia o impacto de um vazamento. Uma política de retenção define, por tipo de dado e finalidade, por quanto tempo guardar e o que fazer ao final (eliminar, anonimizar ou arquivar com acesso restrito). Prazos legais e contratuais vêm do jurídico; a engenharia os implementa. Para ser real, a política precisa ser EXECUTÁVEL: colunas de data de criação, partições por data (apagar uma partição é barato), jobs de expurgo agendados e relatórios que provam que rodaram. O desafio avançado: o dado existe em muitas cópias (lago, warehouse, backups, caches, índices, logs). Descarte que só apaga a cópia principal é descarte incompleto: mantenha um inventário de onde cada dado vive.'
          ),
          sl(
            'Descarte em lagos e backups',
            'Em arquivos imutáveis, apagar uma linha exige reescrever o arquivo (veja as lições de formatos de tabela e de merge e delete). Estratégias: particionar por data de modo que o expurgo seja apagar partições inteiras; separar dados pessoais em tabelas próprias, para o descarte tocar pouco volume; usar criptografia por titular ou por lote, de modo que descartar a chave torna o dado ilegível (crypto-shredding); e agendar compactações que removam fisicamente as linhas marcadas como excluídas, pois a exclusão lógica ainda deixa o dado nos arquivos antigos. Backups têm ciclo próprio: a política deve dizer em quanto tempo uma eliminação se propaga até eles e como se evita restaurar dado já eliminado. Documente o prazo e o limite técnico honestamente.'
          ),
          sl(
            'Residência de dados e transferências',
            'Residência de dados é a localização física (país ou região) onde o dado é armazenado e processado. Regras de proteção de dados, contratos e políticas internas podem exigir que certos dados fiquem em determinada jurisdição ou só saiam sob condições específicas; a LGPD, em visão geral, trata de transferência internacional de dados pessoais com requisitos. Em engenharia, isso vira decisões concretas: em qual região ficam o lago e o warehouse, para onde replicam os backups e o DR, onde rodam os jobs, onde ficam as chaves e os logs. Armadilhas: um serviço de análise ou de IA hospedado em outra região que recebe uma cópia; replicação entre regiões habilitada por padrão por resiliência; ferramentas de suporte que acessam dados de outro país. Defina a política e verifique com automação, e confirme os requisitos com o jurídico.'
          ),
          sl(
            'Avaliação de impacto (RIPD ou DPIA) em visão geral',
            'Um relatório de impacto à proteção de dados (RIPD no Brasil; DPIA em outros regimes) é um documento que descreve um tratamento de dados pessoais, avalia os riscos para os titulares e as medidas para mitigá-los. Costuma ser exigido ou recomendado quando o tratamento é de maior risco: dados sensíveis, grande escala, monitoramento, decisões automatizadas, novas tecnologias. Conteúdo típico: quais dados, de quem, para qual finalidade e base legal, fluxo (de onde vem, onde fica, quem acessa, com quem é compartilhado), riscos identificados, medidas de segurança e privacidade, retenção e responsável. O papel da engenharia é fornecer o fluxo real e os controles reais, não uma versão idealizada. Quando exigir, em que formato e com qual conteúdo mínimo depende da lei e da autoridade; sempre alinhe com o encarregado e o jurídico.'
          ),
          sl(
            'Trilhas de auditoria e classificação automática',
            'Trilha de auditoria é o registro confiável de acessos e mudanças que permite reconstruir o que aconteceu e provar conformidade. Requisitos: completude (cobre leitura, escrita, mudança de permissão), integridade (protegida contra alteração, por exemplo em armazenamento somente de acréscimo e conta separada), retenção definida, sem conteúdo de dados pessoais e consultável. Classificação automática de dados usa regras (padrões de CPF, e-mail), dicionários e, às vezes, modelos para rotular colunas e arquivos como público, interno, pessoal ou sensível, e disparar políticas: mascaramento, restrição de acesso, retenção. Ela erra: falsos negativos deixam dado sensível sem proteção e falsos positivos geram atrito. Trate o resultado como sugestão a ser revisada por quem é dono do dado.'
          ),
          sl(
            'Do papel à prática: um ciclo de conformidade',
            'Conformidade não é um projeto que termina: é um ciclo. Mapear (inventário e fluxo dos dados), classificar, definir políticas (acesso, retenção, residência), implementar controles técnicos, MONITORAR com automação (alertas quando um armazenamento sem política aparece, quando um dado pessoal surge em local não previsto), auditar, corrigir e repetir. Indicadores úteis: percentual de conjuntos com dono e classificação, tempo médio para atender uma solicitação de titular, datasets fora da retenção, acessos não justificados. O erro mais comum é tratar políticas como PDF: o que não está implementado e monitorado no pipeline não acontece. Esta lição é técnica e educacional; interpretar a lei, definir prazos e responder a autoridades cabe ao jurídico e ao encarregado de dados.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma política diz que dados de navegação devem ser eliminados após 12 meses, mas a equipe só apaga a tabela principal do warehouse. Meses depois, o dado ainda aparece em um cache de analistas e em um índice de busca. Qual é a falha?', 'd', [
          'A política de 12 meses é inválida, pois dados de navegação podem ser mantidos por prazo indeterminado',
          'O warehouse não permite exclusão por design, então a política deveria ser trocada por uma de arquivamento',
          'O problema é do cache e do índice, que não deveriam ser usados em plataformas de dados',
          'A política não foi executada sobre todas as cópias, por falta de inventário de onde o dado vive'
        ], 'Descarte efetivo precisa alcançar todas as cópias, o que depende de inventário. A validade do prazo é decisão jurídica, o warehouse costuma permitir exclusão e caches e índices são componentes comuns, com ciclo próprio a gerenciar.'),
        mcq('q2', 'Uma tabela de eventos com dados pessoais é particionada por dia. Qual vantagem isso traz para o descarte por retenção?', 'b', [
          'A partição criptografa os dados, de modo que o descarte passa a ser desnecessário, já que o dado não pode ser lido sem a chave da partição',
          'Expurgar partições antigas inteiras é barato e dispensa reescrever arquivos para localizar linhas',
          'Partições impedem que backups sejam feitos, evitando cópias adicionais do dado',
          'O particionamento faz o dado pessoal virar anônimo depois de alguns dias'
        ], 'Partição por data casa com a regra de retenção: apaga-se o diretório do dia. Particionar não cifra, não impede backup e não anonimiza.'),
        mcq('q3', 'O que é crypto-shredding e qual é uma condição para ele funcionar?', 'a', [
          'Tornar dados ilegíveis descartando a chave, o que exige que cada titular ou lote use chave própria e que não existam cópias da chave',
          'Apagar a chave mestra única da empresa quando um titular pedir exclusão, pois o restante dos dados continua legível, o que dispensa qualquer outro cuidado',
          'Substituir os dados por hashes sem sal, o que é irreversível por definição e dispensa gestão de chaves',
          'Sobrescrever o disco físico três vezes, um procedimento que independe de criptografia'
        ], 'Com uma chave por titular ou lote, descartá-la torna só aquele conjunto ilegível. Apagar a chave única destruiria tudo, hash sem sal é pseudonimização reversível por tentativa e sobrescrita de disco é outro mecanismo, impraticável em nuvem.'),
        fill('q4', 'Complete com o nome do documento que descreve um tratamento de dados pessoais, seus riscos para os titulares e as medidas de mitigação (sigla em português).', `# ___ = relatorio de impacto a protecao de dados pessoais`, ['ripd'], 'RIPD é a sigla em português do relatório de impacto; em outros regimes aparece como DPIA.'),
        mcq('q5', 'Um time habilita replicação automática do lago para outra região para ter resiliência e, sem perceber, passa a manter dados pessoais fora do país exigido pelo contrato com um cliente. Qual lição de governança se aplica?', 'd', [
          'Resiliência prevalece sobre residência, e o contrato deve ser renegociado após a replicação com o cliente afetado',
          'Residência de dados é tema só do jurídico e não afeta decisões de arquitetura',
          'Replicar entre regiões deve ser evitado em qualquer circunstância, mesmo sem restrição de local',
          'Decisões de resiliência e de residência precisam ser conciliadas e verificadas por automação desde o projeto'
        ], 'Replicação entre regiões pode violar requisitos de localização; é preciso projetar com ambos em mente e checar automaticamente. Não existe prevalência universal, a residência vira decisão de engenharia e há casos em que replicar é correto.'),
        mcq('q6', 'Qual característica torna uma trilha de auditoria confiável para uma investigação?', 'b', [
          'Ser editável pelos administradores para corrigir lançamentos errados que apareçam depois no sistema de origem',
          'Ser protegida contra alteração, cobrir leituras e mudanças de permissão e ter retenção definida',
          'Registrar o conteúdo completo dos dados pessoais acessados para facilitar a reconstrução',
          'Cobrir as gravações, pois leituras são muito numerosas e não afetam a privacidade'
        ], 'Integridade, completude e retenção são os pilares. Logs editáveis perdem valor probatório, gravar conteúdo cria novo vazamento e as leituras de dados pessoais são justamente relevantes.'),
        mcq('q7', 'Um classificador automático rotulou como público um arquivo que continha CPFs em formato incomum. Como tratar esse resultado?', 'c', [
          'Como verdade definitiva, pois regras automáticas não erram e dispensam revisão humana',
          'Como prova de que a classificação automática é inútil e deve ser abandonada em favor de planilhas manuais',
          'Como sugestão sujeita a revisão do dono do dado, com amostragem e métricas de falsos negativos',
          'Como motivo para apagar o arquivo imediatamente sem consultar ninguém, já que o classificador falhou'
        ], 'Classificação automática erra, sobretudo com formatos atípicos; deve ser monitorada e revisada. Dizer que não erra ignora o caso, abandonar o método joga fora um ganho real e apagar sem consultar pode destruir dado necessário.'),
        fill('q8', 'Complete com o termo para a localização geográfica em que o dado é armazenado e processado, sujeita a requisitos legais e contratuais.', `# ___ de dados: em qual pais ou regiao o dado fica`, ['residencia', 'residência'], 'Residência de dados é onde o dado fica fisicamente, e define quais regras de jurisdição incidem.')
      ]
    },
    {
      id: 'bda-33-confiabilidade-slo-e-incidentes',
      title: 'Confiabilidade: SLO de dados e incidentes',
      goal: 'Definir SLIs e SLOs de dados (frescor, completude), operar o orçamento de erro, conduzir incidentes, post-mortem sem culpa e runbooks.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'SLI, SLO e SLA aplicados a dados',
            'SLI (indicador de nível de serviço) é uma MEDIDA: por exemplo, a idade do dado mais recente de uma tabela. SLO (objetivo) é a META sobre o SLI: por exemplo, 99% das medições com atraso de até 30 minutos em cada mês. SLA (acordo) é o compromisso contratual com consequências se o objetivo falhar. Para dados, os SLIs típicos não são os de uma API: importam frescor (quão recente), completude (quantas linhas esperadas chegaram), correção (passa nas regras de qualidade), disponibilidade da tabela para consulta e latência de ponta a ponta de um evento até o painel. Sem SLO, "o pipeline está bom" é opinião; com SLO, é um número que todos acordaram. Erro comum: escolher SLO pelo que é fácil de medir, e não pelo que o consumidor sente.'
          ),
          sl(
            'Frescor e completude na prática',
            'Frescor = agora menos o horário do dado mais novo disponível. Se o SLO é "frescor menor que 30 min" e a última carga foi há 50 min, o SLI violou o objetivo mesmo que o job esteja "verde". Completude = linhas recebidas dividido por linhas esperadas; a dificuldade é saber o esperado: use a contagem na origem, a média histórica da mesma hora ou um total de controle enviado pela origem. Combine as duas, pois um pipeline pode estar fresco e incompleto (chegou só um terço dos eventos) ou completo e atrasado. Meça no PONTO DE CONSUMO (a tabela que o painel lê), não só no meio do pipeline. E defina o que acontece na violação: alerta, parada de publicação para não expor dado ruim ou aviso visível no painel.'
          ),
          sl(
            'Orçamento de erro',
            'Se o SLO é 99% de períodos dentro da meta, o ORÇAMENTO DE ERRO é o 1% que se pode violar. Em um mês de 30 dias com medições a cada hora (720 medições), 1% são cerca de 7 medições ruins. Enquanto há orçamento, a equipe pode lançar mudanças e experimentar; quando o orçamento acaba, a prioridade passa a ser confiabilidade (congelar mudanças arriscadas, pagar dívida técnica). O orçamento transforma a discussão entre "entregar mais" e "estabilizar" em um critério objetivo. Um SLO de 100% é um erro de projeto: é impossível, caro e impede qualquer mudança. Escolha uma meta coerente com o que o consumidor realmente precisa, e revise-a com o uso.'
          ),
          sl(
            'Incidentes de dados e sua resposta',
            'Um incidente de dados é uma violação do que se prometeu: tabela atrasada, dado errado publicado, perda de partição, vazamento de dado pessoal. Fases: detectar (alertas nos SLIs, não só reclamação do usuário), triar e classificar a gravidade, mitigar (parar a publicação, voltar a versão anterior, reprocessar), comunicar (quem consome precisa saber logo, e incidente com dado pessoal aciona o fluxo de privacidade e jurídico da organização), resolver e aprender. Papéis claros evitam caos: quem comanda o incidente, quem investiga, quem comunica. Princípio: primeiro mitigar o impacto, depois buscar a causa raiz. Dado errado é pior do que dado atrasado, pois decisões são tomadas em cima dele sem aviso.'
          ),
          sl(
            'Post-mortem sem culpa',
            'Depois do incidente, o post-mortem registra linha do tempo, impacto, causas (contribuintes técnicos e de processo), o que funcionou, o que falhou e AÇÕES com dono e prazo. "Sem culpa" significa que o foco é o sistema e o processo, não a pessoa: se um erro humano levou ao incidente, a pergunta é por que o sistema permitiu que um erro comum causasse tanto dano (faltou teste, revisão, trava de segurança?). Culpar pessoas faz as equipes esconderem falhas e perderem a aprendizagem. Evite parar em "erro humano" como causa raiz e transformar o documento em lista sem ações verificáveis. Compartilhe os aprendizados e acompanhe as ações até fechar. O documento não deve conter dados pessoais dos afetados.'
          ),
          sl(
            'Runbooks e prontidão',
            'Runbook é um guia operacional para um alerta ou cenário: como confirmar o problema, onde olhar, comandos de diagnóstico, como mitigar, quando escalar e quem acionar. Um bom runbook é curto, passo a passo, testado, versionado junto com o pipeline e linkado no próprio alerta. Exemplos de entradas: "carga atrasada: verifique o status da origem, depois o orquestrador, depois reexecute a partição X"; "dado errado publicado: despublique a versão, avise os consumidores, reprocesse a partir do ponto limpo". Pratique com exercícios de simulação de incidente. Alertas devem ser acionáveis: um alerta que ninguém sabe tratar ou que dispara sem razão gera fadiga e é ignorado quando importa. Melhore o runbook a cada incidente.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O orquestrador mostra o job de carga como verde, mas a última linha da tabela tem 50 minutos e o SLO é frescor menor que 30 minutos. Qual a leitura correta?', 'a', [
          'O SLO de frescor foi violado, pois o SLI é medido no dado consumido, não no status do job',
          'O SLO foi cumprido, pois o job terminou com sucesso e isso garante dados recentes na tabela de destino',
          'O SLO só vale em dias úteis e, portanto, não há violação a registrar',
          'O SLI está errado por definição, pois idade de dados não pode ser um indicador'
        ], 'O que o consumidor sente é a idade do dado; o job verde pode ter carregado pouco ou nada. Restringir a dias úteis é invenção e a idade do dado é um SLI clássico de frescor.'),
        mcq('q2', 'Qual é a melhor definição de orçamento de erro para um SLO de 99,5% em um mês?', 'd', [
          'O valor em reais que a empresa reserva para pagar multas contratuais ao cliente em caso de violação',
          'A quantidade de engenheiros disponíveis para atuar em incidentes durante o mês',
          'O limite de linhas de código que podem ser alteradas nos pipelines mensalmente',
          'A fração de 0,5% das medições que pode violar a meta sem que o SLO seja descumprido'
        ], 'Orçamento de erro é a margem de falha tolerada pelo SLO; serve para decidir entre lançar mudanças e estabilizar. Valor de multa, tamanho do time e linhas de código são outros assuntos.'),
        mcq('q3', 'Um pipeline de pedidos entrega 100% das linhas esperadas, mas com 4 horas de atraso. Outro entrega no horário, porém só 60% das linhas. O que mostra a comparação?', 'c', [
          'O primeiro está pior, pois atraso é mais grave que perda de dados',
          'Ambos estão bons, pois entregaram algo e o consumidor aceitará o que vier',
          'Frescor e completude são dimensões diferentes e precisam de SLIs próprios',
          'Só a completude importa para dados, e o frescor é um conceito de serviços online'
        ], 'Um pode estar atrasado e completo, outro pontual e incompleto: medir só uma dimensão esconde a outra. Não existe ordem universal de gravidade (depende do uso), e frescor é essencial em dados.'),
        fill('q4', 'Complete com o nome do documento de aprendizado pós-incidente cujo foco é o sistema e o processo, não a punição de pessoas.', `# post-mortem sem ___: foco no sistema, nao na pessoa`, ['culpa'], 'Post-mortem sem culpa busca causas sistêmicas e ações de melhoria, preservando a abertura da equipe para reportar falhas.'),
        mcq('q5', 'Em um incidente, dados de receita errados foram publicados no painel da diretoria. Qual é a ordem de prioridades mais adequada?', 'a', [
          'Mitigar (despublicar ou voltar a versão), comunicar os consumidores e só depois aprofundar a causa raiz',
          'Investigar a causa raiz por completo antes de tocar no painel, para não mascarar a evidência do que causou o problema',
          'Esperar o próximo ciclo de carga, que provavelmente corrigirá o número sozinho',
          'Avisar apenas a equipe técnica e manter o painel no ar para não gerar alarme'
        ], 'Dado errado exposto causa decisões ruins; reduz-se o impacto primeiro e avisa-se quem consome. Investigar sem mitigar prolonga o dano, esperar o próximo ciclo é apostar e esconder dos consumidores tira deles o direito de saber.'),
        mcq('q6', 'O post-mortem de um incidente conclui: "causa raiz: erro humano, o engenheiro rodou o script na base errada". Qual crítica é pertinente?', 'c', [
          'A conclusão está perfeita, pois indica o responsável e permite aplicar a punição adequada e evitar que o erro se repita no futuro',
          'O texto deveria incluir dados pessoais do engenheiro para completar o registro oficial',
          'Falta perguntar por que o sistema permitiu o erro: ambientes parecidos, ausência de confirmação e de trava em produção',
          'O post-mortem deveria ser descartado, pois erros humanos não merecem documentação'
        ], 'A abordagem sem culpa procura fatores sistêmicos que tornam o erro fácil e danoso. Punir inibe os relatos, dados pessoais do engenheiro não pertencem ao documento e erros humanos são justamente o que se documenta para prevenir.'),
        mcq('q7', 'Uma equipe recebe dezenas de alertas por dia, a maioria sem ação possível, e começou a ignorá-los. Qual é a melhor correção?', 'd', [
          'Aumentar o volume do som das notificações para não perder os alertas',
          'Acrescentar mais alertas sobre métricas internas dos servidores para cobrir mais casos de falha, inclusive os que ninguém sabe tratar',
          'Desligar o monitoramento e confiar nas reclamações dos usuários',
          'Tornar os alertas acionáveis, ligados a SLOs e a runbooks, removendo ou rebaixando os que não pedem ação'
        ], 'Fadiga de alertas se resolve reduzindo ruído e exigindo que cada alerta tenha ação e dono. Mais alertas pioram, volume do som não muda o conteúdo e depender de reclamações aumenta o tempo de detecção.'),
        fill('q8', 'Complete com o nome do guia operacional passo a passo, associado a um alerta, que diz como diagnosticar e mitigar um problema.', `# alerta: carga atrasada  ->  seguir o ___ (diagnostico, mitigacao, escalonamento)`, ['runbook', 'playbook'], 'O runbook reúne os passos de confirmação, mitigação e escalonamento para um cenário operacional.')
      ]
    },
    {
      id: 'bda-34-desempenho-e-escalabilidade',
      title: 'Desempenho e escalabilidade',
      goal: 'Medir antes de otimizar, aplicar a lei de Amdahl, distinguir escalabilidade forte e fraca e localizar gargalos com cálculos.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Medir antes de otimizar',
            'A regra de ouro: não otimize por intuição. Em pipelines de dados o gargalo quase nunca está onde se imagina. Procedimento: (1) defina a métrica (tempo total do job, vazão em linhas por segundo, latência de um evento); (2) meça a linha de base, repetindo o suficiente para ver a variação; (3) decomponha o tempo por etapa (ler, transformar, embaralhar, escrever); (4) otimize a etapa dominante; (5) meça de novo. Use percentis (p50, p95, p99) em vez de só a média quando houver cauda longa: a média esconde o job lento que atrasa tudo. Erros comuns: comparar medições feitas em condições diferentes (cache quente contra frio), otimizar uma etapa que representa 5% do tempo, e medir em dados pequenos demais, que não mostram o comportamento em escala.'
          ),
          sl(
            'Lei de Amdahl',
            'Se uma fração p do trabalho pode ser paralelizada e a fração (1 - p) é sequencial, o ganho máximo com n unidades de processamento é speedup = 1 / ((1 - p) + p / n). Mesmo com n tendendo ao infinito, o ganho é limitado a 1 / (1 - p): se 10% do trabalho é sequencial (p = 0,9), o teto é 10 vezes, não importa quantas máquinas. Parte sequencial em big data: planejamento da consulta, coordenação, uma etapa com uma única partição, a escrita final de um arquivo, um agrupamento que concentra tudo em uma chave. O código abaixo calcula o ganho para vários p e n (conta feita pelo próprio código, sem medir sistemas reais) e também mostra eficiência e gargalo.',
            `def amdahl(p_paralela, n):
    return 1 / ((1 - p_paralela) + p_paralela / n)

for p in (0.50, 0.90, 0.99):
    print(f'p={p}:', [f'{n}->{amdahl(p, n):.1f}x' for n in (2, 8, 64, 1024)], f'limite={1/(1-p):.0f}x')

# escalabilidade forte: mesmo trabalho, mais maquinas; eficiencia = speedup / n
print('--- forte (trabalho fixo, p=0.95)')
for n in (1, 4, 16, 64):
    s = amdahl(0.95, n)
    print(f'n={n:3d} speedup={s:5.2f} eficiencia={s/n:.0%}')

# escalabilidade fraca: trabalho cresce com n; custo fixo de coordenacao cresce com log2(n)
import math
print('--- fraca (trabalho por maquina fixo = 100s, coordenacao = 2s*log2(n))')
for n in (1, 4, 16, 64):
    t = 100 + 2 * math.log2(n)
    print(f'n={n:3d} tempo={t:6.1f}s eficiencia={100/t:.0%}')

# gargalo: etapas em serie; so vale otimizar a maior
etapas = {'ler': 30, 'transformar': 50, 'escrever': 20}
print('--- gargalo')
for nome in etapas:
    novo = dict(etapas); novo[nome] = novo[nome] / 2
    print(f'dobrar velocidade de {nome}: total {sum(etapas.values())}s -> {sum(novo.values()):.0f}s')

# Saída real (executado nesta máquina):
# p=0.5: ['2->1.3x', '8->1.8x', '64->2.0x', '1024->2.0x'] limite=2x
# p=0.9: ['2->1.8x', '8->4.7x', '64->8.8x', '1024->9.9x'] limite=10x
# p=0.99: ['2->2.0x', '8->7.5x', '64->39.3x', '1024->91.2x'] limite=100x
# --- forte (trabalho fixo, p=0.95)
# n=  1 speedup= 1.00 eficiencia=100%
# n=  4 speedup= 3.48 eficiencia=87%
# n= 16 speedup= 9.14 eficiencia=57%
# n= 64 speedup=15.42 eficiencia=24%
# --- fraca (trabalho por maquina fixo = 100s, coordenacao = 2s*log2(n))
# n=  1 tempo= 100.0s eficiencia=100%
# n=  4 tempo= 104.0s eficiencia=96%
# n= 16 tempo= 108.0s eficiencia=93%
# n= 64 tempo= 112.0s eficiencia=89%
# --- gargalo
# dobrar velocidade de ler: total 100s -> 85s
# dobrar velocidade de transformar: total 100s -> 75s
# dobrar velocidade de escrever: total 100s -> 90s`
          ),
          sl(
            'Lendo os resultados: teto e eficiência',
            'Na saída acima: com p = 0,5 o teto é 2x e já com 8 unidades se chega a 1,8x; com p = 0,99 o teto é 100x, mas com 64 unidades só se obtém 39,3x. Eficiência é speedup dividido por n: no exemplo com p = 0,95, 4 unidades dão 87% de eficiência, 16 dão 57% e 64 dão só 24%: três quartos do dinheiro de 64 máquinas são desperdício, porque a parte sequencial domina. Conclusão de engenharia: antes de comprar mais máquinas, reduza a parte sequencial (repartição melhor, evitar etapa única, escrever em paralelo). O retorno de adicionar máquinas diminui e o custo cresce linearmente.'
          ),
          sl(
            'Escalabilidade forte e fraca',
            'Escalabilidade FORTE: o trabalho total é fixo e você adiciona máquinas para terminar antes; o limite é Amdahl. Escalabilidade FRACA: o trabalho cresce junto com os recursos (dobrou o volume, dobrou as máquinas) e o objetivo é manter o TEMPO constante; o limite aparece como custos de coordenação que crescem (embaralhamento, metadados, comunicação). Na saída do código, com trabalho por máquina fixo em 100 s e coordenação crescente, a eficiência cai para 89% com 64 máquinas: o tempo subiu pouco. Qual perguntar? Para um relatório diário com tamanho estável, importa a forte (terminar mais cedo); para uma base que cresce todo mês, importa a fraca (o job continua cabendo na janela). Erro comum: esperar escala linear perfeita de qualquer sistema.'
          ),
          sl(
            'Gargalos típicos em dados em escala',
            'Cinco gargalos recorrentes. (1) I/O: ler dados demais por falta de formato colunar, de poda de partições ou de filtros empurrados para a leitura. (2) Embaralhamento (shuffle): mover dados pela rede entre etapas. (3) Desbalanceamento (skew): uma chave concentra grande parte dos dados e uma tarefa roda sozinha enquanto o resto espera. (4) Arquivos pequenos demais: sobrecarga de abrir milhares de arquivos. (5) Serialização e coleta de lixo: conversão e pressão de memória. Na parte final do código, dobrar a velocidade de ler economiza 15 s, a de escrever 10 s e a de transformar, que consome metade do tempo, 25 s: só a etapa dominante rende. Diagnóstico: compare tempo por tarefa (o mais lento contra a mediana) para achar skew e olhe o volume embaralhado.'
          ),
          sl(
            'Custo de desempenho e checklist',
            'Desempenho tem custo: mais máquinas, mais complexidade, mais risco. A pergunta certa não é "como fazer mais rápido", e sim "qual é o objetivo de tempo e custo, e quanto falta?". Checklist: o objetivo está definido (SLO)? Há linha de base? Qual etapa domina? Dá para reduzir dados lidos (colunas, partições, compressão)? Dá para reduzir o que se embaralha (filtrar e agregar antes)? Há skew? Os arquivos têm tamanho adequado? O paralelismo é suficiente sem ser excessivo (tarefas minúsculas têm sobrecarga)? Teste em volume representativo e repita as medições após cada mudança, uma por vez, para saber o que funcionou. Medidas de tempo mudam muito entre máquinas e ambientes: use-as para comparar ordens de grandeza relativas.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um job tem 90% do trabalho paralelizável (p = 0,9). Segundo a lei de Amdahl, qual é o ganho máximo possível, mesmo com um número enorme de máquinas?', 'd', [
          'Infinito, pois cada máquina nova reduz proporcionalmente o tempo total do job',
          '9 vezes, que corresponde diretamente à fração paralelizável do trabalho',
          '90 vezes, porque o ganho acompanha a porcentagem de trabalho paralelizável',
          '10 vezes, pois a parte sequencial de 10% limita o ganho a 1 dividido por 0,1'
        ], 'O teto é 1/(1-p) = 10. Não é infinito porque a parte sequencial não encolhe; 9 e 90 confundem a fração paralela com o ganho.'),
        mcq('q2', 'Pela saída da lição, com p = 0,95 e 64 unidades, a eficiência é de cerca de 24%. O que isso indica para uma decisão de compra de máquinas?', 'a', [
          'Boa parte do investimento é desperdiçada, e vale reduzir a parte sequencial antes de escalar mais',
          'A configuração é ideal, pois 24% de eficiência é o valor esperado para clusters grandes',
          'Deve-se dobrar de novo o número de máquinas, pois a eficiência sobe com o tamanho',
          'A eficiência baixa é um erro de medição, já que o speedup não depende do número de máquinas usadas no job'
        ], 'Eficiência é speedup dividido por n e cai quando a parte sequencial domina; o dinheiro vai sem retorno proporcional. Dobrar de novo piora, e o speedup depende de n (a saída mostra isso).'),
        mcq('q3', 'Um job de 100 s tem três etapas em série: ler (30 s), transformar (50 s) e escrever (20 s). A equipe pode dobrar a velocidade de apenas uma. Qual escolha traz o maior ganho?', 'c', [
          'Ler, que por ser a primeira etapa afeta as demais e reduz o total para menos de 70 s',
          'Escrever, pois a escrita final é o ponto mais crítico e reduz o total para 60 s',
          'Transformar, que passa de 50 s para 25 s e reduz o total para 75 s',
          'As três rendem o mesmo, pois dobrar a velocidade tem o mesmo efeito em qualquer etapa'
        ], 'O ganho é proporcional ao peso da etapa: 25 s de economia contra 15 s e 10 s. Posição na sequência não multiplica o ganho e as etapas têm pesos diferentes.'),
        fill('q4', 'Complete com o termo da lei que limita o ganho de paralelizar quando existe uma fração sequencial.', `speedup = 1 / ((1 - p) + p / n)   # lei de ___`, ['amdahl'], 'A lei de Amdahl diz que a fração sequencial define um teto para o ganho.'),
        mcq('q5', 'Um job de agregação por cliente roda em 200 tarefas; 199 terminam em 2 minutos e uma leva 40 minutos. O que diagnosticar primeiro?', 'a', [
          'Desbalanceamento (skew): uma chave com volume muito maior concentra o trabalho em uma tarefa',
          'Falta de memória no cluster, o que deixaria as tarefas lentas de modo semelhante',
          'Um erro de rede global, que atingiria de forma uniforme as tarefas do job',
          'Excesso de máquinas, porque 200 tarefas é um número muito alto para esse volume'
        ], 'Uma tarefa lenta e as demais rápidas é a assinatura de skew. Problemas globais afetariam todas as tarefas, e o número de tarefas não explica uma discrepância tão específica.'),
        mcq('q6', 'O volume mensal de dados dobra a cada trimestre e a equipe dobra as máquinas na mesma proporção. Qual propriedade descreve a meta de que o job continue cabendo na janela de tempo?', 'd', [
          'Escalabilidade forte: o trabalho é fixo e o tempo cai conforme se adicionam máquinas',
          'Latência de cauda: a ênfase no percentil 99 de requisições individuais de usuários',
          'Elasticidade vertical: a troca de uma máquina por outra com mais memória e processadores quando o job fica lento',
          'Escalabilidade fraca: trabalho e recursos crescem juntos e o tempo se mantém aproximadamente constante'
        ], 'Quando o problema cresce junto com os recursos e se quer manter o tempo, é escalabilidade fraca. A forte parte de trabalho fixo; latência de cauda e escala vertical são outros conceitos.'),
        mcq('q7', 'Dois testes de desempenho de um mesmo job mostram 10 min e 6 min. O primeiro foi em cache frio e o segundo em cache quente. Qual conclusão é adequada?', 'd', [
          'O segundo teste prova que a mudança de código reduziu o tempo em 40%',
          'O primeiro teste deve ser descartado, pois cache frio não representa a realidade de uma plataforma de dados',
          'A média de 8 min é a melhor representação do desempenho do job em produção',
          'A comparação não é válida, pois as condições diferem; é preciso repetir sob a mesma condição'
        ], 'Medições só são comparáveis nas mesmas condições. Atribuir o ganho ao código ignora o cache, cache frio ocorre em produção (por exemplo na primeira execução do dia) e a média mistura condições diferentes.'),
        fill('q8', 'Complete com o nome do fenômeno em que uma chave concentra grande parte dos dados e uma tarefa fica muito mais lenta que as outras.', `# tarefa lenta isolada entre muitas rapidas -> suspeite de ___ (desbalanceamento de chave)`, ['skew', 'data skew'], 'Skew é o desbalanceamento de dados entre partições, que deixa uma tarefa como cauda do job.')
      ]
    },
    {
      id: 'bda-49-planejamento-de-capacidade',
      title: 'Planejamento de capacidade',
      goal: 'Estimar volume, crescimento, taxa de ingestão, retenção, picos e margem com contas explícitas, e acompanhar e revisar o plano com dados observados.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Por que planejar capacidade',
            'Planejamento de capacidade responde: quanto armazenamento, vazão e processamento a plataforma precisará nos próximos meses, e quando cada limite será atingido? Sem isso, as surpresas são duas: faltar capacidade (ingestão parando, jobs atrasando, incidentes) ou sobrar demais (custo parado). Capacidade não se compra instantaneamente: há prazos de aprovação, de aquisição ou de configuração (LEAD TIME), então o plano precisa avisar ANTES do estouro. O raciocínio parte de premissas explícitas e mensuráveis, e o resultado é uma estimativa com margem, não uma previsão exata. Entradas típicas: (1) volume diário de eventos e tamanho médio; (2) taxa de crescimento; (3) retenção (quanto tempo cada dado fica); (4) fator de compressão e de replicação; (5) picos em relação à média; (6) margem de segurança. Erro comum: usar só a média, ignorando picos, ou projetar o crescimento atual como se fosse eterno. Os números desta lição são todos fictícios; os de uma plataforma real devem vir das suas próprias métricas.'
          ),
          sl(
            'As contas executadas',
            'O código usa premissas fictícias (40 milhões de eventos por dia, 500 bytes por evento, compressão 4 vezes, 3 réplicas, crescimento de 6 por cento ao mês, retenção de 12 meses, pico de 6 vezes a média e margem de 30 por cento) para calcular a taxa de ingestão média e de pico, o armazenamento ocupado mês a mês dentro da janela de retenção, o mês em que uma capacidade fixa de 60 TB estoura e, no final, a revisão do plano com a taxa de crescimento observada (ajustada por regressão linear sobre o logaritmo das medições). Tudo é aritmética feita pelo código; o objetivo é ensinar o método, não prever sistemas reais.',
            `import math, statistics
# premissas FICTICIAS (troque pelas medidas da sua plataforma)
eventos_dia  = 40_000_000      # eventos por dia hoje
bytes_evento = 500             # tamanho medio bruto
compressao   = 4               # razao assumida de compressao colunar
replicas     = 3               # copias fisicas
cresc_mes    = 0.06            # crescimento mensal do volume
reten_meses  = 12              # janela de retencao
pico         = 6               # pico = 6x a media (horario de maior carga)
margem       = 0.30            # folga de seguranca

TB = 1e12
media_s = eventos_dia / 86400
print(f'ingestao media {media_s:,.0f} ev/s | pico {media_s*pico:,.0f} ev/s | com margem {media_s*pico*(1+margem):,.0f} ev/s')
print(f'vazao de pico: {media_s*pico*bytes_evento/1e6:.1f} MB/s brutos')

def armazenado_tb(mes):        # soma o que esta dentro da janela de retencao no mes dado
    total = 0
    for m in range(max(0, mes - reten_meses + 1), mes + 1):
        ev_mes = eventos_dia * 30 * (1 + cresc_mes) ** m
        total += ev_mes * bytes_evento / compressao * replicas
    return total / TB
print('mes  armazenado(TB)  com margem(TB)')
for mes in (0, 6, 12, 18, 24):
    a = armazenado_tb(mes); print(f'{mes:3d}  {a:14.1f}  {a*(1+margem):14.1f}')
capacidade = 60
mes = next(m for m in range(0, 120) if armazenado_tb(m) * (1 + margem) > capacidade)
print(f'capacidade de {capacidade} TB estoura no mes {mes}: compra/expansao precisa estar pronta antes (lead time)')

# revisao: crescimento REAL observado (fictício) contra a premissa
obs = [40, 43.5, 47.0, 51.5, 56.0, 61.2, 66.5]            # milhoes de eventos/dia, mes a mes
reg = statistics.linear_regression(range(len(obs)), [math.log(x) for x in obs])
real = math.exp(reg.slope) - 1
print(f'crescimento mensal observado: {real:.1%} (premissa {cresc_mes:.0%})')
if abs(real - cresc_mes) > 0.01:
    cresc_mes = real
    mes2 = next(m for m in range(0, 120) if armazenado_tb(m) * (1 + margem) > capacidade)
    print(f'plano revisado: a capacidade de {capacidade} TB agora estoura no mes {mes2} (antes: {mes})')

# Saída real (executado nesta máquina):
# ingestao media 463 ev/s | pico 2,778 ev/s | com margem 3,611 ev/s
# vazao de pico: 1.4 MB/s brutos
# mes  armazenado(TB)  com margem(TB)
#   0             0.5             0.6
#   6             3.8             4.9
#  12             8.0            10.5
#  18            11.4            14.8
#  24            16.2            21.0
# capacidade de 60 TB estoura no mes 42: compra/expansao precisa estar pronta antes (lead time)
# crescimento mensal observado: 8.9% (premissa 6%)
# plano revisado: a capacidade de 60 TB agora estoura no mes 31 (antes: 42)`
          ),
          sl(
            'Lendo a saída: ingestão, pico e margem',
            'Taxa média: 40 milhões por dia divididos por 86400 segundos dão cerca de 463 eventos por segundo. Dimensionar pela média é um erro: o pico de 6 vezes chega a 2778 por segundo, e com 30 por cento de margem, a 3611 por segundo. A vazão de pico bruta é de cerca de 1,4 MB/s (2778 x 500 bytes). Sistemas dimensionados pela média caem no horário de pico: filas crescem e a latência explode. Por outro lado, dimensionar tudo pelo pico gera ociosidade: use elasticidade (capacidade que cresce e diminui), buffers (um log como o Kafka absorve picos) e priorização de cargas. O fator de pico é medido, não adivinhado: pegue a razão entre o máximo e a média em janelas de, por exemplo, um minuto ao longo de várias semanas, incluindo datas especiais.'
          ),
          sl(
            'Armazenamento: crescimento, retenção e réplicas',
            'Cada mês gera eventos x 30 x (1 + crescimento) elevado ao mês; multiplique por bytes por evento, divida pela compressão e multiplique pelas réplicas para obter o armazenamento físico. A RETENÇÃO limita o acúmulo: no código, só os últimos 12 meses contam. Por isso, até o mês 12 nada sai e o total acumula; depois a janela desliza: cada mês novo entra e o mais antigo sai, e o total só continua subindo porque o mês que entra é maior que o que sai (crescimento de 6 por cento). Resultado: 8,0 TB no mês 12 e 16,2 TB no mês 24 (com margem, 10,5 e 21,0), bem menos que a soma de tudo que já foi ingerido. Retenção é decisão de custo E de privacidade: guardar dados além do necessário aumenta capacidade e também o risco e a obrigação legal sobre dado pessoal (princípios de minimização e retenção da lição de governança). Cuidado com a razão de compressão: ela depende dos dados e deve ser MEDIDA em amostras reais, nunca copiada de outra plataforma; e com réplicas vs. erasure coding (lição de HDFS), que alteram o fator multiplicador. Tiering (lição de custos avançado) reduz o custo sem reduzir a retenção.'
          ),
          sl(
            'Quando estoura e o que fazer',
            'A pergunta central é "em que mês cruzamos o limite?". Com 60 TB de capacidade e 30 por cento de margem, o código responde mês 42 com crescimento de 6 por cento ao mês. A resposta orienta decisões: se o lead time de expansão for de 3 meses, a ordem de compra ou o pedido de aumento deve sair até o mês 39. Alternativas ao simples aumento: reduzir retenção do que não é usado, mudar para tier mais barato, compactar e melhorar o layout (menos arquivos pequenos), reduzir réplicas de dados frios, filtrar na origem o que ninguém consome. Outros recursos além de armazenamento seguem a mesma lógica: processamento (picos de jobs em janelas), vazão de rede, número de partições, metadados e limites de requisições do serviço. Aprenda também quais limites são RÍGIDOS (cotas que bloqueiam) e quais são suaves (degradação gradual) e monitore a distância até cada um (percentual de uso e tendência).'
          ),
          sl(
            'Acompanhar e revisar',
            'Um plano de capacidade é um documento vivo. No final do código, os volumes observados (fictícios) crescem cerca de 8,9 por cento ao mês, bem acima dos 6 por cento assumidos; refazendo as contas, o limite de 60 TB passa a estourar no mês 31, e não no 42. Por isso: (1) meça continuamente (volume por dia, ingestão por hora, armazenamento por camada, uso de processamento) e compare com a previsão; (2) defina um gatilho (por exemplo, divergência acima de um ponto percentual no crescimento ou uso acima de um percentual da capacidade) que dispara a revisão; (3) revise em calendário fixo e depois de eventos (nova fonte, lançamento, mudança de retenção); (4) registre as premissas e as decisões, para entender erros depois; (5) teste a capacidade com carga representativa (lição de desempenho), pois a conta não substitui a medição; (6) cuide da sazonalidade: uma regressão simples sobre sete meses não captura picos de fim de ano. Checklist: premissas medidas e registradas? Picos considerados? Retenção e compressão validadas? Lead time conhecido? Gatilhos de revisão definidos? Dono do plano nomeado? Previsão é incerta: comunique intervalos e cenários (otimista, base, pessimista), nunca um número único como certeza.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma plataforma recebe em média 463 eventos por segundo, mas medidas mostram picos de 6 vezes a média em um horário diário. Como dimensionar a ingestão?', 'b', [
          'Pela média, pois os picos duram pouco e as filas curtas que se formam nesses horários se resolvem sozinhas em seguida',
          'Pelo pico com margem, usando buffers e elasticidade para não pagar por capacidade ociosa o dia todo',
          'Pela soma da média com o pico, para ter dupla segurança em qualquer horário',
          'Pelo mínimo observado, já que o sistema se adapta quando a carga aumenta'
        ], 'O sistema precisa suportar o pico (ou absorvê-lo em buffer) com margem. Dimensionar pela média causa filas e latência alta, somar média e pico exagera sem critério e o mínimo é o pior dimensionamento.'),
        mcq('q2', 'Com retenção de 12 meses, no mês 24 o armazenado projetado é bem menor que a soma de todos os dados já ingeridos. Qual é a explicação?', 'c', [
          'A compressão melhora automaticamente depois de um ano de dados acumulados, pois o motor aprende o padrão dos valores',
          'O sistema passa a deduplicar tudo o que já foi gravado, reduzindo o volume',
          'A cada mês novo, o mês mais antigo sai da janela de retenção e deixa de ocupar espaço',
          'A taxa de crescimento é zerada quando a retenção é atingida'
        ], 'A retenção descarta o que sai da janela, então o total ocupado é só o das últimas 12 janelas mensais. A compressão não melhora sozinha, a deduplicação não é automática e o crescimento da origem não depende da retenção.'),
        mcq('q3', 'O plano diz que a capacidade estoura no mês 42, mas o crescimento observado é maior que o assumido e a nova conta antecipa o estouro para o mês 31. Qual é a conclusão de gestão?', 'a', [
          'As premissas devem ser atualizadas com os dados medidos, e as decisões de expansão devem ser antecipadas considerando o lead time',
          'O plano original continua válido, pois previsões não devem ser revisadas durante o ano',
          'A medida observada está errada, pois a premissa foi aprovada pela diretoria',
          'Basta dobrar a margem de segurança e manter o calendário de expansão original'
        ], 'Capacidade é um plano vivo, e dados medidos têm precedência sobre premissas antigas, com revisão do calendário de compra. Manter o plano sem revisar ignora a divergência, a aprovação não valida a premissa e dobrar a margem sem recalcular só esconde o problema.'),
        fill('q4', 'Complete com o nome do prazo entre pedir mais capacidade e ela estar disponível, que o plano precisa antecipar (termo em inglês; complete a primeira palavra).', `# se o ___ time de expansao e de 3 meses, a compra deve sair 3 meses antes do estouro`, ['lead'], 'Lead time é o intervalo entre a solicitação e a disponibilidade, e define a antecedência do alerta.'),
        mcq('q5', 'Uma equipe copia a razão de compressão de 4 vezes de um artigo sobre outra plataforma para calcular a capacidade. Qual é o problema?', 'd', [
          'Compressão não afeta o armazenamento físico e pode ser ignorada no cálculo',
          'A razão de compressão deve ser 1 em planejamentos conservadores, para que haja margem de sobra no cálculo final',
          'Artigos não contêm valores confiáveis, mas valores de fornecedores são exatos',
          'A compressão depende dos dados e do formato; deve ser medida em amostras reais da própria plataforma'
        ], 'A razão varia com a cardinalidade, os tipos e o codec; só medir nos seus dados dá um valor defensável. Compressão afeta o armazenamento, usar 1 por padrão superdimensiona sem fundamento e nenhuma fonte externa substitui a medição própria.'),
        mcq('q6', 'O armazenamento projetado inclui 3 réplicas de todos os dados. Qual alternativa pode reduzir o multiplicador de capacidade, e com qual custo associado?', 'b', [
          'Aumentar a margem de segurança, que diminui a quantidade de réplicas exigidas',
          'Erasure coding para dados frios, reduzindo o espaço extra ao custo de mais processamento na recuperação',
          'Reduzir a retenção a zero, o que mantém a mesma durabilidade dos dados sem custo adicional de espaço ou de rede',
          'Trocar a compressão por replicação, pois as duas alcançam o mesmo efeito'
        ], 'Erasure coding protege com menos espaço que réplicas completas, mas a reconstrução custa CPU e rede. A margem não altera réplicas, reter zero elimina os dados em vez de protegê-los e compressão e replicação são mecanismos distintos.'),
        mcq('q7', 'Um time propõe guardar todos os eventos brutos com dados pessoais por tempo indeterminado, pois o plano de capacidade acomoda o volume. Qual é a objeção?', 'c', [
          'Objeção alguma, pois se há capacidade para guardar, não há restrição à retenção',
          'A objeção é só de custo, porque o armazenamento de objetos é caro',
          'Retenção também é questão de minimização e de risco de dado pessoal, e não só de custo; ela deve ter finalidade e prazo definidos',
          'A retenção é decidida só pela equipe de infraestrutura, sem envolvimento de outras áreas'
        ], 'Guardar dado pessoal além do necessário amplia riscos e obrigações; a retenção deve ser justificada por finalidade (consulte o jurídico para prazos concretos). Capacidade disponível não legitima a retenção, o argumento não é só custo e a decisão envolve negócio, privacidade e jurídico.'),
        fill('q8', 'Complete com o fator que multiplica a média de ingestão para estimar o maior volume por segundo em um horário de maior carga.', `# fator de ___: razao entre o maximo e a media da ingestao`, ['pico'], 'O fator de pico relaciona o máximo medido com a média e deve ser medido em dados reais.')
      ]
    },
    {
      id: 'bda-35-custos-avancado-tiering-e-lifecycle',
      title: 'Custos avançado: tiering e ciclo de vida',
      goal: 'Projetar camadas quente, morna e fria, políticas de ciclo de vida e compactação, e calcular o impacto, sem preços reais.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Dado tem temperatura',
            'A maior parte dos dados é acessada intensamente logo depois de criada e muito pouco depois. Isso permite classificar em camadas: QUENTE (acesso frequente, baixa latência, armazenamento mais caro por TB), MORNA (acesso ocasional, custo intermediário) e FRIA (arquivo raramente lido, armazenamento barato por TB mas com custo de leitura e latência de recuperação maiores). A pergunta de projeto é onde cada dado deve estar, ao longo do tempo, para minimizar o custo total respeitando o desempenho exigido. Atenção: as camadas dependem de como o dado é LIDO. Um dado frio que um relatório mensal lê inteiro pode custar mais em recuperação do que economiza em armazenamento.'
          ),
          sl(
            'Políticas de ciclo de vida',
            'Uma política de ciclo de vida automatiza a movimentação e a remoção por idade ou por padrão de acesso: depois de 30 dias passa para a camada morna; depois de 180, para a fria; depois do prazo de retenção, é eliminado (e isso conecta custo à governança: guardar menos reduz custo e risco). Nomes e opções dessas políticas variam por provedor e versão: consulte a documentação do produto em uso. Cuidados: respeitar tempos mínimos de permanência de cada camada (mudar cedo demais pode gerar cobrança extra), considerar a latência de recuperação para quem consulta dados antigos, não mover dados que um job lê diariamente e testar a política em uma pasta pequena antes de aplicar. Registre quem é o dono da política.'
          ),
          sl(
            'Calculando: tiering contra tudo quente',
            'O código abaixo usa preços em UNIDADES FICTÍCIAS (não são preços reais de nenhum provedor) e uma distribuição de idade dos dados com a leitura mensal de cada faixa. Compara três planos: tudo na camada quente, tiering por idade e tudo na fria. Repare no resultado contraintuitivo: colocar TUDO na camada mais barata de armazenamento custa mais que o tiering, porque os dados recentes são muito lidos e a leitura na fria é cara. Também calcula o efeito de arquivos pequenos (sobrecarga de abertura) e o desperdício de um cluster ligado 24 horas para um uso de 8 horas por dia útil.',
            `# precos em UNIDADES FICTICIAS por TB por mes (nao sao precos reais)
preco = {'quente': 23, 'morna': 12, 'fria': 4}
acesso = {'quente': 0, 'morna': 1, 'fria': 10}  # custo por TB lido (unidades ficticias)

total_tb = 1000
# idade dos dados: (TB, leituras_por_mes_em_TB)
dados = {'ate 30 dias': (100, 400), '30-180 dias': (200, 40), '180 dias-2 anos': (300, 6), 'mais de 2 anos': (400, 1)}

def custo(plano):
    tot = 0
    for faixa, (tb, leitura) in dados.items():
        cam = plano[faixa]
        tot += tb * preco[cam] + leitura * acesso[cam]
    return tot

tudo_quente = {f: 'quente' for f in dados}
tiering = {'ate 30 dias': 'quente', '30-180 dias': 'morna', '180 dias-2 anos': 'fria', 'mais de 2 anos': 'fria'}
agressivo = {f: 'fria' for f in dados}
for nome, plano in (('tudo quente', tudo_quente), ('tiering', tiering), ('tudo frio', agressivo)):
    print(f'{nome:12s} custo mensal = {custo(plano):7.0f}')

# compactacao: muitos arquivos pequenos x poucos grandes (so sobrecarga de listagem/abertura)
print('--- arquivos pequenos')
dado_gb = 1024
for tam_mb in (1, 128):
    n = dado_gb * 1024 // tam_mb
    print(f'arquivos de {tam_mb:3d} MB: {n:7d} arquivos, {n * 5 / 1000:8.1f}s de abertura (5 ms por arquivo)')

# desligar o que nao e usado
print('--- recurso ocioso')
horas_mes = 730
uso = 8 * 22
print(f'cluster ligado 24x7: {horas_mes} h; uso real {uso} h; desperdicio {1 - uso / horas_mes:.0%}')

# Saída real (executado nesta máquina):
# tudo quente  custo mensal =   23000
# tiering      custo mensal =    7610
# tudo frio    custo mensal =    8470
# --- arquivos pequenos
# arquivos de   1 MB: 1048576 arquivos,   5242.9s de abertura (5 ms por arquivo)
# arquivos de 128 MB:    8192 arquivos,     41.0s de abertura (5 ms por arquivo)
# --- recurso ocioso
# cluster ligado 24x7: 730 h; uso real 176 h; desperdicio 76%`
          ),
          sl(
            'Lendo a conta',
            'Na saída: tudo quente custa 23000 unidades por mês; o tiering, 7610; tudo frio, 8470. O tiering corta cerca de dois terços do custo sem perder desempenho onde ele importa (os dados recentes continuam quentes). Em arquivos: 1 TB em arquivos de 1 MB são mais de um milhão de arquivos e, com 5 ms de sobrecarga cada (valor ilustrativo), 5243 s só para abrir; em arquivos de 128 MB são 8192 e 41 s. Compactar arquivos pequenos em grandes (compaction) reduz sobrecarga e melhora as consultas. E um cluster ligado 730 h para 176 h de uso real desperdiça cerca de 76%: desligar o que não é usado (autoencerramento, agendamento, escala para zero quando possível) rende mais que qualquer ajuste fino.'
          ),
          sl(
            'Formatos e compressão como alavanca de custo',
            'O formato e a compressão alteram TB armazenados e TB lidos. Formatos colunares comprimem bem colunas homogêneas e permitem ler só as colunas necessárias, reduzindo I/O (veja as lições de armazenamento). Codecs de compressão trocam tempo de CPU por espaço: ratios maiores custam mais CPU, e o equilíbrio depende do uso (dado frio e pouco lido tolera compressão pesada; dado quente prefere descompressão rápida). Outras alavancas: particionar para ler só o necessário, remover colunas e tabelas que ninguém usa, deduplicar cópias, expirar versões antigas de tabelas e snapshots, e reter dados brutos só pelo tempo necessário. Cuidado: eliminar dado para economizar é irreversível; alinhe com governança e retenção.'
          ),
          sl(
            'Governança de custo: visibilidade e dono',
            'Otimizar sem enxergar não funciona. Boas práticas: etiquetar (tags) recursos por equipe, produto e ambiente para atribuir custo; painéis de custo por pipeline e por tabela; alertas de anomalia e orçamento; revisão periódica de recursos órfãos (tabelas sem consumidor, clusters esquecidos, snapshots antigos); e responsabilidade do dono do dado sobre o custo do dado (chargeback ou showback). Erros comuns: mover tudo para a camada fria sem ver o padrão de acesso, desligar o que alguém usa uma vez por trimestre e descobrir só na urgência, e tratar custo como tarefa única em vez de rotina. As contas desta lição são ilustrativas: calcule com os preços e o perfil de acesso reais do seu ambiente.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Na conta da lição, colocar todos os dados na camada fria custou mais que o tiering. Qual é a explicação?', 'a', [
          'Os dados recentes são muito lidos, e a leitura na camada fria tem custo alto que supera a economia de armazenamento',
          'A camada fria cobra mais por TB armazenado que a camada quente, o que inverte a lógica de custo e explica o resultado observado na conta',
          'O tiering usa compressão mais forte, por isso ocupa menos espaço que os dados na camada fria',
          'A conta contém um erro, pois a camada fria é sempre a mais barata para qualquer padrão de acesso'
        ], 'O custo total soma armazenamento e leitura; ler muito de uma camada com leitura cara anula o ganho de armazenamento. A fria é mais barata por TB armazenado, o tiering não envolve compressão extra e o resultado é correto.'),
        mcq('q2', 'Um conjunto de dados é lido por um painel todos os dias. Alguém propõe movê-lo para a camada fria após 30 dias para economizar. Qual o problema?', 'c', [
          'Sem problema: a política por idade é boa, independentemente do padrão de acesso',
          'O dado perderia automaticamente a criptografia ao mudar de camada, o que viola a segurança',
          'A leitura diária tornaria o custo de recuperação e a latência maiores que a economia, então o dado não é frio',
          'A camada fria só aceita arquivos em formato de texto, portanto o painel deixaria de funcionar depois da mudança de camada'
        ], 'Temperatura se define pelo acesso, não só pela idade. A criptografia e o formato não mudam de camada por causa disso, e supor que toda política por idade serve ignora o uso.'),
        mcq('q3', 'Um lago tem 1 milhão de arquivos de 1 MB por TB e as consultas estão lentas, sem faltar CPU. Qual ação ataca a causa provável?', 'b', [
          'Aumentar o número de máquinas do cluster, pois mais CPU resolve qualquer lentidão das consultas do lago',
          'Compactar os arquivos pequenos em arquivos maiores para reduzir a sobrecarga de abrir e listar',
          'Dividir cada arquivo em partes ainda menores para aumentar o paralelismo',
          'Converter tudo para a camada fria para reduzir o custo de armazenamento'
        ], 'Muitos arquivos pequenos geram sobrecarga fixa por arquivo, e a compactação a elimina. Mais CPU não ajuda se o gargalo é abertura, dividir mais piora e a camada fria não afeta essa sobrecarga.'),
        fill('q4', 'Complete com o nome da operação que reúne muitos arquivos pequenos em poucos arquivos grandes.', `# 1 milhao de arquivos de 1 MB -> ___ -> 8192 arquivos de 128 MB`, ['compactacao', 'compactação', 'compaction'], 'Compactação (compaction) reescreve arquivos pequenos em maiores, reduzindo a sobrecarga por arquivo.'),
        mcq('q5', 'Um cluster de análise fica ligado 24 horas por dia, mas só é usado durante 8 horas nos dias úteis. Qual medida tem o maior retorno e o menor risco?', 'd', [
          'Trocar o formato dos dados para outro mais compacto, mantendo o cluster ligado',
          'Reduzir a compressão dos dados para economizar CPU durante o período ocioso',
          'Dobrar o tamanho do cluster para que as consultas terminem antes e ele possa ser desligado',
          'Agendar ou configurar o desligamento automático quando ocioso, e ligar sob demanda'
        ], 'O desperdício está nas horas ociosas, e desligar recupera esse custo diretamente. Mudar formato ou compressão não mexe nas horas ligadas, e dobrar o cluster aumenta o custo por hora sem garantir menos horas.'),
        mcq('q6', 'Qual é a relação correta entre ciclo de vida de custos e governança de dados?', 'a', [
          'Eliminar dados ao fim da retenção reduz custo e risco, mas a exclusão nunca pode ser desfeita e deve respeitar a política',
          'Custo e governança são independentes: apagar dado por custo nunca precisa de aprovação do dono do dado nem do jurídico',
          'Guardar tudo por prazo indeterminado reduz o risco, pois qualquer dado pode ser necessário no futuro',
          'A governança exige que os dados fiquem na camada quente para garantir acesso rápido'
        ], 'A retenção liga as duas pontas: menos dado, menos custo e menos exposição, desde que a eliminação siga a política (e as obrigações legais). Apagar sem aprovação pode violar obrigações, guardar tudo amplia o risco e a governança não impõe camada quente.'),
        mcq('q7', 'Um time etiquetou todos os recursos com equipe e produto e montou um painel de custo por tabela. Qual benefício principal isso entrega?', 'b', [
          'Reduzir automaticamente a fatura sem qualquer decisão humana',
          'Atribuir o custo a donos e achar recursos órfãos ou anômalos para agir',
          'Garantir que os dados fiquem criptografados nas camadas de armazenamento',
          'Substituir a política de retenção, que passa a ser desnecessária'
        ], 'Visibilidade e atribuição permitem decisão e responsabilidade. As tags não reduzem custo sozinhas, não cifram nada e não substituem a retenção.'),
        fill('q8', 'Complete com o nome da camada de armazenamento de acesso frequente e baixa latência, em geral a mais cara por TB.', `camadas = ["___", "morna", "fria"]  # da mais acessada para a menos acessada`, ['quente', 'hot'], 'A camada quente guarda o que é acessado com frequência, com baixa latência e maior custo por TB.')
      ]
    },
    {
      id: 'bda-36-kubernetes-e-big-data',
      title: 'Kubernetes e Big Data',
      goal: 'Entender como motores de dados rodam em contêineres orquestrados: recursos, limites, instâncias preemptíveis e armazenamento desacoplado.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Por que rodar motores de dados em um orquestrador',
            'Um orquestrador de contêineres como o Kubernetes gerencia onde e como contêineres rodam em um cluster de máquinas: agenda, reinicia, escala e isola. Motores de dados (Spark, Flink, serviços de consulta) podem usar essa infraestrutura: o driver e os executores viram contêineres (pods) criados sob demanda e liberados ao fim do job. Benefícios: infraestrutura única para dados e aplicações, isolamento entre jobs e equipes, escala elástica e portabilidade. Custos: complexidade de operação, rede e armazenamento a projetar, e menos maturidade de alguns recursos de dados em comparação com os gerenciadores tradicionais. Para a base de contêineres (imagens, pods, redes), veja o curso de Containers; aqui o foco é a visão de dados.'
          ),
          sl(
            'Executores em contêineres: recursos e limites',
            'Cada contêiner declara REQUESTS (o que precisa, usado pelo agendador para decidir onde cabe) e LIMITS (o teto que pode consumir). Para memória, ultrapassar o limite faz o contêiner ser encerrado (OOM kill); para CPU, passar do limite faz ser limitado (throttling). Em motores de dados há uma armadilha: a memória do contêiner precisa cobrir mais que a memória configurada do processo, pois existe memória fora do heap, sobrecarga do sistema e buffers. Se o executor é configurado para usar quase todo o limite, ele cai por falta de memória sob carga. Regra prática: deixe folga e meça o consumo real. O trecho YAML a seguir é ilustrativo, não executado aqui, e a sintaxe pode mudar entre versões: consulte a documentação do Kubernetes e do motor em uso.',
            `# ILUSTRATIVO, NAO EXECUTADO. Descricao conceitual de um executor.
recursos_do_conteiner:
  requests: { cpu: "2", memoria: "8Gi" }   # usado para agendar
  limits:   { cpu: "2", memoria: "10Gi" }  # teto: acima disso o conteiner e encerrado
motor_de_dados:
  memoria_do_executor: "7Gi"               # menor que o limite: sobra para fora do heap
  executores: 20
armazenamento: "objeto (desacoplado dos executores)"`
          ),
          sl(
            'Armazenamento desacoplado e dados com estado',
            'Contêineres são efêmeros: se o executor morre, o disco local some. Por isso a arquitetura recomendada separa computação e armazenamento: os dados ficam em armazenamento de objetos (estilo S3), e os executores apenas leem e escrevem nele; o cluster pode ser desligado sem perder dados (e isso conecta a lição de custos). O que ainda usa disco local: dados de embaralhamento (shuffle) e cache; se o disco local for lento ou pequeno demais, vira gargalo. Sistemas com ESTADO (bancos distribuídos, brokers como Kafka, estado de streaming) exigem volumes persistentes, identidade estável e cuidado com atualizações; costumam ser mais difíceis de operar em orquestrador, e há serviços gerenciados e operadores específicos. Decida caso a caso o que roda no orquestrador.'
          ),
          sl(
            'Instâncias preemptíveis e tolerância a falhas',
            'Instâncias preemptíveis (também chamadas spot) são máquinas ociosas do provedor oferecidas a custo bem menor, mas que podem ser retomadas com pouco aviso. Para jobs de dados que toleram reexecução, são uma grande economia: o motor reagenda tarefas perdidas. Condições para funcionar: tarefas idempotentes (veja a lição de exactly-once), checkpoints para jobs longos, dados de embaralhamento que não dependam de um único nó, e o componente coordenador (driver) em máquina estável, pois perdê-lo derruba o job. Erros comuns: rodar o driver em preemptível, jobs sem checkpoint que reiniciam do zero a cada retomada e não considerar que uma perda em massa estoura a janela de tempo. Misture capacidade estável e preemptível conforme o SLO.'
          ),
          sl(
            'Segurança e isolamento no cluster',
            'Dados pessoais exigem cuidados no orquestrador. Separe inquilinos por namespaces com cotas de recursos e políticas de rede que limitam quem fala com quem. Dê a cada job uma identidade de serviço com privilégio mínimo para ler só os caminhos de armazenamento de que precisa, em vez de uma credencial ampla embutida na imagem. Segredos vão em um mecanismo de segredos, nunca na imagem nem no código, com placeholders como <SEGREDO> nos exemplos. Use imagens de origem confiável e atualizadas e restrinja privilégios do contêiner. Logs de jobs não devem conter dados pessoais. Criptografe o tráfego entre componentes e o armazenamento. Revise permissões e imagens periodicamente, como qualquer plataforma.'
          ),
          sl(
            'Quando vale, quando não vale',
            'Vale considerar quando já existe uma plataforma de contêineres e equipe para operá-la, quando se quer isolamento e elasticidade para muitos jobs variados e quando se deseja evitar dependência de um gerenciador específico. Vale menos quando a carga é pequena e estável (o custo de operar o orquestrador supera o ganho), quando faltam competências ou quando um serviço gerenciado atende bem. Alternativas: serviços gerenciados de cluster de dados, ambientes sem servidor para consultas e clusters dedicados tradicionais. Não há resposta universal: compare operação, custo, portabilidade e maturidade para o seu caso. Toda configuração desta lição é ilustrativa, e capacidades específicas devem ser conferidas na documentação do produto na versão em uso.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um executor está configurado para usar 10 GiB de memória de processo em um contêiner com limite de 10 GiB. Sob carga, o contêiner é encerrado sem erro no código. Qual é a causa mais provável?', 'b', [
          'O orquestrador decidiu aleatoriamente encerrar o executor por falta de CPU disponível no momento e reiniciou o job inteiro',
          'O processo usa memória além da configurada (fora do heap e overhead), e o contêiner excede o limite e sofre OOM kill',
          'O armazenamento de objetos recusou as leituras, o que derruba o contêiner automaticamente',
          'O limite de memória é ignorado pelo orquestrador e só vale para o agendamento'
        ], 'A memória total do contêiner inclui mais que a configurada para o motor, por isso é preciso folga. Falta de CPU gera throttling, não encerramento; o armazenamento não derruba contêineres; e o limite é um teto aplicado.'),
        mcq('q2', 'Para que serve o campo requests de um contêiner, e como difere de limits?', 'd', [
          'Requests define o teto de consumo e limits o mínimo reservado, em ordem oposta à usada na prática, o que muda só o nome',
          'Ambos definem o mesmo valor e só existem para fins de documentação do cluster',
          'Requests controla a criptografia do tráfego e limits o número de réplicas',
          'Requests informa o que o contêiner precisa e orienta onde ele é agendado; limits define o teto de consumo'
        ], 'O agendador usa requests para decidir se o nó comporta o pod, e limits para restringir o consumo em execução. A ordem inversa está errada, os campos têm efeitos distintos e nada tem a ver com criptografia ou réplicas.'),
        mcq('q3', 'Por que a separação entre computação (executores) e armazenamento (objetos) favorece o uso de contêineres para jobs de dados?', 'c', [
          'Os dados ficam dentro dos contêineres, e por isso são replicados automaticamente a cada reinício',
          'O armazenamento de objetos é mais rápido que o disco local nos cenários de embaralhamento',
          'Os executores são descartáveis, e o cluster pode ser desligado ou reescalado sem perder os dados',
          'Não é necessário nenhum controle de acesso, pois o orquestrador cuida de todas as permissões dos dados'
        ], 'Com os dados fora dos contêineres efêmeros, perder ou desligar executores não perde dado. Dados dentro de contêineres sumiriam com eles, a velocidade do objeto não é universal e o controle de acesso continua necessário.'),
        fill('q4', 'Complete com o nome da unidade mínima do Kubernetes que agrupa um ou mais contêineres e é a que roda um executor.', `# cada executor do motor roda em um ___ (grupo de conteineres agendado em um no)`, ['pod'], 'Pod é a menor unidade agendável no Kubernetes; cada executor costuma rodar em um pod.'),
        mcq('q5', 'Um job longo de agregação roda inteiro em instâncias preemptíveis, inclusive o driver, e não tem checkpoints. Quando a capacidade é retomada, o job recomeça do zero várias vezes. Qual ajuste é o mais adequado?', 'c', [
          'Aumentar a quantidade de preemptíveis, para que a chance de uma perda simultânea diminua',
          'Remover a idempotência das tarefas, para que cada reexecução produza resultado diferente',
          'Colocar o driver em máquina estável, usar checkpoints e manter as tarefas idempotentes',
          'Desativar o armazenamento de objetos e gravar os resultados no disco local dos executores'
        ], 'Perder o driver derruba o job; checkpoints evitam recomeçar do zero e idempotência permite reexecutar com segurança. Mais preemptíveis não eliminam as perdas, remover idempotência causa duplicidade e disco local é efêmero.'),
        mcq('q6', 'Qual prática de segurança é a mais adequada para jobs que acessam dados pessoais em um cluster compartilhado por várias equipes?', 'c', [
          'Uma única credencial de administrador gravada na imagem comum para simplificar a manutenção dos jobs e reduzir o número de segredos a gerenciar no cluster',
          'Liberar todo o tráfego entre pods, pois a rede interna do cluster é considerada confiável',
          'Identidade de serviço por job com privilégio mínimo, segredos em mecanismo próprio e isolamento por namespace com políticas de rede',
          'Gravar os segredos como variáveis dentro do código do job versionado no repositório'
        ], 'Identidades mínimas, segredos em cofre e isolamento limitam o impacto de um erro ou comprometimento. Credencial ampla na imagem, rede aberta e segredo no código ampliam o raio de impacto e o risco de vazamento.'),
        mcq('q7', 'Uma empresa tem poucos jobs pequenos e estáveis, sem equipe de plataforma. Um colega propõe montar um cluster Kubernetes só para eles. Qual avaliação é a mais razoável?', 'c', [
          'Montar o cluster, pois o workload de dados deve rodar em orquestrador',
          'Rejeitar qualquer uso de contêineres, pois jobs de dados são incompatíveis com eles',
          'Avaliar se o custo de operar o orquestrador supera o ganho, considerando um serviço gerenciado como alternativa',
          'Adotar sem avaliar, pois a complexidade operacional de um orquestrador é desprezível'
        ], 'A decisão é um trade-off entre ganho e custo operacional; cargas pequenas muitas vezes se beneficiam de serviços gerenciados. Não há regra universal a favor ou contra, e a complexidade existe.'),
        fill('q8', 'Complete com o nome do tipo de máquina de custo reduzido que pode ser retomada pelo provedor com pouco aviso (também chamada de preemptível).', `# executores em instancias ___ (podem ser retomadas); driver em instancia estavel`, ['spot', 'preemptiveis', 'preemptíveis', 'preemptivel', 'preemptível'], 'Instâncias spot ou preemptíveis são baratas, mas retomáveis, e exigem tarefas tolerantes a reexecução.')
      ]
    },
    {
      id: 'bda-37-multicloud-portabilidade-e-lock-in',
      title: 'Multicloud, portabilidade e lock-in',
      goal: 'Avaliar lock-in com formatos abertos, camadas de abstração, custo de saída de dados e tomar decisões conscientes de portabilidade.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'O que é lock-in e por que importa',
            'Lock-in (aprisionamento) é o custo de trocar de fornecedor ou tecnologia: quanto mais difícil e caro sair, mais preso você está. Em dados, ele surge em quatro lugares: no FORMATO (dados em formato proprietário só abrem na ferramenta do fornecedor), na LÓGICA (consultas e funções em dialeto exclusivo), nos SERVIÇOS (pipelines costurados a serviços que só existem em um provedor) e na GRAVIDADE DE DADOS (quanto mais dados acumulados, mais caro e demorado movê-los). Lock-in não é sempre mau: serviços gerenciados trazem produtividade, e abrir mão deles por pura precaução também tem custo. A questão é decidir conscientemente, sabendo o preço da saída, e não descobrir depois.'
          ),
          sl(
            'Formatos abertos e camadas de abstração',
            'Formatos abertos (colunares como Parquet e ORC, de tabela como Delta Lake, Iceberg e Hudi, de mensagem como Avro) são especificados publicamente e lidos por muitos motores: o dado fica independente de quem o consulta, e trocar de motor vira trocar a camada de consulta, não reescrever o armazenamento. Camadas de abstração (SQL padrão, bibliotecas e orquestradores que funcionam em vários ambientes, catálogos abertos) reduzem acoplamento, mas introduzem custo próprio: perdem-se recursos específicos, é preciso manter a camada e o mínimo denominador comum pode limitar o desempenho. Capacidades específicas de cada produto devem ser conferidas na documentação do produto na versão em uso. Regra de ouro: o formato dos dados é a dependência mais cara de trocar, então é a que mais vale manter aberta.'
          ),
          sl(
            'Custo de saída e gravidade de dados',
            'Mover dados para fora de um provedor tem custo de transferência (cobrado por volume), tempo de transmissão (limitado pela banda) e esforço de reescrever consultas e pipelines. O código abaixo faz a conta com valores FICTÍCIOS: 500 TB com preço de saída ilustrativo e um enlace de 2 Gbps. O resultado mostra duas lições. Primeiro, o custo de saída de dados em escala é grande e proporcional ao volume. Segundo, o tempo importa tanto quanto o dinheiro: cerca de 23 dias de transferência contínua em condições ideais, durante os quais os dados continuam mudando (é preciso sincronizar o delta). Por isso a gravidade de dados faz da decisão inicial a mais barata: planejar a saída antes de acumular volume.',
            `# valores FICTICIOS em unidades; so para raciocinar sobre ordem de grandeza
dados_tb = 500
preco_saida_por_tb = 80      # unidades por TB transferido para fora
largura_banda_gbps = 2       # enlace efetivo disponivel

custo_saida = dados_tb * preco_saida_por_tb
bits = dados_tb * 8 * 10**12
horas = bits / (largura_banda_gbps * 10**9) / 3600
print(f'custo unico de saida: {custo_saida} unidades')
print(f'tempo de transferencia: {horas:.0f} horas (~{horas / 24:.1f} dias)')

# reaproveitar formato aberto: custo de reescrita vs custo de reter dados em formato proprietario
reescrita_horas_equipe = 400
custo_hora = 3
print('reescrita de consultas proprietarias:', reescrita_horas_equipe * custo_hora, 'unidades')
print('saida + reescrita:', custo_saida + reescrita_horas_equipe * custo_hora, 'unidades')

# Saída real (executado nesta máquina):
# custo unico de saida: 40000 unidades
# tempo de transferencia: 556 horas (~23.1 dias)
# reescrita de consultas proprietarias: 1200 unidades
# saida + reescrita: 41200 unidades`
          ),
          sl(
            'Multicloud: motivações, custos e mitos',
            'Multicloud é usar mais de um provedor. Motivações legítimas: requisitos de residência de dados, resiliência a falha de um provedor, poder de negociação, serviços específicos e aquisições de empresas. Custos reais: transferência de dados entre nuvens, duplicação de competências e de ferramentas de segurança e observabilidade, mínimo denominador comum e maior superfície de configuração errada. Mitos: "multicloud elimina o lock-in" (você pode acabar preso a uma terceira camada de abstração); "multicloud dá resiliência automática" (só se a aplicação foi projetada e testada para falhar de um provedor para outro, e a recuperação de desastres da próxima lição mostra o custo de testar). Uma alternativa mais barata é a portabilidade por projeto, com formatos abertos, sem operar duas nuvens o tempo todo.'
          ),
          sl(
            'Segurança e conformidade em arquiteturas portáteis',
            'Portabilidade não pode enfraquecer controles. Ao mover ou replicar dados entre ambientes, mantenha: criptografia em trânsito e em repouso com chaves sob seu controle quando possível, identidades e permissões equivalentes (cada provedor modela de um jeito: o mapeamento é um ponto de erro frequente), auditoria centralizada sem dados pessoais e respeito à residência de dados. A transferência de dados pessoais entre jurisdições deve ser avaliada pelo jurídico, em visão geral conforme a LGPD. Erros comuns: copiar dados para um ambiente de teste sem mascaramento, esquecer de replicar políticas de retenção e deixar a migração criar cópias sem dono. Documente o inventário de dados e de chaves para facilitar qualquer saída futura.'
          ),
          sl(
            'Como decidir',
            'Um roteiro: (1) liste o que é difícil de trocar (formato, catálogo, orquestrador, lógica em dialeto próprio); (2) estime o custo de saída em dinheiro, tempo e risco, como na conta da lição; (3) pese o benefício do serviço gerenciado contra esse custo; (4) mantenha abertos os pontos mais caros (formato dos dados, definições em SQL padrão, infraestrutura como código); (5) teste a portabilidade de verdade com um exercício pequeno (migrar uma tabela e um pipeline); (6) reavalie periodicamente. Evite dois extremos: aceitar qualquer dependência sem pensar e perder anos construindo abstrações para uma migração que nunca acontece. Esta lição não recomenda fornecedores; as ferramentas citadas são exemplos de categorias, e os recursos mudam com o tempo.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma empresa armazena todo o histórico em um formato proprietário que só abre no motor de um fornecedor. Qual risco é o mais direto?', 'a', [
          'Trocar de motor exige converter ou reescrever o armazenamento inteiro, e o custo de saída aumenta com o volume',
          'Os dados deixam de poder ser criptografados e ficam expostos durante a conversão',
          'O formato proprietário é mais lento que o formato aberto nas consultas, e por isso o custo principal é o desempenho',
          'O fornecedor passa a ter o direito de usar os dados para outras finalidades sem aviso'
        ], 'O formato é a dependência mais cara: o dado só tem valor se puder ser lido, e convertê-lo escala com o volume. Criptografia independe do formato, desempenho depende do caso e direitos de uso dependem de contrato, não do formato.'),
        mcq('q2', 'Na conta da lição, mover 500 TB a 2 Gbps leva cerca de 23 dias em condições ideais. Qual implicação prática isso tem para um plano de migração?', 'c', [
          'A migração pode ser feita em uma noite, pois o tempo de transferência é irrelevante diante do custo em dinheiro',
          'O tempo cai a zero se o volume for comprimido antes, pois a banda deixa de importar',
          'É preciso planejar a sincronização do que muda durante a transferência e não só o custo em dinheiro',
          'Só o custo de saída importa, pois o tempo é fixo pelo contrato com o provedor'
        ], 'Durante semanas os dados continuam mudando, então a migração precisa tratar o delta e o corte. Uma noite é incompatível com o volume, a compressão reduz mas não zera o tempo e a banda é limite físico, não contratual.'),
        mcq('q3', 'Uma equipe adota uma camada de abstração para rodar em qualquer nuvem, mas descobre que perdeu recursos do serviço gerenciado e que mantém a camada por conta própria. O que isso ilustra?', 'd', [
          'Abstrações eliminam o lock-in, com maior custo de licenciamento',
          'Camadas de abstração são inseguras por natureza e devem ser removidas de qualquer projeto de dados, pois nunca trazem benefício',
          'O problema só ocorre em arquiteturas de uma única nuvem, e não em multicloud',
          'Abstrações reduzem acoplamento, mas têm custo: menor aproveitamento de recursos específicos e manutenção'
        ], 'Há troca entre portabilidade e aproveitamento de recursos nativos. Abstração não elimina o lock-in (pode criar dependência da camada), não é insegura por natureza e o custo aparece justamente em cenários portáteis.'),
        fill('q4', 'Complete com o termo que designa o custo e a dificuldade de trocar de fornecedor ou tecnologia.', `# lock-___: quanto maior o custo de sair, mais preso voce esta`, ['in', 'lock-in'], 'Lock-in é o aprisionamento ao fornecedor; mede-se pelo custo total de sair.'),
        mcq('q5', 'Uma empresa quer multicloud para ter resiliência automática contra falha de um provedor, mas só roda cargas em um deles e nunca testou o failover. Qual avaliação é correta?', 'a', [
          'Sem projeto e testes de falha entre provedores, ter conta em outro provedor não entrega resiliência',
          'A resiliência já existe, pois basta ter contrato com dois provedores',
          'O failover é automático em qualquer provedor sem configuração, por definição de multicloud e não exige testes',
          'Resiliência só depende do backup diário, e o multicloud é irrelevante para ela'
        ], 'Resiliência vem de arquitetura e exercício, não do contrato. Failover automático não existe sem projeto, e backups ajudam na recuperação mas não substituem a disponibilidade entre provedores.'),
        mcq('q6', 'Ao migrar um lago entre ambientes, a equipe copia uma base com dados pessoais para um ambiente de teste temporário, sem mascarar e sem dono definido. Qual é o problema?', 'b', [
          'Sem problema, pois ambientes temporários não são considerados pela LGPD',
          'A cópia cria um repositório de dados pessoais sem controle, retenção nem finalidade, ampliando o risco',
          'O único problema é o custo de armazenamento da cópia, e a privacidade não é afetada pela existência da cópia',
          'A cópia só seria problema se os dados estivessem em formato aberto'
        ], 'Cópias fora de controle multiplicam a superfície de risco e fogem de finalidade e retenção. Ambiente temporário não é exceção, privacidade é afetada além do custo e o formato não muda isso.'),
        mcq('q7', 'Qual conjunto de medidas é o mais coerente para reduzir o custo de uma futura saída sem abrir mão de serviços gerenciados?', 'a', [
          'Manter formato dos dados e definições em padrões abertos e testar a migração de uma tabela e de um pipeline',
          'Evitar qualquer serviço gerenciado e construir tudo por conta própria desde o primeiro dia',
          'Registrar o plano de saída em um documento e não testá-lo para evitar riscos',
          'Aceitar qualquer dependência, pois o custo de saída só pode ser estimado depois que ocorrer a primeira migração real'
        ], 'Abrir os pontos mais caros e validar na prática equilibra produtividade e saída. Evitar tudo é custoso, plano nunca testado é fantasia e o custo de saída pode e deve ser estimado antes.'),
        fill('q8', 'Complete com o nome do efeito em que, quanto mais dados se acumulam em um lugar, mais caro e demorado é movê-los (use o termo de duas palavras sem preposição: gravidade de ...).', `# ___ de dados: volume acumulado dificulta a migracao`, ['gravidade'], 'Gravidade de dados é a tendência de aplicações e serviços se agregarem onde os dados estão, tornando a mudança cara.')
      ]
    },
    {
      id: 'bda-50-estrategia-organizacao-e-valor-de-dados',
      title: 'Estratégia, organização e valor dos dados',
      goal: 'Escolher um modelo operacional (plataforma e domínios), tratar dados como produto, medir valor e adoção contra custo e riscos, e avaliar a maturidade com um checklist.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Tecnologia não basta: o modelo operacional',
            'Muitas plataformas de dados falham por organização, não por tecnologia. MODELO OPERACIONAL é o desenho de quem faz o quê: quem opera a infraestrutura, quem produz os dados, quem os consome e quem decide. Dois polos. CENTRALIZADO: um único time de dados faz ingestão, modelagem e entrega para toda a empresa; vantagem: padronização e economia de escala; risco: fila de pedidos, gargalo e distância do negócio. DESCENTRALIZADO por domínio: cada área de negócio (vendas, logística) é dona dos seus dados; vantagem: conhecimento do contexto e velocidade; risco: duplicação, inconsistência e custo repetido. O meio-termo mais comum separa PLATAFORMA e DOMÍNIOS: um time de plataforma oferece ferramentas, padrões, segurança e governança como serviço autoatendido (você viu a ideia na lição de data mesh), e times de domínio constroem e respondem pelos seus produtos de dados. A divisão de responsabilidades precisa ser explícita: a plataforma é dona da base comum (armazenamento, catálogo, controle de acesso, observabilidade) e o domínio é dono da qualidade e do significado dos dados que publica. Erro comum: descentralizar sem plataforma, o que multiplica o trabalho e as falhas de segurança.'
          ),
          sl(
            'Dado como produto',
            'Tratar um conjunto de dados como PRODUTO DE DADOS significa dar a ele o que se dá a um produto: dono nomeado, público-alvo definido, contrato (esquema, frescor, qualidade, regras de uso), documentação, suporte e ciclo de vida (versões e descontinuação planejada). Perguntas de um dono de produto: quem usa? Para quê? Com que frequência? O que acontece quando quebra? Qual o custo mensal? Quando será desativado? Isso muda o comportamento: um conjunto de dados sem consumidor não deveria existir indefinidamente, e um conjunto muito usado merece investimento em qualidade. Segurança e privacidade fazem parte do produto: classificação, finalidade, retenção e quem pode acessar; o dono é responsável por responder a um pedido de eliminação de dados dentro do seu domínio. Erro comum: confundir produto de dados com tabela publicada; sem dono, contrato e suporte, é só uma tabela.'
          ),
          sl(
            'Medindo valor e adoção',
            'Valor de dados é difícil de medir diretamente, então combinam-se medidas de ADOÇÃO (quem usa) e de RESULTADO (o que mudou). Adoção: número de consumidores ativos, consultas por período, número de painéis ou modelos que dependem do produto, tempo para um novo consumidor começar a usar, satisfação (pesquisa breve). Qualidade e confiança: cumprimento do SLO de frescor, incidentes por período, tempo para resolver, reclamações. Resultado de negócio: decisões que mudaram, processos automatizados, tempo ou custo reduzido, receita influenciada, SEMPRE atribuídos com cuidado e junto com a área de negócio (correlação não é causa). Custo: armazenamento, processamento, pessoas. Armadilhas: medir só volume (terabytes armazenados não é valor), medir consultas sem distinguir uso automático e uso humano, otimizar a métrica em vez do objetivo (quando uma medida vira meta, deixa de ser boa medida) e inventar números de impacto sem método. Esta lição não traz estatísticas de mercado de propósito: o seu valor deve ser medido nos seus próprios dados e processos.'
          ),
          sl(
            'Custo x benefício: exemplo executado',
            'O código usa quatro produtos de dados FICTÍCIOS com custo mensal em unidade arbitrária, consumidores, consultas e incidentes, e calcula o custo por consulta e por consumidor, sugerindo uma ação para cada um (manter, investir em qualidade, revisar custo, candidato a desativar). No final, faz uma autoavaliação de maturidade com notas de 0 a 3 por dimensão e aponta a menor. Os números são inventados só para ensinar o método; as regras de decisão (limites como 1 de custo por consulta e 4 incidentes) são exemplos arbitrários que cada organização deve calibrar.',
            `# produtos de dados FICTICIOS: custo mensal (unidade arbitraria) e consumo observado
produtos = [
    {'nome': 'vendas_diarias',   'dono': 'comercial', 'custo': 120, 'consumidores': 14, 'consultas': 900, 'incidentes': 1},
    {'nome': 'clientes_360',     'dono': 'marketing', 'custo': 300, 'consumidores': 6,  'consultas': 150, 'incidentes': 4},
    {'nome': 'estoque_snapshot', 'dono': 'logistica', 'custo': 80,  'consumidores': 0,  'consultas': 0,   'incidentes': 0},
    {'nome': 'metricas_app',     'dono': 'produto',   'custo': 200, 'consumidores': 9,  'consultas': 400, 'incidentes': 2},
]
print(f"{'produto':18s} {'custo/consulta':>14s} {'custo/consumidor':>16s} {'inc':>3s}  acao")
for p in produtos:
    cc = p['custo'] / p['consultas'] if p['consultas'] else float('inf')
    cu = p['custo'] / p['consumidores'] if p['consumidores'] else float('inf')
    if p['consumidores'] == 0: acao = 'candidato a desativar (conferir retencao legal antes de apagar)'
    elif p['incidentes'] >= 4: acao = 'investir em qualidade/contrato'
    elif cc > 1: acao = 'revisar custo ou publico'
    else: acao = 'manter'
    print(f"{p['nome']:18s} {cc:14.2f} {cu:16.1f} {p['incidentes']:3d}  {acao}")
total, sem_uso = sum(p['custo'] for p in produtos), sum(p['custo'] for p in produtos if p['consumidores'] == 0)
print(f'custo total {total}; sem uso {sem_uso} ({sem_uso/total:.0%} do total desta amostra ficticia)')
# maturidade: autoavaliacao simples 0-3 por dimensao
dim = {'propriedade clara': 2, 'qualidade medida': 1, 'catalogo/descoberta': 2, 'seguranca e privacidade': 3, 'custo visivel': 1}
print('media', round(sum(dim.values()) / len(dim), 1), '| menor nota:', min(dim, key=dim.get), '-> priorizar')

# Saída real (executado nesta máquina):
# produto            custo/consulta custo/consumidor inc  acao
# vendas_diarias               0.13              8.6   1  manter
# clientes_360                 2.00             50.0   4  investir em qualidade/contrato
# estoque_snapshot              inf              inf   0  candidato a desativar (conferir retencao legal antes de apagar)
# metricas_app                 0.50             22.2   2  manter
# custo total 700; sem uso 80 (11% do total desta amostra ficticia)
# media 1.8 | menor nota: qualidade medida -> priorizar`
          ),
          sl(
            'Lendo a saída e decidindo',
            'Cada linha conta uma história. O produto vendas_diarias custa pouco por consulta (0,13) e atende 14 consumidores: manter. O clientes_360 é caro por consulta (2,00) e por consumidor (50,0) e teve 4 incidentes: o sinal combinado de alto custo e baixa confiança sugere investir em qualidade e contrato, e também avaliar se o escopo é grande demais (e se contém muito dado pessoal para o uso que tem: minimização). O estoque_snapshot não tem consumidores: candidato a desativar, mas antes confira a retenção exigida por obrigação legal e se alguma rotina depende dele, e comunique a descontinuação com prazo. Na amostra fictícia, 11 por cento do custo vai para algo sem uso: um padrão real em muitas plataformas é acumular conjuntos que ninguém usa, e a revisão periódica de uso recupera custo e reduz superfície de risco (dado parado é dado exposto). Na maturidade, a menor nota é qualidade medida: priorize medir antes de investir em outros temas. Cuidado: custo por consulta é um sinal, não uma sentença; produtos usados raramente podem ser críticos (fechamento trimestral).'
          ),
          sl(
            'Riscos, maturidade e checklist',
            'Riscos organizacionais comuns. (1) Dependência de poucas pessoas (conhecimento só na cabeça de alguém). (2) Plataforma sem patrocinador e sem prioridade; ou plataforma que impõe padrões sem ouvir os times. (3) Descentralização sem governança: dados duplicados, definições conflitantes (duas áreas calculam "cliente ativo" de modos diferentes). (4) Foco em ferramenta em vez de problema de negócio (comprar tecnologia antes de definir a pergunta). (5) Privacidade tratada no final: descobrir dados pessoais em lugares inesperados só no incidente. (6) Custo sem dono: ninguém vê a conta. (7) Aprisionamento tecnológico (lição de portabilidade) sem decisão consciente. MATURIDADE é a autoavaliação por dimensões (propriedade e papéis, qualidade, catálogo e descoberta, segurança e privacidade, custo, operação); níveis de 0 a 3 como no código servem para priorizar, não para competir. Escolha UM ou DOIS pontos fracos por trimestre e reavalie. Checklist: há dono para cada produto de dados? Há time de plataforma com serviços claros? Há contratos e SLOs para os produtos mais usados? Adoção e custo são medidos? Há revisão periódica para desativar o que não é usado? Segurança, retenção e eliminação de dados pessoais têm dono? As decisões estratégicas têm patrocinador e métricas de acompanhamento? Termine cada ciclo escolhendo o que parar de fazer, além do que começar.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma empresa descentraliza a criação de dados para todos os domínios, mas não oferece ferramentas comuns nem padrões. O que costuma acontecer?', 'c', [
          'A segurança melhora automaticamente, pois cada domínio conhece bem os seus dados',
          'Os custos caem, pois não há mais um time de plataforma para sustentar',
          'Cada domínio reinventa ingestão, segurança e catálogo, com duplicação de esforço e falhas inconsistentes',
          'A qualidade dos dados passa a ser garantida pelo simples fato de os donos serem da própria área de negócio que os gera'
        ], 'Sem plataforma, cada time resolve de novo as capacidades comuns, com resultados desiguais. Conhecimento do domínio não garante segurança, o custo costuma aumentar com a duplicação e a qualidade exige contrato e medição.'),
        mcq('q2', 'No modelo de plataforma e domínios, quem deve responder pelo significado e pela qualidade de um produto de dados de vendas?', 'b', [
          'O time de plataforma, pois ele opera o armazenamento onde os dados residem',
          'O time de domínio de vendas, enquanto a plataforma fornece a base comum e as ferramentas',
          'O time de segurança, por ser responsável por classificar os dados da empresa',
          'Os consumidores, que devem corrigir ou sinalizar os dados quando encontrarem problemas durante suas análises'
        ], 'Quem conhece e produz o dado responde por seu significado e sua qualidade; a plataforma é dona da base comum. A plataforma não conhece o contexto de vendas, a segurança define controles e não o significado, e consumidores não devem ser o controle de qualidade.'),
        mcq('q3', 'Um conjunto de dados publicado sem dono, sem contrato e sem documentação aparece em um painel crítico e quebra após uma mudança de esquema. O que isso mostra?', 'd', [
          'Que o esquema não deve mudar em produto algum, pois mudanças geram incidentes',
          'Que painéis críticos não devem usar dados da plataforma e sim planilhas locais',
          'Que o time de plataforma deve ser o dono de todo conjunto publicado, para evitar que dados sem dono cheguem aos painéis',
          'Que ele era só uma tabela publicada e não um produto de dados, pois faltavam dono, contrato e suporte'
        ], 'Produto de dados tem dono, contrato e ciclo de vida, o que permitiria avisar e gerenciar a mudança. Impedir mudanças é inviável, planilhas locais pioram governança e centralizar a posse reproduz o gargalo.'),
        fill('q4', 'Complete com o termo que designa conjunto de dados com dono, público, contrato e ciclo de vida (produto de ___).', `# um conjunto de dados com dono, contrato, suporte e ciclo de vida e um produto de ___`, ['dados'], 'Produto de dados é o conjunto tratado com a disciplina de um produto: dono, contrato, suporte e ciclo de vida.'),
        mcq('q5', 'A diretoria quer medir o valor da plataforma apenas pelo volume armazenado em terabytes. Qual é a objeção principal?', 'b', [
          'Volume não pode ser medido de forma confiável em plataformas de dados',
          'Volume mede custo e acúmulo, não uso nem resultado; é preciso combinar adoção, confiança e resultados de negócio',
          'O valor de dados só pode ser medido por estatísticas de mercado e relatórios externos, e não pelos dados da própria organização',
          'Volume é a única métrica válida, mas deveria ser medida em registros e não em terabytes'
        ], 'Mais dados armazenados não significa mais valor; adoção, qualidade e impacto se aproximam melhor do valor. Volume é mensurável, estatísticas de mercado não substituem a medição própria e registros têm o mesmo defeito dos terabytes.'),
        mcq('q6', 'Na simulação, o produto estoque_snapshot não tem consumidores. Qual é a ação mais responsável?', 'a', [
          'Avaliar a desativação, conferindo antes retenção obrigatória e dependências e comunicando um prazo',
          'Apagar imediatamente, pois dado sem uso não tem finalidade e mantê-lo só aumenta a conta de armazenamento',
          'Mantê-lo indefinidamente, pois o custo é pequeno comparado ao resto da plataforma',
          'Movê-lo para outro time sem avisar, para que o custo deixe de aparecer'
        ], 'Desativar o que não é usado reduz custo e superfície de risco, mas exige verificar obrigações de retenção e dependências escondidas, e avisar. Apagar de imediato pode violar retenção ou quebrar rotinas, manter indefinidamente acumula risco e esconder o custo não o resolve.'),
        mcq('q7', 'O clientes_360 tem custo alto por consulta e 4 incidentes, e contém muitos campos pessoais usados por poucos consumidores. Qual é a ação mais coerente?', 'c', [
          'Dobrar o orçamento do produto, pois o custo alto é prova de valor alto',
          'Liberar acesso a qualquer time, para que o custo por consumidor caia pelo aumento de uso',
          'Investir em qualidade e contrato e revisar o escopo para minimizar os dados pessoais ao que os consumidores realmente usam',
          'Ignorar os incidentes, pois o custo por consulta é o único sinal relevante'
        ], 'Custo, incidentes e dados pessoais em excesso apontam para melhorar qualidade, contrato e minimização. Custo alto não prova valor, ampliar acesso a dados pessoais sem finalidade aumenta o risco e incidentes são sinal relevante.'),
        fill('q8', 'Complete com o nome da autoavaliação por dimensões, com notas de 0 a 3 no código, usada para priorizar o que melhorar.', `# autoavaliacao de ___ por dimensao (nota de 0 a 3): aponta o ponto mais fraco para priorizar`, ['maturidade'], 'A avaliação de maturidade mede cada dimensão para escolher poucos pontos fracos a atacar por ciclo.')
      ]
    },
    {
      id: 'bda-38-recuperacao-de-desastres',
      title: 'Recuperação de desastres',
      goal: 'Definir RPO e RTO, distinguir backup de replicação, planejar replicação entre regiões, testes de restauração e backup de metadados e catálogo.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'RPO e RTO',
            'Desastre, em dados, é qualquer evento que torna a plataforma indisponível ou os dados incorretos: falha de região, erro operacional que apaga tabelas, corrupção, ransomware, perda de conta. Duas metas guiam o plano. RPO (objetivo de ponto de recuperação) é a QUANTIDADE DE DADOS que se aceita perder, medida em tempo: RPO de 1 hora significa que, na pior hipótese, perdem-se as últimas 1 hora de dados. RTO (objetivo de tempo de recuperação) é o TEMPO ATÉ VOLTAR a operar. Metas menores custam mais (replicação contínua, capacidade ociosa). Defina RPO e RTO POR SISTEMA a partir do impacto no negócio, não de forma uniforme: o relatório mensal tolera dias, o fluxo de pedidos talvez não. Erro comum: ter números no papel que ninguém mediu.'
          ),
          sl(
            'Backup e replicação não são a mesma coisa',
            'Replicação mantém uma cópia atualizada em outro lugar quase em tempo real; protege contra falha de hardware ou de região e dá RPO baixo. Backup é uma cópia PONTUAL e versionada, guardada separada; protege contra erro lógico: exclusão acidental, corrupção, ransomware, bug que gravou dado errado. A diferença crucial: a replicação copia o erro também. Se alguém apaga uma tabela, a réplica a apaga segundos depois. Só o backup (ou versões de tabela e time travel dentro do retention) permite VOLTAR NO TEMPO. Portanto são complementares: replicação para disponibilidade, backup para recuperação de erros. O código abaixo calcula o RPO de cada abordagem, estima o RTO de uma restauração e simula o apagamento acidental replicado (valores fictícios).',
            `# RPO / RTO com numeros ficticios
intervalo_backup_h = 24
intervalo_replicacao_s = 30
print(f'perda maxima com backup a cada {intervalo_backup_h} h: ate {intervalo_backup_h} h de dados (RPO ~ {intervalo_backup_h} h)')
print(f'perda maxima com replicacao assincrona (atraso {intervalo_replicacao_s} s): ate {intervalo_replicacao_s} s (RPO ~ {intervalo_replicacao_s} s)')

# RTO: tempo para restaurar = tamanho / vazao + passos manuais
tamanho_tb = 200
vazao_gb_s = 1.5
restauracao_h = tamanho_tb * 1000 / vazao_gb_s / 3600
manual_h = 2
print(f'restauracao de {tamanho_tb} TB a {vazao_gb_s} GB/s: {restauracao_h:.1f} h + {manual_h} h de passos = RTO real ~ {restauracao_h + manual_h:.1f} h')

# replicacao propaga erros; backup versionado permite voltar no tempo
estado = {'t0': 'ok', 't1': 'ok'}
replica = dict(estado)
estado['t2'] = 'APAGADO POR ENGANO'
replica['t2'] = estado['t2']          # a replicacao copia o erro
backups = {'ontem': dict(estado, t2='ok')}
print('replica:', replica['t2'], '| backup de ontem:', backups['ontem']['t2'])

# Saída real (executado nesta máquina):
# perda maxima com backup a cada 24 h: ate 24 h de dados (RPO ~ 24 h)
# perda maxima com replicacao assincrona (atraso 30 s): ate 30 s (RPO ~ 30 s)
# restauracao de 200 TB a 1.5 GB/s: 37.0 h + 2 h de passos = RTO real ~ 39.0 h
# replica: APAGADO POR ENGANO | backup de ontem: ok`
          ),
          sl(
            'Lendo a conta: o RTO real',
            'Na saída: com backup diário a perda pode chegar a 24 horas (RPO de 24 h); com replicação assíncrona de 30 s de atraso, a 30 segundos. Mas o RTO real surpreende: restaurar 200 TB a 1,5 GB/s leva 37 horas só de cópia, mais 2 horas de passos manuais, cerca de 39 horas. Quem prometeu RTO de 4 horas sem medir não cumpre. Opções para reduzir: restaurar só as tabelas críticas primeiro (prioridade por camada de importância), manter réplicas prontas (warm standby), restaurar em paralelo e treinar os passos para reduzir a parte manual. E a simulação final confirma o ponto principal: a réplica reproduziu o apagamento por engano, enquanto o backup de ontem ainda tinha o dado correto.'
          ),
          sl(
            'Replicação entre regiões e seus trade-offs',
            'Replicar entre regiões protege contra a perda de uma região inteira. Há dois modos: síncrona (a escrita só confirma após chegar às duas regiões: RPO zero, mas mais latência e dependência da outra região) e assíncrona (confirma antes e replica depois: baixa latência, mas RPO maior que zero). Em lagos de objetos, a replicação costuma ser assíncrona por política de bucket; verifique as garantias na documentação do produto. Estratégias de recuperação: ativo-passivo (a segunda região só assume em desastre; mais barato, RTO maior) e ativo-ativo (ambas servem tráfego; RTO baixo, mais caro e complexo, com conflitos a resolver; veja o curso de Computação Distribuída). Atenção à residência de dados e à segurança: a região de destino deve cumprir as mesmas regras, com criptografia e chaves próprias.'
          ),
          sl(
            'Testes de restauração',
            'Backup que nunca foi restaurado é uma esperança, não um backup. Testes mostram problemas que o papel esconde: arquivos corrompidos, chaves de criptografia ausentes (backup cifrado com chave que também foi perdida é inútil), permissões que faltam, dependências esquecidas, tempo real muito maior que o prometido. Prática: restaurar periodicamente uma amostra e validar integridade (contagens, somas de controle, consultas de reconciliação), medir o tempo e comparar com o RTO, e realizar exercícios de desastre (game days) com o runbook. Documente falhas e corrija. Atenção a dados pessoais: a restauração de backups antigos pode ressuscitar dados já eliminados por pedido de titular, então o processo precisa reaplicar as exclusões registradas, conforme a política de retenção definida com o jurídico.'
          ),
          sl(
            'Backup de metadados e do catálogo',
            'Dados sem metadados são arquivos sem sentido. Um lago recuperado sem o catálogo (definições de tabelas, esquemas, partições, estatísticas), sem o log de transações das tabelas, sem permissões, sem o código dos pipelines e sem as definições de orquestração demora semanas para ser reconstruído. Faça backup de tudo que descreve e opera os dados: catálogo, políticas de acesso, configuração de orquestração, código versionado, infraestrutura como código, esquemas de contratos e chaves de criptografia (com procedimento seguro de guarda e recuperação, sem expor segredos). Exercite a reconstrução de um ambiente do zero a partir desses artefatos. Erros comuns: fazer backup só dos arquivos de dados e esquecer o catálogo, e guardar os backups na mesma conta e região que os dados originais.'
          ),
          sl(
            'Plano e checklist',
            'Um plano mínimo de recuperação de desastres: classificar sistemas por criticidade; definir RPO e RTO de cada um; escolher a combinação de replicação e backup (inclusive backup isolado e imutável contra exclusão maliciosa, em conta e região separadas); proteger e testar as chaves; fazer backup de metadados; escrever e treinar runbooks; testar restaurações regularmente e medir; definir quem declara o desastre e quem comunica; e revisar após cada teste ou incidente. Lembre dos custos (lição de custos): metas mais rígidas aumentam gastos, então justifique cada uma. As ferramentas variam e as garantias devem ser conferidas na documentação do produto na versão em uso; o conceito estável é: meça, replique, faça backup versionado e TESTE.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um sistema faz backup completo a cada 24 horas e nada além disso. Qual é o RPO de pior caso?', 'd', [
          'Zero, pois o backup guarda os dados do sistema por definição',
          'O tempo que leva para restaurar o último backup, sem relação com as gravações',
          'Uma semana, pois o RPO é medido pelo ciclo de manutenção semanal',
          'Até 24 horas de dados, as gravadas desde o último backup'
        ], 'RPO mede quanto dado se aceita perder; com backup diário, o que foi gravado depois do último backup pode ser perdido. O tempo de restauração é o RTO e não há ciclo semanal envolvido.'),
        mcq('q2', 'Alguém executa por engano um comando que apaga uma tabela importante. A tabela está replicada em outra região com atraso de 30 segundos. O que ocorre e o que protege?', 'd', [
          'A réplica mantém a tabela intacta e basta redirecionar o tráfego para a outra região',
          'A réplica detecta o erro e interrompe a cópia, pois foi projetada para isso',
          'Nada precisa ser feito, pois replicação e backup são o mesmo mecanismo com nomes diferentes e já protegem do erro',
          'A réplica copia o apagamento; apenas um backup ou versionamento anterior ao erro permite recuperar'
        ], 'Replicação propaga o estado atual, inclusive o erro, em segundos. Redirecionar tráfego chegaria a uma tabela já apagada, a réplica não distingue erro de operação legítima e backup e replicação são mecanismos distintos, como mostra a simulação.'),
        mcq('q3', 'O plano promete RTO de 4 horas. Em um teste, restaurar 200 TB levou cerca de 39 horas. Qual é a ação mais adequada?', 'b', [
          'Manter o número de 4 horas, pois um teste isolado não reflete a realidade',
          'Rever a meta ou a arquitetura, restaurando por prioridade, mantendo réplica pronta ou paralelizando',
          'Reduzir o tamanho do backup para aparecer menor no relatório, mesmo perdendo dados importantes do negócio',
          'Substituir o teste por uma estimativa em planilha, que acerta'
        ], 'O teste revelou uma diferença entre meta e capacidade real; ou se muda a meta ou se muda o projeto. Ignorar o teste mantém uma promessa falsa, reduzir backup sacrifica dados e a estimativa sem teste é a origem do erro.'),
        fill('q4', 'Complete com a sigla da meta que define quanto dado se aceita perder, medido em tempo.', `# ___ = objetivo de ponto de recuperacao: quanto dado posso perder`, ['rpo'], 'RPO é o objetivo de ponto de recuperação; RTO é o de tempo de recuperação.'),
        mcq('q5', 'Uma empresa criptografa os backups com uma chave guardada apenas no mesmo ambiente que foi perdido no desastre. O que acontece na restauração?', 'd', [
          'Os backups são decifrados automaticamente pelo provedor, sem a chave original',
          'Os backups são restaurados normalmente, pois a criptografia é opcional na recuperação',
          'A restauração fica mais rápida, porque os dados cifrados ocupam menos espaço',
          'Os backups ficam ilegíveis, pois a chave também se perdeu, e nenhuma cópia pode ser aberta'
        ], 'Backup cifrado depende da chave, que precisa ter cópia segura em local separado e ser testada. Ninguém decifra sem ela, a recuperação não ignora a criptografia e o cifrado não reduz o tempo.'),
        mcq('q6', 'Após restaurar um backup de três meses atrás, a equipe nota que ele contém dados de titulares que já haviam solicitado eliminação. Qual lição de processo vale aqui?', 'b', [
          'Ignorar o fato, pois backups antigos não estão sujeitos às regras de privacidade',
          'Registrar as exclusões e reaplicá-las após qualquer restauração, conforme a política de retenção alinhada ao jurídico',
          'Evitar a restauração de backups, para impedir qualquer retorno de dados antigos',
          'Apagar os backups imediatamente para eliminar o risco, mesmo perdendo a capacidade de recuperação em caso de falha da região'
        ], 'É preciso reconciliar a restauração com as eliminações registradas. Backups não são isentos, evitar restaurar anula o propósito do backup e apagar todos elimina a recuperação de desastres.'),
        mcq('q7', 'Um lago foi restaurado com todos os arquivos de dados, mas sem o catálogo de tabelas, as permissões e as definições de orquestração. Qual é a consequência provável?', 'a', [
          'Reconstruir esquemas, partições, acessos e pipelines leva muito tempo, e o RTO real estoura',
          'Nenhuma, pois arquivos de dados contêm a informação necessária para reconstruir o ambiente',
          'O lago funciona melhor que antes, pois metadados antigos não são necessários',
          'A restauração falha se os arquivos estiverem em formato aberto'
        ], 'Os arquivos não carregam todo o contexto operacional (esquemas lógicos, permissões, dependências), e recriá-lo é lento. Metadados são necessários, e o formato aberto não é causa do problema.'),
        fill('q8', 'Complete com o termo que designa a prática de simular um desastre para treinar o plano e medir os tempos reais (em inglês, game ...).', `# exercicio de desastre: game ___`, ['day', 'days'], 'Game day é o exercício em que a equipe simula uma falha para validar o runbook, os tempos e os backups.')
      ]
    },
    {
      id: 'bda-39-evolucao-de-esquema-e-contratos',
      title: 'Evolução de esquema e contratos de dados',
      goal: 'Entender compatibilidade backward e forward, registro de esquemas, contratos de dados entre times, e como evitar quebras e planejar migrações.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Por que o esquema muda e o que quebra',
            'Esquema é a descrição da estrutura de um dado: campos, tipos, obrigatoriedade. Ele muda porque o negócio muda: novo campo, campo renomeado, tipo ajustado. O problema é que PRODUTORES (quem grava) e CONSUMIDORES (quem lê) evoluem em momentos diferentes. Se o produtor remove um campo que um consumidor lê, o pipeline do consumidor falha, ou pior, segue com valores nulos e calcula números errados sem avisar (quebra silenciosa). Em dados em escala o problema se agrava: arquivos antigos com o esquema antigo convivem com arquivos novos, e reprocessar petabytes para ajustar o formato é caro. Por isso mudanças de esquema precisam de regras explícitas, e não de acordos verbais.'
          ),
          sl(
            'Compatibilidade backward e forward',
            'Compatibilidade BACKWARD: um leitor com o esquema NOVO consegue ler dados escritos com o esquema ANTIGO (útil para atualizar consumidores primeiro e reler o histórico). Compatibilidade FORWARD: um leitor com o esquema ANTIGO consegue ler dados escritos com o esquema NOVO (útil quando o produtor muda antes dos consumidores). Full: as duas. Regras de bolso: adicionar campo OPCIONAL (ou com valor padrão) é compatível nos dois sentidos; adicionar campo OBRIGATÓRIO sem padrão quebra backward (dados antigos não têm o campo); remover campo obrigatório quebra forward (o leitor antigo espera o campo); mudar o tipo de um campo quebra os dois sentidos. Renomear equivale a remover um e adicionar outro: use uma fase com os dois nomes.'
          ),
          sl(
            'Simulação: um verificador de compatibilidade',
            'O código abaixo é uma simulação didática em Python puro: um verificador simples compara dois esquemas (campo para tipo, obrigatoriedade e valor padrão) nos dois sentidos. O conceito é o mesmo dos registros de esquema reais, que usam formatos como Avro, Protobuf ou JSON Schema e têm regras mais ricas; o sistema real é muito mais complexo. Veja o resultado dos quatro casos: adicionar opcional passa nos dois sentidos; obrigatório sem padrão falha em backward; remover obrigatório falha em forward; mudar o tipo falha nos dois.',
            `# esquema: campo -> (tipo, obrigatorio, valor_padrao)
v1 = {'id': ('int', True, None), 'valor': ('float', True, None), 'moeda': ('str', False, 'BRL')}

def compat_leitor_novo_dados_antigos(antigo, novo):
    """BACKWARD: leitor com esquema NOVO le dados escritos com esquema ANTIGO."""
    problemas = []
    for campo, (tipo, obrig, padrao) in novo.items():
        if campo not in antigo:
            if obrig and padrao is None:
                problemas.append(f'campo obrigatorio novo sem padrao: {campo}')
        elif antigo[campo][0] != tipo:
            problemas.append(f'tipo mudou em {campo}: {antigo[campo][0]} -> {tipo}')
    return problemas

def compat_leitor_antigo_dados_novos(antigo, novo):
    """FORWARD: leitor com esquema ANTIGO le dados escritos com esquema NOVO."""
    problemas = []
    for campo, (tipo, obrig, padrao) in antigo.items():
        if campo not in novo and obrig and padrao is None:
            problemas.append(f'campo obrigatorio removido: {campo}')
        elif campo in novo and novo[campo][0] != tipo:
            problemas.append(f'tipo mudou em {campo}: {tipo} -> {novo[campo][0]}')
    return problemas

casos = {
 'v2 adiciona opcional': {**v1, 'canal': ('str', False, 'web')},
 'v3 adiciona obrigatorio sem padrao': {**v1, 'cliente_id': ('int', True, None)},
 'v4 remove campo obrigatorio': {k: v for k, v in v1.items() if k != 'valor'},
 'v5 muda tipo de id': {**v1, 'id': ('str', True, None)},
}
for nome, novo in casos.items():
    print(nome)
    print('  backward:', compat_leitor_novo_dados_antigos(v1, novo) or 'ok')
    print('  forward :', compat_leitor_antigo_dados_novos(v1, novo) or 'ok')

# Saída real (executado nesta máquina):
# v2 adiciona opcional
#   backward: ok
#   forward : ok
# v3 adiciona obrigatorio sem padrao
#   backward: ['campo obrigatorio novo sem padrao: cliente_id']
#   forward : ok
# v4 remove campo obrigatorio
#   backward: ok
#   forward : ['campo obrigatorio removido: valor']
# v5 muda tipo de id
#   backward: ['tipo mudou em id: int -> str']
#   forward : ['tipo mudou em id: int -> str']`
          ),
          sl(
            'Registro de esquemas',
            'Um registro de esquemas (schema registry) é um serviço central que guarda as versões de cada esquema, atribui um identificador e VERIFICA a compatibilidade antes de aceitar uma nova versão, conforme um modo configurado (backward, forward, full ou nenhum). Mensagens ou arquivos carregam o identificador do esquema, e o leitor busca o esquema correspondente para interpretar os bytes. Benefícios: uma quebra é recusada na publicação, e não descoberta em produção; há histórico auditável de mudanças; e o formato binário fica compacto, pois o esquema não vai repetido em cada mensagem. Limite: o registro só verifica a estrutura, não o significado (um campo "valor" que mudou de reais para centavos mantém o tipo e quebra os números). Para isso servem contratos e testes semânticos.'
          ),
          sl(
            'Contratos de dados entre times',
            'Um contrato de dados é um acordo explícito e versionado entre o time produtor e os consumidores sobre um conjunto de dados: esquema, semântica de cada campo (unidade, fuso, valores possíveis), regras de qualidade (não nulo, faixas, unicidade), SLOs de frescor e completude, classificação de sensibilidade (campos com dados pessoais e como são protegidos), dono e canal de contato, e política de mudanças e de depreciação. O contrato é executável: testes automáticos validam os dados do produtor contra ele no pipeline, antes de publicar. Em arquiteturas descentralizadas (data mesh), é a base para que times autônomos confiem uns nos outros. Contrato sem verificação automática vira documento esquecido. Evite campos com dados pessoais além do necessário: o contrato é um bom lugar para exigir minimização.'
          ),
          sl(
            'Migração e depreciação sem quebra',
            'Quando a mudança é incompatível, o padrão seguro é EXPANDIR e DEPOIS CONTRAIR: (1) publicar a nova versão ao lado da antiga (novo campo ou nova versão da tabela), com dupla escrita se preciso; (2) avisar os consumidores com prazo e acompanhar quem ainda usa a versão antiga (através de logs de acesso); (3) migrar os consumidores; (4) só então descontinuar a antiga. Para o histórico, decida entre reescrever os dados antigos (caro, mas simples de ler), ler com regras de conversão (barato, mas complexo) ou manter versões lado a lado. Teste a migração em ambiente separado e tenha o caminho de volta. Erro comum: remover o campo antigo "porque ninguém usa" sem medir. Em tabelas com formatos modernos, a evolução de esquema segue regras do formato: confira a documentação do produto na versão em uso.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um produtor adiciona um campo obrigatório sem valor padrão ao esquema. Consumidores atualizados precisam reler o histórico gravado antes da mudança. Qual compatibilidade foi quebrada?', 'c', [
          'Forward, pois o leitor antigo não consegue ler o campo adicionado no esquema novo',
          'Nenhuma, pois adicionar campos é uma mudança compatível nos dois sentidos',
          'Backward, pois dados antigos não têm o campo que o leitor novo exige',
          'Ambas, porque qualquer alteração de esquema quebra os dois tipos de compatibilidade'
        ], 'O leitor novo exigiria um campo ausente nos dados antigos, o que caracteriza quebra backward (a saída do verificador mostra isso). Um leitor antigo simplesmente ignoraria o campo novo, e adicionar obrigatório sem padrão não é compatível nos dois sentidos.'),
        mcq('q2', 'Um time remove o campo valor, obrigatório, do esquema, e os consumidores ainda não foram atualizados. O que a regra de compatibilidade prevê?', 'b', [
          'Quebra backward: os leitores novos não conseguem abrir dados antigos',
          'Quebra forward: leitores com o esquema antigo esperam um campo que os novos dados não trazem',
          'Compatibilidade total, pois remover campos reduz o tamanho dos dados',
          'Nenhum efeito, pois consumidores ignoram campos obrigatórios ausentes automaticamente na leitura'
        ], 'Dados novos sem o campo e leitores antigos que o exigem caracterizam a quebra forward, como na saída do caso v4. Os leitores novos não exigem o campo; remover obrigatório não é neutro e consumidores não ignoram automaticamente a ausência.'),
        mcq('q3', 'O registro de esquemas aprovou a nova versão (mesmos tipos e campos), mas um campo valor passou de reais para centavos, e os painéis mostram números cem vezes maiores. Qual é a conclusão?', 'b', [
          'O registro de esquemas está com defeito e deveria ter bloqueado a mudança',
          'O registro valida estrutura, e não semântica; é preciso contrato com semântica e testes de dados',
          'A mudança de unidade é compatível, portanto os painéis estão corretos, e os números é que mudaram',
          'O problema só ocorre com campos numéricos e é resolvido trocando o tipo para texto'
        ], 'A estrutura permaneceu a mesma e a verificação passou; o erro está no significado do campo, que só contratos e testes semânticos cobrem. Não é defeito do registro, a unidade mudou sem aviso e trocar o tipo piora.'),
        fill('q4', 'Complete com o termo do acordo versionado entre produtor e consumidores com esquema, semântica, qualidade e SLOs.', `# ___ de dados: esquema + semantica + qualidade + SLOs + dono + politica de mudancas`, ['contrato'], 'Contrato de dados formaliza o que o produtor garante e o que o consumidor pode esperar.'),
        mcq('q5', 'O que significa dizer que adicionar um campo opcional com valor padrão é uma mudança compatível nos dois sentidos?', 'd', [
          'Os dados antigos precisam ser reescritos antes que qualquer consumidor consiga lê-los e o produtor deve pausar durante a reescrita',
          'Os leitores antigos passam a falhar até serem atualizados com o campo novo',
          'O produtor deve parar de gravar até que os consumidores confirmem a mudança',
          'Leitores novos leem dados antigos usando o padrão, e leitores antigos leem dados novos ignorando o campo extra'
        ], 'Com padrão, o leitor novo preenche o que falta; o leitor antigo não conhece o campo e o descarta. Não é necessária reescrita nem parada, e os leitores antigos não falham.'),
        mcq('q6', 'A equipe quer substituir o campo cliente_id (inteiro) por um identificador em texto. Qual plano reduz o risco de quebra?', 'b', [
          'Trocar o tipo na mesma versão e avisar no canal da equipe depois que o deploy terminar',
          'Publicar o novo campo ao lado do antigo, avisar com prazo, medir quem ainda usa e só então remover o antigo',
          'Remover o campo antigo imediatamente, pois os consumidores perceberão e se ajustarão por conta própria no mesmo dia',
          'Manter o tipo antigo por tempo indeterminado e congelar o esquema, evitando mudanças'
        ], 'Expandir e depois contrair, com medição de uso, permite migração gradual e volta. Trocar o tipo direto quebra os dois sentidos, remover de imediato causa falhas e congelar o esquema impede o negócio de evoluir.'),
        mcq('q7', 'Um contrato de dados inclui uma coluna com CPF de clientes, sem justificativa, só porque o time produtor tem o dado. Qual é a avaliação sob a ótica de privacidade?', 'd', [
          'Aceitável, pois o dado que o produtor possui deve ser entregue aos consumidores',
          'Irrelevante, pois campos de contrato não são considerados no tratamento de dados pessoais pela lei, só as tabelas finais',
          'Correta, desde que o campo seja renomeado para algo que não lembre um documento',
          'Deve ser questionada: o contrato é lugar de aplicar minimização e classificação, expondo só o necessário à finalidade'
        ], 'O contrato deve refletir finalidade e necessidade, e classificar campos sensíveis. Entregar tudo viola minimização, contrato faz parte do tratamento e renomear não muda o dado.'),
        fill('q8', 'Complete com o nome do serviço central que guarda versões de esquemas e verifica a compatibilidade antes de aceitar uma nova (em inglês, schema ...).', `# schema ___: guarda versoes e recusa mudancas incompativeis`, ['registry', 'registro'], 'O schema registry valida a compatibilidade na publicação, evitando descobrir quebras em produção.')
      ]
    },
    {
      id: 'bda-40-testes-avancados-de-dados',
      title: 'Testes avançados de dados',
      goal: 'Aplicar dados sintéticos, testes de propriedade, reconciliação origem-destino e testes de regressão em pipelines, com implementação executada.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'O que testar em um pipeline',
            'Testar dados é diferente de testar um programa: o código pode estar correto e o dado estar errado, e vice-versa. Camadas: testes de unidade (cada transformação isolada com entradas pequenas e conhecidas), testes de integração (o pipeline completo em um ambiente de teste), testes de DADOS em produção (regras de qualidade a cada carga: nulos, faixas, unicidade, volume) e testes de reconciliação (o destino reflete a origem). Erros comuns: testar só com exemplos felizes, usar uma cópia da produção com dados pessoais reais no ambiente de teste (risco de privacidade e de vazamento), e confiar em um teste manual feito uma vez. Pipelines mudam toda semana: sem testes automáticos, cada mudança é uma aposta.'
          ),
          sl(
            'Dados sintéticos',
            'Dados sintéticos são gerados artificialmente para testar sem expor pessoas reais. Vantagens: privacidade (nenhum titular real), controle (você cria os casos de borda: duplicatas, nulos, valores extremos, fusos diferentes), reprodutibilidade (com semente fixa o mesmo conjunto aparece sempre) e volume sob medida. Cuidados: o sintético precisa ter as propriedades que importam (distribuições, relações entre tabelas, proporção de problemas), senão os testes passam e a produção falha; e dados sintéticos gerados a partir de dados reais por modelos podem memorizar e vazar registros, então não os trate como automaticamente anônimos. Para testes de pipeline, o gerador simples com semente, como nos exemplos abaixo, costuma ser suficiente e seguro, com e-mails fictícios como usuario@example.com.'
          ),
          sl(
            'Testes de propriedade',
            'Em vez de escolher exemplos à mão, o teste de propriedade declara INVARIANTES que devem valer para QUALQUER entrada e as verifica com muitas entradas geradas: depois do pipeline, os identificadores são únicos; nenhum valor é negativo; rodar o pipeline duas vezes sobre a saída produz o mesmo resultado (idempotência); a soma por grupo é igual à soma total. Quando uma propriedade falha, o gerador mostra uma entrada que a quebra, e muitas vezes revela casos que ninguém imaginou. O código a seguir gera 200 conjuntos de pedidos fictícios com semente diferente, injeta duplicatas e verifica três invariantes. Depois faz a reconciliação origem-destino em SQLite e congela uma saída de referência para regressão.',
            `import random, sqlite3

def gera_pedidos(n, seed):
    rng = random.Random(seed)
    return [(i, f'cliente{rng.randint(1, 20)}@example.com', round(rng.uniform(5, 500), 2), rng.choice(['BRL', 'USD'])) for i in range(1, n + 1)]

def pipeline(pedidos):
    # transforma: remove duplicados por id, normaliza moeda, ignora valores <= 0
    vistos, saida = set(), []
    for pid, email, valor, moeda in pedidos:
        if pid in vistos or valor <= 0:
            continue
        vistos.add(pid)
        saida.append((pid, email, valor if moeda == 'BRL' else round(valor * 5, 2)))
    return saida

# teste de propriedade: para varias sementes, invariantes devem valer
for seed in range(200):
    dados = gera_pedidos(50, seed)
    dados = dados + dados[:5]  # duplicatas injetadas
    out = pipeline(dados)
    assert len({r[0] for r in out}) == len(out), 'ids unicos'
    assert all(r[2] > 0 for r in out), 'valores positivos'
    de_novo = [(a, b, c, 'BRL') for a, b, c in out]
    assert pipeline(de_novo) == out, 'idempotente'
print('200 execucoes: invariantes ok')

# reconciliacao origem x destino
con = sqlite3.connect(':memory:')
con.execute('CREATE TABLE origem (id INTEGER, valor REAL)')
con.execute('CREATE TABLE destino (id INTEGER, valor REAL)')
rows = [(i, float(i * 10)) for i in range(1, 101)]
con.executemany('INSERT INTO origem VALUES (?, ?)', rows)
con.executemany('INSERT INTO destino VALUES (?, ?)', [r for r in rows if r[0] != 37])  # perda
con.execute('UPDATE destino SET valor = valor + 1 WHERE id = 50')  # corrupcao
def resumo(t):
    return con.execute(f'SELECT COUNT(*), SUM(valor) FROM {t}').fetchone()
print('origem', resumo('origem'), 'destino', resumo('destino'))
faltam = con.execute('SELECT o.id FROM origem o LEFT JOIN destino d ON o.id = d.id WHERE d.id IS NULL').fetchall()
difer = con.execute('SELECT o.id, o.valor, d.valor FROM origem o JOIN destino d ON o.id = d.id WHERE o.valor <> d.valor').fetchall()
print('faltam no destino:', faltam, '| valores diferentes:', difer)

# regressao: saida de referencia congelada (golden)
golden = pipeline(gera_pedidos(5, 1))
print('golden:', golden[:2])

# Saída real (executado nesta máquina):
# 200 execucoes: invariantes ok
# origem (100, 50500.0) destino (99, 50131.0)
# faltam no destino: [(37,)] | valores diferentes: [(50, 500.0, 501.0)]
# golden: [(1, 'cliente5@example.com', 286.76), (2, 'cliente9@example.com', 316.85)]`
          ),
          sl(
            'Lendo o resultado: reconciliação',
            'A primeira linha da saída confirma que as três invariantes valeram em 200 execuções. Em seguida, a reconciliação: origem com 100 linhas e soma 50500, destino com 99 linhas e soma 50131. Contagem e soma de controle denunciam que algo diverge, e as consultas de diferença apontam o quê: a linha 37 não chegou (perda) e a linha 50 tem valor 501 em vez de 500 (corrupção). Reconciliação em níveis: contagem de linhas (barata, pega perda), soma ou hash por coluna e por partição (pega alteração), comparação linha a linha de amostras ou de partições suspeitas (cara, localiza). Execute após cada carga, e alerte. Atenção: a reconciliação deve usar agregados e identificadores, não copiar dados pessoais para relatórios.'
          ),
          sl(
            'Testes de regressão e saída de referência',
            'Regressão é quando uma mudança que não deveria alterar o resultado o altera. Técnica: guardar uma saída de REFERÊNCIA (golden) gerada por um conjunto de entrada fixo (sintético, com semente) e, a cada mudança, rodar de novo e comparar. Diferença esperada exige atualizar a referência de propósito, com revisão; diferença inesperada é um bug. Para saídas grandes compare resumos (contagem, soma, hash por partição) e uma amostra. Armadilhas: ordem não determinística das linhas (ordene antes de comparar), campos de horário gerados na hora (fixe o relógio no teste), números de ponto flutuante (compare com tolerância) e referências que ninguém revisa e viram "verdade" mesmo estando erradas. Versione a referência junto com o código.'
          ),
          sl(
            'Testes de qualidade em produção e pirâmide',
            'Em produção, executam-se regras sobre os dados reais a cada carga: não nulo em chaves, unicidade, valores dentro da faixa, chaves estrangeiras existentes, volume dentro do esperado (±X% da média) e frescor. Falhas graves bloqueiam a publicação (quarentena do lote), as leves geram alerta; resultados vão para métricas (veja a lição de SLO). Proporção sugerida: muitos testes de unidade rápidos, alguns de integração, e regras de dados contínuas. Por privacidade, os relatórios de falha devem trazer contagens e identificadores técnicos, nunca o conteúdo de dados pessoais. Documente cada regra com o motivo e o dono, e remova as que geram ruído sem ação: teste que ninguém olha é custo sem retorno.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma equipe copia a base de produção, com dados reais de clientes, para um ambiente de teste, porque os dados reais são mais realistas. Qual alternativa é a mais adequada?', 'a', [
          'Usar dados sintéticos com as propriedades relevantes e casos de borda, sem expor titulares reais',
          'Manter a cópia, mas só trocar o nome da coluna dos documentos nos arquivos',
          'Copiar apenas metade das linhas, pois isso reduz o risco o suficiente',
          'Manter a cópia integral e pedir que os testadores não compartilhem o conteúdo'
        ], 'Sintéticos controlados preservam privacidade e permitem criar casos de borda. Renomear coluna, reduzir pela metade e pedir discrição ainda mantêm dados pessoais reais em ambiente com controles mais frouxos.'),
        mcq('q2', 'Qual afirmação descreve melhor um teste de propriedade?', 'c', [
          'Compara a saída do pipeline com um único exemplo escolhido à mão pelo autor',
          'Mede o tempo de execução do pipeline em diferentes tamanhos de cluster',
          'Declara invariantes que devem valer para qualquer entrada e as verifica com muitas entradas geradas',
          'Verifica se o código-fonte do pipeline segue o guia de estilo da equipe'
        ], 'A essência é o invariante verificado em muitas entradas, como a idempotência da lição. Um exemplo único é teste por exemplo, tempo é medição de desempenho e estilo é análise estática.'),
        mcq('q3', 'Na reconciliação da lição, a origem tinha 100 linhas e o destino 99, e a soma divergia em 369. Por que é útil comparar também as consultas de diferença, além de contagem e soma?', 'a', [
          'Para localizar quais linhas faltam ou diferem, já que contagem e soma só indicam que algo está errado',
          'Para copiar os dados pessoais da origem para um relatório de diferenças',
          'Porque a contagem e a soma não detectam divergência alguma nos dados',
          'Para substituir a necessidade de executar a reconciliação a cada carga'
        ], 'Contagem e soma são o alarme barato; a consulta de diferença identifica o que falhou (linha 37 ausente e linha 50 alterada). Copiar dados pessoais é desnecessário, os agregados detectam sim divergências e a reconciliação segue sendo necessária a cada carga.'),
        fill('q4', 'Complete com o nome da propriedade que garante que rodar o pipeline mais de uma vez sobre os mesmos dados dá o mesmo resultado.', `assert pipeline(pipeline(x)) == pipeline(x)   # propriedade: ___`, ['idempotencia', 'idempotência', 'idempotente'], 'Idempotência permite reexecutar sem duplicar nem alterar o resultado, essencial para recuperação e reprocessamento.'),
        mcq('q5', 'Um teste de regressão compara a saída do pipeline com uma referência, mas falha aleatoriamente: os mesmos dados, em ordens diferentes de linhas. Qual correção é adequada?', 'a', [
          'Ordenar as linhas por uma chave determinística antes de comparar, ou comparar como conjuntos',
          'Aumentar a tolerância do teste até ele deixar de falhar, sem investigar a causa',
          'Remover o teste, pois testes de regressão não funcionam com dados tabulares',
          'Rodar o teste várias vezes e aceitar se passar em pelo menos uma das tentativas'
        ], 'A causa é ordem não determinística, resolvida ordenando ou comparando como conjunto. Afrouxar sem investigar esconde bugs, remover perde a proteção e repetir até passar torna o teste inútil.'),
        mcq('q6', 'Depois de um ajuste intencional na regra de moeda, o teste de regressão passa a falhar. Qual conduta é a correta?', 'b', [
          'Apagar o teste para o build voltar a passar',
          'Verificar que a diferença é a esperada, atualizar a referência de propósito e submetê-la à revisão',
          'Atualizar a referência automaticamente em cada execução, sem ninguém olhar',
          'Ignorar a falha, pois mudanças intencionais não devem ser verificadas'
        ], 'Mudança intencional exige atualização consciente e revisada da referência. Apagar elimina a proteção, atualizar sem olhar transforma o teste em eco da saída atual e ignorar deixa passar mudanças não previstas.'),
        mcq('q7', 'Em produção, uma regra detecta que o volume da carga de hoje é 30% menor que a média, mas o job terminou com sucesso. Qual ação é a mais coerente?', 'b', [
          'Publicar normalmente, pois o job concluiu e o status é o único critério de qualidade',
          'Quarentenar ou sinalizar o lote e investigar, pois sucesso do job não garante completude',
          'Descartar silenciosamente o lote para que a tabela mantenha valores normais',
          'Duplicar o lote do dia anterior para compensar a diferença de volume'
        ], 'Variações grandes de volume podem indicar perda de dados na origem ou no caminho. Status verde não mede completude, descartar apaga evidência e duplicar fabrica dados.'),
        fill('q8', 'Complete com o nome do conjunto de dados gerado artificialmente, sem titulares reais, para testar pipelines.', `dados_de_teste = gerar_dados___(seed=42)   # dados gerados artificialmente`, ['sinteticos', 'sintéticos', 'sintetico', 'sintético'], 'Dados sintéticos permitem testes reproduzíveis e com casos de borda sem expor pessoas reais.')
      ]
    },
    {
      id: 'bda-41-iot-e-edge',
      title: 'IoT e edge',
      goal: 'Projetar ingestão na borda com pré-agregação, buffer para conectividade intermitente, deduplicação, segurança de dispositivos e privacidade de sensores.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'O desafio da borda',
            'Em IoT (internet das coisas), milhares ou milhões de dispositivos (sensores, medidores, veículos, câmeras) geram dados continuamente. A borda (edge) é a camada próxima de onde o dado nasce: o próprio dispositivo ou um gateway local. Restrições que mudam o projeto: banda limitada e cara (não dá para enviar tudo bruto), conectividade intermitente (rede cai), energia e processamento reduzidos, relógios imprecisos e dispositivos fisicamente acessíveis (podem ser roubados ou adulterados). Por isso a borda faz parte da arquitetura de dados: decide-se o que processar localmente, o que enviar, quando e com qual garantia de entrega. Lembre-se do que já viu sobre ingestão em streaming e janelas: aqui elas se aplicam em condições mais hostis.'
          ),
          sl(
            'Pré-agregação na borda',
            'Em vez de enviar cada leitura, o gateway resume por JANELA de tempo: contagem, mínimo, máximo, média e, se útil, algum percentil aproximado. Isso reduz volume e custo e economiza banda e energia. O preço é perder detalhe: depois de agregar não é possível recuperar leituras individuais. Por isso escolha estatísticas que preservem o que importa: o máximo e o mínimo preservam o pico que a média esconderia. Mantenha leituras brutas por pouco tempo no dispositivo, se houver espaço, para investigar alarmes. Em casos críticos, envie imediatamente (e sem agregar) eventos como alarme de temperatura. O código desta lição, abaixo, é uma simulação didática em Python puro com sensor fictício: o conceito é o mesmo, o sistema real é muito mais complexo.',
            `import random, json

rng = random.Random(3)
# leituras fictícias de um sensor: 1 por segundo durante 60 s
leituras = [(t, round(20 + rng.uniform(-0.5, 0.5) + (5 if 30 <= t < 33 else 0), 2)) for t in range(60)]

def pre_agrega(janela):
    vs = [v for _, v in janela]
    return {'t0': janela[0][0], 'n': len(vs), 'min': min(vs), 'max': max(vs), 'media': round(sum(vs) / len(vs), 2)}

# janelas de 10 s
resumos = [pre_agrega(leituras[i:i + 10]) for i in range(0, 60, 10)]
bruto = len(json.dumps(leituras))
agreg = len(json.dumps(resumos))
print('bytes bruto:', bruto, '| bytes agregado:', agreg)
print('janela do pico:', resumos[3])

# conectividade intermitente: buffer local com envio em lote e ids para deduplicar
class Borda:
    def __init__(self):
        self.buffer, self.proximo_id = [], 0
    def coleta(self, r):
        r = dict(r, msg_id=f'dev01-{self.proximo_id}')
        self.proximo_id += 1
        self.buffer.append(r)
    def sincroniza(self, online, nuvem):
        if not online:
            return 0
        for r in self.buffer:
            nuvem.append(r)  # pode reenviar se a confirmacao se perder
        n = len(self.buffer)
        self.buffer = []
        return n

nuvem = []
b = Borda()
for i, r in enumerate(resumos):
    b.coleta(r)
    print(f'janela {i}: online={i in (2, 5)} enviados={b.sincroniza(i in (2, 5), nuvem)} no_buffer={len(b.buffer)}')
# reenvio por confirmacao perdida
nuvem.extend(nuvem[:2])
unicos = {r['msg_id']: r for r in nuvem}
print('recebidos:', len(nuvem), '| apos dedup por msg_id:', len(unicos))

# Saída real (executado nesta máquina):
# bytes bruto: 762 | bytes agregado: 386
# janela do pico: {'t0': 30, 'n': 10, 'min': 19.6, 'max': 25.42, 'media': 21.55}
# janela 0: online=False enviados=0 no_buffer=1
# janela 1: online=False enviados=0 no_buffer=2
# janela 2: online=True enviados=3 no_buffer=0
# janela 3: online=False enviados=0 no_buffer=1
# janela 4: online=False enviados=0 no_buffer=2
# janela 5: online=True enviados=3 no_buffer=0
# recebidos: 8 | apos dedup por msg_id: 6`
          ),
          sl(
            'Lendo a simulação',
            'Na saída: o JSON bruto de 60 leituras tem 762 bytes e as seis janelas agregadas, 386 bytes: cerca de metade, e a proporção melhora com janelas maiores ou leituras mais frequentes. A janela que contém o pico (t0 = 30) preserva max = 25,42 mesmo com média de apenas 21,55: mínimo e máximo evitam que a anomalia desapareça na média. Quanto à conectividade: a borda coletou janelas com a rede caída (online = False), acumulou no buffer local (1, depois 2 itens) e, ao voltar a rede, enviou três itens de uma vez. É o padrão armazena-e-encaminha (store and forward). Cuidado com o tamanho do buffer: se a falta de rede durar mais que a capacidade, é preciso decidir o que descartar, e documentar essa decisão.'
          ),
          sl(
            'Entrega com repetição e deduplicação',
            'Quando a confirmação de recebimento se perde, a borda reenvia, e o destino recebe a mesma leitura duas vezes. A solução é identificar cada mensagem de forma única e estável na ORIGEM (por exemplo, dispositivo e contador sequencial, como dev01-3) e deduplicar no destino por esse identificador. Na simulação, o destino recebeu 8 mensagens por causa de 2 reenvios, e após a deduplicação ficaram 6 únicas. Isso é entrega pelo menos uma vez somada a processamento idempotente, que simula o efeito de exatamente uma vez (veja a lição sobre exactly-once). Outros cuidados: relógios de dispositivos desalinhados (registre o horário do evento e o da chegada, e trate atrasos com marca d água), e dados chegando fora de ordem após uma longa desconexão.'
          ),
          sl(
            'Segurança de dispositivos',
            'Dispositivos de IoT costumam ser o elo mais fraco. Defesas, em visão defensiva: identidade única por dispositivo (credencial individual, nunca a mesma senha em todos), provisionamento seguro e rotação de credenciais; comunicação criptografada com autenticação mútua; atualização de firmware assinada e possível em campo, pois dispositivos sem atualização acumulam falhas conhecidas; privilégio mínimo no destino (cada dispositivo só publica no seu próprio tópico ou caminho); detecção de comportamento anômalo (um sensor que passa a enviar volume absurdo); e revogação de um dispositivo comprometido sem afetar os demais. Considere a segurança física: dados sensíveis em repouso no dispositivo devem ser cifrados, e credenciais não devem ficar em texto claro. Segredos sempre como placeholders, como <CHAVE>, nos exemplos e nunca no código do firmware versionado.'
          ),
          sl(
            'Privacidade de sensores',
            'Sensores podem revelar muito sobre pessoas, mesmo sem identificá-las diretamente: o consumo de energia de uma casa por hora mostra quando a pessoa acorda, sai e dorme; a localização de um veículo mostra rotinas; uma câmera ou microfone captura imagens e vozes. Dado de IoT associado a uma pessoa identificável é dado pessoal, e a LGPD, em visão geral, exige finalidade, necessidade e segurança. Práticas: minimizar (coletar a menor granularidade que a finalidade exige), AGREGAR NA BORDA (enviar totais por hora em vez de leituras por segundo reduz tanto o volume quanto a exposição), processar localmente quando possível (reconhecer o evento no dispositivo e enviar só o resultado, e não o áudio ou a imagem), pseudonimizar identificadores (sem esquecer que não é anonimizar), definir retenção curta e informar os titulares com transparência. Confirme as obrigações com o jurídico e o encarregado de dados.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um gateway agrega leituras de temperatura em janelas de 10 s guardando apenas a média. Durante a janela do pico, a média ficou em 21,5 °C enquanto um pico de 25,4 °C ocorreu. Qual melhoria preserva a informação do pico?', 'a', [
          'Enviar também mínimo e máximo por janela, além da média',
          'Aumentar o tamanho da janela para 10 minutos, o que suaviza ainda mais a média',
          'Descartar as janelas cuja média esteja dentro do normal',
          'Substituir a média por um valor constante para economizar banda'
        ], 'Máximo e mínimo mostram extremos que a média dilui, como na simulação. Janelas maiores escondem ainda mais, descartar por média perde exatamente os picos mascarados, e valor constante apaga a informação.'),
        mcq('q2', 'Um dispositivo ficou sem rede por duas horas e, ao reconectar, enviou o conteúdo do buffer. Qual padrão está em uso?', 'd', [
          'Replicação síncrona, na qual a leitura só existe depois de confirmada pelo servidor central',
          'Compressão colunar, em que o dispositivo reorganiza os dados em colunas antes do envio',
          'Particionamento por chave, em que o dispositivo escolhe o servidor de destino pelo hash',
          'Armazena-e-encaminha (store and forward), com buffer local e envio em lote ao voltar a conexão'
        ], 'Acumular localmente e enviar depois é o armazena-e-encaminha. Replicação síncrona exigiria rede, e compressão colunar e particionamento são outros temas.'),
        mcq('q3', 'Na simulação, o destino recebeu 8 mensagens, mas apenas 6 eram distintas, pois houve reenvios após confirmações perdidas. O que resolve a duplicidade?', 'c', [
          'Remover a confirmação de recebimento, para que a borda não reenvie',
          'Aumentar o buffer da borda para que nenhuma mensagem seja reenviada',
          'Identificador único e estável por mensagem na origem, usado para deduplicar no destino',
          'Descartar mensagens com o mesmo horário, pois o horário identifica a leitura'
        ], 'Reenvio é inevitável para não perder dados; a deduplicação por id estável torna o processamento idempotente. Sem confirmação a perda aumenta, buffer maior não evita reenvio e horários iguais podem ser leituras distintas.'),
        fill('q4', 'Complete com o nome do componente local, perto dos sensores, que agrega e encaminha os dados para a nuvem.', `sensores --> ___ (borda) --> nuvem   # agrega, guarda em buffer e encaminha`, ['gateway'], 'O gateway fica na borda, concentra dispositivos, pré-agrega, faz buffer e envia os dados quando possível.'),
        mcq('q5', 'Um fabricante usa a mesma senha em todos os dispositivos de uma linha, embutida no firmware. Qual é o risco central?', 'c', [
          'O firmware fica maior e consome mais memória, mas não há risco de segurança',
          'A senha igual facilita a auditoria, pois os dispositivos se identificam do mesmo modo',
          'Comprometer um dispositivo expõe a credencial de todos, e não há como revogar um sem afetar os outros',
          'Sem risco, pois a senha embutida no firmware é inacessível a qualquer pessoa'
        ], 'Credencial compartilhada amplia o raio de impacto e impede revogação individual; firmware pode ser extraído de dispositivos fisicamente acessíveis. A senha igual piora a auditoria, e o tamanho é irrelevante.'),
        mcq('q6', 'Medidores de energia enviam leituras por segundo associadas a endereços residenciais. Qual abordagem de privacidade é a mais coerente com a finalidade de faturar por hora?', 'a', [
          'Agregar por hora na borda e minimizar identificadores, enviando só o que a finalidade exige',
          'Enviar leituras por segundo e agregar depois, pois mais detalhe é melhor',
          'Anonimizar trocando o endereço por um número, mantendo o restante igual',
          'Guardar leituras por tempo indeterminado, porque o consumo de energia não é dado pessoal'
        ], 'Agregar na borda reduz a exposição de rotinas e o volume. Detalhe a mais viola a necessidade, trocar endereço por número é pseudonimização e o consumo ligado a pessoa identificável pode ser dado pessoal.'),
        mcq('q7', 'Um sensor passa a enviar milhares de vezes o volume habitual de mensagens. Qual controle de plataforma deve atuar?', 'b', [
          'Dispensar controles, pois o dado de sensores é confiável por definição e deve ser aceito integralmente',
          'Detecção de comportamento anômalo, com limite por dispositivo e possibilidade de revogar sua credencial',
          'Aumentar o limite do destino para absorver qualquer volume sem alerta',
          'Desligar a autenticação dos dispositivos para que as mensagens sejam aceitas mais rápido'
        ], 'Volume anormal pode indicar defeito ou comprometimento e deve acionar limites e revogação. Dados de dispositivos não são confiáveis por definição, absorver sem alerta ignora o sinal e desligar autenticação amplia o risco.'),
        fill('q8', 'Complete com o termo (em inglês, abreviado como edge) que designa a camada próxima de onde o dado é gerado, antes da nuvem.', `# processamento na ___: perto de onde o dado nasce (dispositivo ou gateway)`, ['borda', 'edge'], 'Borda (edge) é a camada local que pode filtrar, agregar e proteger dados antes do envio.')
      ]
    },
    {
      id: 'bda-42-projeto-de-plataforma-capstone',
      title: 'Projeto de plataforma (capstone)',
      goal: 'Desenhar uma plataforma de dados ponta a ponta para um caso fictício, justificando escolhas, trade-offs, riscos, segurança, custos e plano de evolução.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'O caso e o método',
            'Caso fictício: a rede de varejo MercadoNorte, com 300 lojas, quer unificar dados de vendas, estoque e fidelidade para relatórios diários, previsão de demanda e uma central de atendimento. Método em seis passos: (1) requisitos funcionais e NÃO funcionais (frescor, volume, disponibilidade, privacidade); (2) estimativa de capacidade com premissas explícitas; (3) alternativas de arquitetura com prós e contras; (4) escolhas justificadas e seus trade-offs; (5) riscos, segurança e conformidade; (6) custos e plano de evolução. Princípio: o produto não é a decisão; a decisão nasce dos requisitos. Nada nesta lição é verdade absoluta, e as ferramentas citadas são exemplos de categorias que mudam com o tempo.'
          ),
          sl(
            'Requisitos e estimativa de capacidade',
            'Requisitos do caso: relatórios de vendas com frescor de até 1 hora; previsão de demanda diária; consulta de estoque por loja em até 15 minutos de defasagem; dados de fidelidade com dados pessoais (nome, contato, histórico de compras) sujeitos à LGPD; retenção de vendas por 2 anos (a validar com o jurídico); equipe pequena. A conta abaixo usa PREMISSAS explícitas e é feita pelo código: eventos por loja, tamanho médio, compressão e pico. O resultado surpreende: cerca de 1,1 TB retidos em dois anos e vazão média de 139 eventos por segundo. Isso muda o projeto: o volume cabe em um warehouse em nuvem ou em um banco analítico simples, e uma plataforma de big data distribuída seria complexidade sem necessidade. Dimensionar de verdade evita o excesso de engenharia.',
            `# Caso FICTICIO: rede "MercadoNorte" com 300 lojas. Premissas explicitas, para revisar e questionar.
lojas = 300
eventos_por_loja_dia = 40_000
bytes_por_evento = 600          # JSON bruto
compressao = 5                  # premissa: colunar comprimido ~5x menor
retencao_dias = 730             # 2 anos (premissa de negocio, validar com o juridico)
quente_dias = 30

eventos_dia = lojas * eventos_por_loja_dia
bruto_dia_gb = eventos_dia * bytes_por_evento / 1e9
comprimido_dia_gb = bruto_dia_gb / compressao
total_tb = comprimido_dia_gb * retencao_dias / 1000
quente_tb = comprimido_dia_gb * quente_dias / 1000
vazao_media = eventos_dia / 86400
pico = vazao_media * 4          # premissa: pico = 4x a media

print(f'eventos/dia: {eventos_dia:,}')
print(f'bruto/dia: {bruto_dia_gb:.1f} GB | comprimido/dia: {comprimido_dia_gb:.2f} GB')
print(f'total retido ({retencao_dias} dias): {total_tb:.1f} TB | camada quente ({quente_dias} dias): {quente_tb:.2f} TB')
print(f'vazao media: {vazao_media:.0f} eventos/s | pico projetado: {pico:.0f} eventos/s')

# checklist de revisao: itens obrigatorios que faltam no desenho
desenho = {'requisitos': True, 'lgpd_base_legal': True, 'retencao': True, 'dr_rpo_rto': False, 'observabilidade': True,
           'custos': True, 'plano_de_evolucao': False, 'teste_de_restauracao': False}
faltam = [k for k, v in desenho.items() if not v]
print('itens faltando na revisao:', faltam)

# Saída real (executado nesta máquina):
# eventos/dia: 12,000,000
# bruto/dia: 7.2 GB | comprimido/dia: 1.44 GB
# total retido (730 dias): 1.1 TB | camada quente (30 dias): 0.04 TB
# vazao media: 139 eventos/s | pico projetado: 556 eventos/s
# itens faltando na revisao: ['dr_rpo_rto', 'plano_de_evolucao', 'teste_de_restauracao']`
          ),
          sl(
            'Arquitetura e trade-offs',
            'Proposta de arquitetura em camadas, em categorias e não em produtos: ingestão de eventos das lojas por um barramento de mensagens (ou carga em lotes frequentes, dada a vazão baixa); armazenamento bruto em armazenamento de objetos em formato aberto colunar; camada tratada em tabelas com esquema versionado (contratos de dados); consumo por um data warehouse em nuvem ou motor SQL; orquestração de pipelines com testes de dados; catálogo e linhagem. Trade-offs a discutir: lote frequente (mais simples) contra streaming (menor latência, mais operação): o requisito de 1 hora aceita lote; lago mais warehouse contra só warehouse: pela escala e por dados de IA futuros, manter o bruto em formato aberto preserva opções; gerenciado contra autogerenciado: equipe pequena favorece o gerenciado, com o custo de lock-in mitigado pelo formato aberto. Registre cada decisão com o motivo e as alternativas descartadas.'
          ),
          sl(
            'Segurança, privacidade e conformidade no desenho',
            'Aplique tudo o que o curso mostrou. Minimização: a previsão de demanda não precisa de nome nem contato, então trabalha em dados sem identificação direta. Classificação e mascaramento: colunas pessoais marcadas e mascaradas para a maioria dos papéis; pseudonimização com HMAC e chave em KMS (lembrando que pseudonimizar não é anonimizar). Privilégio mínimo e segregação de ambientes; segredos em cofre; criptografia em trânsito e em repouso; auditoria sem conteúdo pessoal. Retenção executável por partições de data, com plano para atender pedidos de titulares em arquivos imutáveis (tabelas pessoais separadas, crypto-shredding quando cabível) e backups. Residência: regiões definidas com o jurídico. RIPD para o tratamento de fidelidade. Ressalva: a LGPD é citada em visão geral e o desenho deve ser validado pelo jurídico e pelo encarregado de dados.'
          ),
          sl(
            'Confiabilidade, custos e riscos',
            'Confiabilidade: SLOs de frescor (relatórios em até 1 hora em 99% das medições) e de completude, com alertas e runbooks; DR com RPO e RTO por sistema (relatórios toleram mais, o estoque menos), backups versionados em outra conta e região, backup do catálogo e dos metadados, e teste de restauração periódico. Custos: tiering por idade (30 dias na camada quente pela estimativa), compactação, desligamento de ambientes ociosos, tags por equipe e orçamento com alertas. Registro de riscos (probabilidade, impacto, mitigação, dono): contrato de dados quebrado por uma loja, atraso da carga no horário de pico, vazamento por permissão ampla, custo fora do previsto, dependência de uma única pessoa que conhece o pipeline. Cada risco recebe uma ação e um responsável, e a lista é revisada com regularidade.'
          ),
          sl(
            'Plano de evolução e checklist de revisão',
            'Evolução em fases: fase 1, ingestão e relatórios com governança mínima; fase 2, qualidade automatizada, catálogo e contratos; fase 3, previsão de demanda e uso de dados para ML com monitoramento; fase 4, otimização de custos e, se o volume justificar, streaming. Cada fase tem critérios de saída mensuráveis. Checklist de revisão de arquitetura: os requisitos estão escritos e priorizados? A capacidade foi estimada com premissas visíveis? Há alternativas e trade-offs registrados? Dados pessoais estão classificados, minimizados e protegidos? Retenção, residência e descarte são executáveis? SLOs, alertas e runbooks existem? Há DR com RPO e RTO testados? Custos são visíveis e atribuídos? Há plano de saída e formato aberto? Como se evolui sem reescrever? O código da lição conta itens faltantes: três lacunas encontradas (DR, plano de evolução e teste de restauração) significam que o desenho ainda não está pronto para aprovação.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Na estimativa da lição, o volume retido em dois anos é de cerca de 1,1 TB e a vazão média, 139 eventos por segundo. Qual conclusão de projeto é a mais coerente?', 'b', [
          'É obrigatório um cluster de processamento distribuído, pois qualquer projeto de dados exige um',
          'Uma plataforma distribuída complexa seria excesso de engenharia; um warehouse ou motor SQL simples tende a bastar',
          'Deve-se descartar a estimativa, pois estimativas com premissas não ajudam o desenho',
          'O projeto precisa de streaming com latência de milissegundos para atender a esse volume'
        ], 'O dimensionamento mostra que o volume é modesto, então simplicidade é uma qualidade. Distribuição não é obrigatória, estimativas com premissas visíveis são úteis e a vazão baixa não exige streaming de milissegundos.'),
        mcq('q2', 'O requisito de frescor de relatórios é de 1 hora. Qual escolha de ingestão o justifica melhor?', 'c', [
          'Streaming, pois menor latência é melhor mesmo quando o requisito não pede',
          'Cargas semanais, pois o custo é menor e o atraso não é um requisito relevante',
          'Cargas em lotes frequentes, mais simples de operar, já que o requisito aceita o atraso',
          'Entrada manual de planilhas em cada loja, pois dispensa infraestrutura de ingestão'
        ], 'A solução mais simples que atende o requisito tende a ser a melhor, e lote frequente cumpre 1 hora. Streaming sem necessidade aumenta a operação, carga semanal viola o frescor e entrada manual não escala e gera erros.'),
        mcq('q3', 'A previsão de demanda usa vendas por produto e loja. A equipe cogita incluir nome e contato dos clientes de fidelidade no mesmo conjunto. Qual é a decisão mais coerente?', 'a', [
          'Não incluir: a finalidade não exige identificação, e minimização reduz o risco',
          'Incluir, pois mais dados melhoram a previsão de qualquer modelo',
          'Incluir e aplicar mascaramento só na tela do relatório final',
          'Incluir porque a base legal de fidelidade vale automaticamente para qualquer outra finalidade'
        ], 'Necessidade e finalidade orientam a coleta; sem benefício claro, o dado pessoal fica de fora. Mais dados nem sempre melhoram, mascarar só na tela deixa o dado exposto nos pipelines e a base legal não migra automaticamente para novas finalidades.'),
        fill('q4', 'Complete com o nome do documento (sigla) que descreve o tratamento de fidelidade, seus riscos para os titulares e as mitigações.', `# documento de impacto para o programa de fidelidade: ___`, ['ripd', 'dpia'], 'RIPD é o relatório de impacto à proteção de dados, em visão geral indicado para tratamentos de maior risco.'),
        mcq('q5', 'Na revisão do desenho, o checklist indica que faltam DR com RPO e RTO, plano de evolução e teste de restauração. Qual é a decisão adequada?', 'd', [
          'Aprovar o desenho, pois lacunas de DR e de evolução podem ser tratadas depois do primeiro incidente',
          'Descartar o projeto, pois qualquer lacuna no checklist inviabiliza a plataforma',
          'Aprovar, pois o checklist é opcional e os itens ausentes não afetam o risco',
          'Aprovar só após completar essas lacunas, pois sem elas a recuperação e a evolução não estão garantidas'
        ], 'As lacunas atingem a continuidade e devem ser resolvidas antes da aprovação, não depois do incidente. Descartar tudo é exagero, e o checklist existe para expor riscos que de fato afetam a operação.'),
        mcq('q6', 'A equipe é pequena e o requisito de frescor é moderado. Qual critério ajuda a decidir entre serviço gerenciado e autogerenciado, mitigando lock-in?', 'b', [
          'Autogerenciar tudo, pois equipes pequenas operam melhor sistemas complexos que serviços prontos',
          'Favorecer gerenciado para reduzir a operação, mantendo formato aberto e SQL padrão para facilitar uma saída futura',
          'Adotar gerenciado e proprietário nas camadas, ignorando o custo de saída',
          'Escolher o produto mais citado em notícias, pois a popularidade garante a adequação'
        ], 'Operação limitada pesa a favor do gerenciado, e formatos abertos limitam o custo de sair. Autogerenciar sobrecarrega a equipe, ignorar a saída cria lock-in sem decisão e popularidade não substitui requisitos.'),
        mcq('q7', 'Qual é a melhor forma de registrar uma decisão de arquitetura para que seja revisável no futuro?', 'd', [
          'Anotar o nome do produto escolhido, pois o motivo é evidente para todos',
          'Manter a decisão na memória da pessoa mais experiente da equipe',
          'Registrar as vantagens da opção escolhida e omitir os trade-offs',
          'Registrar contexto, alternativas consideradas, decisão, motivo e consequências'
        ], 'Contexto, alternativas e consequências permitem reavaliar quando o cenário muda. Só o nome perde o porquê, a memória de uma pessoa é um risco e omitir trade-offs distorce a decisão.'),
        fill('q8', 'Complete com o termo do desenho em que a capacidade é estimada com suposições escritas e visíveis, que podem ser questionadas e revisadas.', `# estimativa de capacidade: toda conta parte de ___ explicitas (volume, compressao, pico)`, ['premissas', 'premissa'], 'Premissas explícitas tornam a estimativa auditável e revisável quando a realidade diverge.')
      ]
    },
  ]
};

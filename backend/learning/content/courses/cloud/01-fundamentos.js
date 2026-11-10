// Módulo "Fundamentos de Computação em Nuvem" — nível iniciante, parte A (lições 1 a 14).
// Curso técnico e de arquitetura: como os serviços de nuvem funcionam por dentro. Exemplos de código são
// simulações didáticas em Python puro (biblioteca padrão), executadas de verdade; comandos de provedor
// ou de acesso remoto aparecem como "ilustrativo, não executado aqui". Nenhum dado pessoal real (tudo
// fictício, IPs de documentação, segredos sempre <placeholder>), nenhuma marca, versão, preço real ou
// estatística: custos só em unidades fictícias. LGPD só em visão geral, sem substituir orientação jurídica.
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
  id: 'fundamentos-cloud',
  levelKey: 'beginner',
  order: 1,
  title: 'Fundamentos de Computação em Nuvem',
  subtitle: 'Do pedido ao recurso, regiões, servidores virtuais, redes e firewalls, e os três tipos de armazenamento com durabilidade e ciclo de vida',
  accent: '#65a30d',
  lessons: [
    {
      id: 'ccb-01-o-que-acontece-quando-voce-pede-um-servico',
      title: 'O que acontece quando você pede um serviço',
      goal: 'Seguir o caminho de um pedido de criação de recurso: autenticação, autorização, cota, escalonamento e criação, e entender as camadas por baixo.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Do clique ao recurso',
            'Quando você clica em «criar servidor» no painel de um provedor de nuvem, o painel não cria nada sozinho: ele apenas monta um PEDIDO e o envia para uma API. API é um conjunto de endereços na internet que recebem pedidos feitos por programas (ou por um painel) e devolvem respostas. Analogia: o painel é o garçom, a API é a janela da cozinha e os servidores físicos são o fogão. Tudo o que você faz no painel, um programa seu também pode fazer chamando a mesma API.'
          ),
          sl(
            'Os passos de um pedido',
            'Antes de criar qualquer coisa, a nuvem faz uma sequência de verificações. 1) AUTENTICAÇÃO: quem está pedindo? (um token ou credencial válida; sem isso o pedido é recusado). 2) AUTORIZAÇÃO: essa identidade tem permissão para essa ação? 3) COTA: criar mais um recurso ultrapassa o limite da conta? 4) ESCALONAMENTO: o escalonador (um programa do provedor) escolhe em qual servidor físico há espaço livre. 5) CRIAÇÃO: o recurso ganha um identificador e começa a existir. A ordem importa: um pedido sem credencial válida nem chega a gastar tempo com as etapas seguintes.'
          ),
          sl(
            'Simulação do pedido em Python',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A função atender recebe o pedido (um dicionário, isto é, pares nome-valor), a lista de tokens válidos, a cota e quantos recursos você já usa. Cada «if» corresponde a uma etapa: se falhar, a função devolve o motivo e para. O token é um texto fictício entre sinais de menor e maior, só um exemplo (nunca coloque credenciais reais em código).',
            `def atender(pedido, tokens_validos, cota, em_uso):
    passos = []
    if pedido["token"] not in tokens_validos:
        return ["1 autenticacao: RECUSADO (401)"]
    passos.append("1 autenticacao: ok")
    if pedido["acao"] != "criar_servidor":
        return passos + ["2 autorizacao: acao desconhecida"]
    passos.append("2 autorizacao: ok")
    if em_uso + pedido["quantidade"] > cota:
        return passos + ["3 cota: RECUSADO (limite " + str(cota) + ")"]
    passos.append("3 cota: ok")
    passos.append("4 escalonador: escolheu o servidor fisico rack-2")
    passos.append("5 recurso criado: id srv-0001, estado 'iniciando'")
    return passos

tokens = {"<TOKEN-DE-EXEMPLO>"}
p = {"token": "<TOKEN-DE-EXEMPLO>", "acao": "criar_servidor", "quantidade": 1}
for linha in atender(p, tokens, cota=2, em_uso=0):
    print(linha)
print("---")
p2 = {"token": "token-errado", "acao": "criar_servidor", "quantidade": 1}
print(atender(p2, tokens, 2, 0))
print(atender(p, tokens, cota=2, em_uso=2)[-1])

# saída real (executado de verdade):
# 1 autenticacao: ok
# 2 autorizacao: ok
# 3 cota: ok
# 4 escalonador: escolheu o servidor fisico rack-2
# 5 recurso criado: id srv-0001, estado 'iniciando'
# ---
# ['1 autenticacao: RECUSADO (401)']
# 3 cota: RECUSADO (limite 2)`
          ),
          sl(
            'Etapa por etapa no código',
            'Leia a saída assim: o primeiro pedido passou pelas cinco etapas e o recurso nasceu com id srv-0001 e estado «iniciando». O segundo usou um token errado e parou na etapa 1 com código 401 (o código HTTP que significa «não autenticado»). O terceiro tinha token certo, mas a conta já usava 2 de 2 servidores permitidos: foi recusado na etapa de cota. Repare que autenticado não significa «tudo permitido»: cada etapa é uma barreira diferente.'
          ),
          sl(
            'As camadas por baixo',
            'Por baixo do painel existem camadas. Painel e API recebem o pedido. O PLANO DE CONTROLE (os sistemas que gerenciam recursos) valida e decide. Os servidores físicos, guardados em datacenters, fornecem o hardware. Em cada servidor físico, um hipervisor (software que divide um servidor físico em várias máquinas virtuais isoladas) cria a sua máquina virtual. Você só enxerga o topo, mas cada camada foi desenhada para falhar sem derrubar as outras. Veja também o curso de Modelos de Nuvem para o panorama dos modelos de serviço.'
          ),
          sl(
            'Criação leva tempo, e credenciais são segredos',
            'A API costuma responder rápido com «iniciando»: o recurso existe, mas ainda não está pronto. Por isso programas consultam o estado até virar «em execução», em vez de assumir que já está pronto. Quanto à segurança: o token do pedido é um SEGREDO. Guarde-o em um cofre de segredos ou em variável de ambiente, nunca dentro do código, de repositório ou de imagem. Quem tem o token pode criar recursos em seu nome (e na sua conta de cobrança). Por isso a cota também é uma proteção: ela limita o estrago se uma credencial vazar.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um programa envia um pedido de criação de servidor com um token inválido. Em qual etapa ele é recusado?', 'd', [
          'Na etapa de cota, quando o provedor percebe que a conta não tem limite livre',
          'No escalonamento, quando nenhum servidor físico aceita o pedido recebido',
          'Na criação, quando o recurso já foi iniciado e depois é desligado',
          'Na autenticação, a primeira verificação, antes de checar permissão ou cota'
        ], 'Sem identidade válida o pedido nem prossegue: autenticação vem antes de autorização, cota e escalonamento. As demais etapas só ocorrem para pedidos autenticados.'),
        mcq('q2', 'Uma conta com cota de 2 servidores já usa 2. Ela envia um pedido autenticado e autorizado para criar mais um. O que acontece?', 'c', [
          'É aceito, pois estar autenticado dispensa a verificação de limite',
          'É aceito e o provedor cria o servidor extra cobrando a mais',
          'É recusado na etapa de cota',
          'É recusado na autenticação, porque a conta já está no limite'
        ], 'Cota é uma barreira própria: mesmo com identidade e permissão corretas, ultrapassar o limite recusa o pedido. Autenticar não libera recursos ilimitados e o limite não é verificado na autenticação.'),
        mcq('q3', 'Qual é a função do escalonador no caminho do pedido?', 'c', [
          'Conferir se o token enviado no pedido pertence a um usuário válido',
          'Cobrar a conta do cliente pelo uso do recurso no fim do mês',
          'Escolher em qual servidor físico há espaço para criar o recurso',
          'Copiar os dados do cliente para outra região por segurança'
        ], 'O escalonador decide a localização física do recurso. Conferir token é autenticação; cobrança e replicação são outros sistemas.'),
        fill('q4', 'Qual é o nome da primeira etapa, a que confere QUEM está fazendo o pedido?', `etapa 1 = ___   # quem é você?`, ['autenticacao', 'autenticação'], 'Autenticação é provar a identidade (por exemplo, com um token). Só depois vêm autorização, cota, escalonamento e criação.'),
        mcq('q5', 'A API respondeu «iniciando» para o seu servidor. Qual é o comportamento correto do seu programa?', 'd', [
          'Conectar imediatamente, pois o recurso já está pronto para uso',
          'Repetir o pedido de criação até a resposta mudar de estado',
          'Apagar o recurso e tentar de novo, porque «iniciando» indica erro',
          'Consultar o estado de tempos em tempos até virar «em execução»'
        ], 'Criação leva tempo: o recurso existe, mas ainda não está pronto. Repetir o pedido criaria recursos duplicados (e cobrança extra), e «iniciando» não é erro.'),
        mcq('q6', 'Qual afirmação descreve melhor o papel do painel de controle do provedor?', 'b', [
          'É o servidor físico onde a sua máquina virtual passa a rodar',
          'É uma interface que monta pedidos e os envia à API',
          'É o hipervisor que divide o hardware entre vários clientes',
          'É o escalonador que escolhe o rack de cada novo recurso'
        ], 'O painel é só uma interface que usa a API. Servidor físico, hipervisor e escalonador são camadas de baixo, que o painel nem enxerga.'),
        mcq('q7', 'Onde deve ficar o token usado nos pedidos de criação de recursos?', 'a', [
          'Em um cofre de segredos ou variável de ambiente, fora do código',
          'Dentro do código-fonte do programa, para ser fácil de achar',
          'Em um repositório privado, junto dos arquivos do projeto',
          'Embutido na imagem do servidor, para estar disponível a cada novo boot'
        ], 'Tokens são segredos: quem os tem age em seu nome. Código, repositório e imagem são copiados e compartilhados, então o segredo vazaria com eles.'),
        fill('q8', 'Qual estado a simulação mostra para um recurso recém-criado, que ainda não está pronto?', `estado = '___'`, ['iniciando'], 'O recurso nasce em «iniciando»; só depois passa para «em execução».')
      ]
    },
    {
      id: 'ccb-02-como-a-nuvem-e-organizada-por-dentro',
      title: 'Como a nuvem é organizada por dentro',
      goal: 'Conhecer a estrutura física (racks, rede, armazenamento, energia), separar plano de controle de onde roda seu código e entender por que a nuvem projeta para falhas.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Servidores em racks',
            'Um datacenter é um prédio cheio de computadores. Esses computadores são servidores físicos (máquinas sem tela, feitas para ficar ligadas o tempo todo) empilhados em racks: armários de metal com prateleiras padronizadas. Dezenas de racks formam uma fileira e centenas de fileiras formam um datacenter. Uma analogia: um rack é como uma estante de biblioteca, e cada servidor é um livro-computador encaixado numa prateleira. Trocar uma peça com defeito é como trocar um livro: simples e rápido, sem desmontar a biblioteca.'
          ),
          sl(
            'Rede, armazenamento, energia e frio',
            'Os servidores se comunicam por uma rede interna: cabos e equipamentos chamados switches (distribuidores que ligam máquinas entre si), sempre com caminhos duplicados para que um cabo rompido não isole ninguém. O armazenamento fica em servidores cheios de discos, acessados pela rede. A ENERGIA vem de mais de uma entrada, com baterias e geradores para o caso de a rede elétrica falhar. A REFRIGERAÇÃO retira o calor, porque milhares de máquinas esquentam muito. Tudo isso é responsabilidade do provedor e você nunca precisa tocá-lo.'
          ),
          sl(
            'Plano de controle e onde seu código roda',
            'Há duas partes bem diferentes. O PLANO DE CONTROLE é o conjunto de sistemas que recebem pedidos de criar, alterar e apagar recursos (a «administração» do prédio). O lugar ONDE SEU CÓDIGO RODA (às vezes chamado plano de dados) é o conjunto de servidores que executam o seu programa e trafegam seus dados (os «apartamentos»). Eles são projetados para falhar de forma independente: se a portaria fecha, os moradores continuam dentro de casa. Do mesmo modo, servidores já em execução costumam continuar atendendo mesmo quando você não consegue criar recursos novos, mas esse comportamento depende do serviço e está descrito na documentação do provedor.'
          ),
          sl(
            'Escala: milhares de máquinas',
            'Com muitos servidores, defeitos deixam de ser exceção e viram rotina: sempre há alguma peça falhando em algum lugar. Por isso a nuvem é desenhada ASSUMINDO falhas: dados copiados em várias máquinas, tráfego redirecionado quando algo quebra, servidores trocados sem avisar você. A escala também permite a «elasticidade» que você viu no curso de Modelos de Nuvem: o provedor mantém uma reserva de capacidade enorme e a reparte entre muitos clientes. Esse compartilhamento se chama multi-inquilino (vários clientes na mesma infraestrutura, isolados entre si por software).'
          ),
          sl(
            'Isolamento e segurança física',
            'Vários clientes dividem o mesmo hardware, então o isolamento é essencial: o hipervisor impede que a máquina virtual de um cliente enxergue a memória de outro. A segurança física do prédio (controle de entrada, câmeras, registros) é do provedor. Já proteger seus dados, suas senhas e a configuração dos seus recursos continua sendo seu: é a RESPONSABILIDADE COMPARTILHADA. Um erro comum é achar que, por estar «num datacenter seguro», qualquer coisa que você colocar ali está protegida: um disco aberto ao público por engano não é salvo pelo prédio.'
          ),
          sl(
            'Resumo com uma analogia',
            'Pense num condomínio gigante. O prédio, a energia, a água e a portaria são do condomínio (provedor). Cada apartamento é um recurso seu. A administração (plano de controle) cuida de alugar e entregar apartamentos; o que acontece dentro do apartamento (seu código e seus dados) é problema seu. O condomínio é construído para que um cano estourado ou uma tomada queimada não deixe todo mundo no escuro. Nos próximos temas vamos escolher em que prédio (região) construir e depois mobiliar o apartamento (servidores, discos e redes).'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que é um rack em um datacenter?', 'c', [
          'Um programa que divide um servidor físico em várias máquinas virtuais',
          'Um cabo duplicado que liga os servidores à rede elétrica do prédio',
          'Um armário de metal com prateleiras onde os servidores físicos são empilhados',
          'Um conjunto de discos virtuais que o cliente anexa ao seu servidor'
        ], 'Rack é a estrutura física que abriga servidores. Dividir servidores é papel do hipervisor; rack não é cabo nem disco virtual.'),
        mcq('q2', 'Qual parte da nuvem recebe pedidos para criar, alterar e apagar recursos?', 'd', [
          'O sistema de refrigeração do datacenter',
          'O código de aplicação do cliente em execução',
          'O switch que liga os servidores de um rack',
          'O plano de controle'
        ], 'O plano de controle gerencia recursos. Refrigeração e switches são infraestrutura física, e o código do cliente roda em outro lugar.'),
        mcq('q3', 'Por que uma falha de peças em milhares de servidores não derruba a maioria dos serviços?', 'b', [
          'Porque os equipamentos de nuvem são tão confiáveis que defeitos praticamente não existem',
          'Porque a nuvem é projetada assumindo falhas, com cópias dos dados e tráfego redirecionável',
          'Porque o provedor desliga os clientes afetados até o conserto terminar',
          'Porque cada cliente tem um servidor físico exclusivo e idêntico de reserva'
        ], 'Em grande escala, defeitos são rotina; a solução é redundância e redirecionamento. Equipamentos falham, clientes não são desligados e reserva exclusiva para todos seria inviável.'),
        fill('q4', 'Complete: a parte que gerencia recursos é o plano de ___.', `plano de ___  # gerencia os recursos`, ['controle'], 'O plano de controle é a «administração» da nuvem; o código do cliente roda em outro conjunto de servidores.'),
        mcq('q5', 'Em uma indisponibilidade só do plano de controle, o que o texto da lição permite esperar de um servidor já em execução?', 'd', [
          'Ele é desligado imediatamente porque ninguém mais o administra',
          'Ele passa a cobrar o dobro até o plano de controle voltar a responder normalmente',
          'Ele perde os dados gravados no disco assim que a portaria fecha',
          'Ele costuma continuar atendendo, embora você não consiga criar recursos novos'
        ], 'Os dois planos são desenhados para falhar de forma independente, embora o comportamento exato dependa do serviço. Desligar, cobrar o dobro ou apagar dados não decorre disso.'),
        mcq('q6', 'Um cliente deixa um disco com dados pessoais aberto ao público por engano. O que explica o problema?', 'b', [
          'O provedor deveria ter impedido o acesso público, pois a segurança do datacenter é toda dele',
          'A configuração é responsabilidade do cliente, e o prédio seguro não corrige isso',
          'O datacenter sem energia de reserva expôs os dados',
          'O hipervisor deixou o disco aberto por falta de atualização'
        ], 'Na responsabilidade compartilhada, a segurança física é do provedor, mas a configuração dos recursos e dos acessos é do cliente. Energia e hipervisor não abrem discos ao público.'),
        mcq('q7', 'O que significa multi-inquilino?', 'b', [
          'Um mesmo cliente distribui sua aplicação por vários provedores de nuvem ao mesmo tempo',
          'Vários clientes compartilham a mesma infraestrutura, isolados entre si por software',
          'Um servidor físico é dedicado a uma única empresa durante um contrato inteiro',
          'Vários datacenters espalhados pelo mundo guardam cópias dos mesmos dados'
        ], 'Multi-inquilino é compartilhar a infraestrutura com isolamento. Usar vários provedores é multinuvem; cópias entre datacenters são replicação.'),
        fill('q8', 'Complete: um armário de metal que abriga servidores empilhados chama-se ___.', `servidores ficam empilhados em um ___`, ['rack'], 'Rack é o armário padronizado que organiza os servidores no datacenter.')
      ]
    },
    {
      id: 'ccb-03-regioes-zonas-e-pontos-de-presenca',
      title: 'Regiões, zonas e pontos de presença',
      goal: 'Entender a geografia da nuvem, calcular a latência mínima imposta pela distância e escolher uma região com critérios técnicos e de privacidade.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Região, zona e ponto de presença',
            'REGIÃO é uma área geográfica (por exemplo, o sudeste de um país) onde o provedor mantém vários datacenters próximos. ZONA DE DISPONIBILIDADE é um ou mais datacenters isolados dentro da região, com energia, refrigeração e rede próprias: se uma zona falha, as outras da mesma região continuam. PONTO DE PRESENÇA (PoP) é uma instalação menor, espalhada em muitas cidades, perto dos usuários, usada para entrar na rede do provedor e guardar cópias de conteúdo; os serviços que os usam aparecem mais adiante no curso. Analogia: região é a cidade, zona é o bairro e o PoP é a banca de jornal da esquina.'
          ),
          sl(
            'Distância vira atraso',
            'LATÊNCIA é o tempo que um dado leva para ir e voltar. Mesmo sem congestionamento, nada viaja mais rápido do que a luz, e na fibra óptica o sinal anda a cerca de 200 mil km por segundo. Logo, quanto mais longe o servidor, maior o atraso mínimo, e nenhum servidor veloz compensa isso. A fórmula é: latência mínima de ida e volta = 2 x distância / velocidade. Na prática o atraso real é maior, porque os cabos não são retos e há equipamentos no caminho.'
          ),
          sl(
            'Calculando a latência mínima',
            'Simulação didática em Python puro. As distâncias são APROXIMADAS, em linha reta, só para ordem de grandeza (cabos reais fazem curvas e a velocidade na fibra é aproximada). O código percorre um dicionário de trechos e distâncias, aplica a fórmula e converte segundos em milissegundos multiplicando por 1000. O «:6.1f» do print apenas formata o número com uma casa decimal.',
            `VELOCIDADE_NA_FIBRA_KM_S = 200_000   # aprox.: cerca de 2/3 da velocidade da luz no vacuo
distancias_km = {                    # distancias APROXIMADAS em linha reta
    "mesma cidade (datacenter vizinho)": 20,
    "Sao Paulo -> Rio de Janeiro": 360,
    "Sao Paulo -> Lisboa": 7900,
    "Sao Paulo -> Toquio": 18500,
}
for trecho, km in distancias_km.items():
    ida_e_volta_ms = 2 * km / VELOCIDADE_NA_FIBRA_KM_S * 1000
    print(f"{trecho:36s} {km:6d} km  -> minimo ~{ida_e_volta_ms:6.1f} ms")

# saída real (executado de verdade):
# mesma cidade (datacenter vizinho)        20 km  -> minimo ~   0.2 ms
# Sao Paulo -> Rio de Janeiro             360 km  -> minimo ~   3.6 ms
# Sao Paulo -> Lisboa                    7900 km  -> minimo ~  79.0 ms
# Sao Paulo -> Toquio                   18500 km  -> minimo ~ 185.0 ms`
          ),
          sl(
            'Como escolher a região',
            'Os critérios principais são: 1) proximidade dos usuários (menos latência); 2) serviços disponíveis (nem toda região oferece todos os serviços; confira a documentação do provedor); 3) custo (varia por região, consulte a tabela do provedor); 4) resiliência, usando mais de uma zona; 5) LOCALIZAÇÃO DOS DADOS. Dados pessoais de pessoas no Brasil armazenados fora do país podem configurar transferência internacional sob a LGPD, que exige base legal e salvaguardas; visão geral, que não substitui orientação jurídica. Erro comum: escolher a região só pelo preço e descobrir depois que os usuários ficam longe ou que os dados não podem sair do país.'
          ),
          sl(
            'Uma região não é um backup',
            'Os dados que você cria ficam na região escolhida, a não ser que você configure cópia para outro lugar. Escolher «uma região» não significa ter proteção contra a perda de uma região inteira. Para sobreviver a uma falha de zona, distribua os servidores por mais de uma zona; para sobreviver à perda de uma região, é preciso copiar dados e ter capacidade em outra região, o que custa mais e aumenta a complexidade. Vamos aprofundar isso mais adiante no curso, em durabilidade de dados e em arquiteturas de alta disponibilidade.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que é uma zona de disponibilidade?', 'd', [
          'Uma área geográfica com vários países, usada para escolher o idioma do painel',
          'Uma pequena instalação perto do usuário que guarda cópias de conteúdo',
          'Uma cota que limita quantos servidores a conta pode criar por região',
          'Um ou mais datacenters isolados dentro de uma região, com energia e rede próprias'
        ], 'Zona é o isolamento dentro da região. A instalação perto do usuário é o ponto de presença; cota é limite de recursos.'),
        mcq('q2', 'Usuários estão a cerca de 10.000 km do servidor. Usando 200.000 km/s como velocidade na fibra, qual é a latência mínima de ida e volta?', 'a', [
          '100 ms',
          '50 ms',
          '10 ms',
          '200 ms'
        ], '2 x 10.000 / 200.000 = 0,1 s, ou 100 ms. 50 ms esqueceria a volta; 10 ms e 200 ms não seguem a fórmula.'),
        mcq('q3', 'Um site lento atende usuários distantes da região escolhida. Comprar um servidor mais potente resolve a latência por distância?', 'a', [
          'Não, porque o atraso mínimo vem da distância e do tempo de viagem do sinal',
          'Sim, porque servidores maiores respondem tão rápido que compensam a viagem do pedido pela rede',
          'Sim, desde que o disco seja trocado por outro mais rápido',
          'Não, porque a latência só depende da quantidade de memória livre'
        ], 'A distância impõe um atraso mínimo que nenhum hardware elimina; só aproximar o conteúdo ou o servidor dos usuários reduz. Memória e disco afetam outro tipo de atraso.'),
        fill('q4', 'Complete a fórmula: latência mínima de ida e volta = ___ x distância / velocidade.', `latencia_minima = ___ * distancia / velocidade`, ['2', 'dois'], 'Multiplica-se por 2 porque o sinal vai até o servidor e volta.'),
        mcq('q5', 'Qual critério é específico de dados pessoais ao escolher uma região?', 'd', [
          'O tamanho do painel de controle e o idioma em que a documentação da região foi escrita',
          'O número de racks disponíveis em cada zona e a potência de cada gerador',
          'O nome comercial da região usado nas faturas',
          'A localização dos dados e a possível transferência internacional'
        ], 'Onde os dados ficam importa para a LGPD (transferência internacional), com orientação jurídica. Os demais itens não têm relação com privacidade.'),
        mcq('q6', 'Uma empresa escolheu uma única região e acha que está protegida contra a perda de uma região inteira. Qual é o erro?', 'a', [
          'Os dados ficam só na região escolhida, a menos que se configure cópia para outro lugar',
          'A região é copiada automaticamente para uma vizinha, mas com atraso',
          'A proteção só vale para quem usa pontos de presença em todas as cidades',
          'A região deixa de existir se o cliente usar menos de duas zonas'
        ], 'Região escolhida não implica cópia em outra. Pontos de presença aceleram acesso, não fazem backup, e o número de zonas não decide se a região existe.'),
        mcq('q7', 'Para que servem principalmente os pontos de presença?', 'a', [
          'Ficar perto dos usuários para entrar na rede do provedor e guardar cópias de conteúdo',
          'Substituir as zonas de disponibilidade quando a região está lotada, assumindo suas funções de isolamento',
          'Executar o plano de controle do provedor em cada cidade',
          'Guardar o único backup dos dados do cliente'
        ], 'PoPs são instalações menores perto dos usuários. Não substituem zonas, não rodam o plano de controle nem são o local de backup.'),
        fill('q8', 'Complete: o tempo de ida e volta de um dado entre dois pontos chama-se ___.', `tempo_de_ida_e_volta = ___`, ['latencia', 'latência'], 'Latência é o atraso da viagem do dado; cresce com a distância e com os equipamentos no caminho.')
      ]
    },
    {
      id: 'ccb-04-recursos-ids-e-cotas',
      title: 'Recursos, IDs e cotas',
      goal: 'Entender o que é um recurso (tipo, identificador, região, tags), para que servem as cotas e como reagir a um erro de cota.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é um recurso',
            'Na nuvem, tudo o que você cria é um RECURSO: um servidor virtual, um disco, uma rede, um balde de arquivos. Cada recurso tem um TIPO (o que ele é), uma REGIÃO (onde mora), um NOME (rótulo humano, que você escolhe) e um IDENTIFICADOR (ID), um código único gerado pelo provedor que nunca se repete. Analogia: o nome é o apelido do seu cachorro, o ID é o número do chip. Dois recursos podem ter o mesmo nome, mas nunca o mesmo ID, por isso comandos e programas devem usar o ID quando precisam ter certeza de qual recurso estão alterando ou apagando.'
          ),
          sl(
            'Tags',
            'TAGS são rótulos no formato chave e valor, como projeto = loja-teste ou ambiente = teste. Servem para achar, agrupar e filtrar recursos, dividir a conta de cobrança por projeto e automatizar rotinas (por exemplo, desligar à noite tudo que for ambiente = teste). Erro comum: usar tags diferentes em cada recurso (Teste, teste, TESTE) e nunca achar nada. Cuidado de privacidade: tags costumam aparecer em faturas, relatórios e registros. Por isso nunca coloque nelas senhas, tokens ou dados pessoais (nome de cliente, CPF, e-mail).'
          ),
          sl(
            'Cotas e limites',
            'COTA é um limite de quantos recursos (ou quanto de capacidade) a sua conta pode ter em cada região. Existem para proteger o provedor de abusos e proteger você: se uma credencial vazar, quem a roubou não consegue criar milhares de servidores e gerar uma conta enorme. Algumas cotas podem ser aumentadas por pedido (cota ajustável), outras são limites fixos do serviço; confira na documentação do provedor. Quando você ultrapassa uma cota, o pedido é recusado com erro, e a solução é apagar recursos que não usa, escolher outra região ou pedir aumento com justificativa.'
          ),
          sl(
            'Simulação de criação com cota e tags',
            'Simulação didática em Python puro. O dicionário cotas guarda o limite por tipo. A função criar conta quantos recursos daquele tipo já existem (a linha com sum e for), recusa se o limite foi atingido e, senão, monta um dicionário com id, tipo, região e tags. O laço tenta criar 4 servidores com cota 3. No final, uma lista filtrada mostra o poder das tags: conta quantos recursos têm ambiente = teste.',
            `cotas = {"servidores": 3, "discos": 5}
recursos = []

def criar(tipo, regiao, tags):
    usados = sum(1 for r in recursos if r["tipo"] == tipo)
    if usados >= cotas[tipo]:
        print(f"ERRO: cota de '{tipo}' excedida ({usados}/{cotas[tipo]})")
        return None
    r = {"id": f"{tipo[:3]}-{len(recursos)+1:04d}", "tipo": tipo, "regiao": regiao, "tags": tags}
    recursos.append(r)
    print("criado:", r)
    return r

for i in range(4):
    criar("servidores", "regiao-a", {"projeto": "loja-teste", "ambiente": "teste"})

print(len([r for r in recursos if r["tags"]["ambiente"] == "teste"]), "recursos com a tag ambiente=teste")

# saída real (executado de verdade):
# criado: {'id': 'ser-0001', 'tipo': 'servidores', 'regiao': 'regiao-a', 'tags': {'projeto': 'loja-teste', 'ambiente': 'teste'}}
# criado: {'id': 'ser-0002', 'tipo': 'servidores', 'regiao': 'regiao-a', 'tags': {'projeto': 'loja-teste', 'ambiente': 'teste'}}
# criado: {'id': 'ser-0003', 'tipo': 'servidores', 'regiao': 'regiao-a', 'tags': {'projeto': 'loja-teste', 'ambiente': 'teste'}}
# ERRO: cota de 'servidores' excedida (3/3)
# 3 recursos com a tag ambiente=teste`
          ),
          sl(
            'Lendo o resultado e agindo',
            'Os três primeiros pedidos funcionaram e o quarto foi recusado: «cota de servidores excedida (3/3)». Repare que o erro não é do código: é a regra funcionando. O que fazer? 1) Verificar se há recursos esquecidos de teste e apagá-los (recursos parados ainda podem gerar custo; consulte a cobrança do tipo). 2) Pedir aumento de cota, se for uso legítimo. 3) Nunca tentar «driblar» a cota criando contas extras sem autorização, porque isso quebra termos de uso. Boa prática: padronize tags desde o início e revise periodicamente o inventário de recursos.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual item identifica um recurso de forma única na nuvem?', 'c', [
          'O nome escolhido por você ao criar o recurso',
          'A região em que o recurso foi criado',
          'O identificador (ID) gerado pelo provedor',
          'A tag ambiente = teste colocada no recurso'
        ], 'O ID é único e nunca se repete. Nomes e tags podem ser iguais em vários recursos, e a região agrupa muitos.'),
        mcq('q2', 'Um programa precisa apagar exatamente um disco entre vários chamados «dados». O que usar?', 'c', [
          'O nome «dados», pois é o que aparece no painel',
          'A tag projeto, que identifica o time responsável',
          'O ID do disco',
          'A região, que aponta o datacenter onde o disco está'
        ], 'Nomes podem repetir, então apagar por nome pode atingir o recurso errado. O ID aponta um só.'),
        mcq('q3', 'Qual é uma boa razão para existirem cotas?', 'b', [
          'Impedir que o cliente use mais de um tipo de recurso ao mesmo tempo',
          'Limitar o estrago se uma credencial vazar e proteger a infraestrutura de abusos',
          'Obrigar o cliente a pagar mais por cada recurso criado',
          'Garantir que os recursos fiquem na mesma região por padrão'
        ], 'Cotas limitam consumo, o que reduz danos de abuso ou vazamento de credencial. Não impedem tipos de recurso, não aumentam preço e não fixam região.'),
        fill('q4', 'Complete: um rótulo no formato chave e valor, usado para agrupar recursos, chama-se ___.', `rotulo_chave_valor = ___   # ex.: ambiente = teste`, ['tag', 'tags'], 'Tags organizam e filtram recursos e permitem dividir custos por projeto.'),
        mcq('q5', 'O pedido de criar o quarto servidor falhou com «cota excedida (3/3)». Qual é a reação mais adequada?', 'c', [
          'Criar uma conta nova sem avisar ninguém da empresa, para contornar o limite de servidores',
          'Ignorar o erro e repetir o pedido até funcionar',
          'Revisar recursos esquecidos e, se o uso for legítimo, pedir aumento de cota',
          'Reduzir a cota para 2 e tentar de novo, pois isso libera espaço'
        ], 'O limite é regra do serviço: libere recursos ou peça aumento. Contornar com contas escondidas viola termos de uso, e repetir o pedido não muda o resultado.'),
        mcq('q6', 'Uma equipe quer usar tags para dividir a conta por cliente e coloca o nome completo e o CPF de cada cliente na tag. Qual é o problema?', 'b', [
          'Tags só aceitam números, então textos como nomes e CPFs são rejeitados pelo provedor',
          'Tags aparecem em faturas e registros, então não devem conter dados pessoais',
          'Tags de cliente só funcionam em recursos de armazenamento',
          'Tags com nome de pessoas são cobradas à parte pelo provedor'
        ], 'Tags circulam em relatórios e registros; dados pessoais ali violam a minimização. Use um código interno de cliente, sem dados identificáveis.'),
        mcq('q7', 'Em uma conta, os recursos de teste têm tags «Teste», «teste» e «TESTE». O que isso causa?', 'd', [
          'O provedor passa a recusar a criação de novos recursos com tags escritas de forma inconsistente',
          'Os recursos passam a ficar em regiões diferentes, uma para cada escrita da tag',
          'A cota de servidores da conta é multiplicada por três, uma para cada variação',
          'Filtrar por ambiente = teste deixa de encontrar parte dos recursos'
        ], 'Chaves e valores escritos de formas diferentes não casam em filtros, então parte dos recursos escapa de relatórios e rotinas. Isso não mexe em cota, região ou criação.'),
        fill('q8', 'Complete: o limite de quantos recursos a conta pode criar por região chama-se ___.', `limite_de_recursos = ___`, ['cota', 'cotas'], 'Cota é o limite por conta e região; pode ser ajustável conforme o serviço.')
      ]
    },
    {
      id: 'ccb-42-apis-e-requisicoes-http',
      title: 'APIs e requisições HTTP',
      goal: 'Entender requisição e resposta HTTP (método, cabeçalhos, corpo JSON e códigos de status), ver que o console da nuvem usa a mesma API e tratar chaves de acesso como segredo.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'A conversa entre programas',
            'Em «O que acontece quando você pede um serviço» vimos que o painel da nuvem apenas envia pedidos a uma API. Vamos abrir essa caixa. Uma API é uma porta de entrada por onde um programa (o CLIENTE) pede coisas a outro programa (o SERVIDOR) e recebe respostas. Na internet, essa conversa segue o HTTP: um conjunto de regras sobre como escrever o pedido e como escrever a resposta. Analogia: é como pedir comida por um formulário padronizado, em que o restaurante só entende pedidos preenchidos do jeito combinado. Cada recurso tem um endereço (URL), por exemplo https://api.example.com/servidores/srv-0001, em que /servidores/srv-0001 é o CAMINHO que identifica o recurso.'
          ),
          sl(
            'Anatomia de uma requisição',
            'Uma REQUISIÇÃO (o pedido) tem quatro partes. 1) MÉTODO: o verbo que diz o que fazer. GET lê um recurso sem alterar nada; POST cria algo novo; PUT substitui um recurso inteiro; DELETE apaga. 2) CAMINHO: qual recurso. 3) CABEÇALHOS: informações sobre o pedido, em pares nome-valor, como o tipo do conteúdo e a credencial (o cabeçalho Authorization carrega a chave de acesso). 4) CORPO: os dados enviados, usado em POST e PUT. Erro comum: usar GET para alterar algo. GET deve ser seguro e repetível, porque navegadores, caches e programas o repetem sem pedir licença.'
          ),
          sl(
            'Anatomia de uma resposta',
            'A RESPOSTA também tem partes: um CÓDIGO DE STATUS (um número que resume o resultado), cabeçalhos e, quase sempre, um corpo com os dados. Os códigos se agrupam pela primeira casa. 2xx = sucesso (200 deu certo; 201 recurso criado). 4xx = erro de quem pediu, e o cliente precisa corrigir o pedido: 400 pedido malformado, 401 não autenticado (credencial ausente ou inválida), 403 autenticado mas sem permissão, 404 recurso não encontrado, 405 método não permitido nesse caminho, 429 pedidos demais. 5xx = erro do servidor: o pedido pode estar correto e o defeito é do outro lado (500 falha interna). Regra prática: diante de um 4xx, corrija antes de repetir; diante de um 5xx, tentar de novo depois de um intervalo costuma ser razoável.'
          ),
          sl(
            'JSON: o formato dos dados',
            'Os corpos das APIs de nuvem costumam usar JSON, um formato de texto simples para dados: objetos entre chaves { } com pares «nome»: valor, listas entre colchetes [ ], textos entre aspas, números e verdadeiro/falso. Exemplo: {"nome": "api-demo", "portas": [80, 443]}. A vantagem é que pessoas conseguem ler e qualquer linguagem de programação consegue converter o texto em estruturas internas e vice-versa. Erro comum: esquecer uma vírgula ou aspas, tornando o JSON inválido; o servidor então responde 400. Um cuidado de privacidade: o CAMINHO e os parâmetros da URL costumam ser gravados em registros e históricos, então evite colocar nome, e-mail ou documento na URL; prefira um identificador sem significado (como cli-0042) e deixe dados sensíveis para o corpo, que também não deve ir para registros.'
          ),
          sl(
            'Simulação: servidor e cliente em memória',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Não há rede aqui: a função servidor é um servidor de mentira que vive na memória e recebe método, caminho, cabeçalhos e corpo. Linha a linha: BANCO é um dicionário (pares nome-valor) com os recursos; CHAVES é o conjunto de credenciais aceitas (um placeholder, nunca uma chave real); cada «if» decide um código de status; json.loads converte o texto JSON em dicionário e falha se o texto for inválido; a função enviar monta o pedido, chama o servidor e imprime método, caminho, status e resposta. O bloco try/except captura um defeito inesperado e responde 500, como um servidor real faria.',
            `import json

BANCO = {"srv-0001": {"id": "srv-0001", "nome": "site-demo", "estado": "em execucao"}}
CHAVES = {"<CHAVE-DE-ACESSO>"}

def servidor(metodo, caminho, cabecalhos, corpo=None):
    if cabecalhos.get("Authorization") not in CHAVES:
        return 401, {"erro": "credencial ausente ou invalida"}
    if caminho == "/relatorio":
        return 200, {"total": 10 / 0}
    if metodo == "GET" and caminho == "/servidores":
        return 200, {"servidores": list(BANCO.values())}
    if metodo == "GET" and caminho.startswith("/servidores/"):
        achado = BANCO.get(caminho.split("/")[-1])
        if achado:
            return 200, achado
        return 404, {"erro": "recurso nao encontrado"}
    if metodo == "POST" and caminho == "/servidores":
        try:
            dados = json.loads(corpo)
        except ValueError:
            return 400, {"erro": "corpo nao e JSON valido"}
        if "nome" not in dados:
            return 400, {"erro": "campo nome e obrigatorio"}
        novo = "srv-%04d" % (len(BANCO) + 1)
        BANCO[novo] = {"id": novo, "nome": dados["nome"], "estado": "iniciando"}
        return 201, BANCO[novo]
    return 405, {"erro": "metodo nao permitido aqui"}

def enviar(metodo, caminho, chave="<CHAVE-DE-ACESSO>", corpo=None):
    try:
        status, resposta = servidor(metodo, caminho, {"Authorization": chave}, corpo)
    except Exception:
        status, resposta = 500, {"erro": "falha interna do servidor"}
    print(metodo, caminho, "->", status, json.dumps(resposta))

enviar("GET", "/servidores/srv-0001")
enviar("GET", "/servidores/srv-9999")
enviar("POST", "/servidores", corpo='{"nome": "api-demo"}')
enviar("POST", "/servidores", corpo='{"tamanho": "p"}')
enviar("GET", "/servidores", chave="chave-errada")
enviar("DELETE", "/servidores/srv-0001")
enviar("GET", "/relatorio")

# saída real (executado de verdade):
# GET /servidores/srv-0001 -> 200 {"id": "srv-0001", "nome": "site-demo", "estado": "em execucao"}
# GET /servidores/srv-9999 -> 404 {"erro": "recurso nao encontrado"}
# POST /servidores -> 201 {"id": "srv-0002", "nome": "api-demo", "estado": "iniciando"}
# POST /servidores -> 400 {"erro": "campo nome e obrigatorio"}
# GET /servidores -> 401 {"erro": "credencial ausente ou invalida"}
# DELETE /servidores/srv-0001 -> 405 {"erro": "metodo nao permitido aqui"}
# GET /relatorio -> 500 {"erro": "falha interna do servidor"}`
          ),
          sl(
            'Lendo a saída',
            'Leia linha a linha. O GET de um servidor existente devolveu 200 com os dados. O GET de srv-9999 devolveu 404: o recurso não existe, então o cliente confere o identificador. O primeiro POST devolveu 201 e o novo recurso nasceu com estado «iniciando», parecido com o que vimos na criação de servidores. O segundo POST foi recusado com 400, porque faltava o campo obrigatório nome. A chamada com chave errada devolveu 401. O DELETE em um caminho que só aceita leitura e criação devolveu 405. Já /relatorio quebrou por um defeito do próprio servidor (uma divisão por zero proposital) e virou 500: o pedido estava certo e não adianta mudar o cliente. Perceba que cada status conta, em um número, de quem é a responsabilidade de corrigir.'
          ),
          sl(
            'O console usa a mesma API, e a chave é um segredo',
            'O painel (console) do provedor não tem passe livre: ele monta os mesmos pedidos HTTP que o seu programa montaria e passa pelas mesmas verificações de identidade, permissão e cota que vimos em «O que acontece quando você pede um serviço». Por isso tudo o que se faz no console pode ser automatizado por script, e por isso o histórico de ações do console aparece como chamadas de API nos registros de auditoria. A credencial de um script é uma CHAVE DE ACESSO, um texto que prova quem pede. Trate-a como senha: guarde em cofre de segredos ou variável de ambiente, use <CHAVE-DE-ACESSO> como placeholder em exemplos, dê a ela só as permissões necessárias e troque-a se vazar. Chave no código, em repositório ou em captura de tela é um dos erros mais comuns de exposição. Como vimos em «Recursos, IDs e cotas», a cota limita o estrago de uma chave vazada, mas não substitui protegê-la.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma requisição GET para /servidores/srv-9999 devolve o status 404. Quem precisa agir e como?', 'c', [
          'O provedor, pois códigos que começam com 4 indicam uma falha interna dos servidores dele',
          'Ninguém: o 404 informa que o pedido foi aceito e será concluído mais tarde sem novas ações',
          'O cliente: o recurso pedido não existe, então o identificador ou o caminho deve ser conferido',
          'O cliente, repetindo o mesmo pedido várias vezes até que o servidor responda com 200'
        ], 'Códigos 4xx apontam erro de quem pediu, e o 404 diz especificamente que aquele recurso não existe: o cliente confere o identificador ou o caminho. Falha interna é 5xx, o 404 não significa «aceito para depois» e repetir um pedido idêntico devolve o mesmo 404.'),
        mcq('q2', 'Um programa precisa criar um novo servidor enviando o nome dele em JSON no corpo do pedido. Qual método HTTP é o adequado?', 'a', [
          'POST, o método usado para criar um recurso novo a partir dos dados do corpo',
          'GET, pois ele aceita enviar dados e devolve o recurso recém-criado',
          'DELETE, que prepara o espaço ao remover o que existia antes com o mesmo nome',
          'PUT, que só lê o recurso e diz se ele existe'
        ], 'POST cria algo novo com os dados do corpo. GET serve para ler sem alterar, DELETE apaga e PUT substitui um recurso inteiro (não é um método de leitura); nenhum deles é o método para criar.'),
        mcq('q3', 'Seu pedido está correto e as credenciais são válidas, mas o servidor responde 500. Qual interpretação é a mais adequada?', 'd', [
          'A credencial expirou e o cliente precisa gerar uma chave de acesso nova antes de qualquer tentativa',
          'A cota da conta foi esgotada e é preciso pedir aumento de limite para o recurso solicitado',
          'O corpo JSON está malformado, então o campo errado deve ser corrigido antes de reenviar o pedido',
          'A falha está no servidor, e tentar de novo mais tarde, avisando o provedor se persistir, é razoável'
        ], 'Todo 5xx indica problema do lado do servidor, e por isso repetir depois de um intervalo costuma ajudar. Credencial inválida seria 401, cota ou JSON malformado levariam a respostas 4xx.'),
        fill('q4', 'Na simulação, o servidor devolve um status quando a credencial está ausente. Qual é o número impresso abaixo?', `CHAVES = {"<CHAVE-DE-ACESSO>"}
cabecalhos = {}     # nenhuma credencial enviada
if cabecalhos.get("Authorization") not in CHAVES:
    status = ___    # nao autenticado
print(status)`, ['401'], 'O código 401 significa «não autenticado»: credencial ausente ou inválida. O 403 seria para quem se autenticou mas não tem permissão.'),
        mcq('q5', 'Após um POST para criar um recurso, a resposta traz o status 201. O que ele informa?', 'b', [
          'O pedido falhou porque faltou um campo obrigatório e precisa ser reenviado',
          'O recurso foi criado e a resposta costuma trazer seus dados, como o novo identificador',
          'O servidor negou a operação porque a identidade não tem permissão para criar',
          'O servidor está sobrecarregado e o cliente deve repetir o pedido mais tarde'
        ], 'O 201 faz parte da família 2xx e significa criação bem-sucedida. Campo faltando é 400, falta de permissão é 403 e sobrecarga ou defeito do servidor é 5xx.'),
        mcq('q6', 'A equipe usa o console no navegador, e um colega escreve um script para a mesma tarefa. Qual afirmação é correta?', 'a', [
          'Os dois usam a mesma API, mas o script precisa de uma credencial própria',
          'O console usa um canal interno sem checar permissões, e por isso é mais rápido que o script',
          'O script não passa por permissão nem por cota, pois não usa um navegador para conversar',
          'O console cria recursos diretamente nos servidores físicos, sem passar por API'
        ], 'O console é um cliente da API, como o script: os dois passam por autenticação, autorização e cota. Não existe canal interno sem verificação, e o script também é verificado.'),
        mcq('q7', 'Uma equipe busca um cliente com GET /clientes?email=maria@example.com. Qual é o problema de privacidade dessa URL?', 'd', [
          'O método GET não aceita arroba em parâmetros, e o pedido falha com 400 em qualquer provedor de nuvem',
          'Só o corpo do POST vai para registros, então um e-mail colocado na URL fica protegido por padrão',
          'O cabeçalho Authorization deixa de funcionar quando a URL carrega parâmetros de busca',
          'URLs ficam em registros e históricos, espalhando o e-mail; prefira um identificador sem significado'
        ], 'Caminho e parâmetros são gravados em registros, históricos de navegador e ferramentas de monitoramento, e isso multiplica cópias do dado pessoal. As outras alternativas inventam regras que não existem no HTTP.'),
        fill('q8', 'Qual método HTTP serve para apenas ler um recurso, sem alterar nada no servidor?', `___ /servidores/srv-0001    # le os dados do servidor, sem mudar nada`, ['GET'], 'GET é o método de leitura: seguro e repetível. POST cria, PUT substitui e DELETE apaga.')
      ]
    },
    {
      id: 'ccb-05-servidores-virtuais-cpu-memoria-e-disco',
      title: 'Servidores virtuais: CPU, memória e disco',
      goal: 'Conhecer a anatomia de um servidor virtual (vCPU, memória, disco, rede), os tamanhos e como escolher com base em medição.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é um servidor virtual (instância)',
            'Um servidor virtual, também chamado INSTÂNCIA ou máquina virtual, é um computador de mentira criado por software dentro de um servidor físico: parece um computador completo, com processador, memória, disco e rede, mas é só uma fatia do hardware real. Você o liga, usa, desliga e apaga em minutos. Analogia: um servidor físico é um prédio e cada instância é um apartamento com tamanho definido; o prédio abriga vários apartamentos.'
          ),
          sl(
            'As quatro peças',
            'vCPU: processador virtual, a parte que faz as contas; mais vCPUs permitem fazer mais tarefas ao mesmo tempo (o que equivale a uma vCPU depende do provedor; veja a documentação). MEMÓRIA (RAM): espaço de trabalho rápido onde ficam os programas e dados em uso; some quando o servidor desliga. DISCO: armazenamento que guarda arquivos de forma duradoura (o sistema operacional fica no disco raiz). REDE: a interface por onde o servidor conversa com os outros, com limite de velocidade que costuma aumentar com o tamanho. Erro comum: confundir memória com disco; a memória é a bancada de trabalho e o disco é o armário.'
          ),
          sl(
            'Tamanhos e como escolher',
            'Provedores oferecem tamanhos prontos, combinando vCPU e memória (pequeno, médio, grande, etc.). Há também perfis voltados a CPU, a memória ou a disco, conforme a documentação do provedor. O jeito certo de escolher é MEDIR: descobrir o que o seu programa realmente usa e escolher um tamanho um pouco acima do pico, com folga. Superdimensionar desperdiça dinheiro; subdimensionar deixa o serviço lento ou fora do ar. E é possível trocar de tamanho depois (aumentar o tamanho chama-se escala vertical, o que vamos comparar com a escala horizontal mais adiante).'
          ),
          sl(
            'Simulação: escolher o tamanho e olhar o uso',
            'Simulação didática em Python puro, com tamanhos FICTÍCIOS. O dicionário tamanhos associa cada nome ao par (vCPUs, memória em GB). A função escolher percorre os tamanhos do menor para o maior e devolve o primeiro que atende aos dois requisitos, ou None se nenhum servir. No final, 5 medições de uso de CPU em porcentagem mostram a média e o pico.',
            `tamanhos = {            # tamanhos FICTICIOS: (vCPUs, memoria em GB)
    "pequeno": (2, 4),
    "medio":   (4, 16),
    "grande":  (8, 32),
}
def escolher(vcpus_necessarias, memoria_necessaria):
    for nome, (cpu, mem) in tamanhos.items():
        if cpu >= vcpus_necessarias and mem >= memoria_necessaria:
            return nome
    return None

print(escolher(1, 2))
print(escolher(3, 12))
print(escolher(6, 40))

# uso observado ao longo de 5 medicoes (% de CPU)
uso = [12, 18, 15, 90, 14]
print("media:", sum(uso) / len(uso), "pico:", max(uso))

# saída real (executado de verdade):
# pequeno
# medio
# None
# media: 29.8 pico: 90`
          ),
          sl(
            'Lendo os resultados',
            'Quem precisa de 1 vCPU e 2 GB cabe no pequeno. Quem precisa de 3 vCPUs e 12 GB só cabe no médio (o pequeno tem 2 vCPUs, pouco). Quem precisa de 6 vCPUs e 40 GB não cabe em nenhum: o resultado é None, sinal de que é preciso outro perfil ou dividir o trabalho. Sobre o uso, a média de 29,8% parece tranquila, mas o pico de 90% diz que em alguns momentos a máquina fica quase no limite. Decidir só pela média é um erro comum; olhe o pico. Segurança e custo: instâncias esquecidas ligadas custam e ficam sem atualizações, então desligue e apague o que não usa.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual peça do servidor virtual funciona como a bancada de trabalho rápida, e perde o conteúdo ao desligar?', 'b', [
          'O disco raiz',
          'A memória (RAM)',
          'A interface de rede',
          'A vCPU'
        ], 'A memória guarda o que está em uso e é volátil. O disco guarda de forma duradoura; a rede conversa com outras máquinas; a vCPU processa.'),
        mcq('q2', 'Um programa precisa de 3 vCPUs e 12 GB de memória. Pelos tamanhos da simulação (pequeno 2/4, médio 4/16, grande 8/32), qual é o menor que atende?', 'a', [
          'O médio',
          'O pequeno',
          'O grande',
          'Nenhum deles'
        ], 'O pequeno tem só 2 vCPUs e 4 GB. O médio (4 vCPUs, 16 GB) já atende, e o grande seria desperdício.'),
        mcq('q3', 'As medições de CPU foram 12, 18, 15, 90 e 14 por cento. Qual conclusão é mais segura para dimensionar?', 'c', [
          'Usar só a média de 29,8%, pois o pico foi um caso isolado',
          'Ignorar as medições e escolher o maior tamanho disponível',
          'Considerar o pico de 90%, porque em alguns momentos a máquina quase chega ao limite',
          'Escolher o menor tamanho, já que 4 de 5 medições estão abaixo de 20%'
        ], 'Média esconde picos, e é no pico que o serviço fica lento. Escolher o maior desperdiça dinheiro e olhar só a maioria das medições ignora o momento crítico.'),
        fill('q4', 'Complete: o nome comum de um servidor virtual criado a partir de uma imagem é ___.', `servidor_virtual = ___   # termo comum em nuvem`, ['instancia', 'instância'], 'Instância é o termo comum para um servidor virtual em execução.'),
        mcq('q5', 'Qual é o erro de superdimensionar um servidor?', 'a', [
          'Pagar por capacidade que o programa não usa',
          'Deixar o programa lento por falta de memória',
          'Perder o acesso à rede do provedor',
          'Impedir que o servidor seja desligado depois'
        ], 'Superdimensionar gera custo sem benefício. Lentidão por falta de recurso é o problema oposto, subdimensionar.'),
        mcq('q6', 'Um servidor ficou ligado depois de um teste, sem uso, por meses. Qual risco isso traz?', 'd', [
          'Aumento automático da cota de servidores da conta, a cada mês de inatividade',
          'Perda da região escolhida originalmente, com migração para outra mais barata',
          'Mudança do identificador do servidor para outro valor depois de certo tempo',
          'Custo desnecessário e um sistema sem atualizações de segurança'
        ], 'Recurso esquecido gera cobrança e envelhece sem patches. Cota, região e ID não se alteram por isso.'),
        mcq('q7', 'Para que serve o disco raiz de uma instância?', 'b', [
          'Armazenar só os dados temporários que somem ao desligar a máquina, como o conteúdo da memória',
          'Guardar o sistema operacional e os programas iniciais da máquina',
          'Conectar a instância a outras redes virtuais',
          'Dividir a vCPU entre vários clientes do servidor físico'
        ], 'O disco raiz contém o sistema operacional. Dados que somem ao desligar descrevem a memória, e rede e divisão de vCPU são outras peças.'),
        fill('q8', 'Complete: aumentar o tamanho de uma mesma instância (mais vCPU e memória) chama-se escala ___.', `escala ___ = aumentar o tamanho da instancia`, ['vertical'], 'Escala vertical é crescer a mesma máquina; a horizontal adiciona mais máquinas.')
      ]
    },
    {
      id: 'ccb-06-sistemas-operacionais-e-imagens',
      title: 'Sistemas operacionais e imagens',
      goal: 'Entender o que é uma imagem, como o servidor inicializa a partir do disco raiz, por que atualizar e como confiar na origem de uma imagem.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Imagem: o molde do servidor',
            'Uma IMAGEM é uma cópia congelada de um disco, contendo um sistema operacional (o programa que gerencia a máquina, como o Linux) e, opcionalmente, programas já instalados e configurados. Quando você cria uma instância, o provedor copia a imagem para o disco raiz da nova máquina. Analogia: a imagem é a fôrma de bolo, a instância é o bolo: vários bolos saem da mesma fôrma, e mexer em um bolo não muda a fôrma. Para entender o sistema operacional em si, veja o curso de Linux.'
          ),
          sl(
            'A inicialização (boot)',
            'Ao ligar, a instância percorre uma sequência: o firmware (programa mínimo) procura o disco raiz, o carregador de boot coloca o núcleo do sistema operacional na memória, o núcleo (kernel) assume o controle e inicia os serviços (rede, programas). Quando termina, a instância passa para «em execução» e aceita conexões. Dá para pedir que, no primeiro boot, um script de inicialização rode sozinho (instalar um programa, criar um usuário). Esse recurso depende do provedor e da imagem; veja a documentação.',
            `#!/bin/bash
# ilustrativo, não executado aqui: sintaxe e recursos variam por provedor e imagem
apt-get update
apt-get install -y nginx
# nunca coloque senhas ou chaves neste script: ele pode ser lido por outros`
          ),
          sl(
            'Imagens públicas, próprias e atualização',
            'Existem imagens oferecidas pelo provedor, por terceiros e as que você mesmo cria a partir de um servidor já configurado (às vezes chamadas imagem padrão da empresa). Cada uma tem prós e contras. A imagem de terceiros pode ter software adulterado ou desatualizado: use origens confiáveis e verificadas. A imagem própria dá uniformidade, mas envelhece: o sistema operacional recebe correções de segurança (patches) o tempo todo, e uma imagem de meses atrás nasce com falhas conhecidas. Por isso é preciso atualizar o sistema ao subir a instância e refazer as imagens periodicamente.'
          ),
          sl(
            'Disco raiz: cuidado com o que fica nele',
            'Tudo que existe no disco raiz vai junto quando você cria uma imagem a partir dele: senhas gravadas, chaves privadas, arquivos de teste com dados de clientes. Erro comum: «tirar um retrato» do servidor, compartilhar a imagem e vazar segredos que estavam dentro. Defesas: guarde segredos em um cofre de segredos, nunca na imagem; remova arquivos sensíveis antes de criar a imagem; não torne imagens públicas sem revisar o conteúdo. Dados do usuário devem ficar em discos de dados ou outros serviços, não no disco raiz, para que a instância seja descartável e substituível.'
          ),
          sl(
            'Imutável versus ajustar à mão',
            'Há duas formas de operar. Na primeira, você entra no servidor e corrige coisas à mão: rápido, mas cada servidor vira único e difícil de reproduzir. Na segunda, a instância é tratada como descartável: para mudar algo, você cria uma imagem nova e troca as instâncias velhas pelas novas. Isso facilita voltar atrás e reduz diferenças entre servidores. A ideia continua no curso de Infraestrutura como Código. Para um iniciante, o essencial é: imagem = molde; instância = cópia em uso; atualize sempre e não guarde segredos nelas.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que é uma imagem na nuvem?', 'c', [
          'Uma foto da tela do servidor tirada pelo painel do provedor',
          'Um disco virtual que muda toda vez que a instância é reiniciada',
          'Uma cópia congelada de um disco com sistema operacional e programas, usada como molde',
          'Uma rede privada que liga várias instâncias entre si'
        ], 'Imagem é o molde de onde a instância é criada. Foto de tela, disco que muda e rede privada são outras coisas.'),
        mcq('q2', 'Várias instâncias foram criadas a partir da mesma imagem. Alterar arquivos dentro de uma instância muda a imagem?', 'a', [
          'Não, a instância é uma cópia, e a imagem original permanece igual',
          'Sim, todas as instâncias criadas da mesma imagem passam a ter a mudança automaticamente',
          'Sim, mas só se a instância estiver na mesma região da imagem',
          'Não, porque instâncias não aceitam alteração depois de criadas'
        ], 'Como fôrma e bolo: a imagem é só um molde e a mudança fica na cópia. As outras instâncias também não são afetadas e instâncias podem ser alteradas normalmente.'),
        mcq('q3', 'Qual é a sequência correta no boot de uma instância?', 'd', [
          'Serviços, núcleo do sistema, carregador de boot e firmware',
          'Núcleo do sistema, firmware, serviços e carregador de boot',
          'Carregador de boot, serviços, firmware e núcleo do sistema',
          'Firmware, carregador de boot, núcleo do sistema e serviços'
        ], 'O firmware acha o disco, o carregador coloca o núcleo na memória, o núcleo assume e inicia serviços. As outras ordens invertem as dependências.'),
        fill('q4', 'Complete: as correções de segurança que o sistema operacional recebe chamam-se ___.', `correcoes_de_seguranca = ___   # em ingles: patches`, ['patches', 'patch'], 'Patches corrigem falhas conhecidas; uma imagem antiga já nasce sem eles.'),
        mcq('q5', 'Uma equipe criou uma imagem a partir de um servidor que tinha uma chave privada gravada no disco raiz e a tornou pública. Qual é o risco?', 'b', [
          'A imagem deixa de funcionar porque chaves privadas bloqueiam o boot',
          'Qualquer pessoa que usar a imagem terá acesso à chave privada',
          'A chave se apaga sozinha quando a imagem é copiada',
          'O provedor passa a cobrar a mais por imagens com segredos'
        ], 'Tudo do disco raiz vai junto na imagem, inclusive segredos. As chaves não bloqueiam o boot, não se apagam e não geram cobrança extra.'),
        mcq('q6', 'Por que uma imagem criada há muitos meses merece atenção antes de ser usada?', 'c', [
          'Ela perde a compatibilidade com a região onde foi criada e só funciona em outra região do provedor',
          'Ela só aceita criar instâncias pequenas por causa da idade',
          'Ela pode conter falhas de segurança que já foram corrigidas em versões mais novas',
          'Ela é apagada pelo provedor após alguns meses de inatividade'
        ], 'O sistema operacional é corrigido continuamente; imagem antiga leva falhas conhecidas. Região, tamanho e apagamento automático não são consequências da idade.'),
        mcq('q7', 'Para uma instância descartável e fácil de reproduzir, qual prática é mais adequada?', 'a', [
          'Gerar uma imagem nova a cada mudança e trocar as instâncias antigas',
          'Entrar em cada servidor e ajustar à mão, deixando cada um com configuração própria',
          'Guardar os dados do usuário no disco raiz para serem copiados com a imagem',
          'Copiar chaves privadas para dentro da imagem para facilitar o acesso'
        ], 'Imagens novas e substituição reduzem diferenças. Ajustes manuais tornam cada servidor único; dados e chaves no disco raiz são más práticas.'),
        fill('q8', 'Complete: o programa mínimo que procura o disco raiz no início do boot é o ___.', `___ -> carregador -> nucleo -> servicos   # o 1o passo`, ['firmware'], 'O firmware é o primeiro passo do boot e entrega o controle ao carregador.')
      ]
    },
    {
      id: 'ccb-07-acessando-um-servidor-chaves-e-conexao-segura',
      title: 'Acessando um servidor: chaves e conexão segura',
      goal: 'Entender, em conceito, o par de chaves pública e privada, como a conexão segura prova identidade sem enviar a chave privada e as regras para protegê-la.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Como entrar em um servidor remoto',
            'Seu servidor está num datacenter distante e não tem teclado nem tela. Para administrá-lo você abre uma conexão remota segura, que cifra tudo o que passa pela internet. O protocolo mais comum para isso em servidores Linux se chama SSH. Para provar quem você é, em vez de uma senha (que pode ser adivinhada ou roubada), usa-se um PAR DE CHAVES. Neste tema tudo é conceitual e ilustrativo: não geramos chaves reais aqui, e nenhum comando dos exemplos foi executado.'
          ),
          sl(
            'O par de chaves: cadeado e chave',
            'O par tem duas partes ligadas matematicamente. A chave PÚBLICA é como um cadeado aberto: pode ser copiada para vários servidores e até mostrada a todos, porque sozinha só serve para trancar (verificar). A chave PRIVADA é a chave desse cadeado: fica só com você, em seu computador, e nunca deve ser enviada, copiada para chat, e-mail, repositório ou imagem. Analogia: você pode espalhar cadeados abertos por vários armários, mas só você tem a chave que os abre. Quem pega a sua chave privada pode entrar como você em todos os servidores que aceitam o seu cadeado.'
          ),
          sl(
            'Como a prova funciona',
            'O servidor guarda a sua chave pública. Ao conectar, ele envia um desafio, um valor aleatório, e o seu computador, usando a chave privada, produz uma assinatura que só o dono da privada consegue gerar. O servidor confere com a pública e libera. Repare: a chave privada NUNCA viaja pela rede; só a prova viaja. Também há o sentido inverso: na primeira conexão o seu cliente mostra a impressão digital (um resumo da identidade) do servidor para você conferir, evitando ser enganado por um servidor falso que se passa pelo verdadeiro.',
            `# ilustrativo, não executado aqui; sintaxe e opções variam por versão e provedor
ssh -i <CAMINHO-DA-CHAVE-PRIVADA> usuario@192.0.2.10
# <CAMINHO-DA-CHAVE-PRIVADA> e um placeholder: nunca publique o conteudo desse arquivo
# 192.0.2.10 e um endereco de documentacao, nao um servidor real`
          ),
          sl(
            'Cuidados com a chave privada',
            'Regras de ouro: 1) uma pessoa, uma chave: não compartilhe a mesma chave entre pessoas, para saber quem fez o quê e poder revogar só a de quem saiu; 2) proteja o arquivo da chave com senha (frase-senha) e com permissões do sistema que só o dono possa ler; 3) nunca coloque no repositório de código, no chat ou na imagem do servidor; 4) se suspeitar de vazamento, REVOGUE: remova a chave pública dos servidores e gere um par novo (rotação); 5) apague as chaves de quem não precisa mais de acesso. Erros comuns: subir a chave por engano para um repositório e deixar a mesma chave por anos.'
          ),
          sl(
            'Reduzindo o risco além das chaves',
            'Mesmo com chaves, o ideal é diminuir a exposição. O acesso remoto não precisa estar aberto a toda a internet: restrinja de onde ele pode vir (regras de firewall, tema que veremos mais adiante no curso) e use autenticação multifator quando o serviço oferecer. Existem também formas de acesso gerenciado, em que o provedor abre uma sessão sem expor porta alguma, com registro de quem entrou; os detalhes dependem do serviço (consulte a documentação). Registros de acesso são úteis, mas não devem guardar dados pessoais além do necessário. Recordar: o acesso ao servidor é responsabilidade do cliente.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual das duas chaves do par pode ser compartilhada com segurança?', 'a', [
          'A chave pública',
          'A chave privada, protegida por uma frase-senha',
          'Nenhuma, porque o protocolo proíbe divulgar qualquer chave',
          'As duas, desde que o servidor seja seu'
        ], 'A pública é como o cadeado aberto, feita para ser distribuída. A privada prova identidade e não deve sair do seu computador.'),
        mcq('q2', 'Durante a conexão, o que viaja pela rede para provar que você é o dono do par de chaves?', 'c', [
          'A própria chave privada, cifrada com a senha do usuário e protegida durante o trajeto',
          'Uma cópia da chave privada que o servidor guarda desde o cadastro do usuário',
          'Uma assinatura gerada com a chave privada, e não a chave em si',
          'Uma senha em texto simples escolhida pelo usuário na primeira conexão ao servidor'
        ], 'A privada fica no seu computador e só gera a assinatura do desafio; o servidor confere com a pública. Enviar a privada, mesmo cifrada, seria um risco desnecessário.'),
        mcq('q3', 'Um colega diz que subiu a chave privada no repositório do projeto «só por um minuto». Qual é a ação correta?', 'b', [
          'Nada, pois apagar o arquivo do repositório resolve o caso',
          'Tratar como vazada: remover a chave pública dos servidores, gerar um par novo e revisar o acesso',
          'Trocar só o nome do arquivo para que ninguém o encontre',
          'Pedir ao provedor para esconder o repositório por alguns dias'
        ], 'O histórico do repositório guarda o arquivo e cópias podem existir; só a revogação e a rotação eliminam o risco. Apagar ou renomear o arquivo não desfaz a exposição.'),
        fill('q4', 'Complete: a chave que só você deve possuir, e nunca compartilhar, é a chave ___.', `chave ___   # fica so com o dono`, ['privada'], 'A chave privada comprova a identidade e jamais deve sair do dono.'),
        mcq('q5', 'Qual é a vantagem de cada pessoa ter a sua própria chave em vez de todos usarem uma só?', 'b', [
          'Aumenta a velocidade da conexão com o servidor, porque cada chave abre um canal próprio',
          'Permite saber quem fez cada acesso e revogar só a chave de quem saiu',
          'Dispensa o uso de firewalls para limitar o acesso',
          'Faz o servidor aceitar conexões de qualquer lugar sem verificar'
        ], 'Chaves individuais dão rastreabilidade e revogação pontual. Não aceleram conexão e não substituem firewall nem verificação.'),
        mcq('q6', 'Na primeira conexão, o cliente mostra a impressão digital do servidor. Para que serve conferi-la?', 'd', [
          'Comprovar para o servidor que a sua chave privada é válida e que o par foi gerado corretamente',
          'Medir a latência entre o seu computador e o datacenter',
          'Cifrar os arquivos que serão enviados depois',
          'Evitar ser enganado por um servidor falso que se passa pelo verdadeiro'
        ], 'A impressão digital identifica o servidor para você, o inverso da prova da chave privada. Não mede latência nem cifra arquivos.'),
        mcq('q7', 'Qual prática diminui a exposição do acesso remoto a um servidor?', 'b', [
          'Deixar a conexão aberta a toda a internet, pois a chave já protege',
          'Restringir de onde a conexão pode vir e usar autenticação multifator quando houver',
          'Guardar a chave privada na imagem para que esteja presente em todo servidor novo',
          'Usar a mesma chave em cada servidor e por muitos anos'
        ], 'Reduzir a origem permitida e somar um segundo fator diminui a superfície de ataque. Chave na imagem e reuso prolongado aumentam o risco.'),
        fill('q8', 'Complete: trocar um par de chaves por outro novo, depois de remover o antigo, chama-se ___ de chaves.', `rotacao = trocar o par de chaves; palavra: ___`, ['rotacao', 'rotação'], 'Rotação substitui o par; é o passo que encerra o acesso da chave vazada.')
      ]
    },
    {
      id: 'ccb-08-redes-virtuais-ips-e-portas',
      title: 'Redes virtuais, IPs e portas',
      goal: 'Entender rede virtual, endereço IP, sub-rede, notação de prefixo, porta e a diferença entre público e privado, usando o módulo ipaddress do Python.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Rede virtual: o seu quarteirão privado',
            'Uma REDE VIRTUAL é uma rede privada que você define por software dentro da nuvem, isolada das redes de outros clientes. Seus servidores são colocados nela e conversam entre si como se estivessem no mesmo escritório. Você escolhe a faixa de endereços e como a rede se divide. Analogia: a nuvem é a cidade; a rede virtual é o seu condomínio fechado, com ruas internas só suas. Para o básico de redes (camadas, DNS, roteamento), veja o curso de Redes; aqui vemos só o necessário para usar a nuvem.'
          ),
          sl(
            'IP, sub-rede e notação com barra',
            'Um ENDEREÇO IP identifica uma máquina na rede, como 10.0.1.25 (quatro números de 0 a 255). Uma SUB-REDE é um pedaço da rede virtual, útil para separar funções (por exemplo, uma parte para servidores web e outra para bancos de dados). Para descrever uma faixa usa-se a notação com barra: 10.0.0.0/16 significa que os primeiros 16 bits (os dois primeiros números) são fixos e o resto varia. Quanto MAIOR o número depois da barra, MENOR a faixa: /16 tem 65.536 endereços, /24 tem 256, /32 é um único endereço. Provedores costumam reservar alguns endereços de cada sub-rede; confira na documentação.'
          ),
          sl(
            'Público x privado, e portas',
            'IP PRIVADO só vale dentro da rede e não é acessível da internet; as faixas reservadas para isso são 10.0.0.0/8, 172.16.0.0/12 e 192.168.0.0/16. IP PÚBLICO é alcançável pela internet. A PORTA é um número de 0 a 65535 que indica qual serviço dentro da máquina deve atender: 443 para páginas seguras (HTTPS), 80 para páginas sem cifra (HTTP), 22 para acesso remoto seguro (SSH). Analogia: o IP é o endereço do prédio e a porta é o número do apartamento. Nos exemplos usamos IPs de documentação como 192.0.2.10, 198.51.100.7 e 203.0.113.10, reservados para exemplos e nunca de máquinas reais.'
          ),
          sl(
            'Calculando com ipaddress',
            'Código executado de verdade (módulo ipaddress, da biblioteca padrão do Python). ip_network cria um objeto de faixa; num_addresses conta endereços; subnets divide a faixa em pedaços de /24; o operador «in» pergunta se um IP está dentro de uma faixa. Na última parte, uma lista das três faixas privadas decide se um IP é privado ou público. Repare que 10.0.1.25 está na segunda sub-rede (10.0.1.0/24), não na primeira: o terceiro número decide.',
            `import ipaddress

rede = ipaddress.ip_network("10.0.0.0/16")
print(rede, "tem", rede.num_addresses, "enderecos")

sub = list(rede.subnets(new_prefix=24))[:3]
print("primeiras sub-redes:", [str(s) for s in sub])

servidor = ipaddress.ip_address("10.0.1.25")
print(servidor, "esta na sub-rede", sub[1], "?", servidor in sub[1])

privadas = [ipaddress.ip_network(n) for n in ("10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16")]
for texto in ("10.0.1.25", "198.51.100.7"):
    ip = ipaddress.ip_address(texto)
    tipo = "privado" if any(ip in n for n in privadas) else "publico"
    print(texto, "->", tipo)

# saída real (executado de verdade):
# 10.0.0.0/16 tem 65536 enderecos
# primeiras sub-redes: ['10.0.0.0/24', '10.0.1.0/24', '10.0.2.0/24']
# 10.0.1.25 esta na sub-rede 10.0.1.0/24 ? True
# 10.0.1.25 -> privado
# 198.51.100.7 -> publico`
          ),
          sl(
            'Boas práticas e segurança',
            'Planeje as faixas antes de criar a rede: faixas que se sobrepõem a outras redes (do escritório, de outra nuvem) dificultam ligá-las depois. Deixe recursos sensíveis (bancos de dados, discos) em sub-redes privadas, sem IP público: se não há IP público, não há caminho direto da internet até eles. Só o que precisa receber o público (por exemplo, o ponto de entrada de um site) deve ter IP público. A rede, portanto, é a primeira camada de defesa; as regras que dizem quem pode falar com quem são o tema seguinte.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Quantos endereços tem a faixa 10.0.0.0/24?', 'd', [
          '24',
          '65.536',
          '1.024',
          '256'
        ], 'O /24 deixa 8 bits livres, ou seja, 2 elevado a 8 = 256 endereços. 65.536 é a faixa /16.'),
        mcq('q2', 'Qual das opções descreve uma faixa MAIOR em número de endereços?', 'a', [
          '10.0.0.0/16',
          '10.0.0.0/24',
          '10.0.0.0/28',
          '10.0.0.0/32'
        ], 'Quanto menor o número depois da barra, maior a faixa: /16 tem 65.536 endereços, /24 tem 256, /28 tem 16 e /32 tem 1.'),
        mcq('q3', 'Qual IP é privado?', 'd', [
          '198.51.100.7',
          '203.0.113.10',
          '192.0.2.10',
          '192.168.0.15'
        ], '192.168.0.0/16 é faixa privada. Os outros três são endereços de documentação, usados em exemplos como se fossem públicos.'),
        fill('q4', 'Complete: a porta usada por padrão para páginas seguras (HTTPS) é a ___.', `porta_https = ___`, ['443'], 'HTTPS usa a porta 443; HTTP usa 80 e SSH, 22.'),
        mcq('q5', 'Um banco de dados da empresa não precisa ser acessado pela internet. Qual é a melhor posição para ele?', 'd', [
          'Na sub-rede pública, com IP público e senha forte',
          'Fora da rede virtual, solto na região',
          'Na mesma faixa de IPs do site, com a porta 22 aberta ao mundo',
          'Em uma sub-rede privada, sem IP público'
        ], 'Sem IP público não há caminho direto da internet. Senha forte não substitui estar escondido, e as outras opções aumentam a exposição.'),
        mcq('q6', 'Na simulação, por que 10.0.1.25 está na sub-rede 10.0.1.0/24?', 'c', [
          'Porque o último número, 25, é maior que o prefixo 24 da faixa',
          'Porque 10.0.1.25 é um IP público',
          'Porque os três primeiros números coincidem com a faixa /24',
          'Porque cada sub-rede /24 começa em 10.0.1.0'
        ], 'Em /24, os três primeiros números são fixos e só o último varia; 10.0.1.25 compartilha 10.0.1. Começar em 10.0.1.0 é consequência, não o motivo, e o IP é privado.'),
        mcq('q7', 'Duas redes que você quer conectar usam a mesma faixa 10.0.0.0/16. Qual é o problema?', 'b', [
          'A conexão fica mais lenta por causa de IPs repetidos, já que cada pacote precisa ser reenviado duas vezes',
          'Faixas sobrepostas dificultam ligar as duas redes, pois os endereços se confundem',
          'O provedor cobra o dobro por faixas privadas',
          'As duas redes passam a compartilhar os discos entre si'
        ], 'Endereços iguais em redes diferentes impedem o roteamento correto. Não afeta velocidade, preço nem armazenamento.'),
        fill('q8', 'Complete: o número que indica qual serviço dentro da máquina deve atender ao pedido é a ___.', `ip:___   # 10.0.1.25:443`, ['porta'], 'O IP encontra a máquina; a porta encontra o serviço dentro dela.')
      ]
    },
    {
      id: 'ccb-09-firewalls-e-grupos-de-seguranca',
      title: 'Firewalls e grupos de segurança',
      goal: 'Entender regras de entrada e saída, negar por padrão, menor exposição e avaliar regras com um avaliador simples executado.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é um firewall virtual',
            'Um firewall é um porteiro: confere o tráfego de rede e decide se deixa passar. Na nuvem ele aparece como GRUPO DE SEGURANÇA ou regras de rede ligadas aos seus servidores. Cada regra descreve um tipo de tráfego permitido: o protocolo (tcp, udp), a porta e a origem (de quais IPs). Existem regras de ENTRADA (tráfego que chega ao servidor) e de SAÍDA (tráfego que o servidor envia). Ele é uma camada de rede; não entende a lógica do seu aplicativo, então não substitui validação de dados e autenticação.'
          ),
          sl(
            'Negar por padrão e menor exposição',
            'O princípio central é NEGAR POR PADRÃO: se nenhuma regra permite um tráfego, ele é bloqueado. Você só abre o necessário (menor exposição). Pergunte para cada regra: qual porta, para quem e por quê? A origem 0.0.0.0/0 significa «qualquer endereço da internet»; /32 significa «um único IP». Erro comum: abrir o acesso remoto (porta 22) ou a porta do banco de dados para 0.0.0.0/0 «só para testar» e esquecer aberto. Correção: limitar a origem ao IP do escritório ou do administrador, e manter o banco em rede privada.'
          ),
          sl(
            'Avaliador de regras em Python',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A função permitido percorre as regras e retorna True assim que uma casa com protocolo, porta e origem (usando ipaddress para testar se o IP de origem pertence à faixa). Se nenhuma regra casar, a última linha devolve False: é a negação por padrão. As regras de exemplo permitem HTTPS de qualquer lugar e acesso remoto só de 203.0.113.10 (IP de documentação).',
            `import ipaddress

regras_entrada = [
    {"protocolo": "tcp", "porta": 443, "origem": "0.0.0.0/0"},
    {"protocolo": "tcp", "porta": 22,  "origem": "203.0.113.10/32"},
]

def permitido(regras, protocolo, porta, origem):
    for r in regras:
        if (r["protocolo"] == protocolo and r["porta"] == porta
                and ipaddress.ip_address(origem) in ipaddress.ip_network(r["origem"])):
            return True
    return False   # nenhuma regra casou: nega por padrao

testes = [("tcp", 443, "198.51.100.7"),
          ("tcp", 22, "203.0.113.10"),
          ("tcp", 22, "198.51.100.7"),
          ("tcp", 3306, "203.0.113.10")]
for t in testes:
    print(t, "->", "PERMITIDO" if permitido(regras_entrada, *t) else "NEGADO")

# saída real (executado de verdade):
# ('tcp', 443, '198.51.100.7') -> PERMITIDO
# ('tcp', 22, '203.0.113.10') -> PERMITIDO
# ('tcp', 22, '198.51.100.7') -> NEGADO
# ('tcp', 3306, '203.0.113.10') -> NEGADO`
          ),
          sl(
            'Lendo os resultados',
            'O primeiro teste passou pela regra de HTTPS aberta ao mundo (uma página pública precisa disso). O segundo passou pela regra do administrador. O terceiro tentou a porta 22 de outro IP e foi negado: não existe regra para ele. O quarto tentou a porta 3306 (usada por um banco de dados) e foi negado mesmo vindo do IP do administrador, porque não há regra para essa porta. Percebeu? Em vez de listar o que bloquear, listamos só o que permitir, e todo o resto fica fechado sem esforço.'
          ),
          sl(
            'Regras de saída, estado e revisão',
            'Regras de saída também importam: um servidor invadido tentará falar com a internet. Limitar a saída ao necessário reduz o estrago, embora muitos ambientes permitam saída ampla por padrão; veja a documentação do provedor. Muitos firewalls de nuvem são «com estado»: quando uma conexão de entrada é permitida, a resposta volta sem regra extra (confirme no serviço). Revise as regras periodicamente, apague as que não usa e mantenha registros de tráfego negado, sem guardar dados pessoais além do necessário. A configuração desses grupos é responsabilidade do cliente.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que significa negar por padrão?', 'c', [
          'Todo tráfego é liberado até alguém criar uma regra de bloqueio',
          'Só o tráfego de saída precisa de regras',
          'O tráfego é bloqueado quando não existe regra que o permita',
          'O firewall bloqueia tudo, inclusive o que tem regra de permissão'
        ], 'Negar por padrão quer dizer que só passa o que está explicitamente permitido. As outras descrições invertem ou anulam o princípio.'),
        mcq('q2', 'Qual regra de entrada é a mais segura para o acesso remoto de um administrador com IP fixo?', 'a', [
          'Porta 22, origem do IP do administrador com /32',
          'Porta 22, origem 0.0.0.0/0, para qualquer administrador conectar de onde estiver',
          'Qualquer porta, origem do IP do administrador',
          'Porta 22 e 3306, origem 0.0.0.0/0'
        ], 'Limitar a porta necessária e a origem exata (/32) reduz a exposição. Abrir ao mundo ou liberar todas as portas amplia a superfície.'),
        mcq('q3', 'Na simulação, a tentativa tcp 3306 vinda de 203.0.113.10 foi negada. Por quê?', 'b', [
          'Porque o IP 203.0.113.10 foi bloqueado em uma regra',
          'Porque não há regra que permita a porta 3306',
          'Porque a porta 3306 só aceita conexões de saída',
          'Porque o protocolo tcp não pode usar a porta 3306'
        ], 'Sem regra para a porta, a negação por padrão se aplica, mesmo vindo do IP do administrador. Não existe regra de bloqueio e o protocolo é válido.'),
        fill('q4', 'Complete: a origem 0.0.0.0/0 significa qualquer endereço da ___.', `origem 0.0.0.0/0 = qualquer endereco da ___`, ['internet'], '0.0.0.0/0 abre para o mundo todo; use só quando o serviço precisa ser público.'),
        mcq('q5', 'Qual é o erro de abrir a porta de um banco de dados para 0.0.0.0/0 «só para testar»?', 'd', [
          'O banco deixa de aceitar conexões internas da própria rede',
          'O provedor passa a cobrar a mais por cada tentativa de conexão externa',
          'O firewall apaga as regras de entrada que já existiam',
          'Qualquer pessoa na internet pode tentar se conectar ao banco, e a regra pode ser esquecida aberta'
        ], 'Aberto ao mundo, o banco recebe tentativas de qualquer origem; o risco aumenta quando a regra fica esquecida. Não bloqueia conexões internas, não cobra por tentativa e não apaga regras.'),
        mcq('q6', 'Qual é uma limitação do firewall de rede?', 'a', [
          'Não entende a lógica do aplicativo, então não substitui validação e autenticação',
          'Só funciona para servidores com IP privado',
          'Não consegue bloquear nenhuma porta',
          'Só permite controlar tráfego de saída'
        ], 'O firewall decide por IP, porta e protocolo, não conhece regras de negócio. Funciona com IP público e privado, bloqueia portas e controla os dois sentidos.'),
        mcq('q7', 'Por que revisar regras antigas de firewall periodicamente?', 'd', [
          'As regras expiram sozinhas depois de seis meses e precisam ser recriadas para continuar valendo',
          'O provedor cobra por cada regra criada ao longo dos anos',
          'Regras antigas deixam de ser avaliadas e passam a bloquear tudo',
          'Regras esquecidas deixam portas abertas sem necessidade, ampliando a exposição'
        ], 'Regras sem uso aumentam a superfície de ataque. Regras não expiram sozinhas, não têm cobrança por idade e continuam sendo avaliadas.'),
        fill('q8', 'Complete: as regras que controlam o tráfego que chega ao servidor são as de ___.', `regras de ___ = trafego que chega ao servidor`, ['entrada'], 'Entrada trata do que chega; saída trata do que o servidor envia.')
      ]
    },
    {
      id: 'ccb-10-armazenamento-em-bloco-discos-de-servidores',
      title: 'Armazenamento em bloco: discos de servidores',
      goal: 'Entender discos em bloco ligados a servidores, desempenho, snapshots e cuidados com criptografia e descarte, com uma simulação executada.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é armazenamento em bloco',
            'Armazenamento em BLOCO é um disco virtual cru: um grande conjunto de blocos numerados (pedaços de tamanho fixo) onde o sistema operacional do servidor cria seu sistema de arquivos e escreve. Para o servidor, ele se parece com um disco comum ligado à máquina, embora fique em outros equipamentos, acessado pela rede. Você o ANEXA a uma instância, formata e usa. Em geral, um disco desses é anexado a uma instância por vez (alguns serviços têm exceções, confira a documentação) e sobrevive ao servidor: dá para desanexar e anexar em outro. É o tipo ideal para disco de sistema e para bancos de dados, que precisam de acesso rápido e de blocos alterados no lugar.'
          ),
          sl(
            'Desempenho: IOPS, vazão e latência',
            'Três medidas descrevem o desempenho de um disco. IOPS: quantas operações de leitura ou escrita por segundo (importante com muitos acessos pequenos, como um banco). VAZÃO: quantos megabytes por segundo (importante para arquivos grandes). LATÊNCIA: quanto tempo cada operação leva. O desempenho depende do tipo e do tamanho do disco contratado e muitas vezes do tamanho da instância: confira a documentação. Erro comum: comprar espaço sem olhar o desempenho e descobrir que o banco ficou lento, ou pagar por desempenho que o programa não usa.'
          ),
          sl(
            'Snapshots: retratos do disco',
            'SNAPSHOT é uma cópia de um disco em um instante. Serve para voltar atrás depois de um erro, criar um disco novo igual a outro e proteger-se de falhas simples. Em geral, snapshots são INCREMENTAIS: o primeiro guarda tudo, os seguintes guardam só os blocos que mudaram desde o anterior, o que economiza espaço e tempo. Restaurar é criar um novo disco a partir do snapshot. Mas snapshot não é uma política de backup completa: ele pode ficar na mesma região e na mesma conta e acabar apagado junto, por erro ou por invasão. Veremos cópias e durabilidade mais adiante no curso.'
          ),
          sl(
            'Simulação de snapshot por blocos',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo e usa estruturas especiais. O «disco» é uma lista de 4 blocos. O snapshot 1 copia o estado atual com list(disco). Depois alteramos o bloco 2 e tiramos o snapshot 2. A compreensão de lista compara bloco a bloco e mostra o que mudou: só o bloco de posição 2 (a contagem começa em 0). Um snapshot incremental real guardaria só esse bloco. Restaurar é voltar à cópia do snapshot 1.',
            `disco = ["A", "B", "C", "D"]          # 4 blocos de dados
snapshot1 = list(disco)               # copia do estado atual (simplificado)
disco[2] = "X"                        # o servidor altera o bloco 2
snapshot2 = list(disco)
alterados = [i for i in range(len(disco)) if snapshot1[i] != snapshot2[i]]
print("disco agora:   ", disco)
print("snapshot 1:    ", snapshot1)
print("blocos que mudaram entre os snapshots:", alterados)
disco = list(snapshot1)               # restaurar = voltar ao snapshot 1
print("disco restaurado:", disco)

# saída real (executado de verdade):
# disco agora:    ['A', 'B', 'X', 'D']
# snapshot 1:     ['A', 'B', 'C', 'D']
# blocos que mudaram entre os snapshots: [2]
# disco restaurado: ['A', 'B', 'C', 'D']`
          ),
          sl(
            'Segurança e descarte',
            'Discos têm dados e merecem cuidado. Ative a CRIPTOGRAFIA EM REPOUSO (os dados são gravados cifrados e só são lidos com a chave de quem tem permissão), disponível em muitos serviços conforme a documentação. Controle quem pode criar, anexar, copiar e apagar discos e snapshots: um snapshot compartilhado por engano com outra conta expõe todos os dados do disco. Ao descartar um disco que continha dados pessoais, apague-o de acordo com a política de eliminação da organização e lembre dos snapshots, que também contêm esses dados. Discos «órfãos» (sem servidor) continuam custando: faça inventário periódico.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual tipo de armazenamento é o mais indicado para o disco de sistema e para um banco de dados em um servidor?', 'c', [
          'Armazenamento de objetos acessado por API',
          'A memória RAM da instância, por ser a mais rápida',
          'Armazenamento em bloco',
          'Um balde público de arquivos'
        ], 'Bloco entrega acesso rápido e alteração no lugar, o que bancos e sistemas exigem. Objetos e baldes são acessados por API e substituem o objeto inteiro.'),
        mcq('q2', 'Qual medida de desempenho conta quantas leituras e escritas por segundo o disco aguenta?', 'd', [
          'Vazão em MB por segundo',
          'Tamanho em GB',
          'Número de snapshots',
          'IOPS'
        ], 'IOPS mede operações por segundo. Vazão mede megabytes; tamanho é capacidade; snapshots são cópias.'),
        mcq('q3', 'Na simulação, entre o snapshot 1 (A, B, C, D) e o snapshot 2 (A, B, X, D), quais blocos mudaram?', 'b', [
          'Os blocos de posição 0 e 1',
          'Só o bloco de posição 2',
          'Os quatro blocos, pois o snapshot copia o disco inteiro',
          'Zero blocos, pois o disco foi restaurado'
        ], 'A posição 2 trocou de C para X; os outros são iguais. O snapshot incremental guardaria só esse bloco.'),
        fill('q4', 'Complete: a cópia de um disco em um instante, usada para voltar atrás, chama-se ___.', `copia_do_disco_em_um_instante = ___`, ['snapshot'], 'Snapshot é o retrato do disco; geralmente incremental.'),
        mcq('q5', 'Por que um snapshot, sozinho, não é uma boa política de backup?', 'c', [
          'Ele guarda só metade dos blocos de cada disco',
          'Ele deixa de funcionar quando o disco é criptografado',
          'Ele pode ficar na mesma região e conta e ser perdido junto com o disco, por erro ou invasão',
          'Ele só pode ser usado uma vez para restaurar'
        ], 'Snapshot local compartilha o destino do disco. Ele guarda os blocos necessários, funciona com disco cifrado e pode ser usado várias vezes.'),
        mcq('q6', 'Um banco de dados ficou lento embora o disco tenha bastante espaço livre. Qual é a hipótese mais plausível?', 'b', [
          'O disco está cheio de snapshots antigos que ocupam o espaço da memória',
          'O desempenho contratado (IOPS ou latência) não atende ao padrão de acesso do banco',
          'A instância está em outra região do mundo',
          'O banco perdeu o IP privado'
        ], 'Espaço livre e desempenho são coisas diferentes: um banco com muitos acessos pequenos depende de IOPS e latência. Snapshots não ocupam memória e região ou IP não explicam isso.'),
        mcq('q7', 'Para que serve a criptografia em repouso em um disco?', 'c', [
          'Aumentar a velocidade das leituras no disco',
          'Impedir que o disco seja anexado a outro servidor, mesmo para quem tem permissão',
          'Proteger os dados gravados, que só são lidos por quem tem permissão sobre a chave',
          'Substituir as regras de firewall do servidor'
        ], 'Ela protege o dado gravado contra leitura sem autorização. Não acelera, não impede anexar (quem tem permissão ainda pode) e não substitui firewall.'),
        fill('q8', 'Complete: anexar um disco de bloco a um servidor, em geral, é permitido a quantas instâncias por vez? Responda com o número.', `instancias_por_vez = ___`, ['1', 'uma', 'um'], 'Em geral, um disco de bloco é anexado a uma instância por vez; exceções dependem do serviço.')
      ]
    },
    {
      id: 'ccb-11-armazenamento-de-objetos-baldes-e-chaves',
      title: 'Armazenamento de objetos: baldes e chaves',
      goal: 'Entender balde, objeto, chave e metadados, que pastas são só prefixos, acesso por API e como evitar expor um balde por engano, com um mini armazenamento simulado.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Baldes, objetos e chaves',
            'No armazenamento de OBJETOS, os dados ficam em BALDES (contêineres de nome único). Cada OBJETO é um arquivo inteiro (foto, backup, relatório) com três partes: os dados, uma CHAVE (o nome único do objeto dentro do balde, como 2025/viagem/praia.txt) e METADADOS (informações sobre o objeto: tipo, data, rótulos). Você não monta isso como um disco: usa uma API pela internet com pedidos como PUT (guardar), GET (ler), LIST (listar) e DELETE (apagar). Cabe quantidade enorme de objetos, e o provedor cuida da distribuição e das cópias.'
          ),
          sl(
            'Sem pastas de verdade',
            'Painéis mostram «pastas», mas elas são uma ilusão: a chave é um texto só, com barras dentro. Quem lista com o PREFIXO 2025/viagem/ recebe todas as chaves que começam com esse texto, e o painel desenha como se fosse uma pasta. Consequências: renomear uma «pasta» significa copiar e apagar cada objeto; objetos não são editados no lugar (para mudar, você grava o objeto inteiro de novo); e é ótimo para dados grandes, de acesso por API, mas péssimo para um banco de dados que altera pedacinhos o tempo todo.'
          ),
          sl(
            'Mini armazenamento de objetos em Python',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A classe MiniObjetos guarda um dicionário de baldes; criar_balde cria um balde privado (publico=False); put grava o objeto com chave, dados e metadados; listar devolve as chaves que começam com um prefixo; get só devolve o conteúdo de balde privado para quem estiver autenticado. As chaves, os nomes e os conteúdos são todos fictícios.',
            `class MiniObjetos:
    def __init__(self):
        self.baldes = {}
    def criar_balde(self, nome, publico=False):
        self.baldes[nome] = {"publico": publico, "objetos": {}}
    def put(self, balde, chave, dados, **metadados):
        self.baldes[balde]["objetos"][chave] = {"dados": dados, "meta": metadados}
    def get(self, balde, chave, autenticado):
        b = self.baldes[balde]
        if not b["publico"] and not autenticado:
            return "403 acesso negado"
        return b["objetos"][chave]["dados"]
    def listar(self, balde, prefixo=""):
        return [k for k in self.baldes[balde]["objetos"] if k.startswith(prefixo)]

s = MiniObjetos()
s.criar_balde("fotos-teste")
s.put("fotos-teste", "2025/viagem/praia.txt", "dados-1", tipo="texto")
s.put("fotos-teste", "2025/viagem/serra.txt", "dados-2", tipo="texto")
s.put("fotos-teste", "2026/festa.txt", "dados-3", tipo="texto")
print(s.listar("fotos-teste"))
print(s.listar("fotos-teste", "2025/viagem/"))
print(s.get("fotos-teste", "2026/festa.txt", autenticado=False))
print(s.get("fotos-teste", "2026/festa.txt", autenticado=True))

# saída real (executado de verdade):
# ['2025/viagem/praia.txt', '2025/viagem/serra.txt', '2026/festa.txt']
# ['2025/viagem/praia.txt', '2025/viagem/serra.txt']
# 403 acesso negado
# dados-3`
          ),
          sl(
            'Lendo a saída',
            'A primeira linha lista todas as chaves do balde. A segunda, com o prefixo 2025/viagem/, mostra só duas: nada de pasta, só filtro por texto. A terceira, uma leitura sem autenticação de balde privado, é recusada com «403 acesso negado» (403 é o código HTTP de «proibido»). A quarta, autenticada, devolve o conteúdo. Nos serviços reais a autenticação usa credenciais e políticas de acesso de verdade, com privilégio mínimo: cada aplicação ganha só as ações e os baldes de que precisa.'
          ),
          sl(
            'O erro mais famoso: balde público por engano',
            'Muitos vazamentos de dados pessoais vieram de baldes deixados abertos ao público por configuração errada: qualquer pessoa com o endereço consegue ler tudo, e robôs procuram por isso. Defesas: mantenha baldes PRIVADOS por padrão; ative o bloqueio de acesso público quando o serviço oferecer; use políticas de acesso com privilégio mínimo; cifre os objetos em repouso; ative o versionamento (guarda versões antigas, protege contra apagar por engano) e registros de acesso, sem gravar dados pessoais neles. Se precisar publicar algo de propósito (um site estático), use um balde separado, só com conteúdo público, e nunca misture com dados de clientes. Ao tratar dados pessoais, lembre da LGPD: finalidade, minimização e segurança (visão geral; consulte orientação jurídica).'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que é a chave de um objeto?', 'a', [
          'O nome único do objeto dentro do balde',
          'A senha usada para cifrar o conteúdo do objeto',
          'O IP do servidor onde o objeto está guardado',
          'O tamanho máximo permitido para o objeto'
        ], 'Chave é o nome do objeto no balde (ex.: 2025/viagem/praia.txt). Não é senha, IP nem limite de tamanho.'),
        mcq('q2', 'Em um balde existem as chaves 2025/viagem/praia.txt, 2025/viagem/serra.txt e 2026/festa.txt. Listar com o prefixo 2025/viagem/ devolve quais?', 'c', [
          'Só a segunda',
          'As três',
          'As duas primeiras',
          'Zero chaves, pois pastas não existem'
        ], 'O prefixo filtra chaves que começam com aquele texto: as duas de 2025/viagem/. As pastas são só aparência, mas o filtro por prefixo funciona.'),
        mcq('q3', 'Qual é a consequência de «pastas» serem apenas prefixos?', 'b', [
          'Pastas vazias ocupam espaço em disco do servidor',
          'Renomear uma pasta exige copiar e apagar cada objeto com aquele prefixo',
          'Pastas vazias aceitam permissões diferentes de forma automática e independente dos objetos',
          'Dá para editar um objeto no lugar, sem regravá-lo'
        ], 'Como a chave é um texto, mudar o prefixo é mudar a chave de cada objeto. Não há pasta física, e objetos são regravados por inteiro, não editados no lugar.'),
        fill('q4', 'Complete: o contêiner de nome único onde ficam os objetos chama-se ___.', `objetos ficam dentro de um ___ (contentor de nome unico)`, ['balde', 'bucket'], 'Balde (em inglês, bucket) agrupa objetos e carrega as configurações de acesso.'),
        mcq('q5', 'Um balde com dados pessoais de clientes foi configurado como público. Qual é a correção mais adequada?', 'c', [
          'Mudar o nome do balde para que ninguém o encontre',
          'Apagar os metadados dos objetos e manter o balde público',
          'Torná-lo privado, ativar o bloqueio de acesso público e dar acesso só às aplicações que precisam',
          'Colocar uma senha na descrição do balde'
        ], 'Privado, com bloqueio de acesso público e privilégio mínimo, resolve a causa. Esconder o nome não protege (robôs varrem endereços) e apagar metadados não fecha o acesso.'),
        mcq('q6', 'Um balde ficou privado e uma leitura sem autenticação retornou 403. Isso indica que:', 'a', [
          'O controle de acesso funcionou, bloqueando quem não está autenticado',
          'O objeto foi apagado por engano e o balde ficou sem nenhum arquivo guardado',
          'A região do balde está fora do ar',
          'O servidor de arquivos ficou sem espaço em disco'
        ], '403 é «proibido»: a permissão foi negada como desejado. Objeto apagado daria outro erro, e região fora do ar ou falta de espaço também têm outros sintomas.'),
        mcq('q7', 'Para que serve o versionamento em um balde?', 'd', [
          'Acelerar o download dos objetos maiores',
          'Tornar o balde público para quem tem o link',
          'Impedir a criação de novos objetos',
          'Guardar versões antigas, o que ajuda a recuperar objetos sobrescritos ou apagados por engano'
        ], 'O versionamento mantém versões anteriores. Não acelera downloads, não altera a visibilidade e não impede novos objetos.'),
        fill('q8', 'Complete: o pedido de API que lê um objeto chama-se ___.', `GET le o objeto; PUT guarda o objeto. A leitura usa ___`, ['get'], 'GET lê; PUT guarda; DELETE apaga; LIST lista chaves.')
      ]
    },
    {
      id: 'ccb-12-armazenamento-de-arquivos-compartilhados',
      title: 'Armazenamento de arquivos compartilhados',
      goal: 'Entender o armazenamento de arquivos em rede, quando vários servidores acessam as mesmas pastas e comparar bloco, arquivo e objeto.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Uma pasta para vários servidores',
            'Armazenamento de ARQUIVOS é um sistema de arquivos (pastas, arquivos, permissões) oferecido pela rede. Vários servidores o MONTAM ao mesmo tempo e veem as mesmas pastas, como uma pasta compartilhada de escritório. Se o servidor A grava um arquivo, o servidor B o lê logo depois. Isso resolve o problema de duas ou mais cópias de um programa precisarem trabalhar sobre os mesmos arquivos, como imagens enviadas por usuários ou arquivos de configuração comuns. Os protocolos de acesso mais conhecidos têm nomes como NFS e SMB (conforme o serviço do provedor).'
          ),
          sl(
            'Como funciona e o que custa',
            'O servidor de arquivos recebe pedidos pela rede: abrir, ler, gravar, listar. Como cada operação atravessa a rede, a latência é maior do que a de um disco de bloco local. Em compensação, há capacidade que cresce e, em muitos serviços, cópias em várias zonas. Cuidados: quando dois servidores escrevem no mesmo arquivo ao mesmo tempo, pode haver conflitos (um sobrescreve o outro), então os programas usam travas (bloqueios) ou escrevem em arquivos separados. Controle também as permissões e a rede: só os servidores que precisam devem conseguir montar a pasta.'
          ),
          sl(
            'Bloco, arquivo ou objeto?',
            'Escolha pela forma de acesso. BLOCO: um disco para uma instância, baixa latência, ideal para sistema e banco. ARQUIVO: pasta compartilhada por vários servidores, com caminhos e permissões, bom para conteúdo comum que programas esperam em forma de pasta. OBJETO: acesso via API para qualquer cliente pela internet, ideal para fotos, backups e logs em grande volume; sem alteração no lugar. Erro comum: usar armazenamento de arquivos para guardar bilhões de objetos que só precisam ser lidos por API (mais caro e complexo) ou tentar rodar banco de dados sobre objetos.'
          ),
          sl(
            'Tabela comparativa executada',
            'O código monta uma tabela com três linhas, uma por tipo, e imprime com formatação de colunas (o «:8s» reserva 8 caracteres para o texto). É uma tabela didática dos usos típicos. O código foi executado e a saída abaixo é a real.',
            `linhas = [
    ("Bloco",   "1 servidor por vez",       "disco de sistema, banco de dados", "baixa latencia"),
    ("Arquivo", "varios servidores",        "pasta compartilhada",              "caminhos e permissoes"),
    ("Objeto",  "qualquer cliente via API", "fotos, backups, logs",             "chave + metadados"),
]
print(f"{'Tipo':8s}{'Quem acessa':28s}{'Uso tipico':36s}Ideia")
for t, q, u, i in linhas:
    print(f"{t:8s}{q:28s}{u:36s}{i}")

# saída real (executado de verdade):
# Tipo    Quem acessa                 Uso tipico                          Ideia
# Bloco   1 servidor por vez          disco de sistema, banco de dados    baixa latencia
# Arquivo varios servidores           pasta compartilhada                 caminhos e permissoes
# Objeto  qualquer cliente via API    fotos, backups, logs                chave + metadados`
          ),
          sl(
            'Como decidir: três perguntas',
            'Pergunta 1: quem acessa? Um servidor só, bloco; vários servidores querendo a mesma pasta, arquivo; qualquer cliente por API, objeto. Pergunta 2: como acessa? Altera pedaços no lugar e precisa de baixa latência, bloco; navega por pastas e caminhos, arquivo; grava e lê arquivos inteiros, objeto. Pergunta 3: quanto, e por quanto tempo? Volume enorme e retenção longa pesam a favor de objeto. Segurança vale para os três: controle de acesso mínimo, criptografia em repouso e em trânsito e eliminação quando os dados deixarem de ser necessários, em respeito à finalidade e à minimização da LGPD (visão geral).'
          )
        ]
      },
      questions: [
        mcq('q1', 'Três servidores web precisam ler e gravar as mesmas imagens enviadas por usuários, em um caminho de pasta. Qual armazenamento é o mais direto?', 'b', [
          'Um disco de bloco anexado a um dos servidores só',
          'Armazenamento de arquivos montado nos três servidores',
          'Um disco raiz separado em cada servidor',
          'Um balde privado com a chave de cada servidor gravada na imagem'
        ], 'Sistema de arquivos em rede permite montagem simultânea. Disco de bloco costuma ir a um servidor por vez; discos raiz separados dividiriam os dados; chaves na imagem violam boas práticas.'),
        mcq('q2', 'Qual é o tipo ideal para guardar o disco de sistema e um banco de dados de um servidor?', 'b', [
          'Objeto',
          'Bloco',
          'Arquivo em rede com muitos servidores escrevendo',
          'A memória RAM da instância, por ser a mais rápida'
        ], 'Bloco entrega baixa latência e alteração no lugar. Objetos substituem o arquivo inteiro e arquivos em rede têm latência maior.'),
        mcq('q3', 'Por que o armazenamento de arquivos em rede costuma ter latência maior que a de um disco de bloco local?', 'a', [
          'Porque cada operação atravessa a rede até o servidor de arquivos',
          'Porque os arquivos são pequenos demais',
          'Porque o sistema de arquivos em rede usa discos de menor capacidade',
          'Porque o protocolo só permite um usuário por vez'
        ], 'Cada abertura, leitura e gravação viaja pela rede. Tamanho dos arquivos, capacidade dos discos e exclusividade de usuário não são a causa.'),
        fill('q4', 'Complete: o tipo de armazenamento acessado por API, com chave e metadados, é o armazenamento de ___.', `armazenamento de ___   # chave + metadados`, ['objetos', 'objeto'], 'Objetos: balde, chave e metadados, acessados por API.'),
        mcq('q5', 'Dois servidores escrevem no mesmo arquivo ao mesmo tempo, sem nenhum cuidado. O que pode acontecer?', 'b', [
          'O arquivo é dividido automaticamente em duas versões, e ambas são guardadas sem perder nada',
          'Um sobrescrever o trabalho do outro, causando conflitos ou perda de dados',
          'O provedor transfere o arquivo para um balde público',
          'A pasta desaparece da rede'
        ], 'Sem travas ou separação, escritas simultâneas se atropelam. Não há divisão automática e o provedor não publica nada.'),
        mcq('q6', 'Uma empresa quer guardar bilhões de fotos de baixa alteração, lidas via API por um aplicativo. Qual é a escolha mais adequada?', 'b', [
          'Armazenamento de bloco em uma instância só',
          'Armazenamento de objetos',
          'Um disco raiz com as fotos dentro',
          'Armazenamento de arquivos em rede, com as fotos em uma só pasta'
        ], 'Objetos são feitos para grande volume, API e acesso por qualquer cliente. Bloco e disco raiz não escalam para isso, e uma só pasta em rede é mais cara e complexa.'),
        mcq('q7', 'Qual aspecto de segurança vale para os três tipos de armazenamento?', 'a', [
          'Controle de acesso mínimo, criptografia e eliminação dos dados quando não forem mais necessários',
          'Deixar o acesso público para facilitar a manutenção',
          'Guardar a chave de acesso dentro da pasta compartilhada',
          'Manter dados pessoais por prazo indefinido, caso sejam úteis um dia'
        ], 'Privilégio mínimo, criptografia e eliminação são práticas gerais. Acesso público, chave na pasta e retenção indefinida contrariam segurança e minimização.'),
        fill('q8', 'Complete: em armazenamento de arquivos, os servidores ___ a pasta para enxergá-la como se fosse local.', `servidor.___(pasta_de_rede)   # o servidor liga a pasta a si mesmo`, ['montam', 'montar', 'monta'], 'Montar é ligar o sistema de arquivos remoto a um caminho local do servidor.')
      ]
    },
    {
      id: 'ccb-13-durabilidade-e-copias-dos-dados',
      title: 'Durabilidade e cópias dos dados',
      goal: 'Distinguir durabilidade de disponibilidade, entender réplicas, calcular a chance de perder todas as cópias com valores fictícios e separar réplica de backup.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Durabilidade x disponibilidade',
            'São duas ideias diferentes. DURABILIDADE é a chance de os dados continuarem existindo ao longo do tempo, sem serem perdidos. DISPONIBILIDADE é a chance de os dados estarem acessíveis agora. Um serviço pode estar fora do ar por uma hora (indisponível) e, depois, ter todos os dados intactos (durável). O contrário também existe: um sistema que responde, mas perdeu informação. Analogia: um livro numa biblioteca fechada para obras é durável, mas indisponível naquele momento.'
          ),
          sl(
            'Réplicas: várias cópias',
            'A técnica básica para ter durabilidade é a RÉPLICA: manter várias cópias do mesmo dado em máquinas diferentes. Se uma máquina ou disco falha, as outras cópias seguem vivas e o sistema recria a cópia perdida em outro lugar. Quanto mais cópias e mais independentes entre si (em racks, zonas ou regiões diferentes), menor a chance de perder tudo. Mas há custo: cada cópia ocupa espaço (e custa) e manter as cópias iguais exige trabalho de rede. Provedores de armazenamento de objetos e de bancos gerenciados fazem a replicação por você; os detalhes e as promessas estão na documentação.'
          ),
          sl(
            'A conta da probabilidade',
            'Se cada cópia tem uma chance p de se perder em um ano, e as falhas são INDEPENDENTES, a chance de perder TODAS as n cópias é p elevado a n. Os valores abaixo são FICTÍCIOS (1% por cópia por ano), só para mostrar o efeito: não representam nenhum serviço real. O código percorre 1, 2 e 3 cópias e aplica o operador ** (potência); o «:.6f» imprime seis casas decimais.',
            `# Probabilidades FICTICIAS e independencia assumida (simplificacao!)
p_perder_uma_copia_no_ano = 0.01
for copias in (1, 2, 3):
    p_todas = p_perder_uma_copia_no_ano ** copias
    print(f"{copias} copia(s): chance de perder todas = {p_todas:.6f}")

# saída real (executado de verdade):
# 1 copia(s): chance de perder todas = 0.010000
# 2 copia(s): chance de perder todas = 0.000100
# 3 copia(s): chance de perder todas = 0.000001`
          ),
          sl(
            'Lendo e desconfiando da conta',
            'Com uma cópia a chance é 0,01 (1%); com duas, 0,0001 (0,01%); com três, 0,000001 (um em um milhão). Cada cópia extra reduz o risco em uma ordem de grandeza. Cuidado com a hipótese de independência: se as três cópias estão no mesmo rack, na mesma sala ou dependem da mesma energia, uma falha única atinge todas e a conta é otimista demais. Por isso se espalham as cópias por zonas e regiões diferentes. E os números reais dos serviços são os da documentação do provedor, nunca os desta simulação.'
          ),
          sl(
            'Réplica não é backup',
            'Réplica protege contra falha de HARDWARE, mas replica também os seus erros: se alguém apaga um arquivo por engano, ou um programa corrompe os dados, ou um invasor criptografa tudo (ransomware), a ordem de apagar é copiada para todas as réplicas. O BACKUP é uma cópia separada, em outro local ou conta, com histórico de versões, protegida contra alteração e TESTADA: um backup que nunca foi restaurado é uma esperança, não um backup. Defina quanto tempo de dados você aceita perder e em quanto tempo precisa voltar. Ao final da vida útil, apague também as cópias e backups de dados pessoais, conforme a política de retenção.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a diferença entre durabilidade e disponibilidade?', 'a', [
          'Durabilidade é os dados continuarem existindo; disponibilidade é estarem acessíveis agora',
          'Durabilidade é a velocidade de leitura; disponibilidade é o tamanho do disco',
          'Durabilidade é a cópia em outra região; disponibilidade é a cópia no mesmo rack',
          'São sinônimos usados por provedores diferentes'
        ], 'Durabilidade trata de não perder o dado ao longo do tempo; disponibilidade trata de acessar agora. As outras opções confundem os termos.'),
        mcq('q2', 'Cada cópia tem 1% de chance de se perder no ano e as falhas são independentes. Qual é a chance de perder as duas cópias?', 'd', [
          '0,02 (2%), somando as duas chances',
          '0,01 (1%), igual à de uma cópia',
          '0,1 (10%)',
          '0,0001 (0,01%)'
        ], 'A chance de perder ambas é 0,01 x 0,01 = 0,0001. Somar daria 2%, o que está errado, porque é preciso perder as duas ao mesmo tempo.'),
        mcq('q3', 'Por que guardar as réplicas em zonas diferentes e não todas no mesmo rack?', 'c', [
          'Para que cada cópia seja mais rápida de gravar, já que as zonas ficam mais próximas entre si',
          'Para reduzir o custo de armazenamento de cada cópia',
          'Para que uma única falha de energia, rede ou local não atinja todas as cópias',
          'Para dispensar os backups'
        ], 'A conta de p elevado a n supõe independência; separar localizações a torna mais realista. Zonas diferentes não aceleram nem baratem, e backup continua necessário.'),
        fill('q4', 'Complete: a chance de perder todas as n cópias, com falhas independentes, é p elevado a ___.', `chance_de_perder_todas = p ** ___`, ['n'], 'Cada cópia extra multiplica por p de novo, por isso p ** n.'),
        mcq('q5', 'Um colaborador apaga por engano uma pasta importante em um sistema com três réplicas. O que acontece?', 'd', [
          'As outras duas réplicas ignoram o pedido e mantêm os dados',
          'O provedor restaura os dados automaticamente em poucos minutos',
          'A pasta volta sozinha quando uma réplica for reiniciada',
          'A exclusão é replicada e os dados somem de todas as cópias, e só um backup separado permite recuperar'
        ], 'Réplicas copiam alterações, inclusive apagamentos; por isso backup separado e versionado é necessário. Não há proteção automática contra exclusão autorizada.'),
        mcq('q6', 'Qual característica faz de uma cópia um backup de verdade, e não só uma réplica?', 'c', [
          'Ficar na mesma máquina, para ser rápida de acessar',
          'Ser atualizada ao mesmo tempo que a original, sem nenhum atraso, refletindo cada alteração feita',
          'Ser separada, com histórico de versões, protegida e já testada em restauração',
          'Ter o mesmo nome da pasta original'
        ], 'Backup precisa de separação, versões, proteção e teste. Estar na mesma máquina ou espelhar tudo sem atraso o expõe ao mesmo erro.'),
        mcq('q7', 'Por que a conta da lição, com 1% por cópia, não deve ser usada para prever perdas de um serviço real?', 'a', [
          'Os valores são fictícios e a independência é uma simplificação',
          'Porque a potência não funciona para probabilidades de eventos que se repetem em vários discos',
          'Porque os provedores reais usam uma cópia só',
          'Porque 1% é alto demais para qualquer disco'
        ], 'Os números são ilustrativos e as falhas reais podem ser correlacionadas; use a documentação do provedor. Potência vale para eventos independentes e provedores usam várias cópias.'),
        fill('q8', 'Complete: a cópia separada, versionada e testada, que protege também contra apagar por engano, é o ___.', `copia_separada_versionada_e_testada = ___`, ['backup'], 'Backup é a cópia independente com histórico e testada na restauração.')
      ]
    },
    {
      id: 'ccb-14-classes-de-armazenamento-e-ciclo-de-vida',
      title: 'Classes de armazenamento e ciclo de vida',
      goal: 'Entender classes quente, morna e fria, regras de transição e expiração, e comparar custo de armazenar com custo de acessar usando unidades fictícias.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Dados esfriam com o tempo',
            'Nem todo dado é usado com a mesma frequência. A foto que você enviou ontem é aberta toda hora; a de cinco anos atrás quase nunca. Por isso os serviços de armazenamento oferecem CLASSES, com preços diferentes. QUENTE: acesso frequente, armazenar é mais caro e ler é barato ou grátis. MORNA: acesso ocasional, meio-termo. FRIA (ou arquivo): acesso raro, armazenar é muito barato, mas ler custa mais e pode ter atraso para recuperar e um tempo mínimo de permanência. Nomes, regras e valores variam por provedor: consulte a documentação.'
          ),
          sl(
            'Armazenar x acessar',
            'O custo de um dado é a soma de DUAS partes: o preço de armazenar por mês e o preço de acessar (ler, recuperar). Classes frias baixam a primeira parte e aumentam a segunda. Por isso o erro clássico é mover para a classe fria dados que ainda são lidos com frequência: a economia no armazenamento é engolida pela cobrança de leitura. A escolha certa depende do padrão de acesso: poucos acessos, classe fria; muitos acessos, classe quente.'
          ),
          sl(
            'Regras de ciclo de vida',
            'Fazer a troca à mão não escala, então se criam REGRAS DE CICLO DE VIDA: instruções automáticas como «depois de 30 dias sem uso, mova para morna; depois de 90 dias, para fria; depois de 365 dias, apague». Há dois tipos de ação: TRANSIÇÃO (mover para outra classe) e EXPIRAÇÃO (apagar). A expiração também é uma ferramenta de privacidade: dados pessoais não devem ser guardados além da finalidade e do prazo necessário; a LGPD fala em necessidade e eliminação, mas os prazos concretos dependem do tipo de dado e da lei aplicável, então consulte orientação jurídica. Antes de expirar, confirme se não há obrigação de guardar (por exemplo, fiscal ou contratual).'
          ),
          sl(
            'A conta em unidades fictícias',
            'Simulação didática em Python puro: o preço é em «unidades de custo» FICTÍCIAS por GB por mês, não representa nenhum provedor. O programa calcula, para 100 GB com 20 GB lidos no mês, a conta em cada classe (armazenar mais ler) e depois aplica uma regra de ciclo de vida por idade (menos de 30 dias, quente; menos de 90, morna; senão, fria).',
            `# Precos em "unidades de custo" FICTICIAS por GB por mes
preco_armazenar = {"quente": 10, "morna": 4, "fria": 1}
preco_por_leitura_por_gb = {"quente": 0, "morna": 1, "fria": 5}

dados_gb = 100
leituras_gb_no_mes = 20      # GB lidos no mes
for classe in preco_armazenar:
    conta = dados_gb * preco_armazenar[classe] + leituras_gb_no_mes * preco_por_leitura_por_gb[classe]
    print(f"{classe:7s} conta do mes = {conta} unidades")

# ciclo de vida: depois de N dias sem acesso, mover para outra classe
def classe_por_idade(dias):
    if dias < 30:
        return "quente"
    if dias < 90:
        return "morna"
    return "fria"
for d in (5, 45, 200):
    print(d, "dias ->", classe_por_idade(d))

# saída real (executado de verdade):
# quente  conta do mes = 1000 unidades
# morna   conta do mes = 420 unidades
# fria    conta do mes = 200 unidades
# 5 dias -> quente
# 45 dias -> morna
# 200 dias -> fria`
          ),
          sl(
            'Lendo o resultado e testando outro cenário',
            'Com poucas leituras (20 GB), a fria é a mais barata: 200 contra 1000 da quente. Mas mude a leitura para 100 GB por mês e refaça a conta: quente 100x10 = 1000; morna 100x4 + 100x1 = 500; fria 100x1 + 100x5 = 600. Agora a morna vence e a fria já perde dela: o padrão de acesso mudou o melhor lugar. Conclusão: meça o acesso, comece pela classe que combina com ele e use regras de ciclo de vida para ajustar com o tempo, testando antes em dados pouco críticos. Cuidado também com tempos mínimos de permanência: apagar cedo pode gerar cobrança extra, conforme a documentação.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual classe é a mais indicada para dados que são lidos todos os dias?', 'a', [
          'Quente',
          'Fria',
          'Morna, porque guarda cópias em outra região',
          'Qualquer uma, pois o preço de leitura é igual em todas'
        ], 'Acesso frequente pede a classe quente, em que ler é barato. Na fria, a cobrança de leitura elimina a economia no armazenamento.'),
        mcq('q2', 'Um time move para a classe fria um conjunto de dados lido todos os dias para economizar. O que provavelmente acontece?', 'd', [
          'A conta cai, pois a fria é a mais barata em tudo',
          'Os dados passam a ficar só em memória',
          'Os dados viram públicos para reduzir o custo de acesso',
          'O custo de leitura sobe e pode anular a economia, além do atraso de recuperação'
        ], 'A fria baixa o preço de armazenar e aumenta o de acessar; com muito acesso, o saldo pode piorar. Não há queda garantida da conta e as outras opções não ocorrem.'),
        mcq('q3', 'Para 100 GB com 100 GB lidos no mês, e preços fictícios (quente 10 e leitura 0, morna 4 e leitura 1, fria 1 e leitura 5), qual classe dá a menor conta?', 'd', [
          'Quente, com 1000 unidades',
          'Fria, com 600 unidades',
          'Fria, com 100 unidades',
          'Morna, com 500 unidades'
        ], 'Morna: 100x4 + 100x1 = 500. Quente: 1000. Fria: 100x1 + 100x5 = 600; 100 seria esquecer a leitura.'),
        fill('q4', 'Complete: a ação de ciclo de vida que apaga o objeto depois de certo tempo chama-se ___.', `acoes = transicao (mover) ou ___ (apagar)`, ['expiracao', 'expiração'], 'Transição move para outra classe; expiração apaga.'),
        mcq('q5', 'Qual é a vantagem de usar regras de ciclo de vida em vez de mover dados à mão?', 'c', [
          'Elas dispensam qualquer acompanhamento de custos',
          'Elas tornam todos os dados públicos após certo tempo',
          'A troca de classe e a eliminação acontecem automaticamente, com critério por idade',
          'Elas copiam os dados automaticamente para outro provedor'
        ], 'Automatizar torna a regra consistente e escalável. Ainda é preciso acompanhar custos; ciclo de vida não publica nem copia dados para outro provedor.'),
        mcq('q6', 'Por que uma regra de expiração também ajuda na privacidade?', 'c', [
          'Cifra os dados pessoais com uma chave nova a cada mês, tornando-os ilegíveis para o controlador',
          'Transfere os dados pessoais para uma região mais barata, onde a lei não se aplica',
          'Impede guardar dados pessoais além do prazo necessário à finalidade',
          'Substitui o consentimento e qualquer outra base legal de quem forneceu os dados'
        ], 'Eliminar quando o dado deixa de ser necessário reduz risco e atende à ideia de necessidade e eliminação. A expiração não cifra, não transfere e não substitui base legal.'),
        mcq('q7', 'Qual cuidado vale antes de criar uma regra que apaga dados depois de 365 dias?', 'a', [
          'Confirmar se não há obrigação legal ou contratual de guardá-los por mais tempo',
          'Colocar os dados em um balde público',
          'Mover tudo para a classe quente durante um ano inteiro, para evitar qualquer cobrança de leitura',
          'Apagar os registros de auditoria antes'
        ], 'Algumas informações têm prazo mínimo de guarda; apagar cedo causa problema. As outras opções expõem dados ou dificultam a auditoria.'),
        fill('q8', 'Complete: a classe de armazenamento de acesso raro, barata para guardar e cara para ler, é a classe ___.', `classe ___ = acesso raro, barata para guardar`, ['fria', 'arquivo'], 'A fria cobra pouco para armazenar e mais para acessar.')
      ]
    },
    {
      id: 'ccb-15-bancos-de-dados-na-nuvem-visao',
      title: 'Bancos de dados na nuvem (visão)',
      goal: 'Entender o que um banco gerenciado administra por você, a diferença entre relacional e não relacional e o papel de réplicas e backups.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Banco de dados gerenciado: o que é',
            'Um banco de dados é um programa que guarda dados de forma organizada e permite consultá-los e alterá-los com rapidez e segurança (cadastros, pedidos, saldos). Num banco GERENCIADO, o provedor de nuvem roda esse programa para você: instala, aplica atualizações do software do banco, faz cópias de segurança, mantém réplicas e monitora a saúde do servidor. Analogia: alugar um apartamento com zeladoria. O prédio, o elevador e a manutenção são do condomínio; as portas internas, quem entra e o que há dentro continuam sendo seus. Veja o curso de Modelos de Nuvem para a visão de contratação; aqui o foco é o funcionamento.'
          ),
          sl(
            'Relacional x não relacional',
            'Banco RELACIONAL organiza os dados em tabelas (linhas e colunas), com um esquema definido de antemão (quais colunas existem e de que tipo) e usa a linguagem SQL. Ele é forte quando os dados se relacionam (cliente tem pedidos, pedido tem itens) e quando é preciso uma transação: um grupo de operações que acontece por inteiro ou não acontece, como tirar dinheiro de uma conta e pôr em outra. Banco NÃO RELACIONAL (também chamado NoSQL) guarda os dados de outras formas: documentos em formato JSON, pares chave-valor, grafos. O formato é flexível (cada documento pode ter campos diferentes) e costuma crescer bem espalhando os dados por vários servidores. Nenhum dos dois é melhor em tudo: a escolha depende da forma dos dados e de como serão consultados.'
          ),
          sl(
            'Simulação: primário, réplica e documento',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Linha a linha: sqlite3 é um banco relacional pequeno que já vem com o Python; ":memory:" o cria só na memória. Criamos o banco "primario" com a tabela pedidos e inserimos o pedido 1. "backup(replica)" copia todo o conteúdo para outro banco: nasce a réplica. Depois inserimos o pedido 2 só no primário e contamos as linhas de cada um: a réplica ainda está atrasada, até sincronizarmos de novo. No fim, um dicionário com lista mostra como seria um DOCUMENTO de um banco não relacional, impresso como JSON.',
            `import sqlite3, json

primario = sqlite3.connect(':memory:')
primario.execute('create table pedidos (id integer primary key, cliente text, total real)')
primario.execute("insert into pedidos values (1, 'Cliente A', 50.0)")
primario.commit()

replica = sqlite3.connect(':memory:')
primario.backup(replica)  # copia inicial: nasce a réplica

primario.execute("insert into pedidos values (2, 'Cliente B', 80.0)")
primario.commit()

def contar(banco):
    return banco.execute('select count(*) from pedidos').fetchone()[0]

print('primário:', contar(primario))
print('réplica antes de sincronizar:', contar(replica))
primario.backup(replica)  # sincroniza
print('réplica depois de sincronizar:', contar(replica))

documento = {'cliente': 'Cliente A', 'itens': ['caneta', 'caderno']}
print(json.dumps(documento, ensure_ascii=False))

# Saída real (executado aqui; sem aleatoriedade):
# primário: 2
# réplica antes de sincronizar: 1
# réplica depois de sincronizar: 2
# {"cliente": "Cliente A", "itens": ["caneta", "caderno"]}`
          ),
          sl(
            'Réplicas: leitura e continuidade',
            'Uma RÉPLICA é uma cópia do banco mantida atualizada em outro servidor, muitas vezes em outra zona de disponibilidade. Serve a dois objetivos: (1) aliviar o primário, porque consultas de leitura podem ir para a réplica; (2) continuidade: se o servidor primário falhar, uma réplica pode assumir o papel dele. A cópia leva um tempo para chegar, o chamado atraso de replicação: se você escreve no primário e lê imediatamente na réplica, pode ver o dado antigo, como a simulação mostrou. Quem projeta o sistema precisa saber quais leituras toleram esse atraso (uma lista de produtos, sim; o saldo logo após um pagamento, talvez não).'
          ),
          sl(
            'Backup não é réplica',
            'Erro comum: achar que ter réplica dispensa backup. A réplica copia tudo, inclusive o erro: se alguém apaga uma tabela por engano ou um programa corrompe os dados, a réplica reproduz o estrago em instantes. O BACKUP é uma fotografia guardada do estado do banco em um momento, que permite voltar no tempo. Bons hábitos: backups automáticos, guardados em local separado, com tempo de retenção definido (por quantos dias ficam), e restauração TESTADA de verdade, porque backup que nunca foi restaurado é uma esperança, não um plano. Backups também contêm dados pessoais: valem as mesmas proteções (acesso restrito, criptografia) e eles precisam ser eliminados quando o prazo de guarda acabar.'
          ),
          sl(
            'Quem faz o quê e como proteger',
            'O provedor cuida do servidor, do sistema, das atualizações do banco e da infraestrutura. Continuam sendo SEUS: o desenho das tabelas ou documentos, quem pode acessar (identidades e permissões com privilégio mínimo), a rede por onde se chega ao banco, quais dados são guardados e por quanto tempo. Erro de configuração comum e grave: deixar o banco acessível pela internet inteira com senha fraca ou sem senha. O caminho seguro é colocá-lo numa rede privada, liberar o acesso só para os servidores da aplicação, cifrar os dados e minimizar o que se guarda (pela LGPD, dados pessoais só os necessários para a finalidade). Esta visão geral não substitui orientação jurídica.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um funcionário apagou por engano a tabela de pedidos às 14h. A réplica já tinha sido atualizada. O que permite recuperar os dados?', 'd', [
          'Trocar o servidor primário pela réplica, que guarda a versão correta',
          'Reiniciar o banco para que ele recarregue a tabela original',
          'Aumentar o tamanho do servidor para recuperar o espaço apagado',
          'Restaurar um backup feito antes das 14h, pois só ele guarda a tabela como estava antes do erro'
        ], 'A réplica copia também o apagamento, então não protege contra esse erro; só um backup anterior guarda o estado antes dele. Reiniciar ou aumentar o servidor não traz de volta dados apagados.'),
        mcq('q2', 'Num banco gerenciado, qual tarefa continua sendo do cliente?', 'c', [
          'Instalar as atualizações do programa do banco',
          'Trocar discos e servidores com defeito no datacenter',
          'Definir acessos e quais dados guardar',
          'Manter a energia e a refrigeração dos equipamentos'
        ], 'O provedor cuida do servidor, das atualizações do banco e da infraestrutura física; o cliente decide o esquema, o acesso e os dados guardados.'),
        mcq('q3', 'Um sistema de transferência bancária precisa que o débito e o crédito aconteçam juntos ou não aconteçam. Qual tipo de banco combina melhor?', 'a', [
          'Relacional, que oferece transações e dados com relações claras',
          'Chave-valor, porque guarda cada saldo como um par isolado e é mais rápido',
          'Qualquer um, porque a garantia de tudo-ou-nada vem do servidor, não do banco',
          'Documentos, porque cada transferência vira um arquivo JSON independente'
        ], 'Transações do tipo tudo-ou-nada com dados relacionados são o ponto forte dos relacionais. Pares isolados e documentos independentes não dão essa garantia entre várias operações, e o servidor não a cria sozinho.'),
        fill('q4', 'Complete: a cópia atualizada do banco, mantida em outro servidor para leitura e continuidade, chama-se ___.', `# o primário recebe as escritas; a ___ recebe a cópia e atende leituras`, ['replica', 'réplica'], 'Réplica é a cópia mantida atualizada que alivia as leituras e pode assumir se o primário falhar.'),
        mcq('q5', 'Uma aplicação grava um pedido no primário e, um instante depois, lê na réplica e não encontra o pedido. Qual a explicação mais provável?', 'b', [
          'O banco perdeu o pedido, pois a gravação falhou sem aviso',
          'O atraso de replicação: a cópia ainda não chegou à réplica',
          'A réplica guarda backups antigos e não recebe dados novos',
          'O esquema da tabela foi alterado e escondeu a linha'
        ], 'Réplicas recebem as mudanças com um pequeno atraso; ler logo depois pode mostrar o estado antigo. Isso não significa perda do dado nem que a réplica seja um backup.'),
        mcq('q6', 'Qual configuração representa o maior risco para um banco com dados de clientes?', 'd', [
          'Banco numa rede privada, aceitando só os servidores da aplicação',
          'Banco com criptografia ativada e backups em local separado',
          'Banco com um usuário diferente para cada aplicação, cada um com poucas permissões',
          'Banco acessível pela internet inteira, com senha fraca'
        ], 'Exposição à internet com senha fraca é erro de configuração clássico. As demais opções são boas práticas: rede privada, criptografia, backups separados e privilégio mínimo.'),
        mcq('q7', 'Um catálogo guarda produtos cujos campos variam muito (alguns têm tamanho, outros voltagem, outros sabor). Qual modelo se ajusta bem?', 'b', [
          'Tabelas com um esquema único e muitas colunas, vazias para a maioria dos produtos',
          'Documentos, em que cada produto pode ter campos próprios',
          'Um arquivo de texto único, lido inteiro a cada consulta',
          'Um backup por produto, restaurado quando alguém consultar'
        ], 'Documentos aceitam formato diferente por item. Um esquema único com muitas colunas vazias é desajeitado; arquivo único e backups não servem para consultar.'),
        fill('q8', 'Complete: em Python, para copiar o conteúdo do banco para a réplica, usamos o método ___.', `primario.___(replica)  # copia todo o conteúdo para a réplica`, ['backup'], 'O método backup do sqlite3 copia o conteúdo de um banco para outro, como na simulação que criou a réplica.')
      ]
    },
    {
      id: 'ccb-45-bancos-nosql-e-dados-flexiveis-visao',
      title: 'Bancos NoSQL e dados flexíveis (visão)',
      goal: 'Conhecer os modelos chave-valor, documento, coluna larga e grafo, saber quando a tabela relacional não serve e entender os trade-offs de consistência e de consulta.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Quando a tabela não serve',
            'Em «Bancos de dados na nuvem (visão)» vimos que um banco relacional guarda dados em tabelas: linhas e colunas fixas, com um esquema (o desenho das colunas) definido antes. Isso funciona muito bem para pedidos, clientes e finanças. Mas há situações em que a tabela atrapalha: cada item tem campos diferentes, o volume é gigantesco e o acesso é sempre simples, ou o que importa são as ligações entre os dados. Para esses casos existem os bancos NoSQL (leia como «não só SQL», um nome guarda-chuva e não um produto). Eles trocam parte da rigidez da tabela por flexibilidade ou escala, e cada tipo resolve um problema diferente. Neste curso vemos quatro modelos, em visão simples.'
          ),
          sl(
            'Chave-valor e documento',
            'CHAVE-VALOR: o modelo mais simples, como um dicionário gigante. Você guarda um valor sob uma chave e busca pela chave exata. É extremamente rápido e escala bem. Exemplos de uso: sessões de login, carrinhos de compra, contadores. Limite: não dá para perguntar «quais valores contêm tal coisa», pois só se busca pela chave. DOCUMENTO: cada item é um documento (em geral JSON) com campos próprios, e o banco permite consultar pelo conteúdo, por exemplo «preço maior ou igual a 40». Um livro pode ter o campo autor e uma camiseta pode ter o campo cores, sem precisar de colunas vazias. Exemplos: catálogos de produtos, perfis de usuário, conteúdo de sites. Erro comum: achar que «sem esquema» significa «sem organização»; a aplicação ainda precisa saber quais campos esperar.'
          ),
          sl(
            'Coluna larga e grafo',
            'COLUNA LARGA: cada linha é identificada por uma chave e pode ter muitíssimas colunas, que variam de linha para linha e ficam agrupadas em famílias. É pensado para volumes enormes e para gravar muito dado em sequência, como leituras de sensores ao longo do tempo (uma linha por sensor, uma coluna por instante). Consultas comuns são «dê-me tudo desta chave neste intervalo». GRAFO: os dados são nós (pessoas, produtos, lugares) ligados por arestas (conhece, comprou, fica perto de). É a escolha quando a pergunta é sobre relações: amigos de amigos, rotas, recomendações do tipo «quem comprou isto também comprou aquilo». Em um relacional isso exigiria juntar a mesma tabela consigo mesma várias vezes, o que fica lento. Regra para escolher: parta do PADRÃO DE ACESSO, isto é, de como o dado será lido, e não do formato do dado.'
          ),
          sl(
            'Simulação: chave-valor e documentos em Python',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Linha a linha: kv é um dicionário, que funciona como um chave-valor (as chaves seguem um padrão, «sessao:» mais um código); kv.get(chave) devolve o valor ou None quando a chave não existe. docs é um dicionário de documentos, cada um com campos diferentes (p1 tem cores, p2 tem autor, p3 não tem nenhum dos dois). A função buscar percorre os documentos e devolve os que têm o campo com valor mínimo (d.get(campo, 0) usa 0 quando o campo falta). Em seguida, dois pedidos repetem o nome do cliente dentro de cada documento, e corrigimos o nome só em uma cópia, para mostrar o preço da flexibilidade. Todos os dados são fictícios.',
            `import json

# chave-valor: so busca pela chave exata
kv = {}
kv["sessao:abc123"] = "usuario-01"
kv["sessao:def456"] = "usuario-02"
print("kv get:", kv.get("sessao:abc123"))
print("kv get ausente:", kv.get("sessao:zzz"))

# documentos: cada um com campos proprios, consulta por campo
docs = {
    "p1": {"nome": "Camiseta", "preco": 40, "cores": ["azul", "preto"]},
    "p2": {"nome": "Livro", "preco": 60, "autor": "Autora Exemplo"},
    "p3": {"nome": "Caneca", "preco": 25},
}

def buscar(colecao, campo, minimo):
    return [i for i, d in colecao.items() if d.get(campo, 0) >= minimo]

print("preco >= 40:", buscar(docs, "preco", 40))
print("p2 tem campo autor:", "autor" in docs["p2"], "| p1:", "autor" in docs["p1"])

# o preco do trade-off: um dado repetido em varios documentos
pedidos = {
    "ped1": {"cliente": "Cliente Exemplo", "item": "p1"},
    "ped2": {"cliente": "Cliente Exemplo", "item": "p3"},
}
pedidos["ped1"]["cliente"] = "Cliente Exemplo S.A."   # corrigiu so uma copia
print(sorted(set(p["cliente"] for p in pedidos.values())))
print(json.dumps(docs["p2"]))

# saída real (executado de verdade):
# kv get: usuario-01
# kv get ausente: None
# preco >= 40: ['p1', 'p2']
# p2 tem campo autor: True | p1: False
# ['Cliente Exemplo', 'Cliente Exemplo S.A.']
# {"nome": "Livro", "preco": 60, "autor": "Autora Exemplo"}`
          ),
          sl(
            'Lendo a saída',
            'A busca pela chave devolveu usuario-01, e a chave ausente devolveu None: um chave-valor não sabe nada além da chave. A consulta «preço maior ou igual a 40» devolveu p1 e p2 (a camiseta de 40 e o livro de 60); a caneca de 25 ficou de fora. O livro tem o campo autor e a camiseta não, e nenhum erro aconteceu: é a flexibilidade do documento. A penúltima linha mostra o trade-off: como o nome do cliente foi copiado dentro de cada pedido, corrigir uma cópia deixou DOIS nomes diferentes no banco. Copiar dados dentro dos documentos torna a leitura rápida (tudo está junto), mas obriga a atualizar todas as cópias e pode deixar algumas desatualizadas. No relacional, o nome ficaria em um só lugar e os pedidos apontariam para ele.'
          ),
          sl(
            'Consistência, consultas e privacidade',
            'Trade-off 1, CONSISTÊNCIA. Para ter escala e disponibilidade, muitos bancos NoSQL mantêm réplicas (cópias) em vários lugares. Com CONSISTÊNCIA EVENTUAL, depois de uma gravação, quem lê em outra réplica pode ver o valor antigo por instantes, até as réplicas convergirem. Com CONSISTÊNCIA FORTE, toda leitura vê a última gravação, ao custo de mais espera. Cada serviço oferece opções diferentes: confira a documentação do provedor na versão em uso. Trade-off 2, CONSULTAS: quanto mais simples o acesso, mais rápido e escalável; consultas livres, como juntar várias coleções, ficam limitadas ou mais caras. Privacidade e LGPD (visão geral, sem substituir orientação jurídica): esquema flexível não dispensa minimização, finalidade e controle de acesso; campos soltos acabam guardando dado pessoal esquecido, e quem lê um documento vê tudo que ele contém.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um sistema de login guarda sessões. O acesso é sempre «dado este código de sessão, qual é o usuário?», com milhões de sessões por dia. Qual modelo combina melhor?', 'b', [
          'Grafo, para percorrer as relações entre as sessões e os usuários que as criaram',
          'Chave-valor, pois a busca é sempre pelo código exato, sem consultar o conteúdo',
          'Documento com muitos campos aninhados, para filtrar por qualquer atributo do usuário',
          'Relacional com várias tabelas ligadas, para garantir um esquema rígido nas sessões'
        ], 'Acesso por chave exata, de alto volume e sem consulta por conteúdo é o ponto forte do chave-valor. Grafo e documento são pensados para outras perguntas, e um relacional com muitas tabelas é mais pesado do que o necessário aqui.'),
        mcq('q2', 'Um catálogo guarda livros (com autor) e camisetas (com cores), e a loja precisa filtrar produtos por preço. Qual modelo é mais natural?', 'd', [
          'Chave-valor, porque ele filtra os valores pelo conteúdo sem precisar da chave exata',
          'Grafo, já que todo produto é um nó e o preço é uma aresta entre dois produtos',
          'Coluna larga, pois cada produto vira uma série temporal de leituras de sensor',
          'Documento: cada produto tem os campos que precisa, e o banco consulta pelo conteúdo'
        ], 'Itens com campos diferentes e consulta por campo é o caso típico do documento. O chave-valor não consulta por conteúdo, o preço não é uma relação entre produtos e a coluna larga é indicada para volumes enormes em sequência.'),
        mcq('q3', 'Uma rede social quer responder «quem são os amigos dos amigos da Pessoa A». Qual modelo foi pensado para esse tipo de pergunta?', 'a', [
          'Grafo, que guarda nós e arestas e percorre relações com facilidade',
          'Chave-valor, que devolve a lista de amigos pela chave, e depois repete a busca amigo a amigo',
          'Documento, que guarda um JSON por pessoa e consulta direto os amigos dos amigos',
          'Coluna larga, que cria uma coluna por amigo de cada pessoa e junta tudo na leitura'
        ], 'Perguntas sobre relações em vários saltos são o ponto forte do grafo. Os outros modelos até conseguem guardar listas de amigos, mas percorrer vários saltos fica trabalhoso e lento.'),
        fill('q4', 'Qual modelo NoSQL guarda, para cada chave, um JSON com campos próprios e permite consultar pelo conteúdo?', `modelo = "___"    # cada item e um JSON com campos proprios, consultavel por campo`, ['documento', 'documentos'], 'No modelo de documento cada item é um documento com campos próprios. No chave-valor só se busca pela chave, e coluna larga e grafo seguem outras ideias.'),
        mcq('q5', 'Depois de gravar saldo = 10 em uma réplica, um leitor que consulta outra réplica ainda vê 8 por alguns instantes, e depois passa a ver 10. Como se chama esse comportamento?', 'c', [
          'Consistência forte: toda leitura enxerga a gravação mais recente assim que ela termina',
          'Perda de dados: a réplica descartou a gravação e depois a recuperou por conta própria',
          'Consistência eventual: as réplicas convergem, mas uma leitura logo após a gravação pode ver o valor antigo',
          'Estouro de cota: o segundo leitor passou do limite e recebeu uma cópia antiga'
        ], 'Réplicas que convergem depois de um tempo e leituras temporariamente antigas definem a consistência eventual. A forte exigiria ver sempre o mais recente, e nada aqui indica perda de dados ou cota.'),
        mcq('q6', 'Em um banco de documentos, a equipe copia o nome do cliente dentro de cada pedido. Qual é o custo dessa escolha?', 'b', [
          'Nenhum custo, pois o banco sincroniza sozinho todas as cópias de um mesmo texto',
          'Corrigir o nome exige atualizar todas as cópias, e algumas podem ficar desatualizadas',
          'A leitura fica mais lenta, porque cada pedido precisa de uma junção para achar o nome',
          'O documento passa a ser proibido de ter outros campos além do nome do cliente'
        ], 'Copiar dados deixa a leitura rápida, mas multiplica o trabalho de atualização e permite inconsistência, como mostrou a simulação. O banco não sincroniza cópias por conta própria, e a cópia dispensa junção em vez de exigi-la.'),
        mcq('q7', 'Por usar um banco sem esquema fixo, a equipe passa a adicionar campos soltos aos documentos, incluindo dados pessoais. Qual cuidado continua valendo?', 'd', [
          'Não há obrigação, porque sem tabela fixa a proteção de dados deixa de se aplicar aos documentos',
          'O provedor revisa os documentos e remove sozinho os campos pessoais antes de gravá-los',
          'Basta apagar o campo na aplicação, já que o banco não mantém cópias em réplicas ou backups',
          'Minimizar e justificar cada campo pessoal e restringir o acesso a quem precisa'
        ], 'Flexibilidade de esquema não muda as obrigações de privacidade: finalidade, minimização e controle de acesso valem para qualquer modelo. O provedor não filtra conteúdo, e réplicas e backups podem manter cópias do dado.'),
        fill('q8', 'Os pedidos repetem o nome do cliente. A lista abaixo tem as cópias depois de corrigir só uma. Quantos nomes diferentes existem?', `copias = ["Cliente Exemplo S.A.", "Cliente Exemplo"]
print(len(set(copias)))    # set tira repeticoes; imprime ___`, ['2'], 'As duas cópias são textos diferentes, então o conjunto tem 2 elementos. Se todas as cópias tivessem sido corrigidas, o resultado seria 1.')
      ]
    },
    {
      id: 'ccb-16-cache-na-nuvem-visao',
      title: 'Cache na nuvem (visão)',
      goal: 'Entender como guardar respostas prontas em memória acelera o sistema, o que são acerto e erro de cache e por que a expiração é necessária.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O problema: refazer a mesma conta toda hora',
            'Imagine uma página de produto que muitos usuários abrem a cada segundo. Se cada visita obriga o sistema a consultar o banco de dados, o banco vira gargalo: fica lento e caro. Um CACHE resolve guardando a resposta pronta de uma consulta num lugar muito mais rápido, normalmente a memória (RAM), que é a memória de trabalho do computador e responde muito mais depressa que um disco. Analogia: em vez de ir à biblioteca toda vez que alguém pergunta a mesma coisa, o atendente anota a resposta num papel sobre a mesa. Serviços de cache gerenciado oferecem esse papel como serviço (veja também o curso de Computação Distribuída para a visão de cache em vários nós).'
          ),
          sl(
            'Acerto e erro de cache',
            'Quando chega um pedido, o sistema olha primeiro no cache. Se a resposta está lá, é um ACERTO (cache hit): devolve na hora, sem incomodar o banco. Se não está, é um ERRO (cache miss, também chamado de falha de cache): o sistema faz a consulta lenta, devolve a resposta e a GUARDA no cache para os próximos pedidos. A taxa de acerto é a fração de pedidos que acertaram: quanto maior, menos carga no banco. Atenção: o primeiro pedido de cada item sempre é um erro, porque o cache começa vazio.'
          ),
          sl(
            'Simulação: cache com expiração',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Linha a linha: "cache" é um dicionário que guarda, para cada chave, o valor e o instante em que ele expira. "TTL" é o tempo de vida (10 segundos). A função buscar olha se a chave está no cache E ainda não expirou; se sim, conta um acerto. Senão conta um erro, chama a consulta lenta e guarda o resultado com nova validade. O laço simula o tempo com um relógio falso: nos instantes 0, 1, 2, 11 e 12 o mesmo produto é pedido.',
            `relogio = 0          # relógio falso, em segundos
cache = {}           # chave -> (valor, expira_em)
TTL = 10
acertos = erros = 0

def consulta_lenta(chave):
    return 'dados de ' + chave   # imagina uma consulta cara ao banco

def buscar(chave):
    global acertos, erros
    if chave in cache and cache[chave][1] > relogio:
        acertos += 1
        return cache[chave][0]
    erros += 1
    valor = consulta_lenta(chave)
    cache[chave] = (valor, relogio + TTL)
    return valor

for t in [0, 1, 2, 11, 12]:
    relogio = t
    buscar('produto-7')
    print('t =', t, '| acertos:', acertos, '| erros:', erros)

# Saída real (executado aqui; sem aleatoriedade):
# t = 0 | acertos: 0 | erros: 1
# t = 1 | acertos: 1 | erros: 1
# t = 2 | acertos: 2 | erros: 1
# t = 11 | acertos: 2 | erros: 2
# t = 12 | acertos: 3 | erros: 2`
          ),
          sl(
            'Expiração e o risco de dado velho',
            'O TTL (time to live, tempo de vida) define por quanto tempo uma resposta guardada vale. Passado esse tempo, ela é descartada e o próximo pedido vira um erro que busca o dado novo, como aconteceu no instante 11 da simulação. Por que expirar? Porque o dado original pode mudar (o preço foi alterado) e o cache continuaria mostrando o valor antigo. Existe um equilíbrio: TTL longo dá mais acertos e menos carga, mas aumenta a chance de mostrar informação desatualizada; TTL curto deixa os dados mais frescos, mas aumenta as consultas ao banco. Também é possível apagar manualmente uma entrada quando se sabe que o dado mudou, a chamada invalidação.'
          ),
          sl(
            'O que vale a pena guardar',
            'Cache funciona bem para dados lidos muitas vezes e alterados pouco: catálogo de produtos, páginas públicas, resultados de consultas caras. Funciona mal para dados que mudam o tempo todo ou que são lidos uma vez só. Cuidados de segurança e privacidade: o cache fica em memória de um serviço, então dados pessoais guardados nele merecem as mesmas proteções do banco (acesso restrito, rede privada, TTL curto). Nunca misture o cache de usuários diferentes: se a chave não identificar o dono, uma pessoa pode receber a resposta de outra. Cache é cópia: o dado oficial continua no banco, e perder o cache não pode significar perder informação.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Por que colocar um cache na frente do banco de dados de uma página muito visitada?', 'a', [
          'Para responder repetidos sem ir ao banco',
          'Para guardar a única cópia dos dados, já que a memória é mais confiável que o disco',
          'Para impedir que os dados do banco sejam alterados por outros usuários',
          'Para substituir o backup, já que a memória nunca perde dados'
        ], 'Cache guarda respostas prontas e poupa o banco. Ele é uma cópia temporária: não é a cópia oficial nem backup, e a memória pode ser limpa a qualquer momento.'),
        mcq('q2', 'Um pedido chega, o sistema não encontra a resposta no cache, consulta o banco e guarda o resultado. Como se chama esse evento?', 'c', [
          'Acerto de cache (hit), pois a resposta passou a existir',
          'Invalidação, pois o dado antigo foi removido',
          'Erro de cache (miss), seguido de gravação no cache',
          'Replicação, pois o dado foi copiado para outro lugar'
        ], 'Não encontrar no cache é um erro de cache; guardar o resultado prepara os próximos pedidos para acertarem. Acerto exige a resposta já estar lá.'),
        mcq('q3', 'O preço de um produto muda às 10h00, mas o cache tem TTL de 10 minutos e guardou o preço antigo às 9h58. Até quando o cache pode mostrar o preço velho?', 'c', [
          'Até o fim do dia, quando o cache é limpo automaticamente',
          'Só por alguns segundos, pois o cache percebe a mudança do banco sozinho',
          'Até cerca das 10h08, quando a entrada guardada às 9h58 expira por completo',
          'Até as 10h00, pois o preço mudou naquele momento'
        ], 'A entrada guardada às 9h58 vale por 10 minutos, então expira às 10h08, e até lá o preço antigo pode aparecer. O cache não observa o banco por conta própria.'),
        fill('q4', 'Complete: o tempo durante o qual uma resposta guardada continua válida chama-se tempo de vida, em inglês ___ (sigla de três letras).', `TTL = 10   # o ___ define quanto tempo a resposta vale no cache`, ['ttl'], 'TTL (time to live) é a validade da entrada no cache.'),
        mcq('q5', 'Numa simulação com TTL de 10 s, o mesmo produto é pedido nos instantes 0, 1, 2, 11 e 12. Quantos erros de cache ocorrem?', 'a', [
          'Dois: um no instante 0, com o cache vazio, e outro no 11, após a expiração',
          'Um só, pois depois do primeiro todo pedido acerta',
          'Três, pois cada pedido depois de 10 segundos recomeça do zero',
          'Cinco, pois o cache só acerta com a chave repetida na mesma hora'
        ], 'O instante 0 é erro (cache vazio), 1 e 2 são acertos, 11 é erro porque a entrada de 0 expirou em 10, e 12 é acerto da nova entrada.'),
        mcq('q6', 'Qual dado é um bom candidato a ficar em cache?', 'b', [
          'O saldo de uma conta, que muda a cada operação e precisa estar exato',
          'A lista de produtos, muito lida e pouco alterada',
          'Um relatório pedido uma única vez por um gerente',
          'A senha de cada usuário, para validar logins sem consultar o banco'
        ], 'Dados muito lidos e pouco alterados dão muitos acertos. Saldo exato muda demais, o relatório único nunca é reaproveitado e senhas não devem ficar espalhadas em caches.'),
        mcq('q7', 'Um cache guarda a resposta "meu perfil" usando só a chave "perfil". O que pode acontecer?', 'd', [
          'O cache recusar a gravação, pois a chave é curta',
          'O banco ficar mais lento, pois a chave repete',
          'O TTL passar a valer em dobro para essa chave',
          'Alguém receber o perfil guardado de outra pessoa'
        ], 'A chave precisa identificar o dono do dado; com uma chave única, a primeira resposta guardada é entregue a quem pedir depois, vazando dados pessoais. As outras consequências não existem.'),
        fill('q8', 'Complete: pedido cuja resposta já está no cache é um ___ de cache (em inglês, hit).', `# resposta encontrada no cache = ___ de cache`, ['acerto'], 'Quando a resposta já está guardada, é um acerto de cache.')
      ]
    },
    {
      id: 'ccb-17-balanceamento-de-carga-visao',
      title: 'Balanceamento de carga (visão)',
      goal: 'Entender como um balanceador reparte pedidos entre servidores, o que é a verificação de saúde e o que é o algoritmo round robin.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Muitos pedidos, vários servidores',
            'Um servidor tem limite: se milhares de pessoas acessam ao mesmo tempo, ele fica lento ou cai. A solução é ter VÁRIOS servidores iguais atendendo o mesmo serviço. Mas o usuário digita um único endereço; alguém precisa decidir para qual servidor cada pedido vai. Esse alguém é o BALANCEADOR DE CARGA: um serviço que recebe todos os pedidos e os distribui entre os servidores. Analogia: o atendente na porta de um banco que manda cada cliente para um caixa livre. O curso de Redes tem o lado de protocolos dos balanceadores; aqui vemos a ideia e a simulação.'
          ),
          sl(
            'Como ele decide: round robin e outras regras',
            'A regra mais simples é o ROUND ROBIN (rodízio): o primeiro pedido vai ao servidor A, o segundo ao B, o terceiro ao C, o quarto volta ao A, e assim por diante, em ordem circular. É justa quando os servidores são iguais e os pedidos parecidos. Outras regras comuns: menos conexões ativas (manda ao servidor menos ocupado), pesos (o servidor maior recebe mais pedidos) e afinidade (o mesmo usuário vai sempre ao mesmo servidor, útil quando o servidor guarda estado local). Para aprender, usamos só o round robin.'
          ),
          sl(
            'Verificação de saúde',
            'E se um servidor quebrar? Sem cuidado, o balanceador continuaria mandando pedidos a ele e parte dos usuários veria erros. Por isso existe a VERIFICAÇÃO DE SAÚDE (health check): o balanceador pergunta periodicamente a cada servidor "você está bem?", por exemplo pedindo uma página simples. Se o servidor não responde direito algumas vezes seguidas, é marcado como não saudável e deixa de receber pedidos até se recuperar. Isso esconde a falha do usuário, desde que sobre capacidade nos outros servidores.'
          ),
          sl(
            'Simulação: rodízio com servidor reprovado',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Linha a linha: o dicionário "servidores" guarda True (saudável) ou False. "proximo" é o contador do rodízio. A função escolher percorre os nomes em ordem circular (o operador % volta ao começo) e devolve o primeiro saudável, pulando os que estão False. O primeiro bloco mostra os seis primeiros pedidos divididos igualmente; depois marcamos srv-b como reprovado na verificação de saúde e os seis pedidos seguintes se dividem só entre srv-a e srv-c.',
            `servidores = {'srv-a': True, 'srv-b': True, 'srv-c': True}  # True = saudável
proximo = 0

def escolher():
    global proximo
    nomes = list(servidores)
    for _ in range(len(nomes)):
        nome = nomes[proximo % len(nomes)]
        proximo += 1
        if servidores[nome]:
            return nome
    return None

for pedido in range(1, 7):
    print('pedido', pedido, '->', escolher())

servidores['srv-b'] = False   # a verificação de saúde reprovou srv-b
print('--- srv-b fora ---')
for pedido in range(7, 13):
    print('pedido', pedido, '->', escolher())

# Saída real (executado aqui; sem aleatoriedade):
# pedido 1 -> srv-a
# pedido 2 -> srv-b
# pedido 3 -> srv-c
# pedido 4 -> srv-a
# pedido 5 -> srv-b
# pedido 6 -> srv-c
# --- srv-b fora ---
# pedido 7 -> srv-a
# pedido 8 -> srv-c
# pedido 9 -> srv-a
# pedido 10 -> srv-c
# pedido 11 -> srv-a
# pedido 12 -> srv-c`
          ),
          sl(
            'Limites e cuidados',
            'O balanceador também pode ser um ponto único de falha, por isso os serviços de nuvem o oferecem já replicado em várias zonas. Ele só ajuda se houver servidores sobrando: dividir uma carga grande entre dois servidores fracos não cria capacidade. Se os servidores guardam dados de sessão (o login do usuário) na própria memória, o próximo pedido pode cair em outro servidor que não o conhece: guarde a sessão num serviço compartilhado, como um cache gerenciado. Segurança: o balanceador é o ponto de entrada, então é nele que costuma terminar a conexão HTTPS (criptografia em trânsito) e onde se limita o que a internet enxerga; os servidores atrás dele podem ficar em rede privada.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a função de um balanceador de carga?', 'c', [
          'Guardar uma cópia de segurança dos dados dos servidores',
          'Traduzir nomes de sites em endereços numéricos',
          'Distribuir os pedidos entre vários servidores iguais',
          'Cifrar os discos dos servidores para evitar vazamentos'
        ], 'O balanceador é a porta de entrada que reparte a carga. Backup, tradução de nomes (DNS) e cifra de discos são outros serviços.'),
        mcq('q2', 'Três servidores iguais recebem pedidos por round robin, na ordem A, B, C. Para qual servidor vai o quarto pedido?', 'b', [
          'B, pois o segundo servidor fica com o dobro quando há três',
          'A, pois o rodízio volta ao primeiro depois do último',
          'C, pois o último servidor recebe os pedidos que sobram',
          'D, um servidor novo criado pelo balanceador no momento'
        ], 'Round robin percorre os servidores em ordem circular; depois de C volta para A. Não há servidor extra criado pela regra.'),
        mcq('q3', 'Um servidor travou e ainda recebe pedidos, causando erros para parte dos usuários. Qual recurso do balanceador deveria ter evitado isso?', 'a', [
          'A verificação de saúde, que tira do rodízio o servidor ruim',
          'O round robin, que sozinho evita servidores com problemas',
          'O cache, que guarda as respostas dos servidores doentes',
          'O TTL, que expira os servidores antigos automaticamente'
        ], 'Health check detecta o servidor ruim e o tira do rodízio. O round robin apenas alterna, sem avaliar saúde; cache e TTL são outros mecanismos.'),
        fill('q4', 'Complete: a regra em que os pedidos vão a cada servidor em ordem circular chama-se round ___.', `regra = "round ___"   # rodízio entre os servidores`, ['robin'], 'A regra do rodízio chama-se round robin.'),
        mcq('q5', 'Na simulação, srv-b é reprovado e restam srv-a e srv-c. Os seis pedidos seguintes se dividem como?', 'd', [
          'Seis para srv-a, que é o primeiro da lista',
          'Dois para cada servidor, incluindo srv-b, que ainda é tentado',
          'Seis para srv-c, que é o último da lista',
          'Três para srv-a e três para srv-c, alternando'
        ], 'O rodízio pula o servidor reprovado e alterna entre os saudáveis, resultando em divisão igual.'),
        mcq('q6', 'Uma aplicação guarda o login do usuário na memória de cada servidor. Atrás de um balanceador com round robin, os usuários são deslogados do nada. Qual a causa e a correção?', 'd', [
          'O balanceador apaga os logins; trocar o rodízio por um servidor maior',
          'O health check desloga os usuários; desligar a verificação de saúde',
          'O HTTPS expira a sessão; trocar por HTTP simples',
          'O pedido cai em outro servidor; usar sessão compartilhada'
        ], 'Cada servidor tem sua memória; o rodízio leva o usuário a outro que não o conhece. A sessão em serviço compartilhado resolve. As demais ações não tratam a causa, e abrir mão do HTTPS é inseguro.'),
        mcq('q7', 'Dois servidores já estão com 95% de uso e a demanda dobra. Adicionar um balanceador resolve?', 'c', [
          'Sim, pois o balanceador processa os pedidos no lugar dos servidores',
          'Sim, pois o balanceador guarda os pedidos excedentes para sempre',
          'Não, pois ele reparte a carga existente, mas não cria nova capacidade',
          'Não, pois balanceadores só funcionam com um único servidor'
        ], 'Balanceador distribui, não processa nem aumenta a capacidade total. É preciso mais servidores. Ele também não retém pedidos indefinidamente e funciona justamente com vários servidores.'),
        fill('q8', 'Complete: a pergunta periódica que o balanceador faz a cada servidor para saber se ele está bem chama-se verificação de ___.', `verificacao_de_ ___ = "health check"   # em português, a verificação de ...`, ['saude', 'saúde'], 'A verificação de saúde (health check) retira do rodízio os servidores com problema.')
      ]
    },
    {
      id: 'ccb-18-escalabilidade-vertical-e-horizontal',
      title: 'Escalabilidade vertical e horizontal',
      goal: 'Distinguir aumentar um servidor (vertical) de adicionar servidores (horizontal), conhecendo os limites e a resiliência de cada abordagem.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Escalar: dar conta de mais trabalho',
            'ESCALABILIDADE é a capacidade de um sistema atender mais demanda quando se acrescentam recursos. Há dois caminhos. ESCALAR VERTICALMENTE (scale up) é trocar o servidor por um MAIOR: mais núcleos de processador (as unidades que executam instruções) e mais memória. ESCALAR HORIZONTALMENTE (scale out) é manter servidores do mesmo tamanho e ADICIONAR mais deles, repartindo o trabalho (com um balanceador, como visto antes). Analogia: um restaurante lotado pode contratar um cozinheiro mais rápido (vertical) ou abrir mais fogões com mais cozinheiros (horizontal). O curso de Modelos de Nuvem trata a elasticidade como característica; aqui vemos o funcionamento.'
          ),
          sl(
            'Vertical: simples, mas com teto',
            'Vantagem da escala vertical: é simples, porque a aplicação continua rodando num servidor só, sem precisar mudar. Desvantagens: existe um TETO (o maior servidor oferecido pelo provedor), muitas vezes é preciso desligar o servidor para trocar o tamanho, e continua havendo um único ponto de falha: se esse servidor cai, tudo cai. Também o custo costuma crescer mais que a capacidade nos tamanhos maiores, conforme a tabela de preços do provedor.'
          ),
          sl(
            'Horizontal: sem teto fixo e com resiliência',
            'Na escala horizontal, a capacidade cresce somando servidores, e se um cair os outros seguem atendendo (resiliência). Em contrapartida, a aplicação precisa ser desenhada para isso: o estado (sessões, arquivos enviados, dados) não pode ficar preso à memória ou ao disco de um servidor só, e é preciso ter um balanceador. Aplicações que mantêm dados no disco local de cada servidor são difíceis de escalar assim; por isso se usam serviços compartilhados de banco, cache e armazenamento de objetos.'
          ),
          sl(
            'Simulação: contas de capacidade',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Linha a linha: DEMANDA é o que o sistema precisa atender (900 pedidos por segundo) e POR_NUCLEO é quanto cada núcleo aguenta (valor fictício). O primeiro laço testa servidores únicos de 4, 8, 16 e 32 núcleos; o maior modelo disponível aqui tem 32 núcleos, e mesmo ele fica abaixo da demanda: bateu no teto. Depois calculamos quantos servidores pequenos de 4 núcleos são necessários: math.ceil arredonda para cima. Por fim vemos que, se um cair, ainda restam 800 pedidos por segundo de capacidade.',
            `import math

DEMANDA = 900          # pedidos por segundo que o sistema precisa atender
POR_NUCLEO = 25        # pedidos por segundo por núcleo (valor fictício)

# Vertical: um servidor único, cada vez maior (limite do modelo maior: 32 núcleos)
for nucleos in (4, 8, 16, 32):
    cap = nucleos * POR_NUCLEO
    print('vertical', nucleos, 'núcleos ->', cap, 'pedidos/s', '| atende' if cap >= DEMANDA else '| não atende')

# Horizontal: vários servidores pequenos de 4 núcleos
cap_um = 4 * POR_NUCLEO
precisa = math.ceil(DEMANDA / cap_um)
print('horizontal:', precisa, 'servidores de 4 núcleos ->', precisa * cap_um, 'pedidos/s')
print('se 1 cair:', (precisa - 1) * cap_um, 'pedidos/s ainda de pé')

# Saída real (executado aqui; sem aleatoriedade):
# vertical 4 núcleos -> 100 pedidos/s | não atende
# vertical 8 núcleos -> 200 pedidos/s | não atende
# vertical 16 núcleos -> 400 pedidos/s | não atende
# vertical 32 núcleos -> 800 pedidos/s | não atende
# horizontal: 9 servidores de 4 núcleos -> 900 pedidos/s
# se 1 cair: 800 pedidos/s ainda de pé`
          ),
          sl(
            'Como escolher e o que muda na prática',
            'Regra prática: comece pelo mais simples (vertical) enquanto o teto está longe e uma parada breve é aceitável; planeje a horizontal quando precisar de mais capacidade que o maior servidor, de resiliência ou de crescimento por demanda variável. Atenção ao banco de dados: escalar leituras com réplicas é fácil, mas escalar escritas costuma exigir particionar os dados (veja o curso de Computação Distribuída). Cada servidor novo também é mais superfície de segurança: use a mesma imagem padrão, as mesmas regras de firewall e o mesmo acesso mínimo em todos, para que crescer não signifique abrir brechas.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma loja troca o servidor por outro com o dobro de núcleos e memória. Que tipo de escala é essa?', 'b', [
          'Horizontal (scale out), pois a capacidade dobrou',
          'Vertical (scale up), pois o mesmo servidor ficou maior',
          'Replicação, pois o servidor novo é cópia do antigo',
          'Balanceamento, pois a carga foi dividida entre os dois tamanhos'
        ], 'Aumentar o tamanho de um servidor é escalar na vertical. Horizontal significa acrescentar servidores; replicação e balanceamento são outros conceitos.'),
        mcq('q2', 'Qual vantagem é própria da escala horizontal?', 'a', [
          'Se um servidor falha, os demais continuam atendendo os pedidos normalmente',
          'A aplicação não precisa de nenhuma mudança de projeto',
          'O servidor único nunca atinge um limite de capacidade',
          'Dispensa balanceador, pois os servidores se coordenam sozinhos'
        ], 'Com vários servidores a falha de um não derruba tudo. Em contrapartida a aplicação precisa ser desenhada para isso e o balanceador é necessário.'),
        mcq('q3', 'Qual é o principal limite da escala vertical?', 'a', [
          'Há um tamanho máximo e o servidor segue sendo ponto único de falha',
          'Só funciona com bancos de dados não relacionais',
          'Exige que se comprem servidores físicos novos para o provedor',
          'Impede o uso de memória adicional no servidor'
        ], 'O teto do maior modelo e o servidor único são os limites. Ela funciona com qualquer banco e na nuvem o provedor cuida dos servidores físicos.'),
        fill('q4', 'Complete: escalar adicionando mais servidores do mesmo tamanho chama-se escala ___.', `tipo = "___"   # vertical ou horizontal? mais servidores = ...`, ['horizontal'], 'Adicionar servidores é a escala horizontal (scale out).'),
        mcq('q5', 'A demanda é de 900 pedidos por segundo e cada servidor de 4 núcleos atende 100. Quantos servidores são necessários?', 'b', [
          'Quatro',
          'Nove',
          'Dez e meio',
          'Noventa'
        ], '900 dividido por 100 dá 9 servidores. As outras quantidades não fecham a conta (4 dariam 400; 90 seriam um exagero).'),
        mcq('q6', 'Uma aplicação guarda arquivos enviados pelos usuários no disco local do servidor. Ao adicionar um segundo servidor, alguns arquivos "somem". Qual a melhor correção?', 'c', [
          'Voltar para um único servidor, aumentando-o até o teto',
          'Copiar manualmente os arquivos entre os servidores a cada upload',
          'Mover os arquivos para armazenamento de objetos compartilhado',
          'Aumentar o disco do primeiro servidor para caber mais arquivos'
        ], 'O estado precisa sair do disco de cada servidor e ir para um serviço compartilhado. Voltar ao servidor único apenas posterga o limite; copiar à mão é frágil; disco maior não faz o segundo servidor enxergar os arquivos.'),
        mcq('q7', 'Uma empresa quer a opção mais simples para um sistema pequeno, tolera uma parada de poucos minutos e está longe do teto de capacidade. O que costuma fazer mais sentido?', 'd', [
          'Montar logo dez servidores com balanceador para ter folga',
          'Adiar qualquer solução até o sistema cair pela primeira vez',
          'Migrar tudo para um banco não relacional antes de qualquer teste',
          'Começar pela escala vertical e planejar a horizontal para depois'
        ], 'Para cargas pequenas a vertical é simples e suficiente; a horizontal fica para quando o teto, a resiliência ou a demanda variável pedirem. Exagerar cedo gera custo e complexidade, e esperar cair é ruim.'),
        fill('q8', 'Complete: o servidor maior possível que o provedor oferece funciona como o ___ da escala vertical (limite máximo).', `limite_maximo = "___"   # palavra de 4 letras para o limite máximo de uma escala`, ['teto'], 'Chama-se teto o limite máximo de crescimento do servidor único.')
      ]
    },
    {
      id: 'ccb-19-autoescalonamento-visao',
      title: 'Autoescalonamento (visão)',
      goal: 'Entender como regras de carga, limites mínimo e máximo e o tempo de aquecimento fazem a quantidade de servidores acompanhar a demanda.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é autoescalonamento',
            'AUTOESCALONAMENTO (autoscaling) é o recurso que adiciona ou remove servidores automaticamente conforme a demanda, sem que alguém precise agir. É a escala horizontal feita por regras: quando a carga sobe, ele cria servidores; quando cai, ele os retira. Benefícios: o sistema aguenta picos sem ficar superdimensionado o tempo todo, e como a nuvem cobra por uso, pagar só pelo necessário reduz o custo. Os servidores novos são criados a partir de uma mesma imagem (o molde com sistema e aplicação já prontos), por isso nascem iguais.'
          ),
          sl(
            'Regras, mínimo e máximo',
            'Uma REGRA de escala liga uma métrica a uma ação: "se o uso médio de processador passar de 80%, adicione um servidor; se ficar abaixo de 30%, remova um". Métrica é um número medido continuamente (uso de processador, pedidos por segundo, tamanho da fila). Além das regras há dois limites: o MÍNIMO (nunca menos que N servidores, para manter disponibilidade mesmo à noite) e o MÁXIMO (nunca mais que M, para que um erro ou ataque não gere uma conta enorme). Esse teto é uma proteção de custo e de segurança.'
          ),
          sl(
            'O tempo de aquecimento',
            'Um servidor novo não atende na hora: é preciso criar a máquina, iniciar o sistema, carregar a aplicação e passar na verificação de saúde. Esse intervalo é o TEMPO DE AQUECIMENTO (warm-up). Durante ele, o servidor já existe (e já gera custo), mas ainda não recebe pedidos. Consequência: o autoescalonamento reage com atraso, e picos muito rápidos podem sobrecarregar o sistema antes de a ajuda chegar. Por isso se mantém uma folga (não esperar chegar a 100%), se escolhe um limite de disparo mais baixo como 70%–80%, e se criam imagens leves e rápidas de iniciar.'
          ),
          sl(
            'Simulação: carga que sobe e desce',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Linha a linha: MINIMO e MAXIMO limitam o total; POR_SERVIDOR é a capacidade de cada um (100 pedidos por segundo) e AQUECIMENTO é de 2 minutos. A lista "carga" tem os pedidos por segundo minuto a minuto. Em cada minuto: os servidores em aquecimento avançam e os que terminaram passam a ativos; calcula-se o uso (carga dividida pela capacidade ativa); se o uso passa de 80% e ainda cabe no máximo, pede-se um servidor, que ficará 2 minutos aquecendo; se o uso cai abaixo de 30% e há mais que o mínimo, remove-se um. Repare que o uso passa de 100% nos minutos iniciais: a ajuda demorou a chegar.',
            `MINIMO, MAXIMO = 2, 5
POR_SERVIDOR = 100         # pedidos/s que cada servidor aguenta
AQUECIMENTO = 2            # minutos até um servidor novo receber pedidos

ativos = 2
chegando = []              # minutos restantes de cada servidor em aquecimento
carga = [150, 300, 450, 450, 450, 200, 100, 100]   # pedidos/s por minuto

for minuto, c in enumerate(carga):
    chegando = [t - 1 for t in chegando]
    ativos += sum(1 for t in chegando if t <= 0)
    chegando = [t for t in chegando if t > 0]
    uso = c / (ativos * POR_SERVIDOR)
    total = ativos + len(chegando)
    if uso > 0.8 and total < MAXIMO:
        chegando.append(AQUECIMENTO)
    elif uso < 0.3 and ativos > MINIMO:
        ativos -= 1
    print('min', minuto, '| carga', c, '| ativos', ativos, '| aquecendo', len(chegando), '| uso %.0f%%' % (uso * 100))

# Saída real (executado aqui; sem aleatoriedade):
# min 0 | carga 150 | ativos 2 | aquecendo 0 | uso 75%
# min 1 | carga 300 | ativos 2 | aquecendo 1 | uso 150%
# min 2 | carga 450 | ativos 2 | aquecendo 2 | uso 225%
# min 3 | carga 450 | ativos 3 | aquecendo 2 | uso 150%
# min 4 | carga 450 | ativos 4 | aquecendo 1 | uso 112%
# min 5 | carga 200 | ativos 5 | aquecendo 0 | uso 40%
# min 6 | carga 100 | ativos 4 | aquecendo 0 | uso 20%
# min 7 | carga 100 | ativos 3 | aquecendo 0 | uso 25%`
          ),
          sl(
            'Boas práticas e armadilhas',
            'Escalar para dentro (remover) deve ser mais cauteloso que escalar para fora, para não oscilar: criar e remover servidores repetidamente a cada minuto gera custo e instabilidade; use um tempo de espera entre ações (o "cooldown"). Teste a regra com carga simulada antes de depender dela. O autoescalonamento não conserta uma aplicação lenta por um defeito, nem um banco de dados gargalo: se o problema está no banco, mais servidores de aplicação só aumentam a fila. Segurança: cada servidor criado herda a imagem, a rede e as permissões, então corrija a imagem base e use permissões mínimas, nunca chaves guardadas dentro da imagem.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que o autoescalonamento faz?', 'd', [
          'Aumenta o tamanho do mesmo servidor conforme o horário do dia',
          'Distribui os pedidos entre servidores já existentes',
          'Faz backup dos servidores quando a carga aumenta',
          'Adiciona e remove servidores conforme a demanda'
        ], 'O autoescalonamento ajusta a quantidade de servidores. Distribuir pedidos é papel do balanceador, e aumentar um único servidor seria escala vertical.'),
        mcq('q2', 'Para que serve definir um número máximo de servidores no grupo?', 'a', [
          'Limitar o custo se um erro ou ataque disparar criações',
          'Garantir que o sistema tenha ao menos um servidor ligado',
          'Reduzir o tempo de aquecimento dos servidores novos',
          'Impedir que o balanceador envie pedidos acima da capacidade'
        ], 'O máximo limita o crescimento e o gasto. Manter ao menos um servidor é função do mínimo; o aquecimento depende da imagem e da inicialização; o balanceador não é limitado por esse parâmetro.'),
        mcq('q3', 'Um servidor novo foi criado, mas por dois minutos não recebe pedidos. Como se chama esse intervalo e o que significa?', 'b', [
          'Tempo de vida (TTL): a máquina será removida ao fim dos dois minutos',
          'Aquecimento: a máquina está iniciando e passando na verificação de saúde',
          'Cooldown: o provedor bloqueou a criação de novos servidores',
          'Tempo de resfriamento do processador após sobrecarga'
        ], 'Aquecimento é o tempo até o servidor ficar pronto. TTL é validade de cache; cooldown é espera entre ações de escala; resfriamento de processador não é conceito da nuvem aqui.'),
        fill('q4', 'Complete: a quantidade mais baixa de servidores que o grupo nunca deve ficar abaixo chama-se limite ___.', `limite____ = 2   # menor quantidade de servidores mantida ligada`, ['minimo', 'mínimo'], 'O limite mínimo mantém um número de servidores ligados para garantir disponibilidade.'),
        mcq('q5', 'A regra diz "adicione um servidor se o uso passar de 80%". A carga sobe de repente e o uso chega a 225% antes de os servidores novos ficarem prontos. O que explica isso?', 'c', [
          'O limite mínimo, que impediu a criação de servidores',
          'O balanceador, que parou de enviar pedidos aos servidores ativos',
          'O tempo de aquecimento: a ajuda é pedida, mas só atende depois de ficar pronta',
          'A regra de remoção, que apagou servidores saudáveis'
        ], 'Servidores criados só atendem depois do aquecimento, então picos rápidos sobrecarregam o sistema. O mínimo não impede criação, o balanceador não parou e nada foi removido na subida.'),
        mcq('q6', 'A carga de um sistema cai de madrugada. Qual configuração evita pagar por servidores ociosos sem deixar o serviço fora do ar?', 'c', [
          'Um número fixo e alto de servidores 24 horas por dia',
          'Desligar os servidores até alguém acessar o site',
          'Remoção por baixo uso, com um mínimo de servidores',
          'Reduzir o máximo para zero durante a noite'
        ], 'Remover por baixo uso mantendo um mínimo economiza sem derrubar o serviço. Número fixo alto gera custo, zero servidores deixa o serviço indisponível e máximo zero impede qualquer servidor.'),
        mcq('q7', 'O site está lento porque o banco de dados é o gargalo. Adicionar servidores de aplicação com autoescalonamento vai resolver?', 'd', [
          'Sim, pois cada servidor novo traz seu próprio banco de dados',
          'Sim, pois o autoescalonamento aumenta também a memória do banco',
          'Não, pois autoescalonamento só funciona com funções sob demanda',
          'Provavelmente não: mais servidores, mais consultas no mesmo banco'
        ], 'O gargalo está no banco, e mais servidores de aplicação aumentam a pressão sobre ele. O banco não nasce junto com os servidores nem é redimensionado por essa regra, e o recurso funciona com servidores comuns.'),
        fill('q8', 'Complete: a medida que a regra observa, como o uso de processador ou o número de pedidos por segundo, chama-se ___.', `regra: se a ___ (uso de CPU) > 80%, adicione um servidor`, ['metrica', 'métrica'], 'A métrica é o número medido que dispara a regra de escala.')
      ]
    },
    {
      id: 'ccb-20-disponibilidade-e-redundancia',
      title: 'Disponibilidade e redundância',
      goal: 'Converter porcentagem de disponibilidade em minutos de parada e entender como redundância em paralelo aumenta e dependências em série diminuem a disponibilidade.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é disponibilidade',
            'DISPONIBILIDADE é a proporção do tempo em que um serviço está funcionando e acessível. Costuma ser expressa em porcentagem e em "noves": 99% (dois noves), 99,9% (três noves), 99,99% (quatro noves). Parece pouca diferença, mas o tempo de parada permitido muda muito, como veremos nas contas. Os provedores publicam uma meta de disponibilidade por serviço (um SLA, acordo de nível de serviço), com regras e compensações definidas no contrato: leia a documentação e o contrato do provedor para conhecer os termos reais.'
          ),
          sl(
            'De porcentagem a minutos',
            'Um ano tem 365 x 24 x 60 = 525.600 minutos. A parada permitida é esse total multiplicado por (1 - disponibilidade). Com 99%: cerca de 5.256 minutos por ano (mais de 3 dias). Com 99,9%: cerca de 526 minutos (quase 9 horas). Com 99,99%: cerca de 53 minutos. Cada nove a mais reduz a parada permitida a um décimo, mas cada nove também custa mais em redundância e engenharia. A decisão certa depende do negócio: um site institucional pode tolerar horas; um sistema de pagamentos, não.'
          ),
          sl(
            'Série e paralelo',
            'Quando componentes dependem uns dos outros EM SÉRIE (todos precisam funcionar para o serviço funcionar), a disponibilidade total é o PRODUTO das disponibilidades e fica MENOR que a de cada parte: dois componentes de 99% em série dão 0,99 x 0,99 = 98,01%. Quando há REDUNDÂNCIA EM PARALELO (basta um funcionar), o serviço só cai se TODOS caírem ao mesmo tempo: a chance de falha de um é 1 - 0,99 = 0,01; a de dois ao mesmo tempo é 0,01 x 0,01 = 0,0001; logo a disponibilidade é 99,99%. Isso supõe que as falhas são INDEPENDENTES: se os dois servidores estão no mesmo rack ou na mesma zona e dependem da mesma energia, uma falha única derruba ambos.'
          ),
          sl(
            'Simulação: as contas',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Linha a linha: MIN_ANO é o total de minutos de um ano. O laço percorre três disponibilidades e calcula a parada com a fórmula MIN_ANO x (1 - disp / 100), formatando sem casas decimais. Depois "a" é a disponibilidade de um servidor (0,99), o paralelo usa 1 - (1 - a) x (1 - a) e a série usa a x a. Veja na saída que o paralelo sobe para 0,9999 e a série cai para 0,9801. São contas de modelo: a realidade tem falhas correlacionadas e partes que não são iguais.',
            `MIN_ANO = 365 * 24 * 60

for disp in (99.0, 99.9, 99.99):
    parada = MIN_ANO * (1 - disp / 100)
    print('%.2f%% -> %.0f min de parada por ano' % (disp, parada))

a = 0.99
print('um servidor:', a)
print('dois em paralelo (basta um funcionar):', 1 - (1 - a) * (1 - a))
print('dois em série (precisam os dois):', a * a)

# Saída real (executado aqui; sem aleatoriedade):
# 99.00% -> 5256 min de parada por ano
# 99.90% -> 526 min de parada por ano
# 99.99% -> 53 min de parada por ano
# um servidor: 0.99
# dois em paralelo (basta um funcionar): 0.9999
# dois em série (precisam os dois): 0.9801`
          ),
          sl(
            'Como aplicar: eliminar pontos únicos de falha',
            'Um PONTO ÚNICO DE FALHA é uma peça cuja queda derruba tudo (um só servidor, um só banco, um só balanceador, uma só zona). Redundância é ter pelo menos duas peças capazes de assumir o trabalho, de preferência em zonas de disponibilidade diferentes, ligadas por balanceador e com verificação de saúde. Mas redundância não é grátis: dobra o custo da peça e acrescenta complexidade, e não protege contra erros humanos, bugs de software ou dados apagados, que se repetem em todas as cópias (para isso há backups). Também vale lembrar que cada dependência externa em série (um serviço de pagamento, um serviço de e-mail) reduz a disponibilidade total.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é, aproximadamente, a parada total permitida em um ano para uma disponibilidade de 99,9%?', 'b', [
          'Cerca de 5 minutos',
          'Cerca de 526 minutos, quase 9 horas',
          'Cerca de 5.256 minutos, mais de 3 dias',
          'Cerca de 53 minutos'
        ], '525.600 x 0,001 dá cerca de 526 minutos. 5.256 é a parada de 99%, e 53 minutos é a de 99,99%.'),
        mcq('q2', 'Dois componentes de 99% de disponibilidade precisam funcionar ao mesmo tempo para o serviço funcionar (série). Qual a disponibilidade total?', 'a', [
          '98,01%, o produto das duas',
          '99%, pois vale a do mais fraco dos dois',
          '99,99%, pois a redundância soma os noves',
          '100%, pois um cobre a falha do outro'
        ], 'Em série, multiplica-se: 0,99 x 0,99 = 0,9801. O resultado fica menor que o de cada parte. Os valores 99,99% e 100% correspondem a paralelo ou a algo irreal.'),
        mcq('q3', 'Dois servidores iguais de 99% ficam em paralelo, e basta um funcionar. Supondo falhas independentes, qual a disponibilidade?', 'd', [
          '98,01%, pois cada servidor adicional multiplica a chance de falha do conjunto',
          '99%, pois o segundo servidor só serve de reserva sem efeito nas contas',
          '99,5%, pois o segundo servidor reduz a falha só pela metade',
          '99,99%, pois o serviço só cai se os dois falharem juntos'
        ], 'A chance de os dois caírem juntos é 0,01 x 0,01 = 0,0001, logo 99,99%. 98,01% é a conta de série, e reduzir a falha só pela metade não corresponde à conta de paralelo.'),
        fill('q4', 'Complete: a peça cuja queda derruba todo o serviço chama-se ponto único de ___.', `ponto_unico_de_ ___ = "peça que, se cair, derruba tudo"`, ['falha'], 'Ponto único de falha é o componente sem substituto cuja queda derruba o serviço.'),
        mcq('q5', 'Uma equipe põe dois servidores no mesmo rack, ligados à mesma fonte de energia, e calcula 99,99% de disponibilidade. Qual o erro da conta?', 'b', [
          'Dois servidores nunca podem estar no mesmo rack',
          'As falhas não são independentes: a queda da energia derruba os dois',
          'A conta de paralelo exige no mínimo cinco servidores',
          'Redundância só vale quando os servidores são de tamanhos diferentes'
        ], 'A fórmula supõe falhas independentes; uma causa comum derruba ambos juntos. Estar no mesmo rack não é proibido, apenas arriscado, e não há número mínimo nem exigência de tamanhos diferentes.'),
        mcq('q6', 'Um serviço depende, em série, do próprio sistema (99,9%) e de um serviço externo de pagamento (99,5%). A disponibilidade total é...', 'a', [
          'Menor que 99,5%, pois se multiplicam as duas',
          'Igual a 99,9%, pois o sistema próprio é o mais confiável',
          'Entre 99,5% e 99,9%, a média das duas',
          'Maior que 99,9%, pois há dois serviços'
        ], 'Em série o total é o produto, sempre menor que a menor das partes: 0,999 x 0,995 fica abaixo de 99,5%. A média e o valor maior não seguem a conta.'),
        mcq('q7', 'Um técnico apaga sem querer uma tabela importante num sistema com três servidores redundantes. A redundância protege contra isso?', 'c', [
          'Sim, pois dois dos três servidores manterão a tabela antiga',
          'Sim, pois o balanceador restaura a tabela automaticamente',
          'Não, o erro se repete em cada cópia; é preciso backup',
          'Não, pois redundância só funciona quando há falha de energia'
        ], 'Redundância cobre falha de componentes, não erro lógico que é replicado. Backup guarda o estado anterior. O balanceador não restaura dados, e a redundância cobre muito mais que energia.'),
        fill('q8', 'Complete: a falha em que basta UM dos componentes funcionar para o serviço funcionar corresponde à ligação em ___.', `ligacao_em_ ___   # série ou paralelo: basta um funcionar = ...`, ['paralelo'], 'Em paralelo, o serviço só cai se todos os componentes falharem ao mesmo tempo.')
      ]
    },
    {
      id: 'ccb-21-dns-e-nomes',
      title: 'DNS e nomes',
      goal: 'Entender como o DNS traduz nomes em endereços, o que são cache e TTL na resolução e por que uma troca de endereço demora a valer.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'De nome para endereço',
            'Computadores se localizam na rede por ENDEREÇOS IP, números como 192.0.2.10 (este é um endereço de documentação, reservado para exemplos). Pessoas preferem NOMES como www.example.com. O DNS (Sistema de Nomes de Domínio) é o serviço que traduz nome em endereço, como uma lista telefônica da internet. Quando você digita um nome no navegador, antes do primeiro pedido ao site acontece uma RESOLUÇÃO: uma consulta ao DNS que devolve o endereço. O curso de Redes explica o DNS por dentro; aqui vemos a visão de quem opera serviços na nuvem.'
          ),
          sl(
            'Quem responde: autoritativo e resolvedor',
            'Duas peças importam. O servidor AUTORITATIVO é o que guarda os registros oficiais de um domínio e dá a resposta definitiva (na nuvem, serviços gerenciados de DNS cumprem esse papel, e você edita os registros por console ou API). O RESOLVEDOR é o intermediário que atende os usuários (geralmente do provedor de internet ou da empresa): ele pergunta aos autoritativos e GUARDA a resposta em cache para atender os próximos pedidos sem repetir a pergunta. Tipos de registro comuns: A (nome para endereço IPv4) e CNAME (um nome que é apelido de outro nome).'
          ),
          sl(
            'TTL: por quanto tempo a resposta vale',
            'Cada registro vem com um TTL (tempo de vida, em segundos): quanto tempo os resolvedores podem reutilizar a resposta guardada. TTL alto reduz consultas e acelera, mas faz mudanças demorarem a ser percebidas. TTL baixo faz mudanças valerem rápido, ao custo de mais consultas. Consequência prática: se você trocar o endereço de um site (por exemplo, numa migração), usuários cujos resolvedores guardaram a resposta antiga continuarão indo ao endereço antigo até o TTL expirar. Por isso, antes de uma migração planejada, é comum reduzir o TTL com antecedência.'
          ),
          sl(
            'Simulação: resolução com cache',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Sem rede de verdade. Linha a linha: "zona" é o conteúdo do servidor autoritativo (nome, endereço e TTL em segundos; endereços de documentação). "cache" é a memória do resolvedor, com o endereço e quando expira. A função resolver usa o cache se a entrada ainda vale; senão consulta a zona e guarda a resposta. O relógio é a variável "agora". Nos instantes 0, 10, 31 e 32 o TTL é 30: 0 consulta, 10 usa cache, 31 consulta de novo (expirou), 32 usa cache. Depois o dono troca o endereço para 192.0.2.99: em 35 o cache ainda devolve o antigo, e só em 62 a mudança aparece.',
            `zona = {'www.example.com': ('192.0.2.10', 30), 'api.example.com': ('192.0.2.20', 300)}
cache = {}      # nome -> (endereço, expira_em)
agora = 0
consultas = 0

def resolver(nome):
    global consultas
    if nome in cache and cache[nome][1] > agora:
        return cache[nome][0], 'cache'
    consultas += 1
    endereco, ttl = zona[nome]
    cache[nome] = (endereco, agora + ttl)
    return endereco, 'servidor autoritativo'

for agora in (0, 10, 31, 32):
    print('t =', agora, resolver('www.example.com'))

zona['www.example.com'] = ('192.0.2.99', 30)   # o dono trocou o endereço
for agora in (35, 62):
    print('t =', agora, resolver('www.example.com'))
print('consultas ao servidor autoritativo:', consultas)

# Saída real (executado aqui; sem aleatoriedade):
# t = 0 ('192.0.2.10', 'servidor autoritativo')
# t = 10 ('192.0.2.10', 'cache')
# t = 31 ('192.0.2.10', 'servidor autoritativo')
# t = 32 ('192.0.2.10', 'cache')
# t = 35 ('192.0.2.10', 'cache')
# t = 62 ('192.0.2.99', 'servidor autoritativo')
# consultas ao servidor autoritativo: 3`
          ),
          sl(
            'Cuidados com nomes na nuvem',
            'Nomes e DNS são a porta de entrada, então erros têm consequência grande. Um registro que aponta para um recurso que você já apagou pode ser reivindicado por outra pessoa e usado para hospedar conteúdo falso no seu domínio (o chamado sequestro de subdomínio): apague os registros junto com os recursos. Proteja a conta que edita o DNS com autenticação em dois fatores e permissões mínimas, porque quem altera o DNS controla para onde vão os usuários. Em integrações, prefira apontar para NOMES e não para endereços IP fixos, já que os endereços de serviços de nuvem podem mudar. Nomes de máquinas em registros não devem expor dados pessoais.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a função do DNS?', 'b', [
          'Distribuir pedidos entre servidores iguais',
          'Traduzir nomes em endereços IP',
          'Guardar cópias de arquivos perto dos usuários',
          'Cifrar a conversa entre o navegador e o site'
        ], 'DNS traduz nome em endereço. Distribuição de pedidos é do balanceador, cópias perto do usuário são de uma CDN e a cifra é do HTTPS.'),
        mcq('q2', 'O que é o servidor autoritativo de um domínio?', 'd', [
          'O que guarda em cache as respostas para os usuários de um provedor de internet',
          'O servidor do site, que entrega as páginas',
          'O balanceador que escolhe o servidor do site',
          'O que guarda os registros oficiais do domínio e dá a resposta definitiva'
        ], 'Autoritativo é a fonte oficial dos registros. Quem guarda respostas em cache é o resolvedor, e quem entrega páginas é o servidor do site.'),
        mcq('q3', 'Um site tem TTL de 300 segundos. O dono troca o endereço do site. O que os usuários veem nos minutos seguintes?', 'c', [
          'Todos vão ao novo endereço imediatamente, pois o DNS notifica todo mundo',
          'Ninguém consegue acessar o site até o TTL zerar no servidor autoritativo',
          'Alguns ainda vão ao endereço antigo até o TTL expirar',
          'Os usuários continuam no endereço antigo por 24 horas, qualquer que seja o TTL'
        ], 'Resolvedores reutilizam a resposta guardada até o TTL acabar, então a mudança chega aos poucos. O DNS não notifica, o site não fica fora do ar por isso e o prazo segue o TTL configurado.'),
        fill('q4', 'Complete: o tempo, em segundos, durante o qual uma resposta de DNS pode ficar em cache chama-se ___.', `zona = ("192.0.2.10", ___)   # nome do campo que define a validade da resposta`, ['ttl'], 'O TTL define por quanto tempo o resolvedor pode reutilizar a resposta.'),
        mcq('q5', 'Numa simulação com TTL de 30 s, um nome é resolvido em t=0, t=10 e t=31, sem mudanças na zona. Quantas vezes o servidor autoritativo é consultado?', 'a', [
          'Duas: em t=0 e em t=31, quando a entrada expirou',
          'Uma só, em t=0, pois depois a resposta fica guardada de vez',
          'Três, pois cada resolução consulta o servidor autoritativo',
          'Nenhuma, pois o cache já nasce preenchido'
        ], 'Em 0 o cache está vazio (consulta), em 10 ainda vale (cache) e em 31 expirou (consulta). O cache não vale para sempre e não nasce cheio.'),
        mcq('q6', 'Antes de migrar um site para outro endereço, uma equipe reduz o TTL do registro de 86400 para 60 segundos horas antes. Qual o motivo?', 'd', [
          'Para que o site fique mais rápido durante a migração',
          'Para que o servidor autoritativo aceite mais consultas simultâneas',
          'Para que o endereço antigo continue válido por mais tempo',
          'Para os resolvedores esquecerem o endereço antigo logo'
        ], 'TTL baixo faz as respostas guardadas expirarem logo, e a mudança se espalha rápido. Não torna o site mais rápido nem prolonga o endereço antigo, e não afeta a capacidade do servidor autoritativo.'),
        mcq('q7', 'Uma empresa apagou um servidor, mas deixou o registro de DNS apontando para ele. Qual o risco?', 'c', [
          'O DNS deixa de funcionar para os outros nomes do domínio',
          'O TTL dobra automaticamente de valor',
          'Terceiros podem ocupar o recurso e servir conteúdo falso no domínio',
          'O servidor autoritativo é apagado junto com o servidor'
        ], 'Registros órfãos podem ser reivindicados por terceiros, o que é um risco de segurança; a defesa é remover o registro junto com o recurso. Os demais efeitos não ocorrem.'),
        fill('q8', 'Complete: o registro que associa um nome a um endereço IPv4 tem o tipo ___ (uma letra).', `tipo_de_registro = "___"   # nome para endereço IPv4`, ['a'], 'O registro A associa um nome a um endereço IPv4.')
      ]
    },
    {
      id: 'ccb-41-https-e-certificados-visao',
      title: 'HTTPS e certificados (visão)',
      goal: 'Entender por que usar HTTPS, o que é um certificado e quem o emite, validade e expiração, o que o cadeado garante e não garante, e simular a verificação de validade com datas fictícias.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que HTTPS',
            'Quando você abre um site, seus dados viajam por muitos equipamentos no meio do caminho (o Wi-Fi do café, roteadores, provedores). Com HTTP puro, a conversa viaja em texto aberto: quem está no caminho pode LER e até ALTERAR o conteúdo, como se fosse um cartão-postal. HTTPS é o HTTP dentro de uma conexão protegida por criptografia (o protocolo se chama TLS): é como trocar o cartão-postal por uma carta lacrada. Ele dá três garantias. CONFIDENCIALIDADE: ninguém no caminho lê o conteúdo. INTEGRIDADE: ninguém altera sem que se perceba. AUTENTICIDADE: você está falando com o dono do nome que digitou e não com um impostor. A terceira é o que o certificado resolve. Neste curso não implementamos criptografia; o foco é entender as peças e os problemas que elas causam na operação.'
          ),
          sl(
            'O que é um certificado',
            'Um certificado digital é um documento que liga um NOME (como www.example.com, o mesmo tipo de nome que vimos em «DNS e nomes») a uma CHAVE PÚBLICA. Ele traz: o nome para o qual vale, a chave pública do servidor, a data de início e a data de fim da validade, quem o emitiu e a assinatura do emissor. Analogia: é como um documento de identidade, que diz quem você é, até quando vale e quem o emitiu. A ideia de par de chaves pública e privada está em «Acessando um servidor: chaves e conexão segura»: a chave pública é distribuída livremente, e a chave privada fica guardada em segredo no servidor. O certificado prova que aquela chave pública pertence àquele nome; quem tem a chave privada correspondente consegue provar que é o dono.'
          ),
          sl(
            'Quem emite e quem confere',
            'Quem garante que o certificado não foi inventado por um golpista? A AUTORIDADE CERTIFICADORA (AC): uma organização confiável que verifica que quem pediu o certificado realmente controla o nome (por exemplo, exigindo que ele publique um código no DNS do domínio) e então ASSINA o certificado. Sistemas operacionais e navegadores já vêm com uma lista de ACs em que confiam. Ao conectar, o navegador faz três conferências: 1) a assinatura é de uma AC confiável? 2) o nome no certificado é igual ao nome que você acessou? 3) a data de hoje está dentro da validade? Se qualquer uma falhar, o navegador mostra um aviso e programas (clientes de API) simplesmente recusam a conexão. Erro comum: ignorar o aviso e clicar em «continuar assim mesmo», que desliga justamente a proteção de autenticidade.'
          ),
          sl(
            'Validade e expiração',
            'Todo certificado tem uma data de fim, de propósito: se a chave privada vazar, o estrago dura só até o vencimento, e os prazos curtos forçam a troca periódica de chaves. O custo é operacional: quando o certificado VENCE, o navegador avisa os visitantes e as integrações entre sistemas passam a falhar, mesmo com o servidor perfeitamente saudável. Certificado vencido é uma das causas mais comuns de «caiu tudo de repente», e a equipe só descobre quando os clientes reclamam. As defesas são: renovação automática (muitos provedores têm um serviço gerenciado de certificados que renova sozinho, conforme a documentação do provedor na versão em uso), alertas de prazo com dias de antecedência e um inventário de onde cada certificado está instalado. Lembre também que a chave privada é segredo: se vazar, o certificado deve ser revogado (cancelado antes do prazo) e substituído por um novo, com nova chave.'
          ),
          sl(
            'Simulação: verificando a validade',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Aqui não há criptografia: só as conferências de nome e de datas, com datas FICTÍCIAS (ano 2030) para o resultado ser estável. Linha a linha: certificado é um dicionário com nome, início e fim; date vem do módulo datetime e representa um dia; a função verificar compara o nome acessado com o nome do certificado, depois a data de hoje com o início e o fim, e devolve a mensagem; (fim - hoje).days é o número de dias que faltam; se restam 30 dias ou menos, a mensagem pede para renovar. O laço testa quatro dias diferentes; depois testamos o nome errado.',
            `from datetime import date

def verificar(certificado, hoje, nome_acessado):
    if nome_acessado != certificado["nome"]:
        return "FALHA: certificado e para " + certificado["nome"] + ", nao para " + nome_acessado
    if hoje < certificado["inicio"]:
        return "FALHA: certificado ainda nao e valido"
    if hoje > certificado["fim"]:
        return "FALHA: certificado vencido em " + str(certificado["fim"])
    restam = (certificado["fim"] - hoje).days
    aviso = " (renovar logo!)" if restam <= 30 else ""
    return "ok: valido por mais " + str(restam) + " dias" + aviso

cert = {"nome": "www.example.com", "inicio": date(2030, 1, 1), "fim": date(2030, 4, 1)}
for dia in [date(2029, 12, 31), date(2030, 2, 1), date(2030, 3, 15), date(2030, 4, 2)]:
    print(dia, verificar(cert, dia, "www.example.com"))
print(verificar(cert, date(2030, 2, 1), "loja.example.com"))

# saída real (executado de verdade):
# 2029-12-31 FALHA: certificado ainda nao e valido
# 2030-02-01 ok: valido por mais 59 dias
# 2030-03-15 ok: valido por mais 17 dias (renovar logo!)
# 2030-04-02 FALHA: certificado vencido em 2030-04-01
# FALHA: certificado e para www.example.com, nao para loja.example.com`
          ),
          sl(
            'Lendo a saída',
            'Em 31/12/2029 o certificado ainda não valia (começa em 01/01/2030). Em 01/02/2030 estava válido por mais 59 dias. Em 15/03/2030 ainda era válido, mas com 17 dias restantes a simulação já avisa que é hora de renovar: é assim que alertas de prazo funcionam. Em 02/04/2030 estava vencido desde o dia anterior, e esse é o cenário de «caiu tudo de repente». Na última linha, o certificado era para www.example.com, mas o acesso foi a loja.example.com: falha por nome diferente, mesmo com datas boas. Conferir o nome é o que impede que um certificado válido de outro site seja usado para se passar por este.'
          ),
          sl(
            'O que o cadeado garante e o que não garante',
            'O cadeado do navegador garante que a conexão está cifrada e que o certificado confere com o nome do endereço. Ele NÃO garante que o site é honesto: golpistas também conseguem certificados válidos para os seus próprios nomes, e um site de golpe pode ter cadeado. Também não garante que a aplicação esteja livre de falhas, nem que os dados fiquem protegidos depois de chegar ao servidor (isso depende de criptografia em repouso, controle de acesso e das práticas de quem opera). Em nuvem, é comum o balanceador receber o HTTPS e repassar para os servidores; proteger também o trecho interno é uma decisão de arquitetura, como veremos ao tratar de criptografia mais adiante no curso. Em termos de LGPD (visão geral, sem substituir orientação jurídica), usar criptografia em trânsito é uma medida de segurança, mas sozinha não basta para proteger dados pessoais.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Hoje é 10/05/2030. Um site usa um certificado válido de 01/01/2030 a 01/04/2030, e o nome confere. O que acontece?', 'a', [
          'Navegadores mostram aviso e clientes de API podem recusar, pois o certificado venceu',
          'Tudo funciona normalmente, porque o nome confere e isso basta para o certificado valer',
          'O navegador renova o certificado sozinho em silêncio e o visitante nem percebe nada',
          'Só o DNS é afetado: o nome deixa de resolver até que o prazo seja ampliado'
        ], 'A validade é uma das três conferências, junto da assinatura e do nome: passou da data final, falha. Quem renova é o dono do site (ou um serviço gerenciado), nunca o navegador do visitante, e o DNS não depende do certificado.'),
        mcq('q2', 'Quem emite um certificado de forma que os navegadores confiem nele?', 'c', [
          'O próprio navegador do visitante, que cria o certificado no momento do acesso',
          'O servidor de DNS, que o entrega junto com o endereço do site consultado',
          'Uma autoridade certificadora, que confirma o controle do nome e assina o certificado',
          'O provedor de internet do visitante, que gera um novo certificado a cada acesso'
        ], 'A autoridade certificadora verifica o controle do nome e assina, e os navegadores já trazem a lista das ACs em que confiam. Navegador, DNS e provedor de internet não emitem certificados de site.'),
        mcq('q3', 'O navegador acessa loja.example.com, mas o servidor apresenta um certificado válido emitido para www.example.com. Qual é o resultado?', 'b', [
          'Funciona, porque ambos pertencem ao mesmo domínio e a data está em dia',
          'A verificação falha, pois o nome do certificado é diferente do nome acessado',
          'Funciona, pois a autoridade emissora é confiável e isso dispensa conferir o nome',
          'Falha somente porque o certificado ainda não começou a valer nessa data'
        ], 'Conferir o nome é a proteção contra uso de um certificado de outro site. Domínio parecido, emissor confiável ou datas boas não substituem a igualdade de nome.'),
        fill('q4', 'Quando a data de hoje passa da data final do certificado, qual palavra descreve o estado dele? (uma palavra)', `estado = "___"    # hoje passou da data final de validade`, ['vencido', 'expirado'], 'Passou da data final, o certificado está vencido (ou expirado) e as conexões passam a falhar até a renovação.'),
        mcq('q5', 'Um site de golpe que imita um banco exibe o cadeado do navegador. O que o cadeado comprova nesse caso?', 'd', [
          'Que o site foi auditado por terceiros e as informações dele são confiáveis para qualquer visitante',
          'Que a aplicação não tem falhas de segurança e os dados guardados do outro lado estão protegidos',
          'Que a empresa dona do site foi verificada pelo navegador e tem boa reputação entre usuários',
          'Que a conexão é cifrada e o certificado confere com o endereço, sem provar que o site seja honesto'
        ], 'O cadeado cobre confidencialidade, integridade e autenticidade do nome, não a honestidade do dono. Golpistas obtêm certificados válidos para os próprios domínios, e o navegador não avalia reputação.'),
        mcq('q6', 'Por que os certificados têm prazo de validade relativamente curto, medido em meses?', 'c', [
          'A criptografia enfraquece sozinha depois de alguns meses de uso contínuo',
          'O navegador apaga certificados antigos para liberar memória do aparelho do visitante',
          'Limita o tempo de uso de uma chave privada vazada e força a troca periódica',
          'O DNS precisa atualizar o endereço do site com a mesma frequência do certificado'
        ], 'Prazo curto reduz a janela de dano de uma chave exposta e obriga a rotina de renovação. A criptografia não se desgasta com o tempo, e nem o navegador nem o DNS dependem da idade do certificado.'),
        mcq('q7', 'A chave privada do certificado de um site foi publicada por engano em um repositório. Qual é a ação adequada?', 'a', [
          'Tratar como vazada: revogar, emitir novo certificado com nova chave e remover o segredo do repositório',
          'Nada precisa mudar, pois a chave privada é pública por definição e qualquer pessoa pode vê-la',
          'Esperar o vencimento natural, já que o certificado deixa de funcionar sozinho em breve',
          'Apagar o arquivo do repositório e manter o certificado, porque o histórico não guarda arquivos removidos'
        ], 'Quem tem a chave privada pode se passar pelo site, então é preciso revogar e trocar. Só a chave pública é feita para circular, esperar o vencimento mantém a janela de risco aberta e o histórico do repositório guarda os arquivos removidos.'),
        fill('q8', 'De 15/03/2030 até 01/04/2030, quantos dias faltam para o certificado da simulação vencer?', `from datetime import date
print((date(2030, 4, 1) - date(2030, 3, 15)).days)    # imprime ___`, ['17'], 'Março tem 31 dias: de 15 a 31 são 16 dias, e mais 1 dia até 01/04, totalizando 17, o mesmo valor mostrado na simulação.')
      ]
    },
    {
      id: 'ccb-22-cdn-e-conteudo-estatico',
      title: 'CDN e conteúdo estático',
      goal: 'Entender como uma CDN guarda cópias de conteúdo estático em pontos próximos dos usuários, o que são acerto na borda e origem, e cuidados de expiração e privacidade.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Distância importa',
            'Os dados viajam pela rede em velocidade finita: quanto mais longe está o servidor, maior a espera (a latência). Se o seu site fica numa região da nuvem no Sudeste do Brasil e alguém o acessa de outro continente, cada arquivo percorre um caminho longo. Uma CDN (rede de distribuição de conteúdo) resolve guardando CÓPIAS dos arquivos em muitos pontos espalhados pelo mundo, chamados pontos de presença ou BORDAS (edge), de modo que o usuário seja atendido pelo ponto mais próximo. O curso de Redes tem a visão de protocolos de CDN e proxies; aqui o foco é a arquitetura.'
          ),
          sl(
            'Conteúdo estático e dinâmico',
            'Conteúdo ESTÁTICO é o que é igual para todo mundo e muda pouco: imagens, estilos (CSS), scripts, vídeos, arquivos para baixar. É o candidato ideal à CDN. Conteúdo DINÂMICO é gerado a cada pedido e depende de quem pede ou de dados que mudam o tempo todo (o carrinho de compras, o saldo). Esse tipo normalmente continua vindo da ORIGEM, o servidor ou o armazenamento de objetos onde está o conteúdo oficial. Uma arquitetura comum: arquivos estáticos no armazenamento de objetos, e a CDN na frente dele, atendendo o público.'
          ),
          sl(
            'Acerto na borda e a origem',
            'Funciona como o cache já visto, mas distribuído: o usuário pede um arquivo à borda mais próxima. Se a borda já o tem, é um ACERTO NA BORDA (cache hit): resposta rápida, sem tocar na origem. Se não tem, a borda busca na origem, entrega ao usuário e guarda a cópia por um tempo (TTL), para os próximos. O primeiro pedido em cada borda é lento; os seguintes ganham. Benefícios: menor latência, menos carga e menos tráfego saindo da origem (o que também reduz custo de transferência) e maior resistência a picos.'
          ),
          sl(
            'Simulação: duas bordas e uma origem',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Linha a linha: "bordas" tem um cache para cada ponto de presença (São Paulo e Recife). A função obter olha o cache DAQUELA borda: se tem o arquivo, é acerto; se não, conta um pedido à origem e guarda a cópia. A lista de visitas mistura os dois pontos. Resultado: o primeiro pedido de cada borda vai à origem e os outros quatro são acertos; ao todo a origem só viu 2 dos 6 pedidos.',
            `origem_pedidos = 0
bordas = {'sao-paulo': {}, 'recife': {}}   # cada ponto de presença tem seu cache

def obter(borda, arquivo):
    global origem_pedidos
    cache = bordas[borda]
    if arquivo in cache:
        return 'acerto na borda'
    origem_pedidos += 1
    cache[arquivo] = 'conteúdo de ' + arquivo
    return 'erro: buscou na origem'

visitas = [('sao-paulo', 'logo.png'), ('sao-paulo', 'logo.png'), ('recife', 'logo.png'),
           ('recife', 'logo.png'), ('sao-paulo', 'logo.png'), ('recife', 'logo.png')]
for borda, arq in visitas:
    print(borda, arq, '->', obter(borda, arq))
print('pedidos que chegaram à origem:', origem_pedidos, 'de', len(visitas))

# Saída real (executado aqui; sem aleatoriedade):
# sao-paulo logo.png -> erro: buscou na origem
# sao-paulo logo.png -> acerto na borda
# recife logo.png -> erro: buscou na origem
# recife logo.png -> acerto na borda
# sao-paulo logo.png -> acerto na borda
# recife logo.png -> acerto na borda
# pedidos que chegaram à origem: 2 de 6`
          ),
          sl(
            'Expiração, invalidação e privacidade',
            'Se o arquivo mudar na origem, as bordas continuam com a cópia antiga até o TTL expirar. Duas soluções: dar um NOME NOVO ao arquivo a cada versão (logo-v2.png), o mais simples e confiável, ou pedir à CDN uma invalidação (apagar a cópia nas bordas), que costuma ter limites e custo conforme o provedor. Segurança e privacidade: nunca coloque na CDN, como conteúdo público, arquivos com dados pessoais ou privados, porque ficam copiados em muitos lugares, inclusive em outros países (a LGPD trata a transferência internacional; veja a orientação jurídica da sua organização). Para conteúdo restrito, use endereços temporários assinados ou autenticação. Registros de acesso da CDN podem conter endereços IP de usuários: trate como dado pessoal, minimize e limite a retenção.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Para que serve uma CDN?', 'a', [
          'Guardar cópias perto dos usuários',
          'Traduzir os nomes de sites em endereços IP',
          'Repartir os pedidos entre servidores iguais de uma aplicação',
          'Fazer backup dos bancos de dados em outra região'
        ], 'A CDN aproxima o conteúdo do usuário. Tradução de nomes é papel do DNS, divisão de pedidos é do balanceador e backup é outra função.'),
        mcq('q2', 'Qual conteúdo é mais adequado para a CDN?', 'b', [
          'A lista de itens do carrinho de cada cliente',
          'Imagens e arquivos de estilo iguais para todos os visitantes',
          'O saldo atualizado de cada conta bancária',
          'A página de perfil de cada usuário logado, com dados pessoais'
        ], 'Conteúdo igual para todos e que muda pouco é ideal. Carrinho, saldo e perfil são dinâmicos ou pessoais, e copiá-los para vários pontos seria impróprio.'),
        mcq('q3', 'Um usuário pede um arquivo à borda e ela não o tem. O que acontece?', 'c', [
          'A borda devolve um erro e o usuário precisa pedir à origem diretamente',
          'A borda inventa uma resposta parecida com a de outras bordas',
          'A borda busca na origem, entrega ao usuário e guarda a cópia para os próximos pedidos',
          'A borda apaga o arquivo da origem para refazê-lo'
        ], 'Em um erro de cache, a borda busca na origem e guarda a cópia. Ela não devolve erro por isso, não inventa conteúdo e não altera a origem.'),
        fill('q4', 'Complete: o ponto de presença da CDN, perto do usuário, é chamado de ___ (em inglês, edge).', `cache_na_ ___ = "ponto de presença perto do usuário"`, ['borda'], 'Chama-se borda (edge) o ponto da CDN que atende o usuário perto dele.'),
        mcq('q5', 'Na simulação, seis pedidos de logo.png chegam a duas bordas, cada uma com cache vazio no início. Quantos chegam à origem?', 'd', [
          'Seis: todo pedido passa pela origem',
          'Um: a origem entrega às bordas de uma vez',
          'Zero: as bordas já nascem com o arquivo',
          'Dois: o primeiro pedido de cada borda'
        ], 'Cada borda erra apenas na primeira vez, e depois acerta; com duas bordas, são dois pedidos à origem. A origem não é consultada em todos, e o cache começa vazio.'),
        mcq('q6', 'O logo da empresa foi atualizado na origem, mas as bordas ainda mostram o antigo e o TTL é longo. Qual estratégia evita o problema nas próximas trocas?', 'a', [
          'Publicar cada versão com um nome novo, como logo-v2.png',
          'Reduzir o número de bordas para uma só',
          'Desligar a origem até as bordas expirarem',
          'Guardar o logo no banco de dados em vez do armazenamento de objetos'
        ], 'Com nome novo, o endereço é diferente e nenhuma cópia antiga é reaproveitada. Uma única borda não resolve a expiração, desligar a origem derruba o serviço e o banco não muda a regra do cache.'),
        mcq('q7', 'Um time quer servir, pela CDN pública, relatórios em PDF que contêm dados pessoais de clientes. O que é mais adequado?', 'b', [
          'Publicar na CDN, pois copiar em muitas bordas aumenta a segurança',
          'Não publicar, mas usar endereços temporários assinados ou autenticação',
          'Publicar na CDN e confiar no TTL curto para esconder os dados',
          'Publicar na CDN as páginas, deixando os arquivos sem proteção'
        ], 'Dados pessoais não devem ficar publicamente copiados; acesso controlado e temporário é o caminho. Replicar não protege, TTL curto não esconde e deixar arquivos sem proteção expõe os dados.'),
        fill('q8', 'Complete: o servidor ou armazenamento onde fica o conteúdo oficial, do qual a CDN busca as cópias, chama-se ___.', `a borda busca na ___ quando não tem o arquivo`, ['origem'], 'A origem guarda o conteúdo oficial; a CDN busca nela quando não tem a cópia.')
      ]
    },
    {
      id: 'ccb-23-conteineres-na-nuvem-visao',
      title: 'Contêineres na nuvem (visão)',
      goal: 'Entender, em alto nível, o que é um contêiner, como ele difere de uma máquina virtual, o que são imagem e registro e que cuidados de segurança importam na nuvem.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O problema: "funciona na minha máquina"',
            'Um programa depende de um sistema, de bibliotecas e de configurações. Quando muda de ambiente (do notebook do desenvolvedor para o servidor), pequenas diferenças fazem ele quebrar. Um CONTÊINER empacota o programa JUNTO com tudo de que ele precisa (bibliotecas, arquivos, configurações) e o executa de forma isolada dos outros programas. Assim, o mesmo pacote roda igual em qualquer lugar que tenha um ambiente para contêineres. O curso de Containers (Docker) ensina isso em detalhe; esta lição mostra o lugar do contêiner na nuvem.'
          ),
          sl(
            'Contêiner x máquina virtual',
            'Uma MÁQUINA VIRTUAL (VM) simula um computador completo, com seu próprio sistema operacional (o programa que gerencia o computador). Cada VM carrega um sistema inteiro: é bem isolada, mas pesada e demorada para iniciar (a ordem de minutos). Um CONTÊINER compartilha o sistema operacional (o núcleo) da máquina hospedeira e isola apenas o programa e suas dependências: é leve, ocupa pouca memória e inicia em segundos. Analogia: VMs são casas separadas, cada uma com sua estrutura; contêineres são apartamentos no mesmo prédio, que dividem a estrutura. Em contrapartida o isolamento é menos forte que o de uma VM, o que pede cuidados de segurança. Cada tecnologia tem seu lugar; é comum rodar contêineres DENTRO de máquinas virtuais.'
          ),
          sl(
            'Imagem e registro',
            'Uma IMAGEM de contêiner é o pacote pronto e imutável (somente leitura) com o programa e suas dependências: o molde. Um contêiner é uma imagem em execução, e dela se podem iniciar vários contêineres idênticos. Imagens são identificadas por nome e versão (a "tag"), como loja/api:1.4. Elas ficam guardadas em um REGISTRO (registry), um serviço de armazenamento de imagens: a nuvem oferece registros privados gerenciados, onde a sua equipe publica as imagens e de onde os servidores as baixam para executar. Usar a tag de uma versão específica (e não um nome genérico que muda) permite saber exatamente o que está rodando.'
          ),
          sl(
            'Como a nuvem executa contêineres',
            'Você pode instalar o ambiente de contêineres em suas próprias máquinas virtuais e cuidar de tudo. Ou usar serviços gerenciados: um serviço que executa contêineres sem você cuidar dos servidores (basta informar a imagem, a memória e o processador desejados) ou um orquestrador gerenciado. O ORQUESTRADOR é o software que decide em quais máquinas cada contêiner roda, reinicia os que falham, escala a quantidade e atualiza versões sem parar o serviço. Kubernetes é o orquestrador mais conhecido; os detalhes ficam para o curso de Containers e para as lições mais adiante. Quanto mais gerenciado o serviço, menos você administra, e mais o provedor cuida (veja a responsabilidade compartilhada).'
          ),
          sl(
            'Segurança com contêineres',
            'Cuidados essenciais: (1) use imagens de origem confiável e mantenha-as atualizadas, pois uma imagem velha traz bibliotecas com falhas conhecidas; (2) NUNCA coloque senhas, chaves ou tokens dentro da imagem, porque quem puder baixá-la os lê: entregue segredos na hora da execução, por um serviço de gestão de segredos; (3) execute o programa com um usuário comum, sem privilégios de administrador; (4) mantenha o registro privado, com acesso mínimo. O exemplo abaixo é ILUSTRATIVO, NÃO EXECUTADO AQUI: a sintaxe real depende da ferramenta e da versão; consulte a documentação oficial.',
            `# ILUSTRATIVO, NÃO EXECUTADO AQUI
# nome completo de uma imagem num registro privado fictício
registro.example.com/loja/api:1.4
#   |                  |    |   |
#   |                  |    |   +-- tag: versão específica
#   |                  |    +------ nome da imagem
#   |                  +----------- organização/projeto
#   +-------------------------- endereço do registro`
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a principal diferença entre um contêiner e uma máquina virtual?', 'a', [
          'O contêiner usa o sistema do hospedeiro; a VM leva o seu próprio',
          'O contêiner simula um computador completo; a VM compartilha o sistema',
          'O contêiner só existe na nuvem; a VM só existe em servidores próprios',
          'O contêiner é sempre mais seguro, pois é isolado por hardware'
        ], 'Contêineres dividem o núcleo do sistema hospedeiro, daí a leveza; VMs têm sistema próprio. Contêineres rodam em qualquer lugar e seu isolamento é em geral menos forte, não mais forte.'),
        mcq('q2', 'O que é uma imagem de contêiner?', 'b', [
          'A foto da tela de um programa em execução',
          'O pacote pronto do programa, com suas dependências',
          'O backup do disco de uma máquina virtual',
          'O arquivo de configuração do firewall da rede'
        ], 'A imagem é o molde de onde nascem os contêineres. Não é captura de tela, nem backup de VM, nem configuração de firewall.'),
        mcq('q3', 'Onde ficam guardadas as imagens para que os servidores as baixem e executem?', 'c', [
          'Em um balanceador de carga',
          'Em um servidor de nomes (DNS)',
          'Em um registro de imagens',
          'Em uma fila de mensagens'
        ], 'Registro é o serviço de armazenamento de imagens. Balanceador, DNS e fila têm funções diferentes.'),
        fill('q4', 'Complete: o software que decide em quais máquinas cada contêiner roda e reinicia os que falham chama-se ___.', `o ___ distribui, reinicia e escala os contêineres`, ['orquestrador'], 'O orquestrador gerencia a execução, o reinício e a escala dos contêineres.'),
        mcq('q5', 'Uma equipe precisa de isolamento forte entre clientes diferentes e aceita iniciar mais devagar. Qual escolha combina melhor?', 'd', [
          'Um único contêiner para os clientes, pois divide tudo',
          'Um registro de imagens para cada cliente',
          'Um firewall mais rígido na frente do contêiner único',
          'Máquinas virtuais separadas'
        ], 'VMs têm isolamento mais forte, ao custo de peso e de tempo de início. Um contêiner único mistura clientes; registro e firewall não substituem o isolamento da execução.'),
        mcq('q6', 'Um desenvolvedor coloca uma chave de acesso dentro da imagem para facilitar. Qual o problema?', 'b', [
          'A imagem deixa de funcionar em outros servidores',
          'Quem conseguir baixar a imagem poderá ler a chave e usá-la em outro lugar',
          'O contêiner passa a usar mais memória por causa da chave',
          'O registro apaga automaticamente imagens com texto'
        ], 'Segredos dentro da imagem são lidos por qualquer um com acesso a ela; devem ser entregues na execução por um serviço de segredos. As demais consequências não existem.'),
        mcq('q7', 'Uma imagem é publicada só com o nome "api" e vai sendo sobrescrita a cada versão. Por que isso atrapalha?', 'd', [
          'O registro aceita só imagens com números no nome',
          'O orquestrador recusa nomes de duas letras',
          'A VM deixa de iniciar sem tag',
          'Não se sabe qual versão está rodando'
        ], 'Um nome que muda esconde a versão real, dificultando investigação e retorno a uma versão anterior. As outras opções inventam regras que não existem.'),
        fill('q8', 'Complete: o serviço que guarda imagens de contêiner para os servidores baixarem chama-se ___.', `servico = "___"   # em inglês, registry; em português, a mesma ideia`, ['registro'], 'O registro armazena e distribui as imagens de contêiner.')
      ]
    },
    {
      id: 'ccb-24-funcoes-sob-demanda-visao',
      title: 'Funções sob demanda (visão)',
      goal: 'Entender a execução de funções disparadas por eventos, a cobrança por execução e os limites (tempo e estado) desse modelo.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Código sem servidor para cuidar',
            'Em vez de manter um servidor ligado esperando pedidos, você entrega ao provedor uma FUNÇÃO: um pequeno trecho de código com uma tarefa só (reduzir uma foto, validar um cadastro, enviar um aviso). O provedor executa a função quando necessário, cuida de onde ela roda, de escalar e de desligar quando não há trabalho. Esse modelo se chama funções sob demanda ou "serverless" (o nome não significa que não há servidores, e sim que você não os administra). O curso de Modelos de Nuvem apresenta o conceito; aqui vemos o mecanismo e os limites.'
          ),
          sl(
            'Eventos disparam funções',
            'Uma função roda em resposta a um EVENTO: algo que aconteceu e é anunciado ao sistema. Exemplos: um arquivo foi enviado para o armazenamento, um pedido chegou por uma API, chegou uma mensagem numa fila, passou a hora marcada. O evento carrega informações (qual arquivo, quem enviou), que a função recebe como entrada, executa sua tarefa e termina. Se dez mil eventos chegam ao mesmo tempo, o provedor pode executar muitas cópias da função em paralelo, dentro de limites; se nenhum chega, nada executa.'
          ),
          sl(
            'Cobrança por execução',
            'A cobrança costuma ter duas partes: um valor por EXECUÇÃO (cada chamada) e um valor pelo TEMPO de execução, normalmente multiplicado pela memória reservada. Sem eventos, o custo é praticamente zero, ao contrário de um servidor ligado 24 horas. Por isso o modelo é vantajoso para cargas irregulares ou raras. Para cargas altas e constantes, um servidor sempre ligado pode sair mais barato; faça as contas com a tabela de preços do provedor. Nas simulações usamos só unidades fictícias (U$ fictício).'
          ),
          sl(
            'Simulação: eventos, limite de tempo e custo',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Linha a linha: LIMITE_SEGUNDOS é o tempo máximo que uma execução pode durar; os dois preços são fictícios. "reduzir_foto" é a função de exemplo, que recebe o evento (um dicionário com o nome do arquivo). A função executar recebe a duração simulada: se passar do limite, a execução é interrompida ("tempo esgotado") e ainda se paga pelo tempo usado até o limite; senão roda a função e cobra duração x preço do segundo + preço da chamada. A lista traz três eventos: 0,5 s, 1,0 s e 5,0 s. O terceiro estoura o limite e custa mais, sem entregar resultado.',
            `LIMITE_SEGUNDOS = 3
PRECO_POR_SEGUNDO = 0.002      # U$ fictício por segundo de execução
PRECO_POR_EXECUCAO = 0.0001    # U$ fictício por chamada

def reduzir_foto(evento):
    return 'miniatura de ' + evento['arquivo']

def executar(funcao, evento, duracao):
    if duracao > LIMITE_SEGUNDOS:
        return 'tempo esgotado', LIMITE_SEGUNDOS * PRECO_POR_SEGUNDO + PRECO_POR_EXECUCAO
    resultado = funcao(evento)
    return resultado, duracao * PRECO_POR_SEGUNDO + PRECO_POR_EXECUCAO

eventos = [({'arquivo': 'a.jpg'}, 0.5), ({'arquivo': 'b.jpg'}, 1.0), ({'arquivo': 'c.jpg'}, 5.0)]
custo_total = 0
for evento, duracao in eventos:
    resultado, custo = executar(reduzir_foto, evento, duracao)
    custo_total += custo
    print(resultado, '| custo %.4f' % custo)
print('custo total: U$ %.4f' % custo_total)

# Saída real (executado aqui; sem aleatoriedade):
# miniatura de a.jpg | custo 0.0011
# miniatura de b.jpg | custo 0.0021
# tempo esgotado | custo 0.0061
# custo total: U$ 0.0093`
          ),
          sl(
            'Limites e cuidados',
            'Limites típicos: tempo máximo por execução (tarefas longas não cabem), memória limitada, e SEM ESTADO: a função não deve contar com memória ou disco local de uma execução para a seguinte, porque cada execução pode cair em outro ambiente; guarde dados em banco, cache ou armazenamento de objetos. Há também a PARTIDA A FRIO: a primeira execução depois de um período parado pode demorar mais, por precisar preparar o ambiente. Segurança: cada função deve ter permissões mínimas (só ler a pasta de fotos, por exemplo), segredos nunca no código (use um serviço de segredos), e registros sem dados pessoais. Cuidado com laços de eventos: uma função que grava num local que dispara a si mesma pode gerar execuções sem fim e uma conta alta; defina limites de concorrência e alertas de gasto. Valores exatos dos limites: conforme a documentação do provedor na versão em uso.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que dispara a execução de uma função sob demanda?', 'c', [
          'O desligamento de um servidor da aplicação',
          'Um pedido manual do provedor, feito uma vez por dia',
          'Um evento, como um arquivo enviado',
          'A expiração do cache de um balanceador'
        ], 'Funções reagem a eventos. As outras opções não são gatilhos típicos desse modelo.'),
        mcq('q2', 'Uma tarefa roda uma vez por dia durante poucos segundos. Por que funções sob demanda tendem a ser vantajosas?', 'a', [
          'Porque só se paga pelas execuções; sem elas, o custo é quase zero',
          'Porque o provedor oferece sempre um servidor dedicado grátis',
          'Porque o tempo máximo de execução é ilimitado',
          'Porque a função mantém dados na memória até o dia seguinte'
        ], 'A cobrança por execução favorece cargas raras. Não há servidor dedicado grátis, há limites de tempo e a função não deve contar com memória entre execuções.'),
        mcq('q3', 'Uma função precisa lembrar quantos arquivos já processou entre uma execução e outra. Qual abordagem é adequada?', 'b', [
          'Guardar numa variável da própria função, pois ela persiste',
          'Gravar o contador em um banco, cache ou armazenamento externo',
          'Guardar num arquivo do disco local do ambiente, pois a próxima execução usa o mesmo',
          'Aumentar o limite de tempo para que a execução fique aberta o dia todo'
        ], 'Funções são sem estado; o dado deve ir para um serviço externo. Variáveis locais e disco local podem desaparecer ou estar em outro ambiente, e prolongar a execução esbarra nos limites.'),
        fill('q4', 'Complete: o limite que interrompe uma função que demora demais é o limite de ___ de execução.', `LIMITE_ ___ = 3   # a execução é interrompida se passar disso (uma palavra)`, ['tempo', 'segundos'], 'O limite de tempo interrompe execuções longas.'),
        mcq('q5', 'Na simulação, um evento de 5,0 s com limite de 3 s custa 0,0061 e outro de 1,0 s custa 0,0021. Por que o primeiro custa mais e ainda assim não entrega resultado?', 'd', [
          'Funções interrompidas são cobradas em dobro como multa',
          'O resultado foi entregue, mas escondido pelo provedor',
          'O preço por execução aumenta a cada chamada longa',
          'Paga-se o tempo usado até o corte'
        ], 'A cobrança segue o tempo efetivamente consumido (3 s mais a chamada), e o corte impede o resultado. Não há multa em dobro nem resultado escondido, e o preço por chamada é fixo.'),
        mcq('q6', 'Uma função grava o arquivo reduzido na mesma pasta que dispara a própria função. O que pode acontecer?', 'a', [
          'Um laço de execuções sem fim, com conta alta',
          'O provedor apaga a função por redundância',
          'A função fica mais rápida a cada execução',
          'O armazenamento recusa arquivos de imagem'
        ], 'A saída gerada dispara novos eventos, que geram novas saídas, e assim por diante; limites de concorrência e alertas de gasto protegem. As outras consequências não existem.'),
        mcq('q7', 'Qual prática de segurança combina com funções sob demanda?', 'c', [
          'Usar uma única identidade com acesso total para as funções',
          'Guardar a senha do banco dentro do código da função',
          'Dar a cada função apenas as permissões de que ela precisa',
          'Registrar em log o CPF completo de cada cliente processado'
        ], 'Privilégio mínimo reduz o estrago de uma falha. Acesso total, senha no código e dados pessoais em logs são erros de segurança e de privacidade.'),
        fill('q8', 'Complete: a demora extra da primeira execução depois de um período parado chama-se partida a ___.', `partida_a_ ___ = "primeira execução mais lenta"`, ['frio'], 'A partida a frio ocorre quando o ambiente precisa ser preparado na primeira execução.')
      ]
    },
    {
      id: 'ccb-25-filas-e-mensagens-visao',
      title: 'Filas e mensagens (visão)',
      goal: 'Entender produtor, fila e consumidor, como desacoplar sistemas com mensagens, e o que significam confirmação e reentrega.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O problema: esperar um serviço lento',
            'Quando um cliente finaliza uma compra, o sistema precisa enviar e-mail, gerar nota fiscal e avisar o estoque. Se tudo for feito no mesmo instante, em sequência, o cliente espera todas as etapas, e se o serviço de e-mail estiver fora do ar a compra inteira falha. A solução é colocar as tarefas numa FILA: uma lista de MENSAGENS (pequenos registros que descrevem uma tarefa ou fato) que esperam para ser processadas. Analogia: o caixa não prepara o pedido, ele pendura a comanda no quadro, e a cozinha as pega no seu ritmo.'
          ),
          sl(
            'Produtor, fila e consumidor',
            'O PRODUTOR é quem cria e envia mensagens para a fila (o sistema de compras). A FILA guarda as mensagens, normalmente em ordem de chegada, até alguém retirá-las. O CONSUMIDOR é o programa que recebe mensagens e executa o trabalho (o serviço de e-mail). Cada mensagem é, em geral, entregue a um consumidor. Se há muitas mensagens, basta ligar mais consumidores, e o provedor de nuvem oferece filas gerenciadas, com armazenamento durável e capacidade que cresce sozinha. O curso de Computação Distribuída aprofunda ordem e garantias de entrega; aqui vemos o essencial.'
          ),
          sl(
            'Desacoplar: por que isso ajuda',
            'DESACOPLAR é fazer com que produtor e consumidor não dependam um do outro estar disponível ou rápido no mesmo instante. Ganhos: (1) o produtor responde logo, sem esperar o trabalho; (2) se o consumidor cai, as mensagens ficam guardadas e serão processadas quando ele voltar; (3) picos de pedidos são absorvidos pela fila (ela cresce) enquanto os consumidores trabalham em ritmo estável; (4) cada parte pode ser alterada e escalada separadamente. O custo: o resultado não é imediato (o e-mail chega depois) e o sistema fica um pouco mais complexo.'
          ),
          sl(
            'Confirmação e reentrega',
            'E se o consumidor receber uma mensagem e quebrar no meio do trabalho? Para não perder tarefas, a mensagem não some da fila no momento em que é entregue: ela fica "invisível" por um tempo (tempo de visibilidade) e só é removida quando o consumidor CONFIRMA que terminou. Se a confirmação não chega no prazo, a fila REENTREGA a mensagem a um consumidor. Consequência importante: uma mensagem pode ser processada mais de uma vez. Por isso o trabalho deve ser IDEMPOTENTE: repetir não pode causar dano (por exemplo, não cobrar duas vezes: registre o identificador da mensagem processada e ignore repetições).'
          ),
          sl(
            'Simulação: uma queda e a reentrega',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Linha a linha: "fila" guarda mensagens aguardando; "em_processamento" guarda as recebidas e ainda não confirmadas. O produtor insere três mensagens. receber tira a mensagem da fila e a registra como em processamento; confirmar a remove de vez. expirar_tempo_de_visibilidade devolve à fila tudo que não foi confirmado. No laço, na segunda tentativa, o consumidor "cai" ao receber a mensagem 2: não confirma, o tempo expira e ela volta ao fim da fila. Veja na saída que a 2 acaba processada depois da 3, e a ordem original não é garantida após uma reentrega. Segurança: o corpo das mensagens pode conter dados pessoais; minimize, cifre em trânsito e em repouso e limite quem pode ler a fila.',
            `from collections import deque

fila = deque()
em_processamento = {}   # mensagem recebida e ainda não confirmada

for n in (1, 2, 3):
    fila.append({'id': n, 'corpo': 'enviar e-mail ' + str(n)})   # produtor

def receber():
    msg = fila.popleft()
    em_processamento[msg['id']] = msg
    return msg

def confirmar(msg):
    del em_processamento[msg['id']]

def expirar_tempo_de_visibilidade():
    for msg in list(em_processamento.values()):
        fila.append(msg)             # reentrega: ninguém confirmou
        del em_processamento[msg['id']]

tentativa = 0
while fila:
    msg = receber()
    tentativa += 1
    if msg['id'] == 2 and tentativa == 2:
        print('consumidor caiu antes de confirmar a mensagem', msg['id'])
        expirar_tempo_de_visibilidade()
        continue
    confirmar(msg)
    print('processada:', msg['corpo'])
print('restam na fila:', len(fila))

# Saída real (executado aqui; sem aleatoriedade):
# processada: enviar e-mail 1
# consumidor caiu antes de confirmar a mensagem 2
# processada: enviar e-mail 3
# processada: enviar e-mail 2
# restam na fila: 0`
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é o papel do produtor numa fila de mensagens?', 'a', [
          'Criar e enviar mensagens para a fila',
          'Retirar mensagens da fila e executar o trabalho',
          'Guardar as mensagens em um disco local do consumidor',
          'Verificar a saúde dos servidores que consomem'
        ], 'O produtor envia; o consumidor retira e executa. A fila é quem guarda, e a verificação de saúde é tarefa do balanceador.'),
        mcq('q2', 'Qual é uma vantagem de desacoplar produtor e consumidor com uma fila?', 'b', [
          'O resultado do trabalho fica pronto antes de a mensagem ser enviada',
          'Se o consumidor cair, as mensagens ficam guardadas até ele voltar',
          'O produtor passa a precisar de mais servidores para esperar',
          'As mensagens ficam sempre na ordem exata em que foram enviadas'
        ], 'A fila guarda as tarefas durante uma falha do consumidor. O resultado é posterior ao envio, o produtor passa a esperar menos, e a ordem pode mudar com reentrega.'),
        mcq('q3', 'Um consumidor recebe uma mensagem e cai antes de confirmar. O que a fila faz?', 'd', [
          'Apaga a mensagem, pois ela já foi entregue uma vez',
          'Envia a mensagem de volta ao produtor para reenviar',
          'Pausa a fila inteira até o consumidor ser reiniciado',
          'Reentrega a mensagem depois do tempo de visibilidade combinado'
        ], 'Sem confirmação, a mensagem volta a ficar disponível. Apagar na entrega perderia tarefas, e a fila não devolve ao produtor nem para por isso.'),
        fill('q4', 'Complete: depois de terminar o trabalho, o consumidor envia à fila uma ___, para que a mensagem seja removida de vez.', `confirmar(msg)   # a ___ avisa que a mensagem foi processada`, ['confirmacao', 'confirmação'], 'A confirmação diz à fila que o trabalho terminou e que a mensagem pode ser removida.'),
        mcq('q5', 'Numa simulação, as mensagens 1, 2 e 3 estão na fila e o consumidor cai ao receber a 2, que volta à fila. Em que ordem terminam de ser processadas?', 'c', [
          '1, 2, 3',
          '3, 2, 1',
          '1, 3, 2',
          '2, 1, 3'
        ], 'A 1 é processada, a 2 falha e vai para o fim da fila (depois da 3), então a ordem final é 1, 3, 2. Isso mostra que a reentrega pode alterar a ordem.'),
        mcq('q6', 'Como uma mensagem pode chegar duas vezes ao consumidor, qual cuidado o processamento deve ter?', 'c', [
          'Apagar a mensagem antes de processar para não repetir',
          'Confirmar a mensagem no início, mesmo sem ter terminado o trabalho',
          'Ser idempotente, sem efeito duplicado',
          'Aumentar o tempo de visibilidade até o infinito'
        ], 'Idempotência (por exemplo, registrar ids já tratados) torna a repetição inofensiva. Apagar ou confirmar antes arrisca perder trabalho se houver falha, e tempo infinito impediria a reentrega.'),
        mcq('q7', 'Uma fila recebe mensagens com nome e e-mail de clientes. Qual prática de privacidade é mais adequada?', 'b', [
          'Enviar o cadastro inteiro para evitar novas consultas',
          'Enviar só o necessário, cifrar a comunicação e restringir quem lê a fila',
          'Deixar a fila aberta para qualquer sistema da empresa ler',
          'Gravar as mensagens em texto aberto num arquivo público'
        ], 'Minimização, cifra e acesso restrito protegem os dados. Enviar tudo, abrir a fila e gravar em arquivo público ampliam a exposição.'),
        fill('q8', 'Complete: quem recebe e processa as mensagens da fila é o ___.', `o ___ retira a mensagem da fila e executa a tarefa`, ['consumidor'], 'O consumidor retira mensagens da fila e faz o trabalho.')
      ]
    },
    {
      id: 'ccb-26-monitoramento-metricas-logs-e-alertas',
      title: 'Monitoramento: métricas, logs e alertas',
      goal: 'Entender métricas, registros (logs), alertas e painéis, e como registrar sem expor dados pessoais.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Enxergar o que acontece',
            'Na nuvem você não vê o datacenter, então precisa enxergar o seu sistema por outros meios. MONITORAMENTO é coletar informações sobre o funcionamento para saber se está tudo bem, descobrir problemas cedo e entender o que aconteceu. Três tipos de informação se complementam: MÉTRICAS, REGISTROS (logs) e rastros (traces, que acompanham um pedido por vários serviços; ficam para mais adiante no curso). Serviços de observabilidade gerenciados coletam, guardam e consultam essas informações. Veja também o curso de Computação Distribuída.'
          ),
          sl(
            'Métricas e painéis',
            'Uma MÉTRICA é um número medido ao longo do tempo: uso de processador, memória, pedidos por segundo, taxa de erros, latência (o tempo de resposta), tamanho de fila. Métricas são leves e boas para ver tendências e disparar alertas. Um PAINEL (dashboard) reúne gráficos de métricas numa tela para acompanhamento. Dica: observe o que importa ao usuário (erros e latência), e não só o que importa à máquina (processador). Estatísticas como a média escondem os piores casos; olhe também valores altos, como os 5% mais lentos.'
          ),
          sl(
            'Registros (logs)',
            'Um REGISTRO é uma linha de texto escrita pelo sistema quando algo acontece: "pedido criado", "falha ao conectar". Dá o detalhe do que ocorreu, e por isso responde a "por quê". Boas práticas: incluir data e hora, nível de severidade (INFO para normal, ERRO para falha) e um identificador do pedido para acompanhar uma operação. PRIVACIDADE: registros são guardados por muito tempo e lidos por muita gente, então NÃO devem conter dados pessoais (e-mail, CPF, telefone, endereço), senhas, chaves ou tokens. Registre identificadores internos em vez de nomes, mascare o que for inevitável e defina por quanto tempo os registros ficam (retenção), em linha com a LGPD (visão geral; consulte orientação jurídica).'
          ),
          sl(
            'Simulação: limpar, calcular e alertar',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Linha a linha: "registros" é uma lista de ocorrências, cada uma com nível, texto e duração em milissegundos (todos os dados são fictícios). A função limpar usa uma expressão regular (um padrão de busca em texto) para trocar qualquer e-mail por "<email-removido>" antes de mostrar a linha. Depois contamos os erros, calculamos a taxa de erro e a latência média, e se a taxa passa do limite de 25% imprimimos um alerta. Veja que o e-mail não aparece na saída e que o alerta é disparado porque 2 de 4 registros são erros (50%).',
            `import re

registros = [
  {'nivel': 'INFO', 'texto': 'pedido criado id=101', 'ms': 120},
  {'nivel': 'ERRO', 'texto': 'falha ao notificar usuario@example.com', 'ms': 900},
  {'nivel': 'INFO', 'texto': 'pedido criado id=102', 'ms': 150},
  {'nivel': 'ERRO', 'texto': 'tempo esgotado no pagamento', 'ms': 1500},
]

def limpar(texto):
    return re.sub(r'[\\w.]+@[\\w.]+', '<email-removido>', texto)

for r in registros:
    print(r['nivel'], '|', limpar(r['texto']))

erros = sum(1 for r in registros if r['nivel'] == 'ERRO')
taxa = erros / len(registros)
media = sum(r['ms'] for r in registros) / len(registros)
print('taxa de erro: %.0f%%' % (taxa * 100), '| latência média: %.0f ms' % media)
if taxa > 0.25:
    print('ALERTA: taxa de erro acima do limite de 25%')

# Saída real (executado aqui; sem aleatoriedade):
# INFO | pedido criado id=101
# ERRO | falha ao notificar <email-removido>
# INFO | pedido criado id=102
# ERRO | tempo esgotado no pagamento
# taxa de erro: 50% | latência média: 668 ms
# ALERTA: taxa de erro acima do limite de 25%`
          ),
          sl(
            'Alertas úteis, não barulhentos',
            'Um ALERTA é uma regra sobre uma métrica que avisa uma pessoa quando algo precisa de ação: "taxa de erro acima de 5% por 5 minutos". Bons alertas são ACIONÁVEIS (alguém sabe o que fazer), ligados ao sintoma que o usuário sente e com limite e duração bem escolhidos. Alertas demais ou frequentes demais geram "fadiga": as pessoas passam a ignorá-los, e o alerta importante se perde. Completam o conjunto: painel para investigar, runbook (passo a passo de resposta), e restrição de quem acessa registros e métricas, pois o monitoramento também enxerga muita coisa. Os registros de auditoria (quem fez o quê na conta de nuvem) devem ser protegidos contra alteração e guardados em local separado.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a diferença básica entre métrica e registro (log)?', 'a', [
          'Métrica é um número no tempo; registro é um fato em texto',
          'A métrica descreve o acontecimento em texto; o registro é um número ao longo do tempo',
          'Ambos são idênticos, mudando só o nome nos provedores',
          'A métrica guarda dados pessoais; o registro guarda só números'
        ], 'Métrica é medida numérica contínua e registro é descrição pontual de eventos. Não são idênticos e nenhum deles deve guardar dados pessoais sem necessidade.'),
        mcq('q2', 'Qual prática de registro respeita a privacidade?', 'd', [
          'Registrar o CPF completo para facilitar buscas futuras',
          'Registrar a senha digitada quando o login falha, para depurar',
          'Registrar o corpo inteiro de cada formulário enviado',
          'Registrar o identificador do pedido, não o e-mail do cliente'
        ], 'Identificadores internos permitem acompanhar o caso sem expor a pessoa. CPF, senha e formulários completos são dados sensíveis que não devem ir para os registros.'),
        mcq('q3', 'Um alerta dispara toda hora por motivos que ninguém precisa resolver. Qual o efeito mais provável?', 'b', [
          'O sistema fica mais rápido por estar sendo monitorado',
          'As pessoas passam a ignorar os alertas',
          'Os registros são apagados para economizar espaço',
          'A taxa de erro cai automaticamente'
        ], 'Alertas barulhentos causam fadiga, e o aviso crítico se perde. Eles não aceleram o sistema, não apagam registros e não reduzem erros.'),
        fill('q4', 'Complete: a tela que reúne vários gráficos de métricas para acompanhamento chama-se ___ (dashboard).', `um ___ mostra métricas em gráficos numa tela`, ['painel'], 'O painel reúne gráficos de métricas para acompanhamento.'),
        mcq('q5', 'Numa simulação há 4 registros e 2 são ERRO. A regra de alerta é "taxa de erro acima de 25%". O que acontece?', 'c', [
          'O alerta não dispara, pois 2 é menos que 25',
          'O alerta dispara só se os 4 registros forem erro',
          'O alerta dispara, pois a taxa de erro é 50%, acima do limite',
          'O alerta depende da latência média, não da taxa de erro'
        ], 'A taxa é 2/4 = 50%, acima de 25%. Comparar 2 com 25 mistura unidades, e a regra descrita usa a taxa de erro.'),
        mcq('q6', 'Qual é a melhor métrica para detectar que os usuários estão com problema?', 'a', [
          'A taxa de erros e a latência que os usuários recebem',
          'A temperatura do datacenter, que o cliente consulta no console',
          'O número de painéis criados pela equipe',
          'A quantidade de linhas de código no repositório'
        ], 'Erros e latência refletem a experiência do usuário. As outras opções não medem o serviço entregue ou não são informação ao alcance do cliente.'),
        mcq('q7', 'Uma equipe guarda os registros de auditoria da conta de nuvem na mesma conta, sem proteção contra alteração. Qual o risco?', 'd', [
          'Os registros ficam mais lentos para consultar',
          'O provedor passa a cobrar o dobro por cada registro',
          'Os registros deixam de mostrar a data e a hora',
          'Um invasor pode apagar as pistas do que fez'
        ], 'Auditoria vale como evidência só se não puder ser adulterada; por isso se guarda em local separado e protegido. As demais consequências não decorrem disso.'),
        fill('q8', 'Complete: o tempo que os registros ficam guardados antes de serem eliminados chama-se ___.', `RETENCAO_DIAS = 90   # a ___ define por quanto tempo os registros ficam`, ['retencao', 'retenção'], 'A retenção define por quanto tempo os registros são guardados, em linha com o princípio de minimização.')
      ]
    },
    {
      id: 'ccb-27-identidade-e-acesso-visao',
      title: 'Identidade e acesso (visão)',
      goal: 'Entender usuários, grupos, papéis e políticas, o princípio do privilégio mínimo e o papel da autenticação em dois fatores.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Quem é você e o que pode fazer',
            'Na nuvem, quase tudo é controlado por pedidos a uma API e vale a pergunta: quem está pedindo e o que ele pode fazer? O serviço de IDENTIDADE E ACESSO (IAM) responde. Dois passos distintos: AUTENTICAÇÃO verifica QUEM é a pessoa ou programa (senha, chave, código); AUTORIZAÇÃO decide O QUE essa identidade pode fazer. Uma identidade pode ser uma pessoa (usuário) ou uma aplicação (identidade de serviço). Confundir os dois é erro comum: estar autenticado não significa estar autorizado a tudo. O curso de Modelos de Nuvem dá a visão inicial; aqui vemos o mecanismo.'
          ),
          sl(
            'Usuários, grupos, papéis e políticas',
            'Peças do vocabulário: USUÁRIO é uma identidade individual. GRUPO reúne usuários com as mesmas necessidades (leitores, administradores), para dar permissão uma vez ao grupo. PAPEL (role) é um conjunto de permissões que uma identidade pode ASSUMIR temporariamente, ideal para aplicações e para acessos pontuais, sem chaves permanentes. POLÍTICA é a regra escrita que diz, para uma identidade: permitir ou negar, qual ação, sobre qual recurso. As regras costumam seguir três ideias: tudo é NEGADO por padrão; uma permissão libera uma ação; e uma NEGAÇÃO EXPLÍCITA vence qualquer permissão.'
          ),
          sl(
            'Privilégio mínimo',
            'PRIVILÉGIO MÍNIMO é dar a cada identidade só as permissões de que ela precisa para o trabalho, e só pelo tempo necessário. Se uma conta é invadida ou um programa tem defeito, o estrago fica limitado. Erro comum: dar acesso de administrador "para funcionar logo" e nunca mais revisar. Boas práticas: separar contas pessoais das de aplicações, nunca compartilhar senhas, revisar acessos periodicamente, remover o acesso de quem saiu da equipe, e usar papéis temporários em vez de chaves de longa duração. Chaves de acesso nunca vão em código, repositório ou imagem (use <CHAVE-DE-ACESSO> como placeholder em exemplos).'
          ),
          sl(
            'Simulação: avaliador de permissões',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Linha a linha: "grupos" liga cada usuário aos seus grupos; "politicas" lista, por grupo, regras com efeito (permitir ou negar), ação e recurso. A função pode começa com decisão falsa (negado por padrão), percorre as regras dos grupos do usuário, e se uma regra casa com a ação e o recurso: negar encerra com False (negação explícita vence) e permitir marca True. Resultados: Ana lê relatórios (permitido) mas não os apaga (sem regra: negado); Bruno apaga relatórios, mas não backups (negação explícita); Carla não está em nenhum grupo e nada pode. Os nomes são fictícios.',
            `grupos = {'ana': ['leitores'], 'bruno': ['leitores', 'admins']}
politicas = {
    'leitores': [('permitir', 'ler', 'relatorios')],
    'admins': [('permitir', 'apagar', 'relatorios'), ('negar', 'apagar', 'backups')],
}

def pode(usuario, acao, recurso):
    decisao = False                      # padrão: negado
    for grupo in grupos.get(usuario, []):
        for efeito, a, r in politicas[grupo]:
            if a == acao and r == recurso:
                if efeito == 'negar':
                    return False         # negação explícita vence
                decisao = True
    return decisao

print('ana ler relatorios:', pode('ana', 'ler', 'relatorios'))
print('ana apagar relatorios:', pode('ana', 'apagar', 'relatorios'))
print('bruno apagar relatorios:', pode('bruno', 'apagar', 'relatorios'))
print('bruno apagar backups:', pode('bruno', 'apagar', 'backups'))
print('carla ler relatorios:', pode('carla', 'ler', 'relatorios'))

# Saída real (executado aqui; sem aleatoriedade):
# ana ler relatorios: True
# ana apagar relatorios: False
# bruno apagar relatorios: True
# bruno apagar backups: False
# carla ler relatorios: False`
          ),
          sl(
            'Autenticação em dois fatores',
            'Senhas vazam, são adivinhadas ou reaproveitadas. A AUTENTICAÇÃO EM DOIS FATORES (2FA, ou multifator, MFA) exige duas provas de tipos diferentes: algo que você SABE (senha), algo que você TEM (aplicativo gerador de códigos no celular, chave de segurança) ou algo que você É (biometria). Com isso, uma senha roubada sozinha não basta. Ative em todas as contas de pessoas, e com prioridade na conta de administração da nuvem, que controla tudo. Proteja também a recuperação da conta e guarde códigos de emergência em local seguro. Registre acessos para auditoria, sem dados pessoais desnecessários, e cumpra a LGPD ao tratar os dados dos usuários (visão geral).'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a diferença entre autenticação e autorização?', 'a', [
          'Autenticação verifica quem é a identidade; autorização decide o que ela pode fazer',
          'Autenticação decide o que a identidade pode fazer; autorização verifica quem ela é',
          'São sinônimos para o mesmo procedimento de verificar a senha',
          'Autenticação vale só para pessoas e autorização só para máquinas'
        ], 'Primeiro se confirma quem é, depois se decide o que pode. Não são sinônimos e ambas servem a pessoas e programas.'),
        mcq('q2', 'Qual descreve melhor o princípio do privilégio mínimo?', 'c', [
          'Dar permissão de administrador a quem pedir, para evitar chamados',
          'Remover as permissões de leitura e deixar só as de escrita',
          'Dar a cada identidade apenas as permissões necessárias ao seu trabalho',
          'Dar as mesmas permissões a um departamento inteiro, mesmo as que não usam'
        ], 'Privilégio mínimo limita o dano em caso de erro ou invasão. Dar acesso amplo ou uniforme excede o necessário, e remover leitura não é o princípio.'),
        mcq('q3', 'Uma política permite "apagar" num grupo e outra, para a mesma pessoa, nega "apagar" os backups. A pessoa tenta apagar um backup. O resultado é...', 'd', [
          'Permitido, pois a permissão do grupo vem primeiro',
          'Permitido, pois a pessoa é autenticada',
          'Permitido, pois prevalece a política criada por último',
          'Negado, pois a negação vence a permissão'
        ], 'Negação explícita tem precedência sobre qualquer permissão. Estar autenticado não basta e a ordem de criação não faz parte da regra descrita.'),
        fill('q4', 'Complete: o conjunto de permissões que uma identidade pode assumir temporariamente, sem chave permanente, chama-se ___ (role).', `o ___ da aplicação lista as permissões que ela assume por um tempo`, ['papel'], 'O papel (role) é um conjunto de permissões assumido temporariamente.'),
        mcq('q5', 'No avaliador da simulação, Carla não está em nenhum grupo e pede para ler relatórios. O resultado é...', 'b', [
          'Permitido, pois ler é uma ação inofensiva',
          'Negado, pois o padrão é negar',
          'Permitido, pois relatórios são públicos por padrão',
          'Erro de programa, pois Carla não existe'
        ], 'A decisão começa como negada e só vira permitida com uma regra que case. Carla não tem regra, então fica negada.'),
        mcq('q6', 'Um administrador usa só uma senha, forte e única, em sua conta de nuvem. Qual melhoria reduz mais o risco de uma senha roubada?', 'a', [
          'Ativar a autenticação em dois fatores, exigindo uma segunda prova além da senha',
          'Trocar a senha por outra do mesmo tamanho todo mês',
          'Compartilhar a conta com um colega para ter um reserva',
          'Escrever a senha em um arquivo na própria conta de nuvem'
        ], 'O segundo fator impede o acesso só com a senha. Trocar de senha mantém o mesmo risco, compartilhar contas é prática ruim e guardar a senha na conta a expõe.'),
        mcq('q7', 'Uma aplicação precisa ler fotos de um armazenamento. Qual configuração é a mais segura?', 'b', [
          'Chave de administrador gravada no código da aplicação',
          'Papel só com leitura nas fotos, assumido pela aplicação',
          'Chave de administrador gravada na imagem do servidor',
          'Permissão de leitura e escrita nos recursos da conta'
        ], 'Papel com permissão mínima e credencial temporária limita o dano. Chaves de administrador em código ou imagem e permissões amplas violam o privilégio mínimo.'),
        fill('q8', 'Complete: a prova de que a pessoa é quem diz ser, como senha mais código no celular, chama-se autenticação em dois ___.', `autenticacao_em_dois ___ = "2FA"`, ['fatores'], 'Autenticação em dois fatores exige duas provas de tipos diferentes.')
      ]
    },
    {
      id: 'ccb-28-criptografia-e-chaves-visao',
      title: 'Criptografia e chaves (visão)',
      goal: 'Entender, de forma conceitual, a diferença entre criptografia em repouso e em trânsito, quem guarda a chave e por que a chave nunca deve ficar ao lado do dado.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é criptografia',
            'CRIPTOGRAFIA é transformar um dado legível em uma forma embaralhada, que só quem possui a CHAVE consegue voltar ao original. A chave é um segredo (um valor longo) que controla a transformação. Quem vê o dado cifrado sem a chave vê só lixo. Ela protege a CONFIDENCIALIDADE (só quem deve lê) e, em alguns usos, a integridade. Não é um truque a ser inventado: usam-se algoritmos padronizados e revisados por especialistas, nunca "criptografia caseira". Nesta lição o tema é CONCEITUAL: não implementamos criptografia aqui, pois isso exige bibliotecas e cuidados específicos.'
          ),
          sl(
            'Em repouso e em trânsito',
            'Dados vivem em dois estados. EM REPOUSO é quando estão guardados (num disco, num banco, num bucket de objetos, num backup): a criptografia em repouso protege contra quem obtiver o disco, uma cópia de backup ou um acesso indevido ao armazenamento. EM TRÂNSITO é quando viajam pela rede (entre o navegador e o site, entre a aplicação e o banco): protegida por protocolos como TLS (é o que está por trás do cadeado do HTTPS), impede que quem esteja no meio do caminho leia ou altere a conversa. Uma não substitui a outra: dado cifrado em repouso e enviado aberto pela rede continua exposto, e vice-versa. Serviços de nuvem costumam oferecer ambas, muitas vezes com um clique, conforme a documentação do provedor.'
          ),
          sl(
            'Quem guarda a chave',
            'Cifrar muda o problema: antes era proteger o dado, agora é proteger a CHAVE. Por isso existem serviços de gestão de chaves (KMS), que criam, guardam, giram (trocam periodicamente) e controlam o uso das chaves, com registro de auditoria de quem as usou. Há modelos: chaves gerenciadas pelo provedor (mais simples; o provedor cuida de proteger e girar), chaves gerenciadas pelo cliente num serviço do provedor (você controla política e uso) e chaves mantidas fora do provedor (mais controle, mais responsabilidade). A escolha depende de requisitos de conformidade e de capacidade da equipe, e é um caso claro da responsabilidade compartilhada.'
          ),
          sl(
            'Nunca guardar a chave ao lado do dado',
            'Erro grave e comum: cifrar o dado e deixar a chave no mesmo lugar (no mesmo disco, no mesmo bucket, no código ou no mesmo repositório). Quem consegue o dado consegue também a chave, e a cifra não valeu de nada: é como trancar a porta e pendurar a chave no batente. A prática correta é separar: a chave fica num serviço de chaves ou de segredos, com permissões próprias, e quem acessa o dado não acessa automaticamente a chave. Também: nunca coloque chaves em repositórios (mesmo privados), imagens ou logs; use placeholders como <CHAVE> em documentação; gire as chaves e revogue as que vazaram. Veja a figura abaixo, ILUSTRATIVA, NÃO EXECUTADA AQUI.',
            `# ILUSTRATIVO, NÃO EXECUTADO AQUI (esquema conceitual)

ERRADO:  [ bucket ]  contém  dado.cifrado + chave.txt
         quem lê o bucket lê tudo

CERTO:   [ bucket ]  contém  dado.cifrado
         [ serviço de chaves ]  guarda  <CHAVE>
         a aplicação pede ao serviço de chaves o uso da
         chave, com permissão registrada e auditada`
          ),
          sl(
            'Privacidade, perda de chave e panorama',
            'Cifrar é uma das medidas técnicas de segurança que a LGPD cita de forma geral como boas práticas para proteger dados pessoais, mas não é a única e não dispensa controle de acesso e minimização (visão geral; não substitui orientação jurídica; normas e certificações como ISO/IEC 27001 podem pedir controles de chaves, sem que isso garanta conformidade de nenhum provedor). Atenção a dois lados: se a chave VAZA, o dado fica exposto; se a chave é PERDIDA, o dado cifrado fica irrecuperável, inclusive para você. Por isso as chaves têm cópia protegida, controle de quem pode apagá-las e prazo de espera antes da exclusão. Eliminar uma chave também é uma forma de tornar dados ilegíveis (descarte seguro), mas só se não houver outra cópia da chave. A cifra em trânsito é usada com certificados válidos: não ignore avisos do navegador.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a diferença entre criptografia em repouso e em trânsito?', 'd', [
          'Em repouso protege o dado na rede; em trânsito protege o dado em disco',
          'Em repouso vale só para backups; em trânsito vale só para e-mails',
          'Ambas são idênticas, mudando só o nome nos provedores',
          'Repouso protege o dado guardado; trânsito, o dado na rede'
        ], 'Repouso é o dado guardado; trânsito é o dado em movimento pela rede. As demais opções invertem ou restringem os conceitos.'),
        mcq('q2', 'Um site usa HTTPS, mas o banco de dados guarda tudo sem cifrar. Qual proteção falta?', 'c', [
          'Criptografia em trânsito, pois o HTTPS não protege o navegador',
          'Nenhuma, pois o HTTPS também cifra os discos do banco',
          'Criptografia em repouso, pois o HTTPS cobre só o trânsito',
          'Um segundo certificado, pois o primeiro vale só para metade dos dados'
        ], 'HTTPS cuida do caminho entre navegador e site; o dado guardado precisa de cifra em repouso. O HTTPS não cifra discos e certificados não "valem para metade".'),
        mcq('q3', 'Qual prática protege melhor uma chave de criptografia?', 'a', [
          'Guardá-la em um serviço de gestão de chaves, com permissões e auditoria',
          'Guardá-la ao lado do dado cifrado, no mesmo armazenamento, para achar fácil',
          'Escrevê-la no código da aplicação, que já é privado',
          'Enviá-la por mensagem para a equipe inteira, para evitar perda'
        ], 'Serviços de chaves controlam e registram o uso. Chave junto do dado, no código ou espalhada anulam a proteção.'),
        fill('q4', 'Complete: o segredo que controla a transformação do dado em forma embaralhada e de volta chama-se ___.', `dado_cifrado = cifrar(dado, <___>)   # o segredo que protege o dado`, ['chave'], 'A chave é o segredo que controla a cifra e a decifração.'),
        mcq('q5', 'Uma equipe guarda os arquivos cifrados e o arquivo chave.txt no mesmo bucket. Por que a cifra perde o valor?', 'c', [
          'Os arquivos cifrados ficam maiores e mais lentos',
          'O bucket recusa arquivos cifrados por conter texto estranho',
          'Quem conseguir ler o bucket obtém o dado e a chave',
          'A cifra só funciona com chaves de menos de dez letras'
        ], 'Dado e chave juntos dão acesso total a quem entra no bucket. As outras razões não são verdadeiras.'),
        mcq('q6', 'Uma chave de criptografia foi perdida e não existe cópia. O que acontece com os dados cifrados com ela?', 'd', [
          'Ficam abertos, pois sem a chave a cifra deixa de valer',
          'Passam a ser lidos pelo provedor automaticamente',
          'Voltam ao formato original depois de 30 dias',
          'Ficam irrecuperáveis para todos, inclusive para o dono da chave perdida'
        ], 'Sem a chave, o dado cifrado não pode ser decifrado. A cifra não se desfaz sozinha, o provedor não ganha acesso e não há retorno ao original por prazo.'),
        mcq('q7', 'Qual afirmação sobre a LGPD e a criptografia está mais adequada, em visão geral?', 'b', [
          'A LGPD exige o uso de um algoritmo específico, escolhido pela lei',
          'A cifra ajuda, mas não dispensa controle de acesso',
          'Cifrar dispensa qualquer outra medida de proteção de dados pessoais',
          'A LGPD proíbe guardar dados pessoais cifrados na nuvem'
        ], 'A cifra ajuda, mas faz parte de um conjunto de medidas que inclui acesso mínimo e minimização. A lei não define um algoritmo nem proíbe dados cifrados, e a cifra sozinha não basta.'),
        fill('q8', 'Complete: o protocolo que protege a conversa entre navegador e site, por trás do cadeado do HTTPS, tem a sigla ___.', `protocolo_do_cadeado = "___"   # sigla de três letras usada no HTTPS`, ['tls'], 'O TLS cifra a comunicação em trânsito entre o navegador e o site.')
      ]
    },
    {
      id: 'ccb-29-seguranca-boas-praticas-iniciais',
      title: 'Segurança: boas práticas iniciais',
      goal: 'Aplicar cinco hábitos que evitam a maioria dos incidentes (privilégio mínimo, segundo fator, nada público sem necessidade, atualizações e registros) e reconhecer configuração insegura e sua correção.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que começar pela segurança',
            'Na nuvem, o provedor protege a infraestrutura física e a base dos serviços, mas as contas, as permissões, as configurações e os dados continuam sendo responsabilidade de quem contrata (o curso de Modelos de Nuvem detalha essa divisão). Isso importa porque a maior parte dos incidentes em nuvem não vem de "invadir o datacenter": vem de configuração errada, senha fraca ou permissão exagerada. Neste curso, todo exemplo usa recursos e dados FICTÍCIOS. Nesta lição você aprende cinco hábitos iniciais, simples e de alto efeito.'
          ),
          sl(
            'Hábito 1: privilégio mínimo',
            'Privilégio mínimo significa dar a cada pessoa ou programa SÓ as permissões de que precisa para a tarefa, e nada além. Exemplo: um programa que apenas lê fotos de um depósito de arquivos recebe permissão de leitura, não de apagar nem de administrar a conta. Por quê: se aquela credencial vazar ou for usada por engano, o estrago fica limitado ao que ela podia fazer. Erro comum: dar acesso de administrador "para facilitar", porque assim nada falha durante os testes. É prático hoje e caro no dia do incidente.'
          ),
          sl(
            'Hábito 2: autenticação em dois fatores',
            'Autenticação em dois fatores (também chamada de multifator ou MFA) exige DUAS provas de identidade diferentes: algo que você sabe (a senha) e algo que você tem (um código gerado no celular ou uma chave física). Assim, uma senha roubada ou adivinhada sozinha não basta para entrar. Priorize ligar o segundo fator nas contas de administrador, que têm poder sobre tudo. Erro comum: ativar só para usuários comuns e esquecer a conta principal, que é justamente a mais valiosa.'
          ),
          sl(
            'Hábitos 3, 4 e 5: público, atualizações e registros',
            'Hábito 3, nada público sem necessidade: um recurso "público" pode ser acessado por qualquer pessoa na internet. Deixe público só o que precisa ser (um site) e mantenha privado o resto (bancos, discos, depósitos de arquivos com dados de clientes). Hábito 4, atualizações: sistemas operacionais e programas têm falhas descobertas com o tempo; as correções (atualizações de segurança) fecham essas portas, mas só valem se forem aplicadas. Em serviços em que o provedor administra o sistema, a atualização é dele; em servidores que você administra, é sua. Hábito 5, registros ligados: registros (logs) anotam quem fez o quê e quando; sem eles você não consegue investigar um problema. Cuidado: registre ações e identificadores, não senhas nem dados pessoais completos.'
          ),
          sl(
            'Um auditor simples de configuração',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A ideia: descrever cada recurso como um dicionário Python (pares nome: valor) e conferir regras. A função auditar recebe um recurso (r) e monta uma lista de achados: r.get("publico") lê o campo, devolvendo vazio se não existir; cada if acrescenta um aviso quando uma regra é quebrada. O laço for percorre os três recursos fictícios e imprime OK ou ATENCAO. O endereço 0.0.0.0/0 significa "a internet inteira". Ferramentas reais de conformidade fazem isso em escala, conforme a documentação do provedor.',
            `recursos = [
    {"nome": "bucket-fotos", "tipo": "objetos", "publico": True, "criptografado": False, "registros": False},
    {"nome": "servidor-site", "tipo": "servidor", "porta_admin_aberta_para": "0.0.0.0/0", "mfa_admin": False, "registros": True},
    {"nome": "banco-pedidos", "tipo": "banco", "publico": False, "criptografado": True, "registros": True},
]

def auditar(r):
    achados = []
    if r.get("publico"):
        achados.append("acesso publico ligado")
    if r.get("criptografado") is False:
        achados.append("sem criptografia em repouso")
    if r.get("porta_admin_aberta_para") == "0.0.0.0/0":
        achados.append("administracao aberta para a internet toda")
    if r.get("mfa_admin") is False:
        achados.append("administrador sem segundo fator")
    if not r.get("registros"):
        achados.append("registros desligados")
    return achados

for r in recursos:
    achados = auditar(r)
    estado = "OK" if not achados else "ATENCAO"
    print(f"{r['nome']}: {estado}")
    for a in achados:
        print("   -", a)

# ---- saída real (executada) ----
# bucket-fotos: ATENCAO
#    - acesso publico ligado
#    - sem criptografia em repouso
#    - registros desligados
# servidor-site: ATENCAO
#    - administracao aberta para a internet toda
#    - administrador sem segundo fator
# banco-pedidos: OK`
          ),
          sl(
            'Exemplo inseguro e a correção',
            'Ilustrativo, não executado aqui (a sintaxe muda entre provedores; consulte a documentação). No primeiro bloco, o que NÃO fazer: uma regra que libera a administração do servidor para o mundo todo, e uma permissão para qualquer ação em qualquer recurso. Depois, a correção: administração só a partir de um endereço conhecido (aqui um IP de documentação), e uma permissão limitada a ler um único depósito de arquivos. Repare que a versão corrigida é mais específica em três coisas: quem, o que e onde.',
            `INSEGURO (ilustrativo)
regra_firewall: porta 22 (administracao) <- origem 0.0.0.0/0
permissao: acao = "*"  recurso = "*"

CORRIGIDO (ilustrativo)
regra_firewall: porta 22 (administracao) <- origem 203.0.113.10/32
permissao: acao = "ler-objetos"  recurso = "deposito-fotos"`
          ),
          sl(
            'Checklist e erros comuns',
            'Checklist de começo: 1) contas de administrador com segundo fator; 2) cada pessoa e cada programa com a permissão mínima; 3) nada público além do necessário (revise de tempos em tempos); 4) atualizações de segurança em dia onde a responsabilidade é sua; 5) registros ligados e guardados por um tempo definido. Erros comuns: confiar que "o provedor já cuida disso", compartilhar uma conta entre várias pessoas (não dá para saber quem fez o quê), e achar que um site pequeno não é alvo: varreduras automáticas procuram configurações abertas sem escolher quem é o dono.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um programa só precisa ler fotos de um depósito de arquivos. Qual permissão segue o privilégio mínimo?', 'a', [
          'Leitura apenas naquele depósito',
          'Leitura e escrita em todos os depósitos da conta, para reaproveitar a permissão',
          'Administrador da conta, para evitar falhas durante os testes',
          'Permissão para qualquer ação, já que o programa é interno da empresa'
        ], 'Privilégio mínimo é dar só o necessário para a tarefa: se a credencial vazar, o dano fica limitado a ler aquele depósito. As demais opções concedem poder além do que o programa usa, o que aumenta o estrago possível.'),
        mcq('q2', 'Uma pessoa descobre a senha de um administrador, mas a conta tem segundo fator por aplicativo no celular. O que acontece?', 'c', [
          'O código do celular substitui a senha, então a senha descoberta deixa de existir',
          'O acesso é liberado, porque a senha é a prova principal de identidade',
          'A senha sozinha não permite o acesso, pois falta o código do segundo fator',
          'O segundo fator só vale para usuários comuns, não para administradores'
        ], 'O segundo fator é uma segunda prova independente (algo que se tem): sem ela, a senha roubada não basta. Não substitui a senha nem deixa de valer para administradores; ao contrário, é neles que mais importa.'),
        mcq('q3', 'Qual recurso, no caso de uma loja virtual fictícia, pode ficar público na internet?', 'd', [
          'A porta de administração dos servidores',
          'O depósito de arquivos com as cópias de segurança',
          'O banco de dados com os pedidos e os dados dos clientes',
          'O site da loja, que existe justamente para ser visitado por qualquer pessoa'
        ], 'Só o que precisa ser acessado por qualquer pessoa (o site) deve ser público. Banco, cópias de segurança e administração ficam privados ou restritos, pois expô-los dá acesso a dados e controle.'),
        fill('q4', 'Complete: no auditor, o endereço 0.0.0.0/0 representa a ___ inteira.', `if r.get("porta_admin_aberta_para") == "0.0.0.0/0":
    achados.append("administracao aberta para a ___ toda")`, ['internet'], 'O bloco 0.0.0.0/0 inclui qualquer endereço, ou seja, a internet inteira. Liberar a administração para ele é exposição desnecessária.'),
        mcq('q5', 'Por que ativar as atualizações de segurança em um servidor que você administra?', 'd', [
          'Reduzem a cobrança de tempo de uso, porque o servidor passa a trabalhar de forma mais eficiente',
          'Substituem o firewall e as permissões, porque corrigem os problemas de acesso do sistema',
          'Apagam os registros antigos de acesso para liberar espaço e deixar o servidor organizado',
          'Fecham falhas conhecidas que robôs procuram'
        ], 'Atualizações fecham falhas conhecidas, e varreduras automáticas buscam justamente quem não as aplicou. Não reduzem a cobrança, não substituem outros controles e não têm relação com apagar registros.'),
        mcq('q6', 'Uma equipe liga os registros (logs) de um serviço. Qual cuidado de privacidade é o mais adequado?', 'a', [
          'Registrar ações e identificadores, sem gravar senhas nem dados pessoais completos',
          'Gravar o conteúdo completo de tudo o que os usuários digitam, para facilitar investigações futuras',
          'Desligar os registros para não correr o risco de guardar dados pessoais nem ter de protegê-los',
          'Guardar os registros em um local aberto na internet, para que auditores externos consultem quando quiserem'
        ], 'Registros úteis dizem quem fez o quê e quando, sem expor segredos ou dados pessoais desnecessários. Gravar tudo cria um novo risco, expor registros publicamente piora, e desligar impede qualquer investigação.'),
        mcq('q7', 'A regra "porta de administração aberta para 0.0.0.0/0" foi trocada por "aberta só para 203.0.113.10/32". O que melhorou?', 'b', [
          'A senha dos administradores deixou de ser necessária',
          'Só um endereço conhecido consegue tentar administrar o servidor',
          'Os dados passaram a ser criptografados em repouso automaticamente',
          'Os servidores passaram a ficar mais rápidos para os clientes'
        ], 'A origem passou de qualquer lugar a um único endereço, reduzindo muito quem consegue sequer tentar. A regra não muda velocidade, não liga criptografia e não elimina a senha.'),
        fill('q8', 'Complete: dar a cada pessoa só as permissões necessárias é o princípio do privilégio ___.', `# principio do privilegio ___
permissao = "ler-objetos"`, ['minimo', 'mínimo'], 'O princípio se chama privilégio mínimo: limitar o poder de cada identidade ao necessário.')
      ]
    },
    {
      id: 'ccb-30-backup-e-restauracao',
      title: 'Backup e restauração',
      goal: 'Diferenciar backup de réplica, aplicar a regra 3-2-1, definir retenção e entender que só um backup testado garante a recuperação.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Backup não é réplica',
            'Réplica é uma cópia mantida atualizada AUTOMATICAMENTE e quase em tempo real de outro recurso, para que o serviço continue se o original falhar (disponibilidade). Backup é um retrato guardado de um momento do passado, para você VOLTAR no tempo (recuperação). A diferença aparece quando alguém apaga dados por engano ou um vírus corrompe tudo: a réplica copia o erro quase imediatamente e fica igualmente errada; o backup de ontem continua intacto. Por isso replicar não substitui fazer backup.'
          ),
          sl(
            'A regra 3-2-1',
            'Regra clássica de boas práticas para decidir quantas cópias fazer: 3 cópias dos dados (a original mais duas), em 2 tipos ou locais de armazenamento diferentes, com 1 cópia fora do local principal (outra região ou outra conta). A lógica: uma falha de disco, um erro de configuração, um desastre em uma região ou uma conta comprometida não devem apagar todas as cópias ao mesmo tempo. Erro comum: guardar o backup no mesmo disco, na mesma conta e na mesma região do dado original; se qualquer um deles cair, as cópias vão junto.'
          ),
          sl(
            'Retenção: por quanto tempo guardar',
            'Retenção é a regra de por quanto tempo cada backup é mantido antes de ser apagado, por exemplo "os últimos 7 diários e os últimos 4 semanais". Reter pouco impede voltar a um ponto antigo (e há erros que só são descobertos semanas depois); reter demais custa dinheiro de armazenamento e mantém dados pessoais por mais tempo que o necessário, o que a LGPD desaconselha. Defina a retenção junto com quem usa os dados, conforme a necessidade do negócio e as obrigações legais (consulte orientação jurídica).'
          ),
          sl(
            'Testar a restauração',
            'Um backup que nunca foi restaurado é uma esperança, não uma garantia. Restaurar é recuperar os dados do backup para um ambiente utilizável. Problemas que só aparecem no teste: a cópia estava incompleta ou corrompida, a chave para abrir a cópia criptografada se perdeu, o procedimento levou muito mais horas que o aceitável, ninguém sabia os passos. Faça simulações periódicas de restauração, anote quanto tempo levou e quais dados foram perdidos desde a última cópia. Proteja também o próprio backup: ele contém os mesmos dados sensíveis, então precisa de criptografia e de controle de acesso.'
          ),
          sl(
            'Simulação: backup, réplica e retenção',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A função fim_do_dia faz três coisas: grava os dados atuais, copia tudo para a réplica (replica = dict(dados)) e guarda um retrato no backup. O comando while len(backups) > 3 implementa a retenção: mantém só os 3 mais recentes, apagando o mais antigo com pop(0). No dia 4 acontece um erro humano (pedidos apagados). Veja que a réplica copia o erro e que o backup do dia 3 salva a situação, mas o dia 2 já saiu da retenção.',
            `dados = {}
replica = {}
backups = []  # lista de (dia, retrato dos dados)

def fim_do_dia(n, novos_dados):
    global dados, replica
    dados = dict(novos_dados)
    replica = dict(dados)              # a replica copia TUDO, inclusive erros
    backups.append((n, dict(dados)))   # o backup guarda um retrato do dia
    while len(backups) > 3:            # retencao: guarda so os 3 mais recentes
        backups.pop(0)

fim_do_dia(1, {"pedidos": 10})
fim_do_dia(2, {"pedidos": 12})
fim_do_dia(3, {"pedidos": 15})
fim_do_dia(4, {"pedidos": 0})   # erro humano: pedidos apagados no dia 4
fim_do_dia(5, {"pedidos": 0})   # a rotina continua rodando

print("dados agora      :", dados)
print("replica          :", replica, "<- copiou o erro")
print("dias nos backups :", [d for d, _ in backups])

# teste de restauracao: pegar o retrato do dia 3 e conferir
dia, retrato = backups[0]
print("restauracao do dia", dia, "->", retrato)
print("dia 2 ainda existe?", any(d == 2 for d, _ in backups))

# ---- saída real (executada) ----
# dados agora      : {'pedidos': 0}
# replica          : {'pedidos': 0} <- copiou o erro
# dias nos backups : [3, 4, 5]
# restauracao do dia 3 -> {'pedidos': 15}
# dia 2 ainda existe? False`
          ),
          sl(
            'Resumo e erros comuns',
            'Resumo: réplica serve para continuar funcionando; backup serve para voltar no tempo. Use 3-2-1, defina retenção, criptografe e restrinja o acesso aos backups e teste a restauração de verdade, medindo o tempo. Erros comuns: achar que a réplica é backup, nunca testar, guardar a cópia na mesma conta e região, guardar as chaves de criptografia só no mesmo lugar dos backups e esquecer de apagar backups vencidos que têm dados pessoais.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Alguém apaga por engano uma tabela de clientes fictícios. O banco tem uma réplica automática e um backup de ontem. O que ocorre?', 'c', [
          'A réplica preserva a tabela apagada, porque cópias nunca recebem as exclusões do original',
          'O backup de ontem também some, pois ele acompanha o banco em tempo real e copia a exclusão',
          'A réplica copia a exclusão quase de imediato, e o backup de ontem permite recuperar a tabela apagada',
          'Nada é recuperável, porque a exclusão acontece nos dois lugares e o backup é só um atalho'
        ], 'A réplica reproduz as mudanças do original, inclusive a exclusão; o backup é um retrato do passado e permite voltar. Não é verdade que cópias ignorem exclusões nem que o backup acompanhe o banco em tempo real.'),
        mcq('q2', 'Na regra 3-2-1, o que significa o "1"?', 'b', [
          'Um teste de restauração por ano',
          'Uma cópia guardada fora do local principal',
          'Um único backup por mês',
          'Uma pessoa responsável por todas as senhas'
        ], 'O 1 é a cópia fora do local principal (outra região ou conta), para sobreviver a desastres ou a uma conta comprometida. Frequência de teste e responsáveis são boas práticas, mas não fazem parte da regra.'),
        mcq('q3', 'Uma equipe guarda os backups no mesmo disco, na mesma conta e na mesma região do banco. Qual é o maior problema?', 'a', [
          'Uma falha nesse conjunto leva o dado e as cópias juntos',
          'O banco ficaria lento por ter o backup guardado tão perto dos servidores de produção',
          'O backup não poderia ser criptografado, pois a criptografia exige outra conta de acesso',
          'O backup ficaria mais caro que o dado original, já que o armazenamento de cópias custa mais'
        ], 'Cópias no mesmo lugar dividem o mesmo risco: perder o disco, a conta ou a região perde tudo. Isso não encarece necessariamente, não impede criptografia e não deixa o banco lento por si só.'),
        fill('q4', 'Complete: recuperar os dados de um backup para um ambiente utilizável chama-se ___.', `# recuperar os dados a partir do backup = ___`, ['restauração', 'restauracao', 'restaurar', 'restauração dos dados'], 'Restauração é o processo de trazer os dados do backup de volta ao uso, e deve ser testada periodicamente.'),
        mcq('q5', 'Uma empresa fictícia mantém só os 3 backups mais recentes (um por dia). Hoje é dia 6 e descobre-se que um erro ocorreu no dia 2. O que é possível?', 'd', [
          'Usar a réplica, que guarda o histórico',
          'Pedir o backup ao provedor',
          'Restaurar o dia 2, pois os backups ficam guardados até alguém apagar manualmente',
          'Nada, pois o backup do dia 2 já saiu da retenção; restam os dias 4, 5 e 6'
        ], 'Com retenção de 3 diários, só ficam os dias 4, 5 e 6. A réplica não guarda histórico e o provedor não mantém cópias do cliente além do que o cliente configurou.'),
        mcq('q6', 'Qual é um risco de guardar backups com dados pessoais por tempo indefinido?', 'c', [
          'Os backups deixam de funcionar depois de um ano de armazenamento sem uso',
          'O provedor passa a ser o dono dos dados guardados por longo período',
          'Manter dados pessoais por mais tempo que o necessário amplia o risco de vazamento e fere a minimização',
          'Há perda automática de qualidade da cópia a cada mês que passa'
        ], 'Guardar o que não é mais necessário aumenta a exposição e contraria o princípio de minimização da LGPD (visão geral; busque orientação jurídica). Backups não expiram sozinhos nem mudam a propriedade dos dados.'),
        mcq('q7', 'Por que testar a restauração periodicamente?', 'b', [
          'Cumprir uma exigência do provedor para manter a conta ativa e o suporte liberado',
          'Descobrir cópias incompletas, chaves perdidas e o tempo real da recuperação',
          'Transformar o backup em réplica automática',
          'Reduzir o valor da fatura mensal'
        ], 'O teste revela problemas ocultos (cópia corrompida, chave ausente, tempo excessivo) antes da emergência. Não há exigência do provedor nesse sentido, o teste não cria réplica e não reduz a fatura.'),
        fill('q8', 'Complete: no código, o valor 3 em len(backups) > 3 define a ___ dos backups.', `while len(backups) > 3:   # define a ___ (quantos manter)
    backups.pop(0)`, ['retenção', 'retencao'], 'A regra de quantos backups manter e por quanto tempo é a retenção; ao passar do limite, o mais antigo é descartado.')
      ]
    },
    {
      id: 'ccb-31-custos-medicao-e-faturas',
      title: 'Custos: medição e faturas',
      goal: 'Entender o que é medido (tempo, uso, armazenamento e transferência), ler uma fatura item a item e calcular uma conta fictícia.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Serviço medido: a base da cobrança',
            'Na nuvem, o consumo é MEDIDO: o provedor registra quanto de cada recurso você usou e multiplica por um preço unitário. Medição é essa contagem do uso. A conta, chamada de fatura, é a lista desses itens com quantidade, preço unitário e valor total. Neste curso todos os preços são em "U$ fictício": servem só para ensinar o mecanismo; os preços reais dependem do provedor, da região e da época, e você deve consultar a tabela oficial. O curso de Modelos de Nuvem trata do lado financeiro (CAPEX e OPEX); aqui o foco é ler e prever a conta.'
          ),
          sl(
            'Quatro formas comuns de medir',
            '1) Por tempo: servidores e bancos cobram por hora ou segundo em que ficam LIGADOS, mesmo sem uso. 2) Por uso: funções e filas cobram por chamada ou por requisição (ex.: por milhão de requisições). 3) Por armazenamento: preço por GB guardado por mês, cobrado ainda que ninguém acesse. 4) Por transferência de dados: o que SAI do provedor para a internet costuma ser cobrado por GB, enquanto o que entra costuma ser gratuito ou mais barato (confira as regras do provedor). Um GB (gigabyte) é uma unidade de quantidade de dados.'
          ),
          sl(
            'Como ler uma fatura',
            'Passo 1: olhe o total e compare com o mês anterior. Passo 2: veja os maiores itens (geralmente poucos explicam quase tudo). Passo 3: para cada item confira quantidade x preço unitário. Passo 4: procure itens que você não reconhece (um recurso esquecido, uma região inesperada). Passo 5: use etiquetas para saber qual projeto ou equipe gerou cada custo. Erro comum: olhar só o valor total e só se preocupar quando ele dá um susto, quando já é tarde.'
          ),
          sl(
            'Conta fictícia calculada por código',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Primeiro definimos os preços unitários em variáveis. A lista itens guarda pares (nome, valor), em que cada valor é uma multiplicação quantidade x preço. O laço for imprime cada linha; o f-string com :34s alinha o texto em 34 caracteres e :7.2f mostra o número com 2 casas decimais. total = total + valor acumula a soma. Note que os dois servidores cobram 720 horas cada, por ficarem ligados o mês todo, usados ou não.',
            `preco_hora = 0.05        # por hora de servidor ligado
preco_gb_mes = 0.02      # por GB guardado durante o mes
preco_gb_saida = 0.08    # por GB que SAI para a internet
preco_milhao_req = 0.40  # por milhao de requisicoes

itens = [
    ("Servidor (2 ligados, 720 h cada)", 2 * 720 * preco_hora),
    ("Armazenamento (500 GB)", 500 * preco_gb_mes),
    ("Saida de dados (300 GB)", 300 * preco_gb_saida),
    ("Requisicoes (3,5 milhoes)", 3.5 * preco_milhao_req),
]
total = 0
for nome, valor in itens:
    print(f"{nome:34s} U$ {valor:7.2f}")
    total += valor
print(f"{'TOTAL':34s} U$ {total:7.2f}")

# ---- saída real (executada) ----
# Servidor (2 ligados, 720 h cada)   U$   72.00
# Armazenamento (500 GB)             U$   10.00
# Saida de dados (300 GB)            U$   24.00
# Requisicoes (3,5 milhoes)          U$    1.40
# TOTAL                              U$  107.40`
          ),
          sl(
            'O que costuma gerar surpresa',
            'Servidor ligado 24 horas sem necessidade (cobra por tempo, não por uso). Saída de dados alta: um arquivo muito baixado da internet multiplica o item de transferência. Armazenamento que só cresce (cópias antigas, registros sem retenção). Recursos esquecidos depois de um teste. Serviços cobrados por requisição que sofrem um pico ou um erro que repete chamadas em laço. A conta cresce de forma silenciosa porque cada item é pequeno; somados, pesam. A próxima lição ensina a se proteger disso.'
          ),
          sl(
            'Resumo',
            'Medição de tempo, uso, armazenamento e transferência alimenta a fatura. Fatura = soma de quantidade x preço unitário por item. Leia comparando com o mês anterior, olhando os maiores itens e conferindo itens desconhecidos. Estimar a conta ANTES de criar os recursos, como fizemos no código, evita sustos: faça uma planilha ou um script com as quantidades que você espera e confira o total.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um servidor fica ligado 720 horas no mês, mas quase ninguém o acessa. Como é a cobrança por tempo?', 'b', [
          'Cobra só as horas em que o programa estava processando pedidos',
          'Cobra as 720 horas, porque o que conta é o tempo ligado',
          'Cobra pouco, porque a cobrança acompanha o número de acessos recebidos',
          'Não cobra nada, porque ninguém usou o servidor no período'
        ], 'Servidores são cobrados pelo tempo em que ficam ligados, independentemente do uso. As demais respostas confundem tempo ligado com uso real.'),
        mcq('q2', 'Qual item da fatura costuma ser cobrado por GB que SAI do provedor para a internet?', 'd', [
          'Armazenamento em disco',
          'Tempo de servidor ligado',
          'Número de contas de usuário',
          'Transferência de dados'
        ], 'A saída de dados para a internet é medida em GB e cobrada como transferência. Armazenamento mede o que está guardado; tempo mede horas ligadas.'),
        mcq('q3', 'Uma conta fictícia tem: servidor 100 h x 0,05, armazenamento 200 GB x 0,02 e saída de 50 GB x 0,08. Quanto é o total em U$ fictício?', 'a', [
          '13,00',
          '5,00',
          '9,00',
          '14,10'
        ], 'Servidor 100 x 0,05 = 5,00; armazenamento 200 x 0,02 = 4,00; saída 50 x 0,08 = 4,00. Soma: 13,00. Os outros valores esquecem algum item ou o somam errado.'),
        fill('q4', 'Complete: cada item da fatura é a quantidade multiplicada pelo preço ___.', `# valor do item = quantidade x preco ___
valor = quantidade * preco`, ['unitário', 'unitario'], 'O valor de cada linha é quantidade x preço unitário, e a fatura soma todas as linhas.'),
        mcq('q5', 'Ao abrir a fatura, o total subiu bastante. Qual é o melhor primeiro passo?', 'c', [
          'Aguardar a fatura do mês seguinte para ver se o aumento se repete',
          'Apagar os recursos de uma vez para zerar a conta do mês seguinte',
          'Identificar os maiores itens e comparar com o mês anterior',
          'Trocar de provedor imediatamente'
        ], 'Localizar quais itens mudaram é o caminho para achar a causa. Apagar tudo causa perda de serviço, esperar aumenta o gasto e trocar de provedor não trata a origem.'),
        mcq('q6', 'Um site fictício passou a entregar vídeos grandes e a conta subiu sem mais servidores. Qual item provavelmente aumentou?', 'a', [
          'Transferência de dados de saída',
          'Horas de servidor ligado',
          'Registros de auditoria desligados',
          'Permissões de administrador'
        ], 'Entregar muitos GB à internet aumenta a saída de dados. Servidores ligados ficaram iguais, e permissões e registros não geram essa cobrança.'),
        mcq('q7', 'Por que estimar a conta ANTES de criar os recursos?', 'b', [
          'O provedor só libera a criação de recursos depois que a estimativa for aprovada por ele',
          'Prever o total e evitar surpresas, usando quantidades esperadas e preços unitários',
          'A estimativa substitui a conferência da fatura real',
          'Os preços unitários ficam congelados no valor estimado'
        ], 'Uma estimativa com quantidades e preços revela se o plano cabe no orçamento. Não é exigência técnica, não congela preços e não dispensa conferir a fatura real.'),
        fill('q8', 'Complete: a lista dos itens cobrados, com quantidade e valores, chama-se ___.', `# a conta mensal enviada pelo provedor = ___`, ['fatura'], 'A fatura é o documento com os itens medidos, preços unitários e total do período.')
      ]
    },
    {
      id: 'ccb-32-evitando-surpresas-orcamentos-e-etiquetas',
      title: 'Evitando surpresas: orçamentos e etiquetas',
      goal: 'Usar orçamentos, alertas e etiquetas para controlar gastos e encontrar recursos esquecidos, com uma simulação em Python.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Orçamento e alertas',
            'Orçamento é um limite de gasto que você define para um período, projeto ou conta (por exemplo, 100 unidades por mês). Alerta é um aviso enviado quando o gasto atinge uma fração desse limite, como 50%, 80% e 100%. Detalhe importante: na maioria dos serviços um orçamento apenas AVISA; ele não desliga os recursos sozinho (confira o que o seu provedor oferece). Por isso, alguém precisa receber o alerta e agir. Erro comum: criar o orçamento, mas mandar os avisos para um e-mail que ninguém lê.'
          ),
          sl(
            'Etiquetas: dar dono e propósito a cada recurso',
            'Etiqueta (ou tag) é um rótulo no formato nome=valor colocado em um recurso, por exemplo projeto=loja, dono=equipe-a, ambiente=teste. Servem para filtrar a fatura (quanto custou o projeto loja?), responsabilizar alguém e achar recursos órfãos. Defina um padrão curto e obrigatório. Erro comum: etiquetas livres e inconsistentes (Loja, loja, LOJA) que impedem somar corretamente. Cuidado de privacidade: não coloque dados pessoais nem segredos em etiquetas, pois elas aparecem em faturas e relatórios.'
          ),
          sl(
            'Recursos esquecidos',
            'Um recurso esquecido é aquele que ninguém usa mais, mas continua cobrando: servidor de um teste, disco que sobrou depois de apagar o servidor (disco órfão), banco de homologação parado, cópias antigas, endereço IP reservado sem uso. A causa quase sempre é falta de dono e de data para acabar. Boas práticas: etiqueta de dono e de validade, revisão mensal da lista de recursos, desligar ou apagar o que sobra (depois de confirmar que não há dado a preservar) e usar ambientes de teste temporários.'
          ),
          sl(
            'Simulação: orçamento, alertas e etiquetas',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Cada recurso é uma tupla (nome, custo por dia, dono, em uso?). O laço for dia in range(1, 31) soma o custo diário de todos. Dentro dele, outro laço verifica cada limite de alerta (50%, 80%, 100%) e o conjunto disparados evita avisar duas vezes o mesmo limite. No final, a lista de compreensão encontra recursos sem etiqueta de dono e os parados que continuam cobrando.',
            `orcamento = 100.0
alertas = [0.5, 0.8, 1.0]
recursos = [
    # nome, custo por dia, etiqueta de dono, ainda em uso?
    ("site-producao", 2.0, "loja", True),
    ("teste-antigo", 1.5, None, False),
    ("disco-orfao", 0.6, None, False),
    ("banco-homologacao", 1.0, "loja", False),
]
gasto = 0.0
disparados = set()
for dia in range(1, 31):
    gasto += sum(r[1] for r in recursos)
    for a in alertas:
        if gasto >= orcamento * a and a not in disparados:
            disparados.add(a)
            print(f"dia {dia:2d}: gasto {gasto:6.2f} -> alerta de {int(a * 100)}% do orcamento")
print(f"gasto no mes: {gasto:.2f}")
print("sem etiqueta de dono:", [r[0] for r in recursos if r[2] is None])
parados = [r for r in recursos if not r[3]]
print("parados e cobrando:", [r[0] for r in parados], f"= {sum(r[1] for r in parados) * 30:.2f} por mes")

# ---- saída real (executada) ----
# dia 10: gasto  51.00 -> alerta de 50% do orcamento
# dia 16: gasto  81.60 -> alerta de 80% do orcamento
# dia 20: gasto 102.00 -> alerta de 100% do orcamento
# gasto no mes: 153.00
# sem etiqueta de dono: ['teste-antigo', 'disco-orfao']
# parados e cobrando: ['teste-antigo', 'disco-orfao', 'banco-homologacao'] = 93.00 por mes`
          ),
          sl(
            'Lendo o resultado',
            'O gasto do mês foi 153, bem acima do orçamento de 100; o alerta de 100% soou no dia 20, e mesmo assim o gasto continuou, porque o alerta não desliga nada. Três dos quatro recursos estavam parados e custavam 93 por mês, mais da metade da conta, e dois nem tinham dono. Aprendizados: alertas cedo (50%) dão tempo de agir; sem etiqueta de dono não se sabe a quem perguntar; recursos esquecidos pesam muito na soma.'
          ),
          sl(
            'Checklist antissurpresa',
            '1) Orçamento por projeto com alertas em vários percentuais. 2) Destinatários dos alertas que realmente leem e agem. 3) Etiquetas obrigatórias: projeto, dono, ambiente, validade. 4) Revisão mensal de recursos sem uso. 5) Ambientes de teste com data para acabar. 6) Limites de cota para evitar criar recursos demais por engano. Somados, esses hábitos são a base do que o curso de Modelos de Nuvem chama de gestão financeira da nuvem.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O gasto de um projeto fictício chegou a 100% do orçamento, e os servidores continuaram ligados e cobrando. Por que isso ocorreu?', 'd', [
          'O orçamento só funciona depois do fim do mês',
          'Os alertas só valem para servidores novos',
          'O provedor desligou os recursos, mas o painel ainda mostra o estado antigo',
          'O orçamento só avisa; não desliga recursos por si só'
        ], 'Orçamentos e alertas informam; agir (desligar, reduzir) é papel de pessoas ou de automações configuradas. Dizer que o provedor desligou os recursos contradiz o enunciado, já que eles continuaram cobrando.'),
        mcq('q2', 'O que é uma etiqueta (tag) em um recurso?', 'c', [
          'Uma cópia de segurança automática do recurso, guardada em outra região',
          'Um limite de gasto individual, aplicado a cada recurso separadamente',
          'Um rótulo nome=valor, como dono=equipe-a, usado para filtrar custos e achar responsáveis pelo recurso',
          'Uma senha adicional que protege o recurso contra acessos indevidos vindos da internet'
        ], 'Etiqueta é rótulo descritivo para organizar e atribuir custos. Não protege com senha, não é backup e não limita gasto.'),
        mcq('q3', 'Qual exemplo é um recurso esquecido?', 'c', [
          'Um banco com backup configurado e dono definido, usado pelo aplicativo',
          'Um site em produção com muitos acessos e servidores bem utilizados pela loja',
          'Um disco que sobrou após apagar o servidor de um teste e continua cobrando',
          'Uma função acionada diariamente pelo aplicativo de pedidos'
        ], 'Esquecido é o que ninguém usa mais, mas segue cobrando. Os outros estão em uso ou têm dono ativo.'),
        fill('q4', 'Complete: um aviso enviado quando o gasto chega a 80% do limite é um ___.', `for a in [0.5, 0.8, 1.0]:
    print("___ de orcamento:", a)`, ['alerta'], 'O alerta avisa quando o gasto atinge uma fração do orçamento, para dar tempo de agir.'),
        mcq('q5', 'Na simulação, o gasto do mês foi 153 para um orçamento de 100, e os recursos parados somavam 93 no mês. Qual conclusão é correta?', 'b', [
          'O orçamento estava errado e deveria ser elevado para 200 para cobrir o mês',
          'Os recursos parados eram a maior parte do custo e podiam ser desligados',
          'Os recursos parados custaram pouco e não mudam o resultado',
          'O alerta de 100% impediu que o gasto passasse do orçamento'
        ], 'Com 93 de 153 gastos em recursos parados, o desperdício era a maior fatia. O alerta não impediu o gasto, e o desperdício não é pequeno.'),
        mcq('q6', 'Qual padrão de etiquetas permite somar corretamente os custos por projeto?', 'a', [
          'Usar sempre o mesmo nome e valores padronizados, como projeto=loja',
          'Usar a etiqueta só em recursos de produção',
          'Deixar cada pessoa escrever como preferir, para ter liberdade e rapidez ao criar os recursos',
          'Colocar o nome completo do usuário em cada recurso'
        ], 'Padronização torna possível agrupar. Escrita livre fragmenta (Loja, loja, LOJA), e nomes de pessoas são dados pessoais desnecessários em etiquetas.'),
        mcq('q7', 'Por que enviar os alertas de orçamento a um endereço monitorado por uma equipe?', 'd', [
          'Porque o alerta só chega se o e-mail for corporativo',
          'Porque o provedor pede a confirmação de cada alerta para cobrar menos',
          'Porque sem destinatário o alerta desliga o serviço por segurança',
          'Porque alguém precisa ler o aviso e decidir agir a tempo'
        ], 'O valor do alerta está na ação humana ou automatizada. As demais respostas inventam regras técnicas inexistentes.'),
        fill('q8', 'Complete: um disco que sobrou depois de apagar o servidor de um teste é um disco ___.', `# disco que sobrou sem servidor = disco ___`, ['órfão', 'orfao'], 'Disco órfão é aquele sem servidor associado que continua cobrando armazenamento.')
      ]
    },
    {
      id: 'ccb-33-sua-primeira-aplicacao-arquitetura-simples',
      title: 'Sua primeira aplicação: uma arquitetura simples',
      goal: 'Montar no papel a arquitetura de um site simples (servidor, banco, armazenamento de arquivos, balanceador e firewall), apontar seus riscos e propor melhorias.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O cenário',
            'Vamos desenhar a hospedagem de uma loja virtual fictícia, pequena, que vende produtos e guarda fotos dos produtos. Arquitetura é o desenho de como as peças se ligam e quem fala com quem. Você já conhece cada peça deste curso: servidor (computador virtual que roda o programa do site), banco de dados (onde ficam pedidos e clientes), armazenamento de arquivos em objetos (onde ficam as fotos), balanceador (distribui os visitantes entre os servidores), firewall (porteiro que decide que tráfego entra) e rede virtual (a rede privada da sua conta, dividida em partes).'
          ),
          sl(
            'Diagrama de texto da versão inicial',
            'Leia o desenho de cima para baixo: o visitante chega pelo nome do site (DNS), passa pelo balanceador, que escolhe um dos dois servidores; os servidores consultam o banco e leem as fotos do armazenamento. As setas mostram a direção da chamada. Repare nas duas partes da rede: a parte pública só tem o balanceador, e a parte privada tem servidores e banco. O firewall do banco só aceita conversa vinda dos servidores.',
            `Visitante (internet)
    |
    v
  Nome do site (DNS)
    |
    v
+---------------- rede virtual -----------------+
| PARTE PUBLICA                                 |
|   [Balanceador]  <- firewall: portas 80/443   |
|        |                                      |
| PARTE PRIVADA                                 |
|   [Servidor 1] [Servidor 2]  <- firewall: so  |
|        |             |          o balanceador |
|        v             v                        |
|     [Banco de dados]  <- firewall: so servers |
+-----------------------------------------------+
         |
         v
[Armazenamento de objetos: fotos]  (privado; acesso
 por permissao do servidor)`
          ),
          sl(
            'Por que cada peça está ali',
            'Dois servidores atrás do balanceador: se um falhar, o outro segue atendendo, e o balanceador manda visitantes só para o que estiver saudável. Banco na parte privada: ele guarda dados de clientes e jamais deve ser acessível pela internet. Fotos em armazenamento de objetos: é barato, durável e libera os servidores de guardar arquivos. Firewalls em camadas: cada peça aceita conversa só de quem precisa falar com ela (privilégio mínimo aplicado à rede). Certificado HTTPS no balanceador cifra a conversa com o visitante.'
          ),
          sl(
            'Riscos da versão inicial',
            'Um único banco é um ponto único de falha: se cair, o site inteiro para, mesmo com dois servidores. Os dois servidores podem estar na mesma zona de disponibilidade: se a zona tiver um problema, ambos caem. Sem backup do banco, um erro humano é definitivo. Sem monitoramento nem alertas, você só descobre o problema quando o cliente reclama. Sem orçamento, um pico pode gerar surpresa na fatura. Segredos (a senha do banco) colocados no código seriam um risco de segurança.'
          ),
          sl(
            'Melhorias, uma a uma',
            'Espalhar os servidores em duas zonas de disponibilidade. Usar um banco gerenciado com réplica em outra zona, para continuar se uma zona falhar. Ligar backups automáticos do banco com retenção e testar a restauração. Adicionar monitoramento e alertas (latência, erros, espaço). Guardar a senha do banco em um gerenciador de segredos, não no código. Definir orçamento e etiquetas. Cada melhoria resolve um risco específico e tem um custo: decida pela importância do negócio, e não por vontade de colocar tudo.'
          ),
          sl(
            'Checklist de revisão de arquitetura',
            'Pergunte a si mesmo: 1) Existe algum ponto único de falha? 2) Só o necessário está público? 3) Cada firewall e cada permissão é o mínimo? 4) Existe backup testado? 5) Os dados pessoais estão protegidos e em local adequado? 6) Há monitoramento e alertas? 7) A conta está estimada e com orçamento? 8) Qualquer pessoa da equipe sabe o que fazer se uma peça cair? Uma arquitetura boa não é a mais elaborada: é a que atende o negócio com riscos conhecidos e aceitos.'
          )
        ]
      },
      questions: [
        mcq('q1', 'No diagrama da loja fictícia, por que o banco de dados fica na parte privada da rede?', 'a', [
          'Para que só os servidores da aplicação consigam falar com ele, e não a internet',
          'Para que o banco fique mais rápido por estar longe do balanceador',
          'Porque bancos de dados não funcionam na parte pública da rede',
          'Para dispensar a necessidade de backup, já que ninguém acessa de fora'
        ], 'Na parte privada o banco só recebe conexões dos servidores, o que reduz muito a exposição. Isso não acelera, não é limitação técnica e não substitui backup.'),
        mcq('q2', 'Qual é a função do balanceador na arquitetura?', 'd', [
          'Guardar as fotos dos produtos de forma durável e barata',
          'Traduzir o nome do site em endereço',
          'Armazenar pedidos e dados dos clientes com segurança',
          'Distribuir os visitantes entre os servidores saudáveis'
        ], 'O balanceador reparte a carga e evita servidores com falha. Fotos ficam no armazenamento, pedidos no banco, e a tradução de nome é papel do DNS.'),
        mcq('q3', 'Na versão inicial há dois servidores e um único banco. Qual é o principal risco?', 'b', [
          'Dois servidores custam mais do que a loja consegue pagar no início das vendas',
          'O banco único: se cair, o site para mesmo com dois servidores',
          'O balanceador deixa de funcionar quando recebe mais de um servidor',
          'As fotos não podem ser lidas por mais de um servidor ao mesmo tempo'
        ], 'Ter servidores redundantes não ajuda se uma peça de que todos dependem é única. As demais opções afirmam limitações que não existem.'),
        fill('q4', 'Complete: uma peça cuja falha derruba o serviço inteiro é um ponto ___ de falha.', `# peca sem redundancia = ponto ___ de falha`, ['único', 'unico'], 'Ponto único de falha é uma peça sem substituta; se cair, o sistema todo cai.'),
        mcq('q5', 'Qual melhoria resolve o risco de os dois servidores caírem juntos por um problema em uma zona?', 'c', [
          'Ligar o registro de auditoria nos servidores e no banco',
          'Trocar as fotos do armazenamento de objetos para dentro do banco de dados',
          'Distribuir os servidores em duas zonas de disponibilidade',
          'Aumentar a memória e o processador dos dois servidores para suportar mais carga'
        ], 'Zonas diferentes têm falhas independentes, então um problema em uma não derruba as duas. Memória, registros ou mover fotos não tratam a falha de zona.'),
        mcq('q6', 'Onde guardar a senha do banco da aplicação?', 'c', [
          'Dentro do código-fonte do site, para ficar sempre junto',
          'No armazenamento público junto das fotos',
          'Em um gerenciador de segredos acessado pela aplicação',
          'Em uma etiqueta do servidor para fácil consulta'
        ], 'Gerenciadores de segredos controlam e registram o acesso. Código, etiquetas e armazenamento público expõem a senha a quem vê o código, a fatura ou a internet.'),
        mcq('q7', 'Uma revisão de arquitetura da loja fictícia encontrou: sem backup do banco, sem alertas, banco único. Como priorizar?', 'a', [
          'Começar pelo backup e pelo banco único, que causam perda ou parada total',
          'Resolver os três ao mesmo tempo, adiando qualquer cliente até terminar tudo',
          'Priorizar a aparência do painel de monitoramento',
          'Ignorar os riscos até o site crescer e a receita justificar o gasto'
        ], 'Perda de dados e parada total têm maior impacto, e o custo de cada melhoria deve ser pesado. Esperar ou focar em aparência deixa os maiores riscos abertos.'),
        fill('q8', 'Complete: o desenho de como as peças de um sistema se ligam é a ___.', `# desenho de como as pecas se ligam = ___`, ['arquitetura'], 'Arquitetura descreve as peças, suas ligações e o papel de cada uma.')
      ]
    },
    {
      id: 'ccb-43-ambientes-de-desenvolvimento-teste-e-producao',
      title: 'Ambientes: desenvolvimento, teste e produção',
      goal: 'Entender por que separar ambientes, como usar os mesmos serviços em tamanhos diferentes, por que dados reais ficam fora dos ambientes de teste, quem acessa o quê e quanto custa manter cada ambiente.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Ensaio, ensaio geral e estreia',
            'Imagine uma peça de teatro: os atores ensaiam, depois fazem um ensaio geral e só então estreiam para o público. Com software é igual. Um AMBIENTE é uma cópia completa da aplicação (servidores, banco, armazenamento, rede) rodando em um lugar próprio. Os três mais comuns: DESENVOLVIMENTO, onde a equipe programa e pode quebrar tudo à vontade; TESTE (também chamado de homologação), uma cópia parecida com a produção onde se valida uma versão antes de liberar; e PRODUÇÃO, o ambiente real, usado pelos clientes de verdade. Por que separar? Porque um erro testado direto em produção afeta pessoas e dados reais antes de qualquer correção. Em «Sua primeira aplicação: uma arquitetura simples» montamos uma aplicação; agora vamos multiplicá-la com sensatez.'
          ),
          sl(
            'Mesmos serviços, tamanhos diferentes',
            'Para o teste ser confiável, o ambiente de teste usa os MESMOS tipos de serviço da produção (o mesmo tipo de banco, de armazenamento, de balanceador), porque um problema que só aparece com outro tipo de banco não seria descoberto. Mas o TAMANHO pode ser menor: menos servidores, máquinas menores, discos menores, sem réplicas extras. Isso economiza dinheiro. A troca tem um limite a conhecer: quanto mais diferente do real, mais problemas passam despercebidos. Um teste com um único servidor pequeno não revela problemas que só surgem com seis servidores atrás de um balanceador ou sob carga alta. Por isso equipes fazem, de vez em quando, testes de carga em um ambiente do tamanho da produção por algumas horas e depois o desligam. A ideia central: igual no formato, diferente na escala.'
          ),
          sl(
            'Dados fictícios fora da produção',
            'Uma tentação comum: copiar a base de produção para o teste, porque os dados reais «são mais realistas». Isso espalha dados pessoais de clientes reais para ambientes com menos controle, mais gente com acesso e menos registros, o que aumenta o risco de vazamento. Pela LGPD (visão geral, sem substituir orientação jurídica), o uso de dados pessoais deve ter finalidade e seguir a minimização: testar uma tela não justifica expor pessoas reais. A alternativa são dados FICTÍCIOS (gerados, com o mesmo formato, como usuario@example.com e documentos claramente falsos) ou dados ANONIMIZADOS, em que a identificação foi removida de modo que não se volte à pessoa. Segredos também são separados por ambiente: a senha do banco de desenvolvimento deve ser diferente da senha de produção, para que um vazamento no desenvolvimento não abra a produção (mais adiante no curso há uma lição sobre configuração e segredos).'
          ),
          sl(
            'Quem acessa o quê',
            'Cada ambiente tem um nível de acesso diferente, aplicando o privilégio mínimo de «Identidade e acesso (visão)». Em desenvolvimento, a equipe de programação tem acesso amplo, porque ali o risco é baixo e os dados são fictícios. No teste, a equipe de qualidade ganha acesso para validar. Na produção, o acesso direto é restrito a poucas pessoas (a operação), e as mudanças chegam por um processo controlado, com revisão e registro, em vez de alguém entrar e mexer à mão. Uma prática forte é isolar os ambientes em contas ou projetos separados do provedor: assim uma credencial do desenvolvimento nem enxerga recursos da produção, as cotas e os custos ficam separados e um erro de configuração fica contido. Etiquetas como ambiente=producao, vistas em «Evitando surpresas: orçamentos e etiquetas», ajudam a identificar de que ambiente é cada recurso.'
          ),
          sl(
            'Simulação: configuração por ambiente',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Os custos são unidades fictícias por dia. Linha a linha: BASE traz o que é igual em todos os ambientes (a mesma imagem e a mesma porta); AMBIENTES traz o que muda (quantidade e tamanho de servidores, tipo de dados e quem acessa); CUSTO diz quanto custa por dia um servidor de cada tamanho; montar copia a base com dict(BASE), aplica as diferenças com update e calcula servidores vezes custo do tamanho; o laço imprime cada ambiente e soma o total; pode_acessar mostra a lista de quem entra em cada ambiente. O ponto da simulação é ver a mesma aplicação configurada de três modos.',
            `BASE = {"imagem": "app:1.4", "porta": 8080}
AMBIENTES = {
    "desenvolvimento": {"servidores": 1, "tamanho": "pequeno", "dados": "ficticios", "acesso": ["equipe-dev"]},
    "teste": {"servidores": 2, "tamanho": "pequeno", "dados": "ficticios", "acesso": ["equipe-dev", "qualidade"]},
    "producao": {"servidores": 6, "tamanho": "grande", "dados": "reais", "acesso": ["operacao"]},
}
CUSTO = {"pequeno": 10, "grande": 40}

def montar(nome):
    cfg = dict(BASE)
    cfg.update(AMBIENTES[nome])
    cfg["custo_por_dia"] = cfg["servidores"] * CUSTO[cfg["tamanho"]]
    return cfg

total = 0
for nome in AMBIENTES:
    cfg = montar(nome)
    total += cfg["custo_por_dia"]
    print(nome, "|", cfg["servidores"], cfg["tamanho"], "| dados", cfg["dados"], "| custo/dia", cfg["custo_por_dia"])
print("total/dia:", total)

def pode_acessar(nome, grupo):
    return grupo in AMBIENTES[nome]["acesso"]
print(pode_acessar("producao", "equipe-dev"), pode_acessar("teste", "qualidade"))

# saída real (executado de verdade):
# desenvolvimento | 1 pequeno | dados ficticios | custo/dia 10
# teste | 2 pequeno | dados ficticios | custo/dia 20
# producao | 6 grande | dados reais | custo/dia 240
# total/dia: 270
# False True`
          ),
          sl(
            'Lendo a saída e o custo de manter ambientes',
            'A aplicação é a mesma nos três: muda a configuração. O desenvolvimento custa 10 unidades por dia (1 servidor pequeno), o teste custa 20 (2 pequenos) e a produção custa 240 (6 grandes a 40), total de 270. A produção responde por 240 de 270, cerca de 89% do custo. Os dados reais só existem na produção. A linha final mostra False e True: a equipe de desenvolvimento não aparece na lista de acesso da produção, enquanto a qualidade entra no teste. O custo de manter ambientes é real, e cada ambiente esquecido ligado continua cobrando. Boas práticas: desligar ou reduzir o desenvolvimento e o teste fora do horário de trabalho, apagar ambientes temporários que ninguém usa, e etiquetar cada recurso com o seu ambiente para encontrá-los. Em «Evitando surpresas: orçamentos e etiquetas» há orçamentos e alertas por etiqueta para isso.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma equipe só tem o ambiente de produção e publica diretamente nele uma mudança que contém um erro. Qual é a consequência provável?', 'd', [
          'A mudança é bloqueada automaticamente pelo provedor porque não foi testada antes',
          'O erro aparece só para a equipe de desenvolvimento, que é quem enxerga mudanças novas',
          'O banco de dados de produção volta sozinho ao estado anterior, sem perder nada',
          'Usuários reais sofrem o erro, e dados reais podem ser afetados antes de qualquer correção'
        ], 'Sem um ambiente de teste, o primeiro lugar em que o erro aparece é a produção, com usuários e dados reais. O provedor não bloqueia nem reverte sozinho mudanças da aplicação, e o erro é visto por todos os usuários.'),
        mcq('q2', 'O ambiente de teste tem 1 servidor pequeno, e a produção tem 6 servidores grandes atrás de um balanceador. Qual limitação isso traz ao teste?', 'b', [
          'Nenhuma: se o código funciona em um servidor, funciona do mesmo modo em seis servidores iguais',
          'Falhas que só aparecem com várias cópias ou carga alta podem passar despercebidas',
          'O provedor impede testes quando o tamanho dos ambientes é diferente entre si',
          'O teste fica útil só para medir custos, e não para verificar se a aplicação funciona'
        ], 'Igual no formato e diferente na escala economiza, mas esconde falhas de concorrência, balanceamento e carga. Funcionar em um servidor não garante funcionar em seis, e o provedor não impede tamanhos diferentes.'),
        mcq('q3', 'A equipe precisa de dados para testar a tela de cadastro de clientes. Qual é a melhor prática?', 'c', [
          'Copiar a base inteira de produção, porque é a única forma de simular o uso real',
          'Copiar a produção e apagar só o e-mail, mantendo nome e documento para parecer realista',
          'Gerar dados fictícios ou anonimizados com o mesmo formato, sem expor pessoas reais',
          'Pedir a clientes reais que testem usando as contas e os dados pessoais deles'
        ], 'Dados fictícios ou anonimizados preservam o formato e respeitam finalidade e minimização. Copiar a produção, mesmo removendo o e-mail, mantém dados que identificam pessoas, e usar contas de clientes reais expõe esses clientes sem necessidade.'),
        fill('q4', 'Na simulação, o custo por dia é servidores vezes o custo do tamanho. Para o teste (2 servidores pequenos, 10 cada), qual é o resultado?', `print(2 * 10)    # servidores x custo do tamanho pequeno; imprime ___`, ['20'], 'Dois servidores a 10 unidades fictícias por dia dão 20, o valor mostrado para o ambiente de teste.'),
        mcq('q5', 'Qual política de acesso combina melhor com a separação dos ambientes?', 'a', [
          'Acesso amplo à equipe em desenvolvimento e restrito em produção, mudando por processo controlado',
          'Os mesmos poderes administrativos para a equipe nos três ambientes, para agilizar correções',
          'Acesso restrito só no desenvolvimento, já que os dados de teste são fictícios e a produção suporta qualquer coisa',
          'Produção aberta para leitura e escrita a toda a empresa, pois a cota já limita o estrago'
        ], 'Privilégio mínimo cresce em rigor conforme o ambiente se aproxima da produção, e mudanças em produção passam por revisão e registro. Poderes iguais nos três ou produção aberta aumentam a chance de erro e de abuso, e a cota não é controle de acesso.'),
        mcq('q6', 'Por que cada ambiente deve ter os seus próprios segredos (senhas e chaves)?', 'b', [
          'O provedor exige senhas diferentes por região, e cada ambiente ocupa uma região',
          'Um vazamento no desenvolvimento não dá acesso aos dados reais da produção',
          'Senhas repetidas deixam o banco de dados mais lento nos ambientes',
          'A produção usa um formato de senha incompatível com o ambiente de teste'
        ], 'Segredos separados limitam o alcance de um vazamento. Nada disso é regra técnica do provedor: não existe exigência de senhas por região, repetição de senha não afeta velocidade e o formato é o mesmo.'),
        mcq('q7', 'O ambiente de teste fica ligado 24 horas por dia, mas só é usado em horário comercial. Qual medida reduz o gasto sem perder o ambiente?', 'c', [
          'Apagar o ambiente de teste de vez e voltar a testar direto em produção para economizar',
          'Mantê-lo ligado, pois desligar gera uma multa fixa que sai mais cara que o uso contínuo',
          'Desligar ou reduzir os recursos fora do expediente e etiquetar o ambiente para acompanhar o custo',
          'Aumentar o ambiente de teste até o tamanho da produção, para diluir o custo por usuário'
        ], 'Desligar ou reduzir fora do horário diminui a cobrança por tempo e mantém a configuração para a manhã seguinte. Testar em produção cria risco, não existe multa de desligamento nesse cenário e crescer o ambiente só aumenta o gasto.'),
        fill('q8', 'A lista de acesso da produção na simulação é ["operacao"]. A equipe de desenvolvimento está nela? Responda com True ou False.', `print("equipe-dev" in ["operacao"])    # a equipe de dev esta na lista? imprime ___`, ['False'], 'A lista tem só «operacao», então o teste de pertencimento dá False: o desenvolvimento não acessa a produção diretamente.')
      ]
    },
    {
      id: 'ccb-34-configuracao-e-segredos-da-aplicacao',
      title: 'Configuração e segredos da aplicação',
      goal: 'Separar configuração de código, guardar segredos fora do repositório, saber o que fazer quando uma senha vaza e executar uma varredura de segredos fictícios.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Configuração é diferente de código',
            'Configuração são os valores que mudam entre ambientes sem mudar o programa: endereço do banco, modo (teste ou produção), porta, limites. Manter configuração fora do código permite usar o MESMO programa em teste e em produção, mudando só os valores. Há duas formas comuns: variáveis de ambiente (nome=valor entregues ao programa no momento em que ele inicia) e arquivos de configuração (um arquivo lido na partida). Erro comum: escrever os valores diretamente no código e ter de alterar e reimplantar o programa a cada mudança.'
          ),
          sl(
            'Segredos: o que são e onde NÃO ficam',
            'Segredo é um valor que dá acesso a algo: senha de banco, chave de acesso, token. Quem o vê, usa. Segredos NÃO ficam no código, em repositórios de versionamento, em imagens de servidores, em etiquetas, em mensagens de chat nem em registros. Motivo: o código é copiado para muitas máquinas e pessoas, e repositórios guardam o histórico: apagar a linha depois NÃO remove o segredo das versões antigas. Nos exemplos deste curso, segredos são sempre placeholders como <SEGREDO>.'
          ),
          sl(
            'Onde os segredos ficam',
            'Um gerenciador de segredos é um serviço que guarda os valores cifrados, controla quem pode lê-los (privilégio mínimo), registra cada leitura e permite trocá-los sem alterar o código. A aplicação recebe o segredo na hora de iniciar, por variável de ambiente ou lendo do gerenciador. Atenção: variável de ambiente é melhor que código, mas pode aparecer em telas de diagnóstico e registros; por isso nunca imprima as variáveis na saída do programa. Detalhes de produtos variam: consulte a documentação do provedor.'
          ),
          sl(
            'Inseguro e corrigido (ilustrativo, não executado)',
            'O primeiro bloco mostra o erro; o segundo, a correção. Em Python, os.environ["DB_SENHA"] lê a variável de ambiente chamada DB_SENHA. O valor real é injetado no ambiente por quem implanta, não aparece no código. Também convém um arquivo de exemplo com valores falsos (.env.exemplo) no repositório e o arquivo real listado para ser ignorado pelo versionamento.',
            `INSEGURO (ilustrativo)
DB_SENHA = "<SEGREDO-ESCRITO-NO-CODIGO>"

CORRIGIDO (ilustrativo)
import os
DB_SENHA = os.environ["DB_SENHA"]   # valor entregue pelo ambiente

repositorio/.gitignore:
.env`
          ),
          sl(
            'Varredura de segredos (valores fictícios)',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Ferramentas reais de varredura procuram padrões de segredos em arquivos antes de enviá-los. Aqui, a expressão regular (um padrão de texto, re.compile) procura palavras como senha, chave, token ou segredo seguidas de = ou :. O programa lê quatro arquivos de exemplo, imprime o arquivo e a linha, e oculta o valor, para o próprio relatório não vazar o segredo. A linha de lib.py usa os.environ e por isso não é marcada. Todos os valores são fictícios.',
            `import re

arquivos = {
    "app.py": 'DB_SENHA = "senha-de-exemplo-123"\\nPORTA = 8080\\n',
    "config.ini": "modo=producao\\nchave_acesso = EXEMPLO-CHAVE-0000\\n",
    "leia-me.txt": "Use a variavel de ambiente DB_SENHA.\\n",
    "lib.py": 'import os\\nDB_SENHA = os.environ["DB_SENHA"]\\n',
}
padrao = re.compile(r"(senha|chave|token|segredo)\\w*\\s*[=:]\\s*[\\"']?[^\\"'\\s]+", re.I)
for nome, texto in arquivos.items():
    for n, linha in enumerate(texto.splitlines(), 1):
        achou = padrao.search(linha)
        if achou and "os.environ" not in linha:
            print(f"{nome}:{n}: possivel segredo ligado a '{achou.group(1)}' (valor oculto)")
print("varredura concluida")

# ---- saída real (executada) ----
# app.py:1: possivel segredo ligado a 'SENHA' (valor oculto)
# config.ini:2: possivel segredo ligado a 'chave' (valor oculto)
# varredura concluida`
          ),
          sl(
            'Se uma senha vazou: o que fazer',
            'Siga a ordem: 1) REVOGUE ou troque o segredo imediatamente (apagar do código não basta, pois ele pode já ter sido copiado). 2) Crie um novo e atualize a aplicação, de preferência com o gerenciador de segredos. 3) Verifique nos registros se o segredo antigo foi usado por quem não devia. 4) Remova-o do repositório e do histórico, se possível, sabendo que isso é complemento, não substituto da troca. 5) Avise quem precisa saber; se houver dados pessoais envolvidos, siga o procedimento de incidente da organização (a LGPD tem regras de comunicação; consulte orientação jurídica). 6) Descubra por que vazou e previna, por exemplo com varredura antes do envio.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Para que serve manter a configuração fora do código?', 'b', [
          'Dispensar permissões de acesso, porque o ambiente passa a ser confiável',
          'Usar o mesmo programa em teste e em produção, mudando só os valores',
          'Deixar o programa mais rápido, já que ele precisa ler menos linhas na partida',
          'Impedir erros de lógica ao separar as regras do negócio dos valores'
        ], 'Separar configuração permite reaproveitar o mesmo código em ambientes diferentes. Não acelera o programa, não dispensa permissões e não corrige erros de lógica.'),
        mcq('q2', 'Qual lugar é inadequado para guardar a senha de um banco?', 'd', [
          'Uma variável de ambiente entregue na partida do programa',
          'Um serviço que controla e registra quem lê o valor',
          'Um gerenciador de segredos com acesso restrito',
          'O código-fonte enviado ao repositório'
        ], 'O repositório é copiado e mantém histórico, expondo o segredo a muita gente. Os outros três são formas aceitas de entregar o segredo ao programa de forma controlada.'),
        mcq('q3', 'Uma pessoa apagou do código uma senha que já tinha sido enviada ao repositório. O problema está resolvido?', 'd', [
          'Não, mas basta renomear o arquivo para esconder a senha',
          'Sim, pois o código atual não a contém mais',
          'Sim, porque repositórios apagam o histórico sozinhos depois de um tempo',
          'Não: a senha continua no histórico e deve ser trocada'
        ], 'O histórico preserva versões antigas, e a senha pode ter sido copiada; só trocá-la elimina o risco. Renomear o arquivo não remove nada.'),
        fill('q4', 'Complete: valor secreto que dá acesso a algo, como uma senha de banco, é chamado de ___.', `# senha, chave de acesso e token sao tipos de ___`, ['segredo', 'segredos'], 'Segredo é todo valor que concede acesso a um recurso; quem o conhece pode usá-lo.'),
        mcq('q5', 'A varredura encontrou, em um arquivo, a linha chave_acesso = EXEMPLO-CHAVE-0000. O que fazer em um caso real?', 'a', [
          'Remover a linha do arquivo, trocar a chave e passar a lê-la do ambiente ou de um gerenciador',
          'Comentar a linha com um sinal de # para o programa não usar a chave',
          'Encurtar a chave para que ela pareça menos sensível aos olhos de quem lê',
          'Mover a linha para outro arquivo do mesmo repositório, menos visível'
        ], 'Segredo exposto exige troca e novo local de entrega. Comentar, mover no repositório ou encurtar mantém o valor acessível ou o enfraquece.'),
        mcq('q6', 'Por que o relatório da varredura oculta os valores encontrados?', 'c', [
          'Porque ocultar os valores impede que eles existam nos arquivos',
          'Para que o programa rode mais rápido ao imprimir menos texto na saída',
          'Para o relatório não virar outro lugar onde o segredo vaza',
          'Porque a expressão regular não consegue ler os valores dos arquivos'
        ], 'Mostrar o valor criaria nova cópia do segredo em telas e registros. A ocultação não afeta velocidade nem a existência dos valores, e a expressão consegue capturá-los.'),
        mcq('q7', 'Quais passos de resposta a um vazamento aparecem na ordem mais adequada?', 'b', [
          'Mudar o nome da conta e manter a mesma senha por conveniência',
          'Revogar, criar outro segredo, conferir o uso nos registros, corrigir a origem e avisar quem precisa',
          'Aguardar para ver se alguém usa a senha antes de decidir o que fazer',
          'Remover a mensagem onde ela apareceu e seguir usando a mesma senha'
        ], 'Revogar primeiro corta o acesso; depois se cria outro, verifica o uso e previne. Esperar ou só apagar a mensagem deixa a senha válida.'),
        fill('q8', 'Complete: variável de ambiente é um par nome=valor entregue ao programa quando ele ___.', `# variavel de ambiente: entregue quando o programa ___`, ['inicia', 'começa', 'comeca', 'parte', 'arranca', 'é iniciado', 'e iniciado', 'inicializa'], 'Variáveis de ambiente são entregues na partida do programa, mantendo valores como senhas fora do código.')
      ]
    },
    {
      id: 'ccb-44-como-o-codigo-chega-a-nuvem-visao-de-implantacao',
      title: 'Como o código chega à nuvem (implantação)',
      goal: 'Comparar publicar à mão, por script e por pipeline automatizado, entender pacotes e versões, repetibilidade e por que automatizar, simulando um pipeline com falha.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Publicar à mão',
            'IMPLANTAÇÃO (em inglês, deploy) é colocar uma versão do software para rodar em um ambiente. O jeito mais primitivo é à MÃO: alguém copia os arquivos para o servidor, entra nele, reinicia o programa e confere se funcionou. No primeiro dia isso parece rápido, mas tem problemas sérios. Depende da memória da pessoa (um passo esquecido gera um defeito difícil de achar), não deixa registro de quem fez o quê e quando, ninguém consegue repetir exatamente igual na semana seguinte, e se aquela pessoa sair de férias, ninguém sabe fazer. Imagine montar um móvel sem manual, de memória, toda vez. A palavra-chave que falta é REPETIBILIDADE: o mesmo procedimento, o mesmo resultado, sempre que for executado. Este assunto liga-se a «Ambientes: desenvolvimento, teste e produção»: o mesmo procedimento deve publicar nos três.'
          ),
          sl(
            'Script e pipeline',
            'O primeiro passo para melhorar é o SCRIPT: uma sequência de comandos salva em um arquivo, que qualquer pessoa executa igual. Resolve o esquecimento, mas ainda roda na máquina de alguém, não obriga a rodar os testes e não registra quem publicou. O passo seguinte é o PIPELINE (esteira) automatizado: um sistema que, a cada mudança no código, executa etapas encadeadas sozinho em uma máquina própria. Um pipeline típico tem: baixar o código, rodar os testes, empacotar e publicar. A regra de ouro é que ele PARA NA PRIMEIRA FALHA: se os testes falham, não se empacota nem se publica. Cada execução fica registrada (quem, quando, resultado). Um pipeline pode publicar primeiro no teste e, só após aprovação, na produção. Um pipeline, porém, é tão bom quanto os testes que roda: ele evita publicar o que foi reprovado, não garante que não haja defeitos que os testes não cobrem.'
          ),
          sl(
            'Empacotar e versionar',
            'Para publicar, a aplicação vira um PACOTE (também chamado de artefato): um arquivo único e pronto com o programa e suas dependências, como um arquivo compactado ou uma imagem de contêiner (veja «Contêineres na nuvem (visão)»). Cada pacote recebe uma VERSÃO, um número ou identificador, como 1.2, para saber exatamente o que está rodando onde. Duas boas práticas. Primeira: construa o pacote UMA vez e promova o MESMO pacote do teste para a produção; recompilar a cada ambiente cria risco de o que foi testado não ser o que foi publicado. Segunda: o pacote não contém segredos (senhas e chaves entram pela configuração de cada ambiente, como em «Configuração e segredos da aplicação»). Ter versões guardadas também permite REVERTER: voltar à versão anterior publicando de novo o pacote antigo. Quem entrega a infraestrutura também por código encontra o assunto no curso de Infraestrutura como Código.'
          ),
          sl(
            'Simulação: um pipeline simples',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo; ferramentas reais de pipeline usam arquivos de configuração próprios. Linha a linha: a função etapa_testes devolve False para a versão 1.1, como se um teste dela falhasse; pipeline monta uma lista de etapas, cada uma com nome e uma pequena função (lambda) que devolve verdadeiro ou falso; o laço executa as etapas em ordem e, ao encontrar uma que devolve falso, imprime FALHOU, interrompe (return False) e não executa as seguintes; se todas passam, imprime que a versão foi publicada. Fora da função, a variável producao guarda a versão em produção e só muda quando o pipeline termina com sucesso.',
            `def etapa_testes(versao):
    return versao != "1.1"          # a versao 1.1 tem um teste que falha

def pipeline(versao):
    etapas = [
        ("baixar o codigo", lambda: True),
        ("rodar os testes", lambda: etapa_testes(versao)),
        ("empacotar", lambda: True),
        ("publicar no ambiente", lambda: True),
    ]
    for nome, acao in etapas:
        if not acao():
            print("  [FALHOU]", nome, "-> pipeline interrompido")
            return False
        print("  [ok]", nome)
    print("  versao", versao, "publicada")
    return True

producao = "1.0"
for nova in ["1.1", "1.2"]:
    print("tentando", nova)
    if pipeline(nova):
        producao = nova
    print("em producao agora:", producao)

# saída real (executado de verdade):
# tentando 1.1
#   [ok] baixar o codigo
#   [FALHOU] rodar os testes -> pipeline interrompido
# em producao agora: 1.0
# tentando 1.2
#   [ok] baixar o codigo
#   [ok] rodar os testes
#   [ok] empacotar
#   [ok] publicar no ambiente
#   versao 1.2 publicada
# em producao agora: 1.2`
          ),
          sl(
            'Lendo a saída',
            'Na tentativa da versão 1.1, o código foi baixado, mas os testes falharam: o pipeline parou, não empacotou nem publicou, e a produção continuou na versão 1.0. É exatamente a proteção desejada: um defeito detectado antes de chegar aos usuários. Na tentativa da versão 1.2, as quatro etapas passaram, a versão foi publicada e a produção passou a ser a 1.2. Compare com o jeito manual: alguém poderia ter pulado os testes «só desta vez» e colocado a 1.1 em produção. Ao automatizar, a verificação deixa de ser opcional. Uma ressalva importante: esta é uma simulação com etapas de mentira, e nada foi realmente publicado.'
          ),
          sl(
            'Por que automatizar, e com que cuidados',
            'Benefícios de um pipeline: repetibilidade (mesmo resultado a cada execução), menos erro humano, publicações pequenas e frequentes (que são mais fáceis de entender e de reverter), registro de cada publicação (útil para auditoria e para descobrir o que mudou antes de um problema) e liberação da equipe para trabalho melhor. Cuidados de segurança, porque o pipeline é um alvo valioso: a credencial dele é um SEGREDO, guardada fora do repositório, com privilégio mínimo (só o que precisa para publicar, onde precisa); a publicação em produção deve exigir revisão e aprovação; e os registros do pipeline não devem imprimir segredos nem dados pessoais. Quando não vale a pena? Para algo que se publica uma vez e nunca mais muda, o esforço pode não compensar; para qualquer coisa que muda com frequência, compensa.'
          ),
          sl(
            'Ilustrativo: como um pipeline costuma ser descrito',
            'Ferramentas reais de pipeline leem um arquivo de configuração que lista as etapas, normalmente em um formato de texto como YAML. O trecho abaixo é ILUSTRATIVO, NÃO EXECUTADO AQUI: a sintaxe e os nomes mudam bastante entre ferramentas e versões, então confira a documentação da ferramenta em uso. A ideia a reter é a mesma da simulação: etapas em ordem, parada na primeira falha, publicação em produção só depois de aprovação, e segredos vindo do cofre da ferramenta, nunca escritos no arquivo.',
            `# ILUSTRATIVO, NAO EXECUTADO AQUI (sintaxe generica, varia por ferramenta)
etapas:
  - baixar_codigo
  - rodar_testes
  - empacotar           # gera o pacote versao 1.2
  - publicar_em_teste
  - aprovacao_manual    # alguem revisa antes de seguir
  - publicar_em_producao
segredos:
  - <SEGREDO-DO-COFRE>  # referencia ao cofre, nunca o valor`
          )
        ]
      },
      questions: [
        mcq('q1', 'Um administrador publica a aplicação copiando arquivos à mão. Em uma semana ele esquece de reiniciar o programa, e a versão antiga continua rodando. Qual conceito faltou?', 'a', [
          'Repetibilidade: o resultado dependia da memória de quem executa',
          'Escalabilidade: o provedor deveria ter criado outro servidor com a versão nova',
          'Durabilidade: os arquivos novos se perderam porque o disco não tinha cópias',
          'Criptografia: os arquivos foram bloqueados porque não estavam cifrados em trânsito'
        ], 'Um procedimento manual varia a cada execução, e a repetibilidade é justamente o que script e pipeline trazem. Escalabilidade, durabilidade e criptografia não têm relação com um passo esquecido.'),
        mcq('q2', 'Em um pipeline com as etapas baixar, testar, empacotar e publicar, os testes falham. O que acontece?', 'd', [
          'Ele continua e publica a nova versão, avisando depois que houve testes falhando na etapa anterior',
          'Ele pula os testes que falharam e empacota só as partes que passaram, publicando uma versão incompleta',
          'Ele publica a versão em teste, mas não em produção, e apaga a versão anterior do pacote',
          'Para na etapa de testes, não empacota nem publica, e a produção continua com a versão anterior'
        ], 'Pipelines param na primeira falha e protegem a produção de versões reprovadas. Seguir adiante ou publicar parcialmente derrotaria a função dos testes, e apagar a versão anterior impediria reverter.'),
        mcq('q3', 'Por que promover o mesmo pacote (versão 1.2) do teste para a produção, em vez de recompilar para a produção?', 'b', [
          'O provedor proíbe que a mesma aplicação seja compilada mais de uma vez por mês',
          'Garante que o que foi testado é exatamente o que vai rodar em produção',
          'A produção só aceita pacotes menores do que os usados no ambiente de teste',
          'O número da versão muda sozinho ao trocar de ambiente, então é preciso copiar'
        ], 'Recompilar abre espaço para diferenças entre o testado e o publicado, e o mesmo pacote elimina esse risco. As outras alternativas inventam regras de provedor, de tamanho e de versão que não existem.'),
        fill('q4', 'A versão 1.1 falhou nos testes e não foi publicada. Qual versão está em produção ao final?', `producao = "1.0"
testes_ok = False       # a versao 1.1 falhou nos testes
if testes_ok:
    producao = "1.1"
print(producao)         # imprime ___`, ['1.0'], 'Como testes_ok é falso, a atribuição não acontece e a produção continua em 1.0, como na saída da simulação.'),
        mcq('q5', 'Como deve ser tratada a credencial que o pipeline usa para publicar na nuvem?', 'c', [
          'Como uma conta de administrador total, para o pipeline nunca falhar por falta de permissão',
          'Como um valor escrito no arquivo do pipeline, versionado junto do código para facilitar',
          'Como segredo guardado fora do repositório, com privilégio mínimo só para publicar',
          'Como a credencial pessoal de quem configurou o pipeline, para facilitar a auditoria'
        ], 'Credenciais de pipeline têm alto valor e devem seguir privilégio mínimo e ficar em cofre. Administrador total amplia o estrago, no repositório elas vazam com o código e a credencial pessoal mistura ações da pessoa com as da automação.'),
        mcq('q6', 'Qual afirmação descreve melhor a diferença entre um script de implantação e um pipeline?', 'd', [
          'O script serve só para ambientes de teste, e o pipeline é uma ferramenta exclusiva da produção',
          'O pipeline dispensa testes, pois o script já contém as verificações de qualidade necessárias',
          'O script usa uma API de provedor, e o pipeline é o nome do procedimento de copiar arquivos à mão',
          'O script é rodado por alguém; o pipeline roda sozinho a cada mudança e registra o resultado'
        ], 'O ganho do pipeline está na automação, no encadeamento com parada em falha e no registro. Os dois podem atuar em qualquer ambiente, o pipeline pode incluir testes e nenhum dos dois é por definição manual.'),
        mcq('q7', 'Em qual situação um pipeline automatizado traz mais benefício?', 'b', [
          'Quando a equipe quer pular os testes para publicar com mais velocidade',
          'Quando há publicações frequentes que precisam ser iguais, rastreáveis e reversíveis',
          'Quando a aplicação será publicada uma única vez e não será mais alterada',
          'Quando cada pessoa precisa de acesso direto aos servidores de produção'
        ], 'A automação compensa quando se repete o procedimento com frequência e é preciso registro e reversão. Pular testes derrota o objetivo, algo publicado uma vez quase não aproveita o esforço e acesso direto de todos vai contra a ideia de processo controlado.'),
        fill('q8', 'Na simulação, qual etapa vem logo depois de «rodar os testes» e antes de «publicar no ambiente»?', `etapas = ["baixar o codigo", "rodar os testes", "___", "publicar no ambiente"]`, ['empacotar'], 'Depois de testar, a aplicação é empacotada, gerando o pacote versionado que será publicado.')
      ]
    },
    {
      id: 'ccb-35-atualizando-sem-parar-o-servico',
      title: 'Atualizando sem parar o serviço',
      goal: 'Entender atualização gradual de servidores, verificação de saúde e reversão, e simular uma atualização boa e uma com defeito.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O problema',
            'Todo software precisa de atualizações: novas funções, correções, atualizações de segurança. A forma mais simples é desligar tudo, trocar a versão e ligar de novo, mas isso gera uma janela em que o serviço fica fora do ar. Se o site é usado o tempo todo, isso é inaceitável. A solução é aproveitar que você já tem VÁRIOS servidores atrás de um balanceador (veja a lição «Sua primeira aplicação: uma arquitetura simples»): dá para trocar um de cada vez enquanto os outros atendem.'
          ),
          sl(
            'Atualização gradual (rolling update)',
            'Atualização gradual troca a versão aos poucos: 1) o balanceador deixa de mandar visitantes ao servidor 1; 2) o servidor 1 recebe a versão nova; 3) uma verificação confirma que ele responde direito; 4) ele volta a receber visitantes; 5) repete-se com o servidor 2, e assim por diante. Em todo momento há servidores atendendo. O custo: durante a troca existem duas versões rodando ao mesmo tempo, então a nova versão precisa ser compatível com os dados e com a versão antiga. Existem outras estratégias (como manter dois ambientes completos e trocar o tráfego de uma vez); o princípio de reduzir risco é o mesmo.'
          ),
          sl(
            'Verificação de saúde e reversão',
            'Verificação de saúde (health check) é uma pergunta automática ao servidor: "você está bem?" (por exemplo, pedir uma página simples e esperar uma resposta correta em poucos segundos). Se falhar, o balanceador não envia visitantes a ele. Reversão (rollback) é voltar à versão anterior quando algo dá errado. Para reverter rápido, mantenha a versão antiga disponível e defina um critério claro: "se a verificação falhar em um servidor, pare e volte". Erro comum: avançar para os outros servidores sem olhar o resultado do primeiro.'
          ),
          sl(
            'Simulação de atualização',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A função atualizar guarda uma cópia do estado antigo (antigos = dict(servidores)) e percorre os servidores um a um, trocando a versão. A linha saudavel faz de conta que, na versão defeituosa, o servidor s2 falha na verificação. Se uma verificação falha, o programa devolve o estado antigo, revertendo tudo, e conta quantos servidores chegaram a rodar o defeito. Repare que a atualização com defeito parou no segundo servidor e a maioria nunca viu a versão ruim.',
            `def atualizar(versao_nova, defeituosa):
    servidores = {"s1": "v1", "s2": "v1", "s3": "v1", "s4": "v1"}
    antigos = dict(servidores)
    for nome in servidores:
        servidores[nome] = versao_nova
        saudavel = not (defeituosa and nome == "s2")
        print(f"  {nome} -> {versao_nova}, verificacao: {'ok' if saudavel else 'FALHOU'}")
        if not saudavel:
            expostos = sum(1 for v in servidores.values() if v == versao_nova)
            print("  revertendo para a versao anterior")
            return antigos, expostos
    return servidores, 0

print("== atualizacao boa ==")
final, _ = atualizar("v2", defeituosa=False)
print("final:", final)
print("== atualizacao com defeito ==")
final, expostos = atualizar("v3", defeituosa=True)
print("final:", final)
print("servidores que rodaram a versao defeituosa:", expostos, "de 4")

# ---- saída real (executada) ----
# == atualizacao boa ==
#   s1 -> v2, verificacao: ok
#   s2 -> v2, verificacao: ok
#   s3 -> v2, verificacao: ok
#   s4 -> v2, verificacao: ok
# final: {'s1': 'v2', 's2': 'v2', 's3': 'v2', 's4': 'v2'}
# == atualizacao com defeito ==
#   s1 -> v3, verificacao: ok
#   s2 -> v3, verificacao: FALHOU
#   revertendo para a versao anterior
# final: {'s1': 'v1', 's2': 'v1', 's3': 'v1', 's4': 'v1'}
# servidores que rodaram a versao defeituosa: 2 de 4`
          ),
          sl(
            'Cuidados que a simulação não mostra',
            'Compatibilidade do banco: mudar a estrutura de dados junto com o programa exige que as duas versões consigam conviver durante a troca; planeje mudanças em etapas. Conexões em andamento: ao tirar um servidor de circulação, deixe terminar as requisições em curso. Testar antes: ambiente de teste parecido com a produção. Janela e comunicação: avise a equipe e acompanhe os gráficos durante a troca. Atualizações de segurança também devem seguir esse processo, mas com prioridade, pois a falha conhecida é uma porta aberta.'
          ),
          sl(
            'Resumo',
            'Atualizar sem parar depende de redundância (mais de um servidor), de balanceador que respeita a verificação de saúde, de avanço gradual com checagem a cada passo e de um plano de reversão ensaiado. A atualização com defeito da simulação afetou 2 de 4 servidores e acabou revertida: o dano foi limitado porque se avançou aos poucos. Quanto menor o passo, menor o estrago possível, e maior o tempo total da atualização: é um equilíbrio.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a vantagem da atualização gradual sobre desligar tudo e trocar a versão?', 'c', [
          'Dispensa os testes antes da atualização, pois cada servidor é verificado depois da troca',
          'Termina em menos tempo do que desligar tudo e trocar, pois não há etapas de verificação',
          'O serviço continua atendendo, pois sempre há servidores ativos durante a troca',
          'Impede que uma versão com defeito chegue a algum servidor da produção'
        ], 'Trocar um servidor por vez mantém os demais atendendo. Não é necessariamente mais rápida, não dispensa testes e não impede todos os defeitos, apenas limita seu alcance.'),
        mcq('q2', 'O que é uma verificação de saúde (health check)?', 'd', [
          'Um relatório mensal de custos do servidor, enviado à equipe responsável',
          'Um limite de gasto mensal por servidor',
          'Um backup do servidor, feito antes da atualização, para permitir a reversão',
          'Uma pergunta automática que confirma se o servidor responde corretamente'
        ], 'A verificação de saúde testa a resposta do servidor; o balanceador usa o resultado para decidir se manda tráfego. As demais opções não descrevem esse mecanismo.'),
        mcq('q3', 'Durante uma atualização gradual de 4 servidores, o segundo falha na verificação. O que é mais adequado?', 'b', [
          'Ignorar a falha, pois só um servidor foi afetado',
          'Parar, reverter e investigar antes de continuar',
          'Continuar nos servidores 3 e 4 para terminar logo',
          'Desligar o balanceador até o defeito sumir'
        ], 'Um sinal de falha é motivo para parar e voltar atrás, limitando o dano. Avançar espalha o defeito e ignorar põe usuários em risco.'),
        fill('q4', 'Complete: voltar à versão anterior quando algo dá errado chama-se ___.', `# voltar a versao anterior = ___`, ['reversão', 'reversao', 'rollback'], 'Reversão (rollback) restaura a versão anterior para encerrar o impacto de uma atualização defeituosa.'),
        mcq('q5', 'Na simulação, a versão v3 falhou em s2 e 2 de 4 servidores chegaram a rodá-la. Se a atualização fosse de uma vez nos 4, quantos rodariam o defeito?', 'a', [
          '4, porque todos receberiam a versão ao mesmo tempo',
          '0, porque o defeito seria detectado antes de começar',
          '1, porque o balanceador escolheria só um',
          '2, porque o número de servidores defeituosos é fixo'
        ], 'Atualizar tudo junto expõe todos ao defeito. A abordagem gradual limitou a exposição a 2 e permitiu a reversão.'),
        mcq('q6', 'Qual é um cuidado especial com mudanças na estrutura do banco durante uma atualização gradual?', 'a', [
          'As versões antiga e nova convivem durante a troca, então precisam ser compatíveis com os dados',
          'Só a versão nova pode acessar o banco durante a troca, bloqueando a antiga',
          'O banco é atualizado sozinho, sem nenhum planejamento e sem risco para as versões',
          'O banco deve ser apagado e recriado para receber a nova versão do programa'
        ], 'Como duas versões rodam ao mesmo tempo, a estrutura de dados precisa servir às duas ou ser mudada em etapas. Apagar o banco ou bloquear a versão antiga contradiz a ideia de não parar.'),
        mcq('q7', 'Por que atualizações de segurança também devem usar um processo gradual com verificação?', 'c', [
          'Porque o provedor não permite atualizar de outro modo nos serviços gerenciados',
          'Porque atualizações de segurança nunca causam erros nem exigem verificação',
          'Para corrigir a falha sem criar novo problema de disponibilidade',
          'Para evitar que haja necessidade de reversão em qualquer situação'
        ], 'O processo cuidadoso protege contra o risco da própria atualização, mantendo o serviço no ar. Elas podem causar erros, não é o provedor que impõe esse método e a reversão continua sendo necessária.'),
        fill('q8', 'Complete: a atualização que troca um servidor por vez é chamada de atualização ___.', `# troca um servidor de cada vez = atualizacao ___`, ['gradual', 'rolling', 'incremental'], 'Atualização gradual (rolling update) troca os servidores aos poucos, mantendo o serviço disponível.')
      ]
    },
    {
      id: 'ccb-36-desempenho-latencia-e-vazao',
      title: 'Desempenho: latência e vazão',
      goal: 'Diferenciar latência de vazão, entender o que torna um serviço lento e como cache e proximidade ajudam, com cálculos executados.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Duas medidas diferentes',
            'Latência é o TEMPO de espera para uma resposta começar a chegar (por exemplo, 20 milissegundos; 1 ms é um milésimo de segundo). Vazão (ou largura de banda) é a QUANTIDADE de dados que passa por unidade de tempo (por exemplo, 100 Mb/s, megabits por segundo). Analogia com uma estrada: a latência é o tempo da viagem de um carro; a vazão é quantos carros por hora cabem na estrada. Uma estrada larga (alta vazão) pode ainda ser longa (alta latência). Não confunda as duas: melhorar uma não melhora a outra.'
          ),
          sl(
            'Qual importa em cada caso',
            'Para respostas pequenas e muitas (abrir uma página, consultar um dado), o que pesa é a latência: cada ida e volta tem um custo fixo de espera. Para transferências grandes (baixar um arquivo de 500 MB, copiar um backup), o que pesa é a vazão: o tempo é dominado pela quantidade de dados dividida pela velocidade. A fórmula usada na simulação é: tempo = latência + (tamanho em megabits / vazão). Para converter megabytes (MB) em megabits (Mb) multiplica-se por 8.'
          ),
          sl(
            'O que deixa um serviço lento',
            'Distância física: dados viajam em velocidade limitada, então usuários longe do servidor esperam mais. Muitas chamadas em sequência: se uma página faz 5 chamadas, uma depois da outra, a latência se soma 5 vezes. Banco de dados lento: consultas pesadas ou sem os índices (atalhos de busca). Servidor sobrecarregado: sem capacidade suficiente, os pedidos entram em fila (volte à lição sobre escalabilidade). Arquivos grandes demais. Rede congestionada. Antes de otimizar, MEÇA para descobrir qual é o gargalo (a etapa que mais limita o conjunto).'
          ),
          sl(
            'Cache e proximidade',
            'Cache é guardar o resultado de uma consulta em um lugar rápido, para não refazer o trabalho lento a cada pedido; funciona porque muitos pedidos se repetem. A taxa de acerto é a fração de pedidos atendidos pelo cache. Proximidade: colocar o serviço em uma região perto dos usuários, ou usar uma rede de entrega de conteúdo (CDN), que guarda cópias de arquivos em vários lugares próximos aos visitantes. Cuidado: cache pode servir dados desatualizados, então defina por quanto tempo uma cópia é válida; e nunca guarde em cache compartilhado dados pessoais de um usuário que outro possa receber.'
          ),
          sl(
            'Cálculo executado',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A função tempo_total aplica a fórmula: latência convertida de ms para s (divide por 1000) mais tamanho x 8 dividido pela vazão. Os dois laços comparam arquivo pequeno e grande com latência baixa e alta. A média com cache é a média ponderada: 90% dos pedidos custam 1 ms e 10% custam 50 ms. Por fim, 5 chamadas em sequência multiplicam o tempo de ida e volta. Os números são fictícios, só comparam ordens de grandeza.',
            `def tempo_total(tamanho_mb, vazao_mbps, latencia_ms):
    return latencia_ms / 1000 + (tamanho_mb * 8) / vazao_mbps

print("vazao de 100 Mb/s; arquivo pequeno (0.1 MB) e grande (500 MB)")
for lat in (20, 200):
    p = tempo_total(0.1, 100, lat)
    g = tempo_total(500, 100, lat)
    print(f"  latencia {lat:3d} ms: pequeno {p:6.3f} s | grande {g:6.2f} s")

# cache acerta em 90% dos pedidos (1 ms); nos outros 10% vai ao banco (50 ms)
acertos = 0.90
media = acertos * 1 + (1 - acertos) * 50
print(f"tempo medio com cache: {media:.1f} ms; sem cache: 50.0 ms")

# pagina que faz 5 chamadas em sequencia: ida e volta de 100 ms (longe) ou 10 ms (perto)
print("5 chamadas em sequencia: longe", 5 * 100, "ms | perto", 5 * 10, "ms")

# ---- saída real (executada) ----
# vazao de 100 Mb/s; arquivo pequeno (0.1 MB) e grande (500 MB)
#   latencia  20 ms: pequeno  0.028 s | grande  40.02 s
#   latencia 200 ms: pequeno  0.208 s | grande  40.20 s
# tempo medio com cache: 5.9 ms; sem cache: 50.0 ms
# 5 chamadas em sequencia: longe 500 ms | perto 50 ms`
          ),
          sl(
            'Como interpretar',
            'Arquivo pequeno: com latência de 200 ms o tempo foi 0,208 s contra 0,028 s com 20 ms; a latência dominou. Arquivo grande: 40,02 s contra 40,20 s; praticamente igual, pois a vazão dominou, e aumentar a vazão ajudaria mais. O cache baixou o tempo médio de 50 ms para 5,9 ms. E estar perto reduziu 500 ms para 50 ms em chamadas em sequência. Moral: diagnostique primeiro (latência ou vazão?) e depois escolha a ferramenta.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que é latência?', 'a', [
          'O tempo de espera até a resposta começar a chegar',
          'O número de servidores ligados',
          'O preço cobrado por GB transferido',
          'A quantidade de dados que cabe por segundo no canal'
        ], 'Latência é tempo de espera. A quantidade por segundo é a vazão; servidores e preço são outros assuntos.'),
        mcq('q2', 'Qual situação é dominada pela vazão?', 'd', [
          'Verificar se um servidor responde',
          'Consultar um único registro pequeno',
          'Carregar uma resposta de poucos bytes',
          'Baixar um arquivo de 500 MB'
        ], 'Em transferências grandes, o tempo é dominado pela quantidade de dados dividida pela velocidade. Nas outras, o custo fixo de ida e volta (latência) pesa mais.'),
        mcq('q3', 'Usando tempo = latência + megabits/vazão, com vazão 100 Mb/s: um arquivo de 25 MB (200 Mb) com latência de 50 ms leva quanto tempo?', 'd', [
          '2,50 s',
          '0,25 s',
          '4,05 s',
          '2,05 s'
        ], '25 MB x 8 = 200 Mb; 200/100 = 2 s; mais 0,05 s de latência = 2,05 s. As outras respostas esquecem a conversão ou erram a soma.'),
        fill('q4', 'Complete: guardar o resultado de uma consulta em um lugar rápido, para não refazê-la, é o ___.', `# guardar resultados para reaproveitar = ___`, ['cache'], 'Cache reaproveita resultados já obtidos, reduzindo o tempo das consultas repetidas.'),
        mcq('q5', 'Uma página faz 5 chamadas em sequência, cada ida e volta leva 100 ms. Qual o tempo gasto só com a espera das chamadas?', 'c', [
          '100 ms',
          '5 ms',
          '500 ms',
          '50 ms'
        ], 'Em sequência, as esperas se somam: 5 x 100 = 500 ms. Fazer as chamadas ao mesmo tempo, ou aproximar o servidor, reduziria o total.'),
        mcq('q6', 'Um serviço tem 80% de acertos de cache a 2 ms e 20% de falhas a 100 ms. Qual é o tempo médio?', 'b', [
          '2,0 ms',
          '21,6 ms',
          '51,0 ms',
          '100,0 ms'
        ], '0,8 x 2 + 0,2 x 100 = 1,6 + 20 = 21,6 ms. As demais ignoram a ponderação pelas frações.'),
        mcq('q7', 'Antes de otimizar um serviço lento, qual é a atitude mais adequada?', 'b', [
          'Adicionar mais servidores de imediato, na esperança de reduzir a espera',
          'Medir para achar o gargalo e só então escolher a solução',
          'Apagar o cache para que os dados fiquem atualizados e a resposta mais rápida',
          'Aumentar a vazão, já que a lentidão é sempre falta de banda'
        ], 'Sem medir, é fácil gastar em algo que não era o problema. Lentidão pode ser latência, banco, fila ou outra causa, não só falta de banda.'),
        fill('q8', 'Complete: a quantidade de dados que passa por unidade de tempo chama-se ___.', `# quantidade de dados por segundo = ___`, ['vazão', 'vazao', 'largura de banda', 'banda'], 'Vazão (largura de banda) mede quanto dado passa por segundo, diferente da latência, que mede espera.')
      ]
    },
    {
      id: 'ccb-37-privacidade-lgpd-e-local-dos-dados',
      title: 'Privacidade, LGPD e local dos dados',
      goal: 'Reconhecer dado pessoal, entender minimização, controle de acesso, registros e a importância de onde os dados ficam, em visão geral e com mascaramento de dados fictícios.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Dado pessoal',
            'Dado pessoal é toda informação relacionada a uma pessoa identificada ou que pode ser identificada: nome, CPF, e-mail, telefone, endereço, localização, um número de conta, até um identificador de dispositivo quando permite chegar à pessoa. Há ainda categorias mais sensíveis (como saúde), que exigem cuidado maior. Aviso: esta lição é uma visão geral educacional e NÃO substitui orientação jurídica; a lei e sua aplicação ao seu caso precisam ser avaliadas por profissional habilitado. Todos os dados dos exemplos são fictícios.'
          ),
          sl(
            'LGPD em visão geral',
            'A Lei Geral de Proteção de Dados (Lei 13.709/2018) é a lei brasileira sobre o tratamento de dados pessoais. Ideias centrais: finalidade (usar o dado para um propósito claro e informado), necessidade ou minimização (coletar só o que precisa), segurança (proteger com medidas adequadas) e transparência. Dois papéis: o controlador decide por que e como os dados são tratados; o operador trata os dados em nome do controlador. Em muitos casos, quem contrata um serviço de nuvem é o controlador, e o provedor atua como operador, mas isso depende do contrato e da situação: consulte a documentação e o jurídico.'
          ),
          sl(
            'Onde ficam os dados',
            'Na nuvem, seus dados ficam fisicamente em datacenters de uma região escolhida. Isso importa porque: a legislação do país onde estão pode se aplicar; a LGPD tem regras para transferência internacional de dados; contratos e clientes podem exigir que os dados fiquem em certa região. Por isso, escolha a região de forma consciente (veja a lição sobre regiões), confira se réplicas e backups também respeitam essa escolha e leia no contrato onde o provedor poderá processar e guardar os dados. Residência dos dados é o nome dado à exigência de manter os dados em um local definido.'
          ),
          sl(
            'Minimização, acesso e registros',
            'Minimização: não colete nem copie o que não precisa; um relatório de cidades não precisa de CPF. Dados que você não tem não podem vazar. Acesso: aplique privilégio mínimo, ative segundo fator e revise quem acessa. Criptografia: em repouso e em trânsito (visões iniciais já vistas no curso). Registros: úteis para auditoria, mas podem conter dados pessoais; registre identificadores e ações, e mascare o que for sensível. Retenção: apague dados, cópias e registros quando a finalidade acabar, respeitando prazos legais. Teste e desenvolvimento: use dados fictícios, não cópias de produção.'
          ),
          sl(
            'Mascarando dados fictícios',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Mascarar é esconder parte do dado, mantendo o que basta para o propósito. A função mascarar_cpf devolve asteriscos mais os dois últimos dígitos (cpf[-2:] pega os 2 últimos caracteres); mascarar_email separa o texto em usuário e domínio com split("@") e mantém só a primeira letra. A função para_log mostra o que um registro precisa: valores mascarados, sem nome. O relatório recebe só a cidade, aplicando a minimização. Os dados são fictícios (000.000.000-00 não é um CPF real).',
            `clientes = [
    {"nome": "Maria Exemplo", "cpf": "000.000.000-00", "email": "maria@example.com", "cidade": "Cidade A"},
    {"nome": "Joao Exemplo", "cpf": "111.111.111-11", "email": "joao@example.com", "cidade": "Cidade B"},
]

def mascarar_cpf(cpf):
    return "***.***.***-" + cpf[-2:]

def mascarar_email(email):
    usuario, dominio = email.split("@")
    return usuario[0] + "***@" + dominio

def para_log(c):
    # minimizacao: o registro NAO precisa de nome nem de CPF completos
    return {"cpf": mascarar_cpf(c["cpf"]), "email": mascarar_email(c["email"])}

for c in clientes:
    print(para_log(c))

campos_do_relatorio = ["cidade"]
print([{k: c[k] for k in campos_do_relatorio} for c in clientes])

# ---- saída real (executada) ----
# {'cpf': '***.***.***-00', 'email': 'm***@example.com'}
# {'cpf': '***.***.***-11', 'email': 'j***@example.com'}
# [{'cidade': 'Cidade A'}, {'cidade': 'Cidade B'}]`
          ),
          sl(
            'Resumo e cuidados',
            'Reconheça o dado pessoal; colete só o necessário; proteja com acesso mínimo, segundo fator e criptografia; mascare nos registros e relatórios; escolha a região com consciência e leia o contrato; apague quando a finalidade acabar. Erros comuns: copiar a base de produção para testes, deixar dados pessoais em registros de erro, achar que "está na nuvem, então o provedor responde por tudo". Normas e certificações (como ISO/IEC 27001 e SOC 2) são referências de controles de segurança; não garantem, por si, que o seu uso esteja em conformidade.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual dos itens abaixo é um dado pessoal?', 'b', [
          'O número de servidores de uma conta de nuvem, que muda a cada mês',
          'Um e-mail de cliente fictício, como usuario@example.com, que permite identificar uma pessoa',
          'A cor do tema do painel de administração usado pela equipe técnica',
          'O nome interno de um depósito de arquivos usado pela aplicação'
        ], 'Um e-mail identifica ou pode identificar uma pessoa. Os outros itens descrevem recursos ou preferências sem ligação com uma pessoa.'),
        mcq('q2', 'Na LGPD, qual papel decide por que e como os dados pessoais serão tratados?', 'c', [
          'Auditor interno',
          'Administrador de rede',
          'Controlador',
          'Operador'
        ], 'O controlador toma as decisões sobre finalidade e meios; o operador trata os dados em nome dele. Auditor interno e administrador de rede são funções da organização, não os papéis definidos pela lei nesta visão geral.'),
        mcq('q3', 'Uma equipe quer um relatório de vendas por cidade. Segundo a minimização, quais campos enviar ao relatório?', 'd', [
          'Os campos do cadastro inteiro, para uso futuro em outras análises',
          'Nome e CPF completos, mais a cidade, para facilitar a conferência',
          'Os campos escolhidos pela primeira pessoa que pedir o relatório',
          'Só a cidade e os valores necessários para a análise, sem CPF nem nome do cliente'
        ], 'Minimizar é usar só o necessário para a finalidade. Enviar tudo ou mais do que o preciso amplia o risco sem benefício.'),
        fill('q4', 'Complete: coletar apenas os dados necessários para a finalidade é o princípio da ___.', `# coletar so o necessario = ___`, ['minimização', 'minimizacao', 'necessidade'], 'Minimização (ou necessidade) limita a coleta ao que a finalidade exige.'),
        mcq('q5', 'Uma empresa fictícia precisa manter os dados em uma região específica por exigência contratual de um cliente. O que verificar?', 'a', [
          'A região dos dados, réplicas e backups, e o contrato',
          'Só a região do servidor, pois as cópias de segurança não contam',
          'Nada, já que a nuvem não tem localização física definida',
          'Apenas o preço da região escolhida, comparando com outras regiões'
        ], 'A exigência vale para todas as cópias e para o processamento. Dados têm localização física e o preço sozinho não atende a exigência.'),
        mcq('q6', 'Por que mascarar CPF e e-mail nos registros (logs)?', 'c', [
          'Para impedir que as ações dos usuários sejam gravadas',
          'Porque registros não aceitam texto com caracteres especiais ou números',
          'Para investigar sem expor dados pessoais completos',
          'Para que os registros gastem menos espaço e custem menos na fatura'
        ], 'O objetivo é manter a utilidade do registro e reduzir a exposição. O mascaramento não serve para economizar espaço, registros aceitam texto e as ações continuam sendo gravadas.'),
        mcq('q7', 'Um desenvolvedor propõe copiar a base de clientes de produção para o ambiente de testes. Qual alternativa é mais adequada?', 'd', [
          'Copiar e deixar sem proteção por ser um ambiente temporário',
          'Copiar e conceder acesso a toda a empresa',
          'Copiar tudo, pois testes precisam de dados reais',
          'Gerar dados de teste fictícios com o mesmo formato'
        ], 'Dados fictícios testam o mesmo formato sem expor pessoas. Copiar produção multiplica o risco e normalmente tem proteção mais fraca em testes.'),
        fill('q8', 'Complete: quem decide por que e como os dados pessoais são tratados é o ___.', `# papel que decide finalidade e meios = ___`, ['controlador'], 'O controlador define finalidade e meios; o operador trata em nome dele.')
      ]
    },
    {
      id: 'ccb-38-limites-cotas-e-erros-comuns',
      title: 'Limites, cotas e erros comuns',
      goal: 'Reconhecer erros de permissão, cota, rede e região trocada e seguir um diagnóstico passo a passo, com simulação em Python.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Limites existem',
            'Todo serviço de nuvem tem limites: de quantidade (cota, por exemplo "no máximo 5 servidores na região"), de taxa (quantas chamadas por segundo) e de tamanho. Cota é um limite que o provedor impõe à sua conta para proteger você de gastos acidentais e o serviço de abusos; muitas podem ser ampliadas por pedido, conforme a documentação do provedor. Entender os limites evita surpresas no pior momento, como um pico de acessos em que o autoescalonamento tenta criar mais servidores do que a cota permite.'
          ),
          sl(
            'Os quatro erros mais comuns do iniciante',
            '1) Erro de permissão: sua identidade não tem autorização para a ação ("negado"); a solução é conceder o mínimo necessário, e não virar administrador. 2) Erro de cota: o limite foi atingido; peça aumento, libere recursos que sobraram ou mude de região. 3) Erro de rede: a conexão expira ou é recusada, quase sempre por regra de firewall faltando, recurso em sub-rede errada ou endereço incorreto. 4) Região trocada: você olha uma região e o recurso está em outra, e parece que "sumiu". Antes de achar que perdeu algo, confira a região.'
          ),
          sl(
            'Diagnóstico passo a passo',
            'Leia a mensagem inteira: ela costuma dizer qual ação, qual recurso e qual identidade. Passo 1: onde estou? (conta, região, ambiente). Passo 2: o recurso existe e está ligado? Passo 3: tenho permissão? Consulte o registro de auditoria para ver a ação negada. Passo 4: existe cota disponível? Passo 5: o caminho de rede está liberado (firewall, sub-rede, endereço)? Mude UMA coisa por vez e teste de novo. Registre o que descobriu. Erro comum: liberar tudo ("0.0.0.0/0", administrador) para "ver se funciona" e esquecer de desfazer.'
          ),
          sl(
            'Simulação de diagnóstico',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. O dicionário usuario guarda as permissões como um conjunto, e cotas guarda (usados, limite). A função tentar verifica primeiro a permissão e depois a cota, devolvendo uma mensagem que diz QUAL verificação falhou. Depois simulamos a região trocada (a região do console é diferente da do banco) e o erro de rede (sem regra de entrada no firewall). Cada falha tem causa e correção distintas, por isso a mensagem precisa ser lida.',
            `usuario = {"permissoes": {"ler-objetos"}}
cotas = {"servidores": (5, 5)}   # (usados, limite)
regiao_do_console = "regiao-b"
banco = {"nome": "banco-pedidos", "regiao": "regiao-a", "entrada_liberada": False}

def tentar(acao, permissao, cota=None):
    if permissao not in usuario["permissoes"]:
        return f"{acao}: NEGADO por permissao (falta '{permissao}')"
    if cota:
        usados, limite = cotas[cota]
        if usados >= limite:
            return f"{acao}: FALHOU por cota de {cota} ({usados}/{limite})"
    return f"{acao}: ok"

print(tentar("listar arquivos", "ler-objetos"))
print(tentar("apagar arquivos", "apagar-objetos"))
usuario["permissoes"].add("criar-servidor")
print(tentar("criar servidor", "criar-servidor", "servidores"))
if banco["regiao"] != regiao_do_console:
    print(f"'{banco['nome']}' nao aparece: voce olha {regiao_do_console} e ele esta em {banco['regiao']}")
if not banco["entrada_liberada"]:
    print("conexao ao banco expirou: o firewall nao tem regra de entrada (erro de rede)")

# ---- saída real (executada) ----
# listar arquivos: ok
# apagar arquivos: NEGADO por permissao (falta 'apagar-objetos')
# criar servidor: FALHOU por cota de servidores (5/5)
# 'banco-pedidos' nao aparece: voce olha regiao-b e ele esta em regiao-a
# conexao ao banco expirou: o firewall nao tem regra de entrada (erro de rede)`
          ),
          sl(
            'Como cada erro é corrigido',
            'Permissão negada em apagar-objetos: conceder só essa permissão, e só se a pessoa realmente precisa dela (revise com quem é o dono do dado). Cota de servidores 5/5: solicitar aumento ou apagar servidores parados (talvez haja recursos esquecidos; veja a lição sobre orçamentos e etiquetas). Banco "não aparece": trocar a região selecionada no console. Conexão expirou: adicionar regra de entrada específica (da origem certa e da porta necessária), em vez de abrir para todos. Depois de corrigir, teste e documente.'
          ),
          sl(
            'Prevenção',
            'Monitore o uso das cotas e alerte antes de chegar ao limite. Padronize em qual região fica cada ambiente e use etiquetas. Use identidades separadas por função, com permissões mínimas. Mantenha os registros ligados: sem eles o diagnóstico vira adivinhação. Tenha um guia curto de problemas conhecidos. E lembre: uma mensagem de erro é uma pista; copie-a inteira em vez de resumir, mas antes de compartilhar com terceiros remova dados sensíveis (chaves, endereços internos, dados pessoais).'
          )
        ]
      },
      questions: [
        mcq('q1', 'A mensagem "negado: falta a permissão apagar-objetos" aparece ao apagar arquivos. Que tipo de erro é?', 'b', [
          'Erro de rede causado por firewall sem regra',
          'Erro de permissão da identidade usada',
          'Erro de cota de servidores da conta',
          'Erro de região trocada no console'
        ], 'A mensagem cita a falta de uma permissão específica. Cota, rede e região trariam mensagens sobre limite, conexão expirada ou recurso não encontrado.'),
        mcq('q2', 'Uma conta fictícia tem cota de 5 servidores e 5 já em uso. O autoescalonamento tenta criar o sexto. O que ocorre?', 'a', [
          'A criação falha por cota, e é preciso pedir aumento ou liberar servidores sem uso',
          'O provedor apaga um dos servidores existentes para abrir espaço ao novo',
          'A cota aumenta por conta própria até 6, atendendo ao pico de acessos',
          'O sexto servidor é criado e a diferença aparece depois na fatura mensal'
        ], 'Atingido o limite, novas criações falham, mesmo que o custo fosse aceitável. Cotas não aumentam sozinhas, e o provedor não apaga seus recursos para liberá-las.'),
        mcq('q3', 'Você procura o banco de dados no console e ele não aparece, mas ninguém o apagou. Qual primeira verificação é mais adequada?', 'c', [
          'Conceder acesso de administrador à equipe para listar os recursos',
          'Apagar o firewall do banco para ver se ele reaparece na lista',
          'Conferir se o console está selecionado na mesma região em que o banco foi criado',
          'Criar um banco novo com o mesmo nome para substituir o que sumiu'
        ], 'Recursos pertencem a uma região; olhar a região errada faz parecer que sumiram. As outras ações são arriscadas, desnecessárias ou duplicam recursos.'),
        fill('q4', 'Complete: um limite que o provedor impõe à sua conta, como o máximo de servidores, é uma ___.', `# limite de quantidade imposto a conta = ___`, ['cota'], 'Cota é um limite de quantidade (ou taxa) aplicado à conta, muitas vezes ampliável mediante pedido.'),
        mcq('q5', 'A conexão com o banco expira. O usuário tem permissão, há cota e a região está certa. Qual é a causa mais provável?', 'd', [
          'O banco está em outra região do console usado na consulta',
          'Falta de memória no navegador de quem acessa, que impede a abertura da conexão',
          'A conta passou da cota de armazenamento do banco de dados',
          'Falta uma regra de entrada no firewall para a origem da conexão'
        ], 'Com permissão, cota e região corretas, a causa típica de conexão expirada é o caminho de rede bloqueado. As demais contradizem os dados do enunciado.'),
        mcq('q6', 'Para ver se funciona, um colega propõe liberar o firewall para 0.0.0.0/0 e dar administrador a todos. Qual é a avaliação mais adequada?', 'b', [
          'É aceitável desde que se mantenha liberado por tempo indefinido, para evitar novos erros',
          'Mascara o problema e expõe o ambiente; melhor achar a causa e liberar o mínimo',
          'É a melhor solução, pois resolve qualquer erro de permissão ou de rede com rapidez',
          'É necessário sempre que há erro de rede, porque o firewall precisa ficar aberto'
        ], 'Abrir tudo pode até fazer funcionar, mas esconde a causa e deixa o ambiente exposto. O diagnóstico por etapas indica o ajuste mínimo.'),
        mcq('q7', 'Qual é a boa prática ao mudar algo durante um diagnóstico?', 'd', [
          'Alterar primeiro em produção, sem testar antes',
          'Alterar tudo ao mesmo tempo para ganhar velocidade',
          'Alterar sem registrar o que foi feito',
          'Alterar uma coisa por vez e testar de novo'
        ], 'Uma mudança por vez permite saber o que resolveu e desfazer o que não ajudou. Mudar tudo ou sem registro confunde a causa.'),
        fill('q8', 'Complete: o primeiro passo do diagnóstico é descobrir onde você está: conta, ambiente e ___.', `# passo 1: conta, ambiente e ___`, ['região', 'regiao'], 'Verificar a região evita o erro de achar que um recurso sumiu quando ele está em outra região.')
      ]
    },
    {
      id: 'ccb-39-lendo-diagramas-de-arquitetura',
      title: 'Lendo diagramas de arquitetura',
      goal: 'Interpretar blocos, setas, camadas e zonas de um diagrama e fazer as perguntas certas sobre pontos únicos de falha, segurança e custo.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Para que serve um diagrama',
            'Diagrama de arquitetura é um desenho que mostra as peças de um sistema e como se ligam. Ele permite que pessoas diferentes (desenvolvimento, segurança, gestão) conversem sobre o mesmo desenho e encontrem problemas ANTES de gastar dinheiro construindo. Mas um diagrama é um modelo simplificado: mostra o que o autor achou importante e pode estar desatualizado. Trate-o como um mapa, não como o território, e confirme com a configuração real.'
          ),
          sl(
            'Blocos, setas, camadas e zonas',
            'Blocos (caixas) são as peças: servidor, banco, fila, armazenamento. Setas mostram quem chama quem; a ponta aponta para quem RECEBE a chamada, e uma seta de duas pontas indica conversa nos dois sentidos. Camadas agrupam peças por função: entrada (balanceador, firewall), aplicação (servidores) e dados (bancos). Zonas e regiões são molduras que mostram onde cada peça fica fisicamente: se duas caixas estão na mesma moldura, falham juntas em um problema daquele lugar. Legenda e rótulos nas setas (porta, protocolo, "cifrado") dão os detalhes.'
          ),
          sl(
            'Exemplo de diagrama em texto',
            'O desenho abaixo é de um sistema fictício de pedidos. Leia a direção das setas e repare nas molduras de zona. Há duas zonas, A e B, em uma região. A fila serve para desacoplar: o site coloca o pedido na fila e o processador o consome depois, no seu ritmo.',
            `Internet
   |
   v
[CDN] -> [Balanceador]
               |
   +-----------+------------+
   | ZONA A                 | ZONA B
   | [Servidor 1]           | [Servidor 2]
   +-----------+------------+
               |
               v
        [Fila de pedidos]
               |
               v
        [Processador] (ZONA A)
               |
               v
        [Banco] (ZONA A)  -- backup --> [Armazenamento de objetos]`
          ),
          sl(
            'Pergunta 1: pontos únicos de falha',
            'Passe o dedo por cada caixa e pergunte: se ela cair, o que acontece? No exemplo: o balanceador é uma única caixa no desenho (os serviços reais costumam ser redundantes por dentro, mas confirme na documentação); o processador e o banco estão só na zona A, então uma falha da zona A para o processamento e o banco; os servidores 1 e 2 estão em zonas diferentes, o que é bom. Uma caixa sem duplicata e da qual outras dependem é candidata a ponto único de falha.'
          ),
          sl(
            'Perguntas 2 e 3: segurança e custo',
            'Segurança: Quais caixas ficam expostas à internet? O banco aparece em camada privada? Há firewalls entre as camadas? O tráfego é cifrado (rótulos nas setas)? Quem tem acesso a cada caixa (privilégio mínimo)? Onde ficam os dados pessoais e em que região? Custo: O que cobra por tempo ligado (servidores, banco)? Por uso (fila, funções)? Por GB guardado (backup) e por transferência (CDN e saída)? Em que lugar o consumo pode crescer sem controle? Anote a resposta de cada pergunta ao lado do desenho.'
          ),
          sl(
            'Exercício: analise o diagrama',
            'Usando o diagrama do exemplo, responda por escrito: (a) liste dois pontos únicos de falha ou riscos de zona; (b) proponha uma melhoria para cada um (por exemplo, réplica do banco na zona B; um segundo processador na zona B); (c) aponte onde faria diferença uma regra de firewall; (d) diga quais caixas aumentam a conta com o tempo ligado e quais com o uso. Boa resposta: simples, concreta e que cita a caixa e a zona. Depois confira: o banco na zona A é o risco mais sério, pois guarda os pedidos.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Em um diagrama, uma seta de A para B indica o quê?', 'b', [
          'B chama ou envia algo para A, no sentido oposto da seta',
          'A chama ou envia algo para B, pois a ponta da seta aponta para quem recebe',
          'A e B ficam dentro da mesma zona de disponibilidade',
          'B é um recurso mais caro do que A'
        ], 'A ponta da seta aponta para quem recebe a chamada. Zona é mostrada por molduras e custo não é indicado pela seta.'),
        mcq('q2', 'Dois servidores aparecem dentro da mesma moldura de zona. O que isso sugere?', 'a', [
          'Falham juntos se houver um problema naquele local físico, pois dividem a mesma zona',
          'Não poderão falhar ao mesmo tempo, pois estão protegidos pela moldura',
          'Estão em regiões diferentes, uma para cada servidor',
          'Atendem usuários de países diferentes, já que a moldura é geográfica'
        ], 'Mesma moldura de zona significa mesmo local físico e destino comum em falhas daquele local. Zonas diferentes são o que traz independência.'),
        mcq('q3', 'No diagrama do exemplo, o banco e o processador estão só na zona A. Qual risco isso representa?', 'a', [
          'Uma falha na zona A paralisa o processamento e o banco',
          'O balanceador deixará de enviar visitantes por segurança',
          'A fila deixará de armazenar pedidos por custo',
          'O banco ficará exposto à internet'
        ], 'Peças concentradas em uma zona dependem dela. As outras opções não decorrem dessa posição no desenho.'),
        fill('q4', 'Complete: caixas agrupadas por função, como entrada, aplicação e dados, formam as ___ do diagrama.', `# entrada, aplicacao e dados = ___ do diagrama`, ['camadas', 'camada'], 'Camadas agrupam peças pela função que cumprem no sistema.'),
        mcq('q5', 'Qual pergunta é de custo ao ler um diagrama?', 'c', [
          'Há duas caixas dentro da mesma moldura de zona no desenho?',
          'O tráfego entre as caixas é cifrado, conforme os rótulos das setas?',
          'Quais caixas cobram por tempo ligado e quais por uso ou por GB?',
          'O banco aparece em uma camada privada, sem acesso da internet?'
        ], 'Custo investiga como cada peça é cobrada. As demais perguntas tratam de segurança e de disponibilidade.'),
        mcq('q6', 'O desenho mostra um banco único na zona A, sem réplica. Qual melhoria é a mais coerente?', 'c', [
          'Remover o backup para reduzir o custo mensal',
          'Mover o banco para a camada pública do desenho',
          'Criar uma réplica do banco na zona B',
          'Trocar a fila por um segundo banco de dados'
        ], 'Uma réplica em outra zona remove a dependência de uma só zona. Expor o banco ou remover backup piora o sistema, e a fila tem outra função.'),
        mcq('q7', 'Por que não tratar um diagrama como retrato exato da realidade?', 'b', [
          'Porque a nuvem não permite desenhar a arquitetura',
          'Ele simplifica e pode estar desatualizado, então confira a realidade',
          'Porque só o provedor pode ler diagramas',
          'Porque os diagramas costumam trazer erros propositais para treinar quem lê'
        ], 'Diagramas são modelos feitos em um momento e com recortes. Conferir a configuração evita decisões com informação velha. As demais afirmações são falsas.'),
        fill('q8', 'Complete: uma caixa sem duplicata, da qual outras dependem, é candidata a ponto ___ de falha.', `# sem duplicata e todos dependem = ponto ___ de falha`, ['único', 'unico'], 'Ponto único de falha é a peça cuja queda derruba o serviço por falta de redundância.')
      ]
    },
    {
      id: 'ccb-40-glossario-e-proximos-passos',
      title: 'Glossário e próximos passos',
      goal: 'Revisar o vocabulário do nível iniciante, ver o mapa de conceitos e saber o que o nível intermediário aprofunda.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Parabéns: o que você já sabe',
            'Você percorreu o caminho de um pedido de serviço até uma arquitetura completa: onde a nuvem fica (regiões e zonas), como se organiza (contas, recursos e cotas), o que se contrata (servidores, imagens, redes virtuais, firewalls, armazenamento em bloco, arquivo e objeto, bancos, cache, balanceadores, contêineres, funções e filas) e como se opera com segurança e custo (identidade, criptografia, backup, orçamentos, monitoramento, privacidade). Esta lição revisa tudo para fixar.'
          ),
          sl(
            'Glossário, parte 1: computação e rede',
            'Servidor: computador (muitas vezes virtual) que roda programas. Imagem: modelo para criar servidores iguais. Região e zona: localização do datacenter e subdivisão dele com falhas independentes. Rede virtual: rede privada da sua conta; sub-rede pública ou privada. Firewall: porteiro que libera ou bloqueia tráfego. Balanceador: distribui visitantes entre servidores. DNS: traduz nomes em endereços. CDN: cópias de conteúdo perto dos visitantes. Contêiner: pacote leve com o programa e suas dependências. Função sob demanda: código executado quando um evento ocorre.'
          ),
          sl(
            'Glossário, parte 2: dados e operação',
            'Armazenamento de bloco, arquivo e objeto: disco de servidor, pastas compartilhadas e depósito de arquivos com endereço próprio. Durabilidade: chance de não perder um dado. Banco gerenciado: banco cuja administração básica é do provedor. Cache: resultados guardados em lugar rápido. Fila: lista de tarefas que desacopla quem pede de quem executa. Escalabilidade e elasticidade: crescer a capacidade, e fazê-lo automaticamente conforme a demanda. Disponibilidade: fração do tempo em que o serviço funciona. Latência e vazão: espera e quantidade de dados por tempo. Observabilidade: medir e registrar para entender o sistema.'
          ),
          sl(
            'Glossário, parte 3: segurança, custo e privacidade',
            'Identidade e acesso: quem é cada usuário ou programa e o que pode fazer; privilégio mínimo e segundo fator. Segredo: valor que dá acesso (senha, chave). Criptografia em repouso e em trânsito. Backup e réplica: voltar no tempo e continuar funcionando; regra 3-2-1. Medição e fatura: custo por tempo, uso, armazenamento e transferência; orçamento, alerta e etiqueta. Dado pessoal, controlador, operador, minimização e residência dos dados. Cota: limite imposto à conta. Responsabilidade compartilhada: o provedor cuida da base, você cuida do que configura e dos seus dados.'
          ),
          sl(
            'Mapa conceitual',
            'Veja como tudo se conecta: o usuário chega por DNS e CDN; o balanceador reparte entre servidores, contêineres ou funções; eles usam cache, banco, fila e armazenamento; tudo vive dentro de uma rede virtual protegida por firewalls, em zonas e regiões; identidade e criptografia protegem o acesso e os dados; monitoramento observa; backup recupera; medição e orçamentos controlam o custo; a privacidade orienta o que é coletado e onde fica.',
            `Usuario -> DNS/CDN -> Balanceador
                         |
         Servidores / Conteineres / Funcoes
            |        |        |        |
          Cache    Banco    Fila   Objetos

 Em volta de tudo:
  Rede virtual + Firewalls | Zonas e Regioes
  Identidade + Criptografia | Monitoramento
  Backup | Custos e Orcamentos | Privacidade`
          ),
          sl(
            'Próximos passos: o nível intermediário',
            'O nível intermediário aprofunda, de forma prática, o que você viu aqui: desenhar redes virtuais com mais cuidado, escolher tipos e tamanhos de computação e armazenamento, trabalhar com bancos e cache em escala, balanceamento e escalabilidade automática, mensageria, contêineres e funções em mais detalhe, identidade e políticas de acesso, observabilidade, resiliência, custos e arquiteturas de referência. Estude no seu ritmo; revisite esta lição quando um termo escapar. Lembre sempre: segurança, privacidade e custo fazem parte de todo projeto, desde o primeiro desenho.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual definição de região e zona está correta?', 'd', [
          'Região é um tipo de servidor virtual, e zona é um tipo de banco de dados gerenciado',
          'Região é uma regra de firewall da rede virtual, e zona é uma permissão de acesso',
          'Região é um limite de gasto da conta, e zona é um limite de usuários por região',
          'Região é o local dos datacenters; zona, uma subdivisão com falhas independentes'
        ], 'Região é o local, e zonas dentro dela falham de forma independente, o que permite distribuir peças. As outras associações misturam conceitos de outras áreas.'),
        mcq('q2', 'Qual par descreve corretamente backup e réplica?', 'a', [
          'Backup permite voltar no tempo; réplica ajuda o serviço a continuar funcionando',
          'Ambos servem para reduzir o custo mensal de armazenamento',
          'Backup e réplica significam a mesma coisa e podem ser trocados',
          'Backup mantém o serviço no ar; réplica permite voltar no tempo'
        ], 'Backup é retrato do passado, réplica é cópia atualizada para continuidade. As demais trocam os papéis ou ignoram a diferença.'),
        mcq('q3', 'Uma loja fictícia guarda fotos de produtos e quer baixo custo e alta durabilidade, com acesso por endereço. Qual armazenamento escolher?', 'd', [
          'Memória de um servidor',
          'Armazenamento em bloco anexado a um servidor',
          'Cache do banco de dados',
          'Armazenamento de objetos'
        ], 'Objetos são adequados a arquivos como fotos, com acesso por endereço e durabilidade. Bloco serve a discos de servidor e cache guarda resultados temporários.'),
        fill('q4', 'Complete: o princípio de dar só as permissões necessárias chama-se privilégio ___.', `# principio de identidade: privilegio ___`, ['mínimo', 'minimo'], 'Privilégio mínimo limita o estrago de qualquer credencial comprometida.'),
        mcq('q5', 'Um aplicativo fictício chama um segundo serviço 4 vezes em sequência, e cada ida e volta leva 80 ms. Qual é o tempo mínimo de espera apenas com essas chamadas?', 'b', [
          '240 ms',
          '320 ms',
          '80 ms',
          '400 ms'
        ], 'Esperas em sequência se somam: 4 x 80 = 320 ms. As outras respostas contam chamadas a mais ou a menos, ou só uma delas.'),
        mcq('q6', 'Qual conjunto de passos resume a resposta a uma senha vazada?', 'a', [
          'Revogar e trocar o segredo, verificar o uso nos registros e corrigir a origem do vazamento',
          'Esperar alguém reclamar do problema para então decidir o que fazer',
          'Apagar a senha do código e continuar usando a mesma senha de antes',
          'Guardar a senha em uma etiqueta do servidor para facilitar o acesso'
        ], 'A troca elimina o acesso do vazamento e a verificação mostra eventual uso indevido. As demais mantêm a senha válida ou a expõem em outro lugar.'),
        mcq('q7', 'Qual item da fatura costuma crescer quando muitos usuários baixam arquivos grandes de um site hospedado na nuvem?', 'c', [
          'As permissões de acesso',
          'O número de regiões do provedor',
          'A saída de dados para a internet',
          'O tempo de ligação do firewall'
        ], 'Dados que saem para a internet são medidos e cobrados por GB. Permissões e regiões do provedor não geram essa cobrança.'),
        fill('q8', 'Complete: o limite de quantidade que o provedor impõe à sua conta, como o número máximo de servidores, é a ___.', `# limite de quantidade por conta = ___`, ['cota'], 'Cota é o limite imposto à conta; pode ser ampliada conforme as regras do provedor.')
      ]
    },
  ]
};

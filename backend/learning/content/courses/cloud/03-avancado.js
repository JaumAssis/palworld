// Módulo "Avançado" do curso de Computação em Nuvem — parte A (lições 1 a 14): plano de controle, escalonamento,
// virtualização, armazenamento de objetos, codificação de apagamento, blocos e arquivos, consistência, bancos
// distribuídos, transações e sagas, hashing consistente, redes sobrepostas, anycast, latência de cauda e filas.
// Cada lição tem 8 questões (3 múltipla escolha + 1 lacuna, duas vezes). Ver ../../index.js para o formato.
// Ângulo técnico e de arquitetura: mecanismos por dentro, trade-offs e falhas. Todo código Python (3, biblioteca
// padrão) é SIMULAÇÃO DIDÁTICA e foi executado na autoria; saídas coladas são reais (as que usam semente fixa são
// reproduzíveis). Nenhum dado pessoal real, nenhum segredo, nenhuma marca, preço, versão ou estatística de mercado.
// Helpers locais (mcq, fill, sl) produzem o formato exigido pela validação do boot.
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
  id: 'avancado-cloud',
  levelKey: 'advanced',
  order: 3,
  title: 'Computação em Nuvem Avançado',
  subtitle: 'Como a nuvem funciona por dentro: planos de controle e de dados, escalonamento, armazenamento distribuído, consistência, transações, redes globais e filas',
  accent: '#65a30d',
  lessons: [
    {
      id: 'cca-01-plano-de-controle-e-plano-de-dados',
      title: 'Plano de controle e plano de dados',
      goal: 'Separar o que decide e configura (plano de controle) do que executa o trabalho do cliente (plano de dados), prever o que continua e o que para quando o controle falha e lidar com limites de taxa e consistência de metadados.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Dois planos com trabalhos diferentes',
            'Quase todo serviço de nuvem é dividido em dois planos. O PLANO DE CONTROLE decide e configura: criar uma máquina virtual, mudar uma regra de rede, anexar um disco, conceder uma permissão, escalar o grupo. Ele recebe chamadas de API, grava o estado desejado e comanda os servidores. O PLANO DE DADOS faz o trabalho do cliente: encaminha pacotes, lê e grava blocos, serve requisições da aplicação. Analogia: a torre de controle de um aeroporto autoriza decolagens e pousos (controle), mas os aviões em voo continuam voando mesmo se a torre perder a comunicação por alguns minutos (dados). Neste módulo você já parte do básico de serviços de nuvem; aqui o foco é o mecanismo interno e o que falha.'
          ),
          sl(
            'Por que separar',
            'Os dois planos têm perfis opostos. O plano de dados precisa de enorme vazão, caminho curto e baixa latência, e por isso roda perto do hardware, com configuração já distribuída aos nós (cada servidor guarda uma cópia local do que precisa). O plano de controle executa operações raras, complexas e que exigem visão global e consistente: onde há capacidade, quem pode fazer o quê, quantas instâncias existem. Misturar os dois faria cada pacote depender de uma decisão central (lento e frágil), e faria uma falha do controle derrubar o que já está funcionando. A separação permite que o plano de dados continue com a última configuração conhecida enquanto o controle se recupera. Esse desenho se chama estabilidade estática: o sistema se mantém de pé sem precisar mudar nada.'
          ),
          sl(
            'O que cai e o que continua quando o controle falha',
            'Com o plano de controle fora do ar, normalmente CONTINUAM: instâncias em execução, discos montados, tráfego já roteado, funções já aquecidas, regras de rede já aplicadas. PARAM: criar ou apagar recursos, escalar (o autoscaler precisa chamar a API), alterar configurações, renovar certos tipos de credencial, executar failover que dependa de criar capacidade nova. Erro comum de arquitetura: planejar a recuperação de desastre como «se a região falhar, o script cria tudo na outra região». Esse script usa justamente o plano de controle, que pode estar degradado no pior momento. A defesa é pré-provisionar capacidade mínima (ativa ou em espera) e fazer o caminho crítico do plano de dados não depender de chamadas de controle. Em dúvida sobre o que é crítico, consulte a documentação do provedor na versão em uso.'
          ),
          sl(
            'APIs, limites de taxa e retentativas',
            'Toda ação de controle é uma chamada de API, e o plano de controle é um serviço compartilhado por milhares de clientes. Para protegê-lo, os provedores aplicam LIMITES DE TAXA (por exemplo, um balde de fichas: cada chamada gasta uma ficha e as fichas são repostas a uma taxa fixa). Excedido o limite, a resposta típica é o código HTTP 429. A reação correta é retentar com recuo exponencial e jitter (esperas crescentes e com sorteio, para os clientes não voltarem todos juntos) e usar um token de idempotência na criação, para que a retentativa não crie dois recursos. Erro comum: laço apertado de retentativas, que piora a falta de fichas. Também é preciso desenhar o automatismo para pedir menos: agrupar operações, usar listagens em lote e não consultar o estado a cada segundo.'
          ),
          sl(
            'Consistência dos metadados do plano de controle',
            'O plano de controle guarda o estado dos recursos (quantas instâncias existem, quem é dono de quê) em um banco de metadados replicado. Operações que alteram o estado precisam de consistência forte no ponto de decisão: duas chamadas simultâneas de «criar» não podem consumir a mesma capacidade. Já as LEITURAS de listagem costumam ser servidas por réplicas com atraso. Efeito visível: um script cria um recurso, lista logo em seguida e não o encontra (consistência eventual da listagem). Defesa: usar o identificador devolvido pela criação, consultar esse recurso diretamente e retentar a leitura por um tempo limitado, em vez de concluir que a criação falhou e criar de novo. Segurança: o plano de controle é o alvo de maior valor (quem o controla cria e apaga tudo), então exige autenticação multifator, privilégio mínimo para ações administrativas e trilha de auditoria sem dados pessoais.'
          ),
          sl(
            'Simulação executada: o controle cai, os dados seguem',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A classe PlanoDeControle guarda o número de instâncias e uma cota de uma chamada por tick (fichas renovadas a cada tick). O plano de dados é só a conta capacidade = instâncias x 100. O autoscaler calcula quantas instâncias a carga exige (arredondando para cima) e chama criar_instancia até alcançar o número necessário ou receber erro. O plano fica fora do ar nos ticks 3, 4 e 5.',
            `# Simulação didática: plano de controle x plano de dados
class PlanoDeControle:
    def __init__(self, limite_por_tick):
        self.no_ar = True
        self.limite = limite_por_tick
        self.fichas = limite_por_tick
        self.instancias = 2          # metadados: quantas instâncias existem

    def novo_tick(self):
        self.fichas = self.limite    # a cota de chamadas é renovada

    def criar_instancia(self):
        if not self.no_ar:
            return 'ERRO 503 (plano de controle fora do ar)'
        if self.fichas == 0:
            return 'ERRO 429 (limite de taxa)'
        self.fichas -= 1
        self.instancias += 1
        return 'ok'

CAP = 100                     # requisições por tick que cada instância atende
cp = PlanoDeControle(limite_por_tick=1)
carga = [150, 150, 250, 350, 350, 350, 500, 500]
print('tick plano_ctrl instancias capacidade carga atendidas perdidas')
for t, c in enumerate(carga):
    cp.novo_tick()
    cp.no_ar = not (3 <= t <= 5)          # fora do ar nos ticks 3, 4 e 5
    precisa = -(-c // CAP)                # arredonda para cima
    resp = []
    while precisa > cp.instancias:        # o autoscaler pede as instâncias que faltam
        r = cp.criar_instancia()
        resp.append(r)
        if r != 'ok':
            break                          # falhou: tenta de novo no próximo tick
    cap = cp.instancias * CAP             # o plano de dados segue servindo
    ok = min(c, cap)
    print(t, 'no ar ' if cp.no_ar else 'FORA  ', cp.instancias, cap, c, ok, c - ok, ' / '.join(resp) or '-')`
          ),
          sl(
            'Lendo a saída',
            'Saída real da execução. Ticks 0 a 2: tudo normal, e no tick 2 o autoscaler cria a terceira instância. Ticks 3 a 5: o plano de controle responde 503, mas a capacidade de 300 continua atendendo 300 requisições por tick; as 50 perdidas são consequência de não poder escalar, não de o serviço ter parado. Tick 6: com o controle de volta e carga 500, o autoscaler precisa de duas instâncias, a primeira criação dá ok e a segunda bate no limite de taxa (429); a capacidade só alcança a carga no tick 7. Moral: o plano de dados sobrevive, mas a elasticidade depende do controle e da taxa permitida, então deixe uma folga de capacidade para picos que coincidam com incidentes.',
            `tick plano_ctrl instancias capacidade carga atendidas perdidas
0 no ar  2 200 150 150 0 -
1 no ar  2 200 150 150 0 -
2 no ar  3 300 250 250 0 ok
3 FORA   3 300 350 300 50 ERRO 503 (plano de controle fora do ar)
4 FORA   3 300 350 300 50 ERRO 503 (plano de controle fora do ar)
5 FORA   3 300 350 300 50 ERRO 503 (plano de controle fora do ar)
6 no ar  3 300 300 300 0 -
7 no ar  3 300 200 200 0 -`
          )
        ]
      },
      questions: [
        mcq('q1', 'Durante um incidente, o plano de controle de uma região fica indisponível. Uma aplicação tem 4 instâncias em execução e tráfego estável. O que se espera?', 'd', [
          'As 4 instâncias são desligadas na hora, porque perdem o contato com o sistema que as gerencia e não podem continuar sem ele',
          'O tráfego para por completo, pois cada requisição precisa consultar o plano de controle antes de ser atendida pela instância',
          'Nada muda, nem para criar recursos: o plano de controle só cuida da cobrança e as operações de criação seguem funcionando',
          'Seguem atendendo; só criar e alterar recursos fica indisponível'
        ], 'Por estabilidade estática, o plano de dados roda com a última configuração conhecida. Desligar instâncias ou consultar o controle a cada requisição contrariaria a separação dos planos, e o controle também é quem cria e altera recursos, então essas operações falham.'),
        mcq('q2', 'Um plano de recuperação de desastre diz: «se a região falhar, o script cria todas as instâncias na região reserva». Qual o principal risco?', 'c', [
          'Criar instâncias numa região reserva é proibido pelos provedores de nuvem',
          'O script é lento demais porque o plano de dados precisa copiar cada instância antes de iniciá-la',
          'O script depende do plano de controle, que pode estar degradado justamente durante o incidente; convém ter capacidade mínima já provisionada',
          'As instâncias novas não aceitam tráfego até que o plano de dados seja reiniciado manualmente'
        ], 'Criar capacidade é uma operação do plano de controle, e uma falha ampla costuma sobrecarregá-lo. Pré-provisionar o mínimo tira o controle do caminho crítico. As outras alternativas inventam restrições que não existem.'),
        mcq('q3', 'O autoscaler pediu duas instâncias e a segunda chamada de API retornou 429. Qual reação é a mais adequada?', 'c', [
          'Retentar imediatamente, em laço apertado, até a criação ser aceita pela API',
          'Criar a instância por fora da API para evitar o limite de taxa',
          'Esperar com recuo exponencial e jitter e retentar com o mesmo token de idempotência',
          'Concluir que a região ficou sem capacidade e migrar toda a aplicação para outra região por precaução'
        ], 'O 429 indica que as fichas acabaram, não que falta capacidade. Recuar com jitter alivia o serviço compartilhado e o token de idempotência impede criações duplicadas. Laço apertado agrava o problema, e migrar a aplicação é uma reação desproporcional.'),
        fill('q4', 'Complete com o nome do plano que move o tráfego e as leituras e gravações do cliente.', `# O plano de ___ executa o trabalho do cliente;
# o plano de controle cria e configura os recursos.`, ['dados', 'data'], 'O plano de dados é o caminho do trabalho em si (pacotes, blocos, requisições); o plano de controle apenas decide e configura.'),
        mcq('q5', 'Um script cria um recurso, lista os recursos logo depois e não o encontra. O recurso existe quando consultado minutos depois. Qual a explicação mais provável?', 'd', [
          'A criação foi desfeita automaticamente pelo provedor por falta de pagamento',
          'O plano de dados apagou o recurso recém-criado porque ainda não havia tráfego usando-o, como política de limpeza',
          'Os recursos só passam a existir depois de uma verificação humana de segurança, que leva alguns minutos',
          'A listagem leu uma réplica de metadados que ainda não tinha a gravação (consistência eventual)'
        ], 'Listagens costumam ser servidas por réplicas com atraso. A defesa é consultar pelo identificador devolvido e retentar por tempo limitado. As demais alternativas descrevem comportamentos que o enunciado não sustenta.'),
        mcq('q6', 'Cada instância atende 100 requisições por tick. Com 3 instâncias, o plano de controle fora do ar e carga de 350 requisições em um tick, quantas requisições se perdem?', 'b', [
          '350',
          '50',
          '100',
          '0, pois o plano de dados cria instâncias automaticamente quando a carga sobe'
        ], 'A capacidade é 3 x 100 = 300, então 350 - 300 = 50 requisições são perdidas. Criar instâncias é função do plano de controle, que está fora do ar, e o plano de dados continua servindo as 300.'),
        mcq('q7', 'Por que os provedores aplicam limites de taxa às APIs do plano de controle?', 'a', [
          'Para proteger um serviço compartilhado por muitos clientes de laços descontrolados e garantir uso justo da capacidade de gerenciamento',
          'Para impedir que clientes criem mais de um recurso por conta',
          'Porque o plano de dados também fica mais lento quando alguém chama a API de controle',
          'Para forçar o cliente a contratar um plano de suporte mais caro'
        ], 'O plano de controle é compartilhado e suas operações são caras; o limite evita que um script em laço prejudique os demais. Não há restrição de um recurso por conta, nem o plano de dados é afetado dessa forma, nem o objetivo é comercial.'),
        fill('q8', 'Complete com o código HTTP devolvido quando se excede o limite de taxa de uma API.', `# resposta típica de limite de taxa excedido
ERRO ___ (limite de taxa)`, ['429'], 'O código 429 (Too Many Requests) sinaliza excesso de requisições; a reação é recuar com jitter e retentar de forma idempotente.')
      ]
    },
    {
      id: 'cca-02-escalonamento-de-recursos-e-fragmentacao',
      title: 'Escalonamento de recursos e fragmentação',
      goal: 'Entender como o provedor decide em qual servidor físico cada máquina virtual roda, comparar first-fit e best-fit e reconhecer fragmentação e capacidade encalhada.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'O problema de posicionamento',
            'Quando você pede uma máquina virtual, o plano de controle precisa escolher UM servidor físico (host) que tenha CPU, memória e rede livres suficientes. Isso se chama escalonamento ou posicionamento (placement). Em escala, é um problema de empacotamento (bin packing): caixas de tamanhos diferentes (as VMs) precisam caber em caixas fixas (os hosts), usando o menor número de hosts e deixando o mínimo de espaço inútil. Achar a solução ótima é computacionalmente difícil, então os provedores usam heurísticas rápidas e boas o bastante. Para você, cliente, isso explica por que às vezes um tipo grande de instância falha por falta de capacidade mesmo com a região «cheia de espaço livre».'
          ),
          sl(
            'First-fit e best-fit',
            'First-fit (primeiro que couber): percorre os hosts na ordem e usa o primeiro com espaço. É rápido e simples, mas pode deixar buracos espalhados. Best-fit (melhor encaixe): entre os hosts em que a VM cabe, escolhe aquele que ficaria com MENOS espaço sobrando, preenchendo bem os buracos e preservando hosts quase vazios para VMs grandes. Existe ainda worst-fit (o que mais sobra), que espalha carga e deixa folga para crescimento, mas fragmenta mais. Nenhuma heurística vence em todas as sequências de pedidos: o resultado depende da ordem e dos tamanhos. Servidores reais ainda consideram várias dimensões ao mesmo tempo (CPU, memória, disco local, rede), o que complica o encaixe, e fatores como zonas de disponibilidade, afinidade e regras de espalhamento para reduzir o risco de um único host concentrar demais.'
          ),
          sl(
            'Fragmentação e capacidade encalhada',
            'FRAGMENTAÇÃO é ter espaço livre no total, mas dividido em pedaços pequenos demais para o pedido que chega. Exemplo: três hosts de 10 vCPUs com 3, 1 e 4 livres somam 8, porém uma VM de 5 vCPUs não cabe em nenhum. Quando uma dimensão acaba antes das outras (por exemplo, a CPU esgota e sobra memória em todos os hosts), o que sobra é capacidade ENCALHADA: existe, mas não pode ser vendida. Defesas do provedor: best-fit ou variações, reservar blocos para tamanhos grandes, desfragmentar migrando VMs entre hosts (migração ao vivo, vista na próxima lição) e oferecer tamanhos de instância padronizados que se encaixam bem. Defesa do cliente: aceitar mais de um tamanho ou zona, usar capacidade reservada para cargas críticas e não depender de um único tipo para escalar.'
          ),
          sl(
            'Ordem de chegada importa e como mitigar',
            'A mesma coleção de pedidos pode ocupar mais ou menos hosts dependendo da ordem. Se os pedidos grandes chegam depois que os pequenos espalharam buracos, eles falham. Duas mitigações comuns: ordenar pedidos do maior para o menor quando há lote (first-fit decrescente é uma heurística clássica e boa) e manter um conjunto de hosts reservado para tamanhos grandes. Em operação contínua não dá para reordenar o passado, então entram a migração e a revisão periódica do posicionamento. O trade-off é entre densidade (usar poucos hosts e economizar energia e hardware) e folga (espaço para picos, falhas de host e crescimento das VMs). Mais densidade significa mais risco de falta de capacidade e mais impacto quando um host falha.'
          ),
          sl(
            'Simulação executada: first-fit contra best-fit',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A função posicionar recebe a lista de pedidos em vCPUs, o número de hosts e a capacidade de cada um. Para cada pedido, monta a lista cand de hosts onde ele cabe. No first-fit usa o primeiro candidato; no best-fit usa min(cand, key=...) pelo menor livre, o host com menos espaço livre. Pedidos sem candidato vão para a lista de recusados. A sequência de pedidos é fixa, então a saída é reproduzível.',
            `# Simulação didática: empacotamento de VMs em servidores físicos
def posicionar(pedidos, n_hosts, cap, politica):
    livre = [cap] * n_hosts
    recusados = []
    for p in pedidos:
        cand = [i for i in range(n_hosts) if livre[i] >= p]
        if not cand:
            recusados.append(p)
            continue
        if politica == 'first-fit':
            i = cand[0]
        else:
            i = min(cand, key=lambda j: livre[j])   # best-fit: o que sobra menos
        livre[i] -= p
    return livre, recusados

pedidos = [3, 2, 2, 5, 6, 4, 5]          # vCPUs pedidos, na ordem de chegada
print('pedidos (vCPUs):', pedidos, 'total =', sum(pedidos), '| capacidade total = 30')
for pol in ('first-fit', 'best-fit'):
    livre, rec = posicionar(pedidos, 3, 10, pol)
    print(pol.ljust(9), 'livre por servidor:', livre, 'recusados:', rec)
# fragmentação: sobra espaço no total, mas não em um único servidor
livre, rec = posicionar(pedidos, 3, 10, 'first-fit')
print('first-fit: sobra total =', sum(livre), '| maior bloco livre =', max(livre))`
          ),
          sl(
            'Lendo a saída',
            'Saída real. Os pedidos somam 27 vCPUs em uma capacidade de 30. No first-fit, o último pedido de 5 vCPUs é recusado: sobram 3, 1 e 4 vCPUs (total 8) mas o maior bloco é 4, então há fragmentação, com 8 vCPUs livres que ninguém consegue usar para esse pedido. No best-fit, os mesmos pedidos cabem todos: cada VM foi para o host onde ficava mais justa, e os 3 vCPUs que sobram estão num bloco só, no primeiro host. Cuidado com a conclusão: best-fit não é «sempre melhor». Ele ganhou nesta sequência; em outras pode empatar ou perder. O ponto é que a política de posicionamento muda quanto da capacidade física vira capacidade vendável.',
            `pedidos (vCPUs): [3, 2, 2, 5, 6, 4, 5] total = 27 | capacidade total = 30
first-fit livre por servidor: [3, 1, 4] recusados: [5]
best-fit  livre por servidor: [3, 0, 0] recusados: []
first-fit: sobra total = 8 | maior bloco livre = 4`
          ),
          sl(
            'Cuidados de segurança e operação',
            'Posicionamento também tem implicações de isolamento: inquilinos diferentes compartilham o mesmo host (multi-inquilino), e o provedor pode oferecer hosts dedicados para quem precisa de isolamento físico ou de licenças vinculadas ao hardware, a um custo maior. Regras de afinidade e antiafinidade deixam você pedir que instâncias fiquem juntas (menor latência) ou separadas (um host que cai não derruba todas). Erro comum de cliente: colocar todas as réplicas de um serviço no mesmo host ou zona por padrão, anulando a redundância. Confira nas políticas de posicionamento da documentação do provedor, na versão em uso, quais opções existem.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Três hosts de 10 vCPUs têm, respectivamente, 3, 1 e 4 vCPUs livres. Chega um pedido de 5 vCPUs. O que acontece?', 'a', [
          'O pedido é recusado por fragmentação: há 8 vCPUs livres no total, mas nenhum host tem 5 em um bloco',
          'O pedido é aceito, somando a capacidade livre dos três hosts em uma VM única',
          'O pedido é recusado porque a soma livre (8) é menor que o dobro do pedido, e o provedor exige essa folga',
          'O pedido é aceito no host com 4 livres, e a VM recebe 1 vCPU a menos do que pediu'
        ], 'Uma VM precisa caber em um único host; capacidade livre dividida não se soma. Aceitar com menos vCPUs ou somar hosts não é o comportamento do posicionamento, e a regra do dobro não existe.'),
        mcq('q2', 'Qual a diferença entre first-fit e best-fit?', 'a', [
          'First-fit usa o primeiro host que comporta a VM; best-fit usa o que sobra menos',
          'First-fit escolhe o host mais vazio do conjunto; best-fit escolhe o host mais cheio, mesmo que a VM não caiba nele',
          'First-fit só funciona quando todas as VMs têm o mesmo tamanho, enquanto o best-fit aceita tamanhos variados',
          'First-fit é uma escolha feita pelo próprio cliente ao criar a VM; best-fit é feito pelo plano de controle'
        ], 'First-fit tem critério de ordem; best-fit tem critério de menor sobra. Escolher o mais vazio é worst-fit, nenhum dos dois exige tamanhos iguais, e ambos são políticas do posicionador do provedor.'),
        mcq('q3', 'Uma região mostra muita capacidade livre agregada, mas pedidos de um tipo de instância muito grande falham. Qual a causa mais provável?', 'b', [
          'O provedor reduziu a cota dos clientes da região ao mesmo tempo, sem aviso',
          'Fragmentação e capacidade encalhada: o espaço livre está em hosts que não comportam o tamanho pedido',
          'O plano de dados está sobrecarregado e passou a recusar instâncias grandes',
          'Instâncias grandes ficam bloqueadas em regiões que têm mais de um cliente usando a mesma capacidade'
        ], 'O espaço total livre não é o que importa, e sim o maior bloco livre em um host. Cota e plano de dados são outras questões, e não existe o bloqueio descrito.'),
        fill('q4', 'Complete com o nome da política que escolhe, entre os hosts em que a VM cabe, o que ficará com MENOS espaço sobrando.', `politica = "___-fit"   # escolhe o encaixe mais justo`, ['best', 'melhor'], 'Best-fit escolhe o encaixe mais justo, preenchendo buracos e preservando hosts mais vazios para pedidos grandes.'),
        mcq('q5', 'Um host tem CPU esgotada, mas muita memória livre; os demais hosts estão na mesma situação. Como se chama o que sobrou e por que é um problema?', 'd', [
          'Sobrecarga de memória, que obriga o provedor a desligar as VMs do host',
          'Vazamento de memória nas VMs, que o cliente deve corrigir reiniciando todas as instâncias',
          'Balanceamento ideal, pois a memória livre serve de reserva para o plano de controle',
          'Capacidade encalhada: existe, mas a dimensão que falta (CPU) impede alocá-la'
        ], 'Quando uma dimensão esgota antes das outras, o recurso restante fica sem uso vendável: é capacidade encalhada. As outras opções confundem o fenômeno com sobrecarga, vazamento ou desenho intencional.'),
        mcq('q6', 'Qual é o trade-off entre alta densidade de empacotamento e folga de capacidade?', 'b', [
          'Alta densidade deixa as VMs mais lentas por definição e dispensa qualquer folga',
          'Alta densidade usa menos hosts e reduz custo, mas diminui a margem para picos e aumenta o impacto da falha de um host',
          'Quanto mais folga, menor o custo de hardware, porque hosts vazios não consomem energia',
          'Folga e densidade são independentes: uma não afeta a outra'
        ], 'Densidade economiza hardware, porém deixa menos espaço para picos e concentra mais VMs por host, ampliando o raio de impacto de uma falha. Hosts vazios não são grátis e as duas grandezas se opõem.'),
        mcq('q7', 'Uma equipe quer que as réplicas de um serviço sobrevivam à falha de um host físico. O que pedir ao posicionador?', 'b', [
          'Afinidade entre todas as réplicas, para que fiquem no mesmo host e conversem mais rápido',
          'Antiafinidade: regras que espalham as réplicas em hosts ou zonas diferentes',
          'Instâncias maiores, pois VMs grandes têm menos chance de sofrer com a falha do host',
          'Mais discos locais em cada instância'
        ], 'Antiafinidade evita concentrar réplicas no mesmo ponto de falha. A afinidade faz o oposto, o tamanho da instância não protege contra a queda do host, e disco local não evita essa falha.'),
        fill('q8', 'Complete com o nome do problema em que há espaço livre no total, mas dividido em pedaços pequenos demais para o pedido.', `# espaço livre existe, mas está em pedaços pequenos demais:
problema = "___"`, ['fragmentação', 'fragmentacao', 'fragmentation'], 'Fragmentação é o espaço livre dividido em blocos que não comportam o pedido, mesmo quando a soma seria suficiente.')
      ]
    },
    {
      id: 'cca-03-virtualizacao-avancada-e-vizinhos',
      title: 'Virtualização avançada e vizinhos',
      goal: 'Entender supercomprometimento de CPU e memória, balões de memória, migração ao vivo e isolamento de cache e CPU, e calcular o risco de pressão quando o provedor vende mais do que tem.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Supercomprometimento (overcommit)',
            'Supercomprometimento é o provedor alocar às VMs, somadas, MAIS recursos do que o host físico possui. A aposta é estatística: nem todas as VMs usam todo o recurso ao mesmo tempo. Com CPU é relativamente seguro: o hipervisor reveza os núcleos físicos entre vCPUs em fatias de tempo, e o pior caso é perda de velocidade. Com memória é mais arriscado: se as VMs realmente usam mais do que há, o host precisa trocar páginas para disco (swap) ou matar processos, e o desempenho cai muito. A razão de comprometimento (recurso vendido ÷ recurso físico) é o botão do trade-off: razão alta reduz custo por cliente; razão baixa dá folga e desempenho previsível. Tipos de instância «com desempenho garantido» costumam usar razão 1 (sem supercomprometimento), conforme a documentação do provedor.'
          ),
          sl(
            'Balão de memória e outras técnicas',
            'O balão de memória (ballooning) é um driver dentro da VM que, a pedido do hipervisor, «infla»: aloca memória do próprio sistema convidado e a devolve ao host. A VM ociosa passa a ter menos memória útil, e o host libera páginas para VMs que precisam. É cooperativo e depende do driver; se a VM não coopera ou já está sem folga, o balão a força a paginar. Outras técnicas: compartilhamento de páginas idênticas (várias VMs com o mesmo conteúdo na memória), compressão de memória e swap no nível do host (último recurso, o mais lento). Regra de ouro: quanto mais a técnica depende de adivinhar quem vai precisar, maior o risco de a VM de um cliente sofrer por causa do uso de outro.'
          ),
          sl(
            'Vizinhos barulhentos: CPU e cache',
            'Um vizinho barulhento é uma VM que consome recursos compartilhados e degrada as outras no mesmo host. Para CPU, o hipervisor usa pesos e limites: pesos dividem o tempo em proporção quando há disputa; limites (cotas) impedem que uma VM passe de um teto. O sintoma do lado de quem sofre é o tempo de roubo (steal time): fatias em que a vCPU queria rodar e o núcleo físico estava com outra VM. Já o cache do processador (cache de último nível) e a largura de banda de memória são compartilhados entre os núcleos e difíceis de dividir: uma VM que percorre grandes volumes de memória expulsa os dados das outras do cache, e a latência delas sobe sem que a CPU pareça «ocupada». Mitigações: tipos de instância dedicados, particionamento de cache por hardware quando existir (conforme o hardware e o provedor), fixação de vCPUs a núcleos específicos e hosts dedicados. Aqui a segurança também importa: recursos compartilhados podem vazar informação por canais laterais, e por isso o isolamento é parte do desenho do provedor.'
          ),
          sl(
            'Migração ao vivo (em conceito)',
            'Migração ao vivo move uma VM em execução de um host para outro sem desligá-la. Em conceito: o hipervisor copia a memória da VM para o destino enquanto ela continua rodando; páginas alteradas durante a cópia são recopiadas em rodadas; quando o resto é pequeno, a VM é pausada por um instante (a pausa final é de milissegundos a poucos segundos), o último estado e as conexões são transferidos e a VM retoma no destino. Para quê: manutenção de host sem derrubar clientes, desfragmentação e alívio de hosts sobrecarregados. Limites: VMs que alteram memória muito rápido demoram a convergir, a migração consome rede e CPU, a pausa final causa um pico de latência e discos locais complicam o processo. O provedor decide quando migrar, e a documentação do provedor, na versão em uso, informa o que é migrável.'
          ),
          sl(
            'Simulação executada: quando vender demais dói',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Um host tem 32 GB. Cada VM «contrata» 8 GB, mas o uso instantâneo de cada uma é sorteado entre 1 e 8 GB, de forma independente (random.seed(11), reproduzível). Para cada número de VMs, a função pressao repete 20000 sorteios e mede a fração em que a soma dos usos passa de 32 GB (pressão de memória). No fim, um exemplo de balão: três VMs com memória alocada e em uso, e a conta de quanto é devolvível.',
            `# Simulação didática: supercomprometimento de memória
import random
random.seed(11)
HOST_GB = 32
VM_GB = 8

def pressao(n_vms, trials=20000):
    ruim = 0
    for _ in range(trials):
        uso = sum(random.uniform(1, VM_GB) for _ in range(n_vms))
        if uso > HOST_GB:
            ruim += 1
    return ruim / trials

print('VMs  memoria_vendida  razao  prob_pressao')
for n in (4, 5, 6, 7, 8):
    print(n, n * VM_GB, round(n * VM_GB / HOST_GB, 2), round(pressao(n), 4))
# balão: o hipervisor pede memória de volta a uma VM ociosa
vms = {'a': (8, 2), 'b': (8, 7), 'c': (8, 1)}   # (alocada, em uso)
devolvivel = {k: aloc - uso for k, (aloc, uso) in vms.items()}
print('devolvivel por VM (GB):', devolvivel, 'total =', sum(devolvivel.values()))`
          ),
          sl(
            'Lendo a saída',
            'Saída real. Com 4 VMs (razão 1,0) o uso máximo é 32 GB, então a pressão é zero. Com 5 VMs (razão 1,25) a pressão ainda é pequena (cerca de 1,7% do tempo). Em 6 VMs (razão 1,5) já é cerca de 16% e em 8 VMs (razão 2,0) cerca de 75%: a pressão cresce de forma muito mais rápida que a razão. Lição: supercomprometimento modesto é seguro porque o uso médio fica bem abaixo do contratado, mas a curva é íngreme, e uma carga correlacionada (todas as VMs ocupadas ao mesmo tempo, como numa promoção) quebra a premissa de independência. No exemplo do balão, as VMs a, b e c têm 6, 1 e 7 GB ociosos (14 GB no total) que o hipervisor poderia recuperar, mas só a b está quase cheia, então ela é a que não pode ceder.'
          ),
          sl(
            'Boas práticas para o cliente',
            'Para cargas sensíveis a latência (bancos, caches, processamento em tempo real), prefira instâncias de desempenho dedicado ou garantido, meça o steal time e a latência de cauda e trate saltos inexplicados como possível vizinho barulhento antes de culpar o código. Planeje para a migração ao vivo: aplicações bem escritas toleram uma pausa de poucos segundos (timeouts e retentativas adequados). Não confie em isolamento perfeito para segredos: criptografe dados em memória sensível quando o modelo de ameaça exigir e use as opções de isolamento reforçado do provedor. Não chute: afirme apenas capacidades que a documentação do provedor, na versão em uso, confirmar.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um provedor vende 64 GB de memória às VMs em um host de 32 GB. Qual a razão de comprometimento e qual o risco principal?', 'd', [
          'Razão 0,5; o risco é desperdiçar metade da memória do host, que ficaria sem uso algum',
          'Razão 2,0; o risco é só a CPU ficar mais lenta, sem efeito sobre a memória do host',
          'Razão 1,0, pois a razão só considera a quantidade de VMs e não a quantidade de memória',
          'Razão 2,0; se o uso real passar do físico, o desempenho cai'
        ], 'Razão = vendido ÷ físico = 64 ÷ 32 = 2,0. O perigo é a soma do uso real passar do físico. As outras opções erram a conta, o recurso em risco ou a definição.'),
        mcq('q2', 'Qual descrição corresponde ao balão de memória?', 'a', [
          'Um driver na VM que devolve ao host memória do convidado, reduzindo a memória útil da VM ociosa',
          'Uma cópia de segurança da memória da VM guardada em armazenamento de objetos',
          'Um mecanismo do lado do cliente que aumenta automaticamente a memória física do host quando o uso passa de um limite',
          'Um limite que impede qualquer VM de usar mais de 50% da memória do host, para dar folga'
        ], 'O balão é cooperativo e transfere páginas da VM ociosa para o host. Não é backup, não cria memória física nova e não é um teto fixo de 50%.'),
        mcq('q3', 'Uma VM mostra aumento de latência e alto steal time, embora o código não tenha mudado e a CPU da VM não esteja 100% ocupada. Qual a hipótese mais plausível?', 'd', [
          'Um bug de memória do próprio aplicativo, que o steal time mede diretamente',
          'Falta de espaço em disco na VM, que aparece como steal time',
          'Erro de DNS entre a VM e o balanceador',
          'Disputa por CPU física com outras VMs no host (vizinho barulhento)'
        ], 'Steal time é o tempo em que a vCPU quis rodar e o núcleo físico estava com outra VM. Disco cheio, DNS e bugs de memória não são medidos por esse indicador.'),
        fill('q4', 'Complete com o nome da métrica que mede o tempo em que a vCPU quis executar, mas o núcleo físico estava ocupado com outra VM.', `mpstat | grep "%___"   # tempo de roubo de CPU (steal)`, ['steal'], 'Steal time é a fração de tempo em que a vCPU ficou esperando por um núcleo físico ocupado por outra VM.'),
        mcq('q5', 'Em uma migração ao vivo, por que as páginas de memória são copiadas em rodadas?', 'd', [
          'Para criptografar cada rodada com uma chave diferente antes de enviá-la ao host de destino',
          'Para permitir que o destino rode um diagnóstico completo entre uma cópia e a seguinte',
          'Porque a rede física só aceita blocos de um tamanho fixo por vez e a memória excede esse tamanho',
          'Porque a VM continua rodando e altera páginas que já foram copiadas'
        ], 'A VM não para durante a cópia, então páginas sujas precisam ser enviadas de novo; quando o resto é pequeno, uma pausa curta basta. Criptografia, diagnóstico e blocos fixos não são o motivo.'),
        mcq('q6', 'Na simulação, a razão 1,5 (6 VMs de 8 GB em um host de 32 GB) apresentou cerca de 16% de pressão e a razão 1,25 cerca de 1,7%. O que isso mostra?', 'a', [
          'A pressão cresce bem mais rápido que a razão, então o risco sobe depressa ao ultrapassar certo ponto',
          'A pressão cresce de forma linear com a razão de comprometimento',
          'Qualquer razão acima de 1,0 gera pressão em 100% do tempo',
          'A razão não influencia a pressão: depende só do tamanho do host'
        ], 'Subir a razão de 1,25 para 1,5 (20%) multiplicou a pressão por quase dez. Não é linear, nem 100%, nem independente da razão.'),
        mcq('q7', 'Uma carga de banco de dados é muito sensível à latência de cauda. Qual escolha reduz o risco de interferência de vizinhos?', 'a', [
          'Usar instâncias de desempenho dedicado ou garantido e monitorar steal time e latência',
          'Escolher a instância mais barata disponível, já que todas compartilham o mesmo desempenho',
          'Desativar o monitoramento para não gerar carga',
          'Colocar várias cópias do banco na mesma VM para dividir o tráfego entre elas'
        ], 'Instâncias dedicadas ou garantidas reduzem a disputa por CPU e memória, e as métricas permitem diagnosticar interferência. As outras opções ignoram o problema ou o agravam.'),
        fill('q8', 'Complete com o nome da técnica que move uma VM em execução de um host para outro sem desligá-la.', `# migração de VM: copia a memória enquanto roda
migracao = "ao ___"`, ['vivo', 'live'], 'Migração ao vivo copia a memória em rodadas com a VM em execução e faz uma pausa final curta para concluir a troca de host.')
      ]
    },
    {
      id: 'cca-04-armazenamento-de-objetos-por-dentro',
      title: 'Armazenamento de objetos por dentro',
      goal: 'Entender como um armazenamento de objetos particiona o espaço de chaves, separa índice de metadados e dados, grava várias réplicas e por que listar é caro e chaves sequenciais criam pontos quentes.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Objeto, chave e espaço de nomes plano',
            'Um armazenamento de objetos guarda objetos: um bloco de bytes imutável, uma chave (o nome) e metadados (tamanho, tipo, data, marcadores). O espaço de nomes é PLANO: não existem pastas de verdade. Um nome como logs/2026-01-03/req-001 é uma única chave; o «logs/» é só um prefixo que as ferramentas usam para simular pastas. As operações básicas são gravar (PUT), ler (GET), apagar (DELETE) e listar por prefixo (LIST). Objetos são imutáveis: para mudar um byte você grava o objeto inteiro de novo (o serviço troca a versão atual). Por isso o armazenamento de objetos serve bem para arquivos grandes, fotos, backups e logs, e mal para edições parciais frequentes. Consequência prática: «renomear uma pasta» significa copiar e apagar cada objeto com aquele prefixo.'
          ),
          sl(
            'Particionamento do espaço de chaves',
            'Para escalar, o serviço divide as chaves em partições, cada uma atendida por um conjunto de nós. Há duas estratégias. Por FAIXA: cada partição guarda um intervalo ordenado de chaves (de «a» a «f», de «f» a «m»...). A listagem por prefixo é eficiente (as chaves vizinhas estão juntas), mas chaves sequenciais, como datas ou números crescentes, fazem todas as escritas novas caírem na mesma partição: um ponto quente (hotspot). Por HASH: a partição é decidida por uma função de hash da chave, o que espalha a carga uniformemente, mas destrói a ordem: listar um prefixo exige consultar todas as partições. Muitos serviços usam faixas e dividem automaticamente partições quentes, mas a divisão leva tempo; um pico repentino em um prefixo sequencial pode ser limitado antes de a partição se dividir. Boa prática: espalhar o início do nome (um sufixo ou prefixo aleatório curto) quando se espera alto volume de escrita, conforme a documentação do provedor na versão em uso.'
          ),
          sl(
            'Índice de metadados separado dos dados',
            'Por dentro, um objeto vira duas coisas. O ÍNDICE DE METADADOS mapeia chave para localização, tamanho, versão e verificação de integridade; é pequeno, consultado em toda operação e precisa ser consistente. Os DADOS ficam em nós de armazenamento, em pedaços replicados. Ler um objeto é: consultar o índice, descobrir onde estão os bytes, buscar neles. Gravar é: escolher nós, enviar os bytes, e só ENTÃO atualizar o índice para apontar para o novo conteúdo. Essa ordem é importante: se a falha acontecer no meio, sobram bytes órfãos (lixo que uma coleta posterior apaga), mas o índice nunca aponta para dados que não existem. O índice é o ponto de coordenação do sistema, então é nele que o desenho mais investe em replicação forte.'
          ),
          sl(
            'Escrita em várias réplicas',
            'Para durabilidade, cada objeto é gravado em várias réplicas (ou codificado, tema da próxima lição), em domínios de falha diferentes (hosts, racks, zonas). O serviço só confirma ao cliente depois que um número mínimo de réplicas confirmou a gravação em mídia durável (por exemplo, 2 de 3). Isso é um quórum de escrita: confirmar com menos de cópias seguras prometeria uma durabilidade que não existe, porque se o único nó que recebeu o dado falhar, o dado confirmado some. Se não há réplicas suficientes vivas, a escrita é recusada ou espera; a disponibilidade de escrita cai para preservar a durabilidade. Para leitura após escrita, muitos serviços modernos oferecem consistência forte sobre o objeto, mas listagens e propagação entre regiões podem ser eventuais: confira a documentação do provedor, na versão em uso, e não assuma.'
          ),
          sl(
            'Listagem é cara e segurança de buckets',
            'Listar não é consultar um ponto: é percorrer o índice em ordem, devolvendo páginas (paginação com um marcador de continuação) e, em partição por hash, consultar várias partições. Listar milhões de objetos é lento e pode ter custo por requisição. Alternativas: manter um índice próprio num banco, usar relatórios de inventário do provedor e desenhar os nomes para que a consulta frequente seja por prefixo estreito. Do lado de segurança, o erro mais comum e mais caro em armazenamento de objetos é a configuração errada: deixar o contêiner (bucket) com leitura pública sem querer expõe dados pessoais. Padrão seguro: acesso privado, política com privilégio mínimo, bloqueio de acesso público ligado, criptografia em repouso e em trânsito, versionamento e registros de acesso sem conteúdo pessoal. Mesmo um nome de objeto pode ser dado pessoal (nome.sobrenome.pdf): evite nomes assim.'
          ),
          sl(
            'Simulação executada: partição por faixa e por hash',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. São 4 partições. part_por_faixa compara a chave com o início de cada faixa (l, m, n, o), e part_por_hash usa os dados de um hash MD5 módulo 4. Geram-se 100 chaves de log com datas crescentes e 20 de fotos. O programa conta quantos objetos caem em cada partição, lista as partições tocadas ao listar o prefixo de um dia e simula uma escrita com 3 réplicas que confirma com 2.',
            `# Simulação didática: armazenamento de objetos por dentro
import hashlib
PARTS = 4
FAIXAS = ['l', 'm', 'n', 'o']   # início de cada faixa do espaço de chaves

def part_por_faixa(chave):
    p = 0
    for i, ini in enumerate(FAIXAS):
        if chave >= ini:
            p = i
    return p

def part_por_hash(chave):
    return int(hashlib.md5(chave.encode()).hexdigest(), 16) % PARTS

chaves = ['logs/2026-01-%02d/req-%03d' % (d, n) for d in range(1, 11) for n in range(10)]
chaves += ['fotos/img-%03d' % i for i in range(20)]
for nome, f in (('faixa', part_por_faixa), ('hash', part_por_hash)):
    cont = [0] * PARTS
    for k in chaves:
        cont[f(k)] += 1
    print('particionamento por', nome, '-> objetos por partição:', cont)
# listagem por prefixo: quantas partições precisam ser consultadas
prefixo = 'logs/2026-01-03/'
sel = [k for k in chaves if k.startswith(prefixo)]
print('listar', prefixo, '->', len(sel), 'objetos')
print('partições tocadas (faixa):', sorted({part_por_faixa(k) for k in sel}))
print('partições tocadas (hash): ', sorted({part_por_hash(k) for k in sel}))

# escrita com 3 réplicas: confirma ao cliente com 2 confirmações
def escrever(replicas_vivas):
    ack = len(replicas_vivas)
    return 'confirmado' if ack >= 2 else 'falhou (só %d de 3)' % ack

print(escrever([0, 1, 2]), '|', escrever([0, 2]), '|', escrever([1]))`
          ),
          sl(
            'Lendo a saída',
            'Saída real. Por faixa, as 120 chaves foram todas para a partição 0: os nomes começam com «l» (logs) e «f» (fotos), e as duas letras caem na primeira faixa, e um aumento de escrita satura essa partição enquanto as outras ficam ociosas. Por hash, a distribuição é 22, 38, 30 e 30, razoavelmente uniforme. O preço aparece na listagem do prefixo de um dia (10 objetos): por faixa toca só a partição 0; por hash, as 4 partições (0, 1, 2 e 3), porque os 10 objetos se espalharam. Não há solução gratuita: faixa favorece listagem e sofre com pontos quentes; hash favorece escrita e encarece listagem. Na última linha, com 3 e 2 réplicas vivas a escrita é confirmada; com 1 viva, falha, porque ficaria sem a segunda cópia que a durabilidade exige.',
            `particionamento por faixa -> objetos por partição: [120, 0, 0, 0]
particionamento por hash -> objetos por partição: [22, 38, 30, 30]
listar logs/2026-01-03/ -> 10 objetos
partições tocadas (faixa): [0]
partições tocadas (hash):  [0, 1, 2, 3]
confirmado | confirmado | falhou (só 1 de 3)`
          )
        ]
      },
      questions: [
        mcq('q1', 'Um sistema grava logs com chaves como logs/2026-01-03/req-001, crescentes no tempo, em um armazenamento particionado por faixa. Em um pico de escrita, o que tende a acontecer?', 'c', [
          'A carga se distribui sozinha de forma perfeita, pois cada objeto é gravado de forma independente',
          'O índice de metadados se divide em tantos pedaços quantos são os objetos gravados durante o pico',
          'Todas as escritas novas caem na faixa final e saturam uma partição',
          'Os objetos são recusados porque nomes que contêm datas não são permitidos em um bucket'
        ], 'Chaves sequenciais são vizinhas no espaço ordenado, então concentram as escritas na mesma partição (ponto quente). Não há distribuição automática instantânea, o índice não se divide por objeto e datas em nomes são permitidas.'),
        mcq('q2', 'Em um serviço com 4 partições por hash, 10 objetos do mesmo prefixo se espalharam pelas 4 partições. O que isso implica ao listar esse prefixo?', 'c', [
          'A listagem é mais rápida, pois cada partição devolve só os próprios objetos',
          'O hash mantém a ordem das chaves, então a listagem consulta só a partição 0 e termina rápido',
          'Consulta várias partições e reúne os resultados, o que a torna mais cara que por faixa',
          'A listagem deixa de ser possível, pois o hash não permite buscar objetos por prefixo de nome'
        ], 'O hash espalha chaves vizinhas, então um prefixo envolve várias partições. Ele não preserva a ordem e a listagem continua possível, apenas mais cara.'),
        mcq('q3', 'Um armazenamento grava objetos em 3 réplicas e confirma com 2. Só uma réplica está viva. Por que recusar a escrita em vez de confirmar com 1?', 'b', [
          'Porque o cliente só pode gravar quando as 3 réplicas estão disponíveis',
          'Porque uma única cópia viola a durabilidade prometida: se esse nó falhar, o dado já confirmado se perde',
          'Porque o índice de metadados não aceita registros com menos de 3 locais',
          'Porque a rede não suporta confirmações de um único nó'
        ], 'O quórum de escrita existe para que um dado confirmado esteja em mais de um lugar. A regra de «3 de 3», uma limitação do índice ou da rede não é o motivo.'),
        fill('q4', 'Complete com o nome do índice que mapeia a chave do objeto para a localização, o tamanho e a versão dos bytes.', `# O índice de ___ mapeia a chave -> onde estão os bytes do objeto`, ['metadados', 'metadata', 'metadado'], 'O índice de metadados é o ponto de coordenação: consultado em toda leitura e atualizado só depois de os bytes estarem gravados.'),
        mcq('q5', 'Em um bucket, alguém «renomeia a pasta» fotos/2025 para fotos/arquivo-2025, e a operação demora para milhares de arquivos. Por quê?', 'c', [
          'Porque pastas são estruturas reais e renomeá-las exige reorganizar o disco',
          'Porque o serviço bloqueia o bucket inteiro durante a renomeação',
          'Porque não há pastas: o prefixo faz parte da chave, e renomear significa copiar e apagar cada objeto',
          'Porque renomear apaga a criptografia dos objetos, que precisa ser refeita'
        ], 'No espaço de nomes plano, o nome completo é a chave. Renomear o prefixo é, objeto a objeto, uma cópia seguida de remoção. Pastas reais, bloqueio total e perda de criptografia não são o mecanismo.'),
        mcq('q6', 'Para mudar 1 byte em um objeto de 1 GB, o que o armazenamento de objetos normalmente exige?', 'b', [
          'Enviar só o byte alterado, que é aplicado no lugar',
          'Regravar o objeto inteiro como uma nova versão',
          'Reiniciar o bucket para liberar o bloqueio',
          'Converter o objeto em bloco antes de poder editá-lo'
        ], 'Objetos são imutáveis; a alteração vira um novo objeto completo. Por isso o serviço é ruim para edições parciais frequentes, onde bloco, arquivo ou banco se adaptam melhor.'),
        mcq('q7', 'Por que o serviço grava os bytes nas réplicas antes de atualizar o índice de metadados?', 'd', [
          'Porque o índice é mais lento que os nós de dados e, por isso, precisa ficar por último na sequência',
          'Para que o cliente receba a confirmação mais cedo, sem esperar os nós de dados terminarem a gravação em disco',
          'Para que o índice possa ser apagado depois da leitura',
          'Porque assim uma falha no meio deixa só bytes órfãos, recolhíveis, e o índice nunca aponta para dados inexistentes'
        ], 'Atualizar o índice por último é um commit seguro: o pior caso é lixo recolhível, não uma referência quebrada. Velocidade do índice, confirmação antecipada e apagamento do índice não são o motivo.'),
        fill('q8', 'Em um serviço com 4 partições por hash, listar um prefixo cujos 10 objetos se espalharam por todas as partições consulta quantas partições? Responda com um número.', `particoes_consultadas = ___   # hash, 4 partições, 10 objetos espalhados`, ['4', 'quatro'], 'Com hash os objetos do prefixo caem em todas as partições, então a listagem consulta as 4 e junta os resultados.')
      ]
    },
    {
      id: 'cca-05-codificacao-de-apagamento-e-durabilidade',
      title: 'Codificação de apagamento e durabilidade',
      goal: 'Comparar réplicas e codificação de apagamento em sobrecarga de espaço, tolerância a falhas, custo de leitura e de reconstrução, e calcular a probabilidade de perda sob falhas independentes.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Durabilidade e disponibilidade não são a mesma coisa',
            'Durabilidade é a probabilidade de um dado NÃO se perder ao longo do tempo. Disponibilidade é a probabilidade de conseguir acessá-lo agora. Um objeto pode estar íntegro e indisponível (a região está fora do ar) ou, mais raramente, ao contrário. A durabilidade vem de redundância: guardar informação suficiente em lugares independentes para que a perda de alguns discos, servidores ou zonas não destrua o dado. Existem duas famílias de redundância: réplicas (cópias inteiras) e codificação de apagamento (erasure coding, pedaços de dados mais pedaços de paridade). Aqui você aprende o mecanismo e o custo de cada uma, usando números.'
          ),
          sl(
            'Réplicas: simples e caras em espaço',
            'Com R réplicas, cada objeto é copiado R vezes em domínios de falha diferentes. Sobrecarga de espaço: R vezes (três réplicas = 3x o tamanho). Tolera a perda de R-1 cópias. Ler é barato: uma cópia basta. Reconstruir depois de uma falha é barato: copia-se uma réplica sã para um disco novo. Escrever exige enviar o objeto inteiro a R nós. É o desenho preferido para dados quentes, de acesso frequente e de baixa latência, e para objetos pequenos, onde o custo de espaço absoluto é pequeno. Desvantagem: em petabytes, pagar 3x é caro.'
          ),
          sl(
            'Codificação de apagamento',
            'Na codificação de apagamento (k, m), o objeto é dividido em k pedaços de dados, e o sistema calcula m pedaços de paridade; ao todo são k+m pedaços, espalhados em k+m domínios de falha. A propriedade central: QUALQUER k dos k+m pedaços bastam para reconstruir o objeto original. Logo, tolera a perda de até m pedaços. A sobrecarga de espaço é (k+m)/k. Exemplo: k=6 e m=3 guarda 9 pedaços, tolera 3 perdas e custa 1,5x; três réplicas custam 3x e toleram 2 perdas. A matemática usada em produção (códigos do tipo Reed-Solomon) é mais elaborada do que o exemplo da próxima parte, mas a ideia é a mesma: redundância calculada em vez de cópia bruta.'
          ),
          sl(
            'Paridade simples com XOR',
            'O exemplo mais simples de codificação é a paridade com XOR (OU exclusivo): para pedaços A, B e C, a paridade é P = A xor B xor C. O XOR tem a propriedade de que x xor x = 0 e x xor 0 = x. Se o pedaço B se perder, basta calcular A xor C xor P: o resultado é B, porque os termos A e C se cancelam com os do P. Aqui m = 1: sobrevive à perda de um pedaço qualquer, com sobrecarga de apenas 4/3 para k = 3. Para tolerar mais perdas é preciso mais paridades calculadas com álgebra mais rica (daí os códigos de Reed-Solomon), mas o princípio, reconstruir o que falta a partir do que sobrou, é o mesmo.'
          ),
          sl(
            'Os custos da codificação',
            'A economia de espaço tem preço. LEITURA DEGRADADA: se um pedaço está indisponível, ler o objeto exige ler k pedaços e fazer contas, em vez de uma cópia. RECONSTRUÇÃO: repor um pedaço perdido exige ler k outros pedaços e recalcular, então o tráfego de rede e CPU do reparo é cerca de k vezes maior do que copiar uma réplica (amplificação de reparo). ESCRITA: calcular a paridade e enviar k+m pedaços a nós distintos. OBJETOS PEQUENOS: dividir um objeto minúsculo em pedaços muito pequenos gera sobrecarga de metadados e de operações que anula o ganho. Por isso é comum usar réplicas para dados quentes e pequenos, e codificação para dados frios e grandes (arquivos antigos, backups). Quanto mais lento o reparo, maior a janela em que uma segunda falha pode destruir o dado, então reparo rápido faz parte da durabilidade.'
          ),
          sl(
            'Simulação executada: paridade e probabilidade de perda',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A primeira parte calcula a paridade XOR de três bytes de exemplo, apaga um pedaço e o reconstrói. A segunda calcula, com math.comb, a probabilidade de um objeto se perder em um período se cada pedaço falha de forma INDEPENDENTE com probabilidade p = 1% (valor fictício): há perda quando falham mais pedaços do que o esquema tolera.',
            `# Simulação didática: paridade simples e durabilidade
from math import comb

dados = [0b10110010, 0b01101100, 0b11100001]       # 3 pedaços de dados
paridade = dados[0] ^ dados[1] ^ dados[2]          # 1 pedaço de paridade (XOR)
print('paridade:', format(paridade, '08b'))
perdido = 1                                        # o pedaço 1 some
restantes = [d for i, d in enumerate(dados) if i != perdido]
rec = restantes[0] ^ restantes[1] ^ paridade
print('reconstruído:', format(rec, '08b'), '| original:', format(dados[perdido], '08b'), '| igual:', rec == dados[perdido])

def p_perda(n, tolera, p):
    # perda se falharem MAIS que 'tolera' dos n pedaços (falhas independentes)
    return sum(comb(n, k) * p**k * (1 - p)**(n - k) for k in range(tolera + 1, n + 1))

p = 0.01
print('esquema       pedaços  sobrecarga  tolera  P(perda no período)')
for nome, n, k in (('3 réplicas', 3, 1), ('EC k=6 m=3', 9, 6), ('EC k=10 m=4', 14, 10)):
    tol = n - k
    print(nome.ljust(13), str(n).ljust(8), str(round(n / k, 2)).ljust(11), str(tol).ljust(7), '%.2e' % p_perda(n, tol, p))
print('leitura normal: réplica lê 1 cópia; EC k=6 lê 6 pedaços')
print('reconstruir 1 pedaço perdido: réplica copia 1 cópia; EC k=6 lê 6 pedaços')`
          ),
          sl(
            'Lendo a saída e as ressalvas',
            'Saída real. A paridade 00111111 permitiu reconstruir o pedaço 01101100 idêntico ao original. Na tabela, três réplicas têm probabilidade de perda de 1e-6 com 3x de espaço. A codificação 6+3 tem 1,21e-6, a mesma ordem de grandeza, com apenas 1,5x. A 10+4 tem 1,86e-7 (cerca de cinco vezes menor) com 1,4x. Ou seja: a codificação oferece durabilidade equivalente ou melhor com menos da metade do espaço. Ressalvas importantes: a conta supõe falhas independentes; falhas correlacionadas (mesmo rack, mesma zona, mesmo lote de discos, erro de software, exclusão acidental) quebram essa hipótese, então os pedaços devem ser espalhados por domínios de falha distintos e o dado importante precisa de backup e versionamento contra erro humano. Os valores de p do exemplo são fictícios e não representam nenhum serviço real.',
            `paridade: 00111111
reconstruído: 01101100 | original: 01101100 | igual: True
esquema       pedaços  sobrecarga  tolera  P(perda no período)
3 réplicas    3        3.0         2       1.00e-06
EC k=6 m=3    9        1.5         3       1.21e-06
EC k=10 m=4   14       1.4         4       1.86e-07
leitura normal: réplica lê 1 cópia; EC k=6 lê 6 pedaços
reconstruir 1 pedaço perdido: réplica copia 1 cópia; EC k=6 lê 6 pedaços`
          )
        ]
      },
      questions: [
        mcq('q1', 'Um sistema guarda 600 GB de dados úteis em codificação de apagamento 6+3. Quanto de espaço bruto é necessário, e quanto seria com 3 réplicas?', 'b', [
          '600 GB com codificação e 1800 GB com réplicas',
          '900 GB com codificação e 1800 GB com réplicas',
          '1800 GB com codificação e 900 GB com réplicas',
          '900 GB com codificação e 900 GB com réplicas'
        ], 'A sobrecarga é (6+3)/6 = 1,5, logo 600 x 1,5 = 900 GB; três réplicas custam 3 x 600 = 1800 GB. As outras opções erram o fator ou trocam os esquemas.'),
        mcq('q2', 'Em uma codificação 10+4, quantos pedaços podem ser perdidos sem que o objeto seja perdido?', 'a', [
          '4',
          '10',
          '14',
          '5'
        ], 'Qualquer 10 dos 14 pedaços reconstroem o objeto, então até m = 4 pedaços podem faltar. Perder 5 deixaria só 9, abaixo de k.'),
        mcq('q3', 'Por que reparar um pedaço perdido em codificação 6+3 gera muito mais tráfego do que repor uma réplica de um esquema com 3 cópias?', 'c', [
          'Porque os pedaços codificados são sempre maiores que o objeto original',
          'Porque as réplicas são recriadas por um serviço de cópia mais eficiente',
          'Porque é preciso ler k = 6 pedaços de outros nós para recalcular o que faltou, enquanto a réplica é copiada de uma única cópia sã',
          'Porque a codificação exige criptografar cada pedaço de novo durante o reparo'
        ], 'A reconstrução lê k pedaços e recalcula, amplificando o tráfego de reparo em cerca de k vezes. Pedaços não são maiores que o objeto, não há serviço especial de cópia e a criptografia não é a causa.'),
        fill('q4', 'Complete com o nome da operação lógica usada na paridade simples de pedaços (OU exclusivo).', `# paridade simples: aplica a operação ___ (OU exclusivo) entre os pedaços`, ['xor'], 'O XOR permite reconstruir um pedaço ausente: o XOR dos pedaços restantes com a paridade devolve o que faltava.'),
        mcq('q5', 'Qual carga é melhor candidata a codificação de apagamento, e qual a candidata a réplicas?', 'a', [
          'Codificação para arquivos grandes e frios; réplicas para dados quentes e pequenos',
          'Codificação para milhões de objetos minúsculos que precisam de leitura imediata; réplicas para arquivos antigos de baixo acesso',
          'As duas servem igualmente para qualquer carga, sem diferença relevante de custo ou de desempenho entre elas',
          'Codificação para dados quentes, porque a leitura degradada é mais rápida que a leitura de uma réplica'
        ], 'Dados frios e grandes se beneficiam da economia de espaço e aceitam leitura e reparo mais caros; dados quentes e pequenos pedem a leitura simples das réplicas. As demais opções invertem ou ignoram os custos.'),
        mcq('q6', 'Com p = 1% de falha por pedaço e falhas independentes, 3 réplicas tiveram probabilidade de perda de 1,00e-6 com 3x de espaço, e 6+3 teve 1,21e-6 com 1,5x. Qual a conclusão mais razoável?', 'd', [
          'Três réplicas são cem vezes mais duráveis, pois custam o dobro do espaço',
          'A codificação 6+3 é inutilizável por ter probabilidade de perda maior que a das réplicas, mesmo com menos espaço',
          'Durabilidade e espaço não têm relação',
          'Mesma ordem de grandeza com metade do espaço; ajustando k e m dá para obter durabilidade maior'
        ], 'As probabilidades são parecidas (1e-6 contra 1,21e-6), e a codificação usa metade do espaço. 10+4 chega a 1,86e-7 com 1,4x. As outras conclusões distorcem os números.'),
        mcq('q7', 'Uma equipe espalha todos os 9 pedaços de um objeto 6+3 em discos do mesmo rack. Qual o problema?', 'b', [
          'A codificação de apagamento não funciona quando todos os pedaços estão em um único rack',
          'Os pedaços ficam correlacionados: a falha do rack leva todos de uma vez',
          'O rack precisa ter exatamente 9 discos, nem mais nem menos',
          'O tráfego de leitura aumenta, mas a durabilidade continua igual à de pedaços espalhados'
        ], 'A redundância só protege se os pedaços falham de forma independente; espalhá-los em racks ou zonas diferentes preserva essa hipótese. O rack pode ter qualquer número de discos, e a durabilidade cai, não permanece igual.'),
        fill('q8', 'Qual a sobrecarga de espaço (fator) de uma codificação com k=10 e m=4? Responda com o número.', `sobrecarga = (10 + 4) / 10   # = ___`, ['1.4', '1,4'], 'A sobrecarga é (k+m)/k = 14/10 = 1,4, bem menor que os 3x de três réplicas.')
      ]
    },
    {
      id: 'cca-06-blocos-e-arquivos-distribuidos',
      title: 'Blocos e arquivos distribuídos',
      goal: 'Entender como volumes de bloco replicam gravações (cadeia e quórum), como sistemas de arquivos compartilhados tratam metadados, cache e concorrência, e evitar perda de atualização e corrupção por anexo duplo.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Armazenamento em bloco distribuído',
            'Um volume de bloco é um disco virtual: uma sequência de blocos de tamanho fixo (por exemplo, 4 KB) que a VM formata e usa como disco local. Por dentro, o volume é dividido em segmentos, cada segmento é replicado em vários servidores de armazenamento, e a VM acessa tudo pela rede. Requisitos: latência baixa e previsível e durabilidade ANTES da confirmação: uma gravação só é confirmada à VM depois que as réplicas a registraram em mídia durável. Instantâneos (snapshots) costumam usar copy-on-write: gravar uma nova versão do bloco em outro lugar e manter a antiga referenciada. Um volume comum é anexado a UMA VM por vez; compartilhar o mesmo volume entre várias VMs exige um sistema de arquivos próprio para isso, não um sistema comum.'
          ),
          sl(
            'Replicação em cadeia',
            'Na replicação em cadeia, os nós formam uma fila: cabeça, meio, cauda. A escrita entra pela cabeça e é repassada de nó em nó até a cauda, que confirma ao cliente (ack). As leituras vão para a cauda, que só contém escritas já aplicadas por todos os nós: por isso a leitura é fortemente consistente. Vantagens: boa vazão, pois cada nó envia os dados para um só vizinho, e consistência simples. Desvantagens: a latência da escrita soma todos os saltos, e se UM nó da cadeia falha, as escritas param até um coordenador (um serviço de configuração) remover o nó e reconectar a cadeia. A cadeia depende, portanto, de um bom detector de falhas e de um serviço de coordenação confiável.'
          ),
          sl(
            'Replicação por quórum',
            'Na replicação por quórum, quem escreve envia a gravação a todas as N réplicas e considera concluída quando W delas confirmam; sem líder único, as escritas continuam enquanto no máximo N-W réplicas falharem. Em N = 3 com W = 2, uma réplica pode cair sem parar nada; com duas fora, a escrita é recusada para não prometer o que não se garante. A latência é a do segundo mais rápido (e não do mais lento), o que suaviza nós lentos. A contrapartida é que a leitura precisa consultar R réplicas e escolher a versão mais nova (próxima lição). Para o outro grande desenho, com líder, consenso e replicação de máquina de estados, veja o curso de Computação Distribuída.'
          ),
          sl(
            'Sistemas de arquivos compartilhados e perda de atualização',
            'Um sistema de arquivos distribuído (para várias VMs montarem a mesma pasta) tem hierarquia de diretórios, permissões, bloqueios e vários clientes simultâneos. O servidor de METADADOS (diretórios, tamanhos, permissões) é um possível gargalo e ponto de falha, então costuma ser replicado ou particionado. Os clientes usam cache local para ganhar velocidade, e daí vem a questão da consistência: quando A grava, quando B enxerga? Alguns sistemas oferecem semântica forte (como a de um disco local), outros consistência relaxada ou por abertura e fechamento. O perigo clássico é a PERDA DE ATUALIZAÇÃO: A e B leem a versão 1, A grava, B grava por cima sem saber, e a edição de A some. A defesa é a gravação condicional (compare-and-swap): «só grave se a versão ainda for a que li». Quem perde a corrida recebe um conflito, relê e refaz.'
          ),
          sl(
            'Falhas típicas e como escolher',
            'Falhas clássicas: (1) anexo duplo: o mesmo volume de bloco, com sistema de arquivos comum, montado em duas VMs que gravam ao mesmo tempo, o que corrompe o sistema de arquivos; a defesa é anexo único, um sistema de arquivos próprio para múltiplos escritores e o fencing (cercar o antigo dono para ele não escrever mais depois de perder a vez). (2) Cache desatualizado no cliente após uma gravação em outro cliente. (3) Metadados lentos em diretórios com milhões de arquivos pequenos. Escolha por uso: banco de dados ou disco de uma VM = volume de bloco; várias VMs lendo e escrevendo arquivos numa hierarquia de pastas = sistema de arquivos compartilhado; fotos, backups e arquivos estáticos em grande volume = armazenamento de objetos (lição «Armazenamento de objetos por dentro»). Segurança: criptografia em repouso, permissões mínimas por montagem e instantâneos protegidos contra apagamento acidental.'
          ),
          sl(
            'Simulação executada: cadeia, quórum e gravação condicional',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A função cadeia só aceita a escrita se os três nós estão vivos e conta os saltos até a cauda; a função quorum confirma se pelo menos W = 2 réplicas estão vivas. Depois um arquivo é um dicionário com versão e texto: dois clientes leem a versão 1; gravar_cego sobrescreve sem checar e gravar_cas só grava se a versão ainda for a lida.',
            `# Simulação didática: replicação em cadeia x quórum e arquivo compartilhado
def cadeia(nos_vivos):
    # a escrita percorre cabeça -> meio -> cauda; só a cauda confirma
    if nos_vivos != ['cabeca', 'meio', 'cauda']:
        return 'escrita parada: cadeia quebrada, precisa de reconfiguração'
    return 'ack da cauda após %d saltos' % (len(nos_vivos) - 1)

print('cadeia ok  :', cadeia(['cabeca', 'meio', 'cauda']))
print('meio caiu  :', cadeia(['cabeca', 'cauda']))

def quorum(vivos, w=2):
    return 'ok (%d acks)' % vivos if vivos >= w else 'indisponível (%d acks, precisa %d)' % (vivos, w)

print('quórum 3/3 :', quorum(3))
print('quórum 2/3 :', quorum(2))
print('quórum 1/3 :', quorum(1))

# arquivo compartilhado: dois clientes editam a mesma versão
arq = {'versao': 1, 'texto': 'base'}

def gravar_cego(texto):
    arq['texto'] = texto
    arq['versao'] += 1

def gravar_cas(texto, versao_lida):
    if arq['versao'] != versao_lida:
        return 'conflito (versão atual %d)' % arq['versao']
    arq['texto'] = texto
    arq['versao'] += 1
    return 'gravado'

v_a = v_b = arq['versao']       # os dois leram a versão 1
gravar_cego('edicao-A')
gravar_cego('edicao-B')
print('cego:', arq)
arq.update(versao=1, texto='base')
ra = gravar_cas('edicao-A', v_a)
rb = gravar_cas('edicao-B', v_b)
print('CAS : A', ra, '| B', rb, '->', arq)`
          ),
          sl(
            'Lendo a saída',
            'Saída real. Cadeia íntegra: confirmação da cauda depois de 2 saltos. Com o nó do meio fora, a escrita fica parada até reconfigurar. O quórum 2 de 3 tolera uma falha; com apenas 1 réplica viva, é indisponível (1 ack, precisa de 2). No arquivo compartilhado, a gravação cega terminou com versão 3 e texto edicao-B: a edição de A foi sobrescrita sem aviso. Com compare-and-swap, A gravou, e B recebeu «conflito (versão atual 2)», sem destruir o trabalho de A; B deve reler, mesclar e tentar de novo. É o mesmo princípio do bloqueio otimista usado em bancos de dados, agora aplicado a arquivos.',
            `cadeia ok  : ack da cauda após 2 saltos
meio caiu  : escrita parada: cadeia quebrada, precisa de reconfiguração
quórum 3/3 : ok (3 acks)
quórum 2/3 : ok (2 acks)
quórum 1/3 : indisponível (1 acks, precisa 2)
cego: {'versao': 3, 'texto': 'edicao-B'}
CAS : A gravado | B conflito (versão atual 2) -> {'versao': 2, 'texto': 'edicao-A'}`
          )
        ]
      },
      questions: [
        mcq('q1', 'Em uma replicação em cadeia com cabeça, meio e cauda, o nó do meio cai. O que acontece com as escritas até haver reconfiguração?', 'c', [
          'A cabeça passa a confirmar sozinha, sem esperar ninguém',
          'A cauda reinicia a cadeia sozinha em outro nó, sem depender de um serviço de coordenação para reconectar os demais',
          'As escritas ficam paradas, pois a cadeia está quebrada, até um coordenador remover o nó e reconectar os demais',
          'As escritas seguem normalmente, pois o meio é opcional'
        ], 'Na cadeia, cada escrita precisa percorrer todos os nós até a cauda. Sem o meio ela não chega, e é o serviço de coordenação que reconfigura. Confirmar na cabeça ou seguir sem o meio quebraria a consistência.'),
        mcq('q2', 'Em N = 3 com W = 2, quantas réplicas podem estar fora do ar sem que as escritas parem?', 'a', [
          '1',
          '0',
          '2',
          '3'
        ], 'São necessárias 2 confirmações de 3, então 3 - 2 = 1 réplica pode falhar. Com duas fora só haveria 1 ack e a escrita seria recusada.'),
        mcq('q3', 'Dois clientes leram a versão 1 de um arquivo e gravam sem checar versão: A grava «edicao-A», depois B grava «edicao-B». Qual o resultado?', 'd', [
          'O arquivo contém as duas edições mescladas automaticamente pelo sistema de arquivos',
          'A segunda gravação é rejeitada pelo sistema de arquivos, que detecta o conflito',
          'O arquivo fica com «edicao-A», pois a primeira gravação tem prioridade sobre as posteriores',
          'O arquivo fica com «edicao-B» e a edição de A se perde sem aviso (perda de atualização)'
        ], 'Sem verificação de versão, a última gravação sobrescreve a anterior (perda de atualização). Mesclar exige lógica da aplicação, e a rejeição só ocorre com gravação condicional.'),
        fill('q4', 'Complete com a segunda palavra da operação de gravação condicional compare-and-___, que só grava se a versão ainda for a lida.', `# gravação condicional: compare-and-___ (só grava se a versão não mudou)`, ['swap'], 'Compare-and-swap compara a versão atual com a lida; se mudou, devolve conflito em vez de sobrescrever.'),
        mcq('q5', 'Na replicação em cadeia, por que as leituras costumam ir à cauda?', 'b', [
          'Porque a cauda é o único nó da cadeia que possui um disco rápido o bastante para servir leituras',
          'Porque a cauda só tem escritas já aplicadas por todos os nós',
          'Porque a cabeça não tem permissão de leitura, já que só recebe as escritas dos clientes',
          'Porque a leitura na cauda dispensa a replicação das escritas nos demais nós da cadeia'
        ], 'A cauda é o ponto onde a escrita se torna confirmada; ler dali garante consistência forte. A velocidade do disco, a permissão da cabeça e a dispensa da replicação não são o motivo.'),
        mcq('q6', 'Várias VMs precisam ler e escrever os mesmos arquivos em uma hierarquia de pastas, simultaneamente. Qual tipo de armazenamento é o mais adequado?', 'c', [
          'Um volume de bloco anexado a todas as VMs com sistema de arquivos comum',
          'Armazenamento de objetos, usando renomeação de pastas para organizar',
          'Um sistema de arquivos compartilhado desenhado para múltiplos clientes, com bloqueios e metadados',
          'Um volume de bloco diferente em cada VM, copiado por script a cada gravação'
        ], 'Sistemas de arquivos compartilhados foram feitos para vários clientes, hierarquia e bloqueios. Bloco anexado a várias VMs com sistema de arquivos comum corrompe; objetos não editam no lugar; copiar por script gera conflitos.'),
        mcq('q7', 'Um volume de bloco com sistema de arquivos comum é montado por engano em duas VMs que gravam ao mesmo tempo. Qual o risco principal e a defesa?', 'a', [
          'Corrupção do sistema de arquivos, pois um não conhece as gravações do outro; usar anexo único ou sistema próprio',
          'Só lentidão, que se resolve com um volume maior e mais rápido',
          'Perda do instantâneo mais recente, resolvida com mais instantâneos automáticos',
          'Aumento do custo de rede entre as duas VMs, que se resolve ativando compressão e otimizando o roteamento dos dados'
        ], 'Sistemas de arquivos comuns assumem um único escritor e se corrompem com dois. Tamanho, instantâneos e compressão não tratam o problema; a defesa é restringir o anexo e cercar o dono antigo.'),
        fill('q8', 'Em N = 3 réplicas com quórum de maioria, quantas confirmações (W) a escrita precisa? Responda com um número.', `acks_necessarios = ___   # W em N = 3, quórum de maioria`, ['2', 'dois'], 'Maioria de 3 é 2: com 2 confirmações a escrita sobrevive à falha de uma réplica, e duas maiorias sempre se intersectam.')
      ]
    },
    {
      id: 'cca-07-consistencia-e-quorum',
      title: 'Consistência e quórum',
      goal: 'Aplicar a regra R+W>N, distinguir consistência forte de eventual, diagnosticar leitura após escrita com atraso de replicação e entender os limites do quórum.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Consistência forte e eventual',
            'Quando um dado é replicado, surge a pergunta: depois que uma escrita termina, o que cada leitura enxerga? Na consistência FORTE, toda leitura que começa depois da confirmação da escrita vê esse valor (ou um mais novo), como se houvesse uma só cópia. Na consistência EVENTUAL, se ninguém mais escrever, as réplicas convergem para o mesmo valor com o tempo, mas uma leitura logo depois da escrita pode devolver o valor antigo. A forte custa latência e disponibilidade (é preciso coordenar réplicas); a eventual é rápida e disponível, mas empurra para a aplicação o cuidado com dados desatualizados. Muitos serviços de nuvem oferecem os dois modos, e a escolha é do cliente, caso a caso.'
          ),
          sl(
            'A regra R + W > N',
            'Em um sistema com N réplicas, uma escrita é confirmada quando W réplicas a gravaram, e uma leitura consulta R réplicas e escolhe a versão mais nova (cada valor leva um número de versão). Se R + W > N, o conjunto de leitura SEMPRE tem pelo menos uma réplica em comum com o conjunto da última escrita confirmada, e portanto a leitura vê a versão mais recente. Exemplo com N = 3: W = 2 e R = 2 (2 + 2 = 4 > 3) garante a interseção; W = 1 e R = 1 (2 não é maior que 3) pode ler uma réplica que ainda não recebeu a escrita. Para o outro lado da moeda: W = N e R = 1 deixa a leitura rápida mas qualquer réplica fora do ar bloqueia as escritas; W = 1 e R = N faz o oposto. Quórum de maioria (W = R = ⌊N/2⌋+1) equilibra os dois e tolera falhas em ambos.'
          ),
          sl(
            'Atraso de replicação e leitura após escrita',
            'Outro cenário comum: um banco com um primário que aceita escritas e réplicas de leitura atualizadas de forma assíncrona. Há um atraso (lag) entre a confirmação no primário e a chegada na réplica. Se a aplicação grava no primário e logo depois lê de uma réplica, pode ver o valor antigo: o usuário salva o perfil, recarrega a página e vê o perfil velho. Isso é a violação da garantia «leitura do que acabei de escrever» (read-your-writes). Defesas baratas: ler do primário por uma janela curta depois de escrever; afinidade de sessão (a mesma sessão lê do mesmo nó que escreveu); carregar na sessão um marcador de versão mínima e só ler de réplicas que já o alcançaram. Defesas caras: replicação síncrona para todas as leituras, que aumenta a latência de escrita.'
          ),
          sl(
            'Limites do quórum',
            'R + W > N NÃO é, sozinho, consistência forte completa. Primeiro, escritas concorrentes ao mesmo item precisam de uma regra de ordenação (relógios, versões ou um líder); sem ela, duas réplicas podem ficar com valores diferentes e a leitura escolhe um deles. Segundo, uma escrita que falha no meio (chegou a menos de W réplicas) deixa o sistema em estado ambíguo: ela pode ou não ser vista por leituras seguintes. Terceiro, sistemas que, para continuar disponíveis, aceitam gravar em réplicas «de reserva» durante uma partição de rede (sloppy quorum) perdem a garantia de interseção até reconciliar. Para detalhes dos protocolos, veja o curso de Computação Distribuída sobre replicação sem líder, e o de consenso para garantias mais fortes. Aqui o essencial é saber quando o quórum basta e quando não.'
          ),
          sl(
            'Simulação executada: quantas leituras saem velhas',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Com N = 3 réplicas, para cada par (W, R) a função leitura_velha repete 20000 vezes: grava a versão 1 em W réplicas sorteadas, lê R réplicas sorteadas e conta quando o máximo lido ainda é a versão 0 (leitura velha). A semente é fixa (42), então a saída é reproduzível. No fim, um exemplo de atraso: a réplica aplica a escrita 2 ticks depois.',
            `# Simulação didática: quórum R e W
import random
random.seed(42)
N = 3

def leitura_velha(W, R, trials=20000):
    velhas = 0
    for _ in range(trials):
        versoes = [0] * N
        for i in random.sample(range(N), W):   # escrita da versão 1 chega a W réplicas
            versoes[i] = 1
        lidas = [versoes[i] for i in random.sample(range(N), R)]
        if max(lidas) == 0:
            velhas += 1
    return velhas / trials

print('W R  R+W>N  leituras_velhas')
for W, R in ((1, 1), (2, 1), (1, 2), (2, 2), (3, 1), (1, 3)):
    print(W, R, '  ', R + W > N, '   ', round(leitura_velha(W, R), 4))
# atraso de replicação: leitura em réplica com lag
lag = 2   # a réplica aplica a escrita 2 ticks depois
for t_leitura in range(0, 4):
    print('leitura no tick', t_leitura, 'após escrever ->', 'vê o novo' if t_leitura >= lag else 'vê o antigo')`
          ),
          sl(
            'Lendo a saída',
            'Saída real. Para (W=1, R=1): R+W = 2, não maior que 3; 66,5% de leituras velhas (teoria: a leitura cai em uma réplica sem a escrita em 2 de 3 casos, 66,7%). Para (2, 1) e (1, 2): 33% (teoria 1/3). Para (2, 2), (3, 1) e (1, 3): R+W > 3 e zero leituras velhas, como a regra promete. Repare que (3, 1) e (1, 3) também garantem a leitura nova, só que com custos opostos: W=3 exige todas as réplicas vivas para escrever, R=3 exige todas para ler. O exemplo de atraso mostra que, com lag de 2 ticks, leituras nos ticks 0 e 1 veem o valor antigo e só a partir do tick 2 veem o novo: é o intervalo em que o usuário «vê o perfil velho».',
            `W R  R+W>N  leituras_velhas
1 1    False     0.6653
2 1    False     0.3347
1 2    False     0.3399
2 2    True     0.0
3 1    True     0.0
1 3    True     0.0
leitura no tick 0 após escrever -> vê o antigo
leitura no tick 1 após escrever -> vê o antigo
leitura no tick 2 após escrever -> vê o novo
leitura no tick 3 após escrever -> vê o novo`
          )
        ]
      },
      questions: [
        mcq('q1', 'Com N = 3 réplicas, qual combinação de W e R garante que toda leitura intersecte a última escrita confirmada?', 'a', [
          'W = 2 e R = 2',
          'W = 1 e R = 1',
          'W = 2 e R = 1',
          'W = 1 e R = 2'
        ], 'R + W precisa ser maior que N: 2 + 2 = 4 > 3. As demais somam 2 ou 3, e portanto podem ler só réplicas sem a escrita.'),
        mcq('q2', 'Com N = 5 e W = 3, qual o menor valor de R que garante a interseção entre leitura e escrita?', 'c', [
          '2',
          '1',
          '3',
          '5 é o único valor possível'
        ], 'É preciso R + 3 > 5, logo R >= 3. Com R = 2 a soma é 5, que não é maior que N, e R = 5 funciona mas não é o menor.'),
        mcq('q3', 'Na simulação com N = 3, o par W = 1, R = 1 teve cerca de 66% de leituras velhas. Qual a explicação do mecanismo?', 'b', [
          'Com W = 1 a escrita é confirmada antes de ser gravada em disco e acaba se perdendo',
          'A escrita chegou a uma réplica e a leitura sorteia outra: em 2 de 3 casos não é a que recebeu a versão nova',
          'O número de versão se perde quando R = 1, pois só é guardado a partir de duas leituras',
          'A leitura de uma única réplica é mais lenta que a de duas e acaba devolvendo dados em cache velhos'
        ], 'Probabilidade de a única réplica lida não conter a escrita é 2/3. Não há perda de gravação, de versão nem relação com a velocidade.'),
        fill('q4', 'Complete a condição de interseção do quórum: a soma R + W precisa ser maior que o número de réplicas, representado pela letra ___.', `R + W > ___   # condição para leituras e escritas se intersectarem`, ['n'], 'A regra R + W > N garante que o conjunto de leitura e o de escrita compartilham ao menos uma réplica.'),
        mcq('q5', 'Um usuário salva o perfil e, ao recarregar a página, vê o perfil antigo. A aplicação grava no primário e lê de réplicas assíncronas. Qual a correção de menor custo?', 'b', [
          'Desativar toda a replicação do banco para que só exista uma cópia dos dados',
          'Ler do primário por uma janela curta depois da escrita, ou usar afinidade de sessão',
          'Aumentar o número de réplicas de leitura para diluir a carga e reduzir o tempo de resposta de cada uma',
          'Pedir ao usuário que recarregue a página várias vezes até o perfil aparecer'
        ], 'O problema é o atraso de replicação: direcionar as leituras logo após a escrita para uma fonte atualizada resolve sem custo global. Desativar replicação perde disponibilidade, mais réplicas agravam o atraso e recarregar é contornar.'),
        mcq('q6', 'Qual o custo de configurar W = N e R = 1?', 'd', [
          'Leituras mais lentas, pois precisam consultar todas as réplicas antes de responder',
          'As leituras podem devolver versões antigas, porque R = 1 não garante interseção com a escrita confirmada',
          'Custo irrelevante, pois a soma R + W continua maior que N',
          'Escritas só funcionam com todas as réplicas vivas, então a queda de qualquer uma as bloqueia'
        ], 'W = N exige todas as confirmações, então uma réplica fora do ar impede escrever. A leitura com R = 1 é rápida e, como R + W = N + 1 > N, vê a versão nova.'),
        mcq('q7', 'Por que R + W > N, por si só, não equivale a consistência forte completa?', 'b', [
          'Porque o quórum só funciona com um número par de réplicas',
          'Porque escritas concorrentes precisam de uma regra de ordenação, e uma escrita que falha no meio deixa estado ambíguo',
          'Porque o quórum não envolve réplicas, e sim apenas o primário',
          'Porque leituras em quórum têm de ser mais lentas que as escritas'
        ], 'Sem ordenação das escritas concorrentes e tratamento das escritas parciais, a interseção sozinha não dá um comportamento único para todos. Paridade de réplicas, ausência de réplicas e velocidade não explicam.'),
        fill('q8', 'Em uma réplica com lag de 2 ticks, uma leitura no tick 1 após a escrita vê o valor ___ (antigo ou novo)?', `# lag = 2: a réplica aplica a escrita 2 ticks depois
# leitura no tick 1 -> vê o ___`, ['antigo', 'velho'], 'Com lag de 2 ticks, só leituras a partir do tick 2 veem o novo valor; no tick 1 ainda se vê o antigo.')
      ]
    },
    {
      id: 'cca-44-relogios-tempo-e-ordenacao',
      title: 'Relógios, tempo e ordenação de eventos',
      goal: 'Explicar por que horários de máquinas diferentes não servem para ordenar eventos, usar relógios lógicos de Lamport e a ideia de relógios vetoriais para razoar sobre causalidade, e reconhecer os riscos de último escritor vence, com simulação executada.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Por que o relógio de uma máquina não basta',
            'Cada máquina tem um relógio de hardware que ADIANTA ou ATRASA em ritmo próprio (desvio). Protocolos de sincronização de tempo consultam servidores de referência e corrigem o relógio, mas sobra um erro residual: pequeno em uma rede calma, maior com rede congestionada, e as correções podem causar saltos, inclusive para trás. Consequência: horários de máquinas diferentes só são comparáveis dentro de uma margem de erro desconhecida em cada instante. Há dois relógios locais com usos distintos. O relógio de PAREDE diz a data e a hora (serve para exibir ao usuário e para expirações aproximadas), mas pode ser ajustado e voltar atrás. O relógio MONOTÔNICO só avança e serve para medir duração dentro de uma máquina (quanto tempo uma operação levou), mas seus valores não são comparáveis entre máquinas. Erro comum: usar o horário de dois servidores para decidir qual evento veio primeiro. Registros de auditoria precisam de tempo bem sincronizado e fonte confiável, mas mesmo assim a ordem CAUSAL não se deduz só do horário.'
          ),
          sl(
            'Ordem causal: o que aconteceu antes do quê',
            'O que importa para a correção quase sempre é a CAUSALIDADE, não a hora exata. Define-se "A aconteceu antes de B" (A → B) quando: (1) A e B ocorrem no mesmo processo e A vem primeiro; ou (2) A é o envio de uma mensagem e B é o recebimento dela; ou (3) existe um C tal que A → C e C → B (transitividade). Eventos entre os quais não há nenhuma cadeia de mensagens são CONCORRENTES: nenhum pode ter influenciado o outro, e não há ordem "verdadeira" entre eles. Exemplo: o nó A grava x=1 e envia uma mensagem ao nó B; B, depois de recebê-la, grava x=2. Aqui a gravação de x=2 sucede a de x=1 por causalidade, mesmo que o relógio de B marque um horário menor. Já se dois clientes gravam sem se comunicar, as gravações são concorrentes, e o sistema precisa de uma regra para resolver o conflito. A «Consistência e quórum» tratou das garantias que réplicas oferecem a quem lê e escreve; a ordem causal é uma garantia vizinha e intuitiva: ninguém deve ver um efeito antes da sua causa.'
          ),
          sl(
            'Relógio lógico de Lamport',
            'O relógio de LAMPORT troca horário por um CONTADOR em cada processo, com três regras: (1) a cada evento local, some 1 ao contador; (2) ao enviar uma mensagem, anexe o contador atual (depois de somar 1); (3) ao receber, o novo contador é o MAIOR entre o local e o da mensagem, mais 1. Garantia: se A → B, então o contador de A é MENOR que o de B. Atenção, a volta NÃO vale: contador menor não prova causalidade. Dois eventos concorrentes podem ter qualquer relação entre os números, e a diferença não significa nada. Para obter uma ordem total (todos os eventos em fila única, o mesmo resultado em todos os nós), desempata-se por identificador do nó: o par (contador, id do nó) é único. Uso típico: ordenar eventos de forma consistente em todos os nós sem depender de horário, por exemplo em registros replicados e em filas de ordenação total. Custo: quase nenhum, um inteiro por mensagem.'
          ),
          sl(
            'Relógios vetoriais e o risco do último escritor vence',
            'O relógio VETORIAL guarda um contador por processo (um vetor). Cada nó incrementa a sua própria posição nos seus eventos e, ao receber, faz o máximo posição a posição e depois incrementa a sua. Para comparar dois vetores: se um é menor ou igual ao outro em TODAS as posições (e diferente), o primeiro veio antes; se cada um é maior em alguma posição, são CONCORRENTES. Exemplo: [2,0] e [1,1]: o primeiro é maior na posição 1, o segundo na posição 2, então são concorrentes, e há conflito a resolver. Vantagem: detecta concorrência, que o Lamport não detecta. Custo: o vetor cresce com o número de nós. O oposto é a regra ÚLTIMO ESCRITOR VENCE (last-writer-wins, LWW): em conflito, vale a escrita com o maior horário de parede. É simples e barata, porém RISCOSA: com desvio entre relógios, uma escrita causalmente posterior pode ter horário menor e ser descartada; em escritas realmente concorrentes, uma delas some sem aviso. Alternativas: detectar o conflito com vetores e mesclar ou pedir decisão, usar tipos de dados que se mesclam sem perda, ou ordenar por um líder ou consenso. Veja o curso de Computação Distribuída para relógios lógicos e consenso em profundidade.'
          ),
          sl(
            'Simulação executada: LWW com desvio e relógio de Lamport',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. O nó B tem o relógio 80 ms atrasado em relação ao tempo real. No tempo real 1000 ms, A grava x=1 e envia uma mensagem a B; em 1020 ms, B a recebe; em 1030 ms, B grava x=2 (causalmente depois). Primeiro, o último escritor vence usando os horários de parede dos dois nós. Depois, a classe Lamport implementa as três regras (evento, envio, recebimento com o máximo mais 1) e repete o cenário. Por fim, dois eventos concorrentes, sem mensagem entre eles, mostram que os números não dizem quem veio antes. O programa é determinístico.',
            `# Simulação didática: relógio físico com desvio x relógio de Lamport
desvio = {'A': 0, 'B': -80}          # B está 80 ms atrasado em relação ao tempo real

def relogio(no, real_ms):
    return real_ms + desvio[no]

# Linha do tempo em tempo REAL (que nenhum nó enxerga):
#   t=1000  A grava x=1 e envia a mensagem para B
#   t=1020  B recebe a mensagem
#   t=1030  B grava x=2 (causalmente DEPOIS de ter visto x=1)
a = ('x=1', relogio('A', 1000))
b = ('x=2', relogio('B', 1030))
print('Relógios físicos:', a, b)
vencedor = max([a, b], key=lambda e: e[1])
print('Último escritor vence escolhe:', vencedor[0], '(o certo seria x=2)')

class Lamport:
    def __init__(self):
        self.t = 0
    def evento(self):
        self.t += 1
        return self.t
    def enviar(self):
        return self.evento()
    def receber(self, t_msg):
        self.t = max(self.t, t_msg) + 1
        return self.t

A, B = Lamport(), Lamport()
ta = A.evento()            # A grava x=1
msg = A.enviar()           # A envia a mensagem
B.receber(msg)             # B recebe
tb = B.evento()            # B grava x=2
print('Lamport: A grava x=1 em', ta, '| B grava x=2 em', tb)
print('Ordem por Lamport:', 'x=2 depois de x=1' if tb > ta else 'errada')

# Dois eventos concorrentes (sem mensagem entre eles)
C, D = Lamport(), Lamport()
tc, td = C.evento(), D.evento()
print('Concorrentes:', tc, td, '-> o número não diz qual veio antes de verdade')`
          ),
          sl(
            'Lendo a saída',
            'Pelos relógios físicos, A marcou 1000 e B marcou 950 (1030 − 80), logo o último escritor vence escolheu x=1, e o valor correto, x=2, foi perdido em silêncio: um caso real de desvio quebrando a causalidade. Com Lamport: A grava x=1 com contador 1; o envio vira 2; B recebe e passa a max(0, 2) + 1 = 3; ao gravar x=2, o contador de B é 4. Como 4 > 1, a ordem x=2 depois de x=1 é respeitada, sem precisar de horário. Na última linha, dois nós sem comunicação geram ambos o contador 1: os números são iguais e, mesmo que fossem diferentes, não indicariam qual veio antes, pois os eventos são concorrentes. Moral: relógio lógico dá ordem que respeita a causalidade; relógio de parede dá horário aproximado.',
            `Relógios físicos: ('x=1', 1000) ('x=2', 950)
Último escritor vence escolhe: x=1 (o certo seria x=2)
Lamport: A grava x=1 em 1 | B grava x=2 em 4
Ordem por Lamport: x=2 depois de x=1
Concorrentes: 1 1 -> o número não diz qual veio antes de verdade`
          ),
          sl(
            'Boas práticas de tempo em sistemas distribuídos',
            'Use o relógio de PAREDE para o que é humano (exibir datas, relatórios) e para expirações com folga (um token ou uma concessão que vale por minutos deve tolerar um erro de relógio de alguns segundos). Use o MONOTÔNICO para medir durações e tempos limite em uma máquina. Para ordenar eventos entre nós, use contadores de versão, relógios lógicos ou vetoriais, ou um serviço de ordenação (líder, consenso), conforme a necessidade. Evite LWW em dados que não toleram perda silenciosa (saldos, estoques, permissões); se usar, aceite e documente o risco. Mantenha a sincronização de tempo das máquinas monitorada e com fontes confiáveis, e alerte se o desvio passar de um limite. Em registros de auditoria e investigação de incidentes, grave um identificador de correlação além do horário, sem dados pessoais nele (nada de nome, e-mail ou documento), para reconstruir a ordem dos acontecimentos.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O nó A grava x=1 no instante real 1000 ms (seu relógio marca 1000). O nó B, com o relógio 80 ms atrasado, recebe a mensagem de A e grava x=2 no instante real 1030 ms. Com a regra último escritor vence por horário local, qual valor permanece?', 'c', [
          'x=2, porque foi gravada depois no tempo real, e o sistema conhece o tempo real de cada máquina',
          'Ambos permanecem, como versões irmãs, pois o último escritor vence preserva as duas escritas',
          'x=1: B marca 950 e A marca 1000, embora x=2 seja posterior',
          'Dá erro, pois a regra rejeita escritas de relógios com horários diferentes'
        ], 'A regra compara os horários marcados (1000 contra 950) e escolhe x=1, perdendo a escrita mais nova. O sistema não conhece o tempo real, a regra descarta uma das escritas e não rejeita nada por diferença de horário.'),
        mcq('q2', 'Um processo tem contador de Lamport igual a 7 e recebe uma mensagem que traz o contador 12. Qual é o novo contador do processo?', 'a', [
          '13, pois é o maior entre 7 e 12, mais 1',
          '8, pois é o contador local mais 1',
          '12, pois adota o valor que veio na mensagem',
          '19, pois soma o contador local ao da mensagem'
        ], 'A regra de recebimento é max(local, mensagem) + 1 = 13. Os outros valores ignoram o máximo (8), esquecem o incremento (12) ou somam sem sentido (19).'),
        mcq('q3', 'Dois eventos em nós diferentes, sem nenhuma troca de mensagens entre eles, receberam contadores de Lamport 5 e 9. O que se pode concluir?', 'c', [
          'Que o evento de contador 5 causou o evento de contador 9',
          'Que o evento de contador 9 aconteceu depois, no tempo real, do evento de contador 5',
          'Nada sobre causalidade: sem uma cadeia de mensagens, o contador menor não prova que veio antes',
          'Que os eventos são concorrentes com certeza, pois os valores são diferentes'
        ], 'O Lamport garante A → B implica contador menor, mas não o contrário. Os números não revelam causa nem tempo real, e diferença de valores não prova concorrência (só a falta de cadeia de mensagens a define).'),
        fill('q4', 'Complete a regra de recebimento do relógio de Lamport: o novo contador é o ___ entre o contador local e o da mensagem, mais 1.', `def receber(self, t_msg):
    self.t = ___(self.t, t_msg) + 1`, ['max'], 'A função max garante que o contador do receptor fique acima do contador do envio, o que preserva a ordem causal.'),
        mcq('q5', 'O nó X tem o relógio vetorial [2,0] e o nó Y tem [1,1], depois de gravações sem comunicação entre eles. Qual é a relação entre os dois eventos?', 'c', [
          '[2,0] aconteceu antes de [1,1], pois a primeira posição de X é maior que a de Y',
          '[1,1] aconteceu antes de [2,0], pois Y tem mais posições preenchidas que X',
          'Concorrentes: cada vetor é maior em uma posição, há conflito',
          'São o mesmo evento, pois ambos somam 2 e a soma identifica o evento'
        ], 'Para um vetor vir antes de outro, precisa ser menor ou igual em todas as posições. Aqui X é maior na posição 1 e Y na posição 2, logo são concorrentes. A soma e a quantidade de posições não definem ordem.'),
        mcq('q6', 'Um serviço quer medir quanto tempo uma operação durou, dentro da mesma máquina, sem ser afetado por ajustes automáticos do horário. Qual relógio usar?', 'd', [
          'O de parede, pois é o único que tem unidade de tempo',
          'Um contador de Lamport, pois mede tempo de forma lógica',
          'O de parede de outra máquina, que é mais bem sincronizada',
          'O monotônico, que só avança e não sofre saltos de ajuste'
        ], 'O relógio monotônico foi feito para durações locais. O de parede pode voltar atrás, o de Lamport não mede tempo (conta eventos) e usar outra máquina acrescenta erro de rede e de desvio.'),
        mcq('q7', 'Uma equipe quer evitar perda silenciosa de escritas concorrentes em réplicas, hoje resolvidas por último escritor vence. O que adotar?', 'c', [
          'Sincronizar os relógios com mais frequência até que o desvio desapareça, tornando o último escritor vence correto',
          'Usar horário em nanossegundos, pois a resolução maior elimina empates e desvio entre máquinas',
          'Guardar versões com relógios vetoriais, detectar as escritas concorrentes e resolvê-las por mesclagem ou decisão explícita',
          'Gravar só na réplica mais próxima de cada cliente, pois assim os conflitos deixam de existir'
        ], 'Vetores detectam a concorrência e permitem tratar o conflito em vez de descartar uma escrita. Sincronizar mais reduz, mas não elimina o desvio; resolução maior não corrige o relógio; e gravar em réplicas distintas cria exatamente os conflitos.'),
        fill('q8', 'Eventos entre os quais não existe nenhuma cadeia de mensagens, de modo que um não pôde influenciar o outro, são chamados de ___ (uma palavra, plural).', `# se A -> C e C -> B, então A -> B (transitividade)
# sem caminho de mensagens entre A e B: os eventos são ___`, ['concorrentes', 'concorrente'], 'Eventos concorrentes não têm ordem causal; o sistema precisa de uma regra (ou de detecção de conflito) para lidar com eles.')
      ]
    },
    {
      id: 'cca-08-bancos-distribuidos-e-rebalanceamento',
      title: 'Bancos distribuídos e rebalanceamento',
      goal: 'Entender particionamento de bancos, a escolha da chave de partição, por que hash módulo N move quase tudo ao mudar o número de nós, como partições fixas e divisão de partições minimizam a movimentação e os cuidados ao mover dados.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Particionamento e a chave de partição',
            'Quando uma tabela não cabe em um nó (ou não aguenta a carga), o banco a divide em partições (shards), cada uma com um subconjunto das linhas e atendida por um nó. A CHAVE DE PARTIÇÃO é o campo que decide em qual partição cada linha cai. A escolha da chave é a decisão mais difícil: ela precisa ter muitos valores distintos (alta cardinalidade), distribuir a carga de forma uniforme e coincidir com o padrão de acesso mais comum. Exemplo ruim: particionar por país quando 90% dos clientes são de um só país, o que cria uma partição enorme e quente e várias ociosas. Exemplo melhor: o identificador do cliente. Consultas que não filtram pela chave de partição precisam perguntar a todas as partições e juntar os resultados (scatter-gather), o que é lento e amplifica a latência de cauda. Mudar a chave depois de a tabela estar grande é uma migração dolorosa, então pense nela cedo.'
          ),
          sl(
            'Hash módulo N e o custo de mudar N',
            'A forma mais simples de decidir o nó é nó = hash(chave) mod N, com N o número de nós. Funciona bem enquanto N não muda. O problema aparece ao adicionar ou remover um nó: o resultado do módulo muda para a grande maioria das chaves, pois dividir por 9 em vez de 8 dá restos diferentes para quase tudo. Quase todos os dados precisam migrar ao mesmo tempo: a rede e os discos saturam, os caches esfriam e os clientes sofrem. Para N passando de 8 para 9, o ideal seria mover só cerca de 1/9 dos dados (a fatia que o novo nó precisa assumir); o hash módulo N move cerca de 8/9. Em bancos e caches que crescem e encolhem com frequência, isso é inaceitável, e por isso se usa uma camada de indireção.'
          ),
          sl(
            'Partições fixas: indireção entre chave e nó',
            'A solução usada por muitos bancos distribuídos: criar bem MAIS partições do que nós (por exemplo, 64 partições para 8 nós) e manter uma tabela que diz qual nó é dono de cada partição. A chave vai para a partição por hash módulo P, com P fixo, e a partição vai para o nó pela tabela. Quando entra um nó novo, a tabela muda: o nó novo recebe algumas partições inteiras dos nós mais carregados, até o equilíbrio. A chave continua na mesma partição; só a posição da partição muda. Resultado: move-se aproximadamente a fatia justa (1/N+1 dos dados), não quase tudo. O preço: a tabela de partições é metadado crítico (consistente, replicado e distribuído para os clientes, relacionando-se ao tema da lição «Plano de controle e plano de dados») e o número de partições precisa ser escolhido com folga, pois dividir o espaço de hash depois é trabalhoso.'
          ),
          sl(
            'Dividir partições quentes e mover sem parar',
            'Uma partição pode ficar grande demais ou quente demais. A solução é dividir: escolher um ponto médio do intervalo de chaves (ou do hash) e transformar uma partição em duas, que depois podem ficar em nós diferentes. Para mover uma partição de um nó para outro SEM parar o serviço: (1) copiar os dados em segundo plano; (2) aplicar ao destino as mudanças feitas durante a cópia, lendo o registro de alterações; (3) quando o destino está quase em dia, trocar o dono na tabela de forma ATÔMICA; (4) apagar a cópia antiga. A troca precisa ser atômica para que cada chave tenha UM dono em cada instante, ou duas pontas aceitariam escritas diferentes (divisão de cérebro). Também é preciso limitar a velocidade do rebalanceamento: a cópia consome rede, disco e CPU e, sem limite, degrada a latência dos clientes que o rebalanceamento deveria servir. E um nó novo começa com cache frio, então vale esquentá-lo antes de dar tráfego total.'
          ),
          sl(
            'Trade-offs de projeto',
            'Poucas partições: granularidade grossa, dificuldade de equilibrar (uma partição é uma fatia grande de carga) e limite de crescimento. Muitas partições: mais metadados, mais conexões e mais coordenação, com custo fixo por partição. Escolher uma chave de alta cardinalidade e distribuição uniforme evita hotspots, mas pode impedir que consultas comuns usem uma só partição; índices secundários globais ajudam nas consultas, ao custo de escrita mais cara e de consistência mais fraca nesse índice. Transações que tocam várias partições são caras e exigem coordenação (mais adiante no curso você vê transações distribuídas). Por fim, uma partição quente por UMA chave (um item viral) não se resolve dividindo partições, e exige outras técnicas, como a replicação do item ou o cache. Em serviços gerenciados, o provedor automatiza grande parte disso, mas o desenho da chave continua sendo responsabilidade do cliente.'
          ),
          sl(
            'Simulação executada: três formas de crescer de 8 para 9 nós',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Parte A: 10000 chaves e hash MD5; compara o dono com módulo 8 e com módulo 9 e conta as chaves que mudaram. Parte B: 64 partições fixas distribuídas em 8 nós; o nó 8 (novo) recebe partições do nó mais carregado, uma a uma, até a diferença cair a 1; conta as partições e as chaves que de fato mudaram de nó. Parte C: dividir uma partição quente de 900 itens ao meio.',
            `# Simulação didática: rebalanceamento ao adicionar um nó
import hashlib

def h(k):
    return int(hashlib.md5(k.encode()).hexdigest(), 16)

chaves = ['chave-%d' % i for i in range(10000)]
# A) hash módulo número de nós
ant = {k: h(k) % 8 for k in chaves}
dep = {k: h(k) % 9 for k in chaves}
mov = sum(ant[k] != dep[k] for k in chaves)
print('mod N: 8 -> 9 nós, chaves movidas: %d de 10000 (%.1f%%)' % (mov, mov / 100))
# B) partições fixas (64) atribuídas a nós; o nó novo recebe partições
P = 64
dono = {p: p % 8 for p in range(P)}
ini = dict(dono)

def cont():
    return [sum(1 for v in dono.values() if v == n) for n in range(9)]

while True:
    c = cont()
    maior = max(range(9), key=lambda n: c[n])
    if c[maior] - c[8] <= 1:
        break
    p = next(p for p, v in dono.items() if v == maior)
    dono[p] = 8
movp = sum(ini[p] != dono[p] for p in range(P))
mov_chaves = sum(ini[h(k) % P] != dono[h(k) % P] for k in chaves)
print('partições fixas: partições por nó depois:', cont())
print('partições movidas: %d de %d | chaves movidas: %d de 10000 (%.1f%%)' % (movp, P, mov_chaves, mov_chaves / 100))
# C) partição quente: dividir ao meio
tam = {'p7': 900}
tam['p7a'] = tam['p7b'] = tam.pop('p7') // 2
print('divisão da partição quente:', tam)`
          ),
          sl(
            'Lendo a saída',
            'Saída real. Parte A: com módulo, 8908 das 10000 chaves (89,1%) mudaram de nó ao passar de 8 para 9 nós, quase tudo, quando o ideal seria perto de 11%. Parte B: com partições fixas, o nó novo ficou com 8 partições, os outros com 7 (equilíbrio: [7,7,7,7,7,7,7,8,7]); só 7 das 64 partições mudaram de dono, e 1110 chaves (11,1%) tiveram de ser movidas, justamente a fatia que o nó novo precisa assumir. Parte C: a partição quente de 900 itens virou duas de 450. A comparação central: mesma tarefa, mesma quantidade final de nós, e o custo de movimentação cai de cerca de 89% para cerca de 11% dos dados porque as chaves não mudam de partição, só as partições mudam de lugar.',
            `mod N: 8 -> 9 nós, chaves movidas: 8908 de 10000 (89.1%)
partições fixas: partições por nó depois: [7, 7, 7, 7, 7, 7, 7, 8, 7]
partições movidas: 7 de 64 | chaves movidas: 1110 de 10000 (11.1%)
divisão da partição quente: {'p7a': 450, 'p7b': 450}`
          )
        ]
      },
      questions: [
        mcq('q1', 'Um cluster usa nó = hash(chave) mod N. Ao passar de 8 para 9 nós, cerca de 89% das chaves mudam de nó. Qual a explicação?', 'd', [
          'O nó novo recebe 89% dos dados por padrão, e os nós antigos entregam o que lhe cabe de uma vez',
          'A função de hash é recalculada com outra semente quando entra um nó, reembaralhando as chaves',
          'Os nós antigos perdem dados durante a adição, e a cópia precisa reconstruir quase tudo',
          'O resto da divisão por 9 difere do resto por 8 para quase todas as chaves'
        ], 'O módulo depende de N inteiro; mudar N altera o resto de quase todas as chaves. Não há fatia fixa para o nó novo, nem troca de semente, nem perda de dados.'),
        mcq('q2', 'Por que partições fixas movem bem menos dados ao adicionar um nó do que hash módulo N?', 'a', [
          'Porque a chave continua na mesma partição, e só partições inteiras mudam de dono pela tabela',
          'Porque cada nó guarda uma cópia completa de todas as partições',
          'Porque os dados são recalculados e comprimidos antes da movimentação',
          'Porque o nó novo só recebe dados de leitura, e as escritas vão para os nós antigos'
        ], 'Com indireção, a posição da chave dentro das partições não muda; apenas as partições necessárias trocam de nó. Cópia completa, compressão e nós somente leitura não são o mecanismo.'),
        mcq('q3', 'Uma tabela de clientes é particionada por país, e 90% dos clientes são do mesmo país. Qual o problema?', 'd', [
          'Não há problema, pois o país é um campo presente em todas as linhas e, por isso, distribui bem',
          'O banco recusa chaves de partição do tipo texto',
          'As consultas por país ficam impossíveis',
          'A partição desse país fica enorme e quente, enquanto as demais ficam ociosas'
        ], 'Chave com poucos valores e distribuição desigual cria um hotspot. Texto é aceito como chave e as consultas continuam possíveis, apenas concentradas.'),
        fill('q4', 'Uma partição quente de 900 itens é dividida em duas partes iguais. Quantos itens fica em cada parte? Responda com um número.', `itens_por_parte = 900 // 2   # = ___`, ['450'], 'Dividir ao meio dá 900 / 2 = 450 itens por parte, que depois podem ir para nós diferentes.'),
        mcq('q5', 'Ao mover uma partição entre nós sem parar o serviço, por que a troca do dono na tabela deve ser atômica?', 'd', [
          'Para que a cópia antiga seja apagada mais depressa',
          'Para que o cliente receba confirmação de escrita mais cedo',
          'Para reduzir o tamanho da tabela de partições',
          'Para que cada chave tenha um único dono em cada instante, evitando que dois nós aceitem escritas diferentes'
        ], 'Sem atomicidade, origem e destino podem aceitar escritas para a mesma partição e divergir. Velocidade de apagamento, confirmação mais cedo e tamanho da tabela não são o objetivo.'),
        mcq('q6', 'Um rebalanceamento sem limite de velocidade é iniciado em horário de pico. Qual o risco?', 'c', [
          'Os dados ficam duplicados nos dois nós e ninguém os remove depois, o que dobra o custo de armazenamento',
          'O número de partições dobra automaticamente para acomodar a cópia',
          'A cópia consome rede e disco e degrada a latência dos clientes',
          'Nenhum, porque o rebalanceamento só usa recursos ociosos do cluster'
        ], 'O rebalanceamento compete por recursos com o tráfego real; limitar a taxa evita que a manutenção prejudique os usuários. Não duplica dados para sempre, não dobra partições e não usa só recursos ociosos.'),
        mcq('q7', 'Uma consulta filtra por um campo que não é a chave de partição. O que o banco precisa fazer?', 'b', [
          'Consultar só a primeira partição, pois os dados estão em ordem de chegada',
          'Perguntar a todas as partições e juntar os resultados (scatter-gather)',
          'Recusar a consulta, pois filtros só podem usar a chave de partição',
          'Mover todas as partições para um único nó antes de responder, juntando os dados em uma só máquina'
        ], 'Sem a chave, o banco não sabe onde estão as linhas e consulta todas; a mais lenta determina o tempo. Consultar uma só partição daria resultado incompleto, e recusar ou mover tudo seria desproporcional.'),
        fill('q8', 'Complete com o nome do que é fixo em «particao = hash(chave) % P»: P é o número de ___ do banco.', `particao = hash(chave) % P   # P = número de ___ (fixo)`, ['partições', 'particoes', 'partitions', 'partição', 'particao'], 'P é o número de partições, fixo e maior que o de nós; o que muda ao crescer é a tabela que atribui partições a nós.')
      ]
    },
    {
      id: 'cca-09-transacoes-distribuidas-e-sagas',
      title: 'Transações distribuídas e sagas',
      goal: 'Comparar commit em duas fases e sagas, entender compensação, idempotência e falha no meio do fluxo, e escolher a abordagem para operações que cruzam serviços.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Quando uma operação cruza serviços',
            'Em um banco único, uma transação garante atomicidade: ou tudo acontece, ou nada. Mas uma compra em uma loja online cruza serviços separados: reservar estoque, cobrar o pagamento, agendar o envio, cada um com seu banco (ou até de outro provedor). Não existe um COMMIT que cubra todos. Se o pagamento passa e o envio falha, o cliente foi cobrado por algo que não será entregue. Esse é o problema das transações distribuídas, e há duas famílias de respostas: coordenação forte (commit em duas fases) e consistência por compensação (sagas). Veja o curso de Computação Distribuída para o aprofundamento teórico; aqui interessa o que muda na prática em arquiteturas de nuvem.'
          ),
          sl(
            'Commit em duas fases (2PC)',
            'No 2PC, um coordenador conduz os participantes em duas fases. Fase 1 (preparar): pergunta a cada um «consegue confirmar?»; cada participante grava a promessa em disco, mantém seus bloqueios e responde sim ou não. Fase 2 (decidir): se todos disseram sim, o coordenador manda confirmar; senão, abortar. Resultado: atomicidade forte, tudo ou nada. Custos: latência de duas rodadas de mensagens e bloqueios mantidos durante a espera. O pior caso: o coordenador cai DEPOIS de os participantes votarem sim e ANTES de decidir. Os participantes ficam bloqueados, segurando seus bloqueios, sem poder confirmar nem abortar, até o coordenador voltar. Por isso o 2PC reduz a disponibilidade e escala mal entre serviços independentes. Além disso, exige que cada participante suporte o protocolo, o que raramente é verdade em APIs HTTP comuns e serviços de terceiros.'
          ),
          sl(
            'Sagas e compensação',
            'Uma saga é uma sequência de transações LOCAIS, cada uma confirmada no próprio serviço, ligadas por mensagens. Cada passo tem uma AÇÃO DE COMPENSAÇÃO que desfaz seu efeito de negócio. Se o passo 3 falha, a saga executa as compensações dos passos 2 e 1, em ORDEM INVERSA. Exemplo: reservar estoque (compensação: devolver ao estoque), cobrar (compensação: estornar), enviar (se falha, dispara as compensações). Há duas formas de conduzir: orquestração (um serviço central comanda os passos e guarda o estado) e coreografia (cada serviço reage a eventos dos outros, sem comandante). Atenção: compensar NÃO é desfazer como um rollback. Durante a saga os estados intermediários ficam visíveis (um item aparece reservado, um valor aparece cobrado), e alguns efeitos não se desfazem (um e-mail já enviado). A compensação é uma nova ação de negócio, que deixa um registro (cobrança e estorno), e a aplicação precisa tolerar essa visibilidade.'
          ),
          sl(
            'Idempotência: reentregas são normais',
            'Filas e redes entregam mensagens pelo menos uma vez: a mesma mensagem «cobrar o pedido 42» pode chegar duas vezes (por timeout seguido de reenvio, por exemplo). Sem cuidado, o cliente é cobrado duas vezes. Idempotência é a propriedade de uma operação produzir o mesmo efeito se executada uma ou várias vezes. Técnica: cada passo carrega uma chave de idempotência (por exemplo, pedido42-cobrar), o serviço registra as chaves já processadas e ignora repetições, devolvendo o resultado da primeira execução. As COMPENSAÇÕES também precisam ser idempotentes: estornar duas vezes seria outro erro. Erro comum: confiar que o intermediário «entrega exatamente uma vez». Isso é, na prática, entrega pelo menos uma vez somada a um consumidor idempotente.'
          ),
          sl(
            'Falha no meio e recuperação',
            'O orquestrador pode cair no meio de uma saga. Por isso ele grava seu ESTADO (quais passos terminaram) em armazenamento durável ANTES e DEPOIS de cada passo. Ao reiniciar, lê o registro e continua ou compensa, sem repetir nem esquecer passos. Um passo sem resposta (timeout) está «em dúvida»: pode ter acontecido ou não. Como saber? Consultando o estado do serviço pelo identificador da operação, ou repetindo o passo de forma idempotente. Outras regras: dar prazos máximos à saga (para não deixar reservas presas), retentar compensações até que funcionem (compensar não pode «falhar e desistir») e prever intervenção humana quando uma compensação não for possível. Para registros e auditoria, grave identificadores de pedido e passos, nunca dados pessoais como número de cartão ou documentos.'
          ),
          sl(
            'Simulação executada: saga com falha no último passo',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. O conjunto feitos guarda as chaves de idempotência já processadas; idem executa a ação só se a chave é nova. Cada passo da saga tem uma ação e uma compensação: reservar/devolver e cobrar/estornar; o último passo, enviar, sempre falha. Cada ação é chamada duas vezes para simular a reentrega da mesma mensagem. Ao falhar, as compensações dos passos feitos rodam em ordem inversa.',
            `# Simulação didática: saga com compensação e idempotência
log = []
estoque = {'item': 5}
saldo = {'cliente': 100}
feitos = set()          # chaves de idempotência já processadas

def idem(chave, f):
    if chave in feitos:
        log.append('duplicado ignorado: ' + chave)
        return
    f()
    feitos.add(chave)

def reservar():
    estoque['item'] -= 1
    log.append('reservou estoque')

def devolver():
    estoque['item'] += 1
    log.append('COMPENSA: devolveu estoque')

def cobrar():
    saldo['cliente'] -= 60
    log.append('cobrou 60')

def estornar():
    saldo['cliente'] += 60
    log.append('COMPENSA: estornou 60')

def enviar():
    raise RuntimeError('transportadora indisponivel')

passos = [('reservar', reservar, devolver), ('cobrar', cobrar, estornar), ('enviar', enviar, None)]
feitas = []
for nome, acao, comp in passos:
    try:
        idem('pedido42-' + nome, acao)
        idem('pedido42-' + nome, acao)      # reentrega da mesma mensagem
        feitas.append((nome, comp))
    except RuntimeError as e:
        log.append('FALHOU %s: %s' % (nome, e))
        for n, c in reversed(feitas):       # compensa na ordem inversa
            if c:
                c()
        break
print('\\n'.join(log))
print('estado final:', estoque, saldo)`
          ),
          sl(
            'Lendo a saída',
            'Saída real. Cada reentrega foi reconhecida como duplicada e ignorada («duplicado ignorado»), então o estoque e o saldo mudaram uma só vez por passo. Quando enviar falha, as compensações rodam na ordem inversa: primeiro estornou 60, depois devolveu o estoque. O estado final é o inicial (estoque 5, saldo 100), mas a história não foi apagada: houve cobrança e estorno, que um extrato mostraria. Se a idempotência faltasse, a segunda entrega de «cobrar» teria tirado 120 e o estorno devolveria só 60, deixando o cliente no prejuízo. Lembre-se também do limite: neste exemplo tudo roda em um processo; em produção, o estado da saga e o conjunto de chaves de idempotência precisam estar em armazenamento durável e compartilhado.',
            `reservou estoque
duplicado ignorado: pedido42-reservar
cobrou 60
duplicado ignorado: pedido42-cobrar
FALHOU enviar: transportadora indisponivel
COMPENSA: estornou 60
COMPENSA: devolveu estoque
estado final: {'item': 5} {'cliente': 100}`
          )
        ]
      },
      questions: [
        mcq('q1', 'Em um commit em duas fases, o coordenador cai depois de todos os participantes votarem sim e antes de enviar a decisão. O que acontece com os participantes?', 'c', [
          'Confirmam sozinhos a transação, pois os participantes já votaram sim na primeira fase',
          'Abortam imediatamente e liberam os recursos',
          'Ficam bloqueados, segurando seus bloqueios, até o coordenador voltar',
          'Escolhem um novo coordenador e reiniciam a primeira fase do zero'
        ], 'Depois de prometer, o participante não pode decidir sozinho: confirmar ou abortar poderia contradizer a decisão que o coordenador tomaria. Por isso fica em espera com os bloqueios. Os outros comportamentos violariam a atomicidade.'),
        mcq('q2', 'Em uma saga de pedido (reservar estoque, cobrar, enviar), o passo «enviar» falha depois de «reservar» e «cobrar» terem sido concluídos. O que fazer?', 'a', [
          'Executar as compensações em ordem inversa: estornar e depois devolver o estoque',
          'Repetir «enviar» indefinidamente, sem desfazer nada do que foi feito antes, até que funcione',
          'Apagar os registros dos dois primeiros passos do banco, como se eles não tivessem existido',
          'Devolver o estoque e depois estornar a cobrança, mas só se o cliente pedir o cancelamento'
        ], 'A compensação desfaz o efeito de negócio de trás para a frente. Repetir sem limite não resolve falha permanente, apagar registros destrói a auditoria, e esperar o pedido do cliente deixaria o estado inconsistente.'),
        mcq('q3', 'Por que a compensação de uma saga não equivale a um rollback de banco de dados?', 'b', [
          'Porque a compensação é mais rápida e usa menos recursos',
          'Porque os estados intermediários ficaram visíveis e alguns efeitos externos não se desfazem; a compensação é uma nova ação de negócio',
          'Porque a compensação só funciona dentro de um único banco',
          'Porque o rollback é feito pelo cliente, e a compensação pelo provedor'
        ], 'Rollback apaga como se nada tivesse acontecido, dentro de uma transação isolada; a saga já confirmou passos locais e outros viram os resultados. As alternativas inventam diferenças de velocidade, de escopo ou de responsável.'),
        fill('q4', 'Complete com o nome da propriedade que garante o mesmo efeito mesmo quando a operação é executada várias vezes.', `idem('pedido42-cobrar', cobrar)   # chave de ___: reentrega não cobra duas vezes`, ['idempotência', 'idempotencia', 'idempotency'], 'Operações idempotentes produzem o mesmo efeito em uma ou várias execuções; a chave de idempotência permite ignorar repetições.'),
        mcq('q5', 'O intermediário de mensagens entregou duas vezes «cobrar o pedido 42». Qual a defesa correta?', 'd', [
          'Aumentar o tempo de espera do consumidor para que o intermediário não reenvie',
          'Trocar o intermediário por um que garanta entrega exatamente uma vez, eliminando o problema',
          'Usar commit em duas fases entre o intermediário e o consumidor',
          'Registrar a chave de idempotência processada e ignorar as repetições'
        ], 'Na prática, entrega pelo menos uma vez é o normal, e a defesa é o consumidor idempotente. Aumentar a espera não impede duplicatas, a «exatamente uma vez» ponta a ponta depende de idempotência, e 2PC não resolve a reentrega.'),
        mcq('q6', 'Por que o orquestrador de uma saga grava seu estado em armazenamento durável antes e depois de cada passo?', 'a', [
          'Para retomar ou compensar após uma queda sem repetir nem esquecer passos',
          'Para que as mensagens trafeguem mais depressa entre os serviços da saga durante a execução',
          'Para que os participantes dispensem a idempotência e possam repetir passos à vontade',
          'Para evitar a necessidade de compensações, já que o estado salvo permite desfazer qualquer passo'
        ], 'O registro durável permite a recuperação após queda. Ele não acelera a rede, não dispensa a idempotência (repetições ainda ocorrem) e não elimina a necessidade de compensar.'),
        mcq('q7', 'Uma reserva de voo, uma de hotel e um pagamento são feitos em três serviços independentes, de empresas diferentes, que só expõem APIs HTTP. Qual abordagem é a mais viável?', 'd', [
          'Commit em duas fases, que exige que cada serviço participe do protocolo de preparação e confirmação',
          'Uma única transação de banco de dados cobrindo os três serviços',
          'Ignorar falhas, pois o usuário pode refazer a compra',
          'Uma saga com compensações (cancelar voo, cancelar hotel, estornar) e passos idempotentes'
        ], 'Serviços independentes de terceiros raramente participam de 2PC, e um banco único não os cobre. A saga usa só chamadas e compensações. Ignorar falhas deixa cliente e empresas com estado inconsistente.'),
        fill('q8', 'Complete com a função que percorre os passos já feitos em ordem inversa para compensá-los.', `for n, c in ___(feitas):   # compensa na ordem inversa
    c()`, ['reversed'], 'reversed percorre a lista de trás para a frente, pois a compensação desfaz primeiro o passo mais recente.')
      ]
    },
    {
      id: 'cca-10-balanceamento-avancado-e-hashing-consistente',
      title: 'Balanceamento avançado e hashing consistente',
      goal: 'Entender o anel de hash consistente, nós virtuais, o efeito de adicionar ou remover nós e a afinidade por chave, medindo o equilíbrio e a movimentação com uma simulação e reconhecendo os limites (chaves quentes e visões divergentes).',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Quando o balanceador precisa de afinidade',
            'Um balanceador comum espalha requisições entre servidores sem se importar com qual recebe qual (round-robin, menor carga). Mas há casos em que a MESMA chave deve ir sempre ao MESMO servidor: um cache distribuído (para o dado estar no cache de um só nó e não duplicado em todos), um serviço que guarda estado em memória por usuário, um índice particionado. Isso se chama afinidade por chave ou roteamento por chave. O método ingênuo é nó = hash(chave) mod N, que tem o defeito visto na lição «Bancos distribuídos e rebalanceamento»: se N muda, quase todas as chaves mudam de nó. Para caches isso é desastroso: ao remover um servidor, cerca de 80% das chaves passam a apontar para servidores onde o dado não está, e o banco por trás leva uma enxurrada de consultas (cache frio).'
          ),
          sl(
            'O anel de hash consistente',
            'O hash consistente organiza o espaço de hash como um ANEL (um círculo, onde depois do maior valor vem o menor). Cada nó é colocado no anel em uma posição dada pelo hash do seu nome. Cada chave também é colocada no anel pelo hash e é atendida pelo primeiro nó que encontra seguindo o sentido do anel. Consequência: remover um nó só afeta as chaves que ele atendia, que passam para o próximo nó; adicionar um nó só toma chaves do vizinho que o antecede. Em média, mudar o número de nós de N para N-1 (ou N+1) movimenta cerca de 1/N das chaves, em vez de quase todas. As demais chaves continuam onde estavam, e o cache continua quente. O mapeamento é calculado por quem consulta: basta conhecer a lista de nós, sem tabela central.'
          ),
          sl(
            'Nós virtuais: equilíbrio da carga',
            'Com UMA posição por nó, as posições aleatórias deixam arcos de tamanhos muito diferentes: um nó pode ficar com uma fatia enorme do anel e outro com uma minúscula. A solução: cada nó físico recebe várias posições no anel, os NÓS VIRTUAIS (vnodes), por exemplo 100 ou 200. Cada posição é calculada com o hash de «nome#número». Com muitos pontos, as fatias se aproximam da média (por efeito estatístico) e a carga se equilibra. Além disso, permite ajustar por capacidade: um servidor com o dobro de capacidade recebe o dobro de nós virtuais. Quando um nó cai, suas muitas fatias pequenas passam para vários vizinhos diferentes, e não toda a carga para um só, o que evita sobrecarga em cascata. O custo é memória e tempo para manter e consultar a tabela do anel, e a tabela precisa ser ordenada para busca binária.'
          ),
          sl(
            'Réplicas, afinidade e visões divergentes',
            'Bancos e caches no estilo anel guardam réplicas nos k nós seguintes à posição da chave (preferindo nós em zonas diferentes), de modo que a perda de um nó mantém a chave disponível. A afinidade por chave também serve para sessões: o mesmo usuário vai ao mesmo nó, onde o estado está em memória; mas isso cria um acoplamento (se o nó cai, a sessão se perde), e por isso o estado importante deve ser replicado ou externo. Uma armadilha frequente: se cada balanceador tem uma lista de nós ligeiramente diferente (um viu o nó novo, outro ainda não), eles calculam donos diferentes para a mesma chave, e o resultado são faltas de cache e leituras em nós errados. A lista de membros precisa ser distribuída de forma consistente e com rapidez (serviço de descoberta ou protocolo de associação), e mudanças devem ser graduais.'
          ),
          sl(
            'Limites do hash consistente',
            'O hash consistente equilibra CHAVES, não carga. Uma chave quente (um item viral) continua indo para um único nó, que satura, não importa quantos nós virtuais existam; as saídas são replicar a chave quente em vários nós, usar um cache local pequeno nos clientes ou a variante com limites de carga (um nó cheio repassa ao próximo). Outros limites: ao entrar um nó novo, ele nasce com cache frio e recebe tráfego de miss até aquecer; mudanças rápidas e frequentes de associação geram movimentação constante; e o hash precisa ser estável entre versões e linguagens (nada de hash que varia por processo). Para mais sobre consenso e associação de membros, veja o curso de Computação Distribuída.'
          ),
          sl(
            'Simulação executada: anel com e sem nós virtuais',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A função montar cria o anel: para cada nó e cada número de 0 a vn-1, calcula o hash de «nó#i» e guarda o par (posição, nó), tudo ordenado. A função dono usa bisect para achar a primeira posição maior que o hash da chave (voltando ao início se passar do fim). Com 20000 chaves e 5 nós, compara 1 nó virtual com 200, depois remove um nó e adiciona outro, comparando com o hash módulo N.',
            `# Simulação didática: anel de hash consistente
import hashlib
import bisect

def h(s):
    return int(hashlib.md5(s.encode()).hexdigest(), 16) % (2**32)

def montar(nos, vn):
    return sorted((h('%s#%d' % (n, i)), n) for n in nos for i in range(vn))

def dono(anel, chave):
    pos = [p for p, _ in anel]
    i = bisect.bisect(pos, h(chave)) % len(anel)
    return anel[i][1]

chaves = ['k%d' % i for i in range(20000)]
nos = ['n1', 'n2', 'n3', 'n4', 'n5']
for vn in (1, 200):
    anel = montar(nos, vn)
    c = {n: 0 for n in nos}
    for k in chaves:
        c[dono(anel, k)] += 1
    print('nós virtuais por nó =', vn, '->', c, 'maior/menor = %.2f' % (max(c.values()) / min(c.values())))
anel5 = montar(nos, 200)
anel4 = montar(nos[:-1], 200)
mov = sum(dono(anel5, k) != dono(anel4, k) for k in chaves)
print('remover n5: chaves movidas = %d (%.1f%%), esperado perto de 20%%' % (mov, mov / 200))
mod = sum(h(k) % 5 != h(k) % 4 for k in chaves)
print('com hash mod N (5 -> 4): chaves movidas = %d (%.1f%%)' % (mod, mod / 200))
anel6 = montar(nos + ['n6'], 200)
mov6 = sum(dono(anel5, k) != dono(anel6, k) for k in chaves)
print('adicionar n6: chaves movidas = %.1f%%, esperado perto de 16.7%%' % (mov6 / 200))`
          ),
          sl(
            'Lendo a saída',
            'Saída real. Com 1 posição por nó, a distribuição é péssima: n5 recebe 9695 chaves e n3 apenas 68 (razão de 142 vezes). Com 200 nós virtuais por nó, todos ficam entre 3606 e 4309 (razão de 1,19). Remover n5 moveu 20,1% das chaves (1/5, exatamente as dele), enquanto hash módulo N, de 5 para 4 nós, moveu 80,4%. Adicionar n6 moveu 16,5%, perto do ideal 1/6 = 16,7%. A lição para operar: a diferença entre 20% e 80% de movimentação é a diferença entre um cache que se ajusta e um que desaba sobre o banco. As porcentagens de movimentação dependem da semente de hash e do número de chaves, mas as ordens de grandeza se mantêm.',
            `nós virtuais por nó = 1 -> {'n1': 2046, 'n2': 5891, 'n3': 68, 'n4': 2300, 'n5': 9695} maior/menor = 142.57
nós virtuais por nó = 200 -> {'n1': 3953, 'n2': 4309, 'n3': 4105, 'n4': 3606, 'n5': 4027} maior/menor = 1.19
remover n5: chaves movidas = 4027 (20.1%), esperado perto de 20%
com hash mod N (5 -> 4): chaves movidas = 16076 (80.4%)
adicionar n6: chaves movidas = 16.5%, esperado perto de 16.7%`
          )
        ]
      },
      questions: [
        mcq('q1', 'Um pool de 5 caches usa nó = hash(chave) mod N e um nó é removido (N passa de 5 para 4). Qual a ordem de grandeza da fração de chaves que muda de nó?', 'c', [
          'Cerca de 20%, pois só as chaves do nó removido precisam mudar de lugar',
          'Nenhuma chave muda de nó, pois o hash de cada chave é estável entre execuções',
          'Cerca de 80%, pois o resto muda para a maior parte das chaves',
          'Cerca de 5%, que corresponde a uma pequena fatia por cada nó restante do pool'
        ], 'O módulo por 4 em vez de por 5 dá restos diferentes para a grande maioria das chaves (a simulação mediu 80,4%). Só 20% seria o resultado do anel de hash consistente.'),
        mcq('q2', 'No anel de hash consistente, um nó é removido. Quais chaves mudam de dono?', 'd', [
          'Todas as chaves do anel, para manter o equilíbrio',
          'Só as chaves do nó anterior ao removido',
          'Nenhuma: o nó removido continua atendendo até os dados expirarem',
          'Só as chaves do nó removido, que passam ao próximo nó do anel'
        ], 'No anel, cada chave pertence ao primeiro nó seguinte; sem esse nó, só suas chaves passam adiante. Manter o equilíbrio de tudo é o que o módulo faz, e o nó removido não continua atendendo.'),
        mcq('q3', 'Com 1 posição por nó no anel, um nó recebeu 9695 chaves e outro 68. Por que a distribuição é tão desigual, e o que a corrige?', 'b', [
          'Falha de hardware nos nós pequenos; trocar os servidores corrige',
          'Posições aleatórias deixam arcos de tamanhos muito diferentes; muitos nós virtuais por nó suavizam a distribuição',
          'Hash ruim, que precisa ser trocado por uma função criptográfica mais forte',
          'Chaves repetidas; é preciso remover duplicatas antes de gravar'
        ], 'Com poucos pontos, o acaso gera fatias muito desiguais; com muitos pontos, elas se aproximam da média. Não é falha de hardware, nem do hash em si, nem de chaves duplicadas.'),
        fill('q4', 'Complete com o nome das várias posições que cada nó físico recebe no anel para equilibrar a carga: nós ___.', `montar(nos, vn=200)   # vn = quantidade de nós ___ por nó físico`, ['virtuais', 'virtual', 'vnodes'], 'Nós virtuais são múltiplas posições de um mesmo nó físico no anel; permitem equilibrar a carga e ajustar por capacidade.'),
        mcq('q5', 'Um servidor do pool tem o dobro da capacidade dos outros. Como o anel pode refletir isso?', 'c', [
          'Dando a ele metade dos nós virtuais, para que não sature',
          'Colocando-o em duas zonas ao mesmo tempo',
          'Dando a ele o dobro de nós virtuais',
          'Reduzindo o hash dele a metade do tamanho'
        ], 'A fração do anel (e das chaves) é proporcional ao número de nós virtuais; o dobro de capacidade pede o dobro. Dar metade o subutilizaria, e as demais opções não têm efeito sobre a fatia.'),
        mcq('q6', 'Mesmo com muitos nós virtuais, uma única chave viral satura um nó. Qual mitigação é apropriada?', 'b', [
          'Adicionar mais nós virtuais até a chave se dividir',
          'Replicar a chave quente em vários nós ou usar cache local nos clientes',
          'Remover o nó saturado do anel por um tempo, para ele descansar e depois voltar',
          'Trocar a função de hash de forma a espalhar uma única chave'
        ], 'O hash equilibra chaves, não a carga de uma chave específica; uma mesma chave sempre cai no mesmo ponto. É preciso replicar o item ou aliviá-lo com cache. Mais nós virtuais, remover o nó ou trocar o hash não dividem uma chave.'),
        mcq('q7', 'Um nó do anel falha. Com 1 nó virtual por nó, a carga dele vai toda para o vizinho; com muitos nós virtuais, ela se divide entre vários nós. Por que isso é importante?', 'c', [
          'Porque reduz o número de nós necessários no anel',
          'Porque elimina a necessidade de réplicas',
          'Porque evita que o vizinho receba carga dobrada e falhe em seguida, em cascata',
          'Porque impede que o nó que falhou volte ao anel'
        ], 'Dividir a carga entre muitos nós evita sobrecarregar um único vizinho, que poderia cair e transferir a carga ao próximo. Não reduz nós, não substitui réplicas e não afeta o retorno do nó.'),
        fill('q8', 'Ao passar de 5 para 6 nós no anel, cerca de 1/6 das chaves se move. Responda com o percentual aproximado, arredondado para inteiro (sem o símbolo %).', `mov = 1 / 6   # em percentual, aproximadamente ___ por cento`, ['17', '16.7', '16,7'], '1/6 é cerca de 16,7%, ou 17% arredondado; a simulação mediu 16,5%, perto do ideal.')
      ]
    },
    {
      id: 'cca-11-redes-sobrepostas-e-redes-definidas-por-software',
      title: 'Redes sobrepostas e redes definidas por software',
      goal: 'Entender como uma rede virtual é construída sobre a rede física por encapsulamento, o papel do plano de controle de rede, e calcular a sobrecarga e os efeitos de MTU.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Rede virtual sobre rede física',
            'Na nuvem, cada cliente tem a sua rede virtual privada, com faixas de IP próprias, sub-redes e regras. Mas o hardware é uma rede física compartilhada por todos. A técnica que reconcilia as duas coisas é a REDE SOBREPOSTA (overlay): a rede física (o underlay) só transporta pacotes entre os servidores físicos, e a rede virtual existe em software, por cima, escondida da vista da VM. Isso permite o que a rede física sozinha não permitiria: dois clientes usando o mesmo IP privado (10.0.0.5), isolamento forte entre inquilinos, mover VMs entre hosts sem mudar o endereço e criar redes por API em segundos. Veja o curso de Redes para VXLAN e EVPN em data centers; aqui o foco é o efeito para quem usa e opera a nuvem.'
          ),
          sl(
            'Encapsulamento',
            'O mecanismo é o ENCAPSULAMENTO: o pacote original da VM (com endereços da rede virtual) é colocado dentro de outro pacote, com endereços da rede física. O host de origem pega o pacote da VM, descobre em qual host físico está a VM de destino, embrulha o pacote em um cabeçalho externo (em protocolos do tipo VXLAN, dentro de UDP sobre IP) endereçado a esse host e inclui um identificador da rede virtual (o VNI) para separar os clientes. O host de destino recebe, confere o identificador, retira o invólucro e entrega o pacote original à VM. A VM não percebe nada. Do ponto de vista da rede física, ela vê apenas tráfego entre servidores. Segurança: o identificador separa as redes, mas não criptografa; se a regra exigir confidencialidade no caminho físico, é preciso criptografia em trânsito (conforme os recursos do provedor).'
          ),
          sl(
            'O plano de controle de rede (SDN)',
            'Para encapsular, o host precisa saber «o IP virtual X da rede Y fica no host físico Z». Esse mapeamento é mantido por um CONTROLADOR (o plano de controle de rede, a ideia central das redes definidas por software, SDN) e distribuído aos switches virtuais que rodam em cada host (plano de dados). Quando uma VM é criada, movida ou apagada, o controlador atualiza o mapeamento e o propaga. As regras de segurança (grupos de segurança, listas de controle de acesso) também são distribuídas e aplicadas no switch virtual do host, perto da VM. Falhas típicas: mapeamento atrasado ou ausente faz o tráfego válido ser descartado (ou inundado) por alguns instantes; controlador lento atrasa mudanças de rede; um erro de regra propagado em escala afeta muitos hosts. Daí a relação com a lição «Plano de controle e plano de dados»: o plano de dados costuma continuar com o último mapeamento conhecido se o controlador cair.'
          ),
          sl(
            'MTU e a sobrecarga do encapsulamento',
            'MTU (unidade máxima de transmissão) é o maior pacote que um enlace carrega sem fragmentar. Ethernet comum: 1500 bytes. O encapsulamento ADICIONA cabeçalhos: para um protocolo do tipo VXLAN sobre IPv4, são 14 (Ethernet interno) + 20 (IP externo) + 8 (UDP) + 8 (cabeçalho do encapsulamento) = 50 bytes (confira a especificação do protocolo em uso). Logo, se a rede física tem MTU 1500, a VM só pode enviar pacotes de até 1450 sem que o pacote externo ultrapasse 1500. Se a VM acreditar que sua MTU é 1500, pacotes grandes não cabem: serão fragmentados (lento) ou descartados se tiverem o bit «não fragmentar». O aviso que corrigiria isso (uma mensagem ICMP «fragmentação necessária») é frequentemente bloqueado por firewalls, e o resultado é o sintoma clássico: pings e pedidos pequenos funcionam, transferências grandes travam. Correções: reduzir a MTU da VM (ou o MSS do TCP), ou aumentar a MTU da rede física com quadros jumbo (por exemplo, 9000).'
          ),
          sl(
            'Custos e diagnóstico',
            'Custos do overlay: (1) eficiência: os 50 bytes fixos pesam muito em pacotes pequenos e pouco nos grandes; (2) CPU: encapsular e desencapsular consome processamento, que placas de rede modernas podem aliviar (conforme o hardware); (3) latência extra pequena por salto; (4) observabilidade mais difícil: uma captura de pacotes dentro da VM mostra o pacote interno, e uma no host mostra o externo, e é preciso correlacionar os dois. Diagnóstico por sintoma: tudo falha entre duas VMs, verifique regras de segurança e mapeamento; só pacotes grandes falham, verifique MTU; falha intermitente logo após criar ou mover VM, suspeite de propagação lenta do mapeamento. Boa prática: documentar a MTU efetiva de cada tipo de enlace, inclusive VPNs (que também encapsulam e consomem bytes).'
          ),
          sl(
            'Simulação executada: sobrecarga, MTU e mapeamento',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Primeiro, a soma dos cabeçalhos (SOBRE = 50) e a MTU máxima da VM para MTU física de 1500 e de 9000. Depois, quantos quadros físicos exige um pacote de 1500 bytes da VM mais o encapsulamento, e a eficiência (payload dividido por payload mais sobrecarga) para três tamanhos. Por fim, o dicionário mapa faz o papel do plano de controle (rede virtual e IP virtual para host físico, com IPs de documentação) e a função enviar encapsula ou descarta.',
            `# Simulação didática: sobrecarga de encapsulamento e MTU
SOBRE = 14 + 20 + 8 + 8     # Ethernet interno + IP externo + UDP + cabeçalho de encapsulamento (tipo VXLAN)
print('sobrecarga de um encapsulamento tipo VXLAN sobre IPv4 (sem o Ethernet externo):', SOBRE, 'bytes')
for under in (1500, 9000):
    print('MTU física', under, '-> MTU máxima do pacote da VM =', under - SOBRE)

def quadros(pacote, mtu):
    return -(-pacote // mtu)

print('pacote de 1500 bytes da VM + %d de encapsulamento, rede física MTU 1500: quadros =' % SOBRE, quadros(1500 + SOBRE, 1500))
print('mesmo pacote com MTU física 9000: quadros =', quadros(1500 + SOBRE, 9000))
for payload in (64, 512, 1400):
    print('payload', payload, 'B -> eficiência = %.1f%%' % (100 * payload / (payload + SOBRE)))

# tabela de mapeamento (plano de controle de rede) e encapsulamento (plano de dados)
mapa = {('rede-A', '10.0.0.5'): '192.0.2.11', ('rede-A', '10.0.0.6'): '192.0.2.12', ('rede-B', '10.0.0.5'): '192.0.2.13'}

def enviar(rede, ip_destino):
    host = mapa.get((rede, ip_destino))
    return 'descartado (sem mapeamento)' if host is None else 'encapsulado em UDP -> host físico ' + host

print(enviar('rede-A', '10.0.0.5'))
print(enviar('rede-B', '10.0.0.5'))
print(enviar('rede-B', '10.0.0.9'))`
          ),
          sl(
            'Lendo a saída',
            'Saída real. Sobrecarga de 50 bytes: a VM pode enviar pacotes de até 1450 bytes sobre uma rede física de 1500, e até 8950 sobre 9000. Um pacote de 1500 bytes da VM vira 1550 na rede física e exige 2 quadros com MTU 1500 (fragmentação) mas só 1 com MTU 9000. Eficiência: payload de 64 bytes tem 56,1% (quase metade do tráfego é cabeçalho), de 512 bytes tem 91,1% e de 1400 bytes tem 96,6%. Na parte do mapeamento, o mesmo IP virtual 10.0.0.5 em redes diferentes (rede-A e rede-B) vai para hosts físicos diferentes (192.0.2.11 e 192.0.2.13), a prova de que o par (rede, IP) é a chave, e um IP sem mapeamento é descartado, o que ilustra o efeito de uma propagação atrasada do plano de controle de rede.',
            `sobrecarga de um encapsulamento tipo VXLAN sobre IPv4 (sem o Ethernet externo): 50 bytes
MTU física 1500 -> MTU máxima do pacote da VM = 1450
MTU física 9000 -> MTU máxima do pacote da VM = 8950
pacote de 1500 bytes da VM + 50 de encapsulamento, rede física MTU 1500: quadros = 2
mesmo pacote com MTU física 9000: quadros = 1
payload 64 B -> eficiência = 56.1%
payload 512 B -> eficiência = 91.1%
payload 1400 B -> eficiência = 96.6%
encapsulado em UDP -> host físico 192.0.2.11
encapsulado em UDP -> host físico 192.0.2.13
descartado (sem mapeamento)`
          )
        ]
      },
      questions: [
        mcq('q1', 'Dois clientes usam o mesmo IP privado 10.0.0.5 em suas redes virtuais, sem conflito. Por quê?', 'a', [
          'Porque cada rede virtual tem seu identificador e o mapeamento usa (rede, IP)',
          'Porque o provedor altera automaticamente um dos IPs para outro valor sem avisar o cliente',
          'Porque o plano de dados desliga uma das VMs quando detecta o endereço repetido na rede',
          'Porque IPs privados não são encaminhados pela rede física, que só vê endereços públicos'
        ], 'No overlay, o par (rede, IP) é a chave do mapeamento, e o encapsulamento carrega o identificador da rede. O provedor não renomeia IPs, não desliga VMs e a rede física encaminha o pacote externo, não o privado.'),
        mcq('q2', 'A rede física tem MTU 1500 e o encapsulamento tipo VXLAN soma 50 bytes de cabeçalhos. Qual a MTU máxima do pacote da VM sem fragmentar o externo?', 'c', [
          '1500',
          '1550',
          '1450',
          '1400'
        ], '1500 - 50 = 1450. A MTU de 1500 estouraria o limite físico depois de encapsulada, e 1550 seria somar em vez de subtrair.'),
        mcq('q3', 'Duas VMs conversam bem com pacotes pequenos, mas transferências grandes travam. A MTU da VM é 1500, a física é 1500, e o ICMP está bloqueado por firewall. Qual a causa provável?', 'b', [
          'O balanceador está limitando a banda por cliente',
          'O pacote de 1500 bytes mais o encapsulamento excede a MTU física; sem o aviso ICMP, o remetente não reduz o tamanho e o pacote se perde',
          'A VM de destino tem pouca memória para receber arquivos grandes',
          'O DNS está resolvendo o nome para um endereço errado'
        ], 'O sintoma de «pequeno funciona, grande trava» com ICMP bloqueado aponta para problema de MTU. Limite de banda, memória e DNS não distinguem tamanho de pacote assim.'),
        fill('q4', 'Complete com a sobrecarga total do encapsulamento, em bytes, na soma 14 + 20 + 8 + 8.', `SOBRE = 14 + 20 + 8 + 8   # = ___ bytes`, ['50'], 'A soma dos cabeçalhos é 50 bytes: Ethernet interno, IP externo, UDP e cabeçalho do encapsulamento.'),
        mcq('q5', 'Qual o papel do plano de controle de rede em uma rede definida por software?', 'c', [
          'Encaminhar cada pacote de dados dos clientes pelo caminho mais curto entre os dois hosts físicos',
          'Criptografar todo o tráfego entre as VMs',
          'Manter e distribuir aos hosts o mapeamento da rede virtual e as regras de segurança',
          'Cobrar o tráfego trafegado entre redes virtuais'
        ], 'O controlador mantém o mapeamento e as regras e os distribui aos switches virtuais; o encaminhamento de cada pacote é do plano de dados, e criptografia e cobrança são outras funções.'),
        mcq('q6', 'Na simulação, o envio para ("rede-B", "10.0.0.9") foi descartado por falta de mapeamento. O que isso mostra para a operação?', 'a', [
          'Que um mapeamento ausente ou atrasado faz tráfego válido ser descartado',
          'Que a rede física do data center ficou sem energia e derrubou o host de destino',
          'Que a VM de destino foi atacada e o provedor passou a descartar o tráfego dela',
          'Que o pacote era grande demais para a MTU física e foi descartado por não poder fragmentar'
        ], 'Sem entrada na tabela, o switch virtual não sabe para qual host enviar e descarta. Energia, ataque e MTU não são indicados pelo exemplo.'),
        mcq('q7', 'Por que o overlay pesa proporcionalmente mais em pacotes pequenos?', 'd', [
          'Porque a criptografia é aplicada só a pacotes pequenos',
          'Porque pacotes pequenos usam outro protocolo de transporte',
          'Porque a rede física recusa pacotes menores que 100 bytes e o overlay precisa preenchê-los',
          'Porque os 50 bytes de cabeçalho extra são fixos e viram uma fração grande do pacote'
        ], 'Com 64 bytes de payload, 50 de sobrecarga representam quase metade (eficiência de 56,1%); com 1400 bytes, pouco mais de 3%. Não há criptografia seletiva, mudança de protocolo ou recusa de pacotes pequenos.'),
        fill('q8', 'Com MTU física de 9000, quantos quadros precisa um pacote de 1500 bytes da VM mais 50 bytes de encapsulamento? Responda com um número.', `quadros = ceil((1500 + 50) / 9000)   # = ___`, ['1', 'um'], 'O pacote externo de 1550 bytes cabe em um único quadro de 9000, sem fragmentação.')
      ]
    },
    {
      id: 'cca-48-congestionamento-e-filas-em-redes-de-datacenter',
      title: 'Congestionamento e filas em redes de datacenter',
      goal: 'Entender filas em roteadores, perda e retransmissão, controle de congestionamento em linhas gerais, o efeito incast de muitos servidores respondendo a um destino e seu impacto na latência de cauda, com simulação executada.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Filas dentro da rede',
            'Roteadores e comutadores (switches) têm, em cada porta de saída, um BUFFER: uma pequena fila de pacotes esperando para sair. Se pacotes chegam de várias entradas para a mesma saída mais depressa do que a saída consegue transmitir, eles esperam no buffer; se o buffer enche, o equipamento DESCARTA os pacotes que chegam. O tempo total de um pacote soma o atraso de transmissão, o de propagação e o de FILA; em uma rede com carga, é a fila que varia e cresce. A matemática da «Teoria das filas e dimensionamento» vale aqui: perto da saturação o atraso de fila explode. Ligação com a «Latência de cauda e hedging»: boa parte da cauda de um serviço vem de filas e perdas, não de código lento. Para os fundamentos de protocolos, camadas, roteamento e TCP, veja o curso de Redes; aqui o foco é o efeito dessas filas em serviços de nuvem. Erro comum: culpar o servidor quando o atraso vem da rede entre servidores.'
          ),
          sl(
            'Perda, retransmissão e timeouts',
            'Um transporte confiável como o TCP numera os dados e espera CONFIRMAÇÕES do destino. Se uma confirmação não volta, o remetente concluiu que o pacote se perdeu e o RETRANSMITE. Quando a perda é percebida por sinais rápidos (confirmações repetidas), a recuperação é rápida; quando não há sinal, o remetente espera o TIMEOUT DE RETRANSMISSÃO (RTO), que é bem maior que o tempo normal de ida e volta dentro de um datacenter (que é muito curto). O resultado é que um pedido que perde um único pacote pode demorar várias vezes mais, só esperando o timeout. Isso transforma uma perda rara em um evento de cauda de latência: o p99 ou p99,9 do serviço sobe, enquanto a média quase não muda. Além disso, retransmissões gastam banda e aumentam a carga justamente quando há congestionamento, parente próximo do colapso por retentativas. Conexões criptografadas em trânsito se comportam do mesmo jeito: a criptografia não muda a mecânica de filas, perdas e retransmissões.'
          ),
          sl(
            'Controle de congestionamento em linhas gerais',
            'O remetente controla quantos pacotes mantém EM VOO (enviados e ainda não confirmados), um número chamado JANELA. Janela maior usa mais da capacidade; janela grande demais enche as filas. O controle de congestionamento ajusta a janela: aumenta aos poucos enquanto tudo vai bem (aumento aditivo) e REDUZ de forma brusca, por exemplo à metade, ao detectar perda (diminuição multiplicativa); essa regra é conhecida pela sigla AIMD. Em muitos datacenters há também a ECN (notificação explícita de congestionamento): o equipamento MARCA o pacote em vez de descartá-lo quando a fila passa de um limiar, e o remetente reduz a janela ao ver a marca, sem perder dados. Ideia geral: usar a capacidade sem manter filas cheias, e dividir a banda de forma razoável entre os fluxos. Tamanho do buffer é um compromisso: buffer pequeno demais perde rajadas curtas legítimas; buffer enorme esconde o congestionamento e mantém filas longas permanentes, que aumentam o atraso de todos os pacotes (bufferbloat). Detalhes de algoritmos e de parâmetros variam conforme o sistema operacional e a rede em uso, e devem ser conferidos na documentação.'
          ),
          sl(
            'Incast: muitos servidores, um destino',
            'INCAST é o padrão "muitos para um": um cliente ou agregador faz um pedido a N servidores (consulta a partições de dados, leitura em quórum, fase de reorganização de dados em processamento distribuído), e as N respostas voltam ao mesmo tempo pela mesma porta de saída. Cada resposta é pequena, mas a soma das rajadas excede o buffer, muitos pacotes são descartados ao mesmo tempo, e os remetentes afetados esperam seus timeouts juntos: a vazão colapsa e o pedido só termina quando o ÚLTIMO servidor entrega, então a latência do pedido é a do mais lento (a cauda domina quando o fan-out é grande). Mitigações: limitar o fan-out (quantos servidores respondem em paralelo); escalonar ou espaçar as respostas (por exemplo, com pequenas variações aleatórias); limitar a janela inicial; agregar em níveis intermediários (agregadores em árvore); usar ECN e buffers dimensionados com critério; e reduzir o tamanho das respostas. Erro comum: aumentar o timeout de retransmissão, que só faz o pedido esperar mais.'
          ),
          sl(
            'Simulação executada: incast com janelas diferentes',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A porta do cliente entrega 1 pacote por tick e tem buffer de 16 pacotes. Cada um de N servidores precisa enviar 10 pacotes; o mínimo ideal é, então, N × 10 ticks. Cada servidor mantém, no máximo, uma JANELA de pacotes em voo. Pacotes que chegam com o buffer cheio são descartados: o remetente divide a janela por 2 (mínimo 1) e retransmite o pacote perdido 50 ticks depois (RTO, muito maior que o tempo normal de um pacote). Compara janela inicial 4 e janela inicial 1 para N = 4, 8, 16 e 32, mostrando as perdas e o tick em que concluem o servidor mediano e o último. O programa é determinístico.',
            `# Simulação didática: muitos servidores respondendo a um cliente por uma porta com buffer pequeno
from collections import deque

def simular(n_remetentes, janela_inicial, buffer=16, pacotes=10, rto=50):
    # cada tick: a porta entrega 1 pacote; pacotes que chegam com o buffer cheio são descartados
    fila = deque()                       # pacotes na porta: (remetente, numero)
    pendentes = {s: deque(range(pacotes)) for s in range(n_remetentes)}
    emvoo = {s: 0 for s in range(n_remetentes)}
    janela = {s: janela_inicial for s in range(n_remetentes)}
    reenvio = {}                         # tick -> lista de (remetente, numero)
    entregues = {s: 0 for s in range(n_remetentes)}
    fim = {}
    perdas = 0
    t = 0
    while len(fim) < n_remetentes and t < 5000:
        chegando = []
        for s in range(n_remetentes):    # envia até a janela permitir
            while pendentes[s] and emvoo[s] < janela[s]:
                chegando.append((s, pendentes[s].popleft()))
                emvoo[s] += 1
        for s, n in reenvio.pop(t, []):
            chegando.append((s, n))
        for s, n in chegando:
            if len(fila) < buffer:
                fila.append((s, n))
            else:
                perdas += 1
                janela[s] = max(1, janela[s] // 2)      # reduz a janela ao perder
                reenvio.setdefault(t + rto, []).append((s, n))
        if fila:
            s, n = fila.popleft()
            emvoo[s] -= 1
            entregues[s] += 1
            if entregues[s] == pacotes:
                fim[s] = t
        t += 1
    tempos = sorted(fim.values())
    return perdas, tempos[len(tempos) // 2], tempos[-1]

print('remetentes | janela inicial | perdas | conclusão do mediano | conclusão do último (ticks)')
for n in (4, 8, 16, 32):
    for j in (4, 1):
        p, med, ult = simular(n, j)
        print('%10d | %14d | %6d | %20d | %d' % (n, j, p, med, ult))`
          ),
          sl(
            'Lendo a saída',
            'Com 4 remetentes cabe tudo no buffer e não há perdas: 39 ticks nos dois casos (mínimo ideal de 40). Com 8 e janela 4, há 16 perdas e o último termina no tick 89, contra 79 com janela 1 e nenhuma perda. Com 16 (mínimo ideal 160): janela 4 gerou 96 perdas e o último concluiu em 189, cerca de 30 ticks a mais (o custo de timeouts), enquanto janela 1 não perdeu nada e concluiu em 159. Com 32 (ideal 320): janela 4 teve 448 perdas e o último terminou em 389; janela 1 teve 58 perdas (as 32 primeiras rajadas já excedem o buffer de 16) e terminou em 319. Em todos os casos o tempo de conclusão do último é maior que o do mediano quando há perdas: a cauda aparece. Conclusão: ser mais agressivo não é mais rápido quando o gargalo é uma única porta; evitar perdas mantém a porta ocupada e é a forma mais curta de terminar.',
            `remetentes | janela inicial | perdas | conclusão do mediano | conclusão do último (ticks)
         4 |              4 |      0 |                   37 | 39
         4 |              1 |      0 |                   38 | 39
         8 |              4 |     16 |                   86 | 89
         8 |              1 |      0 |                   76 | 79
        16 |              4 |     96 |                  136 | 189
        16 |              1 |      0 |                  152 | 159
        32 |              4 |    448 |                  236 | 389
        32 |              1 |     58 |                  234 | 319`
          ),
          sl(
            'Diagnóstico e práticas',
            'Sinais de problema de rede de filas: latência p99 alta com CPU baixa nos servidores; muitas retransmissões e timeouts nas métricas de rede; descartes e ocupação de fila nas portas dos comutadores; picos de latência sincronizados com consultas que fazem fan-out grande. Passos: meça retransmissões e descartes por porta (métricas agregadas, sem inspecionar o conteúdo dos pacotes, o que também é bom para privacidade); correlacione com o padrão de tráfego; limite o fan-out e escalone as respostas; consulte o provedor ou a documentação sobre as características da rede virtual em uso (limites de banda por instância, por exemplo) sem presumir números; e combine com hedging apenas quando as filas permitirem, pois retentativas e pedidos duplicados aumentam a carga. Em um desenho de aplicação, prefira respostas pequenas, paginação e agregação intermediária a puxar tudo de uma vez de dezenas de servidores. E lembre: criptografar em trânsito é obrigatório para dados sensíveis, e não muda os efeitos de fila e perda descritos aqui.'
          )
        ]
      },
      questions: [
        mcq('q1', 'A porta de saída de um comutador entrega 1 pacote por tick e tem buffer de 16 pacotes. De repente, 32 remetentes enviam 1 pacote cada para essa porta, ao mesmo tempo. O que ocorre, aproximadamente?', 'd', [
          'Os 32 pacotes ficam na fila, pois os buffers crescem automaticamente com a demanda',
          'A porta entrega os 32 em paralelo, pois cada remetente tem um caminho próprio',
          'O primeiro pacote é descartado e os 31 restantes passam sem problemas',
          'Cerca de 16 pacotes entram no buffer e 16 são descartados'
        ], 'O buffer tem 16 posições; o excedente é descartado e depois retransmitido. Buffers têm tamanho fixo, a porta de saída entrega um pacote por vez e o descarte atinge os que chegam com o buffer cheio, não o primeiro.'),
        mcq('q2', 'Por que a perda de um único pacote prejudica tanto a latência de cauda em um datacenter?', 'd', [
          'Porque o pacote perdido precisa ser reenviado por outra rota, e rotas alternativas são mais longas',
          'Porque o servidor precisa reiniciar a conexão do zero, com nova autenticação',
          'Porque a perda faz o remetente dobrar a janela, criando mais tráfego',
          'Porque a retransmissão, sem sinais rápidos, só acontece após um timeout muito maior que o tempo normal de ida e volta, deixando o pedido várias vezes mais lento'
        ], 'O custo está na espera do timeout, muito maior que a latência normal. A retransmissão normalmente usa a mesma conexão e a mesma rota, e a reação à perda é reduzir a janela, não dobrá-la.'),
        mcq('q3', 'No controle AIMD, o que o remetente faz ao detectar perda de pacote?', 'a', [
          'Reduz a janela, por exemplo à metade, e depois volta a aumentá-la aos poucos',
          'Dobra a janela, para compensar rapidamente o pacote perdido',
          'Mantém a janela e só retransmite, pois uma perda isolada é apenas ruído da rede',
          'Zera a janela e para de transmitir até que um operador reinicie o fluxo'
        ], 'AIMD é aumento aditivo e diminuição multiplicativa: a perda é sinal de congestionamento e a janela é cortada. Dobrar agravaria o problema, ignorar a perda manteria a fila cheia, e não há parada definitiva.'),
        fill('q4', 'O padrão em que muitos servidores respondem ao mesmo tempo a um único destino, estourando o buffer da porta, chama-se ___ (termo em inglês, uma palavra).', `# padrão "muitos para um" que causa rajadas simultâneas: ___`, ['incast'], 'Incast descreve o fan-in de respostas simultâneas, que gera perdas sincronizadas e timeouts em conjunto.'),
        mcq('q5', 'Na simulação com 16 remetentes (mínimo ideal de cerca de 160 ticks), a janela inicial 4 teve 96 perdas e o último concluiu em 189 ticks; a janela inicial 1 teve 0 perda e concluiu em 159. Por que a janela maior foi pior?', 'a', [
          'Rajadas somadas excederam o buffer: perdas e timeouts deixaram a porta ociosa; com janela 1 não houve perdas',
          'A janela 4 transmite cada pacote mais devagar, e por isso o total acumulado demora mais do que com janela 1',
          'A janela 1 foi testada com uma porta de capacidade maior',
          'O buffer era maior no teste de janela 1, o que impediu os descartes'
        ], 'O gargalo é uma porta de 1 pacote por tick, e a janela maior só causou perdas e timeouts. A velocidade por pacote é a mesma, a porta e o buffer eram idênticos nos dois testes.'),
        mcq('q6', 'Um operador aumenta muito os buffers dos comutadores para evitar perdas. Qual é o efeito provável?', 'a', [
          'Menos descartes, mas filas longas e persistentes que aumentam o atraso de todos (bufferbloat)',
          'Menor atraso médio, pois esperar em uma fila é melhor que ser descartado e depois reenviado pelo remetente',
          'O congestionamento desaparece, pois passa a caber mais um pacote',
          'Sem efeito sobre a latência, só sobre a vazão máxima do enlace'
        ], 'Buffers gigantes trocam perda por atraso, e a fila cheia fica permanente. Eles não reduzem o atraso, não eliminam o congestionamento (a capacidade de saída é a mesma) e afetam diretamente a latência.'),
        mcq('q7', 'Um agregador consulta 64 partições, e as respostas voltam juntas pela mesma porta, causando incast. Qual medida ajuda?', 'd', [
          'Aumentar o timeout de retransmissão, para o remetente esperar mais antes de reenviar',
          'Pedir que cada partição envie a resposta inteira em um único pacote grande',
          'Desativar as confirmações de pacotes, eliminando retransmissões',
          'Limitar respostas em paralelo, espaçá-las ou agregar em níveis'
        ], 'Reduzir a rajada simultânea ataca a causa. Esperar mais só aumenta a cauda, um pacote grande agrava a rajada e retirar confirmações tira a confiabilidade do transporte.'),
        fill('q8', 'Quando o equipamento MARCA o pacote em vez de descartá-lo, para avisar o remetente do congestionamento, usa-se a técnica de sigla de três letras: ___.', `# o roteador marca o pacote: técnica ___ (notificação explícita de congestionamento)`, ['ecn'], 'Com ECN, o remetente reduz a janela ao ver a marca, sem perder o pacote e sem esperar um timeout.')
      ]
    },
    {
      id: 'cca-12-anycast-e-roteamento-global',
      title: 'Anycast e roteamento global',
      goal: 'Entender o anycast (mesmo endereço anunciado de vários locais), o roteamento por proximidade de rede, o failover global por retirada de rota e os limites: conexões longas, sobrecarga de sites vizinhos e controle fino.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Um endereço, vários lugares',
            'Em condições normais, um endereço IP identifica UM destino (unicast). No anycast, o MESMO endereço é anunciado a partir de vários locais do mundo (sites ou pontos de presença), e a própria rede da internet entrega cada pacote ao site que considera mais próximo. Quem anuncia as rotas é o protocolo de roteamento entre redes, o BGP: cada site diz «o caminho para este prefixo passa por mim», e os roteadores escolhem, segundo suas métricas e políticas, a melhor rota. É por isso que serviços como DNS público, redes de entrega de conteúdo e proteção contra negação de serviço usam anycast: o usuário usa um único endereço e é atendido perto de casa, e um ataque volumétrico é diluído entre muitos sites. Veja o curso de Redes sobre CDN, anycast e balanceamento global; aqui o foco é arquitetura e limites.'
          ),
          sl(
            'Proximidade de rede não é proximidade geográfica',
            '«Mais próximo» no anycast significa mais próximo em TOPOLOGIA E POLÍTICA de rede (menos saltos entre sistemas autônomos, preferências comerciais), e não necessariamente a menor distância geográfica ou a menor latência. Um cliente em uma cidade pode ser atendido por um site em outro continente porque o caminho da operadora dele passa por lá. O operador influencia a escolha apenas de forma indireta (por exemplo, tornando um caminho menos atraente ou anunciando para menos vizinhos), e o resultado varia por operadora. Por isso é preciso medir de fato a latência dos usuários e ajustar, em vez de supor. A simulação desta lição usa distâncias em uma linha como um modelo simplificado de proximidade; a rede real é bem mais irregular.'
          ),
          sl(
            'Failover global por retirada de rota',
            'A principal vantagem operacional do anycast é o failover: se um site falha, ele PARA DE ANUNCIAR a rota; o roteamento reconverge e os clientes passam a ser levados ao próximo site mais próximo, sem mudar o endereço e sem depender do tempo de vida (TTL) de respostas DNS em caches. Isso exige saúde bem desenhada: o site precisa detectar que está doente (verificação de saúde do serviço, não só do enlace) e retirar o anúncio automaticamente. O pior caso é o oposto: o serviço morre mas o roteador continua anunciando a rota, e os clientes mandados para esse site ficam sem resposta (buraco negro) até alguém retirar o anúncio. A convergência do roteamento leva de alguns segundos a minutos, e nesse intervalo parte dos pacotes se perde. A comparação com o DNS por localização: o DNS depende dos resolvedores e de caches e do TTL; o anycast não, mas dá menos controle sobre quem vai para onde.'
          ),
          sl(
            'Limites: conexões longas e sobrecarga em cascata',
            'Limite 1, conexões com estado: uma conexão TCP é entre um cliente e UM site. Se a rota muda no meio da conexão (por falha de um site, ajuste de operadora ou balanceamento de caminhos internos da rede), os pacotes seguintes vão a OUTRO site, que não conhece essa conexão e a reinicia. Por isso o anycast funciona muito bem para consultas curtas e sem estado (como DNS sobre UDP) e para a terminação de conexões na borda, com o tráfego seguindo depois por um backbone ao serviço de origem. Limite 2, capacidade: ao retirar um site, sua carga vai para os vizinhos, e se eles não têm folga, também saturam e podem ser retirados, em cascata. É preciso dimensionar cada site para absorver a falha de outro (margem N+1) e limitar a carga por proteção. Limite 3, controle: o operador não escolhe com precisão o destino de cada cliente; ajustes servem como grandes alavancas, com resultados que precisam ser medidos.'
          ),
          sl(
            'Simulação executada: retirar um site do anycast',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo, e a «proximidade» é só a distância em uma linha. Três sites (S1, S2, S3) ficam nas posições 0, 40 e 90; sete clientes ficam entre 5 e 95. Cada site aguenta 3 clientes. A função rotear envia cada cliente ao site ativo mais próximo. O programa compara a situação com todos no ar e com S2 retirado, mostrando carga por site, distância média, pior distância, sites sobrecarregados e quais clientes trocaram de site.',
            `# Simulação didática: anycast e failover global
sitios = {'S1': 0, 'S2': 40, 'S3': 90}            # posição em uma linha (unidades de distância)
clientes = [5, 20, 35, 55, 70, 85, 95]
cap = {'S1': 3, 'S2': 3, 'S3': 3}                 # capacidade em clientes

def rotear(ativos):
    return {c: min(ativos, key=lambda s: abs(sitios[s] - c)) for c in clientes}

def resumo(r):
    carga = {}
    for s in r.values():
        carga[s] = carga.get(s, 0) + 1
    lat = [abs(sitios[r[c]] - c) for c in clientes]
    return carga, sum(lat) / len(lat), max(lat)

for nome, ativos in (('todos no ar', ['S1', 'S2', 'S3']), ('S2 retirado', ['S1', 'S3'])):
    r = rotear(ativos)
    carga, media, pior = resumo(r)
    sobre = [s for s, v in carga.items() if v > cap[s]]
    print(nome.ljust(12), 'carga:', carga, 'dist média %.1f' % media, 'pior', pior, 'sobrecarga em:', sobre)
a = rotear(['S1', 'S2', 'S3'])
b = rotear(['S1', 'S3'])
print('clientes que trocaram de site (conexões em andamento podem cair):', [c for c in clientes if a[c] != b[c]])`
          ),
          sl(
            'Lendo a saída',
            'Saída real. Com todos os sites no ar: S1 atende 2 clientes, S2 atende 2 e S3 atende 3; distância média 10,7 e pior caso 20; ninguém sobrecarregado. Com S2 retirado: S1 passa a atender 3 e S3 passa a atender 4, e S3, cuja capacidade é 3, fica sobrecarregado; a distância média sobe para 17,9 e a pior para 35. Os clientes que trocaram de site foram os de posição 35 e 55: em um cenário real, as conexões TCP em andamento deles poderiam cair. Três lições: o failover funciona, mas custa latência; a capacidade dos sites restantes precisa ter folga; e a mudança de site é um evento que as aplicações devem tolerar com retentativas e conexões curtas.',
            `todos no ar  carga: {'S1': 2, 'S2': 2, 'S3': 3} dist média 10.7 pior 20 sobrecarga em: []
S2 retirado  carga: {'S1': 3, 'S3': 4} dist média 17.9 pior 35 sobrecarga em: ['S3']
clientes que trocaram de site (conexões em andamento podem cair): [35, 55]`
          )
        ]
      },
      questions: [
        mcq('q1', 'Em um serviço com anycast, o que decide qual site atende um cliente específico?', 'b', [
          'O cliente escolhe o site que prefere, usando o nome DNS do serviço',
          'O roteamento (BGP) escolhe o caminho preferido, por proximidade de rede',
          'O balanceador de carga do site mais distante, que recebe todas as conexões primeiro e as redistribui',
          'A data e a hora da requisição'
        ], 'O mesmo endereço é anunciado de vários sites, e a rede da internet encaminha ao melhor caminho segundo suas métricas. Não há escolha pelo cliente via DNS, nem balanceador global fixo, nem relação com a hora.'),
        mcq('q2', 'Um site de anycast tem o serviço fora do ar, mas o roteador continua anunciando a rota. O que os clientes roteados para esse site enfrentam?', 'b', [
          'São atendidos normalmente por outro site, instantaneamente',
          'Ficam sem resposta (buraco negro) até que o anúncio seja retirado e o roteamento reconverja',
          'Recebem uma resposta de erro rápida do site, e o roteamento corrige o caminho sozinho em segundos',
          'Passam a usar outro endereço IP automaticamente'
        ], 'Enquanto a rota existe, a rede continua levando o tráfego ao site doente. Por isso a saúde do serviço deve controlar o anúncio. Troca instantânea e mudança de IP não ocorrem sozinhas.'),
        mcq('q3', 'Na simulação, ao retirar S2 a carga de S3 passou de 3 para 4 clientes, com capacidade 3. O que isso ensina?', 'a', [
          'Que cada site precisa de folga para absorver a falha de um vizinho',
          'Que o anycast é inadequado e deve ser abandonado em qualquer arquitetura de serviço global',
          'Que a capacidade deve ser aumentada só no site que falhou, que é o que ficou sobrecarregado',
          'Que os clientes devem ser movidos manualmente de site antes de cada falha acontecer'
        ], 'O failover desloca carga para os vizinhos; sem folga eles também saturam. O anycast continua útil, aumentar o site que falhou não ajuda e mover clientes à mão não é o desenho.'),
        fill('q4', 'Complete com a ação do site que falhou para sair do anycast: deixar de ___ a rota do endereço.', `# failover anycast: o site com falha deixa de ___ a rota do endereço`, ['anunciar', 'announce', 'divulgar'], 'Retirar o anúncio da rota faz o roteamento reconvergir e levar os clientes ao próximo site mais próximo.'),
        mcq('q5', 'Por que o anycast é arriscado para conexões TCP longas?', 'b', [
          'Porque o TCP não funciona com endereços compartilhados',
          'Se a rota muda no meio da conexão, os pacotes vão a outro site que não conhece a conexão, e ela é reiniciada',
          'Porque as conexões TCP são sempre criptografadas pelo anycast',
          'Porque o anycast limita o tamanho das mensagens a 512 bytes'
        ], 'Cada conexão tem estado em um site; mudar de site no meio a interrompe. TCP em si funciona, o anycast não criptografa e não limita o tamanho a 512 bytes.'),
        mcq('q6', 'Qual vantagem do failover por anycast sobre o DNS por localização?', 'b', [
          'O anycast dá controle total e preciso sobre qual cliente vai para qual site e em qual momento',
          'O failover do anycast não depende do TTL nem dos caches de DNS dos clientes',
          'O DNS não permite failover de nenhuma forma',
          'O anycast dispensa verificações de saúde'
        ], 'No anycast o endereço não muda, então caches de DNS e TTL não atrasam o failover. O controle fino é menor, não maior; DNS permite failover com TTL baixo, e a saúde continua necessária.'),
        mcq('q7', 'Na simulação, a distância média subiu de 10,7 para 17,9 ao retirar S2. O que isso significa na prática?', 'a', [
          'Os clientes de S2 passam a ser atendidos por sites mais distantes',
          'O site S2 ficou mais rápido depois da retirada',
          'A capacidade total aumentou depois da retirada de um dos sites',
          'Os clientes passaram a ser atendidos por mais de um site ao mesmo tempo, dividindo a carga'
        ], 'Retirar um site afasta os clientes dele do site mais próximo, então a latência cresce. Não aumenta velocidade nem capacidade, e cada cliente continua indo a um único site.'),
        fill('q8', 'Complete com a sigla do protocolo de roteamento entre redes que anuncia os prefixos no anycast.', `# o anycast se apoia no protocolo de roteamento entre redes: ___`, ['bgp'], 'O BGP anuncia os prefixos entre sistemas autônomos; retirar o anúncio do site com falha é o mecanismo do failover.')
      ]
    },
    {
      id: 'cca-13-latencia-de-cauda-e-hedging',
      title: 'Latência de cauda e hedging',
      goal: 'Interpretar percentis, entender como o fan-out amplifica a cauda e como requisições redundantes (hedging) a reduzem, calculando o custo em carga extra e os riscos.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Percentis: a média esconde o problema',
            'Latência é o tempo entre pedir e receber a resposta. Resumir um conjunto de medições por uma média esconde os piores casos. Por isso se usam PERCENTIS: o p50 (mediana) é o valor abaixo do qual ficam 50% das requisições; o p99 é aquele abaixo do qual ficam 99%, ou seja, 1 em cada 100 requisições é pior que ele; o p99,9 vale para 1 em 1000. A «cauda» da distribuição são esses valores altos. Exemplo: se 98% das respostas levam 10 ms e 2% levam 200 ms, a média é cerca de 14 ms (parece ótima), mas 1 em cada 50 usuários espera 200 ms. Acordos de nível de serviço e metas de qualidade são, por isso, definidos por percentil. Veja o curso de Computação Distribuída para a teoria; aqui o foco é a arquitetura em nuvem.'
          ),
          sl(
            'De onde vem a cauda',
            'Mesmo serviços saudáveis têm uma minoria de respostas lentas, por causas pontuais e difíceis de eliminar: coleta de lixo da linguagem, uma fila momentânea, vizinho barulhento (disputa por CPU ou disco no host), perda de pacote e retransmissão, cache frio, compactação de disco em segundo plano, manutenção, falha parcial de um disco. Cada causa é rara, mas existem muitas, e juntas formam uma parcela constante de requisições lentas. Como a causa é local e transitória (um nó específico, naquele momento), uma NOVA tentativa em outro nó costuma ser rápida. Essa observação é a base da técnica de redundância que veremos adiante.'
          ),
          sl(
            'Fan-out: a cauda de cada parte vira a cauda do todo',
            'Muitas requisições de usuários se desdobram em várias chamadas internas em paralelo (fan-out): uma página consulta N serviços, uma busca consulta N partições, e a resposta só sai depois que TODAS terminam. Se cada chamada é lenta com probabilidade p, a probabilidade de o pedido inteiro ser lento é 1 - (1 - p)^N. Com p = 2% e N = 100, é 1 - 0,98^100, cerca de 87%: o que era um caso raro em cada parte vira o caso típico do todo. A mediana do pedido passa a ser lenta. Conclusão de arquitetura: em sistemas com muito fan-out, a latência de cauda de cada componente precisa ser MUITO melhor do que o objetivo do todo, e vale reduzir o fan-out (menos partições, agregação prévia, cache) sempre que possível.'
          ),
          sl(
            'Hedging: requisições redundantes',
            'Hedging (cobertura) é enviar uma segunda cópia da requisição para outra réplica se a primeira não respondeu dentro de um atraso curto, e usar a primeira resposta que chegar (cancelando a outra). O atraso costuma ficar perto de um percentil alto (por exemplo, o p95 da latência): a maioria das requisições responde antes, e o hedge só é enviado nas lentas, aumentando a carga em uma fração pequena. Como a causa da lentidão é local, a segunda cópia costuma ser rápida e a cauda encolhe muito. Requisitos e riscos: (1) a operação precisa ser IDEMPOTENTE (executar duas vezes não pode duplicar o efeito: leituras sim, pagamentos só com chave de idempotência); (2) o atraso do hedge deve ser bem calibrado, pois um valor baixo demais duplica quase todo o tráfego; (3) em um sistema já saturado, as cópias extras aumentam a carga e pioram a lentidão (efeito cascata), então se limita a fração de hedges e se desativa o recurso sob pressão; (4) cancelar a cópia perdedora para não desperdiçar trabalho. Alternativas e complementos: timeouts curtos com retentativa, balancear pela menor fila, e isolar causas de variação.'
          ),
          sl(
            'Simulação executada com semente fixa',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A função lat() devolve uma latência sorteada: 98% das vezes entre 8 e 12 ms e 2% das vezes entre 150 e 250 ms (random.seed(2024), reproduzível). A função pct calcula percentis. Primeiro mede uma chamada isolada; depois pedidos com fan-out de 1, 10 e 100 chamadas em paralelo (o tempo do pedido é o máximo). Por fim aplica o hedge: se a primeira resposta passar de 20 ms, envia uma segunda cópia e usa a que terminar primeiro.',
            `# Simulação didática: latência de cauda, fan-out e hedging
import random
random.seed(2024)

def lat():
    return random.uniform(8, 12) if random.random() < 0.98 else random.uniform(150, 250)

def pct(v, p):
    v = sorted(v)
    return v[int(p / 100 * len(v)) - 1]

amostras = [lat() for _ in range(100000)]
print('uma chamada: p50=%.0f p99=%.0f p99.9=%.0f ms' % (pct(amostras, 50), pct(amostras, 99), pct(amostras, 99.9)))
for n in (1, 10, 100):
    r = [max(lat() for _ in range(n)) for _ in range(5000)]
    lentas = sum(x > 100 for x in r) / len(r)
    print('fan-out', n, '-> p50=%.0f p99=%.0f ms | pedidos lentos = %.1f%% (teoria %.1f%%)' % (pct(r, 50), pct(r, 99), 100 * lentas, 100 * (1 - 0.98**n)))

# hedging: se não houver resposta em 20 ms, envia uma segunda requisição
def com_hedge():
    a = lat()
    if a <= 20:
        return a, 1
    return min(a, 20 + lat()), 2

res = [com_hedge() for _ in range(100000)]
tempos = [t for t, _ in res]
envios = sum(e for _, e in res) / len(res)
print('com hedge a 20 ms: p50=%.0f p99=%.0f p99.9=%.0f ms | requisições por pedido = %.3f' % (pct(tempos, 50), pct(tempos, 99), pct(tempos, 99.9), envios))`
          ),
          sl(
            'Lendo a saída',
            'Saída real. Uma chamada: p50 = 10 ms, mas p99 = 199 ms e p99,9 = 244 ms: a cauda é 20 vezes a mediana. Fan-out: com 1 chamada, 2,2% dos pedidos são lentos (teoria 2,0%); com 10, 18,2% (teoria 18,3%); com 100, 87,0% (teoria 86,7%), e o p50 do pedido salta para 214 ms: a mediana virou cauda. Hedge a 20 ms: o p99 cai de 199 para 30 ms e o p99,9 de 244 para 32 ms, enquanto o p50 permanece em 10 ms; o custo foi 1,020 requisições por pedido, ou seja, 2% de carga extra. Observe a escolha dos números: o atraso de 20 ms ficou acima de todas as respostas normais (até 12 ms), de modo que só as lentas geram cópia. Os valores exatos dependem da semente e do modelo de latência; o que se generaliza é a ordem de grandeza e a forma da curva.',
            `uma chamada: p50=10 p99=199 p99.9=244 ms
fan-out 1 -> p50=10 p99=201 ms | pedidos lentos = 2.2% (teoria 2.0%)
fan-out 10 -> p50=12 p99=245 ms | pedidos lentos = 18.2% (teoria 18.3%)
fan-out 100 -> p50=214 p99=250 ms | pedidos lentos = 87.0% (teoria 86.7%)
com hedge a 20 ms: p50=10 p99=30 p99.9=32 ms | requisições por pedido = 1.020`
          )
        ]
      },
      questions: [
        mcq('q1', 'Um serviço tem p50 de 10 ms e p99 de 199 ms. Por que acompanhar o p99 além da média?', 'a', [
          'Porque a minoria lenta some na média, mas 1 em 100 pedidos a sente',
          'Porque o p99 é calculado multiplicando a média por dez, e por isso é mais fácil de monitorar',
          'Porque a média só é aceita em acordos de nível de serviço, e o p99 é opcional para quem mede',
          'Porque o p99 mede só a velocidade da rede, e não a do servidor que processa a requisição'
        ], 'A média é puxada pouco por uma minoria de respostas lentas e mascara a cauda; o p99 revela essa experiência. Não há relação fixa entre p99 e média, acordos usam percentis e o p99 inclui servidor e rede.'),
        mcq('q2', 'Uma página faz 100 chamadas em paralelo e espera todas. Cada chamada é lenta com probabilidade de 2%. Qual a probabilidade aproximada de a página ser lenta?', 'd', [
          'Cerca de 2%, a probabilidade de cada chamada',
          'Cerca de 50%, pois metade das chamadas atrasa',
          'Cerca de 100%, pois com 100 chamadas sempre uma atrasa',
          'Cerca de 87%, pois 1 menos 0,98 elevado a 100'
        ], 'A página é lenta se pelo menos uma chamada for lenta: 1 - 0,98^100 ≈ 87%. Não é 2%, nem 50%, e 100% exigiria p = 1 (a simulação mediu 87,0%).'),
        mcq('q3', 'Por que o fan-out amplifica a latência de cauda?', 'c', [
          'Porque cada chamada adicional dobra o tempo da anterior',
          'Porque o fan-out cria filas nas redes sem fio',
          'Porque o pedido só termina quando a mais lenta das chamadas termina, e a chance de alguma ser lenta cresce com o número de chamadas',
          'Porque as chamadas em paralelo se bloqueiam entre si, por regra do protocolo'
        ], 'O tempo do conjunto é o máximo dos tempos, então a cauda de cada parte contamina o todo. Não há dobra de tempo por chamada, nem filas de rede sem fio, nem bloqueio mútuo por protocolo.'),
        fill('q4', 'Complete com o tipo de operação que pode receber hedge sem risco de duplicar o efeito: operações ___ (repetir não muda o resultado).', `# só faça hedge de operações ___: repetir não pode duplicar o efeito`, ['idempotentes', 'idempotente', 'idempotent'], 'Hedging envia a mesma requisição duas vezes; só é seguro se a operação for idempotente, como leituras ou escritas com chave de idempotência.'),
        mcq('q5', 'Na simulação, o hedge a 20 ms reduziu o p99 de 199 ms para 30 ms com 1,020 requisições por pedido. Qual a conclusão mais adequada?', 'd', [
          'O hedge piorou o sistema, pois aumentou o número de requisições',
          'O hedge elimina qualquer lentidão, e o p99 vai a zero',
          'O hedge só funciona com fan-out maior que 100',
          'Cerca de 2% de carga extra reduziu muito a cauda, porque só as requisições lentas geraram cópia'
        ], 'O custo foi 2% de carga adicional para encurtar a cauda em quase sete vezes. Não elimina a lentidão (p99 de 30 ms) e funciona mesmo com uma chamada isolada.'),
        mcq('q6', 'Qual o principal risco de usar hedging em um sistema já saturado?', 'c', [
          'O hedging reduz a capacidade de armazenamento do banco',
          'As respostas ficam fora de ordem, o que corrompe os dados armazenados',
          'As cópias extras aumentam a carga e podem piorar a lentidão em cascata',
          'Não há risco, porque as cópias extras são canceladas antes de consumir recursos'
        ], 'Em saturação, mais requisições dificultam ainda mais o atendimento, realimentando o problema. Hedging não reduz armazenamento, não corrompe por ordem e cancelar a cópia nem sempre é instantâneo.'),
        mcq('q7', 'Uma equipe configura o hedge para disparar após 1 ms, abaixo da mediana de 10 ms. O que acontece?', 'a', [
          'Quase todo pedido é duplicado, dobrando aproximadamente a carga sem ganho proporcional',
          'A cauda desaparece e o sistema passa a operar sem qualquer custo adicional de carga',
          'Hedge algum é enviado, pois 1 ms é rápido demais para disparar uma segunda cópia da requisição',
          'O p50 passa a ser zero'
        ], 'Com atraso menor que a resposta típica, praticamente toda requisição gera uma cópia e a carga quase dobra. O custo existe, hedges são enviados e o p50 não vira zero.'),
        fill('q8', 'Complete com o número do percentil abaixo do qual ficam 99% das requisições.', `# latência p___ = valor abaixo do qual ficam 99% das requisições`, ['99'], 'O p99 é o valor abaixo do qual ficam 99% das requisições; 1 em cada 100 é pior que ele.')
      ]
    },
    {
      id: 'cca-47-benchmarking-honesto-e-testes-de-desempenho',
      title: 'Benchmarking honesto e testes de desempenho',
      goal: 'Medir desempenho de forma confiável: aquecimento, repetições, percentis em vez de média, ruído de ambientes compartilhados, coordenação omitida, limites de generalização e relato das condições, com simulação executada e semente fixa.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Medir é fácil, medir direito é difícil',
            'Um BENCHMARK é um teste que mede o desempenho (tempo de resposta, vazão) de um sistema sob uma carga definida. Ele só vale se responder a uma pergunta de decisão (qual configuração atende nossa meta? onde está o gargalo?) e se for justo e repetível. Erros típicos: rodar uma vez só; olhar só a média; comparar produtos em ambientes e horários diferentes; usar uma carga que não se parece com a real; reportar só o melhor resultado. A «Capacidade e testes de carga» tratou de planejamento de capacidade; a «Latência de cauda e hedging» mostrou por que a média esconde o que o usuário sofre. Esta lição trata de como não se enganar ao medir. Erro comum de fundo: acreditar que um número de benchmark é uma propriedade do produto, quando é uma propriedade do produto, da carga, do ambiente e do método ao mesmo tempo.'
          ),
          sl(
            'Aquecimento, repetições e ruído',
            'AQUECIMENTO (warmup): no início, caches estão vazios, conexões ainda não foram abertas, código ainda não foi otimizado pela plataforma e pools estão frios, então as primeiras requisições são mais lentas. Se o que interessa é o regime normal, descarte uma fase inicial (e reporte-a à parte, se o início frio importa para o seu caso). REPETIÇÕES: o mesmo teste, repetido, varia; execute várias vezes, em ordem alternada quando comparar A e B (A B A B, e não AAAA BBBB, para que deriva do ambiente não se confunda com diferença real), e relate a variação (mediana e faixa), não uma execução escolhida. RUÍDO: em ambientes compartilhados, o vizinho barulhento da «Virtualização avançada e vizinhos», o horário do dia, a temperatura e a frequência da CPU interferem. Reduza o que puder (instância dedicada, máquina ociosa), registre o que não puder, e mude UMA variável por vez; se mudar duas ao mesmo tempo, não saberá qual causou a diferença.'
          ),
          sl(
            'Percentis, não médias',
            'A MÉDIA mistura os pedidos rápidos com os raros muito lentos e esconde os piores. Use PERCENTIS: p50 (mediana) é o valor abaixo do qual ficam 50% dos pedidos; p99, 99%; p99,9, 99,9%. Se o p99 é 50 ms, 1 em cada 100 pedidos leva 50 ms ou mais. Para pedidos que dependem de muitos outros (leituras em várias partições, páginas com dezenas de chamadas), a cauda domina a experiência. Quantidade de amostras importa: o p99 de 100 amostras é basicamente o valor máximo menos um; o p99,9 só faz sentido com milhares de amostras. Por isso, percentis altos oscilam mais entre execuções. Outro cuidado: NÃO faça a média de percentis de máquinas diferentes (a média de dois p99 não é o p99 do conjunto); combine os dados brutos ou histogramas e calcule o percentil depois. Histogramas ou distribuições completas mostram caudas e formas (dois picos, por exemplo) que um único número esconde.'
          ),
          sl(
            'Coordenação omitida (coordinated omission)',
            'Um gerador de carga de LAÇO FECHADO envia um pedido, espera a resposta e só então envia o seguinte. Se o servidor trava por 1 segundo, esse cliente trava junto, deixa de gerar os pedidos que seriam enviados naquele segundo e registra apenas UM pedido muito lento. Os milhares de pedidos que usuários reais teriam feito durante a parada, e que também teriam esperado, nunca existem na medição: o relatório parece ótimo. Isso é a COORDENAÇÃO OMITIDA (coordinated omission): o teste "coopera" com o servidor, omitindo as piores amostras. A correção é o LAÇO ABERTO: os pedidos são AGENDADOS a uma taxa fixa (por exemplo, 100 por segundo), e a latência é medida a partir do horário em que o pedido DEVERIA ter sido enviado, não de quando foi realmente enviado. Usuários reais independentes não esperam uns pelos outros, então o laço aberto modela melhor sistemas com muitos clientes; o laço fechado serve para modelar poucos clientes que de fato esperam a resposta (por exemplo, um número fixo de trabalhadores em fila).'
          ),
          sl(
            'Simulação executada: aquecimento, ruído e laços aberto e fechado',
            'Simulação didática em Python puro, em tempo VIRTUAL (nenhum relógio real é lido): o conceito é o mesmo, o serviço real é muito mais complexo, e em medições reais os tempos variam por máquina e por execução, então use-os só para comparar ordens de grandeza. Parte 1: um serviço fictício tem latência média de 10 ms (distribuição normal), as 200 primeiras requisições mais lentas (aquecimento) e 1% das requisições 12 vezes mais lentas (ruído de ambiente compartilhado), com random.Random de semente fixa (reproduzível). Mostra média e percentis, depois o efeito de descartar o aquecimento e o p99 de cinco repetições (sementes 1 a 5). Parte 2: o servidor para entre 5 s e 6 s em um teste de 10 s a 100 pedidos por segundo, medido com laço fechado e com laço aberto.',
            `# Simulação didática: medir latência de forma honesta (tempo virtual, semente fixa)
import random, statistics

def pct(v, p):
    v = sorted(v)
    return v[min(len(v) - 1, int(p / 100 * len(v)))]

def servico(rnd, i):
    base = rnd.gauss(10, 1.5)                       # ms
    if i < 200:
        base += 40 * (1 - i / 200)                  # aquecimento: início mais lento
    if rnd.random() < 0.01:
        base *= 12                                  # 1% de pausas (ruído de ambiente compartilhado)
    return max(1.0, base)

def rodada(seed, n=5000):
    rnd = random.Random(seed)
    return [servico(rnd, i) for i in range(n)]

lat = rodada(1)
print('Média %.1f ms | p50 %.1f | p99 %.1f | p99.9 %.1f' % (statistics.mean(lat), pct(lat, 50), pct(lat, 99), pct(lat, 99.9)))
print('Descartando 300 do aquecimento: média %.1f | p50 %.1f | p99 %.1f' % (
    statistics.mean(lat[300:]), pct(lat[300:], 50), pct(lat[300:], 99)))
print('p99 em 5 repetições (sementes 1 a 5):', [round(pct(rodada(s)[300:], 99), 1) for s in range(1, 6)])

# Coordinated omission: uma parada de 1 s no meio de 10 s a 100 pedidos/s
def teste(aberto):
    rnd = random.Random(7)
    t, lats = 0.0, []
    for i in range(1000):
        agendado = i * 0.01                          # 100 pedidos por segundo
        inicio = max(t, agendado) if aberto else t   # laço fechado: só envia quando o anterior terminou
        dur = 0.005 + rnd.random() * 0.002
        fim = (6.0 if 5.0 <= inicio < 6.0 else inicio) + dur   # servidor parado entre 5 s e 6 s
        t = fim
        lats.append((fim - (agendado if aberto else inicio)) * 1000)
    return lats
fechado, aberto = teste(False), teste(True)
print('Laço fechado (mede só a partir do envio):  p50 %.0f ms | p99 %.0f ms | máx %.0f ms' % (pct(fechado, 50), pct(fechado, 99), max(fechado)))
print('Laço aberto (mede a partir do horário agendado): p50 %.0f ms | p99 %.0f ms | máx %.0f ms' % (pct(aberto, 50), pct(aberto, 99), max(aberto)))`
          ),
          sl(
            'Lendo a saída',
            'Parte 1: com 5000 requisições, a média foi 11,9 ms, o p50 10,1 ms, o p99 49,8 ms e o p99,9 147,3 ms. A média sugere um sistema de 12 ms, mas 1 em 100 pedidos demora cerca de 50 ms ou mais. Descartando as 300 primeiras (aquecimento): média 10,9 ms e p99 14,5 ms, uma diferença grande causada só pelo início frio. As cinco repetições do p99 foram 14,5; 86,1; 99,1; 13,9 e 14,2 ms: como cerca de 1% dos pedidos é lento, o p99 fica exatamente na fronteira, e pequenas variações de quantos pedidos lentos caem acima do corte mudam muito o número. Lição: relate a faixa, use mais amostras e olhe p99,9 e histograma. Parte 2: o laço fechado mostrou p99 de 7 ms e máximo de 1004 ms (um único pedido lento registrado), enquanto o laço aberto mostrou p99 de 969 ms e máximo de 1006 ms, pois os cerca de 100 pedidos agendados durante a parada foram medidos desde o horário em que deveriam ter saído. O servidor foi o mesmo; só a medição mudou.',
            `Média 11.9 ms | p50 10.1 | p99 49.8 | p99.9 147.3
Descartando 300 do aquecimento: média 10.9 | p50 10.0 | p99 14.5
p99 em 5 repetições (sementes 1 a 5): [14.5, 86.1, 99.1, 13.9, 14.2]
Laço fechado (mede só a partir do envio):  p50 6 ms | p99 7 ms | máx 1004 ms
Laço aberto (mede a partir do horário agendado): p50 6 ms | p99 969 ms | máx 1006 ms`
          ),
          sl(
            'Não generalizar e reportar as condições',
            'Um resultado vale para as CONDIÇÕES medidas: versão do software, tipo e tamanho da máquina ou instância, região, tamanho e formato dos dados, padrão de acesso (leitura e escrita, tamanhos de pedido), nível de concorrência e configuração. Frases como "o produto X é 30% mais rápido que o Y" sem essas condições são enganosas, porque outra carga ou outra configuração pode inverter o resultado; não generalize de um produto para outro nem de um tipo de carga para outro, e desconfie de números de comparação divulgados sem método. Relatório mínimo: objetivo, hardware e versões, configuração, dados usados, carga (taxa, concorrência, duração), aquecimento, número de repetições, percentis com faixa de variação e o código do teste para que outros repitam. PRIVACIDADE: use dados SINTÉTICOS ou anonimizados nos testes, nunca dados pessoais reais de produção, e não grave valores sensíveis nos relatórios nem nos registros do teste (a LGPD, em visão geral, exige finalidade e minimização; isso não substitui orientação jurídica). Teste apenas sistemas seus ou autorizados, e em ambiente separado da produção.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um teste com 5000 requisições mediu média de 11,9 ms e p99 de 49,8 ms. Qual é a conclusão mais correta?', 'b', [
          'A média mostra que todos os pedidos demoram cerca de 12 ms, e o p99 é só um detalhe estatístico sem efeito sobre a experiência do usuário',
          'A média esconde a cauda: cerca de 1 em cada 100 pedidos demora em torno de 50 ms ou mais, e isso importa para a experiência do usuário',
          'O p99 deve estar errado, pois não pode ser mais de quatro vezes maior que a média',
          'O p99 é o pedido mais lento do teste, então 49,8 ms é o máximo observado'
        ], 'O p99 mostra que 1% dos pedidos é bem mais lento do que a média sugere. Médias não garantem que todos fiquem perto dela, não há regra que limite o p99 a quatro vezes a média, e o máximo é outro número.'),
        mcq('q2', 'As primeiras 200 de 5000 requisições foram bem mais lentas porque os caches estavam vazios. Qual prática é adequada para medir o regime normal?', 'c', [
          'Incluir todas as amostras e reportar só a média, para não manipular os dados',
          'Reduzir o número de requisições para que o aquecimento nem apareça nos resultados',
          'Descartar uma fase de aquecimento antes de medir, reportada à parte',
          'Remover os maiores valores de toda a execução até que a média pareça estável'
        ], 'Descartar de forma declarada uma fase inicial conhecida é método; incluí-la distorce o regime normal. Reduzir requisições deixa o início ainda mais pesado na amostra, e remover os maiores valores de toda a execução é escolher dados para parecer bom.'),
        mcq('q3', 'Cinco repetições do mesmo teste deram p99 de 14,5; 86,1; 99,1; 13,9 e 14,2 ms. O que fazer?', 'b', [
          'Escolher a execução de 13,9 ms, por ser a que melhor representa o verdadeiro desempenho do sistema',
          'Relatar a variação (mediana e faixa), investigar o ruído e usar mais amostras e repetições',
          'Divulgar a média dos cinco p99 como um número exato, sem a faixa',
          'Descartar o teste, pois resultados diferentes provam que o sistema tem defeito'
        ], 'A dispersão é informação: o ruído existe e deve ser descrito. Escolher a melhor execução é viés, média sem faixa esconde a variação e resultados diferentes são normais em ambientes ruidosos, não prova de defeito.'),
        fill('q4', 'Para evitar a coordenação omitida, a latência é medida desde o horário agendado do pedido, em um laço de qual tipo (uma palavra: aberto ou fechado)?', `latencia = fim - horario_agendado   # laço ___ (pedidos agendados em taxa fixa)`, ['aberto'], 'No laço aberto os pedidos são agendados a uma taxa fixa e a latência conta desde o horário em que deveriam ter saído, capturando a espera durante paradas do servidor.'),
        mcq('q5', 'O servidor parou por 1 s em um teste de 10 s a 100 pedidos por segundo. O laço fechado registrou p99 de 7 ms e máximo de 1004 ms; o laço aberto registrou p99 de 969 ms. Qual é a explicação da diferença?', 'c', [
          'O laço aberto gera mais carga e sobrecarrega o servidor, o que aumenta a latência real',
          'O laço fechado mede com mais precisão, e por isso o p99 menor é o resultado correto',
          'No laço fechado o cliente parou de enviar enquanto esperava e só um pedido registrou o atraso; no aberto, os cerca de 100 pedidos agendados durante a parada foram medidos com a espera',
          'O servidor só ficou parado durante o teste de laço aberto'
        ], 'A parada foi a mesma nos dois testes. A diferença está em quantas amostras ruins foram registradas (coordenação omitida). O laço aberto não aumentou a carga média, nem o laço fechado é mais preciso.'),
        mcq('q6', 'Uma equipe calcula o p99,9 com apenas 200 amostras. Qual é o problema?', 'c', [
          'Não há problema, pois o percentil é uma propriedade do sistema e independe do número de amostras usado para calculá-lo, desde que o teste seja longo',
          'Percentis só podem ser calculados com mais de um milhão de amostras',
          'Com 200 amostras o p99,9 é quase o máximo, sensível a uma só amostra; precisa de milhares',
          'Percentis altos ignoram os valores maiores, e por isso subestimam a cauda'
        ], 'Percentis extremos precisam de muitas amostras para serem estáveis; com poucas, um valor decide o resultado. A estimativa depende, sim, da amostra; não existe um mínimo de milhão e percentis altos justamente destacam os valores grandes.'),
        mcq('q7', 'Uma equipe mediu o produto X em uma instância pela manhã e o produto Y em outra instância à tarde, com dados diferentes e uma execução cada, e divulgou: X é 30% mais rápido. Qual é o problema principal?', 'a', [
          'Variáveis demais mudaram juntas (instância, horário, dados, ruído) e há uma só execução, então nada se conclui',
          'Não há problema, pois 30% é diferença grande o bastante para decidir em qualquer cenário',
          'Falta converter os tempos para a mesma unidade de medida',
          'O problema é usar dados sintéticos, pois só dados reais de clientes dão resultados válidos em testes de desempenho e de carga'
        ], 'Sem controle das variáveis e sem repetições, não se sabe o que causou a diferença. A magnitude não substitui o método; unidades não eram o problema, e dados sintéticos são adequados e mais seguros: dados pessoais reais não devem ser usados em testes.'),
        fill('q8', 'A fase inicial descartada, em que caches e pools ainda estão frios, chama-se ___ (uma palavra em português).', `lat = medir(n)
lat = lat[300:]   # descarta o ___ (fase inicial lenta)`, ['aquecimento', 'warmup', 'warm-up'], 'O aquecimento (warmup) é a fase inicial mais lenta; descartá-lo, de forma declarada, permite medir o regime normal.')
      ]
    },
    {
      id: 'cca-14-teoria-das-filas-e-dimensionamento',
      title: 'Teoria das filas e dimensionamento',
      goal: 'Aplicar a lei de Little, entender como a latência explode com a utilização, a vantagem de uma fila única sobre várias filas separadas e dimensionar margem de capacidade, interpretando uma simulação de fila executada.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Lei de Little',
            'A lei de Little relaciona três grandezas médias de um sistema estável: L = λ × W, em que L é o número médio de itens dentro do sistema (em atendimento ou esperando), λ (lambda) é a taxa média de chegada e W é o tempo médio que cada item permanece no sistema. Vale para praticamente qualquer sistema estável, sem depender da distribuição das chegadas. Exemplo: um serviço recebe 50 requisições por segundo e cada uma leva em média 0,2 s do início ao fim; então há em média 50 × 0,2 = 10 requisições em andamento ao mesmo tempo. Usos em nuvem: dimensionar o tamanho de um pool de conexões (taxa × tempo de uso), o número de threads ou instâncias, o tamanho de uma fila de mensagens e a concorrência de funções sob demanda. Erro comum: usar o pico em vez da média na conta e esquecer a margem para a variação. Veja os cursos de Modelos de Nuvem e de Computação Distribuída para a introdução; aqui o foco é o dimensionamento com vários servidores.'
          ),
          sl(
            'Utilização e latência: a curva do joelho',
            'Utilização (ρ) é a fração do tempo em que o servidor está ocupado: ρ = λ / μ, em que μ (mu) é a taxa de atendimento (quantas requisições o servidor processa por segundo). Em um modelo clássico de um servidor com chegadas aleatórias e serviço de duração aleatória (fila M/M/1), o tempo médio no sistema é W = 1 / (μ - λ). Com μ = 10 por segundo: a 50% de utilização, W = 0,2 s (o dobro do tempo de serviço de 0,1 s); a 90%, W = 1 s (10 vezes); a 95%, W = 2 s (20 vezes); e perto de 100% tende ao infinito. A latência não cresce linearmente com a carga: ela ACELERA perto da saturação. Por isso operar a 100% é um erro: qualquer pequena rajada de chegadas forma uma fila que demora a ser drenada e a latência passa do aceitável muito antes de o servidor «acabar».'
          ),
          sl(
            'Margem de capacidade e picos',
            'Dimensionar não é igualar capacidade à carga média: é escolher uma utilização alvo compatível com a meta de latência (usando a curva, ou uma simulação) e deixar margem para: variação aleatória de chegada, picos previsíveis, falha de uma instância (com N instâncias, ao perder uma, as outras assumem a carga; ao planejar N+1, a utilização depois da falha precisa continuar aceitável) e o tempo que o autoescalonamento leva para reagir (minutos, enquanto o pico pode durar segundos). Filas absorvem picos curtos ao custo de latência; uma fila sem limite transforma sobrecarga em espera infinita. A prática saudável é limitar a fila e, quando passa do limite, rejeitar rápido (descarte de carga, devolvendo um erro 429 ou 503 imediato) em vez de aceitar tudo e responder tarde demais a todos. Rejeitar alguns protege a experiência dos demais.'
          ),
          sl(
            'Fila única contra filas separadas',
            'Com c servidores idênticos, há duas organizações. Fila ÚNICA: todos os pedidos esperam em uma fila comum, e o próximo livre pega o primeiro. Filas SEPARADAS: cada servidor tem a sua fila e um balanceador sorteia o destino. Na mesma utilização, a fila única é muito melhor, porque nunca deixa um servidor ocioso enquanto há trabalho esperando. Nas filas separadas, o sorteio pode mandar um pedido a um servidor ocupado enquanto outro está livre, e o pedido espera à toa. Em nuvem, isso explica por que balanceadores que escolhem o servidor com menos conexões ativas (aproximando uma fila única) superam o sorteio ou o rodízio quando as requisições têm durações muito diferentes, e por que um intermediário de mensagens com consumidores competindo por uma fila comum equilibra melhor que atribuir mensagens fixas a cada consumidor. Em compensação, a fila única é um ponto de coordenação que precisa escalar e não pode falhar.'
          ),
          sl(
            'Simulação executada: M/M/1 e M/M/c',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A função simular gera n = 150000 chegadas com intervalos aleatórios de média 1/λ (random.Random com semente 5, reproduzível) e tempos de serviço aleatórios de média 1/μ. Com fila única, usa um heap com o instante em que cada servidor fica livre; com filas separadas, sorteia um servidor para cada pedido. Mede a espera média, o tempo total W e confere a lei de Little calculando L = taxa observada × W. Parte 1: um servidor com μ = 10 por segundo em quatro utilizações. Parte 2: quatro servidores com μ = 10, utilização 0,9, comparando fila única e filas separadas.',
            `# Simulação didática: filas M/M/c com semente fixa
import random
import heapq

def simular(lam, mu, c, n=150000, seed=5, fila_unica=True):
    rnd = random.Random(seed)
    livres = [0.0] * c
    heapq.heapify(livres)
    filas = [0.0] * c
    t = 0.0
    tot_espera = 0.0
    tot_sist = 0.0
    for _ in range(n):
        t += rnd.expovariate(lam)
        s = rnd.expovariate(mu)
        if fila_unica:
            livre = heapq.heappop(livres)
            ini = max(t, livre)
            heapq.heappush(livres, ini + s)
        else:
            i = rnd.randrange(c)
            ini = max(t, filas[i])
            filas[i] = ini + s
        tot_espera += ini - t
        tot_sist += ini + s - t
    W = tot_sist / n
    return tot_espera / n, W, (n / t) * W   # espera média, tempo no sistema, L = lambda * W

print('M/M/1, mu=10 req/s: utilização, espera média (ms), tempo total W (ms), L = lambda*W')
for u in (0.5, 0.8, 0.9, 0.95):
    e, W, L = simular(10 * u, 10, 1)
    print(u, round(e * 1000), round(W * 1000), round(L, 2))
print('mesma utilização 0.9, 4 servidores de mu=10:')
e1, W1, _ = simular(36, 10, 4, fila_unica=True)
e2, W2, _ = simular(36, 10, 4, fila_unica=False)
print('fila única      espera %d ms, total %d ms' % (e1 * 1000, W1 * 1000))
print('filas separadas espera %d ms, total %d ms' % (e2 * 1000, W2 * 1000))`
          ),
          sl(
            'Lendo a saída',
            'Saída real (reproduzível pela semente). Parte 1, um servidor, μ = 10: a 0,5, W = 199 ms (teoria 200 ms); a 0,8, 491 ms (teoria 500); a 0,9, 974 ms (teoria 1000); a 0,95, 1914 ms (teoria 2000). As diferenças vêm da aleatoriedade da amostra. De 50% para 95% de utilização, o tempo total foi de cerca de 200 ms para cerca de 1900 ms, quase dez vezes maior. A coluna L confere Little: a 0,9, λ = 9 por segundo e W = 0,974 s dão L = 8,74, o que bate com 9 × 0,974 = 8,77. Parte 2, quatro servidores a 0,9: fila única, espera de 189 ms (total 289 ms); filas separadas, espera de 853 ms (total 953 ms). A mesma capacidade, a mesma carga, e o tempo total é mais de três vezes pior só por como as filas foram organizadas.',
            `M/M/1, mu=10 req/s: utilização, espera média (ms), tempo total W (ms), L = lambda*W
0.5 100 199 0.99
0.8 392 491 3.92
0.9 874 974 8.74
0.95 1815 1914 18.14
mesma utilização 0.9, 4 servidores de mu=10:
fila única      espera 189 ms, total 289 ms
filas separadas espera 853 ms, total 953 ms`
          )
        ]
      },
      questions: [
        mcq('q1', 'Um serviço recebe em média 50 requisições por segundo, e cada uma permanece no sistema por 0,2 s em média. Quantas requisições estão em andamento, em média?', 'a', [
          '10',
          '250',
          '100',
          '0,004'
        ], 'Pela lei de Little, L = λ × W = 50 × 0,2 = 10. Os outros valores resultam de dividir, somar ou inverter as grandezas.'),
        mcq('q2', 'Em um servidor com μ = 10 por segundo, a utilização subiu de 50% para 90% e o tempo total médio foi de cerca de 200 ms para cerca de 1000 ms. O que isso mostra?', 'd', [
          'Que a latência é proporcional à utilização, pois subiu em proporção à carga',
          'Que a simulação tem erro, pois a latência deveria permanecer igual',
          'Que acima de 50% o servidor para de atender',
          'Que a latência cresce bem mais depressa que a utilização perto da saturação'
        ], 'A carga subiu 80% e a latência cinco vezes, então a curva acelera perto de 100%. Não é proporcional, não é erro e o servidor continua atendendo (apenas com fila).'),
        mcq('q3', 'Por que dimensionar para 100% de utilização é uma má ideia?', 'd', [
          'Porque o servidor consome mais energia quando está totalmente ocupado, o que encarece a operação',
          'Porque 100% de utilização só é possível com mais de um servidor',
          'Porque a lei de Little deixa de valer acima de 90%',
          'Porque qualquer variação nas chegadas forma uma fila longa e a latência dispara'
        ], 'Sem margem, rajadas e falhas geram filas que demoram a ser drenadas. A energia é um fator secundário, 100% é possível com um servidor, e Little vale para sistemas estáveis.'),
        fill('q4', 'Complete a lei de Little: L = λ × ___, em que o símbolo é o tempo médio que cada item permanece no sistema (letra W).', `L = taxa_chegada * ___   # lei de Little: W = tempo médio no sistema`, ['w'], 'Na lei de Little, W é o tempo médio no sistema; L é o número médio de itens e λ a taxa de chegada.'),
        mcq('q5', 'Quatro servidores com utilização 0,9 tiveram tempo total de 289 ms com fila única e 953 ms com filas separadas. Qual a explicação?', 'c', [
          'As filas separadas usam servidores mais lentos',
          'A fila única tem mais capacidade total que as filas separadas',
          'Com filas separadas, o sorteio pode mandar trabalho a um servidor ocupado enquanto outro está ocioso; a fila única evita esse desperdício',
          'A fila única rejeita metade dos pedidos'
        ], 'A capacidade total é a mesma, e os servidores são iguais; a diferença é o uso desigual causado pelo sorteio. A fila única não rejeita pedidos.'),
        mcq('q6', 'Um serviço recebe 200 requisições por segundo, e cada uma usa uma conexão com o banco por 50 ms em média. Quantas conexões estão em uso em média, e o que isso sugere para o tamanho do pool?', 'c', [
          'Em média 4 conexões; o pool pode ter 4',
          'Em média 1000 conexões; o pool deve ter 1000',
          'Em média 10 conexões; o pool precisa ter mais que isso, para dar margem a variações e picos',
          'Em média 10 conexões; o pool deve ter exatamente 10, pois é o que o cálculo da lei de Little indica'
        ], 'L = 200 × 0,05 = 10. Como é média, um pool exatamente igual a 10 formaria fila a cada oscilação; é preciso margem. As outras contas erram a unidade ou o cálculo.'),
        mcq('q7', 'O autoescalonamento leva alguns minutos para reagir e os picos duram segundos. Qual a estratégia mais razoável?', 'c', [
          'Aceitar toda a carga em uma fila sem limite de tamanho, para que o sistema consiga responder a cada pedido',
          'Desligar o autoescalonamento, pois não ajuda em picos curtos',
          'Manter margem de capacidade e uma fila limitada que rejeita rápido (429 ou 503) quando passa do limite',
          'Aumentar o tempo de espera dos clientes'
        ], 'Margem absorve o pico enquanto a escala reage, e a fila limitada protege a latência dos demais. Fila infinita vira espera infinita, o autoescalonamento continua útil para variações lentas, e esperar mais não ajuda.'),
        fill('q8', 'Com λ = 9 requisições por segundo e μ = 10 por segundo, qual a utilização ρ = λ / μ? Responda em decimal.', `utilizacao = 9 / 10   # = ___`, ['0.9', '0,9', '90%'], 'ρ = 9/10 = 0,9, ou seja, 90% do tempo ocupado, região em que a latência já é cerca de dez vezes o tempo de serviço.')
      ]
    },
    {
      id: 'cca-43-backpressure-e-controle-de-fluxo',
      title: 'Backpressure e controle de fluxo',
      goal: 'Entender o que acontece quando o produtor é mais rápido que o consumidor, usar filas limitadas, limites de concorrência, rejeição precoce e descarte de carga, e evitar o colapso causado por retentativas, interpretando uma simulação executada.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'O problema: produtor mais rápido que consumidor',
            'Um PRODUTOR é quem gera trabalho (clientes, outro serviço, um sensor) e um CONSUMIDOR é quem o executa (um servidor, um processo que lê de uma fila). Quando o produtor envia mais do que o consumidor consegue processar, o excesso precisa ficar em algum lugar: em uma fila, na memória do servidor, nas conexões abertas. Se esse lugar não tem limite, a sobrecarga não some, ela vira ESPERA. Exemplo: um serviço processa 100 pedidos por segundo e recebe 130 durante 10 segundos; sobram 30 por segundo, que se acumulam em uma fila de cerca de 300 pedidos, e o último pedido do pico espera cerca de 3 segundos só para começar a ser atendido. A «Teoria das filas e dimensionamento» mostrou a mesma ideia: perto ou acima de 100% de utilização a fila cresce sem controle. Erro comum: achar que uma fila grande "resolve" o pico; ela apenas troca recusa imediata por atraso, e atraso demais é, para o usuário, o mesmo que falha.'
          ),
          sl(
            'Backpressure: devolver o limite ao produtor',
            'BACKPRESSURE (pressão de retorno) é qualquer mecanismo pelo qual o consumidor, ou a fila entre os dois, avisa ao produtor que chegou ao limite, para que ele reduza o ritmo, espere ou receba uma recusa, em vez de a fila crescer sem fim. Formas comuns: (1) FILA LIMITADA: ao encher, o envio bloqueia ou é recusado; (2) CRÉDITOS ou janela: o consumidor informa quantos itens aceita agora e o produtor só envia isso; (3) PUXAR em vez de empurrar: o consumidor busca o próximo item quando está livre, assim o ritmo é dele; (4) respostas de recusa explícitas em serviços web, como o código HTTP 429 (muitas requisições) ou 503 (indisponível), às vezes com o cabeçalho Retry-After sugerindo quando tentar de novo. O controle de fluxo vale em cada elo de uma cadeia: se só o último elo limita, os anteriores acumulam o excesso. Erro comum: engolir o excesso em silêncio (fila sem limite ou descarte sem aviso), de modo que o produtor nunca descobre que deve desacelerar.'
          ),
          sl(
            'Rejeitar cedo e descartar carga',
            'Dois instrumentos práticos. LIMITE DE CONCORRÊNCIA: o serviço aceita, no máximo, N pedidos em processamento ao mesmo tempo (N escolhido pela capacidade, usando a lei de Little da «Teoria das filas e dimensionamento»); o pedido N+1 recebe recusa imediata, em vez de entrar em uma fila longa. Recusar custa quase nada; aceitar e responder tarde custa capacidade e entrega nada. DESCARTE DE CARGA (load shedding): quando a sobrecarga é inevitável, o serviço deliberadamente deixa de atender parte do tráfego para proteger o resto, escolhendo o que sacrificar (tarefas em lote antes de ações interativas, clientes que já passaram da cota antes dos demais). Regra importante: respeite o PRAZO (deadline) do cliente. Se o cliente espera no máximo 1 segundo e o pedido já aguardou 4 na fila, processá-lo é TRABALHO INÚTIL: o cliente já desistiu, e a capacidade gasta faz falta aos pedidos ainda válidos. Limitação de taxa por cliente (veja «Gateway de APIs e limitação de taxa») protege contra um cliente individual; o descarte de carga protege o serviço como um todo.'
          ),
          sl(
            'Colapso por retentativas',
            'Cliente que não recebe resposta no tempo limite costuma tentar de novo. Em um sistema saudável isso mascara falhas raras; em um sistema sobrecarregado, cada pedido lento vira dois, três, e a carga efetiva SOBE justamente quando o serviço já não dá conta: é um ciclo de realimentação positiva. O resultado é o colapso: o servidor passa o tempo processando pedidos que o cliente já abandonou, a quantidade de respostas úteis (goodput) cai muito abaixo da capacidade, e o sistema pode continuar ruim mesmo depois de o pico original acabar, porque a fila de pedidos velhos mais as retentativas se sustentam sozinhas. Em camadas, o efeito multiplica: se cada uma de 3 camadas tenta até 3 vezes a camada seguinte, no pior caso um único pedido do usuário gera 3 × 3 × 3 = 27 chamadas ao componente do fundo. Defesas: recuo exponencial (esperar cada vez mais entre tentativas) somado a JITTER, uma variação aleatória que impede milhares de clientes de tentar no mesmo instante; um ORÇAMENTO de retentativas (por exemplo, permitir retentativas só até uma fração pequena do tráfego); o disjuntor de «Resiliência: tempo limite, retentativa e disjuntor»; e recusa rápida no servidor.'
          ),
          sl(
            'Simulação executada: quatro políticas sob sobrecarga',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Cada tick vale 0,1 s e o servidor processa 10 pedidos por tick (100 por segundo). Entre os ticks 50 e 149 chegam 13 pedidos por tick (130 por segundo); fora do pico, 7 por tick. O cliente desiste após 10 ticks (1 s) e, se retentativas estiver ligado, tenta de novo até 2 vezes. A fila é atendida em ordem de chegada (FIFO). Um pedido atendido dentro do prazo conta como ÚTIL; um atendido depois de abandonado conta como TRABALHO INÚTIL. Com limite, o pedido que encontra 20 já na fila é recusado na hora (e, com retentativas ligadas, tentará de novo 10 ticks depois). Quatro cenários: fila ilimitada ou limitada em 20, cada uma sem e com retentativas. O programa é determinístico (sem aleatoriedade), então a saída é reproduzível.',
            `# Simulação didática: fila ilimitada x fila limitada, com e sem retentativas
from collections import deque

def simular(limite, retentativas, capacidade=10, tempo_limite=10, ticks=300):
    fila = deque()          # cada item: [tick_chegada, tentativa, abandonado]
    prazos = {}             # tick -> itens que expiram nesse tick
    retries = {}            # tick -> quantidade de retentativas a chegar
    boas = rejeitadas = desperdicio = 0
    acum = 0.0
    for t in range(ticks):
        taxa = 13 if 50 <= t < 150 else 7     # chegadas por tick (0,1 s): pico de 130/s
        acum += taxa
        novas = int(acum); acum -= novas
        chegadas = [(t, 0)] * novas + retries.pop(t, [])
        for ini, tent in chegadas:
            if limite is not None and len(fila) >= limite:
                rejeitadas += 1
                if retentativas and tent < 2:
                    retries.setdefault(t + 10, []).append((t + 10, tent + 1))
                continue
            item = [t, tent, False]
            fila.append(item)
            prazos.setdefault(t + tempo_limite, []).append(item)
        for item in prazos.pop(t, []):
            if item in fila and retentativas and item[1] < 2:
                item[2] = True
                retries.setdefault(t + 1, []).append((t + 1, item[1] + 1))
            elif item in fila:
                item[2] = True
        for _ in range(capacidade):
            if not fila:
                break
            item = fila.popleft()
            if t - item[0] > tempo_limite or item[2]:
                desperdicio += 1
            else:
                boas += 1
    return boas, rejeitadas, desperdicio, len(fila)

print('cenário                         úteis  rejeitadas  trabalho inútil  fila no fim')
for nome, lim, ret in [
    ('fila ilimitada, sem retry     ', None, False),
    ('fila ilimitada, com retry     ', None, True),
    ('fila limitada (20), sem retry ', 20, False),
    ('fila limitada (20), com retry ', 20, True)]:
    print(nome, *simular(lim, ret))`
          ),
          sl(
            'Lendo a saída',
            'A fila ilimitada sem retentativas atendeu 1334 pedidos dentro do prazo e gastou 1366 atendimentos em pedidos já abandonados: mais da metade do esforço foi inútil, porque a fila do pico fez todo mundo esperar além de 1 s. Ao ligar as retentativas, a fila ilimitada piorou muito: só 762 úteis, 2088 de trabalho inútil e 3539 pedidos ainda na fila ao final, o sinal do colapso (cada abandono gera um pedido novo que entra no fim de uma fila já longa). A fila limitada em 20 atendeu 2410 pedidos úteis, sem nenhum trabalho inútil, ao custo de recusar 290 na hora; com retentativas, atendeu 2440 úteis e recusou 810 (as recusas rápidas geram retentativas, mas elas voltam depois e encontram espaço). Conclusão: aceitar tudo parece generoso, porém entrega menos; recusar cedo protege a capacidade para quem ainda pode ser atendido. Os números são do próprio programa acima; mudar o tamanho do limite ou o prazo muda os valores, e o ajuste correto depende do serviço real.',
            `cenário                         úteis  rejeitadas  trabalho inútil  fila no fim
fila ilimitada, sem retry      1334 0 1366 0
fila ilimitada, com retry      762 0 2088 3539
fila limitada (20), sem retry  2410 290 0 0
fila limitada (20), com retry  2440 810 0 0`
          ),
          sl(
            'Segurança, privacidade e operação',
            'Limites de concorrência, cotas e descarte de carga também são defesas de SEGURANÇA: ajudam a conter abuso e tentativas de negação de serviço (um cliente ou ataque que gera enxurrada de pedidos), e uma recusa 429 ou 503 deve ser barata e não revelar detalhes internos. Em registros, conte as recusas por cliente usando um identificador pseudônimo (como um id de conta), nunca dados pessoais como e-mail ou IP completo de usuário final, em linha com a minimização de dados da LGPD (visão geral, que não substitui orientação jurídica). Em operação: acompanhe o tamanho e a idade da fila, a taxa de recusas, a proporção de retentativas e a quantidade de trabalho que termina depois do prazo; alerte quando a idade do pedido mais antigo passa do prazo do cliente. Teste o comportamento com carga sintética acima da capacidade, em ambiente de teste, para confirmar que o sistema recusa com elegância em vez de colapsar.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um serviço processa 100 pedidos por segundo e recebe 130 por segundo durante 10 segundos, com uma fila SEM limite. Qual é o efeito, aproximadamente, ao fim do pico?', 'b', [
          'A fila fica em 30 pedidos, o excesso de cada segundo, pois os pedidos antigos saem a cada segundo e só o excesso novo permanece',
          'Cerca de 300 pedidos na fila, e o último espera cerca de 3 s',
          'A latência não muda, porque a fila é só um armazenamento e o tempo de atendimento de cada pedido continua igual, sem espera extra',
          'Os 30 pedidos excedentes por segundo são descartados pela própria fila, sem que seja preciso configurar um limite'
        ], 'O excesso de 30 por segundo se acumula por 10 s, são 300 pedidos, e a fila é drenada a 100 por segundo, daí 3 s de espera. A fila não zera sozinha a cada segundo, a espera aumenta a latência, e uma fila sem limite não descarta nada.'),
        mcq('q2', 'Qual descrição corresponde a backpressure?', 'd', [
          'Aumentar a fila até caber todo o pico, para que o produtor não perceba a existência de limite',
          'Enviar cada pedido a duas instâncias ao mesmo tempo, para o caso de uma delas falhar',
          'Criptografar as mensagens entre produtor e consumidor, para que não sejam lidas no caminho',
          'O consumidor ou a fila limitada sinaliza ao produtor que atingiu o limite, e o produtor reduz o ritmo, espera ou recebe recusa'
        ], 'Backpressure devolve a informação de limite ao produtor. Fila crescente esconde o limite, duplicar pedidos aumenta a carga e criptografia protege confidencialidade, não o fluxo.'),
        mcq('q3', 'O cliente desiste após 1 s. O servidor atende em ordem de chegada, com fila sem limite, e um pedido esperou 4 s antes de ser processado. Qual é o problema desse atendimento?', 'd', [
          'Não há problema, pois um servidor confiável deve concluir todo pedido que aceitou, mesmo depois de o cliente desistir, para manter a integridade do serviço',
          'A fila perdeu a ordem dos pedidos, e o ideal seria atender em ordem aleatória para ser mais justo',
          'O pedido foi processado duas vezes, o que corrompe os dados caso a operação não seja idempotente',
          'É trabalho inútil: o cliente já desistiu, e a capacidade gasta faltará a pedidos que ainda poderiam ser atendidos a tempo'
        ], 'Processar pedido já abandonado desperdiça capacidade, e por isso se verifica o prazo antes de atender. Concluir tudo não é virtude aqui, ordem aleatória não resolve a espera e não houve duplicação no cenário.'),
        fill('q4', 'Complete o verbo: acima do limite de concorrência, o serviço deve ___ cedo, devolvendo um erro imediato em vez de enfileirar.', `if em_processamento >= LIMITE:
    return 503   # ___ cedo, sem enfileirar`, ['rejeitar', 'rejeita', 'recusar', 'recusa'], 'Rejeitar cedo é barato e preserva a capacidade para os pedidos que ainda podem ser atendidos a tempo; aceitar e responder tarde gasta capacidade sem entregar nada.'),
        mcq('q5', 'Na simulação, com a mesma carga e retentativas ligadas, a fila ilimitada teve 762 pedidos úteis e 2088 atendimentos inúteis, enquanto a fila limitada em 20 teve 2440 úteis e nenhum inútil. Qual a explicação?', 'b', [
          'A fila limitada tem mais capacidade de processamento, pois descartar pedidos libera memória do servidor',
          'Recusar cedo evita enfileirar trabalho que expiraria, então a capacidade só é gasta com pedidos ainda válidos',
          'As retentativas só funcionam quando a fila é limitada, por isso a fila ilimitada não conseguiu processá-las dentro do prazo, mesmo com capacidade sobrando',
          'Na fila limitada cada cliente fez menos retentativas, o que reduziu a carga total sobre o servidor'
        ], 'A capacidade (10 por tick) era a mesma nos dois casos; a diferença é em que ela foi gasta. A fila limitada não aumenta a capacidade, a política de retentativas era idêntica, e a fila ilimitada aceitou e processou retentativas, só que tarde demais.'),
        mcq('q6', 'Uma cadeia tem 3 camadas, e cada camada faz até 3 tentativas (a original e duas retentativas) à camada seguinte. O componente do fundo está lento. No pior caso, quantas chamadas ao fundo um único pedido do usuário pode gerar?', 'a', [
          '27, porque as tentativas se multiplicam: 3 × 3 × 3',
          '9, a soma das tentativas das três camadas: 3 + 3 + 3',
          '3, pois só a última camada chama o fundo',
          '81, pois cada tentativa passa pelas três camadas mais uma vez'
        ], 'Cada tentativa de uma camada dispara até 3 da seguinte, então os fatores se multiplicam e o pior caso é 27. Somar subestima, contar só uma camada ignora a propagação, e 81 supõe uma quarta camada que não existe.'),
        mcq('q7', 'Qual conjunto de práticas reduz o risco de colapso por retentativas?', 'b', [
          'Retentar imediatamente e em intervalo fixo, em cada cliente, para recuperar o serviço o quanto antes, sem esperar entre uma tentativa e outra',
          'Recuo exponencial com jitter, orçamento que limita retentativas a uma fração do tráfego e recusa rápida no servidor sobrecarregado',
          'Aumentar para dez o número de retentativas, para compensar os pedidos perdidos durante a sobrecarga',
          'Remover o tempo limite do cliente, para que ele não precise retentar'
        ], 'Recuo com jitter espalha as tentativas no tempo, o orçamento impede a amplificação e a recusa rápida alivia o servidor. Retentar já e em sincronia, ou mais vezes, amplifica a carga; sem tempo limite o cliente prende recursos indefinidamente.'),
        fill('q8', 'Para que milhares de clientes não retentem no mesmo instante, soma-se ao recuo exponencial uma variação aleatória. Como ela se chama (termo em inglês, uma palavra)?', `espera = min(teto, base * 2 ** tentativa)
espera = random.uniform(0, espera)   # variação aleatória chamada ___`, ['jitter'], 'O jitter embaralha os instantes de retentativa; sem ele, todos os clientes que falharam juntos voltam juntos e repetem a rajada.')
      ]
    },
    {
      id: 'cca-15-autoescalonamento-controle-e-oscilacao',
      title: 'Autoescalonamento como sistema de controle',
      goal: 'Entender o autoescalonamento como laço de realimentação com atrasos, e por que ganho alto, medição atrasada e partida lenta causam oscilação.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Um laço de controle, não uma mágica',
            'Autoescalonar é rodar um laço: MEDIR uma métrica (utilização, requisições por segundo, tamanho de fila), COMPARAR com um alvo, DECIDIR quantas instâncias quer e AGIR (iniciar ou encerrar). O alvo é o ponto de ajuste (em inglês, setpoint); o quanto a decisão reage ao erro é o GANHO. É o mesmo desenho de um termostato. Como em todo sistema de controle, o comportamento depende de quão rápido o laço enxerga o efeito do que fez: se a resposta demora, o controlador pode agir de novo sobre uma situação que já está sendo corrigida. Este módulo trata dos mecanismos por dentro; os conceitos básicos de elasticidade estão nos cursos anteriores.'
          ),
          sl(
            'Os dois atrasos que causam o problema',
            'Há dois atrasos. Atraso de MEDIÇÃO: a métrica é agregada em janelas (por exemplo, média de alguns minutos), então a decisão usa uma foto velha. Atraso de PARTIDA: uma instância pedida leva tempo para iniciar, carregar a aplicação e ficar pronta (aquecimento). Durante esse intervalo a capacidade pedida ainda não existe, mas o controlador continua vendo utilização alta e pede MAIS. Quando todas chegam, sobra capacidade, a utilização despenca e o controlador corta. Erro comum: ignorar as instâncias pendentes ao calcular o total desejado.'
          ),
          sl(
            'Ganho, histerese e cooldown',
            'Ganho alto significa corrigir o erro todo de uma vez; com atraso, isso gera ultrapassagem (overshoot) e depois subcorreção, ciclo após ciclo: a oscilação, também chamada de flapping. Três remédios clássicos. Histerese: limiares diferentes para subir e para descer (sobe acima de 70%, desce só abaixo de 40%), criando uma zona morta onde nada muda. Cooldown (período de estabilização): depois de uma ação, esperar antes de reduzir. Assimetria: subir rápido e descer devagar, porque faltar capacidade derruba usuários e sobrar capacidade só custa um pouco mais por alguns minutos.'
          ),
          sl(
            'Dimensionar pela carga, com folga',
            'Em vez de multiplicar utilização por instâncias atuais (que embute o atraso), muitos sistemas dimensionam pela carga medida: desejado = teto(carga / (capacidade por instância x alvo)). Exemplo: 600 req/s, cada instância atende 100 req/s e o alvo é 60%: 600 / (100 x 0,6) = 10 instâncias. O alvo abaixo de 100% é folga proposital (headroom): ela absorve o crescimento enquanto novas instâncias ainda estão iniciando. Alvo de 95% parece econômico, mas não deixa margem para o atraso de partida.'
          ),
          sl(
            'Simulação: ingênuo contra cuidadoso',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Cada tick é um minuto; a carga sobe de 300 para 600 req/s no minuto 10 e volta a 300 no minuto 40. A métrica chega com 3 ticks de atraso e uma instância leva 3 ticks para partir. A política A multiplica a utilização atrasada pelas instâncias que RODAM (ignora as pendentes) e não tem cooldown. A política B dimensiona pela carga medida, conta as pendentes e espera 8 ticks antes de reduzir. Os números são fictícios, mas o padrão (A oscila entre 2 e 50, B muda 3 vezes) é o que se vê em sistemas reais mal calibrados.',
            `import math

def carga(t):                      # requisicoes por segundo (rps)
    return 600 if 10 <= t < 40 else 300

def simular(nome, usa_util, conta_pendentes, cooldown, atraso=3, partida=3, alvo=0.6):
    rodando, pendentes, hist = 2, [], []
    ultimo_corte, mudancas, serie = -99, 0, []
    for t in range(60):
        rodando += sum(q for (w, q) in pendentes if w == t)
        pendentes = [(w, q) for (w, q) in pendentes if w > t]
        hist.append((carga(t), carga(t) / (rodando * 100)))
        rps, util = hist[max(0, t - atraso)]              # metricas atrasadas
        total = rodando + sum(q for _, q in pendentes)
        if usa_util:      # proporcional a utilizacao x instancias atuais
            desejado = math.ceil((total if conta_pendentes else rodando) * util / alvo)
        else:             # dimensiona pela carga medida
            desejado = math.ceil(rps / (100 * alvo))
        if desejado > total:
            pendentes.append((t + partida, desejado - total)); mudancas += 1
        elif desejado < rodando and t - ultimo_corte >= cooldown:
            rodando = max(2, desejado); ultimo_corte = t; mudancas += 1
        serie.append(rodando)
    print(nome, "| mudancas:", mudancas, "| max:", max(serie))
    print(" ".join(str(x) for x in serie[:50]))

simular("A utilizacao x instancias, ignora pendentes, sem cooldown", True, False, 0)
simular("B carga medida, conta pendentes, cooldown 8             ", False, True, 8)

# saída real (executada aqui):
# A utilizacao x instancias, ignora pendentes, sem cooldown | mudancas: 36 | max: 50
# 2 2 2 5 5 5 13 13 13 5 2 2 2 2 2 2 4 10 10 20 50 50 25 5 2 2 2 2 2 2 4 10 10 20 50 50 25 5 2 2 2 2 2 2 4 10 10 10 13 7
# B carga medida, conta pendentes, cooldown 8              | mudancas: 3 | max: 10
# 2 2 2 5 5 5 5 5 5 5 5 5 5 5 5 5 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 5 5 5 5 5 5 5`
          ),
          sl(
            'Limites, escala planejada e gargalos',
            'Sempre configure mínimo e máximo. O mínimo mantém disponibilidade; o MÁXIMO limita o custo caso a métrica seja manipulada ou um erro dispare a escala (um laço sem teto pode gerar uma conta enorme e, em ataques, o esgotamento financeiro). Para picos previstos (campanha, horário de fechamento) use escala agendada ou preditiva em vez de esperar a métrica. E lembre: escalar a camada de aplicação não resolve gargalo em outro lugar. Se o banco tem limite de conexões, mais instâncias abrem mais conexões e pioram a falha. Alarmes sobre a quantidade de instâncias e sobre o custo fazem parte da operação segura.'
          )
        ]
      },
      questions: [
        mcq('q1', 'No laço de autoescalonamento, por que o atraso de partida das instâncias pode causar oscilação entre muitas e poucas instâncias?', 'd', [
          'Instâncias novas partem com a utilização travada em 100% e desorganizam a média',
          'O balanceador deixa de enviar tráfego para instâncias com mais de um minuto de vida',
          'Cada instância adicional reduz a capacidade das já existentes pela disputa de rede',
          'O controlador não enxerga o efeito das instâncias pendentes, pede mais, e quando todas chegam sobra capacidade e ele corta'
        ], 'Enquanto as instâncias iniciam, a utilização continua alta e o controlador continua pedindo; quando todas ficam prontas, ele reage ao excesso e reduz, repetindo o ciclo. As demais alternativas inventam efeitos que não fazem parte do mecanismo.'),
        mcq('q2', 'Qual é o papel do cooldown aplicado à redução de instâncias?', 'b', [
          'Garantir que o provedor não cobre instâncias encerradas nos primeiros minutos',
          'Evitar cortes seguidos feitos sobre métrica ainda atrasada',
          'Impedir que a quantidade de instâncias fique abaixo do mínimo configurado',
          'Acelerar a decisão de reduzir quando a utilização cai de repente'
        ], 'O cooldown espera a métrica estabilizar antes de uma nova redução, evitando agir sobre uma foto velha. Mínimo é outra configuração, e o cooldown retarda, não acelera, a decisão.'),
        mcq('q3', 'Uma carga de 600 req/s chega a um serviço em que cada instância atende 100 req/s e o alvo de utilização é 60%. Quantas instâncias a fórmula de dimensionamento pela carga pede?', 'a', [
          '10 instâncias',
          '6 instâncias, porque 600 dividido por 100 resolve a conta',
          '7 instâncias, aplicando 60% sobre as 6 necessárias de capacidade total',
          '12 instâncias, porque o alvo exige o dobro da carga em capacidade'
        ], 'A conta é 600 / (100 x 0,6) = 10: cada instância deve operar a 60 req/s para manter a folga. 6 ignora o alvo; 7 aplica o percentual no sentido errado; 12 não corresponde à fórmula.'),
        fill('q4', 'Complete com o valor que a fórmula devolve.', `import math
carga = 450   # req/s medidas
capacidade = 100   # req/s por instância
alvo = 0.75
print(math.ceil(carga / (capacidade * alvo)))   # resultado: ___`, ['6'], '450 / (100 x 0,75) = 6, e o teto de 6 é 6 instâncias.'),
        mcq('q5', 'O tráfego de um site sobe de forma brusca todo dia às 9h e a métrica de utilização chega com 3 minutos de atraso; as instâncias levam 4 minutos para ficar prontas. Qual ajuste atende melhor?', 'c', [
          'Reduzir o cooldown de subida para zero e manter o alvo em 95% de utilização',
          'Aumentar o ganho do controlador para que corrija o erro em um só passo',
          'Escala agendada ou preditiva antes das 9h, mantendo folga no alvo',
          'Trocar a métrica por uma média de 15 minutos, para suavizar o gráfico'
        ], 'Com atrasos somados de 7 minutos, esperar a métrica é tarde: a escala planejada coloca capacidade antes do pico. Ganho maior e média mais longa pioram o atraso, e alvo de 95% elimina a folga.'),
        mcq('q6', 'Por que operar com alvo de 60% de utilização em vez de 95%?', 'a', [
          'A folga absorve o crescimento enquanto instâncias novas ainda partem',
          'Instâncias com mais de 60% de CPU são encerradas pelo próprio provedor',
          'Utilização baixa reduz o tempo de aquecimento de cada instância nova',
          'O alvo baixo diminui a quantidade de métricas que precisam ser coletadas'
        ], 'O headroom cobre o intervalo de partida e de medição. Não há encerramento automático por esse limite, a utilização não encurta o aquecimento e o alvo não muda a coleta de métricas.'),
        mcq('q7', 'Uma loja virtual escala a camada de aplicação, mas o banco aceita no máximo 200 conexões e cada instância abre 20. Com 15 instâncias o banco recusa conexões. O que isso mostra?', 'b', [
          'O autoescalonador está com ganho baixo e precisa reagir mais depressa à carga',
          'Escalar uma camada pode piorar o gargalo de outra que não escala junto',
          'O banco deveria receber a mesma política de histerese usada na aplicação',
          'A folga de 60% é excessiva e deve ser reduzida para 20% imediatamente'
        ], '15 x 20 = 300 conexões, acima do limite de 200: o gargalo está no banco, e mais instâncias o agravam. Mexer no ganho, na histerese ou na folga não resolve um limite de conexões.'),
        fill('q8', 'Complete com o termo da configuração que impede reduções sucessivas logo após uma ação.', `if agora - ultimo_corte >= ___:
    reduzir()`, ['cooldown', 'estabilizacao', 'estabilização'], 'O cooldown (período de estabilização) define o tempo mínimo entre ações de redução, reduzindo a oscilação.')
      ]
    },
    {
      id: 'cca-16-escalabilidade-amdahl-e-usl',
      title: 'Escalabilidade: Amdahl e a lei universal',
      goal: 'Calcular o teto de aceleração pela lei de Amdahl e entender como contenção e coerência fazem a capacidade parar de crescer e até cair.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Adicionar máquinas não multiplica a velocidade',
            'Escalar horizontalmente é acrescentar nós esperando mais trabalho por segundo. Mas quase todo sistema tem partes que não se dividem: uma seção serial (um bloqueio, uma fila única, uma transação que passa por um coordenador). O quanto o ganho real se afasta do ideal é o assunto desta lição. Medimos o ganho pelo speedup: tempo com 1 nó dividido pelo tempo com N nós. O ideal seria speedup igual a N; na prática ele fica abaixo, e saber por quê permite decidir quando parar de comprar capacidade. O curso de Modelos de Nuvem avançado já apresenta o tema; aqui fazemos as contas de ponta a ponta.'
          ),
          sl(
            'Lei de Amdahl',
            'Se uma fração p do trabalho pode ser paralelizada e a fração (1 - p) é serial, o speedup com N nós é S(N) = 1 / ((1 - p) + p / N). Com N muito grande, p / N some e o speedup tende a 1 / (1 - p): o teto. Exemplo: p = 0,95 (95% paralelizável) dá teto de 20, mesmo com milhares de nós. A eficiência (speedup dividido por N) cai rápido: o último nó acrescentado rende muito menos que o primeiro. Erro comum: achar que dobrar nós dobra a vazão; a fração serial manda no teto.'
          ),
          sl(
            'Contenção e coerência: a lei universal (USL)',
            'Amdahl não explica por que sistemas reais chegam a PERDER capacidade ao crescer. A lei universal de escalabilidade (USL, de Neil Gunther) acrescenta dois custos: CONTENÇÃO (alfa), a espera por um recurso compartilhado, que gera o platô de Amdahl; e COERÊNCIA (beta), o custo de manter os nós em acordo (invalidar caches, sincronizar estado), que cresce com o número de pares de nós, N x (N - 1). A capacidade relativa é C(N) = N / (1 + alfa x (N - 1) + beta x N x (N - 1)). Como o termo de coerência cresce com o quadrado de N, existe um pico, e depois dele acrescentar nós REDUZ a capacidade.'
          ),
          sl(
            'Simulação: contas executadas',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. O código calcula Amdahl com p = 0,95 e a USL com alfa = 0,05 e beta = 0,001 (valores fictícios; em um sistema real você os estima a partir de medições de carga em vários tamanhos). O pico teórico da USL fica em N = raiz((1 - alfa) / beta). Observe a eficiência do Amdahl caindo e a capacidade da USL subindo, estagnando e voltando a cair.',
            `import math
p = 0.95
print("Amdahl com p =", p, "limite =", round(1/(1-p), 1))
for n in (1, 2, 4, 8, 16, 64, 1024):
    s = 1 / ((1 - p) + p / n)
    print(f"N={n:5d} speedup={s:6.2f} eficiencia={s/n:6.1%}")
a, b = 0.05, 0.001
def usl(n): return n / (1 + a*(n-1) + b*n*(n-1))
print("USL a=%.3f b=%.3f" % (a, b))
for n in (1, 8, 16, 32, 64, 128):
    print(f"N={n:4d} capacidade relativa={usl(n):6.2f}")
pico = math.sqrt((1 - a) / b)
print("pico teorico N =", round(pico, 1), "capacidade =", round(usl(pico), 2))

# saída real (executada aqui):
# Amdahl com p = 0.95 limite = 20.0
# N=    1 speedup=  1.00 eficiencia=100.0%
# N=    2 speedup=  1.90 eficiencia= 95.2%
# N=    4 speedup=  3.48 eficiencia= 87.0%
# N=    8 speedup=  5.93 eficiencia= 74.1%
# N=   16 speedup=  9.14 eficiencia= 57.1%
# N=   64 speedup= 15.42 eficiencia= 24.1%
# N= 1024 speedup= 19.64 eficiencia=  1.9%
# USL a=0.050 b=0.001
# N=   1 capacidade relativa=  1.00
# N=   8 capacidade relativa=  5.69
# N=  16 capacidade relativa=  8.04
# N=  32 capacidade relativa=  9.03
# N=  64 capacidade relativa=  7.82
# N= 128 capacidade relativa=  5.42
# pico teorico N = 30.8 capacidade = 9.04`
          ),
          sl(
            'Como usar isso para decidir',
            'Para decidir quanto escalar, meça a vazão com poucos tamanhos (1, 2, 4, 8 nós) sob carga realista, ajuste alfa e beta e projete o ponto de retornos decrescentes: onde cada nó extra acrescenta pouco. Reduzir alfa significa tirar serialização (particionar o bloqueio, remover o coordenador único, processar em lote). Reduzir beta significa menos comunicação entre nós (menos replicação síncrona, caches locais com expiração, particionamento de dados para que nós não precisem concordar). Escalar verticalmente (nó maior) também é válido quando o custo de coerência domina.'
          ),
          sl(
            'Armadilhas e custo',
            'Cada nó acrescentado custa dinheiro: pagar por 64 nós quando o pico da USL está em 32 é gastar mais para obter menos. Gargalos externos (banco, serviço de terceiros, limite de conexões) funcionam como seção serial fora do seu código. Testes de carga feitos com dados fictícios e em ambiente isolado são a forma segura de estimar os parâmetros; nunca teste carga contra sistemas de terceiros sem autorização. Escalar também amplia a superfície: mais nós, mais credenciais e mais pontos a monitorar.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Segundo a lei de Amdahl, o que define o teto de aceleração de uma tarefa quando se acrescentam nós?', 'c', [
          'O número total de nós disponíveis na região escolhida',
          'A velocidade da rede entre o cliente e o balanceador',
          'A fração do trabalho que é serial e não se divide',
          'A quantidade de memória de cada nó individual'
        ], 'O teto é 1 / (1 - p): depende só da fração serial. Número de nós, rede e memória podem afetar o desempenho real, mas não aparecem no limite da lei.'),
        mcq('q2', 'Uma tarefa tem 90% de trabalho paralelizável (p = 0,9). Qual é o teto de speedup, mesmo com milhares de nós?', 'd', [
          '9',
          '90',
          '1000',
          '10'
        ], 'O teto é 1 / (1 - 0,9) = 10. O valor 9 confunde teto com fração; 90 converte a fração em percentual; 1000 supõe escala ideal, contrariando a lei.'),
        mcq('q3', 'Na lei universal de escalabilidade, qual termo explica a queda de capacidade depois do pico?', 'd', [
          'A contenção (alfa), que cresce proporcionalmente ao número de nós',
          'O speedup, que passa a ser calculado em relação ao nó mais lento',
          'O tempo de partida, que aumenta a cada nó adicional no grupo',
          'A coerência (beta), que cresce com o número de pares de nós'
        ], 'O custo de manter nós em acordo cresce com N x (N - 1) e acaba dominando, derrubando a capacidade. A contenção produz um platô, não uma queda; speedup é a medida e não um custo; partida não faz parte do modelo.'),
        fill('q4', 'Complete com o valor do teto de Amdahl (arredonde para inteiro).', `p = 0.8
print(round(1 / (1 - p)))   # teto = ___`, ['5'], '1 / (1 - 0,8) = 5. Com 80% paralelizável o teto é 5, não importa quantos nós.'),
        mcq('q5', 'Um serviço medido tem USL com pico em 32 nós, mas a equipe contratou 64 nós esperando o dobro de vazão. O que a USL prevê?', 'b', [
          'Capacidade igual à do pico, porque o platô de Amdahl se mantém',
          'Capacidade menor que a do pico, com custo dobrado',
          'Capacidade ligeiramente maior, pois a contenção diminui com mais nós',
          'Capacidade exatamente dobrada, se o balanceador estiver bem configurado'
        ], 'Depois do pico, a coerência faz a capacidade cair: 64 nós rendem menos que 32 e custam o dobro. Platô exato é Amdahl, não USL; contenção não diminui com N; balanceador não elimina a coerência.'),
        mcq('q6', 'Qual mudança de projeto atua sobre o termo de COERÊNCIA (beta)?', 'c', [
          'Colocar um bloqueio global mais rápido na seção crítica do sistema',
          'Aumentar a frequência de sincronização entre todos os nós do grupo',
          'Particionar os dados para os nós não precisarem concordar',
          'Trocar o balanceador por um que distribua a carga em rodízio simples'
        ], 'Menos comunicação para manter acordo reduz beta. Um bloqueio global é contenção (e piora); sincronizar mais aumenta beta; o algoritmo do balanceador não muda o custo de coerência.'),
        mcq('q7', 'Uma equipe quer estimar alfa e beta do seu serviço. Qual é o procedimento mais adequado?', 'a', [
          'Medir a vazão com 1, 2, 4 e 8 nós sob carga realista e ajustar o modelo',
          'Calcular os valores a partir do número de linhas de código da aplicação',
          'Usar os valores publicados para outro sistema, por serem de arquitetura parecida',
          'Medir a vazão de um único nó e multiplicar pelo número de nós planejado'
        ], 'Os parâmetros dependem do seu sistema e saem de medições em vários tamanhos, em ambiente de teste autorizado. As outras opções não medem contenção nem coerência; multiplicar por N assume escala ideal.'),
        fill('q8', 'Complete com o nome do termo da USL que representa a espera por um recurso compartilhado (resposta em uma palavra, sem acento).', `# C(N) = N / (1 + alfa*(N-1) + beta*N*(N-1))
# alfa modela a ___ (espera por recurso compartilhado)`, ['contencao', 'contenção'], 'Alfa é a contenção: fila para usar um recurso compartilhado, equivalente à parte serial.')
      ]
    },
    {
      id: 'cca-17-servicos-com-estado-e-sem-estado',
      title: 'Serviços com estado e sem estado',
      goal: 'Entender por que estado local dificulta a escala e a recuperação, e quando mover o estado para fora, usar afinidade ou fragmentar os dados.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'O que é estado e por que atrapalha',
            'Estado é qualquer informação que o serviço precisa lembrar entre uma requisição e outra: carrinho de compras, sessão de login, progresso de um upload, contador. Um serviço SEM ESTADO (stateless) responde usando só a requisição e dados guardados em outro lugar; qualquer instância serve qualquer pedido. Um serviço COM ESTADO (stateful) guarda esses dados na própria instância. Instâncias sem estado são intercambiáveis: dá para criar, destruir e substituir à vontade, e o autoescalonamento funciona bem. Com estado local, derrubar uma instância destrói dados e o balanceador precisa saber para onde mandar cada usuário.'
          ),
          sl(
            'Sessões e afinidade',
            'Se a sessão do usuário mora na memória da instância S2, as próximas requisições dele precisam voltar para S2. A afinidade de sessão (sticky session) faz o balanceador prender o usuário a uma instância, normalmente por cookie. Funciona, mas tem custos: a carga fica desbalanceada (um usuário pesado sobrecarrega a sua instância), a escala para baixo expulsa usuários e, pior, se S2 cai, as sessões dela são perdidas. Afinidade é um remendo para estado local, não uma solução de durabilidade.'
          ),
          sl(
            'Mover o estado para fora',
            'A solução usual é externalizar: guardar sessões e carrinhos em um armazenamento compartilhado (cache em memória gerenciado, banco, ou até no próprio token assinado do cliente quando o dado é pequeno e não sensível). Assim as instâncias voltam a ser intercambiáveis. Custos: uma chamada de rede extra por requisição, um novo componente que precisa ser disponível e protegido (autenticação, criptografia em trânsito, expiração das sessões) e a consistência do armazenamento externo. Segurança: nunca guarde dados pessoais em sessões sem necessidade; defina validade curta e invalide a sessão ao sair.'
          ),
          sl(
            'Quando o estado é o próprio serviço: fragmentação',
            'Bancos, filas e caches precisam de estado por natureza. Para escalar, os dados são divididos em fragmentos (shards ou partições) por uma chave, por exemplo o identificador do usuário. Um jeito simples é fragmento = chave módulo N. O problema aparece ao mudar N: quase todas as chaves trocam de fragmento e precisam migrar. É isso que motiva o hashing consistente (assunto de uma lição anterior do módulo avançado): mudar N movendo só uma fração das chaves. Outra armadilha é a chave quente: um fragmento recebe muito mais tráfego que os outros.'
          ),
          sl(
            'Simulação: perder sessões e remanejar chaves',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Doze usuários fictícios são distribuídos em 3 servidores com afinidade. No cenário 1 o carrinho fica na memória do servidor; no cenário 2 fica em um armazenamento externo. O servidor S2 cai. Em seguida o código mede quantas chaves mudam de fragmento ao passar de 4 para 5 fragmentos com módulo. A perda de sessões depende da distribuição; a semente fixa torna a saída reprodutível.',
            `import random
random.seed(7)
usuarios = [f"u{i}" for i in range(12)]
def cenario(nome, estado_externo):
    servidores = {"S1": {}, "S2": {}, "S3": {}}
    loja = {}
    afin = {u: ["S1", "S2", "S3"][i % 3] for i, u in enumerate(usuarios)}
    # login de cada usuário: nome do carrinho guardado
    for u in usuarios:
        alvo = afin[u]
        if estado_externo: loja[u] = "carrinho-" + u
        else: servidores[alvo][u] = "carrinho-" + u
    # S2 cai
    caiu = "S2"
    vivos = [s for s in servidores if s != caiu]
    if not estado_externo: servidores[caiu] = {}
    perdidos = 0
    for u in usuarios:
        s = afin[u] if afin[u] != caiu else random.choice(vivos)
        ok = (u in loja) if estado_externo else (u in servidores[s])
        perdidos += (not ok)
    print(nome, "-> sessoes perdidas:", perdidos, "de", len(usuarios))
cenario("estado local + afinidade", False)
cenario("estado externo         ", True)
for n_antes, n_depois in ((4, 5), (10, 11)):
    movidas = sum(1 for k in range(10000) if k % n_antes != k % n_depois)
    print(f"hash mod {n_antes}->{n_depois}: {movidas/100:.1f}% das chaves mudam de fragmento")

# saída real (executada aqui):
# estado local + afinidade -> sessoes perdidas: 4 de 12
# estado externo          -> sessoes perdidas: 0 de 12
# hash mod 4->5: 80.0% das chaves mudam de fragmento
# hash mod 10->11: 90.9% das chaves mudam de fragmento`
          ),
          sl(
            'Como decidir',
            'Regra prática: mantenha a camada de aplicação sem estado, empurre o estado para componentes feitos para ele e trate esses componentes com replicação, backup, controle de acesso e testes de recuperação. Pergunte, para cada dado: pode ser recalculado? Precisa sobreviver à queda de uma instância? Quem pode acessá-lo? Dados de usuário em cache ou sessão são dados pessoais para efeito da LGPD: guarde o mínimo, com prazo de expiração, e nunca registre o conteúdo nos logs. Esta lição trata de arquitetura; replicação e consenso estão no curso de Computação Distribuída.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que torna uma instância de um serviço sem estado mais fácil de escalar do que uma com estado local?', 'b', [
          'Ela não usa memória, e por isso cabe em máquinas menores e mais baratas',
          'Qualquer instância serve qualquer pedido e pode ser trocada sem perdas',
          'Ela dispensa balanceador, porque o cliente escolhe a instância sozinho',
          'Ela guarda dados criptografados e é imune a perdas de disco'
        ], 'A intercambiabilidade permite criar, matar e substituir instâncias sem perder informação. Sem estado não significa sem memória, não elimina o balanceador e não tem relação com criptografia de disco.'),
        mcq('q2', 'Um carrinho de compras está na memória do servidor S2 e a afinidade de sessão prende o usuário a ele. Se S2 for encerrado pela escala para baixo, o que acontece?', 'a', [
          'O carrinho se perde, e o usuário volta a outra instância sem a sessão',
          'O balanceador copia o carrinho para outra instância no momento do encerramento',
          'O carrinho continua disponível, pois a afinidade guarda cópia do estado',
          'O usuário é redirecionado para S2 até que ela volte a funcionar'
        ], 'A afinidade só direciona o usuário; não replica o estado. Sem cópia externa, o dado some com a instância. Copiar automaticamente ou redirecionar para uma instância inexistente não faz parte do mecanismo.'),
        mcq('q3', 'Qual é um custo real de mover as sessões para um armazenamento externo?', 'c', [
          'As instâncias da aplicação deixam de poder ser substituídas sem perder sessões',
          'O armazenamento externo torna a afinidade de sessão obrigatória',
          'Uma chamada de rede extra por requisição e um componente novo a proteger',
          'Os dados das sessões deixam de poder expirar ou ser invalidados'
        ], 'Externalizar acrescenta latência e um componente crítico que exige autenticação e disponibilidade. Os outros itens descrevem o contrário do benefício obtido.'),
        fill('q4', 'Complete com o nome do tipo de serviço que guarda dados entre requisições na própria instância (uma palavra, sem acento).', `# serviço sem estado = stateless
# serviço que guarda dados na instância = ___ (stateful)`, ['stateful', 'com estado'], 'Stateful é o serviço com estado local, que complica substituição e escala.'),
        mcq('q5', 'Com fragmento = chave módulo N, passar de 10 para 11 fragmentos fez cerca de 91% das chaves mudarem de lugar. Qual conclusão é correta?', 'd', [
          'O resultado indica defeito na função de hash, que deveria preservar as chaves',
          'O correto é parar em 10 fragmentos, pois o 11º migra quase tudo de novo',
          'A migração só ocorre porque as chaves são numéricas e não de texto',
          'O módulo reembaralha quase tudo ao mudar N, por isso há hashing consistente'
        ], 'O módulo reembaralha quase tudo ao mudar o divisor; técnicas como hashing consistente limitam a migração. Não é defeito de hash, não existe limite mágico de 10 e o tipo da chave não importa.'),
        mcq('q6', 'Um serviço de relatórios guarda o último relatório gerado de cada cliente em memória local e o recalcula a partir do banco quando falta. Esse estado é tolerável porque:', 'c', [
          'Está em memória, e a memória sobrevive ao reinício da instância',
          'Relatórios não são dados do cliente e por isso dispensam proteção',
          'Pode ser recalculado de outra fonte, então perdê-lo só custa tempo',
          'O balanceador mantém uma cópia permanente de cada relatório gerado'
        ], 'Estado derivado e recalculável funciona como cache: a perda é recuperável. Memória é volátil, relatórios podem conter dados pessoais e o balanceador não guarda conteúdo.'),
        mcq('q7', 'Ao externalizar sessões, qual cuidado de segurança e privacidade é adequado?', 'b', [
          'Guardar o perfil completo do usuário para evitar consultas ao banco depois',
          'Guardar o mínimo de dados, com expiração curta e invalidação no logout, sem registrar o conteúdo nos logs',
          'Manter as sessões sem prazo para melhorar a experiência de quem volta',
          'Gravar o conteúdo das sessões nos logs para facilitar a investigação de erros'
        ], 'Minimização e expiração reduzem o impacto de um vazamento (LGPD). Guardar tudo, não expirar e logar conteúdo ampliam risco.'),
        fill('q8', 'Complete com o termo da técnica que prende um usuário a uma instância, normalmente por cookie (sticky session em português).', `# balanceador com ___ de sessão: o usuário volta sempre à mesma instância`, ['afinidade'], 'Afinidade de sessão direciona o usuário à mesma instância, o que mascara, mas não resolve, o estado local.')
      ]
    },
    {
      id: 'cca-18-serverless-por-dentro',
      title: 'Serverless por dentro',
      goal: 'Entender como funções sob demanda são isoladas, escalam por concorrência, sofrem partida a frio, reaproveitam ambientes e quais limites impõem.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'O que acontece quando uma função é chamada',
            'Em um serviço de funções sob demanda você envia código; o provedor cria, sob um evento, um AMBIENTE DE EXECUÇÃO (isolado, com um runtime da linguagem e o seu código), executa a função, e depois mantém ou descarta o ambiente. Você não vê servidores, mas eles existem: o provedor os opera e você responde por código, dados, permissões e configuração (responsabilidade compartilhada). A cobrança é por execução e duração. O curso de Modelos de Nuvem avançado já discute microVMs de forma geral; aqui o foco é o ciclo de vida, a concorrência e os limites.'
          ),
          sl(
            'Isolamento: quem divide a máquina com você',
            'Funções de clientes diferentes rodam na mesma infraestrutura física, então o isolamento é crítico. Uma opção é o contêiner (processos isolados por namespaces e cgroups, mas kernel compartilhado: partida rápida, fronteira mais frágil). Outra é a microVM, uma máquina virtual mínima com kernel próprio sob um hipervisor: fronteira mais forte, com custo um pouco maior de memória e de partida. Há ainda sandboxes de linguagem ou de sistema. Não existe isolamento perfeito; a escolha troca velocidade e densidade por força da barreira. Conforme a documentação do provedor, você escolhe o serviço, mas a técnica interna é dele.'
          ),
          sl(
            'Concorrência e partida a frio',
            'Em geral, um ambiente processa uma requisição de cada vez. CONCORRÊNCIA é quantos ambientes executam ao mesmo tempo; para estimar, multiplique chegadas por segundo pela duração em segundos (exemplo: 30 req/s x 0,2 s = 6 ambientes). Provedores impõem um limite de concorrência: acima dele as chamadas são limitadas (throttling) ou enfileiradas. A PARTIDA A FRIO ocorre quando não há ambiente livre: é preciso criar o ambiente, carregar o runtime e o código e executar a inicialização antes de atender. Só a primeira chamada de cada ambiente paga esse custo; as seguintes são partidas a quente.'
          ),
          sl(
            'Reutilização de ambiente: vantagem e risco',
            'Um ambiente que acabou de atender fica disponível por um tempo e é reutilizado. Isso permite inicializar uma vez, FORA da função, coisas caras (conexão, modelo carregado). O risco: variáveis globais e arquivos temporários SOBREVIVEM entre invocações. Se você guardar na memória global dados do usuário A, a chamada seguinte, do usuário B, pode ler esses dados. Erro comum: usar variável global como cache sem chave por usuário. Regra: o que é global é compartilhado entre chamadas; estado por requisição fica em variáveis locais, e dado pessoal não fica em disco temporário.'
          ),
          sl(
            'Simulação: partidas a frio e limite de concorrência',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Valores fictícios em milissegundos: partida a frio de 800, execução quente de 20, ambiente descartado após 300 ms ocioso (curto, para a simulação) e limite de 4 ambientes simultâneos. São 40 chamadas com intervalos aleatórios de até X ms entre elas (semente fixa). Com chamadas muito juntas há rejeições pelo limite; com chamadas espaçadas, mais ambientes expiram e voltam as partidas a frio.',
            `import random
random.seed(3)
FRIO, QUENTE, KEEP, LIMITE = 800, 20, 300, 4   # ms fictícios; ambiente some após 300 ms ocioso
def rodar(rajada_ms):
    ambientes = []   # cada um: livre_em, ultimo_uso
    frias = quentes = rejeitadas = 0
    t = 0
    lat = []
    for i in range(40):
        t += random.randint(0, rajada_ms)
        ambientes = [a for a in ambientes if not (a[0] <= t and t - a[1] > KEEP)]
        livre = [a for a in ambientes if a[0] <= t]
        if livre:
            a = livre[0]; dur = QUENTE; quentes += 1
            a[0] = t + dur; a[1] = t + dur
        elif len(ambientes) < LIMITE:
            dur = FRIO + QUENTE; frias += 1
            ambientes.append([t + dur, t + dur])
        else:
            rejeitadas += 1; continue
        lat.append(dur)
    print(f"intervalo<= {rajada_ms:4d} ms: frias={frias:2d} quentes={quentes:2d} rejeitadas={rejeitadas:2d} pior={max(lat)} ms")
for r in (20, 100, 400, 1500):
    rodar(r)

# saída real (executada aqui):
# intervalo<=   20 ms: frias= 4 quentes= 0 rejeitadas=36 pior=820 ms
# intervalo<=  100 ms: frias= 5 quentes=22 rejeitadas=13 pior=820 ms
# intervalo<=  400 ms: frias=14 quentes=24 rejeitadas= 2 pior=820 ms
# intervalo<= 1500 ms: frias=29 quentes=11 rejeitadas= 0 pior=820 ms`
          ),
          sl(
            'Limites e quando não usar',
            'Funções têm limites documentados pelo provedor (tempo máximo, memória, tamanho de requisição e de pacote; consulte a documentação em uso). Mitigações para a partida a frio: pacotes menores, inicialização preguiçosa e capacidade pré-aquecida (que tem custo contínuo). Atenção às conexões: muitas funções concorrentes abrindo conexões abrem o banco em excesso; use um intermediário de conexões. Para carga alta e constante, um ambiente sempre ligado pode sair mais barato (faça a conta com seus números). Proteja: privilégio mínimo por função, segredos em serviço próprio e logs sem dados pessoais.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que compõe a partida a frio de uma função sob demanda?', 'a', [
          'Criar o ambiente, carregar o runtime e o código e rodar a inicialização',
          'Esperar a replicação do código para todas as regiões do provedor',
          'Recompilar o sistema operacional do host a cada nova chamada',
          'Pedir ao cliente que repita a requisição até que o servidor esteja pronto'
        ], 'A partida a frio é o trabalho de preparar um ambiente novo. Replicação global, recompilação do host e repetição pelo cliente não fazem parte do ciclo.'),
        mcq('q2', 'Chegam 30 requisições por segundo e cada execução dura 0,2 s. O limite de concorrência da função é 4. O que se espera?', 'd', [
          'A concorrência necessária é 150, então o provedor aumenta o limite sozinho',
          'A concorrência necessária é 0,2, então o limite de 4 não é atingido',
          'A concorrência necessária é 30, igual às chegadas por segundo',
          'A concorrência necessária é cerca de 6, acima do limite, então parte das chamadas será limitada ou enfileirada'
        ], '30 x 0,2 = 6 ambientes simultâneos, maior que 4. Multiplicar por 5 em vez de 0,2, usar só a duração ou só a taxa ignora a conta correta.'),
        mcq('q3', 'Uma função guarda em variável global o último relatório gerado, que pode conter dados de um cliente fictício, e o devolve se a chave não for informada. Qual é o risco?', 'c', [
          'A variável global é apagada a cada chamada e o relatório volta vazio',
          'O provedor impede variáveis globais em funções sob demanda',
          'Como o ambiente é reutilizado, outro usuário pode ver os dados guardados',
          'A partida a frio duplica o valor da variável e corrompe o relatório'
        ], 'Variáveis globais persistem enquanto o ambiente for reaproveitado; guardar dado de usuário nelas vaza informação entre chamadas. Apagar a cada chamada ou proibir globais não corresponde ao comportamento.'),
        fill('q4', 'Complete com o termo da invocação que usa um ambiente já existente, em oposição à partida a frio.', `# invocação em ambiente reutilizado = partida a ___`, ['quente'], 'Quando há ambiente livre, a chamada é atendida sem criar nada: partida a quente.'),
        mcq('q5', 'Por que usar microVMs, e não apenas contêineres de kernel compartilhado, para executar código de clientes diferentes?', 'b', [
          'MicroVMs dispensam runtime e pacote de código',
          'A fronteira de isolamento é mais forte, ao custo de mais memória',
          'Contêineres não conseguem limitar CPU nem memória',
          'MicroVMs eliminam a necessidade de permissões e de identidade'
        ], 'Cada microVM tem kernel próprio sob hipervisor, uma fronteira mais robusta que a de um kernel compartilhado. Contêineres limitam CPU e memória, e nenhuma tecnologia dispensa identidade e permissões.'),
        mcq('q6', 'Uma função escala para 500 execuções simultâneas e o banco relacional recusa conexões. Qual solução trata a causa?', 'd', [
          'Aumentar o tempo máximo de execução da função para que as conexões durem mais',
          'Desativar a reutilização de ambiente para que cada chamada abra conexão nova',
          'Guardar a senha do banco em variável global para reutilizar a conexão',
          'Intermediário de conexões e teto de concorrência compatível com o banco'
        ], 'O problema é o excesso de conexões simultâneas; um pool intermediário e o teto de concorrência o controlam. Mais tempo ou conexões novas a cada chamada pioram, e senha em variável global é má prática de segredos.'),
        mcq('q7', 'Uma função recebe tráfego alto e constante o dia inteiro, com execuções de 100 ms. Qual análise faz mais sentido?', 'a', [
          'Comparar o custo por execução com o de instâncias sempre ligadas, usando os números reais de carga',
          'Manter funções sob demanda, porque saem mais baratas que qualquer alternativa',
          'Migrar para instâncias sempre ligadas sem calcular, porque funções não aguentam carga alta',
          'Ignorar o custo e decidir pela latência da partida a frio'
        ], 'Carga alta e constante muda a conta: pode compensar manter capacidade ligada, e só a comparação com números reais mostra. As demais opções decidem sem calcular.'),
        fill('q8', 'Complete com a concorrência necessária (chegadas por segundo x duração em segundos).', `rps = 50
duracao = 0.1
print(rps * duracao)   # saída: ___`, ['5.0', '5'], '50 x 0,1 = 5,0 ambientes simultâneos em média.')
      ]
    },
    {
      id: 'cca-19-conteineres-namespaces-e-cgroups',
      title: 'Contêineres: namespaces e cgroups',
      goal: 'Distinguir o que cada mecanismo faz (ver contra usar), entender os limites de CPU e memória e as consequências de compartilhar o kernel.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Contêiner é processo isolado, não máquina virtual',
            'Um contêiner é um ou mais processos comuns do host, com a visão do sistema recortada e o consumo limitado. Duas peças do kernel fazem isso: NAMESPACES controlam o que o processo ENXERGA; CGROUPS controlam QUANTO ele USA. Não há outro sistema operacional dentro: o kernel é compartilhado com o host e com os demais contêineres. É por isso que partem em milissegundos e usam pouca memória, e também por isso a fronteira de isolamento é diferente da de uma máquina virtual. Os cursos de Containers e de Linux detalham os comandos; aqui interessa o efeito arquitetural.'
          ),
          sl(
            'Namespaces: o que o processo enxerga',
            'Cada tipo de namespace recorta um recurso: processos (PID: o processo acha que é o número 1 e não vê os outros), rede (interfaces, rotas e portas próprias), montagens (sistema de arquivos próprio), nome do host, comunicação entre processos, usuários (o root do contêiner pode mapear para um usuário comum do host) e grupo de controle. Exemplo: dois contêineres podem escutar na porta 8080 ao mesmo tempo, cada um no seu namespace de rede. Namespaces dão ILUSÃO de isolamento de visão; não limitam consumo.'
          ),
          sl(
            'Cgroups: limites e contabilidade',
            'Grupos de controle (cgroups) atribuem limites e medem uso. CPU: uma cota (por exemplo 50 ms a cada 100 ms equivale a meio núcleo). Passou da cota no período, o grupo é limitado (throttling) até o próximo período, sem ser encerrado: a CPU é um recurso compressível. Memória: há um teto; ultrapassá-lo faz o kernel encerrar um processo do grupo (OOM): memória não é compressível. Também há limites de quantidade de processos e de E/S. Erro de diagnóstico comum: latência alta com CPU do host ociosa pode ser throttling pela cota do contêiner.'
          ),
          sl(
            'Simulação: cota de CPU e limite de memória',
            'Simulação didática em Python puro: o conceito é o mesmo, o kernel real é muito mais complexo. Cota de 50 ms de CPU por período de 100 ms. Três cargas: leve (30 ms por período), em rajada (alternando 30 e 90) e pesada (100). Depois, um limite de memória de 256 MiB com quatro usos. Observe que CPU em excesso só desacelera, e memória em excesso encerra.',
            `PERIODO, QUOTA = 100, 50     # ms de CPU permitidos por período de 100 ms
def cpu(demanda_por_periodo):
    throttled = 0
    for d in demanda_por_periodo:
        if d > QUOTA: throttled += 1
    return throttled
print("quota =", QUOTA, "ms a cada", PERIODO, "ms (meio nucleo)")
for nome, d in (("leve", [30]*10), ("rajada", [30,90,30,90,30,90,30,90,30,90]), ("pesado", [100]*10)):
    print(f"{nome:7s} periodos limitados: {cpu(d)}/10 ; CPU obtida: {sum(min(x,QUOTA) for x in d)} ms de {sum(d)} ms pedidos")
LIM_MEM = 256
for uso in (200, 255, 256, 300):
    print("memoria", uso, "MiB de", LIM_MEM, "->", "encerrado (OOM do grupo)" if uso > LIM_MEM else "ok")

# saída real (executada aqui):
# quota = 50 ms a cada 100 ms (meio nucleo)
# leve    periodos limitados: 0/10 ; CPU obtida: 300 ms de 300 ms pedidos
# rajada  periodos limitados: 5/10 ; CPU obtida: 400 ms de 600 ms pedidos
# pesado  periodos limitados: 10/10 ; CPU obtida: 500 ms de 1000 ms pedidos
# memoria 200 MiB de 256 -> ok
# memoria 255 MiB de 256 -> ok
# memoria 256 MiB de 256 -> ok
# memoria 300 MiB de 256 -> encerrado (OOM do grupo)`
          ),
          sl(
            'Kernel compartilhado: o que isso arrisca',
            'Como o kernel é único, uma vulnerabilidade nele pode permitir a um processo de um contêiner afetar o host e os vizinhos; em VMs a barreira é o hipervisor. Configurações que enfraquecem o isolamento: contêiner privilegiado, capabilities em excesso, rodar como root sem user namespace, montar o socket do runtime (equivale a controlar o host), montar diretórios sensíveis do host. Defesas: usuário sem privilégio, remover capabilities, sistema de arquivos somente leitura, perfis de chamadas de sistema (seccomp), atualizar o host e as imagens, e usar microVMs para código não confiável.'
          ),
          sl(
            'Configuração segura (ilustrativa, não executada aqui)',
            'O trecho abaixo mostra o espírito de uma configuração endurecida e com limites. A sintaxe muda entre ferramentas e versões: confira a documentação em uso. Note que limites de CPU e memória aparecem junto ao endurecimento: um contêiner sem limite pode esgotar o host, e um com limite baixo demais é reiniciado pelo OOM. A reserva (request) é usada no escalonamento; o limite (limit) vira cgroup no tempo de execução.',
            `# ILUSTRATIVO, NÃO EXECUTADO AQUI (conferir a documentação da ferramenta)
securityContext:
  runAsNonRoot: true
  allowPrivilegeEscalation: false
  readOnlyRootFilesystem: true
  capabilities:
    drop: ["ALL"]
resources:
  requests: { cpu: "250m", memory: "128Mi" }
  limits:   { cpu: "500m", memory: "256Mi" }
# evitar: privileged: true  e montar o socket do runtime no contêiner`
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a divisão de papéis entre namespaces e cgroups?', 'b', [
          'Namespaces limitam CPU e memória; cgroups isolam a rede e os processos',
          'Namespaces definem o que o processo enxerga; cgroups, quanto ele usa',
          'Ambos isolam a rede, diferindo no nível de cada camada',
          'Namespaces criptografam os dados; cgroups controlam as permissões de arquivos'
        ], 'Visão é com namespaces; consumo é com cgroups. Inverter os papéis, restringir ambos à rede ou atribuir criptografia a eles está errado.'),
        mcq('q2', 'Um contêiner com cota de 50 ms de CPU por período de 100 ms precisa de 100 ms por período. Qual é o efeito?', 'a', [
          'É limitado em todos os períodos e obtém meia CPU, aumentando a latência mesmo com o host ocioso',
          'É encerrado no primeiro período, por ultrapassar a cota de CPU',
          'Recebe os 100 ms, pois a cota só vale quando o host está lotado',
          'Passa a usar memória adicional para compensar a falta de CPU'
        ], 'CPU é compressível: o grupo é segurado (throttling) até o próximo período, a latência sobe e o host pode estar ocioso. Não há encerramento por CPU nem compensação com memória.'),
        mcq('q3', 'Um contêiner tem limite de memória de 256 MiB e passa a usar 300 MiB. O que ocorre?', 'c', [
          'O contêiner é desacelerado até voltar a 256 MiB, como na CPU',
          'O limite sobe automaticamente para 300 MiB no mesmo instante',
          'Um processo do grupo é encerrado: memória não é compressível',
          'O host ignora o excesso, pois o limite só vale para a rede'
        ], 'Estourar o limite de memória causa OOM no grupo. Desacelerar é comportamento de CPU; limite não sobe sozinho e não é restrito à rede.'),
        fill('q4', 'Complete com o nome do mecanismo do kernel que impõe limites de CPU e memória a um grupo de processos.', `# limites de CPU e memória de um contêiner = ___ (control groups)`, ['cgroups', 'cgroup'], 'Cgroups (control groups) limitam e contabilizam recursos de grupos de processos.'),
        mcq('q5', 'Uma equipe monta o socket do runtime de contêineres dentro de um contêiner de monitoramento para listar outros contêineres. Qual é o problema?', 'd', [
          'O socket consome toda a memória do host e derruba os contêineres vizinhos',
          'O socket só funciona dentro do namespace de rede do host',
          'Os contêineres listados perdem os limites de CPU definidos nos cgroups',
          'Quem controla o socket pode criar contêineres privilegiados, o que equivale a controlar o host'
        ], 'O socket dá acesso à API que cria e configura contêineres, inclusive privilegiados. O consumo de memória, o namespace e a perda de limites não são o risco central.'),
        mcq('q6', 'Qual combinação de configuração reduz mais o risco de um contêiner comprometido?', 'd', [
          'Modo privilegiado, para que ele possa se defender com todas as permissões',
          'Usuário root, porque o isolamento de rede já resolve o restante',
          'Montar o diretório raiz do host, para facilitar a coleta de logs',
          'Usuário comum, capabilities removidas e sistema de arquivos só de leitura'
        ], 'Reduzir privilégios e escrita diminui o que um invasor consegue fazer. As outras três ampliam o acesso ao host.'),
        mcq('q7', 'Por que uma vulnerabilidade de kernel preocupa mais em contêineres do que em VMs com kernel próprio?', 'a', [
          'O kernel é único e compartilhado; nas VMs há o hipervisor como barreira',
          'Contêineres têm um kernel próprio mais antigo que o da máquina virtual',
          'VMs não executam chamadas de sistema, então não sofrem esse tipo de falha',
          'Os namespaces impedem atualizações do kernel nos contêineres'
        ], 'Compartilhar o kernel amplia o alcance de uma falha; em VMs o hipervisor é a barreira. Contêineres não trazem kernel próprio, VMs executam chamadas de sistema em seu kernel e namespaces não bloqueiam atualizações.'),
        fill('q8', 'Complete com o componente que os contêineres de um mesmo host compartilham.', `# todos os contêineres do host usam o mesmo ___ do sistema operacional`, ['kernel', 'núcleo', 'nucleo'], 'O kernel é compartilhado: é o que diferencia contêineres de máquinas virtuais.')
      ]
    },
    {
      id: 'cca-20-kubernetes-controle-e-escalonador',
      title: 'Kubernetes: controle e escalonador',
      goal: 'Entender o servidor de API, o armazenamento de estado, os controladores e o escalonador por filtro e pontuação, e diagnosticar um Pod pendente.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Plano de controle: API como porta única',
            'O Kubernetes é um orquestrador de contêineres. Seu plano de controle tem o servidor de API como porta única: autentica, autoriza (RBAC: papéis com permissões), valida e grava objetos no armazenamento de estado, um banco chave-valor consistente e replicado por consenso (veja o curso de Computação Distribuída). Nenhum outro componente conversa direto com o armazenamento: todos leem e escrevem pela API. Segurança: a API é o alvo mais valioso; exija autenticação, privilégio mínimo e não a exponha à internet sem proteção. Para o uso do Kubernetes em operação, veja o curso de Containers; aqui vemos o funcionamento interno.'
          ),
          sl(
            'Controladores e o laço de reconciliação',
            'O modelo é declarativo: você grava o estado DESEJADO (spec, por exemplo 3 réplicas) e o sistema persegue o estado OBSERVADO (status). Quem persegue são os controladores: laços que observam objetos, comparam desejado e observado e agem para diminuir a diferença (se há 2 Pods e o desejado é 3, criam 1). Eles são idempotentes e baseados em estado, não em eventos isolados: se perderem um aviso, na próxima volta enxergam a diferença de novo. Falhas aparecem como atraso de convergência, não como perda. A ideia de reconciliação declarativa também aparece no curso de Infraestrutura como Código.'
          ),
          sl(
            'Escalonador: filtrar e pontuar',
            'O escalonador decide em qual nó cada Pod novo roda, em dois passos. FILTRO: descarta nós inviáveis: sem recursos livres suficientes (usa as RESERVAS, requests, não o consumo real), sem o rótulo exigido, com taint (marca de repulsão) que o Pod não tolera. PONTUAÇÃO: entre os que sobraram, dá nota por preferências (por exemplo, o nó menos alocado, espalhar réplicas) e escolhe a maior. Se nenhum nó passa no filtro, o Pod fica em estado Pendente até algo mudar. Erro comum: achar que o escalonador olha o uso real de CPU; ele soma reservas.'
          ),
          sl(
            'Simulação do escalonador',
            'Simulação didática em Python puro: o conceito é o mesmo, o escalonador real é muito mais complexo. Três nós (um com taint gpu) e cinco Pods fictícios, com recursos em milinúcleos e MB. O código aplica o filtro (recursos, rótulo, taint) e a pontuação (porcentagem livre após alocar). Observe o banco de dados exigindo disco ssd, o Pod de treino tolerando o taint e o Pod gigante sem nó viável.',
            `nos = {
    "no-a": {"cpu": 4000, "mem": 8000, "rotulos": {"disco": "ssd"}, "taints": []},
    "no-b": {"cpu": 2000, "mem": 4000, "rotulos": {"disco": "hdd"}, "taints": []},
    "no-c": {"cpu": 8000, "mem": 16000, "rotulos": {"disco": "ssd"}, "taints": ["gpu"]},
}
pods = [
    {"nome": "web-1", "cpu": 1500, "mem": 2000, "exige": {}, "tolera": []},
    {"nome": "db-1", "cpu": 2000, "mem": 4000, "exige": {"disco": "ssd"}, "tolera": []},
    {"nome": "web-2", "cpu": 1500, "mem": 2000, "exige": {}, "tolera": []},
    {"nome": "treino", "cpu": 6000, "mem": 8000, "exige": {}, "tolera": ["gpu"]},
    {"nome": "gigante", "cpu": 9000, "mem": 1000, "exige": {}, "tolera": []},
]
def filtrar(p, n):
    if n["cpu"] < p["cpu"] or n["mem"] < p["mem"]: return False
    if any(n["rotulos"].get(k) != v for k, v in p["exige"].items()): return False
    return all(t in p["tolera"] for t in n["taints"])
def pontuar(p, n, total):   # menos alocado = pontua mais
    return round(((n["cpu"] - p["cpu"]) / total["cpu"] + (n["mem"] - p["mem"]) / total["mem"]) / 2 * 100, 1)
total = {k: {"cpu": v["cpu"], "mem": v["mem"]} for k, v in nos.items()}
for p in pods:
    viaveis = [k for k, n in nos.items() if filtrar(p, n)]
    if not viaveis:
        print(p["nome"], "-> Pendente (nenhum no passou no filtro)"); continue
    pts = {k: pontuar(p, nos[k], total[k]) for k in viaveis}
    melhor = max(pts, key=pts.get)
    nos[melhor]["cpu"] -= p["cpu"]; nos[melhor]["mem"] -= p["mem"]
    print(p["nome"], "-> viaveis", pts, "-> escolhido", melhor)

# saída real (executada aqui):
# web-1 -> viaveis {'no-a': 68.8, 'no-b': 37.5} -> escolhido no-a
# db-1 -> viaveis {'no-a': 18.8} -> escolhido no-a
# web-2 -> viaveis {'no-b': 37.5} -> escolhido no-b
# treino -> viaveis {'no-c': 37.5} -> escolhido no-c
# gigante -> Pendente (nenhum no passou no filtro)`
          ),
          sl(
            'Reservas, limites e diagnóstico',
            'Reserva (request) é o mínimo garantido, usado para decidir onde o Pod cabe; limite (limit) é o teto aplicado em tempo de execução por cgroups (veja a lição sobre namespaces e cgroups). Se somar reservas excede o nó, o Pod não cabe, mesmo com o nó ocioso: superdimensionar reservas desperdiça capacidade. Para diagnosticar um Pod pendente, leia o motivo registrado no evento (recursos insuficientes, rótulo, taint) e compare com os nós. Cuidado: eventos e logs não devem incluir dados pessoais.'
          ),
          sl(
            'Quando o plano de controle falha',
            'Se a API ficar indisponível, os Pods que já rodam continuam rodando (o kubelet de cada nó mantém o que sabe), mas ninguém consegue mudar nada: sem novas réplicas, sem reescalonamento de nós que caírem. Se o armazenamento de estado fica lento, tudo que depende da API fica lento. Por isso o plano de controle é replicado em várias zonas, o armazenamento tem backup testado e as credenciais de acesso à API têm privilégio mínimo e validade curta. Serviços gerenciados assumem parte disso, mas o RBAC e as configurações continuam sendo do cliente.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Por que apenas o servidor de API escreve no armazenamento de estado do cluster?', 'c', [
          'O armazenamento só aceita conexões vindas da internet pública',
          'Os nós não têm rede para falar com os demais componentes',
          'Concentra autenticação, autorização e validação em um só ponto',
          'Os controladores são proibidos de ler qualquer objeto'
        ], 'A API é a porta única que valida e autoriza antes de gravar. Os controladores leem objetos pela API e a exposição pública do armazenamento não faz parte do desenho.'),
        mcq('q2', 'O estado desejado é de 3 réplicas e o observado é de 2. O que faz um controlador?', 'b', [
          'Apaga o objeto de desejado e registra o observado como a nova verdade',
          'Cria a réplica que falta para aproximar o observado do desejado',
          'Espera o administrador confirmar manualmente a criação da réplica',
          'Reinicia todos os nós do cluster para recomeçar do zero'
        ], 'Reconciliar é agir para aproximar o observado do desejado. Alterar o desejado, exigir aprovação manual ou reiniciar nós não é o papel do laço.'),
        mcq('q3', 'Um Pod pede 9000 milinúcleos de CPU e o maior nó tem 8000 livres. O que acontece?', 'a', [
          'Fica Pendente, pois nenhum nó passa no filtro',
          'É escalonado no maior nó e o excesso de CPU é emprestado dos vizinhos',
          'É dividido automaticamente em dois Pods menores nos dois maiores nós',
          'É encerrado com erro e removido do cluster após alguns minutos'
        ], 'Sem nó viável após o filtro, o Pod aguarda como Pendente até haver capacidade. Não há empréstimo, divisão automática de um Pod nem remoção por isso.'),
        fill('q4', 'Complete com o nome do primeiro passo do escalonador, que descarta nós inviáveis.', `# passo 1: ___ (descarta nós sem recursos, rótulo ou tolerância)
# passo 2: pontuação (escolhe o melhor dos que sobraram)`, ['filtro', 'filtragem'], 'O filtro elimina nós inviáveis; só depois a pontuação escolhe.'),
        mcq('q5', 'Um nó usa só 20% da CPU real, mas os Pods já nele somam reservas de 100% da CPU do nó. Um novo Pod que reserva 500 milinúcleos vai para lá?', 'c', [
          'Sim, porque o escalonador mede o consumo real de CPU a cada segundo',
          'Sim, porque reservas são só sugestões e o limite é que decide',
          'Não, o escalonador soma reservas, não uso real, e o nó está cheio',
          'Depende do nome do nó, pois nós antigos aceitam mais Pods'
        ], 'O escalonador usa as reservas para decidir; com o nó 100% reservado, o novo Pod não passa no filtro, mesmo com CPU ociosa. Consumo real e nome do nó não entram nessa decisão.'),
        mcq('q6', 'O servidor de API fica indisponível por 10 minutos. O que se espera dos Pods que já estavam rodando?', 'd', [
          'São encerrados imediatamente, pois dependem da API para existir',
          'Passam a ser escalonados novamente em outros nós de forma automática',
          'Perdem os limites de memória e consomem os recursos do nó inteiro',
          'Continuam rodando, mas o cluster não consegue criar, mudar nem reescalonar nada nesse período'
        ], 'Os nós mantêm o que já executam, mas sem API não há mudanças. Encerrar, reescalonar ou perder limites não ocorre.'),
        mcq('q7', 'Um nó tem a marca (taint) gpu e um Pod comum, sem tolerância, é criado. O que o filtro faz?', 'b', [
          'Aceita o nó, porque marcas servem só para documentação',
          'Descarta o nó para esse Pod, salvo se ele tolerar a marca',
          'Aceita o nó, mas com a pontuação reduzida pela marca',
          'Descarta todos os nós do cluster até a marca ser removida'
        ], 'Taint repele Pods sem tolerância já no filtro. Não é documentação, não é só penalidade de pontuação e afeta apenas esse nó.'),
        fill('q8', 'Complete com a quantidade de Pods que o controlador precisa criar.', `desejado = 3
observado = 2
criar = desejado - observado   # criar = ___`, ['1'], '3 - 2 = 1: o controlador cria uma réplica.')
      ]
    },
    {
      id: 'cca-21-malha-de-servicos-e-politicas-de-trafego',
      title: 'Malha de serviços e políticas de tráfego',
      goal: 'Entender proxies laterais, TLS mútuo, divisão de tráfego, retentativas com orçamento e o custo de latência de uma malha de serviços.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'O problema que a malha resolve',
            'Em uma arquitetura de muitos serviços, cada um precisa de TLS, timeouts, retentativas, métricas e controle de acesso. Implementar isso em cada linguagem e equipe gera divergência. A malha de serviços move esses comportamentos para PROXIES LATERAIS (sidecars): um proxy ao lado de cada instância intercepta o tráfego. Os proxies formam o PLANO DE DADOS (carregam o tráfego); o PLANO DE CONTROLE distribui políticas e certificados a eles. Visão geral e comparações estão nos cursos de Modelos de Nuvem e de Containers; aqui o foco é cada política e seu custo.'
          ),
          sl(
            'TLS mútuo e identidade',
            'No TLS comum só o servidor prova quem é. No TLS MÚTUO (mTLS) os dois lados apresentam certificados, que carregam a identidade do serviço (não um endereço IP, que muda). Resultado: tráfego interno cifrado e autenticação de ambos. O plano de controle emite certificados de curta duração e os renova sozinho, o que reduz o dano de um vazamento. Erro comum: achar que mTLS basta. Ele prova QUEM chama; a AUTORIZAÇÃO (quem pode chamar qual serviço e qual ação) é uma política separada, que também precisa ser escrita, com negar por padrão.'
          ),
          sl(
            'Divisão de tráfego e roteamento',
            'A malha permite dividir tráfego por pesos: 90% para a versão atual e 10% para a nova (canário), ou rotear por cabeçalho (só testadores veem a versão nova). Ao observar métricas de erro da fração de 10%, decide-se ampliar ou reverter alterando um peso, sem reimplantar. O peso é uma probabilidade por requisição, então com poucas requisições a fração real oscila; confie em amostras maiores. Dados pessoais não devem ir em cabeçalhos de roteamento nem em rótulos de métricas.'
          ),
          sl(
            'Retentativas e limites',
            'Retentar mascara falhas transitórias, mas tem armadilhas. Amplificação: se o serviço está sobrecarregado e cada cliente tenta mais 3 vezes, a carga chega a 4 vezes, o que pode impedir a recuperação (tempestade de retentativas). Defesas: ORÇAMENTO de retentativas (por exemplo, no máximo 10% de requisições extras), timeouts, espera crescente entre tentativas e disjuntor (ejetar instâncias que falham). Só retente operações IDEMPOTENTES (repetir não muda o resultado); uma cobrança sem chave de idempotência pode ser repetida e duplicada.'
          ),
          sl(
            'Simulação: retentativas, orçamento e divisão',
            'Simulação didática em Python puro: o conceito é o mesmo, a malha real é muito mais complexa. Cada chamada falha com probabilidade 30% (independente, semente fixa). O código compara: sem retentativas; 3 retentativas livres; 3 retentativas com orçamento de 10% de requisições extras. Depois simula serviço fora do ar e a divisão 90/10. Por fim calcula o custo fixo de latência (valor fictício de 1,5 ms por proxy).',
            `import random
random.seed(11)
def chamada(p_falha): return random.random() > p_falha
def cenario(retentativas, orcamento=None, n=10000, p=0.30):
    ok = enviadas = 0
    extras_permitidos = None if orcamento is None else int(n * orcamento)
    extras = 0
    for _ in range(n):
        enviadas += 1
        if chamada(p): ok += 1; continue
        for _r in range(retentativas):
            if extras_permitidos is not None and extras >= extras_permitidos: break
            extras += 1; enviadas += 1
            if chamada(p): ok += 1; break
    print(f"retentativas={retentativas} orcamento={orcamento}: sucesso={ok/n:.1%} carga no servico={enviadas/n:.2f}x")
for p in (0.30,):
    cenario(0); cenario(3); cenario(3, 0.10)
print("--- servico totalmente fora (p_falha=1.0)")
cenario(3, None, 10000, 1.0); cenario(3, 0.10, 10000, 1.0)
print("--- divisao de trafego 90/10")
c = {"v1": 0, "v2": 0}
for _ in range(10000): c["v1" if random.random() < 0.9 else "v2"] += 1
print(c)
print("latencia: 2 saltos x 2 proxies x 1.5 ms (ficticio) =", 2*2*1.5, "ms a mais")

# saída real (executada aqui):
# retentativas=0 orcamento=None: sucesso=69.6% carga no servico=1.00x
# retentativas=3 orcamento=None: sucesso=99.2% carga no servico=1.43x
# retentativas=3 orcamento=0.1: sucesso=76.5% carga no servico=1.10x
# --- servico totalmente fora (p_falha=1.0)
# retentativas=3 orcamento=None: sucesso=0.0% carga no servico=4.00x
# retentativas=3 orcamento=0.1: sucesso=0.0% carga no servico=1.10x
# --- divisao de trafego 90/10
# {'v1': 9033, 'v2': 967}
# latencia: 2 saltos x 2 proxies x 1.5 ms (ficticio) = 6.0 ms a mais`
          ),
          sl(
            'Custo e quando vale a pena',
            'Uma malha não é grátis. Cada salto passa por dois proxies (saída e entrada), somando latência (aqui 2 saltos x 2 proxies x 1,5 ms = 6 ms; medidas reais variam por ambiente) e consumindo CPU e memória por instância. Também acrescenta complexidade operacional e uma nova superfície a proteger: o plano de controle emite as identidades, então precisa de privilégio mínimo e auditoria. Vale quando há muitos serviços e necessidade de mTLS, observabilidade e política uniformes; para poucos serviços, bibliotecas ou um balanceador costumam bastar.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que o TLS mútuo (mTLS) acrescenta em relação ao TLS comum entre serviços?', 'c', [
          'Só o servidor prova sua identidade, e o cliente permanece anônimo',
          'A autorização de quem pode chamar cada ação passa a ser automática',
          'Os dois lados provam a identidade com certificados, além da cifra',
          'O tráfego passa a ser dispensado de criptografia, pois ambos já se conhecem'
        ], 'No mTLS há autenticação recíproca. A autorização continua sendo política à parte, e a cifra segue valendo.'),
        mcq('q2', 'Um serviço está totalmente fora do ar e cada cliente faz 3 retentativas sem orçamento. Qual é o efeito sobre a carga no serviço?', 'a', [
          'A carga chega a cerca de 4 vezes a original, dificultando a recuperação',
          'A carga cai, pois as retentativas são descartadas pela malha',
          'A carga permanece igual, pois retentativas não geram novas requisições',
          'A carga cai pela metade, porque cada cliente reduz o ritmo após uma falha'
        ], 'Cada requisição original vira 4 tentativas quando tudo falha (1 + 3), como mostrou a simulação com 4,00x. As demais opções contradizem a amplificação.'),
        mcq('q3', 'Cada chamada passa por 2 proxies, e cada proxy acrescenta 1,5 ms. Uma cadeia de 3 chamadas, uma após a outra, acrescenta quanto de latência fixa no total?', 'b', [
          '3 ms',
          '9 ms',
          '4,5 ms',
          '6 ms'
        ], '3 saltos x 2 proxies x 1,5 ms = 9 ms. 3 ms conta um proxy por salto; 4,5 ms conta só um por salto com 1,5; 6 ms é o valor de 2 saltos.'),
        fill('q4', 'Complete com o peso restante da divisão de tráfego.', `pesos = {"v1": 90, "v2": ___}   # soma 100`, ['10'], 'Os pesos somam 100: 100 - 90 = 10.'),
        mcq('q5', 'Uma equipe quer que a malha retente pedidos de cobrança (criar pagamento) quando houver erro. O que deve considerar primeiro?', 'd', [
          'Se o proxy lateral está na mesma versão do serviço de pagamento',
          'Se o peso da divisão de tráfego soma exatamente 100 por cento',
          'Se o certificado do serviço foi emitido por um endereço IP fixo',
          'Se a operação é idempotente, para não cobrar em dobro'
        ], 'Retentar uma operação não idempotente pode duplicar o efeito. Versão do proxy, soma de pesos e IP do certificado não tratam esse risco.'),
        mcq('q6', 'Na simulação, com 30% de falha, 3 retentativas livres elevaram o sucesso a 99,2% e a carga a 1,43x; com orçamento de 10%, 76,5% e 1,10x. Como interpretar?', 'b', [
          'O orçamento é melhor em tudo, pois reduz a carga e eleva o sucesso',
          'Menos carga extra, porém menos sucesso recuperado: é um trade-off',
          'O orçamento só funciona quando o serviço está totalmente fora do ar',
          'As retentativas livres são erradas porque aumentam a carga'
        ], 'Os números mostram o trade-off: menos carga extra, menos sucesso recuperado. O orçamento não elevou o sucesso, vale também em falhas parciais, e retentativas livres podem ser aceitáveis com falhas pequenas e transitórias.'),
        mcq('q7', 'Os serviços A e B usam mTLS na malha. A política não define regras de autorização. O que está faltando?', 'c', [
          'Mais um certificado em cada instância, para dobrar a criptografia do tráfego',
          'Desligar a rotação de certificados para evitar quedas na malha',
          'Regras que definam quais identidades podem chamar quais serviços e ações, negando o restante',
          'Mover os dois serviços para o mesmo nó, eliminando a necessidade de política'
        ], 'mTLS autentica, mas quem decide o que cada identidade pode fazer é a política de autorização. Mais certificados, parar a rotação ou colocar no mesmo nó não resolvem isso.'),
        fill('q8', 'Complete com o nome do proxy que roda ao lado de cada instância de serviço em uma malha.', `# proxy ao lado de cada instância = ___ (proxy lateral)`, ['sidecar', 'proxy lateral'], 'O sidecar é o proxy lateral que forma o plano de dados da malha.')
      ]
    },
    {
      id: 'cca-22-cqrs-e-event-sourcing',
      title: 'CQRS e event sourcing',
      goal: 'Separar escrita e leitura, usar um log de eventos como fonte da verdade, derivar projeções e reconstruí-las, entendendo custos e cuidados com dados pessoais.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'CQRS: dois modelos para dois usos',
            'CQRS (Command Query Responsibility Segregation) separa o modelo que ESCREVE do que LÊ. Um COMANDO (sacar, fazer pedido) passa pelas regras de negócio e muda o estado; uma CONSULTA só lê, de uma estrutura moldada para ser rápida (tabela desnormalizada, índice de busca, cache). A motivação é que escrita e leitura costumam ter cargas e formatos diferentes: muitas leituras de formatos variados contra poucas escritas que precisam validar regras. O custo: os dois lados passam a ser atualizados em momentos diferentes, e a leitura pode estar atrasada em relação à escrita (consistência eventual).'
          ),
          sl(
            'Event sourcing: guardar fatos, não o estado',
            'No event sourcing, em vez de guardar o saldo atual, guarda-se a sequência de EVENTOS imutáveis que aconteceram (Depositado 100, Sacado 30, Depositado 10). O log só recebe acréscimos; o estado atual é calculado percorrendo os eventos (uma dobra: começa em zero e aplica cada evento). O log é a FONTE DA VERDADE: tudo mais é derivado e descartável. Ganhos: auditoria completa, viagem no tempo (estado em qualquer ponto) e reconstrução. Custos: consultas diretas ao log são ruins, a forma dos eventos precisa evoluir com cuidado (versionar) e o log cresce.'
          ),
          sl(
            'Projeções: as visões de leitura',
            'Uma PROJEÇÃO é um consumidor que lê eventos em ordem e mantém uma visão derivada (por exemplo, saldo por conta). Deve ser idempotente (reaplicar o mesmo evento não corrompe) e lembrar até qual evento já processou. Como roda depois da escrita, há atraso: o usuário grava e a tela ainda mostra o valor antigo. Soluções: ler a própria escrita (consultar a versão mínima do evento gravado) ou mostrar o resultado otimista na interface. Se uma projeção ficar errada, descarta-se e reconstrói-se do zero reaplicando o log: é um dos grandes benefícios.'
          ),
          sl(
            'Simulação: log, projeção, viagem no tempo e snapshot',
            'Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. O código mantém uma lista de eventos (contas fictícias), valida o comando de saque lendo o estado derivado, projeta o saldo, volta no tempo até o evento 2 e usa um snapshot (estado salvo após o evento 3) mais os eventos restantes. Repare que o saque de 80 de beto, com saldo 50, é rejeitado e NÃO vira evento: só fatos que aconteceram entram no log.',
            `eventos = []
def registrar(tipo, conta, valor=0): eventos.append({"seq": len(eventos)+1, "tipo": tipo, "conta": conta, "valor": valor})
def comando_sacar(conta, valor):
    if saldo_de(conta) < valor: raise ValueError("saldo insuficiente")
    registrar("Sacado", conta, valor)
def saldo_de(conta):
    s = 0
    for e in eventos:
        if e["conta"] == conta:
            s += e["valor"] if e["tipo"] == "Depositado" else -e["valor"] if e["tipo"] == "Sacado" else 0
    return s
registrar("Depositado", "ana", 100); registrar("Depositado", "beto", 50)
comando_sacar("ana", 30); registrar("Depositado", "ana", 10)
try: comando_sacar("beto", 80)
except ValueError as e: print("rejeitado:", e)
def projetar(evs, ate=None):
    visao = {}
    for e in evs:
        if ate and e["seq"] > ate: break
        visao.setdefault(e["conta"], 0)
        visao[e["conta"]] += e["valor"] if e["tipo"] == "Depositado" else -e["valor"]
    return visao
print("log:", [(e["seq"], e["tipo"], e["conta"], e["valor"]) for e in eventos])
print("leitura atual:", projetar(eventos))
print("viagem no tempo (seq<=2):", projetar(eventos, 2))
print("reconstruida do zero:", projetar(eventos) == projetar(eventos))
snap = projetar(eventos[:3]); resto = eventos[3:]
refeito = dict(snap)
for e in resto:
    refeito[e["conta"]] = refeito.get(e["conta"], 0) + (e["valor"] if e["tipo"] == "Depositado" else -e["valor"])
print("snapshot + resto:", refeito)

# saída real (executada aqui):
# rejeitado: saldo insuficiente
# log: [(1, 'Depositado', 'ana', 100), (2, 'Depositado', 'beto', 50), (3, 'Sacado', 'ana', 30), (4, 'Depositado', 'ana', 10)]
# leitura atual: {'ana': 80, 'beto': 50}
# viagem no tempo (seq<=2): {'ana': 100, 'beto': 50}
# reconstruida do zero: True
# snapshot + resto: {'ana': 80, 'beto': 50}`
          ),
          sl(
            'Snapshots, versionamento e ordem',
            'Percorrer milhões de eventos a cada leitura é inviável, então se salvam SNAPSHOTS periódicos (estado até um evento) e aplica-se só o que veio depois. Eventos antigos continuam existindo com formato antigo: ao mudar o esquema, crie uma nova versão e converta na leitura. A ordem importa dentro de um mesmo agregado (a mesma conta), e é garantida por um número de sequência; entre agregados diferentes normalmente não se exige ordem global. Pontos de falha: projeção travada (atraso crescente), evento duplicado (exige idempotência) e perda de snapshot (apenas lentidão, pois o log basta).'
          ),
          sl(
            'Privacidade e quando não usar',
            'Log imutável combina mal com o direito de eliminar dados pessoais (LGPD, em visão geral; consulte orientação jurídica). Boas práticas: minimize o dado pessoal nos eventos, use um identificador pseudônimo no lugar de nome ou documento e guarde o dado pessoal em armazenamento à parte, com referência. Uma técnica usada é cifrar o dado pessoal de cada pessoa com uma chave própria e descartar a chave para tornar o dado ilegível; ela exige cuidado de projeto. Para um cadastro simples (criar, ler, atualizar), o CRUD comum é mais simples: CQRS e event sourcing trazem complexidade que só se paga com histórico e auditoria relevantes.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a ideia central do CQRS?', 'a', [
          'Usar modelos separados para comandos que alteram e consultas que leem',
          'Guardar todos os dados em um único arquivo, para que leitura e escrita não divirjam',
          'Substituir o banco de dados por um log que não aceita consultas',
          'Replicar cada escrita em todas as regiões antes de responder ao usuário'
        ], 'CQRS separa as responsabilidades de escrita e leitura. Arquivo único, log sem consulta e replicação global síncrona não definem o padrão.'),
        mcq('q2', 'Em um log de eventos da conta de ana (Depositado 100, Sacado 30, Depositado 10), qual é o saldo obtido ao percorrer os eventos?', 'd', [
          '100',
          '140',
          '110',
          '80'
        ], '100 - 30 + 10 = 80. 100 ignora os demais eventos; 140 soma o saque; 110 ignora o saque posterior ao primeiro depósito.'),
        mcq('q3', 'Uma projeção de saldos ficou incorreta por um defeito já corrigido no código. Qual é a ação adequada em um sistema com event sourcing?', 'a', [
          'Descartar a projeção e reconstruí-la reaplicando os eventos do log',
          'Editar manualmente os eventos incorretos do log até que a projeção volte a bater',
          'Apagar o log e reconstruir a partir da projeção, que representa o estado atual',
          'Desativar a validação dos comandos até a próxima janela de manutenção'
        ], 'O log é a fonte da verdade e a projeção é derivada: reconstruí-la é o caminho natural. Editar o log quebra a imutabilidade e inverter a relação perde a verdade.'),
        fill('q4', 'Complete com o termo da frase: no event sourcing, o log de eventos é a fonte da ___.', `# no event sourcing, o log de eventos é a fonte da ___`, ['verdade'], 'O log é a fonte da verdade; as visões e projeções são derivadas e descartáveis.'),
        mcq('q5', 'Um usuário envia uma alteração e, ao recarregar a página, ainda vê o valor antigo; segundos depois o valor novo aparece. Qual é a causa mais provável?', 'c', [
          'O evento foi gravado duas vezes e a projeção descartou ambas as cópias',
          'O log de eventos está corrompido e precisa ser reconstruído a partir da tela',
          'A projeção ainda não processou o evento: consistência eventual',
          'O comando foi rejeitado e a interface mostra um erro que foi ocultado'
        ], 'A projeção roda depois da escrita e pode atrasar. Eventos duplicados descartados, log corrompido ou comando rejeitado produziriam outros sintomas.'),
        mcq('q6', 'Eventos de um sistema contêm nome completo e documento de clientes em texto aberto, e o log não pode ser editado. Qual é o melhor ajuste de projeto?', 'd', [
          'Manter tudo no evento, pois um log imutável nunca está sujeito à lei de proteção de dados',
          'Registrar também o dado pessoal em logs de depuração, para facilitar o suporte',
          'Reescrever os eventos antigos em lote toda vez que alguém pedir eliminação',
          'Colocar nos eventos só um identificador pseudônimo e guardar o dado pessoal à parte, com referência'
        ], 'Minimização e separação tornam possível atender pedidos de eliminação sem alterar o log. Ignorar a lei, ampliar o registro e reescrever o log são errados.'),
        mcq('q7', 'Para que servem os snapshots em um sistema com event sourcing?', 'b', [
          'Substituir o log, que pode ser apagado após o primeiro snapshot',
          'Evitar reler o log inteiro a cada reconstrução',
          'Garantir a ordem global entre todos os agregados do sistema',
          'Cifrar os eventos antigos para que não possam mais ser lidos'
        ], 'Snapshot é otimização de leitura: o log continua sendo a verdade. Não substitui o log, não gera ordem global e não cifra.'),
        fill('q8', 'Complete com o saldo final obtido pela soma dos eventos.', `eventos = [100, -30, 10]
print(sum(eventos))   # saída: ___`, ['80'], '100 - 30 + 10 = 80.')
      ]
    },
    {
      id: 'cca-23-streaming-e-semanticas-de-entrega',
      title: 'Streaming e semânticas de entrega',
      goal: 'Distinguir no máximo uma vez, ao menos uma vez e exatamente uma vez na prática, e usar idempotência, deduplicação e transações para obter efeitos corretos.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'O problema: a rede perde mensagens e confirmações',
            'Um produtor envia uma mensagem a um consumidor por uma rede que pode perder pacotes. Se não recebe a confirmação (ack), o produtor não sabe se foi a mensagem ou a confirmação que se perdeu. Sua escolha define a semântica de entrega. Isso vale para filas, tópicos de streaming e chamadas entre serviços. Mecanismos de filas já apareceram em cursos anteriores; aqui vemos as garantias e como construir efeitos corretos sobre elas.'
          ),
          sl(
            'No máximo uma vez e ao menos uma vez',
            'NO MÁXIMO UMA VEZ: o produtor envia e não reenvia (ou o consumidor confirma antes de processar). Se algo falhar, a mensagem se perde, mas nunca se duplica. Serve para dados descartáveis (leituras de sensor, métricas aproximadas). AO MENOS UMA VEZ: o produtor reenvia até receber ack (ou o consumidor confirma depois de processar). Nada se perde, mas pode haver duplicatas: se o ack se perde, a mensagem chega duas vezes. É o padrão mais usado, e exige que o consumidor lide com repetições.'
          ),
          sl(
            'Exatamente uma vez: o que é possível na prática',
            'Em um canal que pode falhar, entrega exatamente uma vez não existe como propriedade da rede. O que se obtém é EFEITO exatamente uma vez, combinando ao menos uma vez com idempotência: processar duas vezes a mesma mensagem tem o mesmo resultado que processar uma. Técnicas: chave de idempotência (identificador único da mensagem) com um registro durável dos identificadores já vistos; operações naturalmente idempotentes (definir valor em vez de somar); ou transações que gravam o efeito e a posição de leitura (offset) de forma atômica, de modo que ambos acontecem ou nenhum. Isso vale dentro do sistema; efeitos externos (e-mail enviado) não se desfazem.'
          ),
          sl(
            'Simulação: perdas, duplicatas e deduplicação',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. São 1000 mensagens e uma rede que perde 30% das mensagens e 30% das confirmações (semente fixa). Três estratégias: sem reenvio; reenvio até ack (até 10 tentativas); reenvio com deduplicação por identificador no consumidor. As colunas mostram efeitos totais, mensagens únicas, perdidas e duplicadas. Os números variam com a semente.',
            `import random
def rodar(modo, perda=0.3, n=1000, seed=5):
    random.seed(seed)
    processadas, vistos, entregues_ao_consumidor = [], set(), 0
    for msg in range(n):
        tentativas = 0
        while True:
            tentativas += 1
            chegou = random.random() > perda          # mensagem chegou ao consumidor?
            if chegou:
                entregues_ao_consumidor += 1
                if modo == "dedup":
                    if msg not in vistos: vistos.add(msg); processadas.append(msg)
                else: processadas.append(msg)
            ack_ok = chegou and random.random() > perda   # ack voltou ao produtor?
            if modo == "no-max-uma": break                 # nao reenvia
            if ack_ok or tentativas >= 10: break           # reenvia ate receber ack
    unicas = len(set(processadas))
    print(f"{modo:12s} efeitos={len(processadas):5d} unicas={unicas:5d} perdidas={n-unicas:4d} duplicadas={len(processadas)-unicas:4d}")
rodar("no-max-uma"); rodar("ao-menos-uma"); rodar("dedup")

# saída real (executada aqui):
# no-max-uma   efeitos=  681 unicas=  681 perdidas= 319 duplicadas=   0
# ao-menos-uma efeitos= 1413 unicas= 1000 perdidas=   0 duplicadas= 413
# dedup        efeitos= 1000 unicas= 1000 perdidas=   0 duplicadas=   0`
          ),
          sl(
            'Detalhes que causam incidentes',
            'A ordem do ack decide a semântica: confirmar antes de processar e travar perde a mensagem; confirmar depois e travar a reprocessa. O registro de identificadores vistos não pode crescer para sempre: costuma-se guardar por uma janela de tempo (TTL); se um duplicado chegar depois da janela, será processado de novo, então a janela deve ser maior que o maior atraso de reenvio. Mensagens venenosas (que sempre falham) travam o consumidor: use um limite de tentativas e uma fila de mensagens mortas, para análise. Não coloque dados pessoais desnecessários no corpo das mensagens nem nos logs.'
          ),
          sl(
            'Como escolher',
            'Pergunte o que custa perder e o que custa duplicar. Medição aproximada de visitas: no máximo uma vez basta. Registro de pagamento, estoque, notificação que não pode sumir: ao menos uma vez com consumidor idempotente. Quando o fluxo envolve vários passos e serviços, combine com a ideia de sagas, vista em lição anterior. E teste a falha: derrube o consumidor no meio do processamento, em ambiente de teste, e confira se o resultado final está correto.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Por que a perda de uma confirmação (ack) gera duplicatas em um esquema de ao menos uma vez?', 'a', [
          'O produtor não sabe se a mensagem chegou, reenvia, e o consumidor a recebe de novo',
          'O consumidor reenvia a mensagem ao produtor para confirmar o recebimento anterior',
          'A fila duplica automaticamente toda mensagem que passa de um segundo na rede',
          'O ack perdido faz o consumidor apagar a mensagem original e pedir outra'
        ], 'Sem ack, o produtor reenvia por segurança, e a primeira entrega pode ter acontecido. Os outros mecanismos não existem no esquema descrito.'),
        mcq('q2', 'Um consumidor confirma a mensagem ANTES de processá-la e trava no meio do processamento. Qual semântica isso produz?', 'c', [
          'Ao menos uma vez, pois a mensagem será reenviada depois da confirmação',
          'Exatamente uma vez, pois o ack garante que houve um único processamento',
          'No máximo uma vez: a mensagem já foi confirmada e não volta',
          'Nenhuma semântica, pois o ack só é relevante para o produtor'
        ], 'Com ack antecipado, a falha perde a mensagem: no máximo uma vez. Ao menos uma vez exige confirmar depois, e o ack sozinho não garante efeito único.'),
        mcq('q3', 'Na simulação com 30% de perda, 1000 mensagens: sem reenvio houve 319 perdidas; com reenvio houve 413 duplicadas; com deduplicação, 0 e 0. Para registrar pagamentos fictícios, qual estratégia escolher?', 'b', [
          'Sem reenvio, pois evita duplicatas mesmo com 319 perdas em cada mil',
          'Reenvio até ack com deduplicação por identificador, sem perda nem duplicata',
          'Reenvio sem deduplicação, pois 413 duplicatas são aceitáveis em dinheiro',
          'Qualquer uma delas, já que a rede perde mensagens de qualquer forma'
        ], 'Pagamentos não toleram perda nem duplicação; reenvio mais deduplicação alcança efeito único. As outras opções aceitam perdas ou duplicatas.'),
        fill('q4', 'Complete com a palavra que fecha a expressão "ao menos uma vez + deduplicação = efeito ___ uma vez".', `# ao menos uma vez + deduplicação = efeito ___ uma vez`, ['exatamente'], 'A combinação com idempotência produz efeito exatamente uma vez.'),
        mcq('q5', 'Um consumidor guarda ids vistos por 10 minutos, mas o produtor pode reenviar uma mensagem até 30 minutos depois. O que pode ocorrer?', 'd', [
          'O consumidor rejeita todas as mensagens por considerar o produtor inválido',
          'A janela maior de 30 minutos deixa de guardar ids e reduz a memória usada',
          'O ack passa a ser enviado duas vezes, e o produtor para de reenviar',
          'Um reenvio tardio passa pela janela expirada e é processado de novo'
        ], 'Se a janela é menor que o atraso máximo de reenvio, o duplicado tardio não é reconhecido. As demais consequências não decorrem disso.'),
        mcq('q6', 'Um consumidor envia e-mails de aviso e roda em ao menos uma vez. Qual medida reduz e-mails duplicados?', 'd', [
          'Enviar o e-mail duas vezes, para garantir que um deles chegue',
          'Desativar o ack e deixar a fila reenviar sem limite',
          'Esperar que o provedor de e-mail desfaça o envio duplicado',
          'Registrar de forma durável o id enviado e checar antes'
        ], 'O registro prévio é a deduplicação do efeito. Enviar em dobro e reenvio ilimitado agravam; e-mail enviado não se desfaz.'),
        mcq('q7', 'Como uma transação que grava o efeito e o offset de leitura juntos protege o processamento?', 'c', [
          'Impede que a rede perca pacotes entre produtor e consumidor',
          'Elimina a necessidade de qualquer identificador nas mensagens',
          'Efeito e offset gravados juntos, ou nenhum dos dois',
          'Garante exatamente uma entrega física do pacote na rede'
        ], 'A atomicidade entre efeito e offset evita duplicar ou saltar dentro do sistema. A transação não altera a rede nem garante entrega física única.'),
        fill('q8', 'Complete com o nome do conjunto que o consumidor consulta para descobrir duplicatas.', `vistos = set()
if id_msg not in ___:
    processar(id_msg)
    vistos.add(id_msg)`, ['vistos'], 'A estrutura `vistos` guarda os identificadores já processados, evitando repetir o efeito.')
      ]
    },
    {
      id: 'cca-24-falhas-parciais-e-engenharia-do-caos',
      title: 'Falhas parciais e engenharia do caos',
      goal: 'Reconhecer que lentidão também é falha, entender como uma dependência lenta esgota recursos e planejar experimentos controlados e autorizados.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Falhas parciais: nem tudo ou nada',
            'Falha total (um serviço fora do ar) é a mais fácil de detectar. Em sistemas distribuídos, o comum é a falha PARCIAL: uma réplica ruim entre três, uma zona degradada, uma rede que perde 2% dos pacotes, um disco lento. O sistema continua respondendo, só que pior e de forma irregular, e os mecanismos de saúde simples ("está de pé?") não detectam. Diagnóstico difícil porque parte das requisições funciona normalmente. O curso de Modelos de Nuvem avançado trata engenharia do caos em visão geral; aqui o foco é o mecanismo e o método.'
          ),
          sl(
            'Lentidão é falha',
            'Uma dependência lenta pode ser pior que uma morta: uma morta falha rápido (erro imediato), uma lenta segura recursos. Cada requisição presa ocupa uma thread, uma conexão, memória. Com o tempo, todos os trabalhadores do serviço chamador ficam esperando a dependência lenta, e ele mesmo para de responder, mesmo que a maior parte do seu trabalho não dependa dela. A falha se propaga em cascata para quem chama o chamador. Defesas: TIMEOUTS curtos, limites de concorrência por dependência (compartimentos, ou bulkheads), disjuntores, contrapressão e alternativas degradadas (fallbacks).'
          ),
          sl(
            'O método da engenharia do caos',
            'Engenharia do caos é testar a resiliência com experimentos, não com esperança. Passos: 1) definir o ESTADO ESTÁVEL por uma métrica de negócio (pedidos concluídos por minuto, taxa de erro). 2) Formular uma HIPÓTESE ("se uma réplica ficar lenta, a taxa de erro continua abaixo de 1%"). 3) Injetar a falha de forma controlada, limitando o RAIO DE EXPLOSÃO (uma instância, um percentual pequeno do tráfego). 4) Ter critério de INTERRUPÇÃO automática. 5) Comparar, aprender e corrigir. Se a hipótese falha, o experimento foi um sucesso: achou um ponto fraco antes dos usuários.'
          ),
          sl(
            'Autorização, ética e segurança',
            'Experimentos só em sistemas que sua equipe possui e foi AUTORIZADA a testar, com janela combinada, comunicação a quem opera e responsável pela interrupção. Nunca injete falhas em serviços de terceiros nem em ambientes de outros times sem acordo. Prefira começar em ambiente de teste com dados fictícios; em produção, só com raio pequeno, observabilidade pronta e plano de reversão. Ferramentas de injeção de falha têm permissões amplas: restrinja quem pode usá-las e audite o uso, sem registrar dados pessoais.'
          ),
          sl(
            'Simulação: uma réplica lenta esgota os trabalhadores',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. O serviço tem 10 trabalhadores e recebe 5 requisições por tick. Cada requisição vai a uma de 3 réplicas da dependência; a réplica 0 está lenta (30 ticks contra 1 das saudáveis). Sem timeout, os trabalhadores ficam presos. Com timeout de 3 ticks, eles são liberados, mas as chamadas à réplica lenta expiram. Semente fixa; unidades são fictícias.',
            `import random
random.seed(4)
def rodar(timeout, trabalhadores=10, ticks=300, chegadas=5):
    livres_em = [0] * trabalhadores   # tick em que cada trabalhador volta a ficar livre
    ok = rejeitadas = expiradas = 0
    for t in range(ticks):
        for _ in range(chegadas):
            replica = random.randrange(3)          # 3 replicas da dependencia; a 0 esta lenta
            dur = 30 if replica == 0 else 1
            livre = [i for i, f in enumerate(livres_em) if f <= t]
            if not livre:
                rejeitadas += 1; continue
            if timeout and dur > timeout:
                livres_em[livre[0]] = t + timeout; expiradas += 1
            else:
                livres_em[livre[0]] = t + dur; ok += 1
    print(f"timeout={timeout!s:4s}: ok={ok:4d} expiradas={expiradas:3d} rejeitadas={rejeitadas:4d} de {ticks*chegadas}")
rodar(None); rodar(3)

# saída real (executada aqui):
# timeout=None: ok= 240 expiradas=  0 rejeitadas=1260 de 1500
# timeout=3   : ok=1005 expiradas=470 rejeitadas=  25 de 1500`
          ),
          sl(
            'Lendo o resultado e fechando o ciclo',
            'Sem timeout, o serviço atendeu 240 de 1500 e rejeitou 1260: uma só réplica ruim derrubou quase tudo. Com timeout, atendeu 1005 e 470 chamadas expiraram: o timeout protege o serviço, mas as chamadas à réplica lenta ainda falham. A melhoria seguinte é tentar OUTRA réplica após o timeout (com orçamento de retentativas, para não amplificar carga) e retirar a lenta do balanceamento. Registre o aprendizado, corrija, e repita o experimento para confirmar. Dias de simulação (game days) treinam a equipe para responder.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Por que falhas parciais costumam ser mais difíceis de diagnosticar que falhas totais?', 'b', [
          'Exibem um erro idêntico, o que confunde os sistemas de alerta',
          'Parte das requisições funciona normalmente, e verificações simples de saúde não percebem o problema',
          'Ocorrem dentro de datacenters, onde não há acesso às métricas',
          'Nunca afetam usuários e por isso não deixam rastros nos registros'
        ], 'O funcionamento irregular esconde a falha de checagens binárias. Erro idêntico, ausência de métricas e ausência de impacto não descrevem o fenômeno.'),
        mcq('q2', 'Uma dependência lenta, sem timeout, pode derrubar o serviço que a chama porque:', 'a', [
          'As requisições presas ocupam threads e conexões até esgotar os trabalhadores',
          'Ela envia erros para todos os clientes, e o chamador desliga por segurança',
          'O balanceador remove o chamador do grupo assim que a primeira chamada demora',
          'A lentidão copia os dados da dependência para dentro do chamador'
        ], 'O esgotamento de recursos por espera é o mecanismo. Os demais efeitos não existem.'),
        mcq('q3', 'Qual conjunto descreve um experimento de caos bem desenhado?', 'c', [
          'Desligar um serviço crítico em produção sem avisar, para surpreender a equipe',
          'Aplicar a falha em todo o tráfego, para observar o pior caso logo de início',
          'Estado estável medido, hipótese, raio pequeno e critério de interrupção',
          'Executar o teste sem métricas, e confiar na percepção dos usuários'
        ], 'O experimento controlado tem linha de base, hipótese, limite de impacto e saída de emergência. As outras opções são imprudentes.'),
        fill('q4', 'Complete com a expressão que designa o alcance máximo do impacto de um experimento (resposta: uma palavra, sem acento).', `# limitar o raio de ___ do experimento a uma instância`, ['explosao', 'explosão'], 'Raio de explosão é a extensão do impacto que o experimento pode causar.'),
        mcq('q5', 'Na simulação, o timeout elevou o atendimento de 240 para 1005 de 1500, mas 470 chamadas expiraram. Qual é o melhor próximo passo?', 'b', [
          'Remover o timeout, pois ele causou as 470 expirações',
          'Tentar outra réplica após o timeout, com orçamento de retentativas, e tirar a réplica lenta do balanceamento',
          'Aumentar o timeout para 30 ticks, de modo que nada expire',
          'Dobrar os trabalhadores para continuar com o mesmo timeout de 3'
        ], 'O timeout protegeu o serviço, e o próximo ganho vem de desviar da réplica ruim. Remover o timeout reproduz o colapso; timeout maior prende os trabalhadores; mais trabalhadores apenas adiam o esgotamento.'),
        mcq('q6', 'Uma equipe quer injetar latência em um serviço de um parceiro para ver como seu sistema reage. Qual é a conduta adequada?', 'a', [
          'Não fazer; simular a lentidão em ambiente próprio',
          'Fazer em horário de baixa carga, pois o impacto será pequeno',
          'Fazer só se o parceiro não tiver monitoramento ativo',
          'Fazer com dados reais, para obter resultados mais fiéis'
        ], 'Só se testa o que se possui ou se foi autorizado a testar. O horário, a falta de monitoramento e o uso de dados reais não substituem autorização.'),
        mcq('q7', 'O que são compartimentos (bulkheads) em uma arquitetura resiliente?', 'd', [
          'Cópias do serviço em outra região para uso em desastres',
          'Regras do balanceador que escolhem a réplica mais barata',
          'Rotinas que apagam os logs antigos quando o disco enche',
          'Limites de recursos separados por dependência'
        ], 'Bulkheads isolam os pools de cada dependência. Cópias em outra região, regras de custo e limpeza de logs são outros assuntos.'),
        fill('q8', 'Complete: se 1 de 3 réplicas está lenta, a fração das requisições afetadas é 1/___.', `# 1 de 3 réplicas lenta: fração afetada = 1/___`, ['3'], 'Com 3 réplicas e uma lenta, 1/3 das requisições (distribuídas uniformemente) vai para ela.')
      ]
    },
    {
      id: 'cca-45-arquitetura-celular-e-isolamento-de-falhas',
      title: 'Arquitetura celular e isolamento de falhas',
      goal: 'Dividir um serviço em células independentes para limitar o raio de impacto, rotear clientes para células, usar bulkheads, reconhecer falhas correlacionadas e pesar o custo da duplicação, com simulação executada.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Raio de impacto e falhas correlacionadas',
            'RAIO DE IMPACTO (blast radius) é a parcela de clientes ou funções afetada quando algo dá errado. Réplicas em várias zonas, como em «Alta disponibilidade multi-zona», protegem contra falhas de infraestrutura que ocorrem de forma independente (uma zona cai). Mas existem falhas CORRELACIONADAS: atingem muitas réplicas pelo mesmo motivo, porque elas compartilham algo. Exemplos: o mesmo código com um defeito instalado em todas as réplicas; o mesmo banco ou a mesma fila usados por todas; uma configuração publicada em todos os lugares; um cliente que gera tráfego enorme e consome o conjunto comum de servidores. Nesses casos, ter 30 réplicas não ajuda, pois as 30 falham juntas. A «Falhas parciais e engenharia do caos» mostrou como provocar e observar falhas; esta lição mostra como projetar para que cada falha afete só uma fatia do sistema.'
          ),
          sl(
            'Células: cópias independentes do serviço inteiro',
            'Uma CÉLULA é uma instância completa e independente do serviço (computação, filas, banco, caches) que atende apenas um SUBCONJUNTO de clientes. Células não compartilham estado e não dependem umas das outras para atender um pedido. Cada célula tem um tamanho máximo fixo e conhecido, de modo que se escala adicionando células, e não aumentando indefinidamente uma só; isso torna o comportamento previsível e testável (testa-se a célula no seu limite). Se uma célula falha, só os clientes dela são afetados: com 20 células iguais, uma falha atinge cerca de 5% dos clientes. A célula é o mesmo princípio do BULKHEAD (antepara de navio, compartimentos estanques que impedem a água de um alagar todo o navio), aplicado ao sistema inteiro. Bulkheads também existem dentro de um serviço: pools de conexão ou de threads separados por cliente ou por tipo de operação, para que um tipo sobrecarregado não consuma todos os recursos. Diferença para o particionamento de dados: partições dividem só os dados; a célula divide toda a pilha.'
          ),
          sl(
            'Roteamento: levar cada cliente à sua célula',
            'Alguém precisa decidir para qual célula vai cada cliente. A camada de ROTEAMENTO consulta o identificador do cliente e encaminha o pedido: por uma tabela explícita (cliente → célula) ou por uma função de hash do identificador. O mapeamento deve ser ESTÁVEL: o cliente fica na mesma célula, porque seus dados moram lá, e mudá-lo exige migração. Hash simples (resto da divisão pelo número de células) reorganiza quase todos os clientes quando se adiciona uma célula; por isso, na prática, usa-se uma tabela explícita ou hashing consistente, visto em «Balanceamento avançado e hashing consistente». A tabela também permite mover um cliente barulhento para uma célula própria, ou um cliente muito grande para uma célula dedicada. O roteador é, ele próprio, um ponto comum a todos os clientes, e por isso deve ser a parte MAIS SIMPLES e robusta do desenho: pouca lógica, quase sem estado, bem testada, ou o benefício do isolamento se perde. Erro comum: colocar regras de negócio no roteador.'
          ),
          sl(
            'Custos e limites das células',
            'Isolamento custa. (1) DUPLICAÇÃO: cada célula tem sua capacidade mínima e sua margem de sobra, então o total reservado é maior do que em um grande conjunto compartilhado, que dilui a sobra entre todos; há menos economia de escala. (2) Mais componentes para operar, monitorar e implantar: implanta-se célula por célula, o que é uma vantagem de segurança e um custo de trabalho. (3) Clientes maiores do que o limite de uma célula exigem tratamento especial. (4) O que continua COMPARTILHADO globalmente (identidade, roteador, plano de controle, um banco comum) segue sendo um ponto de falha correlacionada; o desenho só vale se esses pontos forem mínimos, simples e com muita proteção. (5) Células por região ou jurisdição ajudam a manter dados pessoais na localização exigida e facilitam a eliminação de dados de um cliente, em linha com princípios da LGPD vistos em visão geral (não substitui orientação jurídica).'
          ),
          sl(
            'Simulação executada: arquitetura única contra celular',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Há 600 clientes fictícios, cada um com demanda 1, e uma capacidade total de 700 unidades por segundo. O cliente cliente-007 passa a gerar demanda 5000. No modelo ÚNICO, todos dividem a capacidade proporcionalmente à demanda. No modelo CELULAR, 6 células de capacidade 700/6 cada; o cliente vai para a célula dada por um hash (SHA-256 do identificador) módulo 6. Um cliente é considerado bem atendido se recebe pelo menos 99% da sua demanda. Depois, simula-se uma versão defeituosa implantada, primeiro, só na primeira célula. A saída é determinística (o hash é fixo).',
            `# Simulação didática: arquitetura única x celular
import hashlib

CLIENTES = 600
CAPACIDADE_TOTAL = 700           # unidades de trabalho por segundo
demanda = {f'cliente-{i:03d}': 1 for i in range(CLIENTES)}
demanda['cliente-007'] = 5000    # um cliente defeituoso gera uma enxurrada

def celula_de(cliente, n):
    return int(hashlib.sha256(cliente.encode()).hexdigest(), 16) % n

def atendimento(grupo, capacidade):
    total = sum(demanda[c] for c in grupo)
    fracao = min(1.0, capacidade / total) if total else 1.0
    return {c: fracao for c in grupo}

def satisfeitos(resultado):
    ok = sum(1 for c, f in resultado.items() if f >= 0.99)
    return round(100 * ok / len(resultado), 1)

# Arquitetura única: todos compartilham o mesmo conjunto de servidores
unica = atendimento(list(demanda), CAPACIDADE_TOTAL)
print('Enxurrada de um cliente | única:', satisfeitos(unica), '% dos clientes bem atendidos')

# Arquitetura celular: 6 células, cada uma com 1/6 da capacidade
N = 6
cel = {i: [] for i in range(N)}
for c in demanda:
    cel[celula_de(c, N)].append(c)
resultado = {}
for i, grupo in cel.items():
    resultado.update(atendimento(grupo, CAPACIDADE_TOTAL / N))
print('Enxurrada de um cliente | celular:', satisfeitos(resultado), '% dos clientes bem atendidos')
print('Tamanho das células:', [len(g) for g in cel.values()])

# Versão defeituosa implantada: no modelo celular, entra primeiro em uma célula só
demanda['cliente-007'] = 1
afetados_unica = len(demanda)
afetados_celula = len(cel[0])
print('Versão defeituosa | única afeta', afetados_unica, 'clientes | celular (só a 1ª célula) afeta', afetados_celula,
      '=', round(100 * afetados_celula / len(demanda), 1), '%')`
          ),
          sl(
            'Lendo a saída',
            'Com um conjunto único, a demanda total é 5599 para uma capacidade de 700: cada cliente recebe cerca de 12,5% do que pede, e 0% dos clientes ficam bem atendidos. Com 6 células, as células têm 100, 100, 105, 95, 100 e 100 clientes; a que recebeu o cliente defeituoso fica saturada (capacidade 116,7 contra demanda de mais de 5000), e seus cerca de 100 clientes sofrem, mas os clientes das outras 5 células têm tudo atendido: 83,3% de clientes bem atendidos. O raio de impacto caiu de 100% para cerca de 1/6, e o cliente barulhento poderia ser movido para uma célula própria. Na última linha, uma versão defeituosa implantada só na primeira célula afeta 100 dos 600 clientes (16,7%), contra os 600 de uma implantação única. Observe os limites: a célula atingida continua prejudicada, e o ganho depende de as células realmente não compartilharem nada.',
            `Enxurrada de um cliente | única: 0.0 % dos clientes bem atendidos
Enxurrada de um cliente | celular: 83.3 % dos clientes bem atendidos
Tamanho das células: [100, 100, 105, 95, 100, 100]
Versão defeituosa | única afeta 600 clientes | celular (só a 1ª célula) afeta 100 = 16.7 %`
          ),
          sl(
            'Quando usar, erros comuns e como testar',
            'Células fazem mais sentido quando há muitos clientes relativamente independentes (como uma plataforma com muitos inquilinos), requisitos altos de disponibilidade e custo de falha global muito alto. Para um sistema pequeno, a complexidade pode não compensar. Erros comuns: (1) células que compartilham o mesmo banco, fila ou cache, o que recria a falha correlacionada; (2) roteador complexo, com lógica própria e estado; (3) células grandes demais, que voltam a ter raio de impacto grande; (4) mapeamento que muda toda vez que se escala; (5) nunca testar o isolamento. Teste de verdade: injete uma falha (como saturação de uma célula, em ambiente de teste ou em experimento controlado) e confirme que as outras continuam dentro das metas; meça o tempo para mover um cliente de célula e para esvaziar uma célula. Combine com implantação em ondas e com limitação de taxa por cliente, pois cada técnica cobre um tipo diferente de falha.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um serviço tem 6 células iguais, e os clientes são distribuídos por hash. Uma versão com defeito foi implantada SOMENTE na primeira célula. Aproximadamente que fração dos clientes é afetada?', 'b', [
          'Todos, pois o código é o mesmo em todas as células',
          'Cerca de 17%, a fração de clientes atendida por essa célula',
          'Cerca de 50%, pois metade das células replica a outra',
          'Zero, porque as células isolam por completo qualquer defeito de software'
        ], 'Só a primeira célula roda a versão defeituosa, e ela atende cerca de 1/6 dos clientes. As demais células não têm o defeito, não há replicação cruzada entre elas, e a célula afetada obviamente sofre.'),
        mcq('q2', 'O que diferencia uma arquitetura celular de ter muitas réplicas de um serviço atrás de um balanceador?', 'b', [
          'Células compartilham o banco e a fila entre si, o que garante consistência melhor que réplicas comuns',
          'Cada célula é uma pilha completa e independente, que atende só um subconjunto de clientes, e a falha fica restrita a ele',
          'Células usam hardware de melhor qualidade, por isso as falhas de software não ocorrem nelas',
          'Células dispensam camada de roteamento, pois cada cliente descobre sozinho em qual célula está'
        ], 'Réplicas atrás de um balanceador dividem o mesmo estado e as mesmas falhas; células dividem clientes e isolam a pilha toda. Compartilhar banco destrói o isolamento, hardware não evita defeitos de código e o roteamento é necessário.'),
        mcq('q3', 'Em um desenho com 8 células, todas gravam no mesmo banco compartilhado. Qual é o principal problema?', 'c', [
          'Não há problema, pois um banco gerenciado pelo provedor está isento de falhas',
          'A latência sobe, porque o banco deixa de aceitar conexões de mais de uma célula ao mesmo tempo, e as consultas esperam',
          'O banco vira falha correlacionada: se degradar, todas as células são afetadas',
          'As células deixam de ter tamanho fixo, o que impede a criação de novas células'
        ], 'Compartilhar o banco recria o ponto comum de falha que as células existem para eliminar. Bancos gerenciados também falham, não há limite de conexão por célula implícito e o tamanho da célula não depende do banco.'),
        fill('q4', 'Os compartimentos estanques de um navio inspiram um padrão que isola recursos por cliente ou tipo de operação. Como ele se chama (termo em inglês, ou antepara em português)?', `# um pool de conexões separado por cliente: padrão ___
pool_por_cliente = {}`, ['bulkhead', 'bulkheads', 'antepara', 'anteparas'], 'Bulkhead (antepara) limita o estrago a um compartimento; a célula é o mesmo princípio aplicado ao serviço inteiro.'),
        mcq('q5', 'Na simulação com 600 clientes e 6 células, o cliente cliente-007 gera demanda 5000. O resultado foi 83,3% de clientes bem atendidos no modelo celular. Para quem a arquitetura celular NÃO protege?', 'd', [
          'Para o próprio cliente defeituoso, que passa a receber seu atendimento completo',
          'Para os clientes das outras 5 células, pois a enxurrada se espalha por todas',
          'Para ninguém, pois o isolamento é completo em qualquer célula, mesmo a do cliente defeituoso',
          'Para os outros clientes da mesma célula, que seguem prejudicados'
        ], 'O isolamento limita o estrago à célula, mas quem está nela sofre. Por isso se move o cliente barulhento para uma célula própria. O cliente defeituoso não ganha capacidade extra e as outras células não são afetadas.'),
        mcq('q6', 'Qual é um custo típico de adotar células?', 'a', [
          'Cada célula precisa de capacidade mínima e margem próprias, de modo que o total reservado é maior que em um conjunto único compartilhado',
          'Toda requisição passa a atravessar todas as células, e a latência cresce',
          'Novas versões deixam de poder ser implantadas, pois cada célula tem sua própria cópia do código',
          'O custo de armazenamento cai, porque os dados deixam de ser replicados entre células'
        ], 'A sobra de segurança é replicada em cada célula, daí o custo. Uma requisição vai a uma só célula, implantar célula por célula é possível e vantajoso, e o armazenamento não cai.'),
        mcq('q7', 'Por que a camada de roteamento de cliente para célula deve ser muito simples e robusta?', 'b', [
          'Porque ela guarda os dados de cada cliente do sistema e por isso precisa ser replicada dentro de cada célula, para não perder informação',
          'Porque é o ponto comum por onde passa todo o tráfego: se ela falhar, todas as células ficam inalcançáveis, apesar de independentes',
          'Porque as células só funcionam se o roteador executar a lógica de negócio delas',
          'Porque o roteador move o cliente, a cada pedido, para a célula menos carregada naquele momento'
        ], 'O roteador é compartilhado, então sua falha tem raio de impacto total e ele deve ter pouca lógica e pouco estado. Ele não guarda dados de clientes, não executa regra de negócio e mover o cliente a cada pedido quebraria a estabilidade do mapeamento.'),
        fill('q8', 'Com 20 células iguais e clientes distribuídos de forma uniforme, que percentual inteiro dos clientes é afetado pela falha de UMA célula?', `afetados = 100 / 20   # = ___ por cento`, ['5', '5%', '5 %'], 'Cada célula atende 1/20 dos clientes, ou seja, 5%; esse é o ganho de raio de impacto, ao custo da duplicação.')
      ]
    },
    {
      id: 'cca-25-multi-regiao-ativo-ativo-e-conflitos',
      title: 'Multirregião ativo-ativo e conflitos',
      goal: 'Entender por que replicação assíncrona entre regiões gera conflitos, como resolvê-los, o papel dos relógios e do roteamento, e os cuidados com dados pessoais.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'O que é ativo-ativo',
            'Em uma implantação ativo-passivo, só uma região recebe escrita e a outra espera para assumir. Em ativo-ativo, AS DUAS aceitam escrita ao mesmo tempo: o usuário é atendido pela região mais próxima, e a perda de uma região degrada a capacidade em vez de interromper o serviço. O preço é a distância: replicar entre regiões leva dezenas ou centenas de milissegundos, e esperar essa confirmação em toda escrita seria lento. Por isso a replicação costuma ser ASSÍNCRONA: confirma localmente e replica depois. Recuperação de desastres e arquitetura multirregião aparecem nos cursos de Modelos de Nuvem e de Computação Distribuída; aqui tratamos os conflitos.'
          ),
          sl(
            'De onde vêm os conflitos',
            'Com replicação assíncrona, duas regiões podem alterar o MESMO item antes de saberem uma da outra. Essas escritas são concorrentes. Quando a replicação cruza, cada região recebe uma versão diferente do mesmo dado e precisa decidir qual vale. Também há leituras defasadas: escreve em A, lê em B milissegundos depois e não vê. E se uma região falha, as últimas escritas ainda não replicadas podem se perder (a janela de perda aceitável é uma decisão de negócio). Não há mágica: ativo-ativo troca consistência imediata por disponibilidade e latência.'
          ),
          sl(
            'Estratégias de resolução',
            'Último a escrever vence (LWW, last writer wins): simples, mas descarta uma das escritas sem avisar e depende dos relógios. Fusão por tipo de dado: estruturas desenhadas para fundir, como conjuntos que só crescem (a união resolve) e contadores em que cada região soma apenas a própria parcela (CRDTs, em conceito). Regra de negócio: política explícita (por exemplo, o maior valor, ou pedir revisão humana). Dono do dado: cada item pertence a uma região de origem e só ela escreve nele; remove o conflito, ao custo de latência para quem está longe do dono.'
          ),
          sl(
            'Relógios não são confiáveis',
            'Relógios físicos de máquinas diferentes divergem (deriva) mesmo sincronizados. Um relógio adiantado faz sua escrita parecer mais nova e vencer injustamente em LWW. Para saber se duas escritas foram concorrentes ou se uma veio depois da outra, usam-se relógios lógicos: contadores que registram causalidade (relógios de Lamport e vetoriais), em conceito. Um vetor por item permite detectar conflito de verdade em vez de escolher na sorte. Regra prática: nunca use apenas o horário da parede para decidir qual dado é mais correto quando perder uma escrita for caro.'
          ),
          sl(
            'Simulação: LWW contra fusão',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A região A grava o carrinho com "livro" e a B, ao mesmo tempo, com "caneta"; o relógio de B está adiantado. O código aplica LWW (uma das escritas some), a união de conjuntos (as duas ficam) e a fusão de um contador por parcela de região. Por fim mostra a leitura defasada na outra região logo após uma escrita.',
            `# duas regioes aceitam escrita; replicacao assincrona entre elas
def lww(a, b): return a if a[1] >= b[1] else b          # (valor, relogio)
ra, rb = {}, {}
# relogio da regiao B esta 5 s adiantado (deriva)
ra["carrinho"] = (["livro"], 100)          # escrita real em t=100 (A)
rb["carrinho"] = (["caneta"], 105)         # escrita real em t=103 (B), relogio mostra 105
# replicacao cruzada
ra_depois = lww(ra["carrinho"], rb["carrinho"])
rb_depois = lww(rb["carrinho"], ra["carrinho"])
print("LWW:", ra_depois, rb_depois, "-> 'livro' foi perdido")
# fusao: conjunto que so cresce (uniao)
ua, ub = {"livro"}, {"caneta"}
print("uniao:", sorted(ua | ub), "-> nada perdido")
# contador: somar por regiao (cada regiao so incrementa a propria parcela)
ca, cb = {"A": 3, "B": 0}, {"A": 0, "B": 4}
fundido = {k: max(ca[k], cb[k]) for k in ca}
print("contador fundido:", fundido, "total =", sum(fundido.values()))
# atraso de replicacao: leitura na outra regiao
print("leitura em B logo apos escrita em A (atraso 200 ms):", rb.get("novo", "nao encontrado"))

# saída real (executada aqui):
# LWW: (['caneta'], 105) (['caneta'], 105) -> 'livro' foi perdido
# uniao: ['caneta', 'livro'] -> nada perdido
# contador fundido: {'A': 3, 'B': 4} total = 7
# leitura em B logo apos escrita em A (atraso 200 ms): nao encontrado`
          ),
          sl(
            'Roteamento, afinidade e dados pessoais',
            'O roteamento (DNS por latência, anycast, balanceadores globais) escolhe a região. Para evitar leituras defasadas do próprio usuário, mantenha-o na mesma região durante a sessão (afinidade regional) e use failover só na falha. Privacidade: replicar dados pessoais para outra região, sobretudo em outro país, pode configurar transferência internacional de dados e exigir base legal e salvaguardas; verifique residência e localização dos dados antes de ligar a replicação, com apoio jurídico (a LGPD é citada só em visão geral). Nem todo dado precisa ir a todas as regiões: replique só o necessário.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Por que a replicação assíncrona entre regiões, em ativo-ativo, pode gerar conflitos?', 'b', [
          'A replicação assíncrona apaga o dado original ao copiá-lo para a outra região',
          'As regiões aceitam escritas no mesmo item antes de receber a escrita da outra',
          'As regiões usam sistemas operacionais diferentes entre si',
          'O balanceador envia o mesmo usuário a todas as regiões simultaneamente'
        ], 'Sem coordenação síncrona, escritas concorrentes na mesma chave divergem. Apagar o original, sistemas diferentes e envio simultâneo não são a causa.'),
        mcq('q2', 'Duas regiões gravam valores diferentes no mesmo item ao mesmo tempo, e a política é LWW. Qual é a consequência?', 'a', [
          'Uma das escritas é descartada sem aviso, e a vencedora depende dos relógios',
          'As duas escritas são preservadas e fundidas automaticamente em um único valor',
          'Ambas são rejeitadas e o item volta ao valor original',
          'A região mais distante do usuário sempre vence, independentemente do horário'
        ], 'LWW escolhe um valor pelo timestamp e perde o outro. Fusão automática é outra estratégia, e o descarte total e o critério de distância não fazem parte do LWW.'),
        mcq('q3', 'Cada região só incrementa a própria parcela de um contador: A tem 3 e B tem 4. Ao fundir (máximo por região e soma), qual é o total?', 'c', [
          '4',
          '3',
          '7',
          '12'
        ], '3 + 4 = 7. Pegar só o maior (4), só o menor (3) ou multiplicar (12) ignora o princípio de cada região contribuir com sua parcela.'),
        fill('q4', 'Complete com o nome da operação de conjuntos que funde carrinhos concorrentes sem perder itens.', `print(sorted(ua | ub))   # operação de ___ de conjuntos (resposta sem acento)`, ['uniao', 'união'], 'A união preserva os elementos de ambos os conjuntos.'),
        mcq('q5', 'Para eliminar conflitos de escrita, uma empresa define que cada cliente tem uma região de origem, e só ela grava os dados dele. Qual é o custo?', 'd', [
          'Perda definitiva das escritas feitas em qualquer região',
          'Necessidade de relógios físicos perfeitamente sincronizados',
          'Impossibilidade de ler os dados em outras regiões',
          'Latência maior nas escritas feitas longe da origem'
        ], 'Concentrar a escrita na origem evita conflito, mas obriga a escrever à distância. Não perde escritas, não exige relógios perfeitos e leituras podem ser replicadas.'),
        mcq('q6', 'Um usuário grava uma alteração na região A e, logo depois, a leitura é atendida pela região B e não mostra a alteração. Qual medida ajuda?', 'd', [
          'Mudar o usuário de região a cada requisição, para equilibrar a carga',
          'Desativar a replicação entre regiões, para eliminar defasagens',
          'Aumentar o tempo de expiração do cache em todas as regiões',
          'Manter o usuário na região durante a sessão'
        ], 'A afinidade regional garante que o usuário leia o que gravou. Alternar a cada requisição agrava, desativar a replicação elimina a redundância, e cache maior aumenta defasagem.'),
        mcq('q7', 'Uma equipe vai replicar o cadastro de clientes de uma região no Brasil para outra em outro país. O que verificar antes?', 'b', [
          'Apenas a latência entre as regiões, pois leis não se aplicam a dados em nuvem',
          'Se a transferência é permitida e justificada, com apoio jurídico, e se só os dados necessários serão replicados',
          'Se o provedor oferece criptografia, o que dispensa avaliar a transferência',
          'Se a outra região tem mais capacidade, pois os dados pessoais seguem o custo'
        ], 'Replicar dados pessoais entre países pode ser transferência internacional e pede avaliação. Latência, criptografia e capacidade sozinhas não resolvem a questão legal.'),
        fill('q8', 'Complete com o tipo de replicação que confirma localmente e copia depois, podendo perder as últimas escritas se a região falhar.', `# replicação ___: confirma no local e replica depois`, ['assincrona', 'assíncrona'], 'A replicação assíncrona dá baixa latência, ao custo de uma janela de possível perda.')
      ]
    },
    {
      id: 'cca-26-zero-trust-e-identidade-de-workloads',
      title: 'Zero trust e identidade de workloads',
      goal: 'Entender verificar sempre em vez de confiar na rede, identidade de serviço com credenciais de curta duração, decisão de acesso e microsegmentação.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Do perímetro ao zero trust',
            'No modelo de perímetro, tudo dentro da rede da empresa é confiável e o perigo vem de fora, como um castelo com muralha. Na nuvem isso falha: a rede é compartilhada e virtual, os serviços falam entre si por muitos caminhos e um único componente comprometido dentro da muralha ganha acesso a tudo. Zero trust inverte a premissa: nenhuma requisição é confiável só por vir da rede interna. A cada acesso, verifica-se QUEM pede (identidade), em QUE contexto (ambiente, estado do dispositivo ou da carga) e se está AUTORIZADO para aquela ação naquele recurso, com privilégio mínimo. Assume-se que a violação pode acontecer. O curso de Modelos de Nuvem avançado apresenta o conceito; aqui vemos o mecanismo.'
          ),
          sl(
            'Identidade de workload',
            'Workload é uma carga de trabalho (um serviço, uma função, um job). Para que serviços se autentiquem sem segredo embutido, a plataforma dá a cada workload uma IDENTIDADE própria (um nome verificável, como "pedidos em produção"), emitida depois de uma ATESTAÇÃO: a plataforma confirma onde e como o workload está rodando. A identidade se materializa em uma credencial de CURTA DURAÇÃO (minutos a horas), renovada automaticamente. Contraste: uma chave de acesso estática colocada em código, imagem ou variável vale por meses e, se vazar, serve a qualquer um. Segredos reais nunca vão em repositórios; usam-se placeholders como <SEGREDO> em exemplos.'
          ),
          sl(
            'Decisão de acesso: negar por padrão',
            'Quem aplica a política (o ponto de aplicação, por exemplo um proxy ou o próprio serviço) consulta uma lógica de decisão com atributos: identidade do chamador, ação, recurso e contexto. A regra segura é NEGAR POR PADRÃO: se não há regra permitindo, o acesso é negado. Cada decisão é registrada para auditoria (quem, o quê, resultado), sem gravar dados pessoais ou credenciais. Erro comum: regras amplas como "permitir tudo dentro da rede" e exceções temporárias que viram permanentes; cada exceção deve ter dono e prazo.'
          ),
          sl(
            'Microsegmentação',
            'Microsegmentação divide a rede virtual em segmentos pequenos, geralmente por serviço, e permite apenas os fluxos necessários (o front-end fala com a API; a API fala com o banco; o front-end NÃO fala com o banco). Se um componente for comprometido, o movimento lateral do invasor é limitado. Em nuvem, isso se faz com grupos de segurança e regras de rede por serviço. Segmentar a rede ajuda, mas não substitui a identidade: endereços mudam e uma regra de rede não sabe quem é quem. As duas camadas se complementam.'
          ),
          sl(
            'Simulação: decisão de acesso',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A função decidir aplica as verificações em ordem: identidade verificada, credencial dentro da validade, regra existente, recurso permitido pela regra e ambiente esperado. Qualquer falha resulta em NEGAR; só passando por todas o resultado é PERMITIR. Dados e nomes de serviços são fictícios.',
            `import time
AGORA = 1000
politica = {("pedidos", "ler-estoque"): {"estoque"}, ("pedidos", "gravar-pedido"): {"banco-pedidos"}}
def decidir(req):
    if not req["identidade_verificada"]: return "NEGAR: identidade nao verificada"
    if req["token_expira_em"] <= AGORA: return "NEGAR: credencial expirada"
    permitido = politica.get((req["servico"], req["acao"]))
    if permitido is None: return "NEGAR: sem regra (negar por padrao)"
    if req["recurso"] not in permitido: return "NEGAR: recurso fora da regra"
    if req["ambiente"] != "producao": return "NEGAR: carga de trabalho fora do ambiente esperado"
    return "PERMITIR"
base = {"identidade_verificada": True, "token_expira_em": AGORA + 600, "servico": "pedidos",
        "acao": "ler-estoque", "recurso": "estoque", "ambiente": "producao"}
casos = [("normal", {}), ("sem identidade", {"identidade_verificada": False}),
         ("token vencido", {"token_expira_em": AGORA - 1}), ("outro recurso", {"recurso": "banco-clientes"}),
         ("acao nova", {"acao": "apagar-tudo"}), ("ambiente de teste", {"ambiente": "teste"})]
for nome, mud in casos:
    print(f"{nome:18s} -> {decidir({**base, **mud})}")

# saída real (executada aqui):
# normal             -> PERMITIR
# sem identidade     -> NEGAR: identidade nao verificada
# token vencido      -> NEGAR: credencial expirada
# outro recurso      -> NEGAR: recurso fora da regra
# acao nova          -> NEGAR: sem regra (negar por padrao)
# ambiente de teste  -> NEGAR: carga de trabalho fora do ambiente esperado`
          ),
          sl(
            'Armadilhas',
            'A credencial de curta duração depende do emissor: se ele cair, os serviços não renovam e param, então o emissor precisa de alta disponibilidade e as cargas devem renovar antes do vencimento. Contas de serviço compartilhadas por vários workloads apagam a rastreabilidade: use uma identidade por serviço. Para pessoas, exija autenticação multifator e acesso temporário a funções privilegiadas. Revise as regras periodicamente e remova as não usadas. Registros de acesso são dados sensíveis: minimize o conteúdo e defina prazo de retenção, em linha com a LGPD (visão geral; confirme com orientação jurídica).'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que muda na premissa do zero trust em relação ao modelo de perímetro?', 'a', [
          'Nenhum acesso é confiável só por vir da rede interna; cada requisição é verificada',
          'A rede interna passa a ser considerada mais segura, e a externa é bloqueada por completo',
          'As identidades deixam de ser usadas, pois a segmentação de rede já basta',
          'As verificações ocorrem na entrada do sistema, uma única vez por sessão'
        ], 'O zero trust verifica identidade, contexto e autorização a cada acesso. As outras opções repetem a lógica do perímetro ou dispensam verificações.'),
        mcq('q2', 'Qual é a vantagem de credenciais de curta duração para workloads?', 'c', [
          'Elas dispensam qualquer autenticação, pois o tempo curto impede ataques',
          'Elas ficam gravadas na imagem do serviço e não precisam de renovação',
          'Uma credencial vazada serve por pouco tempo e reduz a janela de abuso',
          'Elas funcionam em qualquer serviço do provedor, mesmo sem permissão'
        ], 'A validade curta limita o dano de um vazamento. Elas não dispensam autenticação, são renovadas por um emissor e continuam sujeitas a permissões.'),
        mcq('q3', 'Na simulação, o serviço de pedidos tenta a ação "apagar-tudo", para a qual não existe regra. Qual é o resultado esperado?', 'd', [
          'PERMITIR, pois a identidade e o token são válidos',
          'PERMITIR, mas com registro especial, para análise posterior',
          'Depende do ambiente, e em produção o acesso é liberado',
          'NEGAR, porque sem regra o padrão é negar'
        ], 'Negar por padrão significa que a ausência de regra bloqueia, mesmo com identidade e token válidos. Liberar com registro ou por ambiente contradiz o padrão.'),
        fill('q4', 'Complete com o padrão seguro de uma política de acesso (resposta: uma palavra, sem acento).', `# política segura: negar por ___ e permitir só o que tem regra`, ['padrao', 'padrão'], 'Negar por padrão garante que só o explicitamente permitido tenha acesso.'),
        mcq('q5', 'Uma equipe guarda uma chave de acesso estática dentro da imagem de um serviço. Qual é a melhor correção?', 'a', [
          'Usar a identidade do workload emitida pela plataforma, com credencial de curta duração, e remover a chave',
          'Guardar a chave em uma variável de ambiente embutida na própria imagem',
          'Mover a chave para um arquivo de configuração versionado no repositório',
          'Trocar a chave por outra igual a cada ano, mantendo-a na imagem'
        ], 'A identidade de workload elimina o segredo estático. Esconder a chave na imagem, no repositório ou apenas girá-la anualmente mantém o risco.'),
        mcq('q6', 'Um servidor web é comprometido. Com microsegmentação, apenas o fluxo web para API é permitido. O que muda para o invasor?', 'c', [
          'Ele perde acesso ao servidor web, e a invasão é revertida automaticamente',
          'Ele passa a ter acesso a todos os segmentos, pois a rede é virtual',
          'Fica mais difícil chegar ao banco, limitando o movimento lateral',
          'Nada muda, pois segmentos de rede não influenciam o movimento do invasor'
        ], 'Regras por segmento reduzem o alcance a partir de um ponto comprometido. Não revertem a invasão, não ampliam acesso e têm efeito real sobre movimento lateral.'),
        mcq('q7', 'Uma regra permite "qualquer serviço dentro da rede" a ler o armazenamento de relatórios. Qual é o problema e a correção?', 'b', [
          'Está correta, pois a rede interna é confiável em zero trust',
          'É ampla demais; nomear as identidades que precisam de acesso',
          'Basta registrar todas as leituras, sem mudar a regra',
          'O problema é o nome do armazenamento, que deveria ser mais curto'
        ], 'Regras amplas contradizem o privilégio mínimo. Registrar sem restringir não protege, e o nome do recurso não importa.'),
        fill('q8', 'Complete com a saída do código (verdadeiro ou falso em inglês).', `AGORA = 1000
expira = AGORA + 600
print(expira > AGORA)   # saída: ___`, ['True'], '1600 é maior que 1000, então a credencial ainda é válida e a expressão resulta em True.')
      ]
    },
    {
      id: 'cca-27-hierarquia-de-chaves-e-computacao-confidencial',
      title: 'Hierarquia de chaves e computação confidencial',
      goal: 'Entender chave mestra, chaves de dados e envelope, permissões e rotação, e o que a computação confidencial protege, sem implementar criptografia.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Por que uma hierarquia de chaves',
            'Criptografia em repouso exige chaves, e chaves precisam de proteção e de troca periódica. Cifrar tudo com uma única chave tem dois problemas: se ela vazar, tudo vaza; e trocá-la exigiria recifrar todos os dados. A solução é uma HIERARQUIA. Chaves de dados (DEK) cifram os dados, uma por objeto, volume ou cliente. Chaves de proteção de chaves (KEK) protegem as DEKs. No topo fica uma chave raiz (mestra), guardada em um serviço de gestão de chaves (KMS) ou em módulo de hardware (HSM) e que nunca sai de lá. Cada nível limita o alcance de um vazamento.'
          ),
          sl(
            'Criptografia de envelope',
            'Na criptografia de envelope, os dados são cifrados com uma DEK; a DEK é então "embrulhada" (cifrada) pela KEK e guardada junto dos dados. Para ler, o serviço entrega a DEK embrulhada ao KMS, que, se a identidade tiver permissão, devolve a DEK utilizável. A vantagem é que o grande volume de dados é cifrado localmente, e o KMS só processa chaves pequenas. AVISO: criptografia deve ser feita com serviços e bibliotecas padrão, revisados e mantidos; nunca invente algoritmos ou protocolos próprios. Esta lição simula apenas hierarquia e permissões.'
          ),
          sl(
            'Permissões e auditoria',
            'A pergunta crítica é quem pode pedir ao KMS que use qual chave. Separe funções: quem USA a chave (um serviço que precisa desembrulhar DEKs) é diferente de quem ADMINISTRA (cria, rotaciona, desativa, apaga). Dê a cada serviço permissão só sobre as chaves de que precisa e só para as operações necessárias. Registre cada uso da chave (quem, quando, qual chave, resultado) para auditoria e alerta; os registros nunca incluem chave nem dado em texto claro. Uma chave bem protegida, mas acessível a todo o mundo dentro da conta, protege pouco.'
          ),
          sl(
            'Simulação: hierarquia e permissões (não é criptografia)',
            'Simulação didática em Python puro: AVISO, isto NÃO é criptografia real; os nomes DEK e KEK são só rótulos para mostrar a hierarquia, as versões e as permissões. O código cria uma KEK para os dados de 4 clientes fictícios, uma DEK por cliente, e verifica quem pode desembrulhar. Em seguida rotaciona a KEK e conta o que muda.',
            `# AVISO: simulacao so de hierarquia e permissoes. NAO e criptografia real.
chaves = {"RAIZ": {"versao": 1}, "KEK-clientes": {"versao": 1, "protegida_por": "RAIZ"}}
dados = {f"cliente-{i}": {"dek": f"DEK-{i}", "embrulhada_por": ("KEK-clientes", 1)} for i in range(1, 5)}
permissoes = {"servico-leitura": {"desembrulhar": {"KEK-clientes"}}, "servico-relatorio": {}}
def desembrulhar(quem, dado):
    kek = dados[dado]["embrulhada_por"][0]
    p = permissoes.get(quem, {})
    if kek in p.get("desembrulhar", set()):
        return f"{quem}: OK obteve {dados[dado]['dek']} (via {kek} v{dados[dado]['embrulhada_por'][1]})"
    return f"{quem}: NEGADO a desembrulhar com {kek}"
print(desembrulhar("servico-leitura", "cliente-1"))
print(desembrulhar("servico-relatorio", "cliente-1"))
# rotacao da KEK: nova versao; so reembrulhar as DEKs (os dados em si nao mudam)
chaves["KEK-clientes"]["versao"] = 2
trocadas = 0
for d in dados.values():
    d["embrulhada_por"] = ("KEK-clientes", 2); trocadas += 1
print("rotacao da KEK: DEKs reembrulhadas =", trocadas, "| blocos de dados regravados = 0")
print("rotacao de uma DEK exigiria regravar os dados desse cliente (1 de 4)")

# saída real (executada aqui):
# servico-leitura: OK obteve DEK-1 (via KEK-clientes v1)
# servico-relatorio: NEGADO a desembrulhar com KEK-clientes
# rotacao da KEK: DEKs reembrulhadas = 4 | blocos de dados regravados = 0
# rotacao de uma DEK exigiria regravar os dados desse cliente (1 de 4)`
          ),
          sl(
            'Rotação e apagamento',
            'Rotacionar a KEK é barato: cria-se uma nova versão e REEMBRULHAM-SE as DEKs, sem regravar os dados. Rotacionar uma DEK é caro: é preciso decifrar e recifrar os dados que ela protege. Chaves antigas permanecem disponíveis só para decifrar até a migração terminar. Apagar uma chave torna os dados cifrados por ela irrecuperáveis: faça backup controlado das chaves e use um período de espera antes da destruição definitiva. Descartar a chave de um cliente é uma técnica usada para tornar ilegíveis os dados dele, e apoia pedidos de eliminação, com análise jurídica e de projeto.'
          ),
          sl(
            'Computação confidencial',
            'Dados podem estar protegidos em repouso (disco) e em trânsito (rede), mas, para serem processados, ficam abertos na memória. A computação confidencial usa ambientes de execução confiáveis (TEE): áreas de CPU e memória isoladas e cifradas por hardware, inacessíveis até ao sistema do host e ao operador da infraestrutura. A atestação remota permite provar, antes de liberar uma chave, qual código está rodando no ambiente. Limites: depende de confiar no fabricante do hardware, não corrige falhas do próprio código, tem classes conhecidas de ataques de canal lateral e não protege a disponibilidade. Detalhes variam conforme a documentação do provedor na versão em uso.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a principal vantagem de cifrar dados com DEKs protegidas por uma KEK?', 'c', [
          'As DEKs ficam sem proteção, o que acelera a leitura dos dados',
          'A KEK passa a poder ser guardada junto dos dados em texto claro',
          'Rotacionar a KEK exige reembrulhar chaves pequenas, sem regravar todos os dados',
          'Os dados deixam de precisar de qualquer controle de acesso'
        ], 'A hierarquia separa a proteção de chaves da cifra dos dados, e a rotação da KEK é barata. As outras alternativas descrevem enfraquecimentos.'),
        mcq('q2', 'Na criptografia de envelope, o que é guardado junto aos dados cifrados?', 'a', [
          'A DEK embrulhada pela KEK',
          'A chave raiz em texto claro',
          'A KEK em texto claro',
          'A senha do administrador do KMS'
        ], 'Só a DEK já embrulhada fica junto dos dados; a KEK e a raiz ficam no KMS ou HSM, e senhas de administradores não pertencem aos dados.'),
        mcq('q3', 'No exemplo, uma KEK protege as DEKs de 4 clientes. Qual é o impacto de rotacionar a KEK em comparação com rotacionar a DEK de um cliente?', 'd', [
          'As duas são equivalentes e regravam todos os dados de todos os clientes',
          'A KEK exige recifrar todos os dados; a DEK só reembrulha uma chave',
          'Nenhuma delas exige qualquer trabalho depois de criada a nova versão',
          'Reembrulhar 4 DEKs não regrava dados; trocar a DEK recifra os de um cliente'
        ], 'Reembrulhar chaves é leve; trocar a DEK significa recifrar os dados que ela protegia. As outras alternativas invertem ou anulam essa diferença.'),
        fill('q4', 'Complete com quantas DEKs são reembrulhadas ao rotacionar a KEK (uma DEK por cliente).', `clientes = 4
reembrulhadas = ___   # uma DEK por cliente`, ['4'], 'Com uma DEK por cliente e 4 clientes, a rotação da KEK reembrulha 4 DEKs.'),
        mcq('q5', 'Um serviço lê dados dos clientes e também tem permissão de apagar e desativar chaves no KMS. Qual princípio está sendo violado?', 'b', [
          'Redundância geográfica, pois o serviço devia estar em duas regiões',
          'Separação de funções e privilégio mínimo, pois usar chaves e administrá-las deveriam ser papéis distintos',
          'Otimização de custos, pois o serviço devia usar uma chave só',
          'Compatibilidade de versões, pois a KEK precisa da mesma versão da DEK'
        ], 'Usar e administrar chaves são funções que devem ficar separadas, com o mínimo de permissão. Os demais princípios não se relacionam.'),
        mcq('q6', 'O que a computação confidencial acrescenta às proteções em repouso e em trânsito?', 'c', [
          'Elimina a necessidade de qualquer controle de acesso à aplicação',
          'Garante que o código executado esteja livre de falhas',
          'Protege os dados em processamento, isolando a memória do host',
          'Substitui a criptografia em repouso, que passa a ser dispensável'
        ], 'O TEE protege dados em uso. Não dispensa controles de acesso nem criptografia em repouso e não corrige defeitos do código.'),
        mcq('q7', 'Um administrador apaga por engano a KEK de um conjunto de dados e não há backup. Qual é a consequência e o aprendizado?', 'a', [
          'Dados irrecuperáveis: use backup e período de espera antes de apagar',
          'Os dados continuam legíveis, pois já foram decifrados uma vez e ficam em cache',
          'Os dados são recriados automaticamente a partir da chave raiz',
          'Nada ocorre, pois as DEKs funcionam sem a KEK'
        ], 'Sem a KEK, as DEKs embrulhadas não podem ser abertas e os dados ficam perdidos. A raiz não recria dados e as DEKs dependem da KEK.'),
        fill('q8', 'Complete a regra de ouro da criptografia (uma palavra, sem acento).', `# usar bibliotecas e serviços revisados; nunca criptografia ___ (inventada por você)`, ['propria', 'própria', 'caseira'], 'Algoritmos e protocolos inventados costumam conter falhas: use componentes padronizados e revisados.')
      ]
    },
    {
      id: 'cca-28-modelagem-de-ameacas-em-nuvem',
      title: 'Modelagem de ameaças em nuvem',
      goal: 'Identificar ativos e fronteiras de confiança, classificar ameaças com STRIDE e priorizar mitigações por risco em uma arquitetura fictícia.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Pensar no que pode dar errado antes de construir',
            'Modelar ameaças é examinar um desenho de arquitetura com a pergunta "o que pode dar errado aqui e o que fazemos a respeito?". São quatro perguntas: o que estamos construindo? O que pode dar errado? O que vamos fazer sobre isso? Fizemos um bom trabalho? Fazer isso no desenho é muito mais barato do que corrigir depois do incidente. A prática é DEFENSIVA e aplicada ao SEU sistema: o objetivo é decidir mitigações, não atacar. O curso de Modelos de Nuvem avançado introduz o tema; aqui fazemos um exercício completo.'
          ),
          sl(
            'Ativos e fronteiras de confiança',
            'Comece pelos ATIVOS: o que vale proteger (dados pessoais de clientes, credenciais, disponibilidade do serviço, integridade dos pedidos, reputação). Depois desenhe um diagrama de fluxo de dados com atores, processos, armazenamentos e fluxos. Marque as FRONTEIRAS DE CONFIANÇA: lugares onde muda o nível de confiança, como internet para API, aplicação para banco, um cliente (inquilino) para outro, ou a sua conta para a de um terceiro. As ameaças se concentram nas travessias de fronteira, onde dados e comandos passam de um domínio a outro.'
          ),
          sl(
            'STRIDE: seis categorias de ameaça',
            'STRIDE é uma lista para não esquecer tipos de ameaça. S de personificação (spoofing): fingir ser outra identidade; contramedida: autenticação forte e multifator. T de adulteração (tampering): alterar dados ou código; contramedida: validação, integridade e controle de escrita. R de repúdio: negar ter feito algo; contramedida: auditoria com identidade. I de vazamento de informação: expor dados a quem não deve; contramedida: controle de acesso, criptografia e minimização. D de negação de serviço: tirar o serviço do ar; contramedida: limites de taxa e redundância. E de elevação de privilégio: ganhar permissões indevidas; contramedida: privilégio mínimo e separação de funções.'
          ),
          sl(
            'Priorizar por risco',
            'Não dá para mitigar tudo ao mesmo tempo. Uma forma simples de ordenar é RISCO = PROBABILIDADE x IMPACTO, em uma escala de 1 a 5 para cada um (valores atribuídos pela equipe, sempre discutíveis). Ameaça com probabilidade 4 e impacto 4 vale 16; probabilidade 2 e impacto 5 vale 10. Para cada ameaça decida: mitigar (controle), evitar (remover o recurso), transferir (seguro, contrato) ou aceitar (com registro e dono). Registre o resultado e revise: o modelo envelhece a cada mudança do sistema.'
          ),
          sl(
            'Exercício: arquitetura fictícia e tabela',
            'Simulação didática em Python puro: o conceito é o mesmo, a prática real é muito mais complexa. A arquitetura fictícia é: navegador, API, banco, fila, trabalhador e armazenamento de objetos de relatórios. Sete ameaças foram levantadas, com probabilidade, impacto e uma mitigação. O código calcula o risco e ordena a tabela. Os números são julgamentos fictícios da equipe: a lição é o método, não os valores.',
            `# arquitetura ficticia: navegador -> API -> banco; API -> fila -> trabalhador -> armazenamento de objetos
ameacas = [
 ("Navegador->API", "S", "Credencial de usuario reutilizada por terceiro", 4, 4, "MFA e limite de tentativas"),
 ("API", "T", "Corpo da requisicao alterado sem validacao", 3, 4, "Validar esquema e autorizar por objeto"),
 ("API->Banco", "I", "Consulta devolve dados de outro cliente", 3, 5, "Filtro por inquilino e privilegio minimo"),
 ("Fila", "R", "Sem registro de quem publicou a mensagem", 2, 3, "Identidade do produtor e auditoria"),
 ("Trabalhador", "D", "Mensagem enorme trava o consumidor", 3, 3, "Limite de tamanho e fila de erros"),
 ("Armazenamento", "I", "Bucket de relatorios com acesso publico", 2, 5, "Bloquear acesso publico e revisar politicas"),
 ("Trabalhador", "E", "Funcao com permissao ampla demais", 2, 5, "Papel com privilegio minimo"),
]
ordem = sorted(ameacas, key=lambda a: a[3] * a[4], reverse=True)
print("pri risco  elem            STRIDE  mitigacao")
for i, (el, s, desc, prob, imp, mit) in enumerate(ordem, 1):
    print(f"{i:>3} {prob*imp:>4}   {el:15s} {s:6s}  {mit}")

# saída real (executada aqui):
# pri risco  elem            STRIDE  mitigacao
#   1   16   Navegador->API  S       MFA e limite de tentativas
#   2   15   API->Banco      I       Filtro por inquilino e privilegio minimo
#   3   12   API             T       Validar esquema e autorizar por objeto
#   4   10   Armazenamento   I       Bloquear acesso publico e revisar politicas
#   5   10   Trabalhador     E       Papel com privilegio minimo
#   6    9   Trabalhador     D       Limite de tamanho e fila de erros
#   7    6   Fila            R       Identidade do produtor e auditoria`
          ),
          sl(
            'Particularidades da nuvem e como manter vivo',
            'Em nuvem, lembre a responsabilidade compartilhada: o provedor protege a infraestrutura, e você responde por identidade, dados, configuração e código. As ameaças mais comuns são de configuração: armazenamento aberto ao público, permissões amplas, segredos em código, portas administrativas expostas, falta de registro. Inclua a conta de nuvem e a esteira de implantação como ativos e fronteiras. Refaça o modelo a cada mudança relevante (nova integração, novo tipo de dado, nova região) e transforme as mitigações em itens de trabalho com dono e prazo. Para dados pessoais, inclua a minimização e a finalidade, em linha com a LGPD (visão geral; orientação jurídica à parte).'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que é uma fronteira de confiança em um modelo de ameaças?', 'b', [
          'A linha que separa o código escrito pela equipe do código das bibliotecas',
          'Ponto onde muda o nível de confiança, como da internet para a API',
          'O limite de memória que uma função pode usar durante a execução',
          'A fronteira geográfica entre duas regiões do provedor de nuvem'
        ], 'Fronteiras de confiança marcam mudança de confiança, e é onde as ameaças se concentram. Código próprio contra bibliotecas, limite de memória e geografia não definem o conceito.'),
        mcq('q2', 'Um bucket de relatórios com dados de clientes fictícios está com acesso público. Qual categoria STRIDE descreve a ameaça?', 'd', [
          'Repúdio, pois não se sabe quem criou o bucket',
          'Negação de serviço, pois o bucket fica indisponível para os clientes',
          'Personificação, pois os relatórios foram gerados por outra conta',
          'Vazamento de informação: dados expostos a quem não deveria vê-los'
        ], 'Exposição de dados é vazamento de informação. Repúdio, indisponibilidade e personificação descrevem outros problemas.'),
        mcq('q3', 'A ameaça X tem probabilidade 2 e impacto 5; a ameaça Y tem probabilidade 3 e impacto 3. Qual deve ser tratada primeiro, pelo critério risco = probabilidade x impacto?', 'c', [
          'Y, com risco 9 contra 7',
          'Y, pois a probabilidade é maior e define a prioridade',
          'X, com risco 10 contra 9',
          'As duas têm o mesmo risco e a ordem é indiferente'
        ], 'X vale 2 x 5 = 10 e Y vale 3 x 3 = 9. As demais opções erram a conta ou ignoram o critério.'),
        fill('q4', 'Complete a fórmula de risco.', `risco = probabilidade * ___`, ['impacto'], 'O risco combina probabilidade e impacto.'),
        mcq('q5', 'Uma função que só gera relatórios recebeu permissão para ler e escrever em todos os armazenamentos da conta. Qual categoria STRIDE e qual mitigação?', 'd', [
          'Adulteração, mitigada pela compressão dos relatórios gerados',
          'Negação de serviço, mitigada por mais instâncias da função',
          'Repúdio, mitigada por apagar os registros de acesso antigos',
          'Elevação de privilégio, mitigada por papel de privilégio mínimo'
        ], 'Permissão excessiva facilita elevação de privilégio, e o privilégio mínimo reduz o dano. Compressão, mais instâncias e apagar registros não tratam permissão excessiva.'),
        mcq('q6', 'Mensagens na fila podem ser publicadas por qualquer serviço, sem identificar o produtor, e depois não se sabe quem enviou uma mensagem indevida. Qual categoria e mitigação?', 'a', [
          'Repúdio, tratado com identidade do produtor e auditoria',
          'Vazamento de informação, tratado com cifra do corpo de cada mensagem',
          'Negação de serviço, tratado com mais consumidores na fila',
          'Personificação, tratada com autenticação multifator dos produtores'
        ], 'Não saber quem fez algo é repúdio, e a identidade com auditoria o resolve. As demais combinações não tratam a falta de rastreabilidade.'),
        mcq('q7', 'Quando o modelo de ameaças de um sistema deve ser revisto?', 'b', [
          'Somente uma vez, no desenho inicial, pois a arquitetura se mantém igual',
          'A cada mudança relevante: nova integração, novo dado ou nova região',
          'Apenas após um incidente de segurança grave ter ocorrido',
          'Só quando a equipe de desenvolvimento muda de composição'
        ], 'O sistema muda e o modelo envelhece, então deve ser atualizado a cada mudança relevante. Uma única vez, só após incidente ou por troca de equipe é insuficiente.'),
        fill('q8', 'Complete com o significado da letra S de STRIDE (personificação, em inglês spoofing).', `# S de STRIDE = ___ (fingir ser outra identidade)`, ['personificacao', 'personificação', 'spoofing', 'falsificacao de identidade', 'falsificação de identidade'], 'S é spoofing (personificação): alguém se passando por outra identidade.')
      ]
    },
    {
      id: 'cca-29-deteccao-e-resposta-em-nuvem',
      title: 'Detecção e resposta em nuvem',
      goal: 'Usar registros de auditoria para detectar atividade suspeita, conter um incidente (revogar credenciais, isolar, preservar evidências) e comunicar com apoio jurídico, em visão defensiva.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Prevenir não basta: detectar e responder',
            'Nenhuma defesa é perfeita: uma credencial vaza, uma configuração sai errada, uma dependência é comprometida. Por isso, além de prevenir, a arquitetura precisa de DETECÇÃO (perceber que algo anormal aconteceu) e RESPOSTA (limitar o dano e voltar ao normal). O ciclo clássico tem seis fases: preparar, detectar, conter, erradicar a causa, recuperar e aprender. Esta lição é DEFENSIVA e trabalha só com registros fictícios.\n\nO que torna a nuvem particular: tudo é feito por chamadas de API ao plano de controle (criar chave de acesso, mudar política, ler objeto). O provedor pode registrar cada chamada em um registro de auditoria: quem (identidade), o quê (ação), quando, de onde (endereço de origem) e com qual resultado. Sem esse registro ligado e guardado, não existe como reconstruir o que aconteceu. Para o lado de segurança em profundidade, veja o curso de Cibersegurança.'
          ),
          sl(
            'Registros de auditoria bem feitos',
            'Um bom registro de auditoria responde "quem fez o quê, quando, de onde e com que resultado". Cuidados de arquitetura: (1) LIGAR o registro em todas as contas e regiões desde o início, pois não dá para recuperar o passado depois; (2) ENVIAR os registros para uma conta separada, onde quem administra as cargas de trabalho só consegue gravar e não apagar: um invasor com privilégio na conta de trabalho tentaria apagar os próprios rastros; (3) definir retenção (por quanto tempo guardar) conforme necessidade e obrigações, sem guardar para sempre por via das dúvidas; (4) NÃO registrar dados pessoais nem o conteúdo das requisições: registre identificadores de papel ou id opaco, a ação e o resultado. Um registro que copia CPF ou corpo de requisição vira uma segunda base de dados pessoais, difícil de proteger e de eliminar (a LGPD pede minimização).\n\nErro comum: registros existem, mas ninguém olha, ou ficam na mesma conta que o atacante controla.'
          ),
          sl(
            'Detecções: regras, limiares e o custo dos alertas',
            'Uma detecção transforma eventos em alertas. Tipos simples e úteis: LIMIAR (leitura de mais de N objetos em um minuto), SEQUÊNCIA (várias falhas de login seguidas de um sucesso na mesma origem, sugerindo que um palpite de credencial pode ter acertado) e AÇÃO RARA E SENSÍVEL (criar chave de acesso, ampliar uma política, desligar o próprio registro de auditoria). Há ainda detecção por desvio do comportamento normal (linha de base).\n\nTrade-off central: FALSO POSITIVO (alerta sem incidente) cansa a equipe e leva a ignorar alertas; FALSO NEGATIVO (incidente sem alerta) deixa o dano crescer. Limiar baixo demais gera ruído; alto demais deixa passar. A prática é calibrar com dados reais, dar severidade (alta, média) e ligar cada alerta a um procedimento de resposta.\n\nA simulação a seguir (didática, em Python puro: o conceito é o mesmo, os serviços reais são muito mais complexos) aplica três regras a um registro fictício e depois simula a contenção.',
            `import hashlib, json

# Registro de auditoria FICTICIO (sem dados pessoais: so identificadores de papel)
log = [
    {"t": "10:00:01", "ator": "svc-relatorios", "acao": "LeituraObjeto", "ip": "198.51.100.10", "ok": True, "n": 3},
    {"t": "10:05:10", "ator": "usuario-a", "acao": "Login", "ip": "203.0.113.50", "ok": False, "n": 1},
    {"t": "10:05:12", "ator": "usuario-a", "acao": "Login", "ip": "203.0.113.50", "ok": False, "n": 1},
    {"t": "10:05:14", "ator": "usuario-a", "acao": "Login", "ip": "203.0.113.50", "ok": False, "n": 1},
    {"t": "10:05:17", "ator": "usuario-a", "acao": "Login", "ip": "203.0.113.50", "ok": True, "n": 1},
    {"t": "10:06:02", "ator": "usuario-a", "acao": "CriarChaveDeAcesso", "ip": "203.0.113.50", "ok": True, "n": 1},
    {"t": "10:07:30", "ator": "usuario-a", "acao": "LeituraObjeto", "ip": "203.0.113.50", "ok": True, "n": 900},
]

def detectar(eventos):
    alertas = []
    falhas = {}
    for e in eventos:
        if e["acao"] == "Login":
            chave = (e["ator"], e["ip"])
            if not e["ok"]:
                falhas[chave] = falhas.get(chave, 0) + 1
            elif falhas.get(chave, 0) >= 3:
                alertas.append(("ALTA", e["t"], "login ok apos " + str(falhas[chave]) + " falhas", e["ator"]))
        if e["acao"] == "CriarChaveDeAcesso":
            alertas.append(("MEDIA", e["t"], "nova chave de acesso criada", e["ator"]))
        if e["acao"] == "LeituraObjeto" and e["n"] > 100:
            alertas.append(("ALTA", e["t"], "leitura em massa: " + str(e["n"]) + " objetos", e["ator"]))
    return alertas

for a in detectar(log):
    print(a)

# Contencao: revogar credenciais do ator e preservar evidencia com hash
credenciais = {"usuario-a": {"sessoes": 2, "chaves": 1, "ativo": True}}
alvo = "usuario-a"
credenciais[alvo].update({"sessoes": 0, "chaves": 0, "ativo": False})
copia = json.dumps(log, sort_keys=True).encode()
print("contido:", credenciais[alvo])
print("hash da evidencia:", hashlib.sha256(copia).hexdigest()[:16])

# --- Saída real desta execução ---
# ('ALTA', '10:05:17', 'login ok apos 3 falhas', 'usuario-a')
# ('MEDIA', '10:06:02', 'nova chave de acesso criada', 'usuario-a')
# ('ALTA', '10:07:30', 'leitura em massa: 900 objetos', 'usuario-a')
# contido: {'sessoes': 0, 'chaves': 0, 'ativo': False}
# hash da evidencia: c44567f53df9717d`
          ),
          sl(
            'Lendo o resultado da simulação',
            'O registro fictício tem três falhas de login do mesmo ator e da mesma origem (um endereço de documentação), depois um sucesso. A primeira regra conta falhas por (ator, origem) e só alerta quando há um sucesso APÓS pelo menos três falhas: por isso o alerta de severidade ALTA aparece no horário do sucesso, e não nas falhas. A segunda regra marca a criação de chave de acesso (MÉDIA, porque pode ser legítima, mas é um bom ponto de persistência para quem invadiu). A terceira marca a leitura de 900 objetos, muito acima do limiar de 100 (ALTA). O serviço de relatórios, que leu 3 objetos, não gera alerta.\n\nNa contenção, as sessões e chaves do ator vão a zero e a conta fica inativa; o registro é serializado e recebe um hash SHA-256 para provar depois que a cópia guardada não mudou. O hash impresso é determinístico para estes dados. Note a ordem: primeiro conter, mantendo as provas intactas, depois investigar com calma.'
          ),
          sl(
            'Conter, erradicar e preservar evidências',
            'CONTER é limitar o alcance sem destruir provas. Ações típicas: revogar TODAS as formas de acesso da identidade comprometida (senha, sessões ativas, chaves de acesso, tokens), isolar o recurso suspeito trocando suas regras de rede em vez de apagá-lo, e bloquear a origem. Erros frequentes: trocar só a senha e deixar a chave de acesso e as sessões válidas; ou apagar a máquina comprometida, perdendo a evidência de como o invasor entrou.\n\nPRESERVAR EVIDÊNCIAS: tire a cópia (snapshot do disco, exportação dos registros) antes de mexer, calcule o hash e anote quem, quando e por quê. Isso ajuda na investigação e em eventual perícia ou processo.\n\nERRADICAR: descobrir e corrigir a causa (credencial exposta, permissão ampla demais, falha de configuração) e trocar os segredos que o invasor pode ter lido. Só então RECUPERAR: restaurar serviço a partir de fontes confiáveis, com monitoramento reforçado.'
          ),
          sl(
            'Comunicação, LGPD e aprendizado',
            'Incidente também é comunicação. Defina papéis antes: quem comanda o incidente, quem investiga, quem fala com a direção e com clientes. Mantenha uma linha do tempo escrita (hora, ação, responsável). Quando há dados pessoais envolvidos, a LGPD (Lei 13.709/2018), em visão geral, atribui ao controlador a avaliação do incidente e a comunicação à autoridade nacional e aos titulares quando houver risco ou dano relevante; o operador (por exemplo, quem hospeda os dados) deve apoiar. Prazos e conteúdo exatos devem ser confirmados com o jurídico e o encarregado: isto NÃO substitui orientação jurídica, e a equipe técnica fornece fatos, não decide sozinha o que comunicar.\n\nPor fim, APRENDER: uma revisão pós-incidente sem busca de culpados, que gere ações concretas (nova detecção, permissão reduzida, treinamento) com dono e prazo.'
          )
        ]
      },
      questions: [
        mcq('q1', 'No registro de auditoria, um mesmo ator, vindo da mesma origem, falha o login três vezes seguidas e em seguida consegue entrar. Por que a regra trata o sucesso como alerta de severidade alta?', 'd', [
          'Porque qualquer login bem-sucedido é suspeito e deve ser bloqueado sem análise',
          'Porque as falhas já provam que a conta foi invadida antes do sucesso, restando só confirmar o dano',
          'Porque três falhas indicam que o provedor está instável e o sucesso é apenas um efeito da lentidão',
          'Porque o sucesso depois de várias falhas sugere que um palpite de credencial pode ter acertado, então a conta deve ser investigada como possivelmente comprometida'
        ], 'A sequência falhas e depois sucesso é o padrão de quem adivinha credenciais: o sucesso final é o momento em que a conta pode ter sido tomada. Bloquear todo login seria impraticável; as falhas sozinhas indicam tentativa, não invasão; e instabilidade do provedor não explica falhas repetidas da mesma origem.'),
        mcq('q2', 'Uma chave de acesso foi exposta e uma instância já mostra atividade suspeita. Qual conduta de contenção preserva a capacidade de investigar?', 'b', [
          'Apagar a instância imediatamente e recriá-la a partir da imagem limpa, para que o invasor perca o acesso, nada suspeito continue rodando e o ambiente volte rapidamente ao normal',
          'Revogar todos os acessos da identidade (chaves e sessões), isolar a instância por regra de rede e copiar o disco com hash antes de qualquer mudança',
          'Trocar só a senha da conta e acompanhar os registros por alguns dias',
          'Desligar o registro de auditoria para o invasor não conseguir ler o que foi feito'
        ], 'Contenção eficaz fecha todas as formas de acesso e mantém as provas. Apagar a instância destrói a evidência de como houve a entrada; trocar só a senha deixa chaves e sessões válidas; desligar o registro elimina justamente a fonte de investigação.'),
        mcq('q3', 'Por que enviar os registros de auditoria para uma conta separada, em que as cargas de trabalho só conseguem gravar?', 'a', [
          'Para que um invasor com privilégio na conta de trabalho não consiga apagar nem alterar os rastros do que fez',
          'Para reduzir a quantidade de registros gerados, já que a conta separada filtra os eventos repetidos e economiza armazenamento',
          'Para que a equipe de desenvolvimento deixe de ter acesso de leitura a qualquer informação operacional',
          'Para que os registros fiquem mais rápidos de consultar durante o incidente'
        ], 'A separação protege a integridade da trilha: quem comanda a conta atacada não consegue apagá-la. Ela não reduz o volume gerado, não é uma medida de sigilo contra desenvolvedores e não tem como objetivo acelerar consultas.'),
        fill('q4', 'Na simulação, para provar depois que a cópia do registro não foi alterada, calcula-se um hash. Complete com o nome da função de hash usada.', `copia = json.dumps(log, sort_keys=True).encode()
print(hashlib.___(copia).hexdigest())`, ['sha256'], 'A simulação usa SHA-256 (hashlib.sha256): qualquer alteração na cópia mudaria o resumo impresso.'),
        mcq('q5', 'Uma regra alerta quando um ator lê mais de 5 objetos em um minuto. Em uma semana são centenas de alertas, quase todos de rotinas legítimas, e a equipe passa a ignorá-los. Qual o diagnóstico e a correção?', 'c', [
          'Falso negativo: a regra deveria ser ainda mais sensível para capturar tudo o que acontece',
          'Falha do provedor de registros, que está duplicando os eventos e inflando a contagem de alertas',
          'Fadiga de alertas: calibrar o limiar pela linha de base real e dar severidade',
          'Os alertas são úteis e a equipe deve ser treinada para analisar cada um com mais disciplina'
        ], 'O excesso de alertas legítimos é o clássico falso positivo, que leva a ignorar também os alertas reais. Calibrar o limiar e dar severidade reduz o ruído. Mais sensibilidade pioraria o problema, duplicação de eventos não foi indicada, e exigir análise de tudo não é sustentável.'),
        mcq('q6', 'Para facilitar a investigação, um time passa a gravar nos registros o corpo completo das requisições, incluindo CPF e e-mail dos clientes. Qual o problema?', 'a', [
          'Os registros viram uma nova base de dados pessoais, sem finalidade clara, difícil de proteger e de eliminar; o correto é registrar ação, resultado e identificador opaco',
          'Nenhum problema, pois registros internos não estão sujeitos a regras de privacidade',
          'O tamanho dos registros cresce, mas a privacidade não é afetada se eles forem criptografados',
          'Só haverá problema se o provedor de nuvem acessar os registros'
        ], 'A minimização vale também para registros: guardar dados pessoais desnecessários amplia o risco e as obrigações. Registros internos continuam sob as regras; criptografar não elimina a coleta excessiva; e o risco existe independentemente de o provedor acessar.'),
        mcq('q7', 'Um incidente expôs dados de clientes. Quem deve decidir se e como comunicar a autoridade e os titulares?', 'b', [
          'A equipe de infraestrutura, por ser a que conhece o incidente em detalhes técnicos e já ter os registros',
          'O controlador, com o encarregado e o jurídico, usando os fatos levantados pela equipe técnica',
          'O provedor de nuvem, que tem a obrigação de avisar os clientes da empresa',
          'Ninguém, até que se tenha certeza absoluta de que houve dano a algum titular'
        ], 'A decisão de comunicar é do controlador com apoio jurídico; a técnica fornece fatos. O time de infraestrutura não deve decidir sozinho, o provedor atua como operador e não substitui o controlador, e esperar certeza total pode ultrapassar os prazos legais (a confirmar com o jurídico).'),
        fill('q8', 'Na contenção da simulação, a credencial do ator deve ser desativada. Complete com o valor booleano.', `credenciais[alvo]["ativo"] = ___`, ['False'], 'Desativar a credencial é marcá-la como inativa (False), junto de zerar sessões e chaves, sem apagar a evidência.')
      ]
    },
    {
      id: 'cca-30-cadeia-de-suprimentos-e-imagens',
      title: 'Cadeia de suprimentos e imagens',
      goal: 'Reduzir o risco de dependências e imagens de terceiros com versões fixadas, verificação de integridade por hash, lista de materiais e assinatura (em conceito).',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Seu software não é só seu',
            'Uma aplicação moderna roda muito código que a equipe não escreveu: bibliotecas, imagens de contêiner de base, módulos de infraestrutura. Isso é a CADEIA DE SUPRIMENTOS de software. Se um elo é comprometido, o problema chega à sua nuvem sem passar pelo seu código.\n\nRiscos típicos (visão defensiva): (1) uma dependência é adulterada no repositório de origem ou em um espelho; (2) um nome parecido com o de uma biblioteca interna é publicado externamente e o gerenciador de pacotes o escolhe por engano (a defesa é apontar para fontes confiáveis e fixar o que se instala); (3) uma imagem de terceiros traz pacotes antigos com falhas conhecidas; (4) uma referência "latest" muda sem aviso entre duas construções.\n\nOs módulos de IaC e a proveniência de pipelines já foram vistos no curso de Infraestrutura como Código; aqui o foco é nas dependências e imagens das aplicações.'
          ),
          sl(
            'Fixar versões e referências imutáveis',
            'Usar "imagem:latest" ou um intervalo aberto de versões significa que o conteúdo pode mudar entre uma construção e outra sem ninguém revisar: o build deixa de ser reprodutível e uma versão adulterada entra sem alarme. A defesa é FIXAR: versão exata da biblioteca em um arquivo de travamento e, para imagens, o digest (o hash do conteúdo) em vez de uma etiqueta que pode ser movida.\n\nTrade-off: fixar protege da mudança inesperada, mas também congela as correções de segurança. Sem um processo regular de atualização, você fica com versões vulneráveis por tempo indeterminado. A saída é automatizar propostas de atualização, revisar o que mudou, testar e promover de forma controlada: fixar não é parar de atualizar, é decidir quando.'
          ),
          sl(
            'Hash: verificando que o conteúdo é o esperado',
            'Uma função de hash (como SHA-256) transforma qualquer conteúdo em um resumo de tamanho fixo. Propriedades que interessam: o mesmo conteúdo dá sempre o mesmo hash; qualquer alteração, mesmo de um byte, muda o resumo por completo; e não dá para reconstruir o conteúdo a partir do hash.\n\nVERIFICAÇÃO DE INTEGRIDADE: você guarda, em um manifesto, o hash esperado de cada artefato, obtido de uma fonte confiável; ao baixar, recalcula e compara. Se não bate, REJEITA e investiga a origem. Limites importantes: o hash prova que o conteúdo é IDÊNTICO ao esperado, não que seja bom (uma biblioteca com falha de fábrica passa); e se o manifesto vem do mesmo local do arquivo, quem adulterou o arquivo adultera também o hash publicado. Por isso o manifesto deve ficar sob seu controle (versionado e revisado) ou ser protegido por assinatura.'
          ),
          sl(
            'Simulação: verificação de hash e lista de materiais',
            'A simulação didática em Python puro abaixo calcula o manifesto de três artefatos fictícios (bytes em memória), simula a adulteração de um deles em um espelho externo e compara os hashes. Depois mostra a diferença entre referência flutuante e fixada e monta uma lista de materiais mínima. O conceito é o mesmo dos gerenciadores reais, que são muito mais complexos. Saída real desta execução (os hashes são determinísticos):',
            `import hashlib

def sha(b):
    return hashlib.sha256(b).hexdigest()

# Artefatos FICTICIOS (bytes em memoria) e o manifesto com hash fixado
bibliotecas = {
    "lib-datas-1.4.2": b"codigo da biblioteca de datas",
    "lib-http-2.0.1": b"codigo da biblioteca http",
    "imagem-base-3.1": b"camadas da imagem base",
}
manifesto = {nome: sha(conteudo) for nome, conteudo in bibliotecas.items()}

# Depois: o conteudo de uma dependencia e adulterado no espelho externo
recebido = dict(bibliotecas)
recebido["lib-http-2.0.1"] = b"codigo da biblioteca http + trecho inesperado"

for nome, conteudo in recebido.items():
    ok = sha(conteudo) == manifesto[nome]
    print(nome, "OK" if ok else "REJEITADO (hash diferente)")

# Referencia flutuante vs fixada
pedidos = ["imagem-base:latest", "imagem-base@sha256:" + manifesto["imagem-base-3.1"][:12] + "..."]
for p in pedidos:
    print(p, "->", "flutuante: muda sem aviso" if p.endswith(":latest") else "fixada")

# Lista de materiais (SBOM) minima
sbom = [{"componente": n, "sha256": h[:12]} for n, h in sorted(manifesto.items())]
print(sbom)

# --- Saída real desta execução ---
# lib-datas-1.4.2 OK
# lib-http-2.0.1 REJEITADO (hash diferente)
# imagem-base-3.1 OK
# imagem-base:latest -> flutuante: muda sem aviso
# imagem-base@sha256:8323a8d9ff80... -> fixada
# [{'componente': 'imagem-base-3.1', 'sha256': '8323a8d9ff80'}, {'componente': 'lib-datas-1.4.2', 'sha256': '1bafdbac7a0d'}, {'componente': 'lib-http-2.0.1', 'sha256': '816d3b7099fd'}]`
          ),
          sl(
            'Lista de materiais (SBOM) e assinatura',
            'A LISTA DE MATERIAIS DE SOFTWARE (SBOM, do inglês software bill of materials) é o inventário dos componentes e versões que compõem um artefato, como uma imagem. Para que serve: quando uma falha é divulgada na biblioteca X, na versão Y, você consulta os inventários e descobre em minutos QUAIS serviços a usam. Limite: o inventário diz o que existe, não se é vulnerável nem se é seguro.\n\nASSINATURA (em conceito): quem publica usa uma chave privada para produzir uma assinatura sobre o artefato; qualquer pessoa verifica com a chave pública correspondente. A assinatura prova duas coisas, a integridade e a ORIGEM (quem publicou), o que o hash sozinho não prova. Em pipelines, uma política de admissão pode recusar executar imagens sem assinatura de uma origem confiável. A chave privada de assinatura deve ficar em local protegido, nunca no repositório.'
          ),
          sl(
            'Operação: imagens enxutas, espelho interno e varredura',
            'Defesas práticas que se combinam: (1) IMAGENS ENXUTAS: menos pacotes na imagem significa menos superfície de ataque e menos falhas para corrigir; (2) ESPELHO INTERNO: copiar as dependências aprovadas para um repositório sob seu controle, em vez de depender de fontes externas a cada build; (3) VARREDURA de vulnerabilidades conhecidas nas imagens e dependências, no pipeline e de forma periódica (imagens antigas ganham falhas novas mesmo sem mudar); (4) RECONSTRUIR as imagens com regularidade para trazer correções; (5) execução com privilégio mínimo, para limitar o dano se algo malicioso rodar.\n\nErros comuns: confiar em uma imagem só porque é popular, deixar segredos dentro da imagem (nunca: use <SEGREDO> vindo de um cofre em tempo de execução) e ignorar o resultado da varredura por excesso de ruído. Priorize por exposição e gravidade.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Na verificação do manifesto, o hash da «lib-http» recebida do espelho externo não bate com o hash fixado. Qual a conduta adequada?', 'c', [
          'Instalar mesmo assim, pois a versão é a mesma indicada no nome do pacote',
          'Atualizar o manifesto com o novo hash para que a verificação volte a passar',
          'Rejeitar o artefato e investigar a origem da diferença',
          'Instalar em produção e acompanhar os registros por alguns dias'
        ], 'Hash diferente significa conteúdo diferente do esperado; o certo é rejeitar e investigar. O nome da versão não prova o conteúdo; trocar o hash do manifesto jogaria fora a proteção; e instalar para ver o que acontece expõe a produção.'),
        mcq('q2', 'Um Dockerfile usa uma imagem de base com a etiqueta "latest". Qual o principal risco para a segurança e a confiabilidade?', 'd', [
          'A etiqueta "latest" é bloqueada por provedores de nuvem e, por isso, o build falha assim que a imagem é referenciada em produção pela política padrão do provedor',
          'A imagem fica maior e mais lenta, mas a segurança não muda',
          'Só imagens públicas têm esse risco; imagens privadas estão protegidas',
          'O conteúdo pode mudar entre duas construções sem revisão, tornando o build irreprodutível e deixando entrar versões não verificadas'
        ], 'Etiquetas móveis são ponteiros que podem passar a apontar para outro conteúdo; fixar por digest remove a ambiguidade. Não há bloqueio automático, o risco não é de tamanho e imagens privadas também podem ser adulteradas ou ficar desatualizadas.'),
        mcq('q3', 'Uma equipe publica o arquivo da dependência e, ao lado, o hash esperado, no mesmo site. Por que isso é uma proteção fraca?', 'd', [
          'Porque hashes só funcionam para arquivos de texto',
          'Porque o hash ao lado do arquivo é criptografado e ninguém consegue ler',
          'Porque o hash muda a cada download, mesmo sem alteração do arquivo',
          'Quem consegue alterar o arquivo naquele site consegue alterar também o hash ao lado; o hash precisa vir de um canal sob seu controle ou de uma assinatura'
        ], 'Hash e arquivo no mesmo local compartilham o mesmo ponto de falha: o atacante troca os dois. Hashes valem para qualquer arquivo, não são criptografia e são determinísticos para o mesmo conteúdo.'),
        fill('q4', 'Na simulação, a função que calcula o resumo dos bytes de cada artefato vem da biblioteca hashlib. Complete.', `def sha(b):
    return hashlib.___(b).hexdigest()`, ['sha256'], 'sha256 gera o resumo de 64 caracteres hexadecimais usado para comparar com o manifesto.'),
        mcq('q5', 'Foi divulgada uma falha na biblioteca "lib-http" versão 2.0.1. A empresa tem dezenas de serviços e mantém uma lista de materiais para cada imagem. Qual a vantagem imediata dessa lista?', 'b', [
          'Atualizar automaticamente a biblioteca nos serviços da empresa, trocando a versão afetada pela corrigida sem intervenção da equipe',
          'Consultar os inventários para saber quais serviços incluem exatamente essa biblioteca e versão, priorizando a correção',
          'Provar que a falha não afeta nenhum serviço da empresa',
          'Impedir que a falha seja explorada enquanto a correção não chega'
        ], 'A lista de materiais é um inventário: responde onde o componente está. Ela não corrige, não prova ausência de risco e não bloqueia exploração por si só; apenas orienta a resposta.'),
        mcq('q6', 'Uma equipe fixa todas as versões e passa um ano sem tocar nas dependências, "para ficar seguro". Qual o problema?', 'c', [
          'Versões fixas deixam de ser verificáveis por hash depois de alguns meses, pois o resumo expira',
          'Fixar é um erro; o correto é usar a versão mais recente automaticamente, sem revisão',
          'As correções de segurança não chegam; falta atualização regular, revisada e testada',
          'Não há problema, porque falhas só aparecem em versões novas e as antigas já foram testadas'
        ], 'Fixar dá previsibilidade, mas congela também as correções; o equilíbrio é atualizar de forma controlada. O hash continua válido, usar sempre o mais recente sem revisar traz de volta a mudança inesperada, e falhas são descobertas também em versões antigas.'),
        mcq('q7', 'O que uma assinatura digital de imagem acrescenta em relação ao hash sozinho?', 'a', [
          'Prova a origem (quem publicou) além da integridade, pois só o detentor da chave privada produz a assinatura verificável pela chave pública',
          'Garante que a imagem assinada não contém falhas de segurança conhecidas, pois o publicador a revisou antes de assinar e dispensa novas verificações',
          'Substitui a necessidade de varredura de vulnerabilidades',
          'Criptografa o conteúdo da imagem para que ninguém a leia'
        ], 'A assinatura liga o artefato a uma identidade de publicação. Ela não atesta ausência de falhas, não substitui varredura e não é cifragem de conteúdo.'),
        fill('q8', 'Na simulação, o artefato é aceito quando o hash recalculado é igual ao do manifesto. Complete a variável usada na decisão.', `ok = sha(conteudo) == manifesto[nome]
print(nome, "OK" if ___ else "REJEITADO")`, ['ok'], 'A variável ok guarda o resultado da comparação entre o hash recalculado e o esperado.')
      ]
    },
    {
      id: 'cca-31-privacidade-por-design-e-residencia',
      title: 'Privacidade por design e residência de dados',
      goal: 'Aplicar retenção, residência, pseudonimização (que não é anonimização), segregação e eliminação como decisões de arquitetura, com visão geral da LGPD.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Privacidade como requisito de arquitetura',
            'Privacidade por design significa decidir, no desenho, quais dados coletar, para quê, onde guardar, por quanto tempo e quem acessa, em vez de remendar depois. Pilares: MINIMIZAÇÃO (coletar só o necessário para a finalidade), FINALIDADE declarada, RETENÇÃO limitada, SEGURANÇA e SEGREGAÇÃO. Em visão geral, a LGPD (Lei 13.709/2018) fala do controlador (decide sobre o tratamento), do operador (trata em nome do controlador, como um provedor de nuvem ou um serviço de e-mail em nuvem), da finalidade, da minimização, da segurança e da transferência internacional. Isto NÃO substitui orientação jurídica: bases legais, prazos e obrigações específicas devem ser definidos com o jurídico e o encarregado.\n\nA responsabilidade compartilhada vale aqui: o provedor protege a infraestrutura, mas a decisão de quais dados guardar e por quanto tempo continua sendo do cliente. Já vimos privacidade em um nível introdutório no intermediário; aqui o foco são os mecanismos técnicos.'
          ),
          sl(
            'Retenção e eliminação de verdade',
            'RETENÇÃO é por quanto tempo cada tipo de dado é guardado; ELIMINAÇÃO é apagá-lo ao fim. O prazo vem da finalidade e de obrigações legais, definido com o jurídico, não por conveniência técnica. Um erro clássico é a retenção infinita "por via das dúvidas": mais dados guardados, mais risco em um vazamento.\n\nEliminar de verdade exige mapear TODAS as cópias: banco principal, réplicas, backups, caches, índices de busca, arquivos exportados, registros e ambientes de teste. Apagar só do banco principal e deixar a cópia nos backups por anos descumpre a política. Técnica conceitual: criptografar cada conjunto de dados com uma chave própria e eliminar a CHAVE ao fim do prazo (as cópias ficam ilegíveis); exige gestão de chaves cuidadosa e não dispensa a eliminação planejada das cópias onde possível.'
          ),
          sl(
            'Residência e segregação',
            'RESIDÊNCIA de dados é o local (região, país) onde eles são armazenados e processados. Pode haver requisito contratual ou legal sobre isso, e a transferência internacional de dados pessoais tem regras (em visão geral na LGPD; confirmar com o jurídico). Em arquitetura, a promessa de residência é quebrada com facilidade por detalhes: a réplica de backup em outra região, a telemetria enviada a um serviço fora, o cache global de CDN, o suporte do fornecedor acessando de outro país. Revise TODOS os fluxos, não só o banco.\n\nSEGREGAÇÃO é separar: ambientes (produção x teste, nunca copiando dados reais de clientes para teste: use dados sintéticos ou mascarados), inquilinos, e sensibilidade (dados pessoais sensíveis em contas, redes e chaves próprias, com acesso mais restrito). Segregar reduz o raio de impacto de um erro de permissão ou de um vazamento.'
          ),
          sl(
            'Pseudonimização não é anonimização',
            'PSEUDONIMIZAR é substituir um identificador (como o CPF) por um código, de modo que o dado não aponte diretamente para a pessoa, mas ainda seja possível reidentificar quem tem a chave ou a tabela de correspondência. ANONIMIZAR é tornar a reidentificação inviável por meios razoáveis, o que é muito mais difícil do que parece (cruzar poucos atributos pode reidentificar alguém). Por isso dado apenas pseudonimizado continua exigindo proteção como dado pessoal; o que muda é que o risco cai e a análise pode ser feita sem expor a identidade (confirme o enquadramento com o jurídico).\n\nPor que HMAC e não um hash simples do CPF? O CPF tem formato conhecido e um conjunto limitado de valores: qualquer pessoa consegue calcular o hash simples de muitos candidatos e comparar. O HMAC mistura uma CHAVE SECRETA ao cálculo: sem a chave, não há como reproduzir o código. A chave fica em cofre de segredos, separada dos dados; guardar a chave junto com os dados anula a proteção.'
          ),
          sl(
            'Simulação: pseudônimo com HMAC e retenção',
            'Simulação didática em Python puro, com dados fictícios (CPF claramente falso) e chaves apenas placeholders: calcula um pseudônimo com HMAC-SHA256, mostra o efeito de usar outra chave e aplica uma política de retenção por tipo de registro com uma data fixa de referência. Em produção as chaves vêm de um cofre, e a eliminação precisa cobrir cópias e backups. Saída real (determinística):',
            `import hmac, hashlib
from datetime import date, timedelta

# Chaves apenas ilustrativas (placeholders); em producao viriam de um cofre de segredos
CHAVE_A = b"<SEGREDO-A-do-cofre>"
CHAVE_B = b"<SEGREDO-B-do-cofre>"

def pseudonimo(chave, valor):
    return hmac.new(chave, valor.encode(), hashlib.sha256).hexdigest()[:12]

cpf = "000.000.000-00"  # claramente ficticio
print("mesma chave, mesmo dado  :", pseudonimo(CHAVE_A, cpf), pseudonimo(CHAVE_A, cpf))
print("outra chave              :", pseudonimo(CHAVE_B, cpf))
tabela_de_reversao = {pseudonimo(CHAVE_A, cpf): cpf}
print("com a tabela guardada, volta ao titular:", tabela_de_reversao[pseudonimo(CHAVE_A, cpf)])

# Retencao: elimina o que passou do prazo
hoje = date(2026, 6, 1)
politica_dias = {"log_acesso": 90, "pedido": 365 * 5}
registros = [
    ("log_acesso", date(2026, 1, 10)),
    ("log_acesso", date(2026, 5, 20)),
    ("pedido", date(2024, 3, 2)),
    ("pedido", date(2020, 1, 15)),
]
for tipo, criado in registros:
    vence = criado + timedelta(days=politica_dias[tipo])
    print(tipo, criado, "->", "ELIMINAR" if vence < hoje else "manter ate " + str(vence))

# --- Saída real desta execução ---
# mesma chave, mesmo dado  : d7e22174fe42 d7e22174fe42
# outra chave              : 9e55084f283c
# com a tabela guardada, volta ao titular: 000.000.000-00
# log_acesso 2026-01-10 -> ELIMINAR
# log_acesso 2026-05-20 -> manter ate 2026-08-18
# pedido 2024-03-02 -> manter ate 2029-03-01
# pedido 2020-01-15 -> ELIMINAR`
          ),
          sl(
            'Interpretando e armadilhas',
            'Na saída: a mesma chave e o mesmo dado geram o mesmo pseudônimo, o que permite juntar tabelas sem expor o CPF; outra chave gera outro código (por isso rotacionar a chave quebra a junção com dados antigos e exige planejamento). A tabela de correspondência guardada permite voltar ao titular: ela é dado pessoal e precisa de proteção forte e acesso mínimo. Na retenção, o log de janeiro (90 dias) vence e é eliminado, o de maio ainda é mantido, e o pedido de 2020 passou do prazo de cinco anos do exemplo (prazo fictício, definido na vida real com o jurídico).\n\nArmadilhas: chamar de "anonimizado" um dado só pseudonimizado; guardar a chave ao lado dos dados; eliminar no banco e esquecer backups e cópias de análise; copiar produção para teste; réplicas em região não prevista. Direitos dos titulares (acesso, correção, eliminação, entre outros) exigem que você saiba ONDE cada dado está: o mapeamento é parte do desenho.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma empresa troca o CPF de cada cliente por um código HMAC e declara que os dados agora estão "anonimizados". O que está errado?', 'b', [
          'Nada de errado: como o HMAC é matematicamente irreversível, o resultado já é anonimização e dispensa outras medidas de proteção ou de controle de acesso',
          'Quem tem a chave ou a tabela de correspondência ainda consegue reidentificar o titular; trata-se de pseudonimização, que continua exigindo proteção',
          'O erro é só de nomenclatura e não muda nenhuma obrigação de proteção',
          'Seria anonimização se o código fosse mais curto'
        ], 'O código é reproduzível por quem detém a chave e pode ser ligado ao titular por uma tabela guardada, então a reidentificação continua possível. A irreversibilidade matemática não basta como anonimização, o tamanho do código é irrelevante, e a distinção afeta as medidas de proteção.'),
        mcq('q2', 'Por que usar HMAC com chave secreta em vez do SHA-256 simples do CPF?', 'a', [
          'O conjunto de CPFs é pequeno e estruturado; sem chave, qualquer um calcula hashes de candidatos e compara, enquanto com a chave secreta o código não é reproduzível',
          'Porque o HMAC é mais rápido de calcular que o SHA-256 simples',
          'Porque o SHA-256 simples muda o resultado a cada execução',
          'Porque o HMAC dispensa guardar qualquer segredo'
        ], 'A chave impede a reprodução dos códigos por terceiros. HMAC não é escolhido por velocidade, o SHA-256 simples é determinístico (mesma entrada, mesmo resultado) e o HMAC exige, sim, um segredo bem guardado.'),
        mcq('q3', 'Um pedido de eliminação é atendido apagando o cadastro do banco principal, mas os dados continuam nos backups e em uma réplica de análise por anos. Qual o problema?', 'c', [
          'Não há problema, pois backups e réplicas de análise não contam como armazenamento de dados pessoais para fins de eliminação prevista na política de retenção',
          'O problema é só de custo de armazenamento',
          'A eliminação ficou incompleta: é preciso mapear todas as cópias (backups, réplicas, caches, exportações) e tratá-las na política',
          'Só seria problema se a réplica estivesse em outro país'
        ], 'Os dados continuam sendo tratados enquanto existirem cópias recuperáveis. Backups contam, o problema não é financeiro e a localização da réplica agrava, mas não é a única fonte de risco.'),
        fill('q4', 'Na simulação, o pseudônimo é calculado com a função hmac.new usando como algoritmo de resumo o SHA-256. Complete.', `return hmac.new(chave, valor.encode(), hashlib.___).hexdigest()[:12]`, ['sha256'], 'O terceiro argumento de hmac.new indica o algoritmo de resumo, aqui hashlib.sha256.'),
        mcq('q5', 'A equipe quer ativar a cópia de segurança do banco para uma região em outro país "por segurança". O contrato exige que dados pessoais fiquem no Brasil. O que fazer?', 'd', [
          'Ativar a cópia, pois backup é uma cópia técnica de segurança e não é considerado tratamento de dados pessoais pelo contrato nem pela lei, conforme já entendido pela equipe técnica',
          'Ativar e desligar a criptografia para facilitar a restauração',
          'Ativar e avisar os clientes só se houver um incidente',
          'Verificar a exigência de residência e as regras de transferência internacional com o jurídico antes de ativar, escolhendo uma região permitida'
        ], 'A cópia também é tratamento e pode violar o requisito de residência; escolher região permitida resolve. Backup conta, desligar criptografia piora o risco, e avisar só depois do incidente não corrige o descumprimento.'),
        mcq('q6', 'Para testar uma nova versão, desenvolvedores pedem uma cópia do banco de produção, com clientes reais. Qual a alternativa que respeita segregação e minimização?', 'c', [
          'Copiar tudo para o teste, desde que esse ambiente fique isolado e sem acesso à internet',
          'Copiar só os clientes mais antigos, que representam menos risco para a empresa',
          'Usar dados sintéticos ou mascarados no teste, mantendo os reais só em produção',
          'Copiar tudo para o ambiente de teste e apagar a cópia só depois de um ano de uso contínuo'
        ], 'Teste não precisa de pessoas reais; dados sintéticos ou mascarados evitam ampliar a superfície de risco. Isolar na rede não elimina o risco interno, a idade do cliente não muda a natureza do dado, e um ano de exposição é longo demais para uma necessidade que nem existe.'),
        mcq('q7', 'Na simulação, o mesmo CPF fictício gera o pseudônimo "d7e22174fe42" com a chave A e "9e55084f283c" com a chave B. Que consequência isso traz ao rotacionar a chave?', 'b', [
          'Nenhuma: o pseudônimo é independente da chave',
          'Os pseudônimos novos não casam com os antigos, então junções entre tabelas antigas e novas quebram a menos que se replaneje ou se recalcule tudo',
          'Os dados antigos passam a ser anônimos automaticamente',
          'A rotação faz o HMAC reconstruir o CPF original'
        ], 'Como o código depende da chave, trocá-la muda os códigos e quebra a correlação. O pseudônimo depende sim da chave, a rotação não anonimiza e o HMAC não é reversível por si.'),
        fill('q8', 'Para calcular a data de vencimento somando dias a uma data, a simulação usa uma classe do módulo datetime. Complete.', `from datetime import date, timedelta
vence = criado + ___(days=politica_dias[tipo])`, ['timedelta'], 'A classe timedelta representa uma duração (aqui, os dias de retenção) e pode ser somada a uma date.')
      ]
    },
    {
      id: 'cca-32-conformidade-continua-e-evidencias',
      title: 'Conformidade contínua e evidências',
      goal: 'Transformar requisitos em controles verificados automaticamente, coletar evidências confiáveis, tratar desvios e exceções e entender o papel e os limites do apoio jurídico e de auditoria.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Da auditoria anual à verificação contínua',
            'Em muitas organizações a conformidade é um evento: uma vez por ano, alguém coleta capturas de tela e planilhas, e o resultado vale como retrato daquele dia. Na nuvem a configuração muda o tempo todo (um recurso criado hoje pode violar uma regra amanhã), então o retrato envelhece rápido. CONFORMIDADE CONTÍNUA é verificar os controles de forma automática e frequente, guardando o resultado como evidência.\n\nNormas e referenciais (por exemplo ISO/IEC 27001, SOC 2, PCI DSS, e a própria LGPD em visão geral) exigem controles e evidência de que funcionam; cada um tem escopo e requisitos próprios. Ressalva importante: automação ajuda a MANTER e COMPROVAR controles, mas não substitui o apoio jurídico e de auditoria; quem avalia conformidade e emite certificação é o processo próprio de cada norma, com auditor independente quando aplicável. Ver tudo "verde" em um painel não é, por si só, estar conforme. O tema de código/IaC está no curso de Infraestrutura como Código; aqui o foco é inventário, verificação e evidência na nuvem.'
          ),
          sl(
            'Controles como declaração + teste',
            'Um CONTROLE é uma regra verificável, do tipo "nenhum armazenamento de objetos é público", "todo disco é criptografado", "todo recurso tem dono e etiqueta". Cada controle tem: uma declaração clara, um TESTE automático que devolve conforme ou não conforme, um dono responsável e uma frequência. Há controles PREVENTIVOS (impedem a criação do recurso fora do padrão) e DETECTIVOS (verificam depois e abrem desvio). Combine os dois: a prevenção falha em lacunas, a detecção pega o que escapou.\n\nO teste só vale se a COBERTURA for completa: ele verifica o que está no inventário. Um recurso criado fora do processo e ausente do inventário nunca será checado, e o painel ficará verde enquanto o risco existe. Por isso o inventário deve ser descoberto da própria API da nuvem, não de uma planilha mantida à mão.'
          ),
          sl(
            'Evidências que se sustentam',
            'EVIDÊNCIA é o registro que prova que um controle foi verificado. Uma boa evidência tem: ORIGEM (de qual sistema e consulta), DATA e hora, ESCOPO (quais recursos), INTEGRIDADE (um hash do pacote, para mostrar que não foi alterada depois) e REPRODUTIBILIDADE (outra pessoa consegue repetir a consulta e chegar ao mesmo tipo de resultado). Guarde em local com retenção definida e acesso restrito, preferencialmente imutável.\n\nCuidado de privacidade: evidência não deve conter dados pessoais desnecessários. Uma captura de tela de uma tela de clientes como "prova" cria um novo repositório de dados pessoais; prefira a exportação da configuração (por exemplo, "bucket X: acesso público = não") com carimbo de tempo. Evite também evidência frágil: texto digitado manualmente ("conferido, ok") sem origem verificável não resiste a uma auditoria.'
          ),
          sl(
            'Simulação: verificador de controles',
            'A simulação didática em Python puro percorre um inventário fictício com quatro recursos, aplica três controles, trata uma exceção formal e gera um pacote de evidências com hash. Um serviço real é muito mais complexo, mas o raciocínio é este. Saída real (determinística):',
            `import json, hashlib

# Inventario FICTICIO de recursos
recursos = [
    {"id": "bucket-logs", "publico": False, "criptografado": True, "retencao_dias": 90},
    {"id": "bucket-site", "publico": True, "criptografado": True, "retencao_dias": 30},
    {"id": "bucket-exportacao", "publico": False, "criptografado": False, "retencao_dias": 0},
    {"id": "banco-clientes", "publico": False, "criptografado": True, "retencao_dias": 365},
]
# Excecao formal: recurso, controle, justificativa e prazo
excecoes = {("bucket-site", "C1"): "site publico aprovado ate 2026-12-31"}

controles = {
    "C1": ("sem acesso publico", lambda r: not r["publico"]),
    "C2": ("criptografia em repouso", lambda r: r["criptografado"]),
    "C3": ("retencao definida", lambda r: r["retencao_dias"] > 0),
}

evidencias = []
for r in recursos:
    for cod, (nome, regra) in controles.items():
        if regra(r):
            estado = "conforme"
        elif (r["id"], cod) in excecoes:
            estado = "excecao"
        else:
            estado = "DESVIO"
        evidencias.append({"recurso": r["id"], "controle": cod + " " + nome, "estado": estado})

for e in evidencias:
    if e["estado"] != "conforme":
        print(e)

corpo = json.dumps(evidencias, sort_keys=True).encode()
print("verificacoes:", len(evidencias), "| desvios:", sum(e["estado"] == "DESVIO" for e in evidencias))
print("hash do pacote de evidencias:", hashlib.sha256(corpo).hexdigest()[:16])

# --- Saída real desta execução ---
# {'recurso': 'bucket-site', 'controle': 'C1 sem acesso publico', 'estado': 'excecao'}
# {'recurso': 'bucket-exportacao', 'controle': 'C2 criptografia em repouso', 'estado': 'DESVIO'}
# {'recurso': 'bucket-exportacao', 'controle': 'C3 retencao definida', 'estado': 'DESVIO'}
# verificacoes: 12 | desvios: 2
# hash do pacote de evidencias: cf8d4b00d5bb31d6`
          ),
          sl(
            'Desvios, exceções e o falso verde',
            'Na saída: o "bucket-site" falha no controle C1 (é público), mas há uma EXCEÇÃO registrada, então o estado é "excecao" e não "DESVIO". Já o "bucket-exportacao" falha em criptografia e retenção: dois DESVIOS sem justificativa. O pacote tem 12 verificações (4 recursos x 3 controles).\n\nUma EXCEÇÃO bem feita tem: justificativa, quem aprovou, PRAZO DE VALIDADE (ela expira e precisa ser renovada) e, quando possível, um controle compensatório. Exceção sem prazo vira desvio permanente escondido. Um DESVIO gera um item de correção com dono e prazo proporcional à gravidade; meça o tempo até corrigir. Quem tem o desvio não aprova a própria exceção (segregação de funções).\n\nDois "falsos verdes" comuns: inventário incompleto (o recurso fora do inventário não é testado) e controle que mede um substituto errado (checar se existe uma política escrita, não se o recurso a obedece).'
          ),
          sl(
            'Auditoria: a trilha e o apoio especializado',
            'Quando o auditor chega, o que ele examina é a TRILHA: quais controles existem, quem os definiu e mudou, as evidências de cada período, os desvios e como foram tratados, e as exceções com seus prazos. Por isso as mudanças nos próprios controles também precisam de histórico (versionamento e aprovação). Auditores costumam trabalhar por amostragem; ter evidência contínua facilita responder para qualquer período.\n\nLimites: a ferramenta cobre o que é configurável e mensurável; muitos requisitos envolvem pessoas, processos e contratos (treinamento, resposta a incidentes, acordos com operadores). A interpretação de leis e normas cabe ao jurídico e à auditoria, e não se deve afirmar que um provedor "é conforme" por tê-lo escolhido: a responsabilidade pela sua parte continua sendo do cliente (responsabilidade compartilhada).'
          )
        ]
      },
      questions: [
        mcq('q1', 'A auditoria anual aprovou a empresa em março. Em abril, alguém cria um armazenamento de objetos público por engano e ninguém percebe até a próxima auditoria. Qual a vantagem da conformidade contínua nesse caso?', 'a', [
          'O controle automatizado detectaria o desvio em horas ou dias, abrindo um item de correção antes da próxima auditoria',
          'Ela impede, por si só, que qualquer recurso público seja criado em qualquer conta, eliminando a necessidade de revisão posterior',
          'Ela dispensa a auditoria anual, já que tudo é verificado',
          'Ela garante que o recurso não terá dados pessoais'
        ], 'A verificação frequente encurta o tempo de exposição. A prevenção é outro mecanismo (controle preventivo), a verificação contínua não substitui a auditoria independente, e o conteúdo do recurso não é garantido por ela.'),
        mcq('q2', 'O painel mostra 100% dos recursos conformes, mas um recurso criado diretamente pelo console, fora do processo, está público e não consta do inventário. Qual a causa do falso verde?', 'd', [
          'O controle de acesso público está incorreto e deveria ser removido da lista de controles',
          'Falha do provedor de nuvem ao calcular as porcentagens exibidas no painel de conformidade',
          'O recurso público é compatível com qualquer norma, por isso não aparece nas listas de desvios',
          'Cobertura incompleta: o teste só verifica o que está no inventário'
        ], 'Sem recurso no inventário, não há teste; descobrir recursos pela API fecha a lacuna. Remover o controle esconderia o risco, o painel só reflete o inventário recebido, e ser público não é compatível com todo contexto.'),
        mcq('q3', 'Qual conjunto descreve uma exceção formal bem feita?', 'c', [
          'Um comentário no código dizendo que a regra pode ser ignorada neste recurso',
          'Desligar o controle em toda a conta até que o desvio seja resolvido, enquanto a equipe prepara e valida a correção definitiva do problema',
          'Justificativa, aprovador diferente do dono do recurso, prazo de validade e, quando possível, controle compensatório',
          'Uma aprovação verbal do dono do recurso, sem prazo, para agilizar'
        ], 'Exceção é uma decisão registrada, limitada no tempo e aprovada por quem tem autoridade distinta do interessado. Comentário informal não deixa trilha, desligar o controle global apaga a proteção dos demais recursos, e aprovação verbal sem prazo vira desvio permanente.'),
        fill('q4', 'Na simulação, quando um controle falha e não há exceção registrada, o estado gravado na evidência é uma palavra em maiúsculas. Complete.', `else:
    estado = "___"`, ['DESVIO'], 'O estado DESVIO sinaliza falha sem exceção, exigindo item de correção com dono e prazo.'),
        mcq('q5', 'Para provar que um bucket não é público, a equipe anexa uma captura de tela do painel de clientes de um produto. Qual a melhor alternativa de evidência?', 'b', [
          'Uma frase escrita à mão dizendo "conferido, ok", assinada por quem conferiu',
          'Uma exportação da configuração (recurso, atributo, valor) com data e hash, sem dados de clientes',
          'Guardar a captura de tela em uma pasta compartilhada aberta para facilitar o acesso do auditor',
          'Descartar a evidência e confiar no relatório do provedor'
        ], 'Evidência deve ter origem, data e integridade e não carregar dados pessoais. Texto manual não é reprodutível, pasta aberta amplia a exposição, e o relatório do provedor não cobre a configuração do cliente.'),
        mcq('q6', 'O painel automatizado mostra todos os controles verdes. A diretoria quer anunciar que a empresa "está certificada e em conformidade com a LGPD". O que responder?', 'd', [
          'Pode anunciar, pois os controles técnicos verdes nos testes automatizados equivalem a uma certificação formal e a uma declaração de conformidade com a lei',
          'Pode anunciar, se o provedor de nuvem for conhecido por ser seguro',
          'Só não pode anunciar se houver mais de um desvio aberto',
          'O painel apoia a manutenção dos controles técnicos, mas conformidade e certificação dependem do escopo, de processos e da avaliação do jurídico e de auditoria'
        ], 'Verde em testes técnicos cobre parte dos requisitos; certificação e interpretação legal têm processo próprio. Escolher um provedor não transfere a responsabilidade do cliente, e a existência de zero desvios ainda não completa o escopo.'),
        mcq('q7', 'Quem aprova a exceção de um desvio descoberto no ambiente da equipe de dados?', 'a', [
          'Alguém com autoridade de risco independente da equipe de dados',
          'O próprio líder da equipe de dados, que é quem conhece melhor o contexto do recurso',
          'O sistema automático de verificação, ao detectar que o recurso está em uso',
          'Qualquer pessoa da equipe de dados, desde que registre o motivo no chamado'
        ], 'Quem tem interesse no resultado não deve aprová-lo sozinho. O contexto da equipe pode ser levado como justificativa, mas a decisão é independente; o sistema automático apenas mede, e a aprovação livre por qualquer um perde a responsabilização.'),
        fill('q8', 'Para que o hash do pacote de evidências seja reproduzível, a serialização em JSON ordena as chaves. Complete o valor do parâmetro.', `corpo = json.dumps(evidencias, sort_keys=___).encode()`, ['True'], 'Com sort_keys=True a ordem das chaves é fixa, então o mesmo conteúdo gera sempre o mesmo hash.')
      ]
    },
    {
      id: 'cca-33-custo-e-economia-de-unidade',
      title: 'Custo e economia de unidade',
      goal: 'Medir o custo por requisição, usuário e transação, alocar custos compartilhados com critério e interpretar custos médios com cuidado, em unidades fictícias.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Por que o custo total engana',
            'A fatura total de nuvem cresce quando o negócio cresce, e isso pode ser bom. Um aumento de 40% no gasto com um aumento de 60% nos pedidos significa que cada pedido ficou mais barato. Para decidir, você precisa relacionar custo e VALOR entregue: é a ECONOMIA DE UNIDADE (unit economics), o custo para entregar uma unidade de algo que importa ao negócio.\n\nTodas as contas desta lição são em unidades fictícias (U$ fictício), feitas pelo próprio código. Não há preços reais nem comparação entre provedores. O tema de FinOps já foi visto no curso de Modelos de Nuvem (na visão de quem consome) e no intermediário deste curso; aqui o foco é ligar custo às métricas da arquitetura.'
          ),
          sl(
            'Escolhendo a unidade',
            'Unidades comuns: CUSTO POR REQUISIÇÃO (ou por mil requisições), útil para APIs; CUSTO POR USUÁRIO ATIVO, para produtos com contas; CUSTO POR TRANSAÇÃO (pedido, pagamento, documento processado), próxima do negócio. A escolha certa é a que acompanha o que o cliente paga ou o valor percebido: para um produto de assinatura, custo por cliente ativo comparado à receita por cliente; para um marketplace, custo por pedido.\n\nErro comum: dividir pelo que é fácil de medir, e não pelo que gera valor (custo por requisição de uma API que gera mais ou menos chamadas conforme a versão do cliente pode induzir a decisões erradas). Outro erro é comparar custos de unidades diferentes entre equipes sem normalizar. Defina a unidade com o time de produto antes de construir o painel.'
          ),
          sl(
            'Alocação: direta, compartilhada e não atribuída',
            'Parte dos custos tem dono claro por etiqueta (a função do produto A): ALOCAÇÃO DIRETA. Outra parte é COMPARTILHADA (o banco usado por vários produtos, a rede, a observabilidade) e precisa de um critério de rateio: proporcional ao uso (requisições, armazenamento), por partes iguais ou por valor fixo. Cada critério cria um incentivo: partes iguais fazem produto pequeno subsidiar o grande e desestimulam otimizar; proporcional ao uso premia quem reduz consumo, mas precisa de medição confiável.\n\nHá ainda o custo NÃO ATRIBUÍDO, de recursos sem etiqueta. Meça a fração e trate: etiqueta obrigatória na criação (prevenção), relatório de recursos sem dono (detecção) e, como paliativo, ratear o resto proporcionalmente. A etiquetagem não pode conter dados pessoais.'
          ),
          sl(
            'Simulação: custo por unidade e rateio',
            'Simulação didática em Python puro: um mês fictício de uma loja online, em U$ fictício. Calcula custo por mil requisições, por usuário ativo e por pedido, compara dois critérios de rateio do banco compartilhado e mede o custo sem etiqueta. Saída real (determinística):',
            `# Contas em U$ ficticio. Mes ficticio de uma loja online.
custo = {"computacao": 6000.0, "banco": 3000.0, "rede": 1000.0, "observabilidade": 800.0, "sem_etiqueta": 1200.0}
requisicoes = 12_000_000
usuarios_ativos = 40_000
pedidos = 150_000
total = sum(custo.values())
print("custo total:", total)
print("por 1000 requisicoes:", round(total / requisicoes * 1000, 3))
print("por usuario ativo   :", round(total / usuarios_ativos, 3))
print("por pedido          :", round(total / pedidos, 3))

# Rateio de custo compartilhado (banco) entre 3 produtos: por uso x partes iguais
uso = {"app": 7_000_000, "api-parceiros": 4_000_000, "relatorios": 1_000_000}
banco = custo["banco"]
soma = sum(uso.values())
print("produto        proporcional  igual")
for p, u in uso.items():
    print(f"{p:14s} {banco * u / soma:10.1f} {banco / len(uso):8.1f}")

# Custo nao atribuido: etiquetas faltando
print("nao atribuido: %.1f%% do total" % (custo["sem_etiqueta"] / total * 100))

# --- Saída real desta execução ---
# custo total: 12000.0
# por 1000 requisicoes: 1.0
# por usuario ativo   : 0.3
# por pedido          : 0.08
# produto        proporcional  igual
# app                1750.0   1000.0
# api-parceiros      1000.0   1000.0
# relatorios          250.0   1000.0
# nao atribuido: 10.0% do total`
          ),
          sl(
            'Lendo os números',
            'Total de 12000 para 12 milhões de requisições dá 1,0 por mil; para 40 mil usuários, 0,3 por usuário; para 150 mil pedidos, 0,08 por pedido. No rateio do banco (3000): o produto "app" usa 7 dos 12 milhões de requisições e paga 1750 no critério proporcional contra 1000 em partes iguais; "relatorios" usa 1 milhão e pagaria 250 proporcionalmente, mas 1000 em partes iguais, ou seja, subsidia os demais. 10% do custo está sem etiqueta: dinheiro sem dono.\n\nCuidados: custo MÉDIO por unidade difere do custo MARGINAL (o custo de mais uma unidade). Parte do custo é fixa (um banco ligado custa igual com mais ou menos pedidos), então o custo médio cai com o volume; isso não prova que escalar seja barato, porque saltos de capacidade criam degraus. Não projete linearmente sem entender o que é fixo e o que é variável.'
          ),
          sl(
            'Usando a economia de unidade nas decisões',
            'Com a métrica, as decisões ficam concretas: um cache reduz o custo por requisição? Migrar de uma máquina para função sob demanda melhora o custo por pedido em baixo volume e piora em alto volume? (aprofundado no curso de Modelos de Nuvem e no ponto de equilíbrio entre modelos.) Defina uma META por unidade (por exemplo, "custo por pedido abaixo de X") e alertas quando ela se afasta; acompanhe a tendência, não só o valor.\n\nBoas práticas: publique o painel para os donos dos produtos (custo visível muda comportamento), revise critérios de rateio periodicamente, trate custo como atributo de qualidade ao lado de desempenho e segurança, e jamais corte controles de segurança ou de privacidade só para baixar a métrica: custo menor com risco inaceitável é má economia.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Em um mês fictício, a fatura foi de 9000 U$ fictício para 3 milhões de requisições. Qual o custo por mil requisições?', 'b', [
          '0,30 U$ fictício',
          '3,0 U$ fictício',
          '30,0 U$ fictício',
          '3000 U$ fictício'
        ], 'Divide-se 9000 por 3.000.000 e multiplica-se por 1000, o que dá 3,0. As demais alternativas erram a ordem de grandeza ao dividir pelo total em vez de por mil requisições ou confundem milhão com mil.'),
        mcq('q2', 'O custo de nuvem de uma loja subiu 40% em um trimestre, enquanto o número de pedidos subiu 60%. Qual a leitura correta?', 'a', [
          'O custo por pedido caiu, o que sugere ganho de eficiência ou de escala, embora valha entender o que é fixo e o que é variável',
          'O custo subiu, então algo está errado e é preciso cortar recursos',
          'Não é possível concluir nada sem comparar com a fatura de outras empresas',
          'O custo por pedido subiu, pois os dois números crescem juntos'
        ], 'Se o custo cresce menos que o volume, o custo por unidade cai. Cortar sem analisar é precipitado, a comparação externa não é necessária para ler a própria tendência, e crescimento conjunto não implica custo unitário crescente.'),
        mcq('q3', 'O banco de 3000 é compartilhado por três produtos, e o relatório usa 1 milhão de 12 milhões de requisições. Com rateio em partes iguais, o que acontece?', 'c', [
          'Cada produto paga exatamente o que usou, pois dividir em partes iguais é o critério mais justo e transparente possível',
          'O produto maior paga mais, porque o sistema detecta o uso',
          'O produto de menor uso paga mais do que consumiu e subsidia os maiores, o que enfraquece o incentivo a otimizar',
          'O custo total do banco diminui'
        ], 'Partes iguais ignoram o uso: o pequeno paga 1000 por uma fatia que valeria 250. Elas não refletem o consumo, nada detecta o uso automaticamente e o total do banco não muda com o critério.'),
        fill('q4', 'Na simulação, o custo por mil requisições divide o total pelas requisições e multiplica por mil. Complete a variável usada no divisor.', `print(round(total / ___ * 1000, 3))`, ['requisicoes'], 'A variável requisicoes guarda o volume de requisições do mês e é o divisor da conta.'),
        mcq('q5', 'Dez por cento dos custos aparecem sem etiqueta e ninguém sabe a quem pertencem. Qual a ação de longo prazo mais eficaz?', 'd', [
          'Ratear esse valor igualmente entre os times de produto e considerar o assunto encerrado por ora sem revisar o critério',
          'Excluir os recursos sem etiqueta imediatamente',
          'Ignorar, pois é uma fração pequena do total',
          'Exigir etiquetas obrigatórias na criação do recurso e acompanhar relatórios de recursos sem dono'
        ], 'Prevenir na origem e detectar o que escapar atacam a causa. Ratear é só paliativo, excluir às cegas pode derrubar serviços, e ignorar mantém dinheiro e risco sem dono.'),
        mcq('q6', 'O custo por pedido caiu 20% depois de um mês de volume maior, em um sistema com um banco de custo fixo. Por que a equipe não deve concluir que dobrar o volume reduzirá o custo por pedido na mesma proporção?', 'd', [
          'Porque o custo por pedido nunca muda com o volume',
          'Porque o volume não afeta o custo em nuvem',
          'Porque só a receita varia com o volume, não o custo',
          'Porque o custo médio mistura parte fixa e variável, e a capacidade cresce em degraus, de modo que o custo marginal pode ser diferente'
        ], 'A parte fixa se dilui até certo ponto, mas saltos de capacidade e custos variáveis mudam o cenário. O custo por unidade se altera com volume e, além disso, os custos de nuvem dependem do consumo.'),
        mcq('q7', 'Um produto vendido por assinatura mensal tem custo de nuvem proporcional ao número de clientes ativos, não ao de requisições. Que métrica de unidade faz mais sentido?', 'a', [
          'Custo por cliente ativo, comparado à receita média por cliente',
          'Custo por mil requisições, porque é a métrica mais fácil de medir e de comparar entre equipes',
          'Custo total mensal, por ser o número da fatura',
          'Custo por hora de servidor'
        ], 'A métrica deve acompanhar o que gera receita: o cliente ativo. Requisições são mais fáceis de medir, mas podem variar sem relação com valor; o total não permite comparar produtos; e horas de servidor ignoram a razão de negócio.'),
        fill('q8', 'Para calcular o custo por pedido, a simulação divide o total por uma variável do mês. Complete.', `print("por pedido:", round(total / ___, 2))`, ['pedidos'], 'O divisor é a quantidade de pedidos do mês (variável pedidos).')
      ]
    },
    {
      id: 'cca-34-finops-previsao-e-anomalias',
      title: 'FinOps: previsão, compromissos e anomalias de custo',
      goal: 'Prever gastos com um modelo simples, avaliar compromissos de uso contra o sob demanda e detectar anomalias de custo com um método robusto, em unidades fictícias.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Prever é planejar, não adivinhar',
            'Orçar nuvem exige estimar o gasto futuro. Uma PREVISÃO SIMPLES ajusta uma reta aos dias já observados e a prolonga até o fim do mês: boa para tendência suave, ruim quando há sazonalidade (picos no fim do mês, fins de semana), eventos conhecidos (campanha comercial) ou crescimento não linear. Trate a previsão como uma faixa de valores, não um número exato, e revise-a com frequência.\n\nUnidades desta lição: U$ fictício e dias fictícios, geradas por números aleatórios com semente fixa. Não há preços reais nem comparações entre provedores. O básico de FinOps está no curso de Modelos de Nuvem; aqui o foco é a mecânica de previsão e de detecção.'
          ),
          sl(
            'Compromissos: pagar por um piso em troca de desconto',
            'Muitos provedores oferecem desconto em troca de COMPROMISSO de uso por um período (conforme a documentação do provedor na versão em uso): você paga por um nível de consumo mesmo que não o use. A conta é de PONTO DE EQUILÍBRIO. Na simulação: compromisso de 70 unidades-hora a 0,70 custa 49 por período, independentemente do uso; o sob demanda custa 1,00 por unidade-hora usada. Com uso abaixo de 49 unidades, o sob demanda sai mais barato (você pagou por capacidade ociosa); acima, o compromisso compensa.\n\nRegra prática: comprometa-se com o PISO estável da demanda (o que quase sempre estará em uso) e deixe o pico variável no sob demanda. Comprometer acima do uso real é pagar ociosidade; comprometer-se com um serviço que a arquitetura abandonará (por exemplo, após uma migração) também. Considere a flexibilidade de troca, o horizonte e o risco de mudança de arquitetura.'
          ),
          sl(
            'Detecção de anomalia de custo',
            'ANOMALIA é um gasto fora do esperado: um laço que cria recursos, um ambiente esquecido ligado, um disco imenso, uma credencial vazada usada para mineração (ligação com a lição de detecção e resposta). Como detectar: compare o custo observado com o PREVISTO, calcule o desvio (resíduo) e alerte quando for muito grande.\n\nPor que MEDIANA e MAD (desvio absoluto mediano) e não média e desvio padrão? Um pico grande infla a média e o desvio padrão e acaba escondendo a si mesmo; mediana e MAD são robustas a valores extremos. O escore usado é 0,6745 x (resíduo - mediana) / MAD, com limiar típico em torno de 3,5. Nada disso dispensa o contexto: alerta bom diz qual serviço e qual etiqueta subiu e quem é o dono.'
          ),
          sl(
            'Simulação: previsão, anomalia e compromisso',
            'Simulação didática em Python puro, com semente fixa (random.seed(7)): gera 30 dias de custo, ajusta a reta aos 20 primeiros dias, detecta o dia anômalo (um pico injetado no dia 25) e compara o compromisso com o sob demanda. Saída real (determinística pela semente, mas pode variar em versões diferentes do Python):',
            `import random, statistics

random.seed(7)
# 30 dias de custo diario FICTICIO (tendencia suave + ruido + um pico injetado no dia 25)
dias = list(range(1, 31))
custo = [100 + 0.8 * d + random.uniform(-3, 3) for d in dias]
custo[24] += 70

# 1) Previsao simples: reta ajustada aos 20 primeiros dias, projetada para o mes todo
inclinacao, intercepto = statistics.linear_regression(dias[:20], custo[:20])
previsto = [intercepto + inclinacao * d for d in dias]
print("previsto p/ o mes: %.0f | real: %.0f" % (sum(previsto), sum(custo)))

# 2) Deteccao de anomalia: desvio em relacao ao previsto, medido com mediana e MAD
res = [c - p for c, p in zip(custo, previsto)]
mediana = statistics.median(res)
mad = statistics.median([abs(r - mediana) for r in res])
for d, r in zip(dias, res):
    escore = 0.6745 * (r - mediana) / mad
    if abs(escore) > 3.5:
        print("anomalia no dia", d, "desvio:", round(r, 1), "escore:", round(escore, 1))

# 3) Compromisso: pagar por um piso de uso em troca de desconto
sob_demanda = 1.00      # custo por unidade-hora
compromisso = 0.70      # custo por unidade-hora comprometida (pago mesmo sem uso)
for uso_medio in (40, 60, 70, 90):
    pago_comp = 70 * compromisso + max(0, uso_medio - 70) * sob_demanda
    pago_dem = uso_medio * sob_demanda
    print("uso", uso_medio, "| compromisso de 70:", round(pago_comp, 1), "| so sob demanda:", pago_dem)

# --- Saída real desta execução ---
# previsto p/ o mes: 3362 | real: 3423
# anomalia no dia 25 desvio: 67.4 escore: 29.0
# uso 40 | compromisso de 70: 49.0 | so sob demanda: 40.0
# uso 60 | compromisso de 70: 49.0 | so sob demanda: 60.0
# uso 70 | compromisso de 70: 49.0 | so sob demanda: 70.0
# uso 90 | compromisso de 70: 69.0 | so sob demanda: 90.0`
          ),
          sl(
            'Lendo o resultado',
            'A previsão pela reta dos 20 primeiros dias deu um total do mês ligeiramente abaixo do real, em boa parte pelo pico do dia 25 (um pico de 70 unidades sobre uma base de cerca de 120). O detector apontou o dia 25 com escore muito acima de 3,5, e só ele; os outros dias oscilam dentro do ruído. Na tabela de compromisso, com uso 40, 60 e 70 o compromisso custa 49 contra 40, 60 e 70 no sob demanda; com uso 40 o sob demanda ainda é mais barato (49 contra 40), e a partir de uso 49 o compromisso empata e passa a ganhar; com 90, o compromisso custa 69 contra 90.\n\nConclusão para o gestor: a decisão do compromisso depende de quão estável é o uso, e a previsão precisa ser reavaliada quando eventos mudam o padrão.'
          ),
          sl(
            'Operando: do alerta à ação',
            'Quando o detector dispara: (1) identifique o recurso e a etiqueta, e o dono; (2) verifique se é legítimo (campanha, teste de carga, migração) ou erro (laço, recurso esquecido); (3) se não for autorizado, trate como possível incidente de segurança (credencial exposta), seguindo o plano de resposta; (4) contenha (limitar, desligar) e registre a causa; (5) ajuste a regra se o evento era esperado.\n\nPráticas: ORÇAMENTOS com alertas em percentuais (por exemplo, quando a previsão ultrapassa o orçamento), alertas diários e não só na fatura mensal, SAZONALIDADE conhecida na linha de base (para não alertar todo fim de mês) e revisão da calibração para evitar fadiga de alertas. Previsões e compromissos devem ser revistos após mudanças de arquitetura. Tudo em U$ fictício aqui; os valores reais virão da sua conta.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um compromisso de 70 unidades-hora custa 0,70 por unidade (49 no total, mesmo sem uso). O sob demanda custa 1,00 por unidade-hora usada. Com uso médio de 40 unidades-hora, qual opção é mais barata?', 'c', [
          'O compromisso, porque o desconto por unidade compensa mesmo quando parte da capacidade fica sem uso',
          'As duas custam o mesmo valor',
          'O sob demanda, com custo 40 contra 49 do compromisso, porque parte do compromisso fica ociosa',
          'O compromisso, porque quanto menor o uso, maior a economia'
        ], 'Com uso 40, o sob demanda custa 40 e o compromisso custa 49 (paga-se pelo piso mesmo sem usar). O desconto unitário só compensa com uso acima de 49 e a economia cresce com o uso, não ao contrário.'),
        mcq('q2', 'A demanda de uma carga varia entre 30 e 90 unidades-hora durante o mês, com piso estável de 30. Como dimensionar o compromisso?', 'b', [
          'Comprometer-se com o pico de 90 para garantir o maior desconto possível por unidade',
          'Comprometer-se perto do piso de 30 e deixar o resto no sob demanda',
          'Não usar compromisso, já que a demanda varia bastante durante o mês',
          'Comprometer-se com a média de 60, sem olhar o piso nem a variação do uso'
        ], 'O compromisso deve cobrir o que quase sempre estará em uso. Comprometer o pico paga ociosidade na maior parte do tempo, evitar compromissos perde economia sobre o piso e comprometer a média ainda deixa 30 de ociosidade em dias de baixo uso.'),
        mcq('q3', 'Por que o detector usa mediana e MAD em vez de média e desvio padrão para os resíduos?', 'a', [
          'Porque um pico grande inflaria a média e o desvio padrão e esconderia a própria anomalia, enquanto mediana e MAD resistem a extremos',
          'Porque a mediana é maior que a média e, por isso, gera limiares mais altos e alertas mais confiáveis em qualquer série de custos, inclusive nas sem picos',
          'Porque o desvio padrão não pode ser calculado em Python',
          'Porque a MAD dispensa um limiar para alertar'
        ], 'Estatísticas robustas não se deslocam com um valor extremo, mantendo o pico detectável. A mediana não é maior que a média por regra, o desvio padrão é calculável e ainda é preciso definir limiar.'),
        fill('q4', 'Na simulação, a mediana dos resíduos é calculada com uma função do módulo statistics. Complete.', `mediana = statistics.___(res)`, ['median'], 'statistics.median devolve o valor central, resistente a extremos.'),
        mcq('q5', 'A previsão linear foi ajustada aos primeiros 20 dias, mas há uma campanha comercial já agendada para o dia 28 que vai dobrar o tráfego. O que fazer?', 'c', [
          'Confiar na reta e não ajustar nada, pois ela já representa o comportamento histórico do serviço e a campanha é um evento isolado do mês',
          'Descartar a previsão e orçar o mês pela fatura anterior',
          'Reconhecer que a tendência não captura eventos conhecidos e somar à previsão uma estimativa do efeito da campanha, revisando depois',
          'Dobrar toda a previsão do mês por precaução'
        ], 'Uma reta extrapola o passado; eventos conhecidos devem entrar como ajuste explícito. Confiar cegamente ignora a campanha, usar o mês anterior ignora tendência e dobrar tudo superestima o resto do mês.'),
        mcq('q6', 'Todo dia 1º o alerta de anomalia dispara, porque as cobranças anuais do mês caem juntas, e a equipe já nem olha mais. Qual a melhor correção?', 'd', [
          'Desligar o alerta, pois ele sempre dá falso positivo',
          'Aumentar o limiar para um valor altíssimo em qualquer dia do mês',
          'Ignorar o dia 1º e aceitar que alguém olhe depois',
          'Incluir a sazonalidade esperada na linha de base, para o alerta disparar só diante de desvios inesperados'
        ], 'Modelar o padrão conhecido reduz o ruído sem perder sensibilidade nos outros dias. Desligar elimina a proteção, limiar altíssimo esconderia anomalias reais e ignorar o dia não resolve o problema.'),
        mcq('q7', 'O detector aponta um aumento de custo de uma noite para outra em um serviço que ninguém alterou. Qual a primeira linha de ação?', 'b', [
          'Aguardar o fechamento da fatura mensal para só então entender o que houve com o serviço',
          'Achar o dono pelas etiquetas, validar a causa e conter se não for legítimo',
          'Excluir imediatamente os recursos do serviço para interromper o custo',
          'Aumentar o orçamento mensal para acomodar o novo nível de gasto do serviço sem investigar'
        ], 'Custo inesperado pode ser erro ou uso indevido: identificar, validar e conter. Esperar a fatura prolonga o dano, excluir tudo pode derrubar produção e aumentar o orçamento normaliza o problema sem investigar.'),
        fill('q8', 'A previsão ajusta uma reta aos dados com a função linear_regression do módulo statistics. Complete o nome da função.', `inclinacao, intercepto = statistics.___(dias[:20], custo[:20])`, ['linear_regression'], 'statistics.linear_regression devolve inclinação e intercepto da reta de mínimos quadrados.')
      ]
    },
    {
      id: 'cca-35-sustentabilidade-e-eficiencia',
      title: 'Sustentabilidade e eficiência na nuvem',
      goal: 'Entender utilização, desligamento do ocioso, escolha de região e carga flexível no tempo como alavancas de eficiência, com seus trade-offs, sem afirmar nada sobre provedores específicos.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'O que se controla e o que não se controla',
            'Computar consome energia, e o impacto ambiental depende de quanta energia é usada e de como ela é produzida. Pela responsabilidade compartilhada, o provedor opera os centros de dados (equipamentos, refrigeração, contratação de energia), e o cliente decide QUANTO consome, ONDE e QUANDO. Esta lição é conceitual: não afirma nem compara a sustentabilidade de provedores, não usa números inventados e não considera "a nuvem" neutra por natureza. Para métricas, use as informações publicadas pelo provedor e pelo operador da rede elétrica, conforme a documentação, entendendo a metodologia.\n\nO tema também aparece no curso de Modelos de Nuvem («Sustentabilidade quantificada») e no de Infraestrutura como Código; aqui o ângulo é arquitetura: o que mudar no desenho para consumir menos.'
          ),
          sl(
            'Utilização: o servidor ocioso ainda consome',
            'Um servidor ligado consome uma energia mínima mesmo sem trabalho; o consumo cresce com a carga, mas não vai a zero quando a carga cai. Daí a ideia central: UTILIZAÇÃO. Cem máquinas com 5% de uso cada gastam muito mais do que poucas máquinas bem ocupadas fazendo o mesmo trabalho. Alavancas: dimensionar certo (right-sizing), consolidar cargas, usar autoescalonamento para acompanhar a demanda, usar serviços gerenciados e sob demanda que compartilham capacidade entre muitos clientes.\n\nA relação simples, ilustrativa e sem números: energia aproximada = potência média x tempo ligado. Reduzir o TEMPO LIGADO do que não precisa estar ligado e reduzir a potência por trabalho útil (melhor uso) reduzem a energia. A utilização média de processador baixa em uma frota inteira é o sinal clássico de superdimensionamento.'
          ),
          sl(
            'Desligar o ocioso e o ciclo de vida',
            'Muito desperdício é esquecimento: ambientes de teste ligados à noite e nos fins de semana, discos órfãos, cópias antigas, dados quentes que ninguém lê. Práticas: agendar desligamento de ambientes não produtivos, EXPIRAÇÃO automática de recursos temporários (etiqueta com data de término), ciclo de vida de armazenamento (mover dados pouco acessados para camadas mais frias e eliminar o que passou do prazo, o que também ajuda a privacidade), e revisão periódica de inventário.\n\nEfeito colateral bom: reduzir desperdício costuma reduzir também custo (ver as lições de FinOps), mas nem sempre andam juntas, então meça os dois. Cuidado: desligar sem avisar o dono pode quebrar rotinas, por isso use etiquetas de dono e uma janela de aviso.'
          ),
          sl(
            'Região e carga flexível no tempo',
            'A ESCOLHA DA REGIÃO afeta o impacto: a energia da rede elétrica de cada região tem composição diferente, e essa composição varia ao longo do dia e do ano (as informações vêm do operador e do provedor, conforme a documentação). Mas a região é decidida primeiro por latência para os usuários, RESIDÊNCIA DE DADOS (requisitos legais e contratuais), serviços disponíveis e custo. Mover dados pessoais para outra região só por motivo ambiental pode violar residência: valide com o jurídico.\n\nCARGA FLEXÍVEL NO TEMPO: tarefas que podem esperar (processamento em lote, treinamento de modelos, relatórios, compactações, backups) podem ser agendadas para horários em que a energia disponível é, em tese, mais limpa ou a demanda do sistema é menor, desde que o prazo de negócio seja respeitado. Cargas interativas, sensíveis à latência, não têm essa flexibilidade.'
          ),
          sl(
            'Medir sem enganar a si mesmo',
            'Métricas indiretas ("proxies") são úteis e verificáveis: utilização média de processador e memória, horas de máquina ligada, GB armazenados por camada, volume de transferência entre regiões, proporção de recursos sem dono. Relatórios de emissões do provedor ajudam, mas as metodologias variam (por exemplo, como se contabiliza a energia contratada versus a efetivamente consumida), então não compare números de fontes diferentes sem entender o método.\n\nEvite o greenwashing interno: declarar ganhos sem medição, tratar compensações como se fossem reduções, ou repetir uma afirmação de marketing de qualquer fornecedor como fato. Defina uma linha de base, uma meta e acompanhe a tendência. Eficiência é um atributo de qualidade como desempenho e segurança.'
          ),
          sl(
            'Trade-offs e armadilhas',
            'Sustentabilidade compete com outros requisitos. Replicar em várias regiões e manter capacidade reserva melhora resiliência e consome mais; a decisão deve vir de RPO/RTO e criticidade do serviço, não de um "por via das dúvidas". Consolidar demais aumenta o raio de impacto de uma falha. Otimizar a carga para horários específicos pode atrasar entregas. Há ainda o EFEITO REBOTE: quando algo fica mais barato e eficiente, o uso tende a crescer e anula parte do ganho.\n\nA postura madura: tratar eficiência como restrição de projeto desde o início, escolher o que reduz desperdício sem comprometer segurança, privacidade e confiabilidade, medir com honestidade e rever as decisões quando os dados mudarem.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um ambiente de testes fica ligado 24 horas, mas só é usado em horário comercial. Qual a ação mais direta para reduzir energia e custo, sem mudar a arquitetura?', 'c', [
          'Aumentar o tamanho das máquinas para que terminem os testes mais rápido',
          'Replicar o ambiente em outra região para distribuir a carga',
          'Agendar o desligamento fora do horário de uso, com aviso ao dono e etiqueta de expiração para recursos temporários',
          'Deixar tudo ligado, pois desligar sempre causa perda de dados'
        ], 'Reduzir o tempo ligado do que não precisa ficar ligado é a alavanca mais direta. Máquinas maiores consomem mais, replicar adiciona consumo e o desligamento planejado não precisa perder dados.'),
        mcq('q2', 'Por que consolidar a mesma carga em menos máquinas bem utilizadas tende a reduzir o consumo de energia?', 'a', [
          'Porque um servidor ligado consome uma energia mínima mesmo com pouca carga, que passa a ser paga por menos máquinas',
          'Porque máquinas ociosas não consomem energia, então concentrar o trabalho em poucas elimina o consumo das demais máquinas',
          'Porque o consumo de uma máquina independe da carga',
          'Porque menos máquinas dispensam backups'
        ], 'A parte do consumo que não depende da carga é diluída em menos máquinas. Máquina ociosa ainda consome, o consumo varia com a carga e backup é outro assunto.'),
        mcq('q3', 'Uma equipe quer mover um processamento noturno de dados pessoais para uma região de rede elétrica considerada mais limpa. O que deve verificar antes?', 'b', [
          'Só se a região é mais barata, já que um custo menor compensa qualquer outra restrição técnica ou legal do processamento',
          'Se a nova região respeita a residência e as regras de transferência de dados, além de latência, custo e prazo',
          'Nada, pois sustentabilidade tem prioridade sobre os demais requisitos',
          'Só se a região tem mais zonas de disponibilidade'
        ], 'Residência e transferência de dados pessoais são restrições que podem barrar a mudança, além de custo e prazo. O preço isolado não basta, sustentabilidade não anula obrigações legais e a quantidade de zonas não é o critério central.'),
        fill('q4', 'Na relação ilustrativa de energia (potência média x tempo), reduzir o que não precisa estar ligado diminui a segunda parcela. Complete com a unidade de tempo mencionada.', `energia = potencia_media * ___  # horas ligado`, ['horas'], 'A energia aproximada depende do tempo ligado, medido em horas; reduzir as horas reduz a energia.'),
        mcq('q5', 'Uma empresa replica todos os sistemas em três regiões "por segurança", incluindo ferramentas internas de baixo impacto. Qual a análise equilibrada?', 'd', [
          'Manter tudo triplicado, pois resiliência vence qualquer outro critério',
          'Remover as réplicas dos sistemas para reduzir o consumo de energia',
          'Replicar só os sistemas escolhidos pelo time mais antigo da empresa',
          'Definir a replicação por criticidade, RPO e RTO de cada sistema'
        ], 'Resiliência custa energia e dinheiro, então ela deve seguir os requisitos de cada serviço. Triplicar tudo ignora o custo, remover tudo ignora riscos reais e escolher por antiguidade não é critério técnico.'),
        mcq('q6', 'O material de um fornecedor diz que seus serviços usam 100% de energia limpa. Como a equipe de arquitetura deve tratar essa afirmação em seu relatório?', 'b', [
          'Reproduzir a frase do fornecedor no relatório como fato, já que ele conhece melhor a própria operação e o material é público',
          'Entender o que a afirmação cobre e a metodologia, sem repeti-la como fato próprio, e medir o consumo da própria carga',
          'Concluir que reduzir consumo deixou de ser necessário',
          'Comparar o número diretamente com outro fornecedor e escolher o maior'
        ], 'Afirmações de marketing precisam ser compreendidas, não copiadas, e a eficiência da própria carga continua sendo responsabilidade do cliente. Comparar números de metodologias diferentes induz erro.'),
        mcq('q7', 'A utilização média de processador de uma frota de 100 máquinas está muito baixa há meses. Qual a ação mais coerente com eficiência?', 'c', [
          'Aumentar o número de máquinas para ter folga',
          'Ignorar, pois utilização não tem relação com consumo',
          'Dimensionar certo e consolidar antes de adquirir mais capacidade',
          'Trocar de região sem investigar a causa'
        ], 'Baixa utilização persistente indica superdimensionamento. Mais máquinas pioram, a utilização tem relação direta com o consumo por trabalho útil e trocar de região não resolve a ociosidade.'),
        fill('q8', 'Complete a prática central da lição, resumida na expressão "desligar o ___".', `# regra de ouro: desligar o ___ (o que nao esta sendo usado)`, ['ocioso'], 'Desligar o ocioso é a prática de reduzir o tempo ligado de recursos sem uso.')
      ]
    },
    {
      id: 'cca-36-observabilidade-avancada',
      title: 'Observabilidade avançada: burn rate, rastros e cardinalidade',
      goal: 'Alertar por taxa de consumo do orçamento de erros em múltiplas janelas, ler o tempo próprio de spans em rastros distribuídos e controlar a cardinalidade e o custo das métricas, sem expor dados pessoais.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Do painel ao diagnóstico',
            'Observabilidade é a capacidade de entender o que acontece dentro de um sistema a partir do que ele emite. Os três sinais clássicos: MÉTRICAS (números agregados no tempo, baratas e boas para alertar), LOGS (eventos detalhados, bons para o contexto) e RASTROS (o caminho de uma requisição por vários serviços, bons para localizar onde o tempo vai). Esta lição vai além do básico: alertar pelo que importa ao usuário (SLO), localizar gargalos em rastros e manter o custo da própria observabilidade sob controle.\n\nSLI, SLO, SLA e orçamento de erros foram apresentados no curso de Modelos de Nuvem («Disponibilidade composta e SLOs») e a observabilidade em geral no intermediário; aqui o foco é a taxa de consumo em várias janelas, o tempo próprio de spans e a cardinalidade. Os dados são fictícios.'
          ),
          sl(
            'Taxa de consumo do orçamento de erros (burn rate)',
            'Um SLO de 99,9% de sucesso deixa um ORÇAMENTO DE ERROS de 0,1% das requisições. A TAXA DE CONSUMO (burn rate) mede quão rápido esse orçamento é gasto: burn = taxa de erro observada / orçamento. Burn 1 gasta o orçamento exatamente no ritmo do período do SLO; burn 10 gasta dez vezes mais rápido (o orçamento do período acabaria em um décimo do tempo). Ex.: erro de 0,5% com orçamento de 0,1% dá burn 5.\n\nPor que alertar assim e não por "erro maior que X%"? Porque o burn relaciona o problema ao que ele custa ao compromisso. A técnica mais usada combina JANELAS MÚLTIPLAS: alerta quando a janela longa (por exemplo 1 hora) E a curta (por exemplo 5 minutos) estão acima do limiar. A longa mostra que é relevante, a curta confirma que ainda está acontecendo (evita alertar sobre um problema já resolvido), e a combinação reduz alertas de ruído.'
          ),
          sl(
            'Rastros distribuídos e tempo próprio',
            'Um RASTRO tem um identificador único e é formado por SPANS: cada span representa um trecho de trabalho em um serviço, com início, fim e um span pai (quem o chamou). Para o rastro atravessar serviços, cada um precisa PROPAGAR o contexto (o identificador) nas chamadas, inclusive em mensagens de fila; sem propagação, o rastro quebra.\n\nTEMPO PRÓPRIO de um span = sua duração menos a duração dos filhos que executam sequencialmente. Ele aponta onde o tempo realmente é gasto, e não apenas quem demora: um span "pedidos" de 110 ms pode ser quase todo espera pelos filhos. A AMOSTRAGEM reduz custo (guardar só parte dos rastros, por exemplo todos os com erro e uma fração dos demais), mas pode perder o caso raro que se queria investigar, então decida a política conforme o objetivo.'
          ),
          sl(
            'Simulação: burn rate, rastro e cardinalidade',
            'Simulação didática em Python puro, com números fictícios: calcula o burn rate em três janelas para um SLO de 99,9%, o tempo próprio dos spans de um rastro de cinco serviços e o número de séries geradas por combinações de rótulos de métricas. Saída real (determinística):',
            `import itertools

# 1) Taxa de consumo (burn rate) do orcamento de erros. SLO de 99,9% => orcamento de 0,1% de erros.
slo = 0.999
orcamento = 1 - slo

def burn(erros, total):
    return (erros / total) / orcamento

janelas = {"ultimos 5 min": (30, 3000), "ultima 1 h": (150, 36000), "ultimas 6 h": (400, 216000)}
for nome, (erros, total) in janelas.items():
    print(f"{nome:14s} taxa de erro {erros/total:.4%}  burn rate {burn(erros, total):5.1f}")

# 2) Rastro distribuido: cada span tem pai, inicio e fim (ms); tempo proprio = total menos filhos
spans = {
    "gateway": ("-", 0, 120),
    "pedidos": ("gateway", 5, 115),
    "estoque": ("pedidos", 10, 40),
    "pagamento": ("pedidos", 42, 112),
    "banco": ("pagamento", 50, 100),
}
def duracao(s):
    return spans[s][2] - spans[s][1]
for s, (pai, ini, fim) in spans.items():
    filhos = [c for c, v in spans.items() if v[0] == s]
    proprio = duracao(s) - sum(duracao(c) for c in filhos)
    print(f"{s:10s} total {duracao(s):3d} ms | tempo proprio {proprio:3d} ms")

# 3) Cardinalidade: cada combinacao distinta de rotulos vira uma serie temporal
rotulos = {"rota": 40, "metodo": 4, "status": 6, "regiao": 3}
series = 1
for n in rotulos.values():
    series *= n
print("series com rotulos de baixa cardinalidade:", series)
print("se adicionar 'id_do_usuario' com 50000 valores:", series * 50000)

# --- Saída real desta execução ---
# ultimos 5 min  taxa de erro 1.0000%  burn rate  10.0
# ultima 1 h     taxa de erro 0.4167%  burn rate   4.2
# ultimas 6 h    taxa de erro 0.1852%  burn rate   1.9
# gateway    total 120 ms | tempo proprio  10 ms
# pedidos    total 110 ms | tempo proprio  10 ms
# estoque    total  30 ms | tempo proprio  30 ms
# pagamento  total  70 ms | tempo proprio  20 ms
# banco      total  50 ms | tempo proprio  50 ms
# series com rotulos de baixa cardinalidade: 2880
# se adicionar 'id_do_usuario' com 50000 valores: 144000000`
          ),
          sl(
            'Lendo as três saídas',
            'Burn rate: 10 na janela de 5 minutos, 4,2 na de 1 hora e 1,9 nas 6 horas. A leitura é que o problema é recente e forte (10x), e o consumo acumulado ainda é moderado nas janelas longas. Uma regra de multijanela como "5 min E 1 h acima de 4" dispararia aqui; "1 h acima de 4" sozinha poderia disparar tarde ou demais após o problema passar.\n\nRastro: o gateway tem 10 ms próprios; "pedidos" tem 10 ms próprios (110 ms no total, com filhos de 30 e 70); "estoque" gasta 30 ms; "pagamento" tem 20 ms próprios, e o "banco" gasta 50 ms próprios: o trecho do banco é a maior fatia de tempo próprio, então é o candidato a investigação.\n\nCardinalidade: 40 rotas x 4 métodos x 6 códigos de status x 3 regiões geram 2880 séries. Adicionar um rótulo com o id do usuário (50 mil valores) multiplicaria para 144 milhões.'
          ),
          sl(
            'Cardinalidade, custo e correlação sem dados pessoais',
            'Cada combinação distinta de valores de rótulos de uma métrica vira uma SÉRIE TEMPORAL armazenada. CARDINALIDADE é o número dessas combinações. Rótulos com muitos valores distintos (id de usuário, id de requisição, URL completa com parâmetros, e-mail) explodem o número de séries, deixam as consultas lentas e custam caro. Regra: métricas com rótulos de poucos valores (rota, método, status, região); detalhes de alta cardinalidade vão para logs e rastros, que são feitos para isso, com amostragem.\n\nCORRELAÇÃO: coloque o identificador do rastro nos logs para pular de um alerta de métrica para o rastro e para os logs do mesmo evento. Privacidade: nem rótulos de métrica nem logs devem carregar dados pessoais (CPF, e-mail, nome); use identificadores opacos, e defina retenção. Alertas devem apontar sintomas percebidos pelo usuário e vir com um guia de ação (runbook).'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um serviço tem SLO de 99,9% de sucesso. Na última hora a taxa de erro foi de 0,5%. Qual é o burn rate?', 'a', [
          '5',
          '0,5',
          '50',
          '500'
        ], 'Orçamento = 0,1%; burn = 0,5% / 0,1% = 5. As outras alternativas confundem a escala ao tratar o percentual como se já fosse a razão ou ao multiplicar sem necessidade.'),
        mcq('q2', 'Por que a regra de alerta exige a janela longa E a janela curta acima do limiar?', 'd', [
          'Porque a janela curta sozinha é a mais precisa, enquanto a longa serve apenas para registrar o histórico do período em relatórios',
          'Porque a janela longa sozinha dispara mais cedo que a curta',
          'Porque duas janelas dobram o orçamento de erros',
          'A longa mostra relevância e a curta confirma que o problema ainda ocorre, reduzindo alertas de ruído e de problemas já resolvidos'
        ], 'A combinação cobre dois defeitos: janela curta sozinha pode ser ruído momentâneo, e janela longa sozinha continua alertando depois que o problema acabou. A curta não é universalmente mais precisa, a longa tende a reagir mais devagar e janelas não alteram o orçamento.'),
        mcq('q3', 'Em um rastro, o span "pagamento" dura 70 ms e seu único filho, "banco", dura 50 ms. Qual é o tempo próprio de "pagamento" e o que isso indica?', 'a', [
          '20 ms, e o grosso do tempo está na chamada ao banco',
          '70 ms, indicando que o próprio pagamento é o principal gargalo do rastro',
          '50 ms, indicando que o banco não tem relação com o tempo total do pagamento',
          '120 ms, somando as durações do pagamento e as do banco no rastro'
        ], 'Tempo próprio = 70 - 50 = 20 ms; o grosso do tempo está no filho. Considerar 70 ignora o filho, 50 mistura o tempo do filho com o do pai e somar durações aninhadas conta o mesmo tempo duas vezes.'),
        fill('q4', 'A cardinalidade de uma métrica é o número de combinações de rótulos, que vira o número de ___ temporais armazenadas.', `# 40 rotas x 4 metodos x 6 status x 3 regioes = 2880 ___ temporais`, ['series', 'série', 'serie', 'séries'], 'Cada combinação distinta de rótulos é uma série temporal; por isso a cardinalidade controla o custo.'),
        mcq('q5', 'Um desenvolvedor adiciona o id do usuário como rótulo de uma métrica de latência, em um sistema com 50 mil usuários ativos. Qual o efeito mais provável?', 'c', [
          'Nenhum efeito, pois rótulos não afetam o armazenamento',
          'A métrica fica mais precisa sem qualquer custo adicional',
          'Explosão do número de séries, consultas lentas e custo alto; o id deve ir para logs ou rastros e não para rótulos de métrica',
          'Só o custo de rede aumenta, o armazenamento não muda'
        ], 'Cada valor distinto multiplica as séries. Rótulos afetam sim o armazenamento, a precisão não compensa o custo e o impacto principal é no armazenamento e na consulta.'),
        mcq('q6', 'Em um rastro, as chamadas passam por uma fila entre dois serviços e, no painel, o rastro termina antes do segundo serviço. Qual a causa mais provável?', 'd', [
          'A fila tem capacidade infinita, o que faz o painel ocultar os spans do segundo serviço quando o rastro é exibido',
          'O segundo serviço está desligado',
          'Rastros só funcionam dentro de um único serviço',
          'O identificador do rastro não foi propagado na mensagem da fila, então o consumidor iniciou um rastro novo'
        ], 'Sem propagação do contexto na mensagem, o consumidor começa outro rastro. A capacidade da fila não esconde spans, serviço desligado não explicaria spans existentes em outro rastro e rastros existem justamente para atravessar serviços.'),
        mcq('q7', 'Para correlacionar logs e métricas, um time propõe incluir o e-mail do usuário em todo log e como rótulo, para achar tudo sobre um cliente. Qual a alternativa mais adequada?', 'b', [
          'Manter o e-mail em todo log, pois o log é interno e a privacidade não se aplica a registros operacionais da empresa e das equipes',
          'Registrar um identificador opaco e o de rastro, sem e-mail, consultando o cliente na fonte autorizada quando preciso',
          'Manter o e-mail só nas métricas, por serem agregadas',
          'Trocar o e-mail pelo nome completo, que é menos sensível'
        ], 'Minimização vale para registros: id opaco e id de rastro permitem correlação sem expor identidade. Interno não é isento, métricas com e-mail ainda explodem a cardinalidade e o nome completo continua sendo dado pessoal.'),
        fill('q8', 'No cálculo do burn rate, a taxa de erro observada é dividida pelo ___ de erros (a fração permitida pelo SLO).', `burn = (erros / total) / ___`, ['orcamento', 'orçamento'], 'O orçamento de erros (1 menos o SLO) é o divisor, e o resultado indica quantas vezes mais rápido ele está sendo gasto.')
      ]
    },
    {
      id: 'cca-37-plataformas-internas-e-autoatendimento',
      title: 'Plataformas internas e autoatendimento',
      goal: 'Entender a plataforma interna como produto que entrega capacidades prontas (rede, identidade, observabilidade, banco) com limites e aprovações, e reconhecer armadilhas.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'O problema que a plataforma resolve',
            'Quando cada equipe monta do zero sua rede, identidade, registros, painéis e bancos, três coisas acontecem: duplicação de esforço, padrões inconsistentes (cada um configura segurança de um jeito) e sobrecarga cognitiva (o time de produto precisa dominar a nuvem inteira). Uma PLATAFORMA INTERNA é um conjunto de capacidades prontas, oferecidas por uma equipe de plataforma aos times de produto, que são seus clientes. A ideia central: tratar a plataforma COMO PRODUTO, com usuários, feedback e melhoria contínua.\n\nO ângulo de IaC (catálogos de módulos, limites e pipelines) está no curso de Infraestrutura como Código, nas lições sobre plataformas e autoatendimento; aqui o foco é o que a plataforma entrega em tempo de execução e como decide cada pedido. A simulação é fictícia.'
          ),
          sl(
            'Caminhos pavimentados (golden paths)',
            'Um CAMINHO PAVIMENTADO é a maneira recomendada e já integrada de fazer uma tarefa comum, como "criar um serviço web com banco e filas": o time recebe, em minutos, o serviço com identidade, rede, registros, métricas, backup e segurança padrão. O caminho pavimentado funciona quando é MAIS FÁCIL do que o caminho alternativo, e não por imposição. Caminhos tornados obrigatórios sem atender às necessidades levam as equipes a contornar a plataforma (a "TI sombra"), pior para a segurança e para o custo.\n\nO que vem embutido: criptografia e privilégio mínimo por padrão, etiquetas de dono e custo, registros sem dados pessoais, métricas e alertas básicos. O time de produto pode sair do caminho, mas assume o suporte e as responsabilidades do que mudou. Exceções devem ser conscientes e registradas.'
          ),
          sl(
            'Catálogo, limites e aprovações',
            'O CATÁLOGO lista os modelos oferecidos (banco pequeno, banco grande, fila padrão) com PARÂMETROS LIMITADOS: o solicitante escolhe tamanho e região dentro de faixas aprovadas, não qualquer valor. Há ainda COTAS por equipe (um teto de consumo ou de custo por hora) e uma política de APROVAÇÃO PROPORCIONAL AO RISCO: pedidos de baixo risco e dentro dos limites são aprovados automaticamente; os de alto risco (grande, sensível, caro) exigem uma pessoa.\n\nTrade-off: fricção versus controle. Aprovar tudo manualmente cria fila e gargalo na equipe de plataforma; aprovar tudo automaticamente remove a proteção. O desenho certo automatiza o que é seguro por construção e reserva a revisão humana ao que tem impacto alto.'
          ),
          sl(
            'Simulação: avaliação de pedidos de autoatendimento',
            'Simulação didática em Python puro: um catálogo fictício com três modelos, uma cota por equipe e uma função que decide cada pedido (fora do catálogo, tamanho, região, cota, risco). Saída real (determinística):',
            `# Simulacao didatica em Python puro: autoatendimento de uma plataforma interna
catalogo = {
    "banco-pequeno": {"max_gb": 100, "risco": "baixo", "regioes": ["regiao-1", "regiao-2"], "custo_hora": 2},
    "banco-grande": {"max_gb": 2000, "risco": "alto", "regioes": ["regiao-1"], "custo_hora": 30},
    "fila-padrao": {"max_gb": 0, "risco": "baixo", "regioes": ["regiao-1", "regiao-2"], "custo_hora": 1},
}
cota_equipe = {"time-vendas": 40}   # custo/hora maximo somado da equipe
em_uso = {"time-vendas": 35}

def avaliar(equipe, modelo, gb, regiao):
    if modelo not in catalogo:
        return "NEGADO: fora do catalogo"
    c = catalogo[modelo]
    if gb > c["max_gb"]:
        return "NEGADO: tamanho acima do limite do modelo"
    if regiao not in c["regioes"]:
        return "NEGADO: regiao nao permitida"
    if em_uso[equipe] + c["custo_hora"] > cota_equipe[equipe]:
        return "NEGADO: estoura a cota da equipe"
    if c["risco"] == "alto":
        return "PENDENTE: aprovacao humana"
    return "APROVADO automaticamente"

pedidos = [
    ("time-vendas", "banco-pequeno", 50, "regiao-1"),
    ("time-vendas", "banco-pequeno", 500, "regiao-1"),
    ("time-vendas", "servidor-custom", 10, "regiao-1"),
    ("time-vendas", "banco-grande", 800, "regiao-1"),
    ("time-vendas", "fila-padrao", 0, "regiao-3"),
    ("time-vendas", "fila-padrao", 0, "regiao-2"),
]
for p in pedidos:
    print(p[1:], "->", avaliar(p[0], p[1], p[2], p[3]))

# --- Saída real desta execução ---
# ('banco-pequeno', 50, 'regiao-1') -> APROVADO automaticamente
# ('banco-pequeno', 500, 'regiao-1') -> NEGADO: tamanho acima do limite do modelo
# ('servidor-custom', 10, 'regiao-1') -> NEGADO: fora do catalogo
# ('banco-grande', 800, 'regiao-1') -> NEGADO: estoura a cota da equipe
# ('fila-padrao', 0, 'regiao-3') -> NEGADO: regiao nao permitida
# ('fila-padrao', 0, 'regiao-2') -> APROVADO automaticamente`
          ),
          sl(
            'Lendo as decisões',
            'O primeiro pedido (banco pequeno, 50 GB, regiao-1) cumpre tudo e é APROVADO automaticamente. O segundo pede 500 GB em um modelo com limite de 100: NEGADO por tamanho. O terceiro pede um modelo inexistente: NEGADO por estar fora do catálogo (a equipe deveria pedir a inclusão do modelo, não contornar). O quarto é o "banco grande", de risco alto: ele seria PENDENTE de aprovação humana, mas antes estoura a cota da equipe (35 em uso + 30 por hora excede 40), então a cota o barra primeiro: a ordem das verificações importa. O quinto pede uma região fora da lista do modelo. O sexto, a fila padrão em regiao-2, é APROVADO.\n\nObserve que cada negativa devolve um MOTIVO claro. Autoatendimento que recusa sem explicar gera chamados e frustração.'
          ),
          sl(
            'A plataforma como produto: métricas e armadilhas',
            'Como saber se a plataforma funciona? Observe ADOÇÃO VOLUNTÁRIA (as equipes escolhem o caminho pavimentado), TEMPO até o primeiro serviço em produção, satisfação das equipes e incidentes ligados a configuração. Evite métricas de vaidade (número de modelos criados, tickets fechados) que não medem valor. Sem números inventados: defina metas com os próprios times.\n\nArmadilhas: (1) plataforma imposta sem ouvir os usuários; (2) catálogo desatualizado, com modelos que mantêm versões vulneráveis (precisa de versionamento, depreciação com aviso e caminho de migração); (3) equipe de plataforma como gargalo manual, o oposto do autoatendimento; (4) plataforma que esconde custo e responsabilidade: o dono do serviço continua sendo responsável pelos seus dados (responsabilidade compartilhada, agora também entre plataforma e produto); (5) construir tudo antes de validar com um time-piloto.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um time pede, no autoatendimento fictício, um «banco-pequeno» de 500 GB na regiao-1, e o modelo tem limite de 100 GB. Qual o resultado correto?', 'a', [
          'Negado por tamanho acima do limite do modelo, com mensagem explicando o motivo',
          'Aprovado automaticamente, pois o modelo escolhido está no catálogo e a região é permitida para ele',
          'Pendente de aprovação humana, por ser grande',
          'Aprovado automaticamente, mas cobrando mais'
        ], 'Os parâmetros do modelo têm teto; o pedido excede e deve ser negado com motivo (se o time precisar de mais, usa o modelo maior ou abre pedido de exceção). Estar no catálogo não basta, e a aprovação humana só se aplica aos pedidos que cumprem os limites e têm risco alto.'),
        mcq('q2', 'Uma plataforma torna o caminho pavimentado obrigatório e não oferece o banco que uma equipe precisa. O que tende a acontecer?', 'c', [
          'A equipe passa a usar exatamente o caminho, sem mudanças',
          'O risco de segurança da empresa cai, pois as equipes seguem o padrão',
          'A equipe contorna a plataforma criando recursos por fora, o que reduz a visibilidade de segurança e custo',
          'O custo de nuvem cai automaticamente'
        ], 'Imposição sem atender à necessidade gera TI sombra. A equipe não segue sem alternativa, o risco sobe quando há recursos fora do padrão e o custo não cai por decreto.'),
        mcq('q3', 'Qual critério distingue pedidos de autoatendimento aprovados automaticamente dos que exigem aprovação humana?', 'b', [
          'A ordem em que os pedidos chegam à fila',
          'O risco e o impacto do pedido (tamanho, sensibilidade, custo), dentro dos limites do modelo e da cota',
          'O cargo de quem fez o pedido',
          'O dia da semana, já que pedidos feitos em fim de semana são considerados mais arriscados pela plataforma'
        ], 'A automação segue o risco e o impacto. Ordem de chegada, cargo isolado e dia da semana não refletem o perigo de um recurso.'),
        fill('q4', 'Na simulação, a validação de tamanho compara o pedido ao limite do modelo, guardado na chave "max_gb" do catálogo. Complete.', `if gb > c["___"]:
    return "NEGADO: tamanho acima do limite do modelo"`, ['max_gb'], 'A chave max_gb guarda o tamanho máximo do modelo no catálogo fictício.'),
        mcq('q5', 'A equipe de plataforma aprova manualmente todos os pedidos, e a fila chega a vários dias. O que melhoraria o fluxo sem perder controle?', 'd', [
          'Aprovar tudo automaticamente, em qualquer risco, para eliminar a fila de espera de uma vez',
          'Aumentar a fila de pedidos e pedir paciência às equipes enquanto a revisão manual continua',
          'Remover as cotas e os limites do catálogo para reduzir o trabalho de verificação da equipe',
          'Automatizar o aprovável de baixo risco e deixar a revisão humana para o alto risco'
        ], 'Automatizar o seguro e reservar a atenção humana ao que importa resolve o gargalo. Aprovar tudo elimina o controle, esperar não resolve e remover limites aumenta o risco e o custo.'),
        mcq('q6', 'Um modelo do catálogo mantém uma versão de banco com falha de segurança conhecida, usada por várias equipes. Qual o procedimento adequado?', 'd', [
          'Remover o modelo imediatamente do catálogo, mesmo que isso derrube os serviços de várias equipes que ainda o utilizam hoje',
          'Manter o modelo como está, para não incomodar as equipes',
          'Apagar a falha da documentação para não gerar alarme',
          'Versionar, publicar uma versão corrigida, avisar as equipes com prazo, apoiar a migração e depreciar a versão antiga'
        ], 'Plataforma como produto exige ciclo de vida e comunicação. Remover sem aviso derruba serviços, manter ignora o risco e esconder a falha agrava a exposição.'),
        mcq('q7', 'Qual indicador melhor reflete o sucesso de uma plataforma interna?', 'c', [
          'O número total de modelos criados no catálogo',
          'A quantidade de chamados fechados pela equipe de plataforma',
          'Adoção voluntária pelos times e o tempo até colocar um novo serviço em produção',
          'O tamanho da equipe de plataforma'
        ], 'Adoção voluntária e tempo até produção medem valor percebido. Quantidade de modelos, chamados fechados e tamanho da equipe são métricas de vaidade que não dizem se os clientes foram atendidos.'),
        fill('q8', 'Quando um pedido é de risco alto e passa pelas verificações, a simulação o deixa em estado pendente de aprovação de uma pessoa. Complete.', `return "PENDENTE: aprovacao ___"`, ['humana'], 'A aprovação humana é reservada a pedidos de risco alto, mesmo dentro dos limites.')
      ]
    },
    {
      id: 'cca-38-migracao-em-escala-e-modernizacao',
      title: 'Migração em escala e modernização de legados',
      goal: 'Migrar um sistema aos poucos com o padrão estrangulador: roteamento estável por usuário, coexistência de dados, validação paralela e reversão segura.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Por que não trocar tudo de uma vez',
            'Trocar um sistema legado inteiro de uma vez (big bang) concentra todo o risco em um único dia: se algo dá errado, o negócio para e a reversão é difícil. O PADRÃO ESTRANGULADOR faz o contrário: coloca uma fachada (um roteador) na frente do legado e vai movendo funcionalidades, uma de cada vez, para o sistema novo, até que o legado não receba mais tráfego e possa ser desligado. O nome vem da planta que cresce em torno de uma árvore.\n\nOs conceitos de migração e modernização já aparecem no curso de Modelos de Nuvem («Migração em escala: padrão estrangulador» e «Modernização de legados»); aqui o foco é a mecânica de roteamento estável por hash, a coexistência de dados e a validação paralela. Dados fictícios.'
          ),
          sl(
            'Roteamento gradual e estabilidade por usuário',
            'O roteador define qual percentual do tráfego vai ao sistema novo: 0%, 10%, 50%, 100%. Duas formas de dividir: ALEATÓRIA POR REQUISIÇÃO (cada chamada sorteia o destino) ou ESTÁVEL POR USUÁRIO (um hash do identificador do usuário o coloca em um balde de 0 a 99; se o balde for menor que o percentual, vai ao novo). A segunda é preferível: o mesmo usuário vê sempre o mesmo comportamento, sem alternar entre telas ou resultados diferentes, e dá para comparar grupos. Também facilita a investigação, pois você sabe em qual sistema um usuário está.\n\nO identificador usado no hash deve ser um id opaco, não dado pessoal. Aumentar o percentual é uma decisão com critério (taxas de erro, latência e divergência dentro do esperado), e a reversão é voltar o percentual a 0.'
          ),
          sl(
            'Coexistência dos dados',
            'Durante a migração, os dois sistemas convivem, e a pergunta mais difícil é: quem é a FONTE DA VERDADE de cada dado? Estratégias: o legado segue como fonte e o novo lê réplicas; escrita dupla (grava nos dois, com o risco de divergência se um falhar); ou captura de mudanças (um fluxo que replica o que muda no legado para o novo). Cada uma tem trade-offs de complexidade e consistência. Regra de ouro: em cada momento, UM sistema é dono de cada dado, e a divergência deve ser detectada e medida.\n\nA migração de dados também deve respeitar privacidade (minimização, retenção, residência): migrar é uma boa chance de eliminar o que não deveria mais existir, e um risco de duplicar dados pessoais em locais sem os mesmos controles.'
          ),
          sl(
            'Validação paralela (shadow) e simulação',
            'Na VALIDAÇÃO PARALELA, o tráfego real também é enviado ao sistema novo em modo sombra: o legado responde ao usuário e o novo processa uma cópia, e as respostas são comparadas. Cuidado crucial: o caminho sombra não pode ter EFEITOS COLATERAIS (enviar e-mail em dobro, cobrar duas vezes, baixar o estoque duas vezes): deve rodar em modo de simulação ou só com operações de leitura/idempotentes.\n\nA simulação didática em Python puro abaixo mostra o roteamento estável por hash (alvo 0%, 10%, 50% e 100% de 200 usuários fictícios) e uma comparação de respostas com uma divergência de propósito (a regra de frete do sistema novo está diferente do legado em pedidos de 5 itens ou mais). Saída real (determinística):',
            `import hashlib

# Simulacao didatica em Python puro: padrao estrangulador (legado x novo)
def legado(pedido):
    return {"total": pedido["qtd"] * pedido["preco"], "frete": 10}

def novo(pedido):
    frete = 10 if pedido["qtd"] < 5 else 0   # regra nova (de proposito diferente em um caso)
    return {"total": pedido["qtd"] * pedido["preco"], "frete": frete}

def balde(id_usuario):
    h = hashlib.sha256(id_usuario.encode()).hexdigest()
    return int(h, 16) % 100   # 0..99, estavel para o mesmo usuario

def rotear(id_usuario, percentual_novo):
    return "novo" if balde(id_usuario) < percentual_novo else "legado"

usuarios = ["u%03d" % i for i in range(200)]
for pct in (0, 10, 50, 100):
    n = sum(rotear(u, pct) == "novo" for u in usuarios)
    print(f"alvo {pct:3d}% -> {n:3d} de 200 usuarios no novo")
print("estavel?", rotear("u007", 30) == rotear("u007", 30))

# Validacao paralela (shadow): o novo roda a sombra, a resposta do legado e a que vale
pedidos = [{"qtd": q, "preco": 20} for q in (1, 2, 4, 5, 8, 3)]
divergencias = 0
for p in pedidos:
    r_leg, r_novo = legado(p), novo(p)
    if r_leg != r_novo:
        divergencias += 1
        print("divergencia em", p, "legado:", r_leg, "novo:", r_novo)
taxa = divergencias / len(pedidos)
print("taxa de divergencia: %.0f%%" % (taxa * 100))
print("decisao:", "reverter para 0%" if taxa > 0.05 else "avancar")

# --- Saída real desta execução ---
# alvo   0% ->   0 de 200 usuarios no novo
# alvo  10% ->  18 de 200 usuarios no novo
# alvo  50% ->  90 de 200 usuarios no novo
# alvo 100% -> 200 de 200 usuarios no novo
# estavel? True
# divergencia em {'qtd': 5, 'preco': 20} legado: {'total': 100, 'frete': 10} novo: {'total': 100, 'frete': 0}
# divergencia em {'qtd': 8, 'preco': 20} legado: {'total': 160, 'frete': 10} novo: {'total': 160, 'frete': 0}
# taxa de divergencia: 33%
# decisao: reverter para 0%`
          ),
          sl(
            'Lendo o resultado e decidindo',
            'No roteamento, o número de usuários no novo é aproximado do percentual (18 de 200 para 10%, 90 de 200 para 50%): o hash distribui de forma quase uniforme, e não exata. Ele é estável: o usuário "u007" continua no mesmo sistema ao repetir a consulta. No shadow, 2 de 6 pedidos divergem (33%), pois a regra nova zera o frete a partir de 5 itens: um defeito do novo (ou uma mudança de regra não comunicada). Com limite de divergência de 5%, a decisão é voltar a 0% e investigar, e não avançar.\n\nO critério de avanço deve ser definido ANTES: taxa de erro, latência e divergência, janela de observação e responsável por decidir. Decidir no calor do momento tende a ignorar os sinais ruins.'
          ),
          sl(
            'Reversão, legados e quando não migrar',
            'REVERTER o roteamento é simples (voltar o percentual a 0), mas REVERTER OS DADOS é a parte difícil: usuários que já escreveram no sistema novo geraram dados que o legado não conhece. Planeje antes: ou o novo escreve também no legado, ou há um processo de reconciliação, ou o roteamento só avança para cargas em que a escrita é compatível. Mantenha o legado funcionando por um período após 100%, e só então desligue, com cópia final dos dados e sua política de retenção.\n\nPara integrar sem contaminar o novo com os conceitos do legado, use uma CAMADA ANTICORRUPÇÃO que traduz modelos e formatos entre os dois. E avalie, com honestidade, QUANDO NÃO MIGRAR: se o sistema é estável, raramente muda e o custo e o risco superam o benefício, é razoável encapsulá-lo com uma interface moderna e investir onde há mais retorno.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Na migração de um sistema de pedidos, o roteador usa o hash do id do usuário para decidir entre legado e novo. Por que isso é melhor que sortear o destino a cada requisição?', 'b', [
          'Porque o sorteio por requisição é proibido em qualquer arquitetura de nuvem moderna, por razões de segurança',
          'Porque o mesmo usuário cai sempre no mesmo sistema, sem alternar dados e comportamentos',
          'Porque o hash garante exatamente 10% dos usuários no novo, sem nenhuma variação entre execuções diferentes',
          'Porque o hash elimina a necessidade de monitorar erros e comparar respostas entre os sistemas'
        ], 'A estabilidade por usuário evita que a pessoa alterne entre dois sistemas com dados diferentes. O sorteio não é proibido, a distribuição por hash é só aproximada (18 de 200 para 10% na simulação) e o monitoramento continua necessário.'),
        mcq('q2', 'Na validação paralela, 2 de 6 pedidos tiveram respostas diferentes entre legado e novo (33%), com limite de 5%. Qual a decisão coerente?', 'a', [
          'Reverter o percentual a 0% e investigar a causa da divergência antes de avançar',
          'Avançar para 100%, pois o legado continua respondendo ao usuário e o shadow não afeta ninguém',
          'Ignorar, pois amostras de seis pedidos não significam nada',
          'Aumentar o limite de divergência para 40% e prosseguir'
        ], 'Divergência muito acima do limite combinado indica defeito, e o critério definido antes manda parar e investigar. Avançar ignora o sinal, desprezar a amostra sem ampliá-la não é análise e mudar o limite depois do fato esvazia o critério.'),
        mcq('q3', 'No modo sombra, o novo sistema, ao receber a cópia de um pedido, também envia o e-mail de confirmação ao cliente. Qual o problema e a correção?', 'c', [
          'Nenhum problema, pois o legado também envia e o cliente prefere receber duas confirmações para ter certeza do pedido',
          'O problema é que o e-mail demora mais, e a correção é trocar o provedor de e-mail',
          'O cliente recebe o e-mail em dobro; o caminho sombra deve rodar em modo de simulação, sem efeitos colaterais',
          'O problema só existe se o e-mail contiver dados pessoais'
        ], 'Efeitos colaterais duplicados são o risco clássico do shadow. A duplicidade não é benigna, a velocidade não é a questão e o envio duplicado é um problema independente do conteúdo.'),
        fill('q4', 'Na simulação, o balde do usuário vai de 0 a 99, obtido pelo resto da divisão do hash por esse valor. Complete o divisor.', `return int(h, 16) % ___`, ['100'], 'O resto da divisão por 100 dá um número de 0 a 99, e comparar com o percentual define o destino.'),
        mcq('q5', 'O sistema novo está em 50% do tráfego e apresenta um defeito. Voltar o roteamento para 0% resolve o problema?', 'b', [
          'Resolve por completo, pois os dados voltam sozinhos ao estado anterior',
          'Resolve para novas requisições, mas as escritas feitas no novo precisam ser reconciliadas ou replicadas para o legado',
          'Não resolve nada, pois o roteamento não afeta o tráfego',
          'Resolve, mas só se o legado for reconstruído do zero'
        ], 'A reversão do tráfego é imediata, mas dados novos ficam no sistema novo e exigem planejamento de reconciliação. Eles não voltam sozinhos, o roteamento altera o destino do tráfego e o legado não precisa ser reconstruído.'),
        mcq('q6', 'Um sistema legado é estável, quase não muda e custaria muito para reescrever. Qual a conduta razoável sobre a modernização?', 'a', [
          'Avaliar se vale migrar e, se não, encapsular com interface moderna',
          'Migrar de qualquer forma, porque todo sistema legado deve ser eliminado o quanto antes',
          'Deixar sem nenhuma proteção, pois sistemas antigos são seguros por serem conhecidos',
          'Desligar o sistema imediatamente, sem plano, para forçar a migração das equipes'
        ], 'Migrar tem custo e risco; a decisão deve vir de retorno e risco. Eliminar por princípio ignora o custo, falta de proteção é risco e desligar sem plano interrompe o negócio.'),
        mcq('q7', 'Qual a principal vantagem do padrão estrangulador sobre um big bang no fim de semana?', 'd', [
          'Dispensa os testes do sistema novo, porque o legado cobre os erros que ele eventualmente apresentar',
          'Elimina a necessidade de manter o legado até o final',
          'Garante que o novo sistema não terá defeitos',
          'Limita o raio de impacto de cada passo e permite comparar e reverter por métrica antes de avançar'
        ], 'O estrangulador troca um risco enorme por vários riscos pequenos e reversíveis. Ainda há testes, o legado é mantido durante o processo e nenhum método garante ausência de defeitos.'),
        fill('q8', 'No shadow da simulação, a decisão de reverter acontece quando a taxa de divergência passa do limite combinado. Complete o limite (5%).', `print("decisao:", "reverter para 0%" if taxa > ___ else "avancar")`, ['0.05', '.05', '0,05'], 'O limite de 5% é 0,05 em fração; acima disso a decisão é reverter para 0% e investigar.')
      ]
    },
    {
      id: 'cca-46-implantacoes-globais-em-ondas',
      title: 'Implantações globais em ondas',
      goal: 'Planejar a implantação de mudanças em várias regiões em ondas, escolher a ordem, definir verificação, pausa e reversão, tratar configuração e dados globais e escolher janelas, com simulação executada.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Por que não implantar em todo lugar de uma vez',
            'Quando um serviço roda em muitas regiões, publicar uma versão nova em todas ao mesmo tempo faz qualquer defeito ter RAIO DE IMPACTO global: todos os usuários, em todos os lugares, recebem o problema juntos. A «Entrega contínua e implantação gradual» mostrou o canário (uma fatia pequena do tráfego recebe a versão nova primeiro); aqui o foco é a ESCALA GLOBAL: ordenar regiões, zonas ou células em ONDAS, com verificação entre elas. A «Arquitetura celular e isolamento de falhas» dá a unidade natural: implanta-se uma célula ou região de cada vez. A troca em ondas muda o jogo de risco: em vez de apostar tudo em um único passo, aposta-se pouco várias vezes, e cada onda saudável aumenta a confiança. O custo é tempo: uma implantação em ondas leva horas ou dias, o que é uma escolha consciente. Erro comum: tratar a implantação como evento único, com a única etapa de verificação depois que já acabou.'
          ),
          sl(
            'Ondas: ordem, tamanho e tempo de observação',
            'Uma ONDA é um grupo de regiões (ou células) que recebem a mudança juntas. Princípios: (1) a primeira onda é pequena e de BAIXO RISCO (pouco tráfego, clientes internos, regiões onde um erro custa menos); (2) cada onda é maior que a anterior (por exemplo, 1 região, depois 2, depois o restante); (3) as regiões críticas ficam para o fim e nunca todas na mesma onda; (4) entre as ondas há TEMPO DE OBSERVAÇÃO (bake time), porque certos problemas só aparecem com o passar do tempo ou em certos momentos: vazamento de memória, expiração de certificados, o pico diário de carga; (5) as primeiras ondas devem incluir DIVERSIDADE: se um defeito só aparece com um formato de dados, versão de cliente ou configuração específicos, uma onda que não contenha esse caso passa sem ver o problema. Janelas: evite iniciar em horário de pico ou em períodos de congelamento de mudanças (datas críticas de negócio) e evite que uma onda termine fora do horário em que há quem possa reagir.'
          ),
          sl(
            'Verificação, pausa e reversão',
            'A VERIFICAÇÃO é automática e definida ANTES: compara a taxa de erro, a latência (inclusive p99) e indicadores de negócio da região atualizada com as regiões ainda na versão antiga. Se passar de um limite, a implantação PAUSA sozinha, sem esperar alguém reparar. A REVERSÃO (rollback) devolve as regiões já atualizadas à versão anterior, e precisa ser rápida e ensaiada: requer que o artefato anterior continue disponível e que as duas versões sejam compatíveis. Código é fácil de reverter; DADOS não. Por isso, mudanças de esquema de banco usam duas fases (expandir e depois contrair): primeiro adiciona-se a coluna nova, mantendo a antiga, de modo que a versão nova e a anterior funcionam com o mesmo banco; só muito depois, quando nada mais usa a antiga, ela é removida. Remover a coluna junto com a versão nova impede a reversão. Durante a implantação, duas versões coexistem (janela mista): protocolos e formatos precisam ser compatíveis nos dois sentidos. Regra: avançar devagar, voltar depressa.'
          ),
          sl(
            'Configuração, dados e dependências globais',
            'CONFIGURAÇÃO é implantação também. Valores como flags de funcionalidade, limites, regras de roteamento e políticas costumam ser lidos em tempo real por todas as regiões. Uma mudança de configuração propagada em segundos para o mundo todo ignora todas as ondas e é uma causa clássica de incidentes globais. Trate configuração como código: versionada, revisada, publicada em ondas e com reversão. O mesmo vale para certificados, segredos rotacionados e regras de firewall ou de identidade: rotacione em ondas e com período de sobreposição entre o valor antigo e o novo, e nunca coloque segredos em arquivos de configuração (use um serviço de segredos, com placeholders como <SEGREDO> em exemplos). DADOS e serviços GLOBAIS (identidade, catálogos replicados) merecem cuidado extra, porque uma mudança neles afeta todas as regiões de forma indireta, mesmo que o código de cada região esteja nas ondas. Residência de dados: implantar por região também facilita respeitar onde dados pessoais podem ficar, o que a LGPD trata em visão geral (não substitui orientação jurídica).'
          ),
          sl(
            'Simulação executada: ondas com verificação e reversão',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Seis regiões fictícias, com usuários em milhares: sul-1 (20), norte-1 (30), leste-1 (50), leste-2 (60), oeste-2 (80), oeste-1 (90), total 330. Há três ondas: a primeira com sul-1; a segunda com norte-1 e leste-1; a terceira com as três restantes. Após cada onda, uma verificação compara a taxa de erro de cada região com o limite de 2%; se passar do limite, pausa e reverte tudo o que já foi implantado. Dois defeitos: GLOBAL (erro de 30% em qualquer região) e REGIONAL (erro só em norte-1, que usa um formato de dados antigo; 0,1% nas demais). Mostra quantos usuários chegam a ser afetados. A saída é determinística.',
            `# Simulação didática: implantação global em ondas, com verificação, pausa e reversão
usuarios = {'sul-1': 20, 'norte-1': 30, 'leste-1': 50, 'leste-2': 60, 'oeste-2': 80, 'oeste-1': 90}
LIMITE_ERRO = 0.02                       # pausa se a taxa de erro passar de 2%

def erro_global(regiao):                 # defeito que aparece em qualquer região
    return 0.30

def erro_regional(regiao):               # defeito só onde há dados no formato antigo
    return 0.30 if regiao == 'norte-1' else 0.001

def implantar(ondas, erro):
    implantadas, afetados = [], 0
    for n, onda in enumerate(ondas, 1):
        implantadas += onda
        ruins = [r for r in onda if erro(r) > LIMITE_ERRO]
        if ruins:
            afetados = sum(usuarios[r] for r in ruins)
            print('  onda %d %s: erro alto em %s -> PAUSA, reverte %s' % (n, onda, ruins, implantadas))
            return afetados
        print('  onda %d %s: saudável, observa e segue' % (n, onda))
    print('  concluído em todas as regiões')
    return afetados

total = sum(usuarios.values())
ondas = [['sul-1'], ['norte-1', 'leste-1'], ['leste-2', 'oeste-2', 'oeste-1']]
print('Total de usuários (mil):', total)
print('Defeito global, tudo de uma vez: afetados =', total)
print('Defeito global, em ondas:')
print('  afetados =', implantar(ondas, erro_global))
print('Defeito só com dados antigos (norte-1), em ondas:')
print('  afetados =', implantar(ondas, erro_regional))`
          ),
          sl(
            'Lendo a saída',
            'Defeito global: se tudo fosse implantado de uma vez, os 330 mil usuários seriam afetados. Em ondas, a onda 1 (sul-1, 20 mil) já acusa erro alto, o programa pausa e reverte sul-1, e só 20 mil usuários chegam a ver o problema, cerca de 6% do total. Defeito regional: a onda 1 passa saudável, porque sul-1 não usa o formato antigo; é só na onda 2, que inclui norte-1, que a verificação acusa erro, pausa e reverte sul-1, norte-1 e leste-1; os usuários afetados são os 30 mil de norte-1, e as três regiões da onda 3 nem chegaram a receber a versão. A lição do segundo caso: a primeira onda não foi representativa, e o defeito só foi visto quando a onda incluiu o caso certo, por isso vale colocar diversidade (formatos, versões, configurações) já nas primeiras ondas. Nenhuma estratégia garante achar todo defeito; ondas limitam o estrago.',
            `Total de usuários (mil): 330
Defeito global, tudo de uma vez: afetados = 330
Defeito global, em ondas:
  onda 1 ['sul-1']: erro alto em ['sul-1'] -> PAUSA, reverte ['sul-1']
  afetados = 20
Defeito só com dados antigos (norte-1), em ondas:
  onda 1 ['sul-1']: saudável, observa e segue
  onda 2 ['norte-1', 'leste-1']: erro alto em ['norte-1'] -> PAUSA, reverte ['sul-1', 'norte-1', 'leste-1']
  afetados = 30`
          ),
          sl(
            'Erros comuns e práticas finais',
            'Erros frequentes: (1) pular ondas porque "a mudança é pequena"; (2) observar por pouco tempo e seguir adiante antes de o pico do dia chegar; (3) critérios de pausa vagos, decididos na hora, em vez de automáticos; (4) nunca ensaiar a reversão, que então falha quando necessária; (5) corrigir um defeito com um hotfix publicado globalmente de uma vez, repetindo o risco; (6) publicar configuração e dados globais por fora do processo de ondas; (7) esquecer o dono: alguém precisa ser responsável por acompanhar cada onda e por decidir a reversão. Práticas: automatize o encadeamento das ondas com pausas e verificação; defina o limite de erro e de latência antes de começar; registre cada onda (versão, regiões, horário, resultado) sem dados pessoais, para auditoria; prefira versões pequenas e frequentes a versões gigantes e raras, pois um pacote menor é mais fácil de verificar e reverter; ensaie a reversão em ambiente de teste; e comunique janelas a quem opera o serviço e a quem atende clientes.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma versão com defeito global será implantada em três ondas, e a primeira onda contém 20 mil dos 330 mil usuários. A verificação da onda 1 acusa erro alto e pausa a implantação. Quantos usuários chegam a ver o defeito?', 'b', [
          'Os 330 mil, pois um defeito global atinge todo mundo quando existe',
          'Cerca de 20 mil, só os da primeira onda, antes da pausa',
          'Cerca de 100 mil, a média entre as três ondas',
          'Zero, pois a reversão ocorre antes de qualquer usuário perceber'
        ], 'Só quem estava na onda 1 recebeu a versão antes da pausa. Os 330 mil seriam o caso de implantar tudo de uma vez, a média das ondas não tem sentido aqui e, enquanto a verificação não dispara, os usuários da onda já veem o defeito.'),
        mcq('q2', 'Qual é um bom critério para escolher a ordem e o tamanho das ondas?', 'c', [
          'Começar pela região mais movimentada, pois é onde o defeito apareceria mais depressa, com mais dados e com mais usuários para reportar o problema',
          'Seguir a ordem alfabética das regiões, para que o plano seja fácil de lembrar e previsível',
          'Começar por regiões de baixo risco e pouco tráfego, aumentar gradualmente o tamanho e incluir cedo alguma variedade de configuração',
          'Colocar todas as regiões do mesmo continente na mesma onda, pois têm latência parecida entre si'
        ], 'Ondas pequenas e de baixo risco primeiro limitam o estrago de um defeito inicial, e a diversidade aumenta a chance de ver defeitos específicos. Começar pela região mais crítica, ordenar por nome ou agrupar por geografia não se baseiam em risco.'),
        mcq('q3', 'Por que se deixa um tempo de observação entre uma onda e a seguinte?', 'a', [
          'Porque alguns defeitos só aparecem com o tempo ou em certos picos de carga',
          'Porque o provedor leva dias para alocar as máquinas da onda seguinte',
          'Porque os usuários precisam de tempo para aceitar manualmente a nova versão',
          'Porque a verificação automática só consegue ler métricas uma vez por onda'
        ], 'O tempo de observação serve para deixar problemas lentos ou periódicos se manifestarem. Alocação de máquinas não leva dias, usuários não aceitam versões manualmente e métricas são lidas continuamente.'),
        fill('q4', 'Complete o nome da ação que devolve as regiões à versão anterior quando a verificação falha (uma palavra, em português ou em inglês).', `if erro > LIMITE:
    pausar()
    ___()   # voltar à versão anterior`, ['rollback', 'reverter', 'reversão', 'reversao'], 'A reversão (rollback) desfaz a mudança nas regiões já atualizadas, e precisa ser rápida e ensaiada.'),
        mcq('q5', 'O defeito só aparece em norte-1, que usa um formato de dados antigo. As ondas eram: [sul-1], [norte-1, leste-1], [leste-2, oeste-2, oeste-1]. A onda 1 passou saudável, e a pausa ocorreu na onda 2. O que isso mostra?', 'd', [
          'A verificação falhou, pois deveria ter detectado o defeito já na onda 1',
          'Sul-1 também tinha o defeito, mas o erro dela não foi medido',
          'As ondas atrasaram a detecção; implantando tudo de uma vez, o mesmo defeito teria sido achado mais cedo e com menos usuários afetados',
          'A onda 1 não era representativa: o defeito só apareceu quando a onda incluiu o caso do formato antigo, o que justifica diversidade nas primeiras ondas'
        ], 'A verificação funcionou como previsto: sul-1 estava de fato saudável. O defeito depende do formato antigo, que só aparece na onda 2. Implantar tudo de uma vez só aumentaria o número de regiões em risco.'),
        mcq('q6', 'Uma mudança de configuração é publicada em todas as regiões ao mesmo tempo, em poucos segundos. Por que isso é arriscado?', 'a', [
          'Ela contorna o esquema de ondas: um valor errado chega a todos os clientes de uma vez, sem oportunidade de pausa',
          'Configuração não é código, então uma mudança de valores não pode causar falhas em produção e dispensa ondas e verificação',
          'Porque configurações são sempre criptografadas, e a descriptografia global sobrecarrega o serviço',
          'Porque as regiões só aceitam configuração dentro do horário comercial local'
        ], 'Configuração é uma forma de implantação e deve passar por ondas, verificação e reversão. Ela pode, sim, derrubar produção; criptografia e horário comercial não são o problema.'),
        mcq('q7', 'Uma equipe implanta uma versão nova do código e, no mesmo passo, remove uma coluna de uma tabela que a versão anterior ainda usa. Qual é a consequência para a reversão?', 'd', [
          'Não há consequência, pois o banco recria a coluna removida assim que o código antigo volta',
          'A versão nova não consegue ler os dados antigos de forma alguma, o que obriga a recomeçar a migração do zero em todas as regiões',
          'O banco bloqueia todas as regiões durante a reversão, e por isso ela demora',
          'A versão anterior, que ainda precisa da coluna, deixa de funcionar com o banco; migrações em duas fases (expandir e depois contrair) evitam isso'
        ], 'Remover a coluna junto com o código quebra a volta à versão anterior; na expansão primeiro, os dois códigos funcionam com o mesmo esquema, e a contração só vem depois. O banco não recria colunas, e os outros efeitos descritos não decorrem disso.'),
        fill('q8', 'Em uma implantação de 330 mil usuários, a primeira onda tem 20 mil. Qual percentual inteiro do total ela representa (arredonde para o inteiro mais próximo)?', `pct = 100 * 20 / 330   # aproximadamente ___ por cento`, ['6', '6%', '6 %'], '20 / 330 é cerca de 6,06%, ou seja, um defeito global visto só na primeira onda atinge cerca de 6% dos usuários.')
      ]
    },
    {
      id: 'cca-39-multicloud-e-nuvem-hibrida-avancados',
      title: 'Multicloud e nuvem híbrida: identidade, latência e dados',
      goal: 'Projetar ambientes que combinam mais de um provedor ou a infraestrutura própria, tratando identidade e políticas consistentes, latência entre ambientes, dados em trânsito e falha do enlace.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'O que são e por que se escolhe',
            'MULTICLOUD é usar mais de um provedor de nuvem; NUVEM HÍBRIDA é combinar infraestrutura própria (local) com nuvem. Razões legítimas: exigências regulatórias ou contratuais de localização, sistemas que precisam ficar perto de uma fábrica ou de um equipamento (latência local), fusões e aquisições que herdam ambientes diferentes, aproveitar um serviço específico de um provedor e reduzir a dependência de um único fornecedor. Todas têm custo: mais complexidade, mais competências a manter, mais superfície de ataque.\n\nSem rankings nem comparações de provedores. Conceitos de multicloud e de nuvem híbrida estão nos cursos de Modelos de Nuvem e de IaC; aqui o foco são as dificuldades técnicas de arquitetura: identidade e políticas, latência, dados e falhas do enlace. Todos os valores numéricos são fictícios.'
          ),
          sl(
            'Identidade e políticas consistentes',
            'O primeiro risco é a divergência de identidade: se cada ambiente tem suas próprias contas e senhas, as pessoas que saem da empresa podem manter acessos esquecidos, e as regras diferem. A prática é um PROVEDOR DE IDENTIDADE central com FEDERAÇÃO (cada ambiente confia nele), autenticação multifator e mapeamento claro de papéis para permissões, com privilégio mínimo em cada lado. O desligamento de uma pessoa deve revogar o acesso em todos os ambientes.\n\nAs POLÍTICAS também divergem: o que se chama de "bucket público" ou "papel administrativo" tem semântica diferente em cada plataforma, e uma regra equivalente exige um estudo (a documentação de cada provedor na versão em uso). Mantenha uma política comum de alto nível (por exemplo, criptografia em repouso, registros de auditoria, etiquetas de dono), implementada em cada plataforma, e meça o desvio em todas.'
          ),
          sl(
            'Latência e dados entre ambientes',
            'Ir de um ambiente a outro custa tempo (latência de rede, medida por RTT, o tempo de ida e volta). Uma requisição que faz oito chamadas SEQUENCIAIS entre ambientes soma oito vezes essa latência, enquanto no mesmo ambiente seria muito menor. Mitigações: agrupar chamadas em lote, usar cache local, reduzir a conversa entre os lados, aproximar a computação dos dados e evitar acoplar serviços muito "falantes" por um enlace.\n\nOs DADOS entre ambientes têm duas dificuldades: tempo e custo de transferência (copiar muitos terabytes por um enlace estreito leva horas ou dias, e a saída de dados costuma ser cobrada, conforme o provedor) e CONSISTÊNCIA (réplicas em dois lados, com atraso, podem divergir). Defina onde está a fonte da verdade e qual a tolerância de atraso. Dados pessoais atravessando ambientes e países reabrem as perguntas de residência e transferência internacional.'
          ),
          sl(
            'Simulação: latência, transferência, falha e matriz',
            'Simulação didática em Python puro, com valores fictícios: latência de oito chamadas dentro e entre ambientes, tempo e custo (U$ fictício) de transferir 5000 GB por um enlace de 1 Gbps (tempo ideal, a prática é maior), o comportamento de três serviços quando o enlace cai e uma matriz de decisão ponderada. Saída real (determinística):',
            `# Simulacao didatica em Python puro. Valores FICTICIOS.
# 1) Latencia de uma requisicao que faz varias chamadas entre ambientes
rtt_ms = {"mesmo-ambiente": 1, "entre-ambientes": 25}
chamadas_ao_banco = 8
local = chamadas_ao_banco * rtt_ms["mesmo-ambiente"]
remoto = chamadas_ao_banco * rtt_ms["entre-ambientes"]
print("8 chamadas ao banco no mesmo ambiente:", local, "ms")
print("8 chamadas ao banco em outro ambiente :", remoto, "ms")
print("com 1 chamada agrupada em lote        :", 1 * rtt_ms["entre-ambientes"], "ms")

# 2) Transferencia de dados entre ambientes (unidades ficticias)
dados_gb = 5000
enlace_gbps = 1
horas = dados_gb * 8 / enlace_gbps / 3600
custo_por_gb = 0.05  # U$ ficticio
print("tempo para copiar %d GB num enlace de %d Gbps: %.1f h (ideal)" % (dados_gb, enlace_gbps, horas))
print("custo de saida: U$ ficticio", dados_gb * custo_por_gb)

# 3) Falha do enlace: quem continua funcionando?
servicos = {"catalogo": {"precisa_do_outro": False}, "checkout": {"precisa_do_outro": True, "tem_cache": True},
            "relatorio": {"precisa_do_outro": True, "tem_cache": False}}
for nome, s in servicos.items():
    if not s["precisa_do_outro"]:
        estado = "segue normal"
    elif s["tem_cache"]:
        estado = "degradado (usa cache)"
    else:
        estado = "INDISPONIVEL"
    print(nome, "->", estado)

# 4) Matriz de decisao ponderada (notas de 1 a 5, pesos que somam 1)
pesos = {"latencia": 0.3, "custo": 0.2, "risco_de_concentracao": 0.3, "complexidade": 0.2}
opcoes = {
    "um provedor, duas regioes": {"latencia": 5, "custo": 4, "risco_de_concentracao": 2, "complexidade": 5},
    "dois provedores":           {"latencia": 3, "custo": 2, "risco_de_concentracao": 5, "complexidade": 2},
}
for nome, notas in opcoes.items():
    print(nome, "->", round(sum(pesos[k] * notas[k] for k in pesos), 2))

# --- Saída real desta execução ---
# 8 chamadas ao banco no mesmo ambiente: 8 ms
# 8 chamadas ao banco em outro ambiente : 200 ms
# com 1 chamada agrupada em lote        : 25 ms
# tempo para copiar 5000 GB num enlace de 1 Gbps: 11.1 h (ideal)
# custo de saida: U$ ficticio 250.0
# catalogo -> segue normal
# checkout -> degradado (usa cache)
# relatorio -> INDISPONIVEL
# um provedor, duas regioes -> 3.9
# dois provedores -> 3.2`
          ),
          sl(
            'Lendo as quatro partes',
            'Latência: oito chamadas de 1 ms dão 8 ms; oito chamadas de 25 ms dão 200 ms; agrupar tudo em UMA chamada em lote custa 25 ms. A arquitetura importa mais que a velocidade do enlace. Transferência: 5000 GB x 8 bits / 1 Gbps / 3600 s = cerca de 11,1 horas no ideal (sem overheads nem concorrência); com custo de saída fictício de 0,05 por GB, são 250.\n\nFalha do enlace: "catálogo" não depende do outro lado e segue; "checkout" depende, mas tem cache e degrada com graça; "relatório" depende e não tem cache: fica INDISPONÍVEL. A pergunta de projeto é: o que cada serviço faz quando o outro lado some?\n\nMatriz: com pesos de latência 0,3, custo 0,2, risco de concentração 0,3 e complexidade 0,2, "um provedor, duas regiões" soma 3,9 e "dois provedores", 3,2. Mudar os pesos muda o resultado: a matriz torna as prioridades explícitas, não é uma verdade absoluta.'
          ),
          sl(
            'Falha do enlace e quando multicloud faz sentido',
            'O ENLACE (conexão dedicada ou VPN) entre ambientes é um ponto único de falha se for um só. Mitigações: dois enlaces por caminhos diferentes, degradação planejada, filas para reenvio depois, testes de falha e DIVISÃO CLARA do que cada lado faz sozinho. Cuidado com o risco de cérebro dividido (split brain): se os dois lados continuam gravando sem se enxergar, os dados divergem; defina um lado que prevalece.\n\nQuando multicloud FAZ sentido: exigência regulatória ou contratual, ambiente herdado, serviço diferenciado realmente necessário, requisito de resiliência a falha do provedor de um sistema de criticidade extrema. Quando NÃO: "para evitar lock-in" como regra geral. Para ficar portátil entre provedores você tende ao menor denominador comum, abre mão de recursos gerenciados e paga em equipe, ferramentas e complexidade. Muitas vezes, duas ou mais regiões no mesmo provedor atendem o requisito de disponibilidade com muito menos custo. A decisão deve ser por requisito e custo, com uma estratégia de saída para o risco de dependência.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma requisição faz 8 chamadas sequenciais a um banco em outro ambiente, com RTT de 25 ms cada. Quanto tempo de rede elas somam e qual a melhor mitigação?', 'b', [
          '25 ms; o tempo não se soma, pois as chamadas são rápidas',
          '200 ms; agrupar as chamadas em uma só em lote, ou aproximar o banco da aplicação, reduz o efeito multiplicador',
          '8 ms; a latência entre ambientes é igual à local',
          '200 ms; a única solução é comprar um enlace mais rápido'
        ], 'Oito vezes 25 ms dão 200 ms; o efeito vem do número de idas e voltas, que podem ser reduzidas por lote ou por proximidade. O tempo se soma, a latência entre ambientes é maior e um enlace mais rápido não elimina as idas e voltas.'),
        mcq('q2', 'Um serviço de relatórios depende de dados que ficam em outro ambiente, e não tem cache nem réplica local. O enlace cai. Qual o resultado e a lição de projeto?', 'a', [
          'O serviço fica indisponível; é preciso definir o que cada serviço faz sem o outro lado, com cache, réplica ou degradação',
          'O serviço continua funcionando normalmente, pois o provedor de nuvem repõe o enlace automaticamente e sem perda de dados',
          'O serviço fica mais rápido, pois deixa de esperar o outro lado',
          'O serviço passa a usar dados aleatórios para continuar'
        ], 'Sem alternativa local, a dependência vira indisponibilidade; a lição é projetar a degradação. O enlace não se repõe sozinho, não há ganho de velocidade com a falta de dados e inventar dados seria um erro grave.'),
        mcq('q3', 'Cada ambiente tem contas e senhas próprias, mantidas por equipes diferentes, e uma pessoa deixa a empresa. Qual o risco principal?', 'c', [
          'Sem risco relevante, pois a pessoa já saiu da empresa e seu vínculo foi encerrado formalmente pelo departamento de pessoal',
          'O risco é só de custo de licenças',
          'Contas esquecidas continuam ativas em algum ambiente; o ideal é identidade federada central, revogação única e MFA',
          'O risco é a latência entre as contas'
        ], 'Identidades duplicadas geram contas órfãs, e a federação resolve com revogação em um ponto. Sair da empresa não revoga automaticamente acessos distribuídos, e o problema é de segurança, não de licença ou de latência.'),
        fill('q4', 'No cálculo do tempo de cópia, 5000 GB x 8 bits dividido pelo enlace em Gbps dá segundos; para converter em horas, divide-se por quantos segundos tem uma hora? Complete.', `horas = dados_gb * 8 / enlace_gbps / ___`, ['3600'], 'Uma hora tem 3600 segundos; dividir o tempo em segundos por 3600 dá horas.'),
        mcq('q5', 'Na matriz ponderada da simulação, "um provedor, duas regiões" soma 3,9 e "dois provedores", 3,2. Um diretor muda os pesos e o resultado inverte. Como interpretar?', 'd', [
          'A matriz está errada, pois um método correto daria o mesmo resultado independentemente dos pesos escolhidos pelos diretores',
          'O resultado antigo continua válido, pois as notas não mudaram',
          'Os pesos devem ser escolhidos para favorecer a opção mais cara, porque ela costuma entregar maior qualidade técnica',
          'Ela depende dos pesos: explicita prioridades, não prova uma resposta única, e os pesos devem ser discutidos'
        ], 'O método é sensível aos pesos, e isso é útil: expõe o que se prioriza. O resultado muda legitimamente quando os pesos mudam, e escolher pesos para favorecer uma conclusão pré-decidida anula o método.'),
        mcq('q6', 'A diretoria pede multicloud "para nunca ficar preso a um provedor" em todos os sistemas. Qual a análise mais equilibrada?', 'd', [
          'Aprovar, pois multicloud elimina qualquer risco de dependência',
          'Recusar, pois multicloud nunca é adequado em nenhum cenário',
          'Aprovar só para os sistemas menos importantes, pois são mais baratos de migrar',
          'Comparar o custo de portabilidade (menor denominador comum, equipe, complexidade) com o risco real de cada sistema, e considerar regiões múltiplas e plano de saída'
        ], 'Multicloud tem custos reais e benefícios em casos específicos, então a decisão deve ser por sistema. Ele não elimina todo risco, é adequado em alguns casos e a importância do sistema é só um dos fatores.'),
        mcq('q7', 'É preciso copiar 2000 GB por um enlace de 2 Gbps. Qual o tempo ideal aproximado, sem contar overheads?', 'b', [
          'Cerca de 22 horas ao todo',
          'Cerca de 2,2 horas',
          'Cerca de 8 minutos ao todo',
          'Cerca de 1 hora exata'
        ], '2000 x 8 / 2 = 8000 s; dividido por 3600 dá cerca de 2,2 horas. Os outros valores erram a conversão de bytes em bits ou de segundos em horas.'),
        fill('q8', 'Na simulação, o custo de latência entre ambientes é obtido do dicionário de RTT pela chave do cenário remoto. Complete a chave.', `remoto = chamadas_ao_banco * rtt_ms["___"]`, ['entre-ambientes'], 'A chave entre-ambientes guarda o RTT de 25 ms usado para o cenário remoto.')
      ]
    },
    {
      id: 'cca-40-borda-e-continuum',
      title: 'Borda e continuum nuvem-borda',
      goal: 'Projetar processamento na borda com conectividade intermitente, sincronização idempotente, atualização remota segura e privacidade de sensores.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Por que levar o processamento à borda',
            'A BORDA (edge) é a computação perto de onde os dados nascem: dispositivos, gateways locais, pequenas unidades em fábricas, lojas ou torres. Motivos: LATÊNCIA (decidir em milissegundos sem ir à nuvem), LARGURA DE BANDA (não enviar vídeo ou telemetria bruta inteira), AUTONOMIA (funcionar sem conexão) e PRIVACIDADE (manter dados sensíveis no local). O CONTINUUM nuvem-borda vê o conjunto como camadas: dispositivo, gateway, borda regional e nuvem, cada uma com recursos e papéis diferentes.\n\nCusto: recursos limitados, milhares de dispositivos para operar, exposição física (podem ser roubados), conectividade instável. O tema também aparece no curso de Modelos de Nuvem («Edge e IoT na nuvem»); aqui o foco são os mecanismos de sincronização, atualização e privacidade. Simulação fictícia.'
          ),
          sl(
            'Conectividade intermitente e sincronização',
            'Uma rede que cai muito exige o padrão guardar e encaminhar (store-and-forward): o dispositivo grava as leituras em uma FILA LOCAL e as envia quando houver conexão. Dois cuidados. Primeiro, a IDEMPOTÊNCIA: o envio pode falhar após o servidor receber (a confirmação se perde), então o dispositivo reenvia; se cada leitura tiver um ID único e o servidor gravar por ID, o reenvio sobrescreve e não duplica. Segundo, a fila é FINITA: se a desconexão durar demais, é preciso uma política documentada (descartar as mais antigas, amostrar ou agregar), pois descartar sem critério esconde falhas.\n\nSe o mesmo dado pode ser alterado nos dois lados, há CONFLITO: "a última escrita vence" é simples e pode perder alterações; versões e fusão são mais seguras e mais complexas. Escolha conforme o dado.'
          ),
          sl(
            'Simulação: fila local, atualização assinada e agregação',
            'Simulação didática em Python puro, com semente fixa: um dispositivo gera duas leituras por ciclo e só sincroniza quando a rede está disponível (verdadeiro ou falso por ciclo); o servidor deduplica por ID. Depois uma atualização de software só é instalada se a assinatura conferir, e por fim só a média é enviada à nuvem. A assinatura aqui usa HMAC (chave compartilhada) para ensinar o conceito; produtos reais usam assinatura assimétrica, com a chave privada fora do dispositivo. A chave é um placeholder. Saída real (determinística, pela semente):',
            `import hashlib, hmac, random

random.seed(3)
# Simulacao didatica em Python puro: dispositivo de borda com rede intermitente

# 1) Fila local + sincronizacao idempotente
fila_local = []
servidor = {}            # id_da_leitura -> valor (deduplica por id)
def medir(i):
    fila_local.append({"id": "d1-%03d" % i, "temp": round(20 + random.random() * 5, 1)})

def sincronizar(rede_ok):
    if not rede_ok:
        return 0
    enviados = 0
    for item in list(fila_local):
        servidor[item["id"]] = item["temp"]   # reenviar o mesmo id nao duplica
        fila_local.remove(item)
        enviados += 1
    return enviados

rede = [True, False, False, True, False, True]
for i, ok in enumerate(rede):
    medir(i)
    medir(i + 100)
    print("ciclo", i, "rede", "ok " if ok else "off", "| enviados:", sincronizar(ok), "| na fila:", len(fila_local))
print("leituras unicas no servidor:", len(servidor))
reenvio = {"id": "d1-000", "temp": servidor["d1-000"]}
servidor[reenvio["id"]] = reenvio["temp"]   # mesmo id: sobrescreve, nao duplica
print("apos reenviar o id d1-000, leituras unicas:", len(servidor))

# 2) Atualizacao remota segura: verifica integridade E autenticidade antes de instalar
CHAVE = b"<CHAVE-DE-ASSINATURA>"   # didatico: em produto real usa-se assinatura assimetrica
def assinar(pacote):
    return hmac.new(CHAVE, pacote, hashlib.sha256).hexdigest()
pacote_bom = b"firmware v2"
selo = assinar(pacote_bom)
for rotulo, pacote in (("pacote original", pacote_bom), ("pacote adulterado", b"firmware v2 + extra")):
    ok = hmac.compare_digest(assinar(pacote), selo)
    print(rotulo, "->", "instala na particao B" if ok else "rejeita e mantem a versao atual")

# 3) Privacidade: enviar so o agregado
leituras_brutas = [21.0, 22.5, 22.0, 23.5]
print("enviado a nuvem: media =", sum(leituras_brutas) / len(leituras_brutas), "| bruto fica no dispositivo")

# --- Saída real desta execução ---
# ciclo 0 rede ok  | enviados: 2 | na fila: 0
# ciclo 1 rede off | enviados: 0 | na fila: 2
# ciclo 2 rede off | enviados: 0 | na fila: 4
# ciclo 3 rede ok  | enviados: 6 | na fila: 0
# ciclo 4 rede off | enviados: 0 | na fila: 2
# ciclo 5 rede ok  | enviados: 4 | na fila: 0
# leituras unicas no servidor: 12
# apos reenviar o id d1-000, leituras unicas: 12
# pacote original -> instala na particao B
# pacote adulterado -> rejeita e mantem a versao atual
# enviado a nuvem: media = 22.25 | bruto fica no dispositivo`
          ),
          sl(
            'Lendo o resultado',
            'Fila: nos ciclos sem rede, as leituras se acumulam (2, depois 4); quando a rede volta (ciclo 3), as 6 leituras acumuladas (inclusive as 2 do próprio ciclo) são enviadas de uma vez, e no fim o servidor tem 12 leituras únicas, as 6 ciclos x 2. Reenviar o ID "d1-000" não cria linha nova: mantém 12.\n\nAtualização: o pacote original passa na verificação e vai para a partição B (esquema A/B: a versão atual continua intacta na partição A até a nova provar que inicia); o pacote adulterado é rejeitado e a versão atual é mantida. Verificar ANTES de instalar é a regra: instalar código desconhecido em dispositivos espalhados é um risco grave.\n\nPrivacidade: apenas a média dos valores sobe à nuvem, enquanto as leituras brutas permanecem no dispositivo.'
          ),
          sl(
            'Atualização remota segura',
            'Atualizar milhares de dispositivos exige: ASSINATURA do pacote com verificação no dispositivo antes de instalar (integridade e origem); CANAL protegido; partições A/B com REVERSÃO automática se a nova versão não inicia; implantação GRADUAL (um pequeno grupo, depois mais) com monitoramento; e proteção contra REVERSÃO MALICIOSA para versão antiga e vulnerável (número de versão mínimo). A chave privada de assinatura deve ficar em local protegido (por exemplo, um módulo de segurança), jamais no repositório ou no dispositivo.\n\nErros comuns: uma mesma chave ou senha embutida em todos os dispositivos (o vazamento de um compromete todos), ausência de reversão (dispositivos "tijolo" após uma atualização defeituosa), atualização sem verificação e dispositivos sem como receber correções por anos.'
          ),
          sl(
            'Privacidade e identidade de sensores',
            'Sensores podem captar dados pessoais (câmeras, microfones, localização, hábitos de uso). Princípios, em visão geral (LGPD: minimização e finalidade; confirmar com o jurídico): coletar o mínimo, PROCESSAR NA BORDA e enviar só o necessário (eventos, agregados) em vez de dado bruto, CRIPTOGRAFAR do dispositivo à nuvem, definir RETENÇÃO e eliminar o que passou do prazo, informar as pessoas quando a lei exigir e proteger o acesso aos dados locais.\n\nIDENTIDADE POR DISPOSITIVO: cada um com uma credencial própria, de privilégio mínimo e revogável. Um dispositivo perdido, roubado ou comprometido deve ser desativado sem afetar os demais. Considere ainda a segurança física (adulteração, extração de chaves) e o fim de vida (apagar dados antes de descartar). Lembre da responsabilidade compartilhada: a segurança do dispositivo e dos dados que ele coleta continua sendo do operador.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um dispositivo envia a leitura, o servidor a grava, mas a confirmação se perde na rede e o dispositivo reenvia. O que evita duplicar a leitura?', 'a', [
          'Um ID único por leitura e gravação por esse ID, para o reenvio sobrescrever',
          'Desligar o reenvio, aceitando perder leituras quando a confirmação falhar na rede móvel do dispositivo',
          'Gravar uma nova linha a cada reenvio recebido, pois é mais simples de implementar',
          'Aumentar bastante o tamanho da fila local, para guardar mais leituras pendentes de envio'
        ], 'Idempotência por ID torna o reenvio seguro. Desligar o reenvio perde dados, gravar nova linha duplica e aumentar a fila não trata a duplicidade.'),
        mcq('q2', 'Um pacote de atualização chega a um dispositivo, mas sua assinatura não confere com a esperada. Qual a conduta correta?', 'c', [
          'Instalar mesmo assim, pois o dispositivo precisa da atualização',
          'Instalar na partição B para testar e voltar depois, se falhar',
          'Rejeitar o pacote, manter a versão atual e registrar o evento',
          'Ignorar a assinatura quando a rede estiver instável'
        ], 'Assinatura inválida significa pacote adulterado ou de origem não confiável; instalar, mesmo em partição de teste, executa código desconhecido. Rede instável não justifica pular a verificação.'),
        mcq('q3', 'Qual o papel do esquema de duas partições (A/B) em uma atualização remota?', 'd', [
          'Acelerar o download do pacote de atualização por usar duas conexões de rede ao mesmo tempo e reduzir a espera',
          'Dispensar a verificação de assinatura',
          'Armazenar o dobro de leituras dos sensores',
          'Manter a versão atual intacta enquanto a nova é testada, com volta automática se ela falhar'
        ], 'A partição inativa recebe a nova versão; se esta falhar, volta-se à anterior. Não é recurso de velocidade, não substitui a verificação e não trata dados de sensores.'),
        fill('q4', 'Na simulação, a comparação da assinatura usa uma função do módulo hmac que evita vazamento por tempo de resposta. Complete.', `ok = hmac.___(assinar(pacote), selo)`, ['compare_digest'], 'hmac.compare_digest compara as assinaturas em tempo constante, e é a forma recomendada de verificação.'),
        mcq('q5', 'A desconexão de um dispositivo pode durar dias, e a fila local tem espaço para algumas horas de leituras. Qual a abordagem mais responsável?', 'a', [
          'Definir uma política documentada para o excesso, como descartar as mais antigas, amostrar ou agregar, e monitorar os descartes',
          'Descartar leituras em silêncio, pois o espaço é limitado',
          'Parar de ler sensores, o que mantém a fila vazia',
          'Aumentar a fila indefinidamente até encher o armazenamento'
        ], 'Limites existem; o importante é a política explícita e visível, para que a perda não passe despercebida. Descartar em silêncio esconde falhas, parar de ler perde os dados atuais e fila infinita trava o dispositivo.'),
        mcq('q6', 'Uma câmera local envia todo o vídeo bruto para a nuvem para detectar pessoas na entrada. Como a abordagem de borda melhora a privacidade e a banda?', 'c', [
          'Enviando o vídeo em resolução ainda mais alta, para a nuvem detectar melhor as pessoas na entrada',
          'Desligando a criptografia do vídeo para economizar processamento no dispositivo e na rede',
          'Processando no local e enviando só eventos, o bruto fica no dispositivo',
          'Guardando o vídeo bruto por tempo indeterminado na nuvem, para ter um histórico completo de acessos'
        ], 'Minimização: processar na borda e subir só o necessário. Resolução maior aumenta o volume, desligar criptografia piora a proteção e reter bruto sem prazo amplia o risco.'),
        mcq('q7', 'Todos os dispositivos de uma frota compartilham a mesma credencial embutida no firmware. Um deles é furtado e sua credencial é extraída. Qual o problema e a correção?', 'b', [
          'Sem problema relevante, pois só um dispositivo foi perdido e os demais seguem sob o controle da empresa',
          'A credencial vazada compromete todos os dispositivos da frota; o correto é uma credencial por dispositivo, com privilégio mínimo e revogável',
          'O problema é só o custo de trocar o aparelho',
          'A solução é esconder o nome da credencial no código do firmware e ofuscar o arquivo antes de gravá-lo nos aparelhos, mantendo a mesma credencial em cada aparelho da frota'
        ], 'Credencial compartilhada transforma um furto em comprometimento geral. Perder um aparelho afeta todos quando a credencial é comum, o custo não é o ponto central e esconder o nome não protege o valor da credencial.'),
        fill('q8', 'No código da simulação, cada leitura é colocada ao fim da fila local com um método de lista. Complete.', `fila_local.___({"id": "d1-%03d" % i, "temp": 21.0})`, ['append'], 'append adiciona a leitura ao final da lista que funciona como fila local.')
      ]
    },
    {
      id: 'cca-41-capstone-projeto-de-arquitetura',
      title: 'Capstone: projeto de arquitetura',
      goal: 'Integrar o curso projetando a arquitetura de uma empresa fictícia, com requisitos, serviços, segurança, LGPD, resiliência, custos, riscos, plano por etapas e revisão por checklist.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'O cenário: Mercado Alfa (empresa fictícia)',
            'O Mercado Alfa é uma loja online regional FICTÍCIA, com dezenas de milhares de usuários ativos, catálogo de produtos, carrinho, pedidos e pagamento por um intermediário externo. Hoje roda em um único servidor próprio. Requisitos (todos fictícios): disponibilidade de 99,9%; perda máxima de dados de 5 minutos (RPO); recuperação em até 60 minutos (RTO); dados pessoais de clientes (cadastro, endereço), com exigência de residência no Brasil; orçamento mensal definido; equipe pequena.\n\nUm bom projeto começa por REQUISITOS e RESTRIÇÕES, escritos com números e donos, antes de escolher serviços. Cada decisão abaixo precisa dizer o que ganha, o que perde (TRADE-OFF) e qual requisito a justifica. Não há marcas, preços reais nem comparações de provedores, e o projeto é um exercício: use a revisão como método.'
          ),
          sl(
            'Escolha de serviços e trade-offs',
            'Proposta: CDN e balanceador na frente (entrega rápida de imagens e distribuição de tráfego); aplicação em contêineres em serviço gerenciado (menos operação que máquinas próprias; menos controle fino); BANCO GERENCIADO com réplica em outra zona (ganha backup, atualização e failover automatizados; perde parte do controle e custa mais que um servidor simples); FILA para pedidos e pagamentos (absorve picos e desacopla falhas, ao custo de consistência eventual e idempotência); armazenamento de OBJETOS para imagens; CACHE para o catálogo; identidade federada e MFA para administradores; observabilidade com SLO.\n\nCada escolha tem alternativa: máquinas virtuais dão mais controle e mais trabalho; funções sob demanda baixam o custo em baixo volume e têm limites de duração e partida a frio; banco próprio dá controle e exige operação. Registre as alternativas descartadas e o motivo.'
          ),
          sl(
            'Segurança e LGPD no desenho',
            'Segurança: privilégio mínimo por serviço (identidade de workload, credenciais temporárias, sem chave fixa), MFA, segredos em cofre (<SEGREDO>, nunca no código), criptografia em repouso e em trânsito com chaves gerenciadas, rede com camadas (banco sem acesso público), registros de auditoria em conta separada, detecções e plano de resposta a incidentes, dependências e imagens com versões fixadas e varridas.\n\nLGPD (visão geral; o jurídico e o encarregado confirmam): papéis (a loja é controladora; o provedor e o intermediário de pagamento atuam como operadores ou controladores conforme o caso), finalidade e minimização (não coletar o que não se usa), retenção por tipo de dado e eliminação nas cópias, residência no Brasil (inclusive backups e telemetria), pseudonimização para análises, registros sem dados pessoais, canal para os direitos dos titulares e relatório de impacto quando necessário. Nada disso substitui orientação jurídica.'
          ),
          sl(
            'Resiliência, custo e riscos',
            'Resiliência: com RPO de 5 minutos, o banco precisa de réplica contínua em outra zona e backups verificados por TESTE DE RESTAURAÇÃO; com RTO de 60 minutos e disponibilidade de 99,9%, múltiplas zonas em uma região cobrem falhas de zona; para falha de região, a opção recuperação em segunda região a partir de backups e infraestrutura reprovisionada por código custa menos que ativo-ativo, mas aceita o RTO. Escolher é um trade-off de custo contra requisito: documente e teste.\n\nCusto: orçamento e alertas, etiquetas obrigatórias, métrica de custo por pedido, revisão periódica de dimensionamento e compromissos sobre o piso estável (valores sempre fictícios). RISCOS: dependência do intermediário de pagamento (plano de contingência), concentração em um provedor (plano de saída), falta de competência (treinamento), migração mal planejada (etapas reversíveis), custo imprevisto (alertas).'
          ),
          sl(
            'Plano por etapas',
            'Etapa 0, FUNDAÇÃO: contas separadas por ambiente, identidade federada e MFA, rede, registros de auditoria, etiquetas e orçamento, tudo por código. Etapa 1, PRIMEIRO SERVIÇO: o catálogo (leitura, baixo risco) migrado com roteamento gradual e validação paralela, observabilidade com SLO. Etapa 2, DADOS: banco gerenciado com replicação a partir do atual, janela de corte planejada, reversão ensaiada. Etapa 3, PEDIDOS E PAGAMENTOS: fila, idempotência e testes de falha. Etapa 4, ENDURECIMENTO: teste de restauração, exercício de incidente, revisão de custos e privacidade, desligamento do servidor antigo.\n\nCada etapa tem CRITÉRIO DE SAÍDA mensurável e plano de reversão. A ordem importa: não se migra dado sem identidade, rede e registros prontos. Reavalie após cada etapa.'
          ),
          sl(
            'Revisão por checklist (simulada)',
            'Antes de aprovar, um CHECKLIST de revisão transforma exigências em perguntas verificáveis. A simulação didática em Python puro abaixo descreve o projeto fictício como dados e aplica oito regras, incluindo uma que cruza requisito e arquitetura (o RTO exigido contra o número de regiões). Saída real (determinística):',
            `# Checklist de revisao de uma arquitetura FICTICIA (empresa "Mercado Alfa")
projeto = {
    "requisitos": {"disponibilidade": 99.9, "rpo_min": 5, "rto_min": 60},
    "dados_pessoais": True,
    "base_legal_e_finalidade_documentadas": True,
    "criptografia_em_repouso": True,
    "mfa_para_administradores": True,
    "segredos_em_cofre": True,
    "backup_testado": False,
    "regioes": 1,
    "orcamento_mensal_definido": True,
    "etiquetas_de_custo": True,
    "plano_de_saida": False,
    "plano_por_etapas": True,
}
regras = [
    ("segredos fora do codigo", lambda p: p["segredos_em_cofre"]),
    ("MFA para administradores", lambda p: p["mfa_para_administradores"]),
    ("criptografia em repouso", lambda p: p["criptografia_em_repouso"]),
    ("LGPD: finalidade documentada", lambda p: (not p["dados_pessoais"]) or p["base_legal_e_finalidade_documentadas"]),
    ("backup com teste de restauracao", lambda p: p["backup_testado"]),
    ("RTO de 60 min exige mais de 1 regiao ou plano equivalente", lambda p: p["regioes"] > 1 or p["requisitos"]["rto_min"] > 120),
    ("orcamento e etiquetas de custo", lambda p: p["orcamento_mensal_definido"] and p["etiquetas_de_custo"]),
    ("plano de saida do fornecedor", lambda p: p["plano_de_saida"]),
]
falhas = 0
for nome, regra in regras:
    ok = regra(projeto)
    falhas += not ok
    print("[%s] %s" % ("ok" if ok else "FALHA", nome))
print("itens a tratar antes da aprovacao:", falhas)

# --- Saída real desta execução ---
# [ok] segredos fora do codigo
# [ok] MFA para administradores
# [ok] criptografia em repouso
# [ok] LGPD: finalidade documentada
# [FALHA] backup com teste de restauracao
# [FALHA] RTO de 60 min exige mais de 1 regiao ou plano equivalente
# [ok] orcamento e etiquetas de custo
# [FALHA] plano de saida do fornecedor
# itens a tratar antes da aprovacao: 3`
          ),
          sl(
            'Lendo a revisão e decidindo',
            'A revisão encontrou três falhas: (1) o backup não tem teste de restauração (um backup que nunca foi restaurado é uma hipótese, não uma garantia); (2) o RTO de 60 minutos com uma única região e sem plano equivalente não está sustentado: faltam a recuperação em segunda região a partir de backups replicados e infraestrutura por código, ou a revisão do requisito; (3) falta um plano de saída do fornecedor.\n\nO que fazer com as falhas: corrigi-las antes da aprovação ou ACEITAR O RISCO de modo formal, com dono, justificativa e prazo (como uma exceção). Aprovar com itens abertos e sem registro é o pior caminho. Um checklist não prova que o projeto é bom: cobre o que foi lembrado; complemente com revisão por pessoas diferentes, modelagem de ameaças e teste em ambiente de ensaio. Trade-offs explícitos e decisões registradas são o que torna o projeto auditável e aprendido.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O projeto exige RTO de 60 minutos, tem uma única região e nenhum plano de recuperação equivalente. Qual a solução que respeita o requisito com custo menor que o ativo-ativo?', 'c', [
          'Aceitar que o RTO não será cumprido e apagar o requisito',
          'Duplicar toda a infraestrutura em ativo-ativo, sem avaliar custo',
          'Replicar os backups para uma segunda região e manter a infraestrutura reprovisionável por código, com testes de restauração que comprovem o RTO',
          'Contar só com as várias zonas da mesma região, pois cobrem qualquer falha'
        ], 'Recuperação em segunda região, com backups replicados e código de infraestrutura, atende o RTO a custo intermediário. Apagar o requisito esconde o problema, ativo-ativo sem análise ignora o custo, e múltiplas zonas não cobrem a falha de uma região inteira.'),
        mcq('q2', 'Ao escolher entre banco gerenciado e banco próprio em máquinas virtuais, qual o trade-off central?', 'a', [
          'Menos esforço operacional e menos controle fino no gerenciado, contra mais controle e mais trabalho no próprio',
          'O banco gerenciado é mais barato e mais seguro, em qualquer cenário e para qualquer perfil de carga ou de equipe',
          'O banco próprio dispensa backups, pois o controle é total',
          'O banco gerenciado exige guardar a senha no código da aplicação'
        ], 'A escolha troca esforço operacional por controle. Nenhuma opção é universalmente mais barata ou mais segura, backups são necessários nas duas e segredos nunca devem ficar no código.'),
        mcq('q3', 'Em qual ordem faz mais sentido o plano de migração do Mercado Alfa?', 'd', [
          'Dados e pagamentos primeiro, porque são o coração do negócio, deixando a fundação de identidade e a rede para uma etapa posterior',
          'Todas as partes ao mesmo tempo, em uma janela de fim de semana',
          'Só a interface primeiro, deixando a segurança para depois, quando o sistema já estiver estável e em produção',
          'Fundação (identidade, rede, registros), depois um serviço de leitura, depois dados e pagamentos e, por fim, endurecimento'
        ], 'Fundação e validação em um serviço pequeno reduzem o risco antes de mover o que é crítico. Migrar dados sem identidade e registros prontos ou tudo de uma vez concentra o risco, e segurança não pode ficar para o final.'),
        fill('q4', 'Na checklist, a regra de resiliência exige mais de uma região quando o RTO é curto. Complete o valor para que a regra exija mais de uma região.', `lambda p: p["regioes"] > ___ or p["requisitos"]["rto_min"] > 120`, ['1'], 'Com mais de 1 região a regra passa; com apenas 1 e RTO curto, ela falha.'),
        mcq('q5', 'A análise de comportamento de clientes do Mercado Alfa será feita por uma ferramenta hospedada em outro país. O que o projeto deve prever?', 'b', [
          'Enviar os dados completos, pois análise de comportamento é uma finalidade automaticamente legítima',
          'Avaliar residência e transferência com o jurídico e preferir dados pseudonimizados',
          'Enviar os dados e avisar os clientes só se houver algum incidente de segurança depois',
          'Ignorar a regra de residência, porque ela vale para backups e cópias de segurança'
        ], 'Fluxos para fora do país reabrem as perguntas de transferência e de minimização; pseudonimizar e processar em local permitido reduz o risco. A finalidade precisa ser definida e documentada, avisos tardios não corrigem e a residência vale para todos os fluxos.'),
        mcq('q6', 'A revisão apontou três falhas, e o prazo de lançamento está apertado. Qual a decisão mais responsável?', 'c', [
          'Aprovar sem registrar nada, pois o lançamento é a prioridade e os riscos podem ser tratados depois',
          'Remover o checklist do processo de revisão para que ele não gere conflitos com o prazo de lançamento da loja',
          'Corrigir antes de aprovar ou registrar aceite formal do risco, com dono, justificativa e prazo para resolver',
          'Corrigir só as falhas mais fáceis de resolver e deixar as demais sem registro nem responsável'
        ], 'Risco aceito conscientemente e com prazo é uma decisão de gestão; esquecimento é falha. Aprovar sem registro, remover o instrumento ou escolher só o fácil deixam os riscos sem dono.'),
        mcq('q7', 'Por que o projeto registra as alternativas descartadas e o motivo de cada escolha?', 'a', [
          'Para tornar as decisões auditáveis e permitir reavaliar quando os requisitos ou os custos mudarem',
          'Para aumentar o número de páginas da documentação',
          'Para impedir que alguém proponha mudanças no futuro',
          'Porque as decisões nunca mudam depois de aprovadas'
        ], 'O registro explica o contexto e viabiliza revisão com dados novos. Volume de papel não é objetivo, congelar decisões é o oposto do aprendizado e decisões de arquitetura devem ser revisitadas.'),
        fill('q8', 'No loop do checklist, a contagem de falhas soma 1 quando a regra não passa. Complete a expressão.', `ok = regra(projeto)
falhas += not ___`, ['ok'], 'not ok vale 1 (verdadeiro) quando a regra falhou, somando uma falha à contagem.')
      ]
    },
    {
      id: 'cca-42-tendencias-sem-hype',
      title: 'Tendências sem hype',
      goal: 'Avaliar novidades de nuvem com critérios estáveis (problema, maturidade, custo de saída, segurança, reversibilidade) e situar continuum, computação confidencial, plataformas, FinOps/GreenOps e IA integrada.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Um método em vez de uma aposta',
            'Novidades aparecem o tempo todo, com promessas grandes e prazos curtos. Em vez de tentar adivinhar o que vai vencer (e sem previsões numéricas, que envelhecem mal), use CRITÉRIOS ESTÁVEIS para cada proposta: (1) que PROBLEMA real da sua organização ela resolve, com qual métrica de sucesso? (2) MATURIDADE: documentação, operação, suporte, casos reais comparáveis; (3) CUSTO TOTAL, incluindo operação, treinamento e SAÍDA (quão difícil é desistir?); (4) SEGURANÇA e PRIVACIDADE: quais dados tocam, onde ficam, quem acessa, o que muda na responsabilidade compartilhada; (5) INTEGRAÇÃO com o que já existe; (6) REVERSIBILIDADE: dá para testar pequeno e voltar atrás?\n\nUm sinal de alerta é a pressa sem problema definido: "todo mundo está adotando" não é critério. Os conceitos desta lição ligam-se ao que o curso já mostrou; para IaC e modelos, veja os cursos de Infraestrutura como Código e Modelos de Nuvem.'
          ),
          sl(
            'Continuum nuvem-borda',
            'A tendência de ver nuvem, borda e dispositivos como um conjunto contínuo (a lição sobre borda) busca levar a computação para onde faz mais sentido: perto do dado quando importa latência, banda, autonomia ou privacidade; na nuvem quando importa escala e economia. As perguntas de avaliação: quais cargas realmente precisam ficar perto? Como se opera uma frota grande e heterogênea? Como se garante identidade, atualização e segurança em dispositivos fora do seu controle físico? Os princípios (idempotência, reconciliação, observabilidade) são os mesmos, e a complexidade operacional é a barreira.\n\nCautela: a proximidade traz custo de gestão. Comece pelos casos em que há um motivo mensurável (por exemplo, uma decisão que precisa ser local) e meça se a borda resolveu aquele problema.'
          ),
          sl(
            'Computação confidencial',
            'COMPUTAÇÃO CONFIDENCIAL é o uso de ambientes de execução isolados por hardware, em que os dados ficam protegidos MESMO EM USO (na memória do processador), inclusive contra quem administra a máquina hospedeira; um mecanismo de ATESTAÇÃO permite comprovar, a quem envia os dados, o que está rodando e em qual ambiente. Os dados já eram protegidos em repouso e em trânsito; aqui a lacuna é o dado em uso.\n\nO que NÃO resolve: falhas de lógica da própria aplicação, permissões amplas, configuração errada, segredos expostos, nem substitui os demais controles. Há custos (desempenho, depuração, ferramentas) e limites de compatibilidade, conforme a documentação do provedor na versão em uso. Avalie quando o modelo de ameaça inclui o operador da infraestrutura (por exemplo, dados muito sensíveis, colaboração entre organizações que não confiam entre si).'
          ),
          sl(
            'Plataformas internas, FinOps e GreenOps',
            'PLATAFORMAS INTERNAS: consolidam o que o curso viu (caminhos pavimentados, catálogos, limites) para reduzir a carga cognitiva. Avaliação: a plataforma tem time, produto, adoção voluntária e métricas? Ou é uma coleção de ferramentas sem dono?\n\nFINOPS e GREENOPS: tornam custo e eficiência atributos de qualidade com donos, métricas e automação (economia de unidade, previsão, anomalias, desligar o ocioso, dimensionar certo, escolha de região com respeito à residência). A tendência é incorporar essas práticas ao ciclo de entrega, não tratá-las como projetos pontuais. Avaliação: há medição confiável? Há responsáveis? Há decisões que mudaram por causa dos números? Cuidado com metas que incentivem cortar segurança e confiabilidade para melhorar uma métrica.'
          ),
          sl(
            'IA integrada à nuvem e à operação',
            'A IA aparece como SERVIÇO por API e como assistente embutido em ferramentas de desenvolvimento e operação. Critérios estáveis: (1) DADOS: quais dados saem da organização no prompt ou no treinamento, onde são processados, por quanto tempo são retidos e se são usados para treinar modelos (contrato e termos, com o jurídico); (2) QUALIDADE: modelos podem errar com confiança (alucinar), então a saída precisa de revisão e de avaliação com casos de teste; (3) CUSTO por uso, que varia com o volume de entrada e saída; (4) SEGURANÇA: segredos e dados pessoais não devem ir a prompts, e a saída (por exemplo, código ou configuração gerados) passa pelas mesmas revisões e verificações de qualquer outra; (5) dependência do fornecedor e plano de saída.\n\nNão se faz previsão de adoção. O que importa é o caso de uso concreto, os controles e a medição do benefício real.'
          ),
          sl(
            'Como acompanhar sem se perder',
            'Prática sustentável: mantenha um RADAR de tecnologias com estados simples (observar, testar em piloto, adotar, evitar), revisado com periodicidade; faça PILOTOS pequenos, com critérios de sucesso e de parada definidos antes, dados fictícios ou minimizados e prazo; documente o resultado, inclusive os fracassos. Prefira fontes estáveis (documentação dos provedores na versão em uso, definições de referência como a do NIST, normas e guias de boas práticas) a manchetes.\n\nTrate previsões como hipóteses: afirmações como "em tantos anos a maioria fará tal coisa" não são fatos nem critérios. O melhor investimento é em fundamentos que atravessam modas: identidade, dados, observabilidade, automação, segurança, privacidade, custo e resiliência. Quem os domina avalia qualquer novidade com mais calma e menos custo.'
          )
        ]
      },
      questions: [
        mcq('q1', 'A diretoria quer adotar um novo serviço porque "todos estão adotando" e ele "vai revolucionar a área". Qual o primeiro passo mais sólido?', 'b', [
          'Adotar imediatamente nos sistemas, para não ficar para trás dos concorrentes que já estariam usando o serviço e ganhar tempo de mercado',
          'Definir o problema real e a métrica de sucesso e propor um piloto pequeno e reversível, com critérios de parada',
          'Recusar qualquer novidade por princípio',
          'Esperar o serviço aparecer em um ranking para decidir'
        ], 'Critérios estáveis (problema, métrica, reversibilidade) permitem decidir com dados. Adoção em massa imediata ignora risco, recusa por princípio ignora oportunidades e rankings não substituem a análise do seu caso.'),
        mcq('q2', 'O que a computação confidencial acrescenta em termos de proteção de dados?', 'd', [
          'Elimina a necessidade de criptografar dados em repouso e em trânsito, pois tudo passa a ser protegido',
          'Corrige automaticamente as falhas de lógica e as permissões amplas demais da aplicação hospedada',
          'Torna a aplicação anônima, de modo que deixam de existir dados pessoais a serem protegidos nela',
          'Protege os dados em uso na memória, até contra quem administra o hospedeiro, com atestação'
        ], 'O foco é a lacuna do dado em uso. Ela se soma às outras proteções em vez de substituí-las, não corrige a aplicação nem retira o caráter pessoal dos dados.'),
        mcq('q3', 'Ao avaliar uma novidade, por que o custo de saída entra nos critérios?', 'c', [
          'Porque a saída é gratuita, então convém aproveitar essa vantagem logo no início do projeto',
          'Porque o custo de saída só existe em tecnologias antigas, e novidades recentes não criam dependência do fornecedor',
          'Porque saber o quanto custa e o quão difícil é desistir mostra o risco de dependência antes de investir',
          'Porque só importa o custo do primeiro mês'
        ], 'O custo de saída revela o lock-in real e orienta a escala do compromisso. Saída não é gratuita por padrão, custos de longo prazo importam e tecnologias novas também têm custo de saída.'),
        fill('q4', 'A computação confidencial protege os dados em repouso, em trânsito e, como diferencial, o dado em ___ (na memória, durante o processamento).', `# estados do dado: repouso, transito e ___`, ['uso'], 'O diferencial da computação confidencial é proteger o dado em uso.'),
        mcq('q5', 'Uma equipe quer usar um assistente de IA em nuvem colando trechos de configuração com chaves de acesso e dados reais de clientes para obter ajuda. Qual a orientação adequada?', 'd', [
          'Enviar tudo, desde que o assistente seja popular e muito usado por outras empresas',
          'Enviar os dados reais, pois um assistente de IA bem treinado não erra nas respostas',
          'Enviar os dados só se a pergunta for curta e a conversa for apagada em seguida pelo próprio usuário',
          'Não enviar segredos nem dados pessoais; usar dados fictícios e revisar a saída'
        ], 'Prompts podem sair da organização; minimização e revisão são essenciais. Popularidade não é controle, os modelos podem errar com confiança e o tamanho do prompt não muda a natureza do dado.'),
        mcq('q6', 'Uma proposta de FinOps tem como meta reduzir o custo por pedido em 20% e sugere desligar a criptografia e a replicação para atingir o resultado. Qual a avaliação?', 'a', [
          'A meta incentiva cortar segurança e confiabilidade; o custo deve ser otimizado sem remover controles exigidos, por exemplo com dimensionamento e desligamento do ocioso',
          'Aprovar, pois a meta de custo é sempre prioritária',
          'Aprovar, pois criptografia e replicação não impactam riscos',
          'Rejeitar qualquer meta de custo em nuvem'
        ], 'Métricas isoladas podem premiar decisões ruins; eficiência significa reduzir desperdício e preservar os requisitos. Custo não suplanta segurança, os controles tratam riscos reais e metas de custo bem desenhadas são úteis.'),
        mcq('q7', 'Um relatório de mercado afirma que "a maioria das empresas fará X em poucos anos". Como a equipe deve tratar essa previsão?', 'b', [
          'Como fato estabelecido e base única para o planejamento de orçamento e de contratação dos próximos anos da empresa',
          'Como hipótese, avaliando X pelos critérios estáveis aplicados ao próprio contexto, sem usá-la como fato',
          'Como mentira, descartando qualquer informação de relatórios',
          'Como motivo para adotar X sem piloto, para ser a primeira'
        ], 'Previsões são incertas; o critério deve ser o benefício e o risco local. Tratá-las como fato, descartar fontes por completo ou correr sem piloto são extremos sem fundamento.'),
        fill('q8', 'Antes de adotar uma novidade em escala, valide em pequeno, com critérios de sucesso e parada definidos: um ___ limitado.', `# adocao responsavel: comece por um ___ limitado e reversivel`, ['piloto', 'prova de conceito', 'poc'], 'Um piloto limitado e reversível testa a hipótese com risco baixo antes da adoção em escala.')
      ]
    },
  ]
};

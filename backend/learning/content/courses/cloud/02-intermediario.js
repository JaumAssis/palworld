// Módulo "Intermediário" do curso de Computação em Nuvem — parte A (instâncias, armazenamento, redes, balanceamento, DNS/CDN, escalabilidade, alta disponibilidade e bancos).
// Cada lição tem 8 questões (3 múltipla escolha + 1 lacuna, duas vezes). Ver ../../index.js para o formato e a validação de boot.
// Simulações didáticas em Python puro (biblioteca padrão), executadas de verdade; saídas coladas são as reais.
// Valores, preços, nomes de tipos e endereços são fictícios (faixas de documentação); nenhum dado pessoal real, segredos sempre <placeholder>,
// nenhuma marca, versão ou estatística de mercado é afirmada. LGPD só em visão geral (não substitui orientação jurídica).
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
  id: 'intermediario-cloud',
  levelKey: 'intermediate',
  order: 2,
  title: 'Computação em Nuvem Intermediário',
  subtitle: 'Instâncias, armazenamento em bloco, arquivo e objeto, redes virtuais, balanceamento, DNS e CDN, escalabilidade, alta disponibilidade e bancos gerenciados',
  accent: '#65a30d',
  lessons: [
    {
      id: 'cci-01-instancias-tipos-e-dimensionamento',
      title: 'Instâncias: tipos e dimensionamento',
      goal: 'Escolher a família e o tamanho de uma instância pela razão CPU/memória e pela medição real, entendendo instâncias com rajada e créditos.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Instância e tipo: o que você aluga',
            'Uma instância é uma máquina virtual alugada por tempo: ela vem com uma quantidade de vCPU (processador virtual, uma fatia do processador físico), de memória RAM e de capacidade de rede e de disco. O tipo de instância é o "pacote" pré-definido que combina esses números e tem um preço por hora (neste curso, sempre em U$ fictício). Você não monta a máquina peça por peça: escolhe um tipo do catálogo do provedor. A escolha importa porque define tanto o desempenho quanto a conta mensal, e o erro mais comum é escolher "o maior para garantir" sem medir nada.'
          ),
          sl(
            'Famílias e a razão CPU/memória',
            'Os tipos são agrupados em famílias pensadas para perfis de uso. Uso geral equilibra processador e memória (por exemplo, 1 vCPU para cada 4 GB). Otimizada para computação tem mais processador por GB (por exemplo, 1 vCPU para 2 GB) e serve para codificação de vídeo ou cálculos pesados. Otimizada para memória tem muita RAM por vCPU (por exemplo, 1 vCPU para 8 GB) e serve para cache em memória e bancos que mantêm muitos dados na RAM. Existem ainda famílias com disco local rápido e com aceleradores, que não trataremos aqui. A razão CPU/memória é simplesmente GB de memória dividido pelo número de vCPU: 4 vCPU e 16 GB dão razão 4. Escolher a família certa evita pagar por um recurso que sobra para conseguir o que falta. Os nomes e números deste curso são fictícios; confira o catálogo real na documentação do provedor.'
          ),
          sl(
            'Desempenho fixo x rajada com créditos',
            'Há tipos de desempenho fixo, que entregam a CPU inteira o tempo todo, e tipos com rajada (burstable). Um tipo com rajada garante só uma linha de base (por exemplo, 20% de um vCPU). Enquanto a carga fica abaixo da base, a instância acumula créditos de CPU; quando a carga passa da base, ela gasta créditos para trabalhar mais rápido. Se os créditos acabam, a CPU é estrangulada de volta à linha de base e o serviço fica lento. É ótimo para carga baixa com picos curtos (um site pequeno, um ambiente de testes) e ruim para carga alta contínua, que esgota os créditos e entrega menos do que parecia. Erro comum: ver o preço baixo e usar rajada em uma carga que fica o dia inteiro a 80%.'
          ),
          sl(
            'Dimensionar pela medição',
            'Dimensionar (right-sizing) é escolher o menor tipo que atende a carga com folga segura. O caminho é: medir o uso real de CPU e memória durante um período representativo, olhar o pico (ou um percentil alto) e não só a média, definir uma folga (headroom, por exemplo usar no máximo 70% da capacidade no pico) e só então escolher o tipo. Se a máquina fica o tempo todo em 5% de uso, está superdimensionada e você paga por ociosidade; se bate 100% e perde pedidos, está subdimensionada. Dimensionar não é decisão única: a carga muda, então reavalie periodicamente. Escalar na vertical (trocar por um tipo maior) e na horizontal (somar instâncias) já foram vistos em «Escalabilidade vertical e horizontal»; aqui o foco é acertar o tamanho de cada peça.'
          ),
          sl(
            'Simulação: escolher o tipo e gastar créditos',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. O dicionário tipos é um catálogo fictício (vCPU, GB, preço por hora). A função escolher exige que o pico caiba em 70% da capacidade e devolve o candidato mais barato. A função rajada recebe a demanda de CPU minuto a minuto: a cada minuto entram créditos iguais à linha de base, a demanda é atendida enquanto houver crédito e registramos o primeiro minuto em que a entrega ficou abaixo do pedido. O código foi executado de verdade e a saída abaixo é a real.',
            `# Catalogo FICTICIO: nome -> (vCPU, memoria em GB, preco por hora em U$ ficticio)
tipos = {
    'geral.p': (2, 8, 0.10),
    'geral.m': (4, 16, 0.20),
    'comp.m': (4, 8, 0.17),
    'mem.m': (4, 32, 0.26),
    'geral.g': (8, 32, 0.40),
}

def escolher(cpu_pico, mem_pico, folga=0.7):
    candidatos = []
    for nome, (vcpu, mem, preco) in tipos.items():
        if cpu_pico <= vcpu * folga and mem_pico <= mem * folga:
            candidatos.append((preco, nome))
    return min(candidatos) if candidatos else None

for cpu, mem in [(1.2, 5), (2.5, 5), (2.0, 18)]:
    print('pico cpu', cpu, 'mem', mem, '->', escolher(cpu, mem))

def rajada(demanda, creditos, base=0.2):
    primeiro = None
    for minuto, d in enumerate(demanda, start=1):
        creditos += base
        entregue = min(d, creditos)
        creditos -= entregue
        if entregue < d and primeiro is None:
            primeiro = minuto
    return primeiro, round(creditos, 2)

demanda = [0.1] * 5 + [0.9] * 30
print('estrangulamento no minuto, creditos finais:', rajada(demanda, 10))

# --- saída real (executado nesta máquina) ---
# pico cpu 1.2 mem 5 -> (0.1, 'geral.p')
# pico cpu 2.5 mem 5 -> (0.17, 'comp.m')
# pico cpu 2.0 mem 18 -> (0.26, 'mem.m')
# estrangulamento no minuto, creditos finais: (20, 0.0)`
          ),
          sl(
            'Lendo o resultado e armadilhas',
            'Veja o que a saída ensina. Com pico de 2,5 vCPU e 5 GB, o tipo de computação (4 vCPU, 8 GB) foi o mais barato que cabe; com 2 vCPU e 18 GB, só o tipo de memória atende. Na rajada, os créditos iniciais (10) duraram só até o minuto 20, depois a CPU foi estrangulada. Armadilhas: a memória não "estoura" como a CPU, ela simplesmente acaba e o sistema falha; rede e disco também têm limites que variam por tipo; e a instância ligada custa por hora mesmo ociosa. Sobre dados: nomes de máquina e etiquetas de custo não devem carregar dados pessoais.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um serviço mantém em memória um conjunto de dados de cerca de 28 GB e usa pouca CPU (menos de 1 vCPU). Qual família tende a ser a mais adequada?', 'b', [
          'Otimizada para computação, que oferece mais vCPU por GB de memória e atende melhor cargas limitadas por processador',
          'Otimizada para memória, com muitos GB por vCPU',
          'Uso geral com o maior número de vCPU do catálogo',
          'Instância com rajada'
        ], 'O gargalo é a memória, não a CPU: a família de memória entrega muita RAM por vCPU e evita pagar processador que sobra. A de computação inverte a proporção, a de uso geral grande paga CPU desnecessária e a rajada não resolve a falta de RAM.'),
        mcq('q2', 'Uma instância com rajada tem linha de base de 20% de um vCPU e recebe carga constante de 80% durante horas. O que acontece depois que os créditos acabam?', 'd', [
          'A instância continua entregando 80% porque o provedor reabastece os créditos automaticamente quando há carga',
          'O provedor troca a instância por um tipo de desempenho fixo e cobra a diferença',
          'A memória aumenta para compensar a falta de CPU e manter o tempo de resposta',
          'A CPU volta à linha de base e o serviço desacelera'
        ], 'Créditos são gastos quando a carga passa da base e só se acumulam abaixo dela; com 80% contínuos eles esgotam e a entrega cai para a base. Nada reabastece sozinho, o provedor não troca o tipo e a memória não compensa CPU.'),
        mcq('q3', 'A medição mostra pico de 1,2 vCPU e 5 GB de memória. A regra da equipe é usar no máximo 70% da capacidade no pico. Qual das opções atende pagando menos? (A: 2 vCPU e 8 GB a U$ 0,10/h; B: 4 vCPU e 16 GB a U$ 0,20/h; C: 8 vCPU e 32 GB a U$ 0,40/h)', 'b', [
          'B, porque dobra a capacidade e deixa margem para crescer',
          'A, pois 70% de 2 vCPU é 1,4 e 70% de 8 GB é 5,6, e o pico (1,2 vCPU e 5 GB) cabe nesses limites',
          'C, porque o maior tipo elimina o risco de lentidão',
          'Nenhuma, pois pico acima de 1 vCPU exige dois servidores'
        ], 'Folga de 70% em A dá 1,4 vCPU e 5,6 GB, e o pico (1,2 e 5) cabe, pelo menor preço. B e C também atendem, mas pagam capacidade ociosa; um servidor com mais de 1 vCPU é perfeitamente possível.'),
        fill('q4', 'Uma instância tem 4 vCPU e 16 GB de memória. Complete para obter a razão memória/CPU (GB por vCPU).', `memoria_gb = 16
vcpu = 4
razao = memoria_gb / ___
print(razao)`, ['vcpu', '4'], 'A razão é a memória dividida pelo número de vCPU: 16 / 4 = 4 GB por vCPU, típico de uso geral.'),
        mcq('q5', 'Antes de trocar o tipo de uma instância que parece lenta, qual é o melhor primeiro passo?', 'a', [
          'Medir CPU e memória por um período representativo e olhar o pico',
          'Contratar o próximo tipo maior para ter certeza de que sobra capacidade e o problema some',
          'Reiniciar a instância e confiar na primeira impressão',
          'Comparar o preço por hora dos tipos do catálogo e escolher o mais barato que pareça servir'
        ], 'Sem medição não se sabe se o gargalo é CPU, memória, disco ou rede; o pico mostra o que dimensionar. Subir o tipo às cegas aumenta o custo sem garantia, e reiniciar ou olhar só preço não revelam a causa.'),
        mcq('q6', 'Qual é a consequência principal de superdimensionar uma instância (por exemplo, uso médio de 5% da CPU o mês todo)?', 'a', [
          'Paga-se por capacidade que fica ociosa',
          'O sistema operacional fica mais lento porque há memória em excesso para gerenciar',
          'O provedor cobra uma multa fixa por tipo subutilizado no fim do mês',
          'A instância perde a garantia de disponibilidade da zona onde está'
        ], 'Tipos maiores custam mais por hora e, com 5% de uso, o excesso não vira desempenho. Não há multa por subutilização nem perda de garantia, e memória sobrando não deixa o sistema lento.'),
        mcq('q7', 'Em um tipo com rajada, em que situação a instância acumula créditos de CPU?', 'd', [
          'Quando a carga fica acima da linha de base por muitos minutos seguidos',
          'Quando a instância está desligada',
          'Quando a memória usada passa de 50% da capacidade',
          'Quando a carga fica abaixo da linha de base'
        ], 'Créditos nascem da diferença entre a base e o uso: abaixo da base sobram, acima da base são gastos. Instância desligada não executa nada e a memória não entra nessa conta.'),
        fill('q8', 'Com 4 vCPU e folga de 70% no pico, quantos vCPU de uso o pico pode ter no máximo? Complete o fator.', `capacidade_util = 4 * ___
print(capacidade_util)`, ['0.7', '0,7', '0.70'], 'A capacidade útil é a capacidade total vezes a fração permitida no pico: 4 x 0,7 = 2,8 vCPU.')
      ]
    },
    {
      id: 'cci-02-hipervisores-e-isolamento-de-recursos',
      title: 'Hipervisores e isolamento de recursos',
      goal: 'Entender como o hipervisor reparte CPU entre máquinas virtuais, o que é supercomprometimento e vizinho barulhento e como reserva e limite protegem cargas.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O hipervisor reparte o servidor físico',
            'Em «Servidores virtuais: CPU, memória e disco» você viu que o hipervisor é o programa que divide um servidor físico em várias máquinas virtuais (VMs). Aqui olhamos o que acontece com os recursos. O processador físico tem um número fixo de núcleos; cada VM recebe vCPU, que na prática são fatias de tempo desses núcleos. A memória costuma ser alocada de forma mais rígida: um bloco de RAM é separado para cada VM. A CPU é compartilhada no tempo: se todas as VMs querem trabalhar ao mesmo tempo e não há núcleos suficientes, o hipervisor precisa decidir quem espera.'
          ),
          sl(
            'Supercomprometimento (overcommit)',
            'Supercomprometimento é prometer mais vCPU do que existe em núcleos físicos. Exemplo: um servidor com 4 núcleos hospeda 4 VMs de 2 vCPU, ou seja, 8 vCPU prometidos (razão 2:1). Funciona porque a maioria das VMs fica ociosa boa parte do tempo, e isso reduz o custo por VM. O risco aparece quando muitas pedem CPU juntas: a soma da demanda passa dos 4 núcleos e todas desaceleram. Quanto maior a razão de supercomprometimento, maior o risco, e cada provedor escolhe uma política diferente por tipo de instância (instâncias com rajada tendem a ser mais comprimidas que as de desempenho fixo; confira a documentação).'
          ),
          sl(
            'Vizinho barulhento',
            'Vizinho barulhento (noisy neighbor) é uma VM que consome tanta CPU, disco ou rede que prejudica as outras no mesmo servidor físico. Sintomas: sua instância fica lenta sem que a sua carga tenha mudado, com picos de latência em horários irregulares. Em CPU, uma métrica típica é o tempo de "roubo" (steal), em que a sua VM queria rodar e o hipervisor deu o núcleo a outra. Medidas: usar tipos de desempenho fixo ou dedicado para cargas críticas, monitorar a métrica de roubo e, se persistir, trocar de instância (que pode cair em outro servidor físico).'
          ),
          sl(
            'Reserva x limite',
            'Duas configurações controlam a divisão. Reserva (garantia) é o mínimo que a VM sempre recebe se pedir: protege uma carga importante. Limite (teto) é o máximo que a VM pode usar, mesmo que haja núcleo livre: contém uma VM que poderia monopolizar. Reserva não é gratuita: o que está reservado não pode ser dado a outros, reduzindo quantas VMs cabem no servidor. Limite muito baixo causa lentidão artificial mesmo com o servidor ocioso. Erro comum: confundir os dois, achando que o limite garante desempenho; ele só impede de passar de um valor.'
          ),
          sl(
            'Simulação: quatro VMs em quatro núcleos',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A função repartir distribui os núcleos: primeiro cobre as reservas, depois divide o que sobrou em partes iguais entre quem ainda quer mais, respeitando o limite de cada VM. Quatro VMs de 2 vCPU rodam em 4 núcleos. Veja o cenário calmo, o cenário com vizinho barulhento (a) e as duas defesas. A saída abaixo é a real da execução.',
            `def repartir(cores, vms, demanda):
    # vms: nome -> (reserva, limite) em nucleos fisicos
    aloc = {n: min(demanda[n], r) for n, (r, l) in vms.items()}
    livre = cores - sum(aloc.values())
    while livre > 1e-9:
        pedem = [n for n, (r, l) in vms.items() if aloc[n] < min(demanda[n], l) - 1e-9]
        if not pedem:
            break
        parte = livre / len(pedem)
        for n in pedem:
            extra = min(parte, min(demanda[n], vms[n][1]) - aloc[n])
            aloc[n] += extra
            livre -= extra
    return aloc

def relatorio(titulo, vms, demanda):
    aloc = repartir(4, vms, demanda)
    print(titulo)
    for n in vms:
        print('  ', n, 'pede', demanda[n], 'recebe', round(aloc[n], 2), '(', round(100 * aloc[n] / demanda[n]), '% )')

# 4 nucleos fisicos, 4 VMs de 2 vCPU cada = 8 vCPU (supercomprometimento 2:1)
livres = {n: (0, 2) for n in 'abcd'}
calmo = {'a': 0.5, 'b': 0.5, 'c': 0.5, 'd': 0.5}
barulhento = {'a': 2.0, 'b': 1.2, 'c': 1.2, 'd': 1.2}
relatorio('calmo, sem reserva', livres, calmo)
relatorio('vizinho barulhento (a), sem reserva', livres, barulhento)
com_reserva = dict(livres); com_reserva['b'] = (1.2, 2)
relatorio('vizinho barulhento, b com reserva 1.2', com_reserva, barulhento)
com_limite = dict(livres); com_limite['a'] = (0, 0.8)
relatorio('vizinho barulhento, a com limite 0.8', com_limite, barulhento)

# --- saída real (executado nesta máquina) ---
# calmo, sem reserva
#    a pede 0.5 recebe 0.5 ( 100 % )
#    b pede 0.5 recebe 0.5 ( 100 % )
#    c pede 0.5 recebe 0.5 ( 100 % )
#    d pede 0.5 recebe 0.5 ( 100 % )
# vizinho barulhento (a), sem reserva
#    a pede 2.0 recebe 1.0 ( 50 % )
#    b pede 1.2 recebe 1.0 ( 83 % )
#    c pede 1.2 recebe 1.0 ( 83 % )
#    d pede 1.2 recebe 1.0 ( 83 % )
# vizinho barulhento, b com reserva 1.2
#    a pede 2.0 recebe 0.93 ( 47 % )
#    b pede 1.2 recebe 1.2 ( 100 % )
#    c pede 1.2 recebe 0.93 ( 78 % )
#    d pede 1.2 recebe 0.93 ( 78 % )
# vizinho barulhento, a com limite 0.8
#    a pede 2.0 recebe 0.8 ( 40 % )
#    b pede 1.2 recebe 1.07 ( 89 % )
#    c pede 1.2 recebe 1.07 ( 89 % )
#    d pede 1.2 recebe 1.07 ( 89 % )`
          ),
          sl(
            'O que a saída mostra',
            'No cenário calmo, todas recebem 100% do que pedem: o supercomprometimento é invisível. Com a VM a pedindo 2,0 núcleos, todas passam a receber 1,0 e as VMs que pediam 1,2 ficam com 83%. Com reserva de 1,2 para b, ela recebe 100% e as demais dividem o resto. Com limite de 0,8 em a, as outras sobem para 89%. A reserva protege a VM importante; o limite contém a barulhenta. Em ambientes reais, a decisão entre elas depende de custo e criticidade, e vale lembrar de pedir ao provedor apenas dados de métricas, nunca de registrar dados pessoais em logs de diagnóstico.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um servidor físico de 4 núcleos hospeda 6 VMs de 2 vCPU cada. Qual é a razão de supercomprometimento de CPU?', 'a', [
          '3:1, pois são 12 vCPU prometidos (6 VMs x 2) para apenas 4 núcleos físicos',
          '1,5:1, pois são 6 VMs para 4 núcleos',
          '2:1, pois cada VM tem 2 vCPU',
          '12:1, pois cada núcleo é dividido por todas as VMs'
        ], 'A razão compara vCPU prometidos com núcleos: 6 x 2 = 12 vCPU para 4 núcleos, ou 3:1. Contar VMs, usar só os vCPU de uma VM ou multiplicar pelos 12 vCPU de novo não representam essa razão.'),
        mcq('q2', 'Sua instância ficou lenta em horários irregulares, a sua carga não mudou e a métrica de tempo de roubo (steal) subiu. Qual é a explicação mais provável?', 'a', [
          'Uma VM vizinha está disputando o mesmo processador físico',
          'O disco da sua instância está cheio e bloqueando a CPU',
          'O balanceador está enviando pedidos demais para uma zona que não é a da instância',
          'A chave de criptografia do volume expirou'
        ], 'Roubo mede o tempo em que sua VM queria CPU e o hipervisor deu o núcleo a outra: assinatura do vizinho barulhento. Disco cheio, balanceador ou chave expirada têm sintomas e métricas diferentes.'),
        mcq('q3', 'Qual é a função de definir um limite (teto) de CPU para uma VM?', 'c', [
          'Garantir que ela receba esse valor de CPU, mesmo quando há disputa no servidor',
          'Aumentar o número de núcleos físicos disponíveis no servidor hospedeiro',
          'Impedir que ela passe do valor definido',
          'Reservar memória adicional exclusiva para essa máquina virtual'
        ], 'Limite é um máximo: contém o consumo. Garantir um mínimo é papel da reserva; o limite não cria núcleos nem reserva memória.'),
        fill('q4', 'Complete com o termo que descreve prometer mais vCPU do que núcleos físicos existem (razão maior que 1:1).', `vcpu_prometidos = 8
nucleos = 4
razao = vcpu_prometidos / nucleos   # isso se chama ___ de CPU`, ['supercomprometimento', 'overcommit', 'sobrecomprometimento'], 'Prometer mais vCPU do que núcleos é supercomprometimento (overcommit): aqui a razão é 2:1.'),
        mcq('q5', 'Uma VM de banco de dados é crítica e não pode desacelerar quando outras disputam CPU. Qual configuração é mais adequada?', 'd', [
          'Limite baixo de CPU, para que ela não atrapalhe os outros vizinhos do servidor',
          'Aumentar o supercomprometimento',
          'Reduzir a memória da VM para liberar núcleos físicos para ela',
          'Reserva de CPU, para garantir um mínimo mesmo sob disputa'
        ], 'A reserva assegura o mínimo mesmo quando todos pedem CPU. Limite baixo só a deixaria mais lenta, mais supercomprometimento agrava a disputa e a memória não libera núcleos.'),
        mcq('q6', 'Qual é o custo de usar reservas generosas de CPU em vários servidores?', 'c', [
          'Todas as VMs passam a usar menos memória',
          'As VMs deixam de poder usar CPU acima da reserva',
          'Menos VMs cabem em cada servidor, pois o que está reservado não pode ser dado a nenhuma outra VM',
          'O hipervisor deixa de isolar as VMs entre si'
        ], 'Reserva retira capacidade do conjunto compartilhado, reduzindo a densidade de VMs por servidor e elevando o custo. Ela não afeta o uso de memória nem proíbe usar acima da reserva, e o isolamento continua.'),
        mcq('q7', 'Na distribuição de 4 núcleos entre 4 VMs onde uma pede 2,0 e as outras três pedem 1,2 cada, sem reserva nem limite, o que acontece?', 'b', [
          'A VM de 2,0 recebe 2,0 núcleos e as outras três dividem os 2,0 restantes entre si, sem nenhuma reserva',
          'Todas passam a receber 1,0 núcleo, e as três menores ficam abaixo do que pedem',
          'As três VMs de 1,2 recebem 1,2 e a de 2,0 fica só com 0,4',
          'Nenhuma recebe nada até a demanda cair'
        ], 'Com 4 núcleos para 5,6 de demanda, a divisão igualitária dá 1,0 a cada: a maior perde metade e as menores perdem 17%. Os outros resultados exigiriam reserva, prioridade ou uma paralisação que o hipervisor não faz.'),
        fill('q8', 'Para uma VM nunca passar de 0,8 núcleo, mesmo com o servidor ocioso, qual configuração usar? Complete com a palavra.', `config = {"vm": "a", "___": 0.8}   # teto de uso de CPU`, ['limite', 'limit', 'teto'], 'O limite (teto) define o máximo de CPU que a VM pode usar, independentemente de haver núcleos livres.')
      ]
    },
    {
      id: 'cci-03-armazenamento-em-bloco-iops-vazao-e-latencia',
      title: 'Armazenamento em bloco: IOPS, vazão e latência',
      goal: 'Distinguir IOPS, vazão e latência, calcular como o tamanho do bloco muda o gargalo e escolher volumes provisionados.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Três medidas de desempenho de disco',
            'Em «Armazenamento em bloco: discos de servidores» você viu que o armazenamento em bloco funciona como um disco ligado à instância. Para falar do desempenho dele há três medidas. IOPS (operações de entrada e saída por segundo) conta quantas leituras ou gravações o disco atende por segundo. Vazão (throughput) é a quantidade de dados movida por segundo, em MiB/s. Latência é o tempo que cada operação leva, em milissegundos. São medidas diferentes: um disco pode ter muitos IOPS e baixa vazão (muitas operações minúsculas) ou o contrário.'
          ),
          sl(
            'O tamanho do bloco liga as três',
            'Cada operação move um bloco de certo tamanho. A relação é: vazão = IOPS x tamanho do bloco. Com blocos de 4 KiB, mil IOPS movem só cerca de 4 MiB/s; com blocos de 1 MiB, os mesmos mil IOPS moveriam 1000 MiB/s. Por isso um banco que faz leituras pequenas e aleatórias se preocupa com IOPS, e uma cópia de arquivos grandes se preocupa com vazão. O erro comum é olhar só um número do catálogo ("tem 3000 IOPS") sem perguntar qual o tamanho do bloco e qual o teto de vazão.'
          ),
          sl(
            'Volumes provisionados e tetos',
            'Em muitos serviços de bloco você contrata um volume com IOPS e vazão máximos (provisionados) ou que crescem com o tamanho. Os dois tetos valem ao mesmo tempo: o desempenho real é o menor entre os IOPS máximos e o que a vazão máxima permite com aquele bloco (vazão máxima dividida pelo tamanho do bloco). Provisionar mais IOPS custa mais, então a pergunta certa é: qual é o meu padrão de acesso (tamanho de bloco, leitura ou gravação, sequencial ou aleatório) e qual teto me limita primeiro? Além disso, a instância também tem um limite de disco por tipo: um volume rápido ligado a uma instância pequena não rende o que promete.'
          ),
          sl(
            'Latência e profundidade de fila',
            'Latência é o tempo de uma operação. Para manter muitos IOPS com latência de 2 ms, a aplicação precisa ter várias operações em andamento ao mesmo tempo: operações em andamento = IOPS x latência em segundos (a lei de Little, uma relação básica de filas). Com 3000 IOPS e 2 ms, são 6 operações simultâneas. Se a aplicação só faz uma operação por vez, o máximo é 1 / 0,002 = 500 IOPS, por mais que o volume permita. Erro comum: contratar IOPS demais para uma aplicação que não gera paralelismo suficiente. E latência alta costuma vir de fila longa, ou seja, de saturação do teto.'
          ),
          sl(
            'Cálculo: o gargalo muda com o bloco',
            'Cálculo em Python puro com um volume fictício de 3000 IOPS e 125 MiB/s. A função desempenho aplica o menor dos dois tetos e devolve IOPS, vazão, fila e qual limite apertou. Rodamos blocos de 4 KiB, 64 KiB e 1024 KiB, o tempo para ler 10 GiB sequencialmente e um caso de banco de dados que precisa de 5000 IOPS. A saída é a real da execução.',
            `def desempenho(iops_max, vazao_max_mib, bloco_kib, latencia_ms):
    por_vazao = vazao_max_mib * 1024 / bloco_kib   # IOPS que a vazao permite
    iops = min(iops_max, por_vazao)
    vazao = iops * bloco_kib / 1024                # MiB/s efetivos
    fila = iops * latencia_ms / 1000               # operacoes em andamento (lei de Little)
    return iops, vazao, fila, 'IOPS' if iops_max <= por_vazao else 'vazao'

# volume FICTICIO: 3000 IOPS e 125 MiB/s
for bloco in (4, 64, 1024):
    iops, vazao, fila, teto = desempenho(3000, 125, bloco, 2)
    print('bloco', bloco, 'KiB -> IOPS', round(iops), '| MiB/s', round(vazao, 1), '| fila', round(fila, 1), '| limite:', teto)

# copiar 10 GiB em leitura sequencial com blocos grandes
iops, vazao, _, _ = desempenho(3000, 125, 1024, 2)
print('10 GiB em', round(10 * 1024 / vazao), 's')
# banco com 8 KiB por operacao precisando de 5000 IOPS
iops, vazao, _, teto = desempenho(3000, 125, 8, 2)
print('8 KiB, volume de 3000 IOPS entrega', round(iops), 'IOPS; faltam', 5000 - round(iops))

# --- saída real (executado nesta máquina) ---
# bloco 4 KiB -> IOPS 3000 | MiB/s 11.7 | fila 6.0 | limite: IOPS
# bloco 64 KiB -> IOPS 2000 | MiB/s 125.0 | fila 4.0 | limite: vazao
# bloco 1024 KiB -> IOPS 125 | MiB/s 125.0 | fila 0.2 | limite: vazao
# 10 GiB em 82 s
# 8 KiB, volume de 3000 IOPS entrega 3000 IOPS; faltam 2000`
          ),
          sl(
            'Interpretação e escolha',
            'Com blocos de 4 KiB o limite é IOPS (3000, só 11,7 MiB/s); com 64 KiB o teto de vazão já aperta (2000 IOPS, 125 MiB/s); com 1 MiB sobram 125 IOPS e a vazão é o que manda. Copiar 10 GiB leva cerca de 82 s. Para o banco de 8 KiB, o volume entrega 3000 IOPS e faltam 2000: a solução é provisionar mais IOPS, não mais vazão. Regra prática: descubra o tamanho de bloco da carga, calcule qual teto aperta e só então compre o que falta. Dados em volumes continuam sendo seus: ative a criptografia em repouso e defina backup (snapshot), temas das próximas lições.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um disco atende 2000 operações por segundo, cada uma de 8 KiB. Qual é a vazão aproximada?', 'a', [
          'Cerca de 15,6 MiB/s (2000 x 8 KiB)',
          'Cerca de 2000 MiB/s, pois cada operação equivale a 1 MiB de dados',
          'Cerca de 250 MiB/s, dividindo os 2000 IOPS pelos 8 KiB',
          'Cerca de 16 MiB por operação, multiplicando os 2000 por 8 KiB'
        ], 'Vazão é IOPS vezes o tamanho do bloco: 2000 x 8 KiB = 16000 KiB/s, ou cerca de 15,6 MiB/s. As outras contas ignoram a unidade ou dividem em vez de multiplicar.'),
        mcq('q2', 'Um volume permite 3000 IOPS e 125 MiB/s. Com blocos de 1 MiB, qual limite aperta primeiro?', 'd', [
          'Os IOPS, porque 3000 operações de 1 MiB por segundo seriam possíveis e o volume as entregaria, sem limite adicional algum',
          'Nenhum, pois blocos grandes não sofrem limite',
          'A latência, que fixa o volume em 3000 IOPS',
          'A vazão: 125 MiB/s permitem só 125 operações de 1 MiB por segundo'
        ], 'Cada operação move 1 MiB, então 125 MiB/s limitam a 125 IOPS, bem abaixo de 3000. Blocos grandes sofrem o teto de vazão, e a latência não define o teto contratado.'),
        mcq('q3', 'Uma aplicação faz uma única operação de disco por vez, e cada operação leva 2 ms. Qual é o máximo de IOPS que ela consegue gerar, mesmo com um volume de 10000 IOPS?', 'a', [
          '500 IOPS, pois só há 1 operação a cada 2 ms',
          '10000 IOPS, porque o volume define o desempenho da aplicação e basta contratá-lo',
          '2000 IOPS, pois a latência é 2 ms',
          '5 IOPS, pois 10000 / 2000'
        ], 'Sem paralelismo, o ritmo é 1 / 0,002 s = 500 operações por segundo; o volume só limita por cima. 2000 e 5 vêm de contas sem sentido físico.'),
        fill('q4', 'Complete a fórmula que relaciona vazão (MiB/s), IOPS e o tamanho do bloco em MiB.', `iops = 1000
bloco_mib = 0.004
vazao = iops * ___
print(vazao)`, ['bloco_mib', '0.004'], 'A vazão é IOPS vezes o tamanho do bloco: 1000 x 0,004 MiB = 4 MiB/s.'),
        mcq('q5', 'Um banco de dados faz muitas leituras aleatórias de 8 KiB e precisa de 5000 IOPS, mas o volume entrega 3000. O que provisionar?', 'd', [
          'Mais vazão máxima, pois 8 KiB é um bloco grande',
          'Uma instância com mais memória RAM',
          'Nada, pois a vazão de 125 MiB/s já basta',
          'Mais IOPS, pois a carga é de operações pequenas (8 KiB) e o limite que aperta é o de IOPS, não o de vazão'
        ], 'Com 8 KiB, 5000 IOPS são só cerca de 39 MiB/s: a vazão atual dá conta, e o que falta são IOPS. Vazão extra não ajuda, e memória ou conformar-se não resolvem o limite do volume.'),
        mcq('q6', 'Qual é a relação entre latência, IOPS e operações simultâneas?', 'c', [
          'IOPS = latência x tamanho do bloco, em operações por segundo',
          'Latência = vazão / IOPS',
          'Operações em andamento = IOPS x latência em segundos',
          'Operações simultâneas = vazão x latência x 1000'
        ], 'Pela lei de Little, o número de operações em andamento é a taxa de chegada (IOPS) vezes o tempo de cada uma. As outras combinações misturam grandezas que não se relacionam assim.'),
        mcq('q7', 'Por que olhar apenas "o volume tem 3000 IOPS" é insuficiente para escolher um disco?', 'b', [
          'Porque IOPS só vale para armazenamento de objetos e não para discos em bloco',
          'Porque bloco e teto de vazão podem limitar antes',
          'Porque o provedor nunca entrega os IOPS anunciados',
          'Porque IOPS e latência são a mesma medida com nomes distintos'
        ], 'Com blocos grandes, a vazão máxima limita antes: 125 MiB/s com blocos de 1 MiB dão 125 IOPS. IOPS se aplica a bloco, o enunciado do provedor define o teto e latência é outra medida.'),
        fill('q8', 'Complete: o desempenho efetivo em IOPS é o menor entre o teto de IOPS e o que a vazão permite (função que escolhe o menor valor).', `por_vazao = 125 * 1024 / 64
iops = ___(3000, por_vazao)
print(iops)`, ['min'], 'min escolhe o menor dos dois tetos: com blocos de 64 KiB a vazão permite 2000 IOPS, menos que os 3000 provisionados.')
      ]
    },
    {
      id: 'cci-04-sistemas-de-arquivos-na-nuvem',
      title: 'Sistemas de arquivos na nuvem',
      goal: 'Entender o armazenamento de arquivos compartilhado por protocolo, o papel do bloqueio e o equilíbrio entre desempenho e custo.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é um sistema de arquivos compartilhado',
            'Um sistema de arquivos em nuvem é uma pasta de rede gerenciada: várias instâncias montam a mesma árvore de diretórios ao mesmo tempo, como se fosse um disco comum, mas o conteúdo mora no serviço. Ele se diferencia do bloco (um disco por instância) e do objeto (arquivos acessados por chamadas de API, sem montar). A conversa acontece por um protocolo de arquivos de rede, uma linguagem padrão para abrir, ler, escrever e bloquear arquivos remotos; existem protocolos mais comuns em Linux e outros em Windows, e o serviço escolhido dita qual usar (confira na documentação do provedor). Quando usar: conteúdo compartilhado por várias máquinas, como mídia de um site, diretórios pessoais ou dados de uma aplicação antiga que exige pasta.'
          ),
          sl(
            'Como funciona: cada operação é uma ida à rede',
            'Ao contrário de um disco local, cada operação do sistema de arquivos (abrir, listar, ler um trecho) vira uma conversa pela rede. Duas consequências. Primeira: a latência por operação é maior que a de um disco local, então milhares de arquivos pequenos ficam lentos (cada um paga a ida e volta), enquanto poucos arquivos grandes aproveitam bem a vazão. Segunda: o desempenho costuma ter modos ou classes (por exemplo, um padrão e outro de alto desempenho) e, em alguns serviços, a vazão cresce com a quantidade de dados armazenada. O erro comum é migrar uma aplicação que abre 50 mil arquivinhos por pedido e estranhar a lentidão.'
          ),
          sl(
            'Bloqueio: dois escritores no mesmo arquivo',
            'Quando duas máquinas leem, alteram e gravam o mesmo arquivo, sem coordenação, uma pode sobrescrever o trabalho da outra: a atualização perdida. Exemplo: um contador vale 10; A e B leem 10; A grava 11; B grava 11 e o incremento de A some. A defesa é o bloqueio (lock): quem vai escrever pede a trava; enquanto ela estiver com A, B espera. Há bloqueio do arquivo inteiro ou de trechos, e o protocolo precisa suportar. Atenção: se quem tem a trava cai, ela precisa expirar ou ser liberada, senão trava a todos. Quando possível, evite o problema com design: cada instância escreve em seu próprio arquivo ou use um banco para o que é concorrente.'
          ),
          sl(
            'Desempenho x custo',
            'O preço de um sistema de arquivos costuma depender do volume armazenado e do modo de desempenho. O modo mais rápido custa mais por GB e tem menor latência por operação e maior vazão; o padrão custa menos e basta para a maioria das cargas. Como decidir: medir a carga (muitos arquivos pequenos ou poucos grandes, quantas máquinas ao mesmo tempo) e comparar o tempo e o custo mensal; mover arquivos frios para uma classe barata do próprio serviço, ou para objetos, reduz a conta. Controle de acesso: o compartilhamento deve aceitar só as instâncias autorizadas (regras de rede e permissões por usuário e grupo) e ter criptografia em repouso ligada.'
          ),
          sl(
            'Comparação executada',
            'Simulação didática em Python puro, com valores fictícios. A primeira parte reproduz a atualização perdida sem bloqueio e depois com uma trava simples. A segunda compara dois modos: padrão (U$ 0,30 por GB/mês, 5 ms por operação, 100 MiB/s) e máximo (U$ 0,60, 1 ms, 400 MiB/s), medindo o tempo de ler 20000 arquivos de 50 KiB e 1 arquivo de 2 GiB e o custo de 500 GB. A saída abaixo é a real.',
            `# 1) Atualizacao perdida: dois clientes leem-alteram-gravam o mesmo contador
arquivo = {'contador': 10}
a = arquivo['contador']          # cliente A le 10
b = arquivo['contador']          # cliente B le 10
arquivo['contador'] = a + 1      # A grava 11
arquivo['contador'] = b + 1      # B grava 11 (o +1 de A se perdeu)
print('sem bloqueio:', arquivo['contador'])

class Trava:
    def __init__(self): self.dono = None
    def pegar(self, quem):
        if self.dono is None:
            self.dono = quem
            return True
        return False
    def soltar(self, quem):
        if self.dono == quem: self.dono = None

arquivo = {'contador': 10}
trava = Trava()
ok_a = trava.pegar('A'); a = arquivo['contador']
ok_b = trava.pegar('B')          # B nao consegue: precisa esperar
arquivo['contador'] = a + 1; trava.soltar('A')
ok_b = trava.pegar('B'); b = arquivo['contador']
arquivo['contador'] = b + 1; trava.soltar('B')
print('com bloqueio:', arquivo['contador'])

# 2) Desempenho x custo (valores FICTICIOS)
modos = {'padrao': (0.30, 5, 100), 'maximo': (0.60, 1, 400)}  # U$/GB-mes, ms por operacao, MiB/s
def tempo(modo, n_arquivos, mib_total):
    _, lat_ms, vazao = modos[modo]
    return n_arquivos * lat_ms / 1000 + mib_total / vazao

for modo in modos:
    pequenos = tempo(modo, 20000, 20000 * 0.05)    # 20000 arquivos de 50 KiB
    grande = tempo(modo, 1, 2048)                  # 1 arquivo de 2 GiB
    custo = 500 * modos[modo][0]
    print(modo, '| 20000 pequenos:', round(pequenos, 1), 's | 1 grande:', round(grande, 1), 's | 500 GB/mes: U$', custo)

# --- saída real (executado nesta máquina) ---
# sem bloqueio: 11
# com bloqueio: 12
# padrao | 20000 pequenos: 110.0 s | 1 grande: 20.5 s | 500 GB/mes: U$ 150.0
# maximo | 20000 pequenos: 22.5 s | 1 grande: 5.1 s | 500 GB/mes: U$ 300.0`
          ),
          sl(
            'O que concluir',
            'Sem bloqueio o contador terminou em 11 (perdeu um incremento); com bloqueio terminou em 12. Quanto ao desempenho, 20000 arquivos pequenos levaram 110 s no modo padrão e 22,5 s no máximo, e o arquivo grande foi de 20,5 s para 5,1 s, ao dobro do custo. Isso mostra que o gargalo dos arquivos pequenos é a latência por operação, e que pagar o modo rápido só compensa se o tempo importar. Alternativa barata para muitos arquivos pequenos: agrupar em poucos arquivos maiores ou guardar como objetos. E lembre: nomes de arquivos podem conter dados pessoais, então trate-os como dados e controle quem lista a pasta.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a principal diferença entre um sistema de arquivos compartilhado e um volume de armazenamento em bloco?', 'a', [
          'A pasta de rede serve a várias instâncias ao mesmo tempo; o volume costuma servir a uma',
          'O volume em bloco só pode ser acessado por chamadas de API, sem montar, e o sistema de arquivos é montado como disco local por uma única instância',
          'O sistema de arquivos não usa a rede',
          'Os dois são idênticos, só mudando o nome'
        ], 'A pasta de rede é feita para compartilhar entre várias máquinas, enquanto o volume é um disco ligado a uma instância. Acesso por API sem montar descreve objetos, e o sistema de arquivos depende da rede.'),
        mcq('q2', 'Uma aplicação abre 50 mil arquivos pequenos a cada pedido e ficou lenta ao migrar para um sistema de arquivos em nuvem. Qual é a causa mais provável?', 'd', [
          'A falta de criptografia em trânsito',
          'O excesso de vazão contratada',
          'O fato de o serviço usar um protocolo de arquivos',
          'A latência de rede de cada operação, multiplicada pelo número de arquivos abertos por pedido'
        ], 'Cada abertura é uma ida e volta pela rede; com 50 mil operações, a latência soma. Criptografia não explica a lentidão, vazão excessiva não existe como problema e o protocolo de arquivos é o que se esperava.'),
        mcq('q3', 'Dois servidores leem o mesmo contador (10), cada um soma 1 e grava, sem bloqueio. Qual é o valor final mais provável?', 'c', [
          '12, porque o sistema de arquivos soma os dois incrementos sozinho, sem precisar de bloqueio',
          '10, porque nada é gravado',
          '11, porque o segundo sobrescreve o primeiro e um incremento se perde',
          '20, porque cada servidor duplica o valor'
        ], 'Ambos leram 10 e gravaram 11: a atualização de um se perde. Só um bloqueio (ou design que evite a concorrência) leva a 12; o sistema de arquivos não soma por conta própria.'),
        fill('q4', 'Complete com o nome do mecanismo em que quem vai escrever pede exclusividade, e os outros esperam.', `if trava.pegar("A"):   # bloqueio (___) do arquivo
    gravar()`, ['lock', 'trava', 'bloqueio'], 'O bloqueio (lock, ou trava) dá exclusividade a quem escreve e faz os demais esperarem, evitando a atualização perdida.'),
        mcq('q5', 'Quando o modo de desempenho mais caro de um sistema de arquivos compensa?', 'a', [
          'Quando o tempo importa mais que o custo por GB',
          'Quando houver mais de uma instância montando a mesma pasta compartilhada',
          'Quando os arquivos raramente são lidos pela aplicação',
          'Quando se quer só aumentar o espaço disponível na pasta'
        ], 'O modo rápido troca custo por tempo: só vale se o tempo importar para o negócio. Número de instâncias, arquivos pouco lidos e espaço extra não pedem desempenho maior.'),
        mcq('q6', 'Qual cuidado de segurança se aplica a um compartilhamento de arquivos em nuvem?', 'c', [
          'Deixá-lo aberto à internet para que os colegas de qualquer lugar acessem sem configurar rede nenhuma',
          'Guardar a senha no script de montagem',
          'Restringir quem acessa (instâncias e identidades) e ligar a criptografia em repouso',
          'Desligar os registros de acesso para economizar'
        ], 'O acesso deve ser limitado por regras de rede e permissões, com criptografia ligada. Abrir à internet, senha em script e desligar registros são erros clássicos de configuração.'),
        mcq('q7', 'Para uma carga de 20000 arquivos de 50 KiB, qual estratégia reduz melhor o tempo sem pagar o modo caro?', 'a', [
          'Agrupar os arquivinhos em poucos arquivos maiores, reduzindo o número de operações de rede',
          'Aumentar o tamanho do disco local da instância cliente',
          'Trocar a senha do compartilhamento a cada acesso',
          'Montar a mesma pasta duas vezes na instância'
        ], 'Menos operações significam menos latência acumulada. Disco maior no cliente, trocar senha e montar duas vezes não mudam o número de idas à rede.'),
        fill('q8', 'Em uma simulação, o tempo é o número de arquivos vezes a latência por operação mais os dados divididos pela vazão. Complete com a variável que multiplica o número de arquivos.', `tempo = n_arquivos * ___ / 1000 + mib / vazao   # latência em ms`, ['lat_ms', 'latencia'], 'A latência por operação (em ms) é paga uma vez por arquivo, por isso multiplica o número de arquivos.')
      ]
    },
    {
      id: 'cci-05-objetos-consistencia-versoes-e-envio-em-partes',
      title: 'Objetos: consistência, versões e envio em partes',
      goal: 'Entender versionamento e marcadores de exclusão, envio em partes de objetos grandes e a leitura após escrita, com um mini armazenamento versionado.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Revisão rápida e três recursos',
            'Em «Armazenamento de objetos: baldes e chaves» você viu que um objeto é um arquivo guardado em um bucket e acessado por uma chave, por chamadas de API. Esta lição trata de três recursos que mudam o comportamento: versionamento, envio em partes e o modelo de consistência de leitura. Todos têm a mesma motivação: dados na nuvem são acessados por muita gente, por redes que falham e por programas que erram, e é preciso recuperar-se disso.'
          ),
          sl(
            'Versionamento e marcadores de exclusão',
            'Com versionamento ligado, gravar a mesma chave de novo não sobrescreve: cria uma nova versão, e as anteriores continuam guardadas, cada uma com um identificador. Apagar a chave sem informar a versão também não apaga os dados: o serviço cria um marcador de exclusão (delete marker) como versão mais recente, e a leitura comum passa a responder "não existe". As versões antigas continuam lá e podem ser lidas pelo identificador; remover o marcador "desfaz" a exclusão. Benefícios: proteção contra apagar ou sobrescrever por engano e contra programas com erro. Custo: cada versão ocupa espaço e é cobrada, então use regras de ciclo de vida para expirar versões antigas (próxima lição). Atenção privacidade: apagar um dado pessoal de verdade exige remover também as versões e os marcadores, ou o dado continua guardado.'
          ),
          sl(
            'Envio em partes (multipart)',
            'Objetos muito grandes são enviados em partes: o cliente divide o arquivo em pedaços numerados, envia cada um (possivelmente em paralelo) e, no fim, pede ao serviço para "completar", que junta as partes na ordem dos números. Vantagens: paralelismo (mais rápido), retomada (se uma parte falhar, reenvia só ela) e envio que não precisa ler o arquivo todo para a memória. Reenviar a mesma parte substitui a anterior. Cuidado: um envio iniciado e nunca completado deixa partes guardadas e cobradas; configure uma regra para abortar envios incompletos antigos. Verificação: calcular um resumo (hash) do objeto montado e comparar com o original confirma que nada foi corrompido.'
          ),
          sl(
            'Consistência: leitura após escrita',
            'Consistência descreve se uma leitura vê a gravação mais recente. Em consistência forte, depois que a gravação foi confirmada, toda leitura vê o dado novo. Em consistência eventual, as cópias internas demoram a se atualizar e uma leitura logo depois pode devolver o valor antigo por um tempo curto. Os serviços de objetos modernos costumam oferecer leitura forte após gravação de objetos, mas listagens, réplicas em outras regiões e cache podem ser eventuais: a documentação do provedor na versão em uso diz exatamente o quê. Regra de projeto: não assuma consistência forte onde o serviço promete só eventual; se a aplicação precisa do dado novo agora, leia da fonte que garante isso ou tolere o atraso.'
          ),
          sl(
            'Simulação: mini armazenamento versionado',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A classe Bucket guarda, para cada chave, uma lista de versões (identificador e dados); delete só acrescenta uma versão com dados None (o marcador); get sem versão devolve a última, ou NaoExiste se ela for um marcador. Depois montamos um objeto em partes (com reenvio da parte 2) e uma réplica atrasada que só vê a gravação depois de propagar. O hash varia só se o texto mudar; a saída é a real.',
            `import hashlib

class Bucket:
    def __init__(self):
        self.versoes = {}   # chave -> lista de (id_da_versao, dados ou None)
        self.contador = 0
    def put(self, chave, dados):
        self.contador += 1
        vid = 'v' + str(self.contador)
        self.versoes.setdefault(chave, []).append((vid, dados))
        return vid
    def delete(self, chave):          # com versionamento: so poe um marcador
        return self.put(chave, None)
    def get(self, chave, vid=None):
        lista = self.versoes.get(chave, [])
        if vid:
            for v, d in lista:
                if v == vid:
                    return d
            return 'NaoExiste'
        if not lista or lista[-1][1] is None:
            return 'NaoExiste'
        return lista[-1][1]
    def desfazer_exclusao(self, chave):
        if self.versoes[chave][-1][1] is None:
            self.versoes[chave].pop()

b = Bucket()
v1 = b.put('relatorio.txt', 'rascunho')
v2 = b.put('relatorio.txt', 'final')
print('versoes:', [v for v, _ in b.versoes['relatorio.txt']], '| atual:', b.get('relatorio.txt'))
b.delete('relatorio.txt')
print('apos delete:', b.get('relatorio.txt'), '| versao antiga ainda:', b.get('relatorio.txt', v1))
b.desfazer_exclusao('relatorio.txt')
print('apos remover o marcador:', b.get('relatorio.txt'))

# envio em partes: cada parte tem numero; reenviar a mesma parte substitui
partes = {}
def enviar_parte(n, dados):
    partes[n] = dados
enviar_parte(2, 'BBBB')
enviar_parte(1, 'AAAA')
enviar_parte(3, 'CC')
enviar_parte(2, 'bbbb')   # nova tentativa da parte 2
objeto = ''.join(partes[n] for n in sorted(partes))
print('objeto montado:', objeto, '| hash:', hashlib.sha256(objeto.encode()).hexdigest()[:12])

# leitura apos escrita: uma replica atrasada
primaria, replica, fila = {}, {}, []
def gravar(k, v):
    primaria[k] = v
    fila.append((k, v))
def propagar():
    while fila:
        k, v = fila.pop(0)
        replica[k] = v
gravar('x', 'novo')
print('replica antes de propagar:', replica.get('x', 'NaoExiste'))
propagar()
print('replica depois:', replica.get('x'))

# --- saída real (executado nesta máquina) ---
# versoes: ['v1', 'v2'] | atual: final
# apos delete: NaoExiste | versao antiga ainda: rascunho
# apos remover o marcador: final
# objeto montado: AAAAbbbbCC | hash: 94fd5d4fe27c
# replica antes de propagar: NaoExiste
# replica depois: novo`
          ),
          sl(
            'Resultado',
            'A saída mostra: as duas versões v1 e v2 coexistem e a atual é "final"; após o delete a leitura comum diz NaoExiste, mas a versão v1 ainda é legível; remover o marcador devolve "final". No envio em partes, a parte 2 reenviada ("bbbb") substituiu a primeira e o objeto montado foi AAAAbbbbCC. Na réplica, antes de propagar o dado não existe e depois existe: é a janela da consistência eventual. Aplicação prática: ative versionamento em buckets de dados importantes, aborte envios incompletos e saiba qual operação do seu serviço é forte ou eventual.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Com versionamento ligado, o que acontece ao apagar uma chave sem informar a versão?', 'c', [
          'Todas as versões são apagadas imediatamente, liberando o espaço usado e impedindo qualquer recuperação',
          'A chave é movida para outra região',
          'Cria-se um marcador de exclusão e as versões antigas continuam guardadas',
          'O serviço recusa a operação'
        ], 'O delete cria apenas um marcador: a leitura comum diz que não existe, mas as versões antigas seguem recuperáveis. Apagar tudo, mover de região ou recusar não é o comportamento do versionamento.'),
        mcq('q2', 'Um bucket tem versionamento ligado, e um colaborador sobrescreve por engano o arquivo "contrato.txt" com conteúdo errado. Como recuperar o conteúdo anterior?', 'a', [
          'Lendo a versão anterior pelo identificador',
          'Não é possível, pois a gravação destruiu o conteúdo anterior',
          'Pedindo ao provedor que desfaça a última chamada de API',
          'Apagando o bucket inteiro e recriando-o do zero'
        ], 'Cada gravação cria uma versão nova e as antigas ficam acessíveis pelo identificador. A gravação não destrói nada, o provedor não "desfaz" chamadas e recriar o bucket apagaria tudo.'),
        mcq('q3', 'Para que serve enviar um objeto grande em partes?', 'c', [
          'Criptografar o objeto em várias camadas',
          'Evitar que o objeto seja cobrado',
          'Paralelizar o envio das partes e reenviar apenas a parte que falhou, em vez do arquivo todo',
          'Transformar o objeto em um sistema de arquivos'
        ], 'Partes permitem envio paralelo e retomada parcial. Elas não criptografam, não tornam o armazenamento gratuito e não mudam o tipo de armazenamento.'),
        fill('q4', 'Complete com o nome do registro que o serviço grava como versão mais recente quando você apaga uma chave com versionamento.', `versoes.append((vid, None))   # ___ de exclusão`, ['marcador', 'marker', 'delete marker'], 'O marcador de exclusão (delete marker) é a versão mais recente que faz a leitura comum responder que a chave não existe.'),
        mcq('q5', 'Um envio em partes foi iniciado e nunca completado, e partes ficaram guardadas. Qual é o risco e a defesa?', 'd', [
          'Perda do objeto original; fazer backup do bucket inteiro antes de cada novo envio de partes',
          'Exposição pública automática; ligar o versionamento',
          'Nenhum risco, pois partes não são cobradas',
          'Cobrança por partes órfãs; regra para abortar envios incompletos antigos'
        ], 'Partes de um envio incompleto ocupam espaço cobrado até serem abortadas; uma regra de ciclo de vida resolve. Elas não afetam o objeto original, não ficam públicas por si e são, sim, cobradas.'),
        mcq('q6', 'Uma aplicação grava um objeto em um serviço com consistência eventual para leituras em réplica e lê logo depois da réplica. O que pode ocorrer?', 'c', [
          'Receber sempre o dado novo, pois a gravação já foi confirmada',
          'Receber dados de outro cliente por engano da réplica',
          'Receber a versão antiga ou "não existe"',
          'A própria leitura apagar a gravação recém-feita'
        ], 'Em consistência eventual a réplica pode ainda não ter propagado. Receber sempre o novo vale só para leitura forte; misturar dados de clientes ou apagar a gravação não são efeitos de consistência.'),
        mcq('q7', 'Um titular pede a eliminação de seus dados pessoais, que estão em objetos de um bucket com versionamento. O que é preciso considerar?', 'a', [
          'Remover também as versões antigas e os marcadores, senão o dado continua guardado',
          'Basta apagar a chave, pois o dado some de todas as versões de uma vez e de todas as réplicas',
          'O versionamento criptografa as versões antigas, então não há risco',
          'Nada: dados em objetos não são dados pessoais'
        ], 'Apagar sem versão só cria o marcador e as versões antigas permanecem; a eliminação real exige removê-las (e checar réplicas e backups). A visão geral da LGPD não substitui orientação jurídica.'),
        fill('q8', 'Para confirmar que um objeto montado de várias partes não foi corrompido, calcula-se e compara-se o seu resumo. Complete com o nome da função de resumo usada no exemplo.', `import hashlib
hashlib.___(objeto.encode()).hexdigest()`, ['sha256'], 'O exemplo usa sha256 para gerar o resumo (hash); comparar o resumo antes e depois do envio detecta corrupção.')
      ]
    },
    {
      id: 'cci-06-ciclo-de-vida-e-custo-de-armazenamento',
      title: 'Ciclo de vida e custo de armazenamento',
      goal: 'Usar regras de transição e expiração entre classes de armazenamento, considerando custo de recuperação e tempo mínimo de permanência.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que dados têm ciclo de vida',
            'A maioria dos dados é muito acessada quando nasce e quase nunca depois: notas fiscais do mês, fotos recentes, logs da semana. Armazenar tudo na classe mais rápida (e cara) é desperdício. Em «Classes de armazenamento e ciclo de vida» você viu que existem classes: quente (acesso frequente), morna (acesso eventual) e fria ou de arquivamento (acesso raro). Uma regra de ciclo de vida descreve automaticamente o que fazer com um objeto conforme a idade: mover para outra classe (transição) ou apagar (expiração).'
          ),
          sl(
            'Transição e expiração',
            'A regra tem um filtro (prefixo ou etiqueta dos objetos) e ações com prazos em dias desde a criação. Exemplo: "após 30 dias, mover para morna; após 90, para fria; após 365, apagar". A transição reduz o preço por GB; a expiração elimina o custo e também é uma boa prática de privacidade (guardar dados pessoais só pelo tempo da finalidade, ideia de minimização). Cuidado: a expiração é irreversível sem versionamento ou backup; confirme a política de retenção (obrigações legais e do negócio) antes de apagar. Regras também podem expirar versões antigas e abortar envios incompletos, como visto em «Objetos: consistência, versões e envio em partes».'
          ),
          sl(
            'Armadilhas: recuperação e permanência mínima',
            'Classes mais baratas por GB têm contrapartidas. Custo de recuperação: ler um objeto da classe fria cobra por GB lido (e pode levar de minutos a horas para ficar disponível). Tempo mínimo de permanência: se você apagar ou mover antes do mínimo (por exemplo, 90 dias), paga o restante dos dias como se tivesse ficado. Há ainda um custo por transição em alguns serviços. Por isso a classe fria é para o que quase não se lê; para dados com acesso imprevisível, uma classe morna ou uma de movimentação automática por padrão de acesso (se o provedor oferecer) evita a surpresa. Valores desta lição são fictícios; confira os do provedor.'
          ),
          sl(
            'Como decidir',
            'Perguntas: com que frequência vou ler? Quantos GB por leitura? Por quanto tempo preciso guardar? Compare o custo mensal de armazenar com o custo esperado de recuperar. Por exemplo, guardar 100 GB na fria custa menos por mês, mas se você os lê inteiros todo mês, a recuperação pode custar mais do que a economia. Meça o padrão de acesso antes de definir a regra e revise de tempos em tempos. Etiquetas por dono e finalidade ajudam a aplicar regras diferentes a dados diferentes e a rastrear custos.'
          ),
          sl(
            'Contas executadas',
            'Simulação didática em Python puro com preços FICTÍCIOS (U$ por GB/mês): quente 0,020; morna 0,010 (mínimo 30 dias, recuperação 0,010 por GB); fria 0,004 (mínimo 90 dias, recuperação 0,030 por GB). O código percorre os 365 dias de 1000 GB, soma o custo de cada dia conforme a classe vigente pela regra (30 dias morna, 90 dias fria) e calcula recuperação e penalidade por apagar cedo. A saída abaixo é a real.',
            `# Classes FICTICIAS: preco U$/GB-mes, dias minimos de permanencia, U$/GB para recuperar
classes = {
    'quente': (0.020, 0, 0.000),
    'morna': (0.010, 30, 0.010),
    'fria': (0.004, 90, 0.030),
}
regra = [(0, 'quente'), (30, 'morna'), (90, 'fria')]   # idade em dias -> classe
EXPIRA = 365

def classe_no_dia(dia):
    atual = 'quente'
    for idade, nome in regra:
        if dia >= idade:
            atual = nome
    return atual

def custo_ano(gb, usar_regra):
    total = 0.0
    for dia in range(EXPIRA):
        nome = classe_no_dia(dia) if usar_regra else 'quente'
        total += gb * classes[nome][0] / 30
    return total

gb = 1000
print('1000 GB por 365 dias, tudo quente: U$', round(custo_ano(gb, False), 2))
print('1000 GB por 365 dias, com regra  : U$', round(custo_ano(gb, True), 2))
print('recuperar 200 GB da fria         : U$', 200 * classes['fria'][2])

def apagar_cedo(gb, nome, dias_guardado):
    _, minimo, _ = classes[nome]
    faltam = max(0, minimo - dias_guardado)
    return round(gb * classes[nome][0] / 30 * faltam, 2)

print('apagar 100 GB da fria com 20 dias (cobra 70 dias restantes): U$', apagar_cedo(100, 'fria', 20))
print('ler 100 GB inteiros da fria custa so de recuperacao: U$', round(100 * 0.030, 2))

# --- saída real (executado nesta máquina) ---
# 1000 GB por 365 dias, tudo quente: U$ 243.33
# 1000 GB por 365 dias, com regra  : U$ 76.67
# recuperar 200 GB da fria         : U$ 6.0
# apagar 100 GB da fria com 20 dias (cobra 70 dias restantes): U$ 0.93
# ler 100 GB inteiros da fria custa so de recuperacao: U$ 3.0`
          ),
          sl(
            'Resultado e leitura',
            'Mantendo tudo na classe quente, o ano custou U$ 243,33; com a regra, U$ 76,67: cerca de dois terços menos. Recuperar 200 GB da fria custa U$ 6,00 e ler 100 GB inteiros, U$ 3,00. Apagar 100 GB da fria com 20 dias paga 70 dias restantes (U$ 0,93). Note que a economia da regra foi grande porque o dado quase não é lido; com leitura constante a conta seria outra. Lembre-se ainda de que o custo da regra não é só dinheiro: classe fria pode demorar a entregar o dado, o que afeta a recuperação em um incidente.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que descreve uma regra de ciclo de vida?', 'c', [
          'Uma política que define quem pode ler cada objeto',
          'Um modo de replicar objetos para outra região',
          'Ações automáticas sobre objetos conforme a idade, como mudar de classe ou expirar',
          'Um limite de tamanho para cada objeto'
        ], 'Ciclo de vida automatiza transição e expiração por idade. Quem pode ler é controle de acesso, replicação é outro recurso e o tamanho máximo é um limite do serviço.'),
        mcq('q2', 'Uma classe de armazenamento fria tem tempo mínimo de permanência de 90 dias. Um objeto é apagado com 20 dias. O que ocorre?', 'd', [
          'Não há cobrança, pois o objeto foi apagado antes de completar o mínimo',
          'Cobra-se o valor de 90 dias adicionais',
          'O objeto é restaurado para a classe quente',
          'Cobra-se o equivalente aos 70 dias restantes'
        ], 'O mínimo faz o cliente pagar o restante do período como se o objeto tivesse ficado. Apagar antes não anula a cobrança, não soma 90 dias extras e não restaura nada.'),
        mcq('q3', 'Qual dado combina melhor com a classe fria?', 'd', [
          'Imagens de uma página inicial acessada milhares de vezes por hora',
          'Arquivos de trabalho editados diariamente pela equipe de vendas',
          'O banco de dados da aplicação em produção, lido o tempo todo',
          'Relatórios fiscais antigos, quase nunca lidos'
        ], 'A classe fria cobra por leitura e tem permanência mínima: serve para o que é guardado e raramente acessado. Dados muito lidos ou editados ficariam caros e lentos.'),
        fill('q4', 'Complete com a palavra da regra que apaga o objeto após certa idade (em oposição à transição).', `regra = {"idade_dias": 365, "acao": "___"}   # apagar objeto`, ['expirar', 'expiracao', 'expiração', 'expire'], 'A ação que apaga o objeto ao atingir a idade é a expiração (expirar).'),
        mcq('q5', 'Uma equipe move 100 GB para a classe fria, mas os lê por inteiro todo mês. Com recuperação de U$ 0,030 por GB, o que acontece?', 'b', [
          'A economia aumenta a cada leitura, pois a classe fria cobra menos por GB e por operação',
          'A recuperação mensal (U$ 3,00) pode superar a economia e tornar a classe inadequada',
          'A leitura passa a ser gratuita',
          'O objeto volta sozinho para a classe quente'
        ], 'Para dados lidos com frequência, o custo de recuperação anula a economia por GB. Leituras não geram economia, não se tornam gratuitas e não movem o objeto de volta sozinhas.'),
        mcq('q6', 'Antes de configurar a expiração automática de objetos com dados pessoais, o que verificar?', 'c', [
          'Se o provedor tem muitos datacenters',
          'Se os objetos são pequenos',
          'A política de retenção: finalidade, obrigações legais e necessidades do negócio',
          'Se a classe de origem é a quente'
        ], 'Expirar cedo demais pode violar obrigações de guarda, e guardar demais fere a minimização: a retenção orienta o prazo. O número de datacenters, o tamanho e a classe não definem isso. Não é aconselhamento jurídico.'),
        mcq('q7', 'A regra move 1000 GB para morna após 30 dias e para fria após 90. Por que isso reduz o custo do ano?', 'd', [
          'Porque o provedor dá um desconto fixo a quem declara usar regras de ciclo de vida em qualquer bucket',
          'Porque dados frios não ocupam espaço',
          'Porque a regra apaga metade dos objetos',
          'Porque a maior parte dos dias o dado fica em classes de menor preço por GB'
        ], 'O preço por GB-mês cai a cada transição e o dado passa a maior parte do tempo nas classes baratas. Frio ocupa espaço, não há desconto automático e a regra descrita não apaga nada.'),
        fill('q8', 'Complete: o custo diário de um objeto é gb vezes preço por GB-mês dividido por quantos dias do mês (no exemplo, mês de 30 dias)?', `custo_dia = gb * preco_mes / ___`, ['30'], 'O preço é mensal; dividindo por 30 (o mês do exemplo) obtém-se o custo de cada dia.')
      ]
    },
    {
      id: 'cci-07-criptografia-em-repouso-e-em-transito',
      title: 'Criptografia em repouso e em trânsito',
      goal: 'Saber o que cada camada de criptografia protege e o que não protege, e entender chaves gerenciadas pelo serviço x pelo cliente e o papel do TLS.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Dados parados e dados em movimento',
            'Em «Criptografia e chaves (visão)» você viu a ideia de dado em repouso (guardado em disco, objeto ou banco) e em trânsito (viajando pela rede). Criptografar é transformar o dado em algo ilegível para quem não tem a chave. O que muda entre os dois estados é a AMEAÇA: em repouso, o risco é alguém obter o meio de armazenamento (um disco, uma cópia, um snapshot vazado); em trânsito, é alguém escutar ou alterar os dados enquanto passam pela rede. Cada camada responde a uma ameaça diferente, e esta lição é sobre não confundir uma com a outra. Esta lição é conceitual: não implementamos criptografia, usamos os serviços prontos do provedor, que é a boa prática.'
          ),
          sl(
            'Em repouso: o que protege e o que não protege',
            'A criptografia em repouso faz o serviço cifrar o dado antes de gravar e decifrá-lo ao ler, de forma transparente para a aplicação. Protege contra: disco ou mídia descartados ou roubados, cópias e snapshots que caiam em mãos erradas, acesso indevido ao armazenamento por baixo do serviço. NÃO protege contra: um usuário ou programa que tenha permissão legítima de leitura (o serviço decifra para ele), uma credencial vazada, ou uma aplicação com falha que entrega dados. Por isso ela complementa, e não substitui, o controle de acesso. Erro comum: achar que "está criptografado" significa "está seguro contra qualquer acesso".'
          ),
          sl(
            'Em trânsito: TLS em conceito',
            'TLS é o protocolo que cria um canal protegido entre dois pontos (o mesmo que aparece como HTTPS no navegador). Ele faz três coisas: cifra o conteúdo (quem escuta vê dados ilegíveis), garante integridade (alteração no caminho é detectada) e autentica o servidor por meio de um certificado (você sabe com quem está falando). Protege contra escuta e adulteração na rede, inclusive dentro da nuvem entre serviços internos, e não contra um servidor malicioso legítimo ou um usuário com acesso. Erros comuns: certificado expirado, desligar a validação do certificado "para funcionar" (anula a autenticação) e usar conexão sem TLS entre a aplicação e o banco porque "é rede interna".'
          ),
          sl(
            'Quem controla a chave',
            'Dado cifrado só é tão seguro quanto sua chave. Na prática usa-se criptografia em envelope: cada dado é cifrado por uma chave de dados, e esta é cifrada por uma chave mestra guardada em um serviço de gerenciamento de chaves. Há dois modelos. Chave gerenciada pelo serviço: o provedor cria, guarda e gira a chave; esforço baixo para você, mas você não decide revogá-la. Chave gerenciada pelo cliente: você controla a chave no serviço de chaves (quem pode usá-la, rotação, desativação); mais controle e mais responsabilidade. Desativar a chave torna os dados ilegíveis, o que serve para eliminar dados (e é irreversível: perder a chave é perder os dados). Permissão de usar a chave deve ser separada da permissão de ler os dados, com privilégio mínimo. E chaves ou segredos nunca ficam em código ou repositório.'
          ),
          sl(
            'Quadro executado',
            'Python puro, sem criptografia: apenas um quadro que consulta qual camada cobre qual ameaça e compara os dois modelos de chave (simulação didática: o conceito é o mesmo, o serviço real é muito mais complexo). A saída abaixo é a real.',
            `# Quadro conceitual (NAO e criptografia): qual ameaca cada camada cobre
camadas = {
    'em transito (TLS)': {'escuta na rede': True, 'disco roubado': False, 'usuario autorizado indevido': False},
    'em repouso (disco/objeto)': {'escuta na rede': False, 'disco roubado': True, 'usuario autorizado indevido': False},
    'controle de acesso': {'escuta na rede': False, 'disco roubado': False, 'usuario autorizado indevido': True},
}
for ameaca in ['escuta na rede', 'disco roubado', 'usuario autorizado indevido']:
    quem = [c for c, m in camadas.items() if m[ameaca]]
    print(ameaca, '->', quem)

# Quem controla a chave? (modelo simplificado)
modos = {
    'chave do servico': {'rotacao automatica': True, 'cliente pode revogar': False, 'esforco do cliente': 'baixo'},
    'chave do cliente': {'rotacao automatica': True, 'cliente pode revogar': True, 'esforco do cliente': 'medio'},
}
for nome, m in modos.items():
    print(nome, m)

# --- saída real (executado nesta máquina) ---
# escuta na rede -> ['em transito (TLS)']
# disco roubado -> ['em repouso (disco/objeto)']
# usuario autorizado indevido -> ['controle de acesso']
# chave do servico {'rotacao automatica': True, 'cliente pode revogar': False, 'esforco do cliente': 'baixo'}
# chave do cliente {'rotacao automatica': True, 'cliente pode revogar': True, 'esforco do cliente': 'medio'}`
          ),
          sl(
            'Como usar o quadro e responsabilidade',
            'A leitura do quadro: cada ameaça é coberta por UMA camada diferente; por isso a defesa em profundidade combina as três. Na responsabilidade compartilhada, o provedor protege a infraestrutura física e oferece os recursos de criptografia; ligar, escolher o modelo de chave, configurar TLS na sua aplicação e controlar acessos continua sendo do cliente. A LGPD (visão geral; não substitui orientação jurídica) cita a segurança como princípio, e criptografia é uma das medidas técnicas comuns. Evite registrar dados pessoais e chaves em logs, e configure alertas para uso incomum de chaves.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual ameaça a criptografia em repouso mitiga?', 'b', [
          'Alguém escutando o tráfego que passa pela rede',
          'Um disco ou snapshot em mãos erradas',
          'Um funcionário autorizado lendo dados que não deveria ver',
          'Um site falso se passando pelo servidor verdadeiro'
        ], 'Em repouso, o dado fica ilegível sem a chave mesmo se a mídia ou a cópia for obtida. Escuta de rede é tratada por TLS; usuário autorizado, por controle de acesso; site falso, pela autenticação por certificado.'),
        mcq('q2', 'Uma aplicação lê dados de um banco com criptografia em repouso ligada, usando uma credencial vazada. O que acontece?', 'c', [
          'Os dados continuam ilegíveis para quem usa a credencial, pois estão criptografados em repouso e a chave não foi entregue',
          'O provedor bloqueia a credencial por causa da criptografia',
          'O serviço decifra normalmente, pois a credencial tem permissão legítima',
          'Os dados são apagados'
        ], 'A criptografia transparente decifra para quem tem permissão, inclusive uma credencial roubada: por isso ela não substitui controle de acesso. Ela não bloqueia credenciais nem apaga dados.'),
        mcq('q3', 'Qual é o papel do certificado em uma conexão TLS?', 'b', [
          'Cifrar os dados armazenados no disco do servidor',
          'Autenticar o servidor, para o cliente saber com quem fala',
          'Aumentar a velocidade da conexão entre o cliente e o servidor, dispensando a cifra',
          'Registrar quem acessou o serviço'
        ], 'O certificado prova a identidade do servidor, base para a cifragem do canal. Ele não cifra discos, não acelera a rede e não é um registro de acesso.'),
        fill('q4', 'Complete com o protocolo que protege dados em trânsito e aparece como HTTPS em navegadores.', `protocolo_do_canal_seguro = "___"`, ['tls', 'ssl/tls', 'tls/ssl'], 'TLS cifra o canal, garante integridade e autentica o servidor por certificado (HTTPS é HTTP sobre TLS).'),
        mcq('q5', 'Uma equipe desativa a validação do certificado para "o erro sumir". Qual é o problema?', 'b', [
          'A conexão deixa de ser cifrada, mas passa a ser autêntica',
          'A conexão continua cifrada, mas perde a garantia de que o servidor é mesmo o esperado',
          'Nada muda, pois o certificado só serve para desempenho',
          'O servidor passa a exigir senha'
        ], 'Sem validação, qualquer servidor se passa pelo destino, mesmo com cifra no canal. A cifra não some e o certificado não é só desempenho nem pede senha.'),
        mcq('q6', 'Qual a diferença entre chave gerenciada pelo serviço e chave gerenciada pelo cliente?', 'd', [
          'Na do serviço, o cliente guarda a própria chave no seu computador e o provedor só guarda os dados cifrados, sem acesso à chave',
          'A chave do cliente dispensa o uso de TLS',
          'Não há diferença de controle',
          'Na do cliente ele controla uso, rotação e desativação da chave; na do serviço, o provedor cuida de tudo'
        ], 'A chave do cliente dá mais controle e mais responsabilidade; a do serviço tem esforço mínimo. Guardar a chave localmente não é o modelo, e TLS é outra camada.'),
        mcq('q7', 'Por que a permissão de usar a chave de criptografia deve ser separada da permissão de ler os dados?', 'c', [
          'Para que a chave possa ser guardada no repositório de código, junto ao sistema',
          'Para dispensar o uso de TLS entre os serviços internos da nuvem',
          'Para que um acesso sozinho não baste para ler o dado',
          'Porque o provedor exige duas pessoas diferentes em cada acesso'
        ], 'Separar as permissões aplica privilégio mínimo e dificulta que um único acesso vaze dados. Chaves em repositório são erro, e TLS e a exigência do provedor são alheios ao ponto.'),
        fill('q8', 'Complete com a palavra que descreve a técnica em que uma chave de dados é cifrada por uma chave mestra.', `tecnica = "criptografia em ___"   # chave de dados protegida pela chave mestra`, ['envelope'], 'Na criptografia em envelope a chave de dados é cifrada pela chave mestra do serviço de chaves.')
      ]
    },
    {
      id: 'cci-08-redes-virtuais-sub-redes-rotas-e-gateways',
      title: 'Redes virtuais: sub-redes, rotas e gateways',
      goal: 'Planejar uma rede virtual com CIDR, sub-redes públicas e privadas, tabelas de rotas e gateway de internet, calculando com o módulo ipaddress.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Rede virtual e bloco CIDR',
            'Em «Redes virtuais, IPs e portas» você viu a rede virtual: uma rede privada só sua dentro da nuvem. Ao criá-la, você escolhe um bloco de endereços em notação CIDR, por exemplo 203.0.113.0/24 (o número depois da barra é o prefixo: quantos bits fixam a rede; quanto MENOR o prefixo, MAIOR o bloco; /24 tem 256 endereços e /27 tem 32). Na prática usam-se faixas privadas reservadas, e nos exemplos deste curso usamos a faixa de documentação 203.0.113.0/24, que serve só para exemplos. Subnetting em detalhe está no curso de Redes; aqui a ideia é planejar. Primeira decisão: o bloco precisa ser grande o bastante para crescer e não pode sobrepor outras redes que você vá conectar (próxima lição).'
          ),
          sl(
            'Sub-redes',
            'Uma sub-rede é um pedaço do bloco da rede virtual, ligado a uma zona de disponibilidade. Dividir serve para isolar camadas (web, aplicação, banco), aplicar regras diferentes e espalhar recursos pelas zonas. Exemplo: o bloco /24 dividido em oito blocos /27 de 32 endereços. Atenção: provedores reservam alguns endereços de cada sub-rede para uso interno (por exemplo, rede, roteador, DNS e broadcast; o número varia, confira a documentação do provedor), então os utilizáveis são menos que o total. Erro comum: criar sub-redes pequenas demais e ficar sem endereços ao escalar.'
          ),
          sl(
            'Tabelas de rotas',
            'Uma tabela de rotas é a lista que diz, para cada destino, por onde enviar o pacote. Cada linha tem um destino (um CIDR) e um alvo (local, um gateway, uma conexão). Todo pacote usa a rota mais específica que o contém, isto é, a de maior prefixo (longest prefix match). A rota "local" faz tudo dentro da rede virtual conversar; a rota 0.0.0.0/0 (todo o resto) é a rota padrão. Cada sub-rede é associada a uma tabela. Sem rota para um destino, o pacote é descartado.'
          ),
          sl(
            'Gateway de internet e sub-rede pública x privada',
            'O gateway de internet é o componente que liga a rede virtual à internet. O que faz uma sub-rede ser PÚBLICA não é o nome: é a tabela de rotas dela ter a rota padrão (0.0.0.0/0) apontando para o gateway de internet. Para um recurso ser de fato acessível da internet são necessárias três coisas juntas: rota para o gateway, um endereço IP público e regras de firewall que permitam o tráfego. Sub-rede PRIVADA não tem a rota para o gateway: recursos nela não são alcançáveis da internet, o que é o padrão seguro para bancos e aplicações internas. Erro comum: colocar o banco em sub-rede pública "para facilitar" e liberar a porta para qualquer origem.'
          ),
          sl(
            'Cálculo com ipaddress',
            'Em Python puro, o módulo ipaddress faz a conta: dividimos 203.0.113.0/24 em blocos /27, calculamos os endereços utilizáveis supondo 5 reservados (valor fictício) e escrevemos a função rota, que escolhe a rota de maior prefixo para um destino. Duas tabelas: a pública tem a rota padrão para o gateway; a privada não. Simulação didática: o conceito é o mesmo, o serviço real é muito mais complexo. A saída é a real.',
            `import ipaddress

rede = ipaddress.ip_network('203.0.113.0/24')       # faixa de DOCUMENTACAO (so exemplo)
subnets = list(rede.subnets(new_prefix=27))
print('blocos /27:', len(subnets), '| enderecos por bloco:', subnets[0].num_addresses)
RESERVADOS = 5   # ficticio: alguns provedores reservam enderecos por sub-rede
print('utilizaveis por sub-rede:', subnets[0].num_addresses - RESERVADOS)

tabelas = {
    'publica': {'203.0.113.0/24': 'local', '0.0.0.0/0': 'gateway-internet'},
    'privada': {'203.0.113.0/24': 'local'},
}

def rota(tabela, destino):
    ip = ipaddress.ip_address(destino)
    candidatas = [(ipaddress.ip_network(p), alvo) for p, alvo in tabela.items()
                  if ip in ipaddress.ip_network(p)]
    if not candidatas:
        return 'sem rota (descartado)'
    return max(candidatas, key=lambda x: x[0].prefixlen)[1]

for nome, t in tabelas.items():
    print(nome, '| para 203.0.113.40:', rota(t, '203.0.113.40'), '| para 198.51.100.7:', rota(t, '198.51.100.7'))

# --- saída real (executado nesta máquina) ---
# blocos /27: 8 | enderecos por bloco: 32
# utilizaveis por sub-rede: 27
# publica | para 203.0.113.40: local | para 198.51.100.7: gateway-internet
# privada | para 203.0.113.40: local | para 198.51.100.7: sem rota (descartado)`
          ),
          sl(
            'Leitura e boas práticas',
            'Resultado: o /24 gera 8 blocos de 32 endereços e 27 utilizáveis por sub-rede (com 5 reservados fictícios). O destino 203.0.113.40 usa a rota local nas duas tabelas (é mais específica); 198.51.100.7 vai ao gateway na pública e é descartado na privada. Boas práticas: planeje o endereçamento antes de criar, dê folga de crescimento, use sub-redes privadas por padrão, abra ao público só o que precisa (em geral o balanceador) e documente o plano. Registros de fluxo da rede ajudam a auditar o tráfego, sem registrar conteúdo com dados pessoais.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Quantos endereços tem um bloco /27?', 'a', [
          '32 endereços, pois sobram 5 bits para hosts (2 elevado a 5)',
          '27 endereços, pois o número depois da barra é a quantidade de hosts',
          '64 endereços',
          '256 endereços, como em um /24 completo'
        ], 'Um /27 fixa 27 bits de rede e deixa 5 bits para hosts: 2 elevado a 5 = 32. 27 é o prefixo, 64 seria um /26 e 256 seria um /24.'),
        mcq('q2', 'O que torna uma sub-rede "pública"?', 'd', [
          'O nome da sub-rede conter a palavra "pública"',
          'Ela ser a primeira sub-rede criada na rede virtual',
          'Ela ter mais endereços que as outras sub-redes',
          'A tabela de rotas dela tem a rota padrão apontando para o gateway de internet'
        ], 'O que define o caráter público é a rota padrão para o gateway. Nome, ordem de criação e tamanho não alteram o roteamento.'),
        mcq('q3', 'Uma tabela tem a rota 203.0.113.0/24 (local) e a rota 0.0.0.0/0 (gateway). Para o destino 203.0.113.40, qual rota é usada?', 'a', [
          'A local, por ser a mais específica (maior prefixo)',
          'A do gateway, porque a rota padrão tem prioridade sobre as demais rotas da tabela',
          'As duas, alternadamente',
          'Nenhuma, o pacote é descartado'
        ], 'O roteamento escolhe o maior prefixo que contém o destino: /24 vence /0. A rota padrão só vale quando nada mais específico casa.'),
        fill('q4', 'Complete o tamanho do bloco: um /24 tem quantos endereços?', `import ipaddress
print(ipaddress.ip_network("203.0.113.0/24").num_addresses)   # ___`, ['256'], 'Um /24 deixa 8 bits para hosts: 2 elevado a 8 = 256 endereços.'),
        mcq('q5', 'Para um servidor em uma sub-rede pública ser alcançável da internet, o que é necessário além da rota para o gateway?', 'b', [
          'Apenas a rota, pois ela já basta para o acesso',
          'Um IP público e firewall liberado',
          'Um segundo gateway de internet na mesma rede',
          'Mudar o prefixo da sub-rede para /32'
        ], 'São três condições ao mesmo tempo: rota, IP público e firewall liberado. A rota sozinha não basta, um segundo gateway é desnecessário e o prefixo não resolve isso.'),
        mcq('q6', 'Onde o banco de dados de uma aplicação deve ficar por padrão?', 'c', [
          'Em sub-rede pública com a porta aberta a qualquer origem, para facilitar os testes dos desenvolvedores',
          'Na mesma sub-rede do balanceador',
          'Em sub-rede privada, sem rota direta para o gateway de internet',
          'Em qualquer sub-rede, pois o firewall resolve sozinho'
        ], 'Sub-rede privada evita exposição direta e é o padrão seguro. Porta aberta, IP público e confiar só no firewall aumentam o risco por configuração errada.'),
        mcq('q7', 'Uma sub-rede /28 tem 16 endereços e o provedor reserva 5 deles. Quantos endereços restam para instâncias?', 'c', [
          '16 endereços, o total do bloco',
          '14 endereços, descontando só rede e broadcast',
          '11 endereços, pois 16 do total menos os 5 reservados pelo provedor',
          '5 endereços, o número de reservados'
        ], 'Subtraem-se os reservados do total: 16 - 5 = 11. Usar 16 ignora a reserva, 14 desconta só os dois da rede e do broadcast, e 5 é o número de reservados.'),
        fill('q8', 'Complete com o nome da função que escolhe, entre as rotas que casam, a de maior prefixo.', `return ___(candidatas, key=lambda x: x[0].prefixlen)[1]`, ['max'], 'max com chave prefixlen devolve a rota de maior prefixo, ou seja, a mais específica.')
      ]
    },
    {
      id: 'cci-09-nat-acesso-privado-e-peering',
      title: 'NAT, acesso privado e peering',
      goal: 'Entender a saída de rede privada com NAT, o acesso privado a serviços gerenciados e a interconexão entre redes, com atenção à sobreposição de faixas.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'NAT de saída: sair sem ser alcançado',
            'Recursos em sub-rede privada muitas vezes precisam SAIR para a internet (baixar atualizações, chamar uma API externa), mas não podem ser ALCANÇADOS de fora. A solução é o gateway NAT: fica em uma sub-rede pública, e a tabela de rotas da sub-rede privada aponta 0.0.0.0/0 para ele. Ele troca o endereço privado de origem pelo seu IP público, guardando uma tabela de tradução (porta de origem a máquina interna) para devolver a resposta à máquina certa. Respostas voltam; conexões iniciadas de fora não entram. O NAT, a tradução em si, está no curso de Redes. Pontos de atenção: costuma ser cobrado por hora e por GB processado; um único NAT é um ponto único de falha (use um por zona em arquiteturas de alta disponibilidade); e ele não filtra para onde a aplicação envia dados: use regras de saída quando precisar.'
          ),
          sl(
            'Acesso privado a serviços gerenciados',
            'Serviços gerenciados (armazenamento de objetos, filas, bancos) têm endereços públicos por padrão, e o tráfego da sua aplicação até eles sairia pela internet (via NAT, com custo). O endpoint privado cria dentro da sua rede um ponto de entrada com endereço privado para o serviço: o tráfego fica na rede do provedor, sem passar pela internet. Vantagens: segurança (nada de IP público), menos custo de NAT e menor latência. Ele aceita uma política que limita quais recursos e identidades o usam. Erro comum: ter o endpoint e ainda deixar o serviço aceitando acesso público; restrinja o serviço para aceitar só o caminho privado.'
          ),
          sl(
            'Peering: ligar duas redes virtuais',
            'Peering é uma conexão direta entre duas redes virtuais, para que recursos de uma falem com os da outra por IP privado, sem passar pela internet. Regras importantes: (1) as faixas CIDR das duas redes NÃO podem se sobrepor; (2) o peering NÃO é transitivo: se A tem peering com B e B com C, A não fala com C; (3) é preciso criar as rotas nas duas pontas e liberar nas regras de firewall. Para muitas redes, o desenho em malha de peerings vira trabalhoso e usa-se um ponto central de trânsito (um hub, serviço de roteamento entre redes). Peering entre contas ou organizações exige aceite e cuidado com o que é exposto.'
          ),
          sl(
            'Sobreposição de faixas',
            'Sobreposição ocorre quando duas redes usam endereços que se cruzam (por exemplo, 198.51.100.0/24 e 198.51.100.128/25). Se isso acontece, o roteador não sabe a qual rede pertence um IP, e a conexão simplesmente não pode ser feita. É muito comum porque as equipes escolhem sempre a mesma faixa padrão. Prevenção: manter um plano de endereçamento central, reservar blocos por conta e ambiente e verificar por código antes de criar. Remediar depois é caro: exige recriar ou renumerar recursos. A mesma verificação vale para conectividade com a rede local da empresa (próxima lição).'
          ),
          sl(
            'Verificação executada',
            'Em Python puro (ipaddress), verificamos a sobreposição entre três redes com faixas de documentação, mostramos que o peering não é transitivo com um conjunto de pares e simulamos a tabela de um NAT que mapeia portas públicas para máquinas privadas. Simulação didática: o conceito é o mesmo, o serviço real é muito mais complexo. A saída é a real.',
            `import ipaddress

redes = {
    'A': ipaddress.ip_network('198.51.100.0/24'),
    'B': ipaddress.ip_network('203.0.113.0/24'),
    'C': ipaddress.ip_network('198.51.100.128/25'),
}
nomes = list(redes)
for i in range(len(nomes)):
    for j in range(i + 1, len(nomes)):
        x, y = nomes[i], nomes[j]
        print(x, y, 'sobrepoem?', redes[x].overlaps(redes[y]))

# peering nao e transitivo: A-B e B-C existem, A-C nao
pares = {('A', 'B'), ('B', 'C')}
def alcanca(x, y):
    return (x, y) in pares or (y, x) in pares
print('A fala com C?', alcanca('A', 'C'))

# NAT de saida: varias maquinas privadas, um endereco publico, portas diferentes
publico = '192.0.2.10'
tabela = {}
porta = 40000
for origem in ['203.0.113.11', '203.0.113.12', '203.0.113.11']:
    porta += 1
    tabela[porta] = origem
    print(origem, 'sai como', publico + ':' + str(porta))
print('resposta na porta 40002 volta para', tabela[40002])

# --- saída real (executado nesta máquina) ---
# A B sobrepoem? False
# A C sobrepoem? True
# B C sobrepoem? False
# A fala com C? False
# 203.0.113.11 sai como 192.0.2.10:40001
# 203.0.113.12 sai como 192.0.2.10:40002
# 203.0.113.11 sai como 192.0.2.10:40003
# resposta na porta 40002 volta para 203.0.113.12`
          ),
          sl(
            'Leitura',
            'A e C se sobrepõem (C está dentro de A), então não poderiam ter peering; B é distinta de ambas. A não alcança C mesmo existindo A-B e B-C. No NAT, duas máquinas diferentes saem pelo mesmo IP público e se distinguem pela porta (40001, 40002, 40003); a resposta na porta 40002 volta à máquina certa. Resumo prático: NAT para sair, endpoint privado para falar com serviços gerenciados sem internet, peering para ligar redes sem sobreposição. Em todos os casos, mantenha o princípio do menor acesso e registre o fluxo sem conteúdo pessoal.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a função de um gateway NAT para uma sub-rede privada?', 'd', [
          'Tornar os recursos privados acessíveis diretamente da internet, com IP público e sem passar por regras',
          'Criptografar o disco dos recursos privados',
          'Conectar duas redes virtuais',
          'Deixar recursos privados saírem para a internet sem serem alcançados de fora'
        ], 'O NAT traduz a origem para saída e devolve as respostas, mas não aceita conexões iniciadas de fora. Tornar acessível é o gateway de internet com IP público; criptografia e conexão de redes são outras funções.'),
        mcq('q2', 'Qual é uma vantagem do endpoint privado para um serviço gerenciado?', 'a', [
          'O tráfego não passa pela internet',
          'O serviço passa a ficar mais barato por GB armazenado',
          'O serviço deixa de precisar de autenticação para quem está na rede',
          'A rede virtual passa a ter mais endereços disponíveis'
        ], 'O caminho privado evita IP público e processamento no NAT. Não muda o preço de armazenamento, não dispensa autenticação e não cria endereços.'),
        mcq('q3', 'A tem peering com B, e B com C, e as faixas não se sobrepõem. A pode falar com C?', 'd', [
          'Sim, passando por B automaticamente',
          'Sim, mas apenas por IP público',
          'Depende do tamanho dos blocos',
          'Não, pois o peering nunca é transitivo: cada conexão vale só entre os dois pares'
        ], 'Cada peering vale só entre os dois pares; para ligar A a C é preciso outro peering ou um hub. Passar por B ou usar IP público não é o comportamento padrão, e tamanho de bloco não importa.'),
        fill('q4', 'Complete com o método do módulo ipaddress que verifica se duas redes têm endereços em comum.', `redes["A"].___(redes["C"])   # True se houver sobreposição`, ['overlaps'], 'overlaps devolve True quando os dois blocos compartilham endereços.'),
        mcq('q5', 'Duas redes virtuais usam 198.51.100.0/24 e 198.51.100.128/25. O que isso impede?', 'b', [
          'O uso de sub-redes dentro de cada rede virtual, que exigem faixas disjuntas entre redes diferentes',
          'A interconexão por peering, pois as faixas se sobrepõem',
          'A criação de um gateway de internet',
          'O uso de TLS'
        ], 'Endereços repetidos impedem rotear corretamente entre as redes. Sub-redes internas, gateway e TLS independem disso.'),
        mcq('q6', 'Uma arquitetura usa um único gateway NAT para três zonas. Qual é o risco principal?', 'b', [
          'As instâncias privadas ficam acessíveis da internet',
          'Ponto único de falha da saída',
          'O tráfego interno fica sem criptografia',
          'O peering com outras redes deixa de funcionar'
        ], 'Um NAT só concentra a saída das três zonas. O NAT não expõe as instâncias, não decide criptografia e não afeta o peering.'),
        mcq('q7', 'A aplicação usa um endpoint privado para o armazenamento, mas o serviço continua aceitando acesso público de qualquer origem. O que falta?', 'a', [
          'Restringir o serviço para aceitar só o caminho privado e as identidades autorizadas',
          'Nada, o endpoint já fecha por conta própria o acesso público ao serviço de armazenamento',
          'Trocar o gateway NAT por outro',
          'Aumentar o bloco CIDR'
        ], 'O endpoint cria um caminho privado, mas não fecha o acesso público do serviço por si: é preciso configurar isso. O NAT e o CIDR não têm relação.'),
        fill('q8', 'Complete: o NAT distingue máquinas internas que saem pelo mesmo IP público usando números de ___.', `tabela[___] = origem   # chave da tabela de tradução`, ['porta', 'portas'], 'A tabela de tradução associa a porta pública usada na saída à máquina interna.')
      ]
    },
    {
      id: 'cci-10-vpn-links-dedicados-e-conectividade-hibrida',
      title: 'VPN, links dedicados e conectividade híbrida',
      goal: 'Comparar túnel cifrado pela internet e enlace dedicado, entendendo latência, custo e redundância com contas executadas.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Conectividade híbrida',
            'Muitas organizações mantêm parte dos sistemas em um datacenter próprio e parte na nuvem (nuvem híbrida, vista no curso de Modelos de Nuvem). Para isso as duas redes precisam se falar de forma privada. Há dois caminhos principais: a VPN site a site e o link dedicado. Escolher entre eles é um trade-off entre custo, prazo, estabilidade e vazão.'
          ),
          sl(
            'VPN site a site',
            'Uma VPN cria um túnel cifrado entre a rede da empresa e a rede virtual da nuvem, usando a internet pública como caminho. Vantagens: sobe em minutos, custa pouco e já é cifrada. Limites: a latência e a banda variam, porque o tráfego disputa a internet; a vazão é limitada pelo equipamento e pelo túnel. Boa para começar, para cargas moderadas e como reserva. As faixas de endereços das duas pontas não podem se sobrepor, como em «NAT, acesso privado e peering».'
          ),
          sl(
            'Link dedicado',
            'Um link dedicado é um enlace físico privado entre a sua instalação (ou um local de interconexão) e o provedor, sem passar pela internet pública. Vantagens: latência previsível e baixa, vazão alta e estável. Limites: custo fixo maior, prazo de contratação e instalação (dias a semanas) e, por si só, ele NÃO é cifrado: se os dados exigem confidencialidade, cifre por cima (por exemplo, TLS na aplicação ou uma VPN sobre o link). Erro comum: achar que "privado" significa "criptografado".'
          ),
          sl(
            'Latência e distância',
            'A latência mínima de uma ida e volta (RTT) é imposta pela física: a luz na fibra anda a cerca de 200000 km/s, ou seja, 1 ms a cada 200 km só na ida. Assim, RTT mínimo = 2 x distância / velocidade, mais o tempo dos equipamentos. Dois mil quilômetros dão cerca de 20 ms só de propagação. Isso importa para aplicações "conversadoras", que fazem muitas idas e voltas por operação: o tempo se multiplica. Soluções: reduzir o número de chamadas, agrupar pedidos, aproximar os componentes (mesma região) e evitar chamadas síncronas entre o local e a nuvem em laços.'
          ),
          sl(
            'Redundância',
            'Um enlace sozinho é um ponto único de falha. Redundância é ter dois caminhos independentes (por exemplo, dois links em locais diferentes, ou um link dedicado com VPN de reserva). Se cada caminho tem disponibilidade a e as falhas são independentes, a disponibilidade conjunta é 1 - (1 - a)^2. Com a = 99,5%, dois caminhos dão 99,9975%. A palavra-chave é independentes: dois circuitos que passam pelo mesmo cabo ou pelo mesmo fornecedor falham juntos. Para isso a política de roteamento deve trocar automaticamente de caminho.'
          ),
          sl(
            'Contas executadas',
            'Simulação didática em Python puro com valores fictícios: horas para transferir 5 TB em uma VPN de 1 Gbps com 70% de eficiência e em um link de 10 Gbps com 90%; RTT mínimo para 50 km e 2000 km; custo mensal (VPN: U$ 40 fixos mais U$ 0,09 por GB; dedicado: U$ 900 mais U$ 0,02 por GB) para 500, 5000 e 50000 GB; e redundância com disponibilidade de 99,5% por enlace. A saída é a real. Dados em trânsito devem ser protegidos como visto em «Criptografia em repouso e em trânsito».',
            `# Valores FICTICIOS de rede e custo
def horas_para(tb, gbps, eficiencia):
    bits = tb * 8 * 10**12
    return bits / (gbps * 10**9 * eficiencia) / 3600

print('5 TB por VPN (1 Gbps, 70%):', round(horas_para(5, 1, 0.7), 1), 'h')
print('5 TB por link dedicado (10 Gbps, 90%):', round(horas_para(5, 10, 0.9), 1), 'h')

def rtt_ms(km, extra_ms=2):
    return 2 * km / 200000 * 1000 + extra_ms   # luz na fibra ~200000 km/s

print('RTT minimo 50 km:', round(rtt_ms(50), 1), 'ms | 2000 km:', round(rtt_ms(2000), 1), 'ms')

def custo_mes(fixo, por_gb, gb):
    return fixo + por_gb * gb

for gb in (500, 5000, 50000):
    vpn = custo_mes(40, 0.09, gb)
    dedicado = custo_mes(900, 0.02, gb)
    print(gb, 'GB/mes: VPN U$', round(vpn, 2), '| dedicado U$', round(dedicado, 2))

a = 0.995
print('um enlace', a, '| dois independentes', round(1 - (1 - a) ** 2, 6))
print('minutos fora por mes (30 d): um', round(30 * 24 * 60 * (1 - a)), '| dois', round(30 * 24 * 60 * (1 - a) ** 2, 1))

# --- saída real (executado nesta máquina) ---
# 5 TB por VPN (1 Gbps, 70%): 15.9 h
# 5 TB por link dedicado (10 Gbps, 90%): 1.2 h
# RTT minimo 50 km: 2.5 ms | 2000 km: 22.0 ms
# 500 GB/mes: VPN U$ 85.0 | dedicado U$ 910.0
# 5000 GB/mes: VPN U$ 490.0 | dedicado U$ 1000.0
# 50000 GB/mes: VPN U$ 4540.0 | dedicado U$ 1900.0
# um enlace 0.995 | dois independentes 0.999975
# minutos fora por mes (30 d): um 216 | dois 1.1`
          ),
          sl(
            'Leitura da conta',
            'A VPN levou 15,9 h para 5 TB e o link, 1,2 h. Em custo, a VPN ganha em baixo volume (U$ 85 contra U$ 910 para 500 GB) e perde em alto volume (U$ 4540 contra U$ 1900 para 50000 GB): o ponto de equilíbrio fica em torno de 12300 GB/mês. Com dois enlaces independentes, os minutos fora por mês caem de 216 para cerca de 1,1. Os números são fictícios: o que vale é o método: calcule tempo, custo e disponibilidade com os seus volumes antes de contratar.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a principal vantagem de uma VPN site a site sobre um link dedicado?', 'b', [
          'Tem latência sempre menor e mais estável',
          'Sobe em minutos, custa menos e já usa túnel cifrado, sem contratar enlace físico',
          'Garante vazão maior que a de um enlace físico',
          'Dispensa o plano de endereçamento'
        ], 'A VPN é rápida de montar, barata e cifrada. Latência estável e vazão alta são pontos fortes do link dedicado; o endereçamento sem sobreposição continua necessário.'),
        mcq('q2', 'Uma empresa contrata um link dedicado e assume que os dados já estão criptografados. Qual é o problema?', 'c', [
          'O link dedicado passa pela internet pública, como a VPN, só que com contrato diferente',
          'Link dedicado só aceita voz',
          'Enlace privado não é, por si só, cifrado: pode ser preciso cifrar por cima',
          'O provedor lê os dados por padrão'
        ], 'Privado não significa cifrado; para dados confidenciais cifra-se por cima (TLS ou VPN). O link não passa pela internet pública e não se limita a voz; ler dados não é o padrão.'),
        mcq('q3', 'Dois enlaces independentes têm, cada um, disponibilidade de 99% e as falhas são independentes. Qual é a disponibilidade conjunta?', 'c', [
          '99%, igual à de um enlace isolado',
          '98%, somando as indisponibilidades dos dois',
          '99,99%',
          '100%, pois a redundância elimina a falha'
        ], 'A conta é 1 - (1 - 0,99)^2 = 0,9999, ou 99,99%. Manter 99% ignora a redundância, 98% vem de somar as falhas e 100% é impossível.'),
        fill('q4', 'Complete a fórmula da disponibilidade conjunta de dois enlaces independentes (a é a disponibilidade de cada um).', `a = 0.995
conjunta = 1 - (1 - a) ** ___
print(conjunta)`, ['2'], 'Dois enlaces em paralelo falham juntos com probabilidade (1 - a) ao quadrado, então a conjunta é 1 - (1 - a)^2.'),
        mcq('q5', 'Uma aplicação local faz 300 chamadas síncronas à nuvem para completar uma tela, e o RTT é de 22 ms. Qual é o tempo mínimo só de espera de rede?', 'b', [
          'Cerca de 22 ms, pois a espera acontece uma só vez',
          'Cerca de 6,6 s, pois 300 x 22 ms',
          'Cerca de 0,07 s',
          'Cerca de 300 ms, 1 ms por chamada'
        ], 'Chamadas síncronas em sequência somam: 300 x 22 ms = 6600 ms. Paralelas seriam 22 ms, mas o enunciado diz síncronas; as demais não vêm dessa conta.'),
        mcq('q6', 'Dois links "independentes" passam pelo mesmo cabo e pelo mesmo fornecedor. O que isso significa para a redundância?', 'c', [
          'A redundância é dobrada',
          'Não há risco, pois são dois contratos',
          'Falham juntos, então a redundância real é bem menor do que a que o desenho promete',
          'O tráfego passa a ser cifrado'
        ], 'A fórmula de 1 - (1 - a)^2 supõe falhas independentes; causa comum as invalida. Contratos separados não fazem os caminhos independentes e a cifra é outro assunto.'),
        mcq('q7', 'Uma empresa transfere cerca de 50000 GB por mês. Com os custos fictícios da lição (VPN: U$ 40 + U$ 0,09/GB; dedicado: U$ 900 + U$ 0,02/GB), qual é mais barato?', 'b', [
          'A VPN, por ter o custo fixo menor e portanto a conta total menor em qualquer volume',
          'O dedicado: cerca de U$ 1900 contra U$ 4540 da VPN',
          'Têm o mesmo custo',
          'Nenhum, pois ambos são gratuitos'
        ], 'Em volume alto, o custo por GB domina: 900 + 0,02 x 50000 = 1900 contra 40 + 0,09 x 50000 = 4540. O custo fixo baixo da VPN só vence em volumes pequenos.'),
        fill('q8', 'Complete com a unidade: a luz na fibra anda cerca de 200000 ___ por segundo.', `velocidade_fibra = 200000   # ___/s`, ['km', 'quilometros', 'quilômetros'], 'A propagação na fibra é de cerca de 200000 km/s, base do cálculo do RTT mínimo por distância.')
      ]
    },
    {
      id: 'cci-11-balanceadores-camadas-4-e-7',
      title: 'Balanceadores: camadas 4 e 7',
      goal: 'Distinguir balanceamento de camada 4 e de camada 7, comparar algoritmos, entender afinidade de sessão e verificação de saúde.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Balanceador: duas famílias',
            'O balanceador de carga distribui os pedidos entre vários servidores, como visto no curso iniciante. Há duas famílias, nomeadas pelas camadas do modelo de redes. O de camada 4 trabalha com endereços IP e portas (TCP/UDP): encaminha a conexão sem olhar o conteúdo; é rápido e serve para qualquer protocolo. O de camada 7 entende a aplicação, tipicamente HTTP: lê o caminho da URL, o domínio e os cabeçalhos e decide por eles, e pode terminar o TLS (decifrar na entrada, centralizando certificados). Em troca de mais recursos, tem mais processamento por pedido. Escolha: protocolos não HTTP ou desempenho bruto, camada 4; roteamento por conteúdo, camada 7.'
          ),
          sl(
            'Roteamento na camada 7',
            'Com a camada 7 é possível enviar /api para um grupo de servidores, /img para outro e o restante para o site: um único endereço público para vários serviços. Também dá para rotear por domínio, por cabeçalho (versão do app) ou dividir uma parcela do tráfego para uma versão nova (canário). Cuidado de segurança: o balanceador é a porta de entrada; mantenha TLS atualizado, só aceite o necessário e registre os acessos sem guardar conteúdo pessoal (por exemplo, não registre tokens ou dados em parâmetros de URL).'
          ),
          sl(
            'Algoritmos de distribuição',
            'Rodízio (round robin): um servidor após o outro, simples e bom quando pedidos e servidores são parecidos. Ponderado: servidores maiores recebem mais, por peso. Menos conexões (ou menos carga): o pedido vai ao servidor mais livre, melhor quando a duração dos pedidos varia ou os servidores têm velocidades diferentes. Hash de IP: o mesmo cliente sempre cai no mesmo servidor, uma forma simples de afinidade. Erro comum: usar rodízio com pedidos de duração muito desigual, fazendo um servidor acumular fila enquanto outro fica ocioso.'
          ),
          sl(
            'Afinidade de sessão e verificação de saúde',
            'Afinidade de sessão (sticky session) mantém um usuário no mesmo servidor, por cookie ou por IP, útil quando a sessão fica na memória do servidor. Desvantagens: desequilibra a carga e, se o servidor cai, a sessão se perde. O melhor design é guardar a sessão fora do servidor (cache ou banco) e dispensar a afinidade. A verificação de saúde testa periodicamente cada servidor (uma porta aberta ou uma URL de saúde) e retira do sorteio quem falha por um número de tentativas, recolocando quando volta. Cuidados: a URL de saúde deve refletir a capacidade de atender (não apenas "o processo existe"), mas sem depender de componentes externos a ponto de derrubar todos os servidores por uma falha parcial.'
          ),
          sl(
            'Simulação',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Três servidores, sendo o c lento (cada pedido dura 4 ticks contra 1 dos outros). Comparamos rodízio e "menos conexões" (aqui, o servidor com menos trabalho pendente) em 60 ticks, mostramos o roteamento por caminho da camada 7 e a retirada de um servidor doente do sorteio. A semente fixa torna a saída reproduzível; ela é a real.',
            `import random

# Tres servidores; o 'c' esta lento (cada pedido dura mais). Tempo em ticks.
duracao = {'a': 1, 'b': 1, 'c': 4}

def simular(algoritmo, n_pedidos=60, seed=7):
    rnd = random.Random(seed)
    ocupado_ate = {s: 0 for s in duracao}     # quando cada servidor termina o que faz
    contagem = {s: 0 for s in duracao}
    pior_espera = 0
    proximo = 0
    for t in range(n_pedidos):
        # chegam 1 ou 2 pedidos por tick
        for _ in range(rnd.choice([1, 2])):
            ativos = {s: max(0, ocupado_ate[s] - t) for s in duracao}
            if algoritmo == 'rodizio':
                s = list(duracao)[proximo % 3]
                proximo += 1
            else:  # menos conexoes: escolhe o menos ocupado
                s = min(ativos, key=lambda x: (ativos[x], x))
            inicio = max(t, ocupado_ate[s])
            ocupado_ate[s] = inicio + duracao[s]
            contagem[s] += 1
            pior_espera = max(pior_espera, inicio - t)
    return contagem, pior_espera

for alg in ('rodizio', 'menos conexoes'):
    print(alg, simular(alg))

# camada 7: roteamento pelo caminho da URL
rotas = {'/api': ['api-1', 'api-2'], '/img': ['estatico-1'], '/': ['web-1']}
def rotear(caminho):
    for prefixo in sorted(rotas, key=len, reverse=True):
        if caminho.startswith(prefixo):
            return rotas[prefixo][0]
for c in ['/api/pedidos', '/img/logo.png', '/inicio']:
    print(c, '->', rotear(c))

# verificacao de saude: servidor fora sai do sorteio
saude = {'a': True, 'b': True, 'c': False}
print('servidores recebendo trafego:', [s for s, ok in saude.items() if ok])

# --- saída real (executado nesta máquina) ---
# rodizio ({'a': 29, 'b': 28, 'c': 28}, 50)
# menos conexoes ({'a': 60, 'b': 25, 'c': 0}, 0)
# /api/pedidos -> api-1
# /img/logo.png -> estatico-1
# /inicio -> web-1
# servidores recebendo trafego: ['a', 'b']`
          ),
          sl(
            'O que a saída mostra',
            'No rodízio, os três servidores recebem quantidades parecidas (29, 28 e 28 pedidos), e o lento c acumula fila: o pior pedido esperou 50 ticks. Em "menos conexões", a carga vai para os servidores rápidos (a e b) e a espera máxima foi 0; c ficou sem pedidos porque nunca foi o mais livre. O roteamento pelo prefixo da URL manda /api para api-1, /img para estatico-1 e o resto para web-1. Por fim, o servidor c, com saúde falhando, não recebe tráfego. Lição: o algoritmo deve combinar com a variação de duração dos pedidos.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a diferença principal entre balanceador de camada 4 e de camada 7?', 'd', [
          'A camada 4 só funciona com HTTP e a camada 7 com qualquer protocolo',
          'A camada 7 não consegue terminar TLS porque não vê a conexão',
          'Não há diferença prática entre os dois tipos de balanceador',
          'A camada 7 lê HTTP; a camada 4 usa IP e porta'
        ], 'A camada 4 encaminha conexões sem olhar o conteúdo; a 7 lê HTTP. O de camada 4 serve a qualquer protocolo, e o de camada 7 pode terminar TLS.'),
        mcq('q2', 'Uma única URL pública deve enviar /api para servidores de aplicação e /img para um grupo de arquivos estáticos. Qual balanceador resolve?', 'd', [
          'O de camada 4, que lê o caminho da URL antes de encaminhar a conexão',
          'Nenhum: são necessários dois endereços públicos',
          'Só um servidor DNS',
          'O de camada 7, que roteia pelo caminho da URL'
        ], 'Só a camada 7 enxerga o caminho. A camada 4 vê apenas IP e porta, e um endereço só atende vários serviços com roteamento por conteúdo.'),
        mcq('q3', 'Os pedidos têm duração muito diferente (alguns de 10 ms, outros de 3 s). Qual algoritmo tende a funcionar melhor?', 'c', [
          'Rodízio, que distribui em ordem sem considerar a carga atual de cada servidor',
          'Hash de IP, que fixa o cliente',
          'Menos conexões, pois envia o pedido ao servidor mais livre',
          'Sorteio de um único servidor'
        ], 'Com durações desiguais, olhar a carga evita acumular fila em um servidor. Rodízio e hash ignoram o estado, e um único servidor anula o balanceamento.'),
        fill('q4', 'Complete com o recurso que retira do sorteio o servidor que deixou de responder.', `saude = {"a": True, "b": True, "c": False}
# verificação de ___ remove c do sorteio`, ['saude', 'saúde', 'health'], 'A verificação de saúde testa periodicamente os servidores e retira os que falham.'),
        mcq('q5', 'Uma aplicação guarda a sessão na memória do servidor e usa afinidade. O servidor cai. O que acontece com os usuários dele?', 'b', [
          'Mantêm a sessão, pois a afinidade a replica',
          'Perdem a sessão, pois ela estava só na memória daquele servidor e a afinidade não a replica',
          'São migrados com a sessão intacta',
          'Nada: sessões não dependem do servidor'
        ], 'A afinidade só aponta o usuário a um servidor, e não replica a sessão: se ele cai, a sessão some. A solução é guardar sessões fora do servidor.'),
        mcq('q6', 'Uma URL de verificação de saúde responde "ok" mesmo quando a aplicação perdeu a conexão com seu banco. Qual é o problema?', 'b', [
          'O balanceador passa a cifrar o tráfego em excesso, o que deixa as respostas mais lentas para os usuários',
          'O balanceador continua enviando pedidos a servidores que não conseguem atender',
          'O banco de dados se torna público',
          'A afinidade de sessão é desativada'
        ], 'Uma verificação que não reflete a capacidade de atender mantém servidores doentes no sorteio. Não tem efeito sobre cifragem, exposição do banco ou afinidade.'),
        mcq('q7', 'Qual é uma desvantagem da afinidade de sessão por IP?', 'c', [
          'Impede o uso de HTTPS entre o cliente e o balanceador de carga',
          'Obriga o uso de balanceador de camada 4 em vez de camada 7',
          'Muitos usuários atrás do mesmo IP caem no mesmo servidor',
          'Aumenta a latência das consultas de DNS feitas pelos clientes'
        ], 'Muitos clientes podem compartilhar um IP (por exemplo, atrás de NAT) e sobrecarregar um servidor. Nada disso impede HTTPS, obriga a camada 4 ou muda o DNS.'),
        fill('q8', 'Complete com o algoritmo em que um servidor recebe cada pedido na sua vez, em ordem.', `algoritmo = "___"   # round robin, em português`, ['rodizio', 'rodízio'], 'O rodízio (round robin) entrega um pedido a cada servidor em sequência.')
      ]
    },
    {
      id: 'cci-12-dns-roteamento-e-verificacao-de-saude',
      title: 'DNS: roteamento e verificação de saúde',
      goal: 'Usar o DNS como camada de roteamento com políticas simples, ponderada, por latência e de failover, e entender o efeito do TTL.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'DNS além de traduzir nomes',
            'O DNS traduz nomes em endereços IP (veja o curso de Redes para a hierarquia e o funcionamento). Em um serviço de DNS de nuvem, a resposta pode ser decidida por uma política de roteamento: o mesmo nome (por exemplo, app.example.com) devolve endereços diferentes conforme a regra. Assim o DNS vira uma camada de balanceamento ENTRE regiões ou entre ambientes, enquanto o balanceador de «Balanceadores: camadas 4 e 7» distribui DENTRO de um grupo de servidores.'
          ),
          sl(
            'As políticas',
            'Simples: um nome devolve um ou vários endereços; o cliente escolhe. Ponderada: cada resposta tem um peso (por exemplo, 70 e 30), útil para migração gradual e para testar uma versão nova com poucos usuários. Por latência: devolve a região com menor latência para a localização de quem pergunta; melhora a experiência. Failover: há um endereço principal e um secundário; o secundário só é devolvido se o principal estiver doente. Existem ainda políticas por localização geográfica (útil para conformidade com residência de dados: manter europeus na região europeia, por exemplo; consulte orientação jurídica sobre o que se aplica ao seu caso).'
          ),
          sl(
            'Verificação de saúde no DNS',
            'O serviço de DNS pode testar periodicamente cada endereço (por uma conexão ou uma URL) a partir de vários pontos e marcar como doente o que falha. Respostas de endereços doentes deixam de ser entregues; isso permite o failover automático. Limites: o DNS não vê o tráfego, só sabe o resultado do teste; a detecção leva um intervalo de testes vezes o número de falhas toleradas; e, mais importante, os clientes e resolvedores guardam respostas em cache, como mostra o TTL a seguir.'
          ),
          sl(
            'TTL: o preço da troca rápida',
            'TTL (tempo de vida) é por quanto tempo uma resposta de DNS pode ser guardada em cache. TTL baixo (30 a 60 segundos): mudanças e failovers chegam rápido aos clientes, mas há mais consultas ao DNS. TTL alto (horas): menos consultas e mais estabilidade, porém, depois de uma falha, os clientes continuam indo ao endereço antigo até o cache expirar. Resolvedores de terceiros podem até estender o TTL. Boa prática: baixar o TTL antes de uma migração planejada e subir de volta depois. Erro comum: configurar failover automático com TTL de uma hora e estranhar que o site fique fora do ar para muitos usuários por tanto tempo.'
          ),
          sl(
            'Simulação',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A função responder implementa as quatro políticas entre duas regiões (sao-paulo e virginia). Medimos mil respostas por política, vemos como cada cliente é roteado por latência e, depois, simulamos uma falha em sao-paulo no minuto 12 com TTLs de 1, 5 e 30 minutos, contando os minutos em que os pedidos ainda iam ao servidor caído. Semente fixa; a saída é a real.',
            `import random

regioes = {'sao-paulo': 'IP-A (192.0.2.1)', 'virginia': 'IP-B (192.0.2.2)'}
latencia = {('cliente-br', 'sao-paulo'): 15, ('cliente-br', 'virginia'): 120,
            ('cliente-us', 'sao-paulo'): 120, ('cliente-us', 'virginia'): 20}
saudavel = {'sao-paulo': True, 'virginia': True}

def responder(politica, cliente, rnd):
    vivos = [r for r in regioes if saudavel[r]]
    if politica == 'simples':
        return rnd.choice(vivos)
    if politica == 'ponderada':
        return rnd.choices(vivos, weights=[{'sao-paulo': 70, 'virginia': 30}[r] for r in vivos])[0]
    if politica == 'latencia':
        return min(vivos, key=lambda r: latencia[(cliente, r)])
    if politica == 'failover':
        return 'sao-paulo' if saudavel['sao-paulo'] else 'virginia'

rnd = random.Random(3)
for pol in ('simples', 'ponderada', 'latencia', 'failover'):
    amostra = [responder(pol, 'cliente-br', rnd) for _ in range(1000)]
    print(pol, '-> sao-paulo:', amostra.count('sao-paulo'), 'virginia:', amostra.count('virginia'))

# TTL: o resolvedor guarda a resposta e nao pergunta de novo ate expirar
def falhas(ttl, falha_em=12, minutos=60):
    cache, expira, perdidos = None, -1, 0
    for t in range(minutos):
        saudavel['sao-paulo'] = t < falha_em
        if t >= expira:
            cache = responder('failover', 'cliente-br', rnd)
            expira = t + ttl
        if not saudavel[cache]:
            perdidos += 1
    return perdidos

for ttl in (1, 5, 30):
    print('TTL', ttl, 'min -> minutos com pedidos indo ao servidor caido:', falhas(ttl))

# a politica por latencia escolhe a regiao mais proxima de cada cliente
saudavel['sao-paulo'] = True
for cliente in ('cliente-br', 'cliente-us'):
    print(cliente, '->', responder('latencia', cliente, rnd))

# --- saída real (executado nesta máquina) ---
# simples -> sao-paulo: 498 virginia: 502
# ponderada -> sao-paulo: 747 virginia: 253
# latencia -> sao-paulo: 1000 virginia: 0
# failover -> sao-paulo: 1000 virginia: 0
# TTL 1 min -> minutos com pedidos indo ao servidor caido: 0
# TTL 5 min -> minutos com pedidos indo ao servidor caido: 3
# TTL 30 min -> minutos com pedidos indo ao servidor caido: 18
# cliente-br -> sao-paulo
# cliente-us -> virginia`
          ),
          sl(
            'Leitura',
            'A política simples dividiu quase meio a meio (498 e 502); a ponderada, perto de 70 e 30 (747 e 253). Por latência, o cliente do Brasil foi para sao-paulo e o dos EUA, para virginia. No failover, enquanto sao-paulo está saudável, ela recebe tudo. Com a falha no minuto 12, TTL de 1 minuto não perdeu nenhum minuto, TTL de 5 perdeu 3 e TTL de 30 perdeu 18. Em ambientes reais, o resultado também depende do intervalo de verificação e dos resolvedores; use TTL baixo nos registros que fazem failover.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual política de DNS é a mais adequada para enviar 10% dos usuários a uma versão nova e 90% à versão atual?', 'a', [
          'Ponderada, com pesos 90 e 10',
          'Por latência, que escolhe a região mais próxima de cada cliente',
          'Failover',
          'Simples, com um único endereço'
        ], 'Pesos controlam a proporção de respostas, e é isso que permite a migração gradual. Latência considera proximidade, failover só atua em caso de falha e um endereço único não divide.'),
        mcq('q2', 'Qual política devolve a região mais próxima do cliente para melhorar a experiência?', 'a', [
          'Por latência, que escolhe a região de menor latência para quem pergunta',
          'Ponderada, que divide por pesos',
          'Simples, que devolve qualquer endereço',
          'Failover, que só troca se houver falha'
        ], 'A política por latência escolhe a região de menor latência para quem pergunta. As outras dividem por peso, sorteiam ou só trocam em falha.'),
        mcq('q3', 'O endereço principal falha e o TTL do registro é de 30 minutos. O que mais provavelmente acontece?', 'c', [
          'Os clientes trocam de endereço no mesmo segundo, ignorando o cache dos resolvedores',
          'O DNS cria um novo servidor sozinho',
          'Muitos clientes continuam indo ao endereço antigo até o cache expirar',
          'Os clientes perdem o acesso ao DNS'
        ], 'Respostas em cache são reutilizadas até o TTL expirar, atrasando o failover. A troca instantânea, a criação de servidor e a perda do DNS não decorrem do TTL.'),
        fill('q4', 'Complete com a sigla do tempo em que uma resposta de DNS pode ser guardada em cache.', `registro = {"nome": "app.example.com", "___": 60}   # segundos de cache`, ['ttl'], 'TTL (time to live) define quanto tempo a resposta pode ser guardada em cache.'),
        mcq('q5', 'Qual cuidado a equipe deve tomar antes de uma migração planejada que mudará o endereço de um serviço?', 'd', [
          'Subir o TTL ao máximo para reduzir consultas durante a troca',
          'Apagar o registro DNS antes da migração',
          'Desligar a verificação de saúde durante a mudança',
          'Baixar o TTL com antecedência'
        ], 'TTL baixo antes da troca reduz o tempo em que clientes usam o endereço antigo. Subir o TTL piora, apagar o registro derruba o serviço e a verificação de saúde ajuda.'),
        mcq('q6', 'Um DNS com failover e verificação de saúde testa a cada 30 segundos e tolera 3 falhas seguidas. Qual é o efeito?', 'a', [
          'A detecção leva cerca de 90 segundos, além do TTL',
          'A detecção é imediata, porque o teste roda a cada 30 segundos sem contar falhas',
          'O failover ocorre antes da falha',
          'O teste dispensa o TTL'
        ], 'Intervalo vezes o número de falhas dá cerca de 90 s, e os caches ainda somam o TTL. Detecção imediata e antecipada não existem, e o TTL continua valendo.'),
        mcq('q7', 'Por que o DNS por si só não substitui um balanceador de carga dentro de uma região?', 'b', [
          'Porque ele não consegue devolver mais de um endereço por nome',
          'Porque ele não vê o tráfego nem a carga em tempo real e depende de caches nos clientes',
          'Porque o DNS só funciona com IPv6',
          'Porque o balanceador usa sempre criptografia e o DNS não'
        ], 'O DNS decide na resolução do nome e não acompanha cada conexão; os caches atrasam as mudanças. Ele pode devolver vários endereços e funciona com IPv4 e IPv6.'),
        fill('q8', 'Complete com a política em que um endereço secundário só é devolvido se o principal estiver doente.', `politica = "___"   # principal e secundário`, ['failover'], 'No failover, o secundário só entra em cena quando a verificação de saúde marca o principal como doente.')
      ]
    },
    {
      id: 'cci-53-tls-e-certificados-na-pratica',
      title: 'TLS e certificados na prática',
      goal: 'Entender onde o TLS é terminado, como a cadeia de certificados é validada, por que a expiração vira incidente e como inventariar validades com alerta de renovação, sem implementar criptografia.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Certificado: ligar um nome a uma chave',
            'Em «Criptografia em repouso e em trânsito» você viu que o TLS cifra os dados em trânsito. Falta uma peça: como o navegador sabe que está falando com www.example.com e não com um impostor? A resposta é o certificado: um documento digital que liga um nome (por exemplo www.example.com) a uma chave pública e é assinado por uma autoridade certificadora (CA), uma organização em que navegadores e sistemas operacionais já confiam por padrão. O servidor guarda a chave privada correspondente (o segredo que prova que ele é o dono do certificado) e o cliente confere a assinatura da CA, o nome e a validade. Esta lição NÃO implementa criptografia: isso é trabalho de bibliotecas testadas; aqui você aprende a operar certificados em nuvem. Erro comum: achar que o cadeado do navegador garante que o site é honesto; ele só garante que a conexão é cifrada e que o nome confere com o certificado.'
          ),
          sl(
            'A cadeia de certificados',
            'Quase nunca a CA assina o certificado do seu servidor diretamente com a chave que fica no navegador. O normal é uma cadeia: o certificado do servidor (a folha) é assinado por um certificado intermediário, que é assinado pela raiz, e só a raiz já vem instalada no cliente. Para confiar, o cliente sobe a cadeia da folha até uma raiz conhecida. Por isso o servidor deve enviar a folha MAIS os intermediários. Erro comum: instalar só a folha. Alguns navegadores conseguem buscar o intermediário que falta e "funciona no meu computador", enquanto bibliotecas de API, aplicativos e outros servidores recusam a conexão. A cadeia é validada em cada elo: assinatura correta, nome compatível, dentro da validade e não revogado.'
          ),
          sl(
            'Onde terminar o TLS: balanceador ou servidor',
            'Terminar o TLS é o ponto em que a conexão cifrada é decifrada. Terminação no balanceador: o balanceador guarda o certificado e a chave, decifra a conexão e repassa ao servidor. Vantagens: um só lugar para instalar e renovar certificados, e o balanceador de camada 7 (veja «Balanceadores: camadas 4 e 7») consegue ler o caminho da URL para rotear. Desvantagem: se o trecho interno seguir sem cifra, o tráfego entre balanceador e servidor viaja em texto claro dentro da rede; a mitigação é recifrar (nova conexão TLS até o servidor) quando os dados forem sensíveis. Terminação no servidor (passagem direta, camada 4): a conexão chega cifrada até a aplicação, ponta a ponta, mas cada servidor precisa do certificado e da chave, o que multiplica cópias do segredo e o trabalho de renovação, e o balanceador não enxerga o conteúdo. Não existe resposta única: depende do que você precisa proteger e rotear.'
          ),
          sl(
            'Nomes, curingas e chaves privadas',
            'Um certificado vale para os nomes listados nele. O certificado curinga (wildcard) *.loja.example.com cobre UM nível: api.loja.example.com e www.loja.example.com sim; a.b.loja.example.com e o próprio loja.example.com não (este precisa constar como nome extra). Curinga é cômodo, mas amplia o raio de impacto: se a chave vazar, todos os subdomínios ficam expostos. A chave privada é o ativo mais sensível: guarde em cofre de segredos ou em serviço gerenciado de certificados (a chave nunca precisa ser vista por pessoas), com permissão mínima (veja «IAM: papéis, políticas e privilégio mínimo»), jamais em repositório de código, imagem de contêiner, chat ou e-mail. Se houver suspeita de vazamento, o certificado deve ser revogado e um novo emitido com chave nova. Exemplos usam placeholders como <CHAVE-PRIVADA>.'
          ),
          sl(
            'Validade, renovação automática e expiração como incidente',
            'Todo certificado tem data de validade (curta de propósito, para limitar o dano de um vazamento). Quando vence, os clientes passam a recusar a conexão: para o usuário, o site "cai" com um aviso; para as integrações, as chamadas falham. É um incidente clássico, totalmente evitável. A defesa é a renovação automática: o provedor (ou um agente) pede um novo certificado antes do vencimento, comprovando o controle do domínio, por exemplo criando um registro DNS temporário (veja «DNS: roteamento e verificação de saúde»), e o instala sem intervenção humana. Mas automação também falha: um registro removido, uma permissão revogada, um limite de emissão. Por isso, mesmo com renovação automática, monitore a data real de expiração e alerte com antecedência (por exemplo 30 dias, e escalonando se faltar menos de 14 sem renovação automática). O que você mede é o certificado que está sendo servido, não o que "deveria" ter sido renovado.'
          ),
          sl(
            'Simulação: inventário de validade com alerta',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Nomes e datas são fictícios e a data "de hoje" é fixa para a saída ser reproduzível. A lista certificados guarda nome, validade e se a renovação automática está ligada. dias é a subtração de duas datas (um timedelta, e .days dá o inteiro). A função classificar aplica a regra: negativo é EXPIRADO; 14 dias ou menos SEM renovação automática é URGENTE; 30 dias ou menos é RENOVAR; senão, ok. O código foi executado de verdade e a saída abaixo é a real.',
            `from datetime import date

hoje = date(2026, 3, 1)
certificados = [
    ('www.example.com', date(2026, 3, 20), True),
    ('api.example.com', date(2026, 5, 30), True),
    ('*.loja.example.com', date(2026, 2, 25), False),
    ('painel.example.com', date(2026, 3, 10), False),
]

def classificar(dias, renovacao_automatica):
    if dias < 0:
        return 'EXPIRADO'
    if dias <= 14 and not renovacao_automatica:
        return 'URGENTE'
    if dias <= 30:
        return 'RENOVAR'
    return 'ok'

for nome, validade, auto in certificados:
    dias = (validade - hoje).days
    print(f'{nome:20} dias={dias:4} auto={auto!s:5} -> {classificar(dias, auto)}')

# --- saída real (executado nesta máquina) ---
# www.example.com      dias=  19 auto=True  -> RENOVAR
# api.example.com      dias=  90 auto=True  -> ok
# *.loja.example.com   dias=  -4 auto=False -> EXPIRADO
# painel.example.com   dias=   9 auto=False -> URGENTE`
          ),
          sl(
            'Lendo o resultado e armadilhas',
            'O certificado curinga está vencido há 4 dias e sem renovação automática: é o incidente em andamento. O do painel está a 9 dias do fim e sem automação: urgente. O www tem renovação automática, mas já entrou na janela de 30 dias, então o alerta serve de rede de segurança para confirmar que a renovação ocorreu. O da API está longe de vencer. Armadilhas: esquecer certificados internos e de ambientes de teste; manter a chave privada em vários lugares; usar um curinga para tudo; e inventariar só no papel, sem medir o certificado realmente servido. Segurança e privacidade: o inventário guarda nomes e datas, nunca chaves; nomes de host não devem embutir dados pessoais.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma loja precisa que o balanceador direcione /imagens para um grupo de servidores e /pedidos para outro, e os clientes acessam por HTTPS. Qual escolha de terminação de TLS viabiliza esse roteamento por caminho?', 'a', [
          'Terminar o TLS no balanceador, que decifra a requisição e consegue ler o caminho da URL antes de rotear',
          'Terminar no servidor, porque só ele conhece o caminho',
          'Passagem direta até o servidor, mantendo a conexão cifrada',
          'Desligar o TLS, pois o roteamento por caminho exige texto claro'
        ], 'Para ler o caminho da URL o balanceador precisa decifrar a conexão, o que acontece quando ele termina o TLS. Na passagem direta ele só vê bytes cifrados, e desligar o TLS expõe os dados sem necessidade.'),
        mcq('q2', 'Uma API parceira recusa a conexão com o seu servidor, mas o site abre normalmente no navegador do time. A cadeia enviada contém só o certificado do servidor. Qual é a causa mais provável?', 'b', [
          'O navegador usa uma raiz exclusiva que as bibliotecas das APIs não conhecem nem aceitam',
          'Falta o intermediário na cadeia; o navegador o completou sozinho, e a biblioteca da API não',
          'A chave privada do servidor expirou, e os navegadores comuns ignoram essa data de validade ao abrir páginas',
          'O certificado curinga cobre qualquer nível de subdomínio, então a API deveria aceitá-lo'
        ], 'Clientes simples exigem a cadeia completa; navegadores às vezes completam o elo que falta. A validade pertence ao certificado, as raízes confiáveis são amplamente compartilhadas e o curinga cobre só um nível.'),
        mcq('q3', 'Um certificado emitido para *.loja.example.com está instalado. Qual dos nomes abaixo ele cobre diretamente?', 'b', [
          'api.example.com, que pertence ao mesmo domínio raiz',
          'pagamentos.loja.example.com',
          'a.b.loja.example.com, com dois níveis antes do nome base',
          'loja.example.com, o próprio nome base sem subdomínio'
        ], 'O curinga substitui exatamente um rótulo à esquerda de loja.example.com. O nome base e subdomínios mais profundos exigem entradas próprias, e api.example.com está em outro ramo do domínio.'),
        fill('q4', 'Complete para calcular quantos dias faltam até a validade do certificado.', `from datetime import date

hoje = date(2026, 3, 1)
validade = date(2026, 3, 20)
dias = (validade - hoje).___
print(dias)`, ['days'], 'A subtração de duas datas dá um timedelta, e o atributo days devolve o número inteiro de dias: 19.'),
        mcq('q5', 'A equipe ativou a renovação automática e desligou o alerta de expiração para "reduzir ruído". Semanas depois, um registro DNS de validação foi apagado numa limpeza. O que provavelmente acontece?', 'b', [
          'O balanceador passa a aceitar conexões sem cifra para evitar indisponibilidade',
          'A renovação falha em silêncio e o certificado vence em produção, sem alerta algum',
          'O navegador renova o certificado sozinho ao notar o vencimento',
          'Nada, porque o provedor emite certificados vitalícios quando a renovação automática está ativa'
        ], 'Automação depende de condições (aqui, o registro de validação); se uma delas some, a falha é silenciosa até o vencimento. Certificados têm validade curta, o cliente não renova nada e o TLS não é rebaixado automaticamente.'),
        mcq('q6', 'Onde deve ficar a chave privada de um certificado usado por vinte servidores?', 'a', [
          'Em cofre de segredos ou serviço gerenciado de certificados, com permissão mínima',
          'Dentro da imagem do contêiner, para cada novo servidor já nascer com ela',
          'Em uma pasta compartilhada da equipe, com o nome do arquivo difícil de adivinhar',
          'No repositório de código, junto da configuração, para os servidores acessarem o mesmo arquivo'
        ], 'A chave deve ter poucas cópias e acesso controlado e auditável. Repositório, imagem e pasta compartilhada espalham o segredo e permitem vazamento por qualquer pessoa ou processo com leitura.'),
        mcq('q7', 'Regra do inventário: negativo = EXPIRADO; até 14 dias sem renovação automática = URGENTE; até 30 dias = RENOVAR; senão ok. Um certificado tem 22 dias restantes e renovação automática desligada. Qual é a classificação?', 'a', [
          'RENOVAR, porque faltam mais de 14 dias e menos de 30',
          'URGENTE, porque falta menos de um mês e a renovação automática está desligada',
          'ok, porque ainda faltam semanas até o vencimento',
          'EXPIRADO, porque a renovação automática está desligada'
        ], 'Com 22 dias, não é negativo e passa de 14, então não é urgente; está dentro de 30, logo RENOVAR. Só seria ok com mais de 30 dias.'),
        fill('q8', 'Complete a condição que identifica um certificado já vencido.', `def vencido(dias_restantes):
    return dias_restantes < ___

print(vencido(-4))`, ['0'], 'Dias restantes negativos significam que a validade já passou; o limite é zero.')
      ]
    },
    {
      id: 'cci-13-cdn-cache-ttl-e-invalidacao',
      title: 'CDN: cache, TTL e invalidação',
      goal: 'Entender a chave de cache, o TTL, a invalidação e a proteção da origem em uma rede de entrega de conteúdo.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'CDN: cópias perto do usuário',
            'Uma CDN (rede de entrega de conteúdo) é um conjunto de servidores espalhados pelo mundo, chamados pontos de presença ou bordas. Em vez de cada usuário buscar o arquivo no servidor de origem (que pode estar a milhares de quilômetros), a borda mais próxima guarda uma cópia em cache e responde. Quando a borda já tem o conteúdo, é um acerto de cache (hit): resposta rápida e a origem não é incomodada. Quando não tem, é uma falha de cache (miss): a borda busca na origem, guarda e responde. A taxa de acerto (acertos divididos por pedidos) é a medida de saúde da CDN. Ela reduz latência, carga e custo de saída de dados da origem.'
          ),
          sl(
            'A chave de cache',
            'A chave de cache é o que a borda usa para decidir se dois pedidos são "o mesmo conteúdo". Em geral, é o domínio mais o caminho e, opcionalmente, parâmetros da URL (a parte depois do ?) e alguns cabeçalhos ou cookies. Dois erros opostos. Chave grande demais: se parâmetros de rastreio como utm=123 entram na chave, cada visitante gera uma entrada diferente do mesmo logo e a taxa de acerto cai a quase zero. Chave pequena demais: se uma página personalizada (com o nome do usuário) é cacheada sem cookie ou cabeçalho de identificação na chave, a borda pode entregar a página de um usuário a outro, um vazamento de dados pessoais. Regra: nunca cacheie respostas personalizadas ou autenticadas de forma compartilhada; cacheie conteúdo público e estático e configure a chave para ignorar o que não muda o conteúdo.'
          ),
          sl(
            'TTL e versionamento de nomes',
            'O TTL do cache define por quanto tempo a borda reaproveita a cópia sem consultar a origem; costuma vir dos cabeçalhos de cache da resposta da origem (como Cache-Control, sintaxe conforme a documentação do provedor e dos padrões HTTP) ou de uma configuração da CDN. TTL longo: mais acertos e menos custo, mas conteúdo antigo por mais tempo. TTL curto: conteúdo mais atual, mais idas à origem. A técnica mais robusta para arquivos estáticos é versionar o nome (logo.v2.png ou um hash no nome): cada versão é uma chave nova, o TTL pode ser longo e nada precisa ser invalidado.'
          ),
          sl(
            'Invalidação e origem protegida',
            'Invalidar é mandar remover da borda uma cópia antes do TTL expirar, por exemplo quando um arquivo foi corrigido. Atenção: a invalidação demora a se propagar pelas bordas, pode ter custo ou limites por pedido, e não substitui um bom desenho de versionamento. Proteger a origem é parte da segurança: se a origem aceita pedidos de qualquer um, os atacantes a acessam direto, contornando a CDN e suas proteções. Medidas: aceitar tráfego da origem apenas das bordas (por regras de rede ou por um cabeçalho secreto que a CDN acrescenta; o segredo fica no gestor de segredos, nunca no código), manter buckets privados com acesso só pela CDN e usar TLS entre a borda e a origem. Em «Objetos: consistência, versões e envio em partes» vimos os buckets; aqui o bucket de origem não deve ser público.'
          ),
          sl(
            'Simulação',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A classe Borda tem um cache com TTL e uma chave que pode ignorar parâmetros (como utm). Pedimos o mesmo logo com 10 parâmetros de rastreio diferentes em duas bordas (chave com tudo x ignorando utm), depois mudamos o arquivo na origem e mostramos o efeito de esperar, invalidar e do TTL expirando (o relógio é manual). A saída é a real.',
            `class Borda:
    def __init__(self, ttl, ignorar_params=()):
        self.ttl, self.ignorar, self.cache = ttl, set(ignorar_params), {}
        self.acertos = self.falhas = 0
        self.agora = 0
    def chave(self, caminho, params):
        uteis = tuple(sorted((k, v) for k, v in params.items() if k not in self.ignorar))
        return (caminho, uteis)
    def pedir(self, origem, caminho, params=None):
        k = self.chave(caminho, params or {})
        item = self.cache.get(k)
        if item and item[1] > self.agora:
            self.acertos += 1
            return item[0]
        self.falhas += 1
        conteudo = origem(caminho)
        self.cache[k] = (conteudo, self.agora + self.ttl)
        return conteudo
    def invalidar(self, caminho):
        for k in [k for k in self.cache if k[0] == caminho]:
            del self.cache[k]

versao = {'v': 'logo-v1'}
origem = lambda caminho: versao['v']

# o mesmo logo pedido com parametros de rastreio diferentes
pedidos = [{'utm': str(i)} for i in range(10)]
for nome, borda in (('chave com tudo', Borda(60)), ('ignora utm', Borda(60, ['utm']))):
    for p in pedidos:
        borda.pedir(origem, '/logo.png', p)
    print(nome, '| acertos', borda.acertos, '| idas a origem', borda.falhas)

borda = Borda(60, ['utm'])
borda.pedir(origem, '/logo.png')
versao['v'] = 'logo-v2'          # o arquivo mudou na origem
print('antes da invalidacao:', borda.pedir(origem, '/logo.png'))
borda.invalidar('/logo.png')
print('depois da invalidacao:', borda.pedir(origem, '/logo.png'))
borda.agora = 100                 # passou o TTL
borda.invalidar('/outro')
print('apos expirar sozinho (nova origem consultada):', borda.pedir(origem, '/logo.png'), '| idas:', borda.falhas)

# --- saída real (executado nesta máquina) ---
# chave com tudo | acertos 0 | idas a origem 10
# ignora utm | acertos 9 | idas a origem 1
# antes da invalidacao: logo-v1
# depois da invalidacao: logo-v2
# apos expirar sozinho (nova origem consultada): logo-v2 | idas: 3`
          ),
          sl(
            'Leitura',
            'Com a chave contendo tudo, os 10 pedidos foram todos falhas (0 acertos, 10 idas à origem); ignorando utm, foram 9 acertos e 1 ida. Depois de mudar o arquivo na origem, a borda ainda servia logo-v1 até a invalidação; após invalidar, passou a servir logo-v2; e, expirado o TTL, a nova consulta à origem teria buscado a versão nova de qualquer forma. Boas práticas: chave mínima e correta, TTL longo para conteúdo versionado, invalidação apenas para exceções e origem protegida. Lembre também de não registrar dados pessoais nos logs de borda (por exemplo, parâmetros de URL com identificadores).'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é o benefício principal de uma CDN para conteúdo estático?', 'b', [
          'Aumentar a capacidade de disco da origem para guardar mais arquivos estáticos que os usuários baixam',
          'Responder da borda mais próxima, reduzindo latência e carga na origem',
          'Criptografar o disco do usuário',
          'Substituir o banco de dados'
        ], 'A cópia na borda é entregue de perto do usuário e a origem é menos acionada. Capacidade de disco, criptografia do usuário e banco não são papéis da CDN.'),
        mcq('q2', 'O logo de um site é pedido com parâmetros de rastreio diferentes (utm=1, utm=2...). A taxa de acerto está perto de zero. Qual é a causa mais provável?', 'a', [
          'Parâmetros de rastreio entraram na chave de cache',
          'O TTL está longo demais para o tipo de arquivo servido',
          'A origem está protegida e rejeita pedidos da borda',
          'O arquivo é grande demais para ser guardado na borda'
        ], 'Cada valor de utm gera uma chave diferente, e nenhum pedido reaproveita a cópia. TTL longo aumentaria acertos, e proteção da origem e tamanho não explicam o fenômeno.'),
        mcq('q3', 'Uma página com o nome do usuário logado é cacheada pela CDN com a mesma chave para todos. Qual é o risco?', 'b', [
          'A página fica mais lenta para os usuários',
          'Um usuário pode receber a página personalizada de outro, expondo dados pessoais',
          'O TTL é ignorado pela borda',
          'A origem perde o certificado'
        ], 'Sem identificação do usuário na chave (ou sem cachear), a cópia de um é entregue a outros: vazamento de dados. Lentidão, TTL e certificado não são o problema.'),
        fill('q4', 'Complete com o nome do evento em que a borda já tinha o conteúdo e respondeu sem ir à origem.', `if chave in cache:
    acertos += 1   # ___ de cache (hit)`, ['acerto', 'hit'], 'Acerto de cache (hit) é quando a borda responde com a cópia que já tinha.'),
        mcq('q5', 'Para arquivos estáticos que mudam de vez em quando, qual estratégia evita depender de invalidações?', 'a', [
          'Versionar o nome do arquivo (logo.v2.png) e usar TTL longo',
          'Usar TTL de 1 segundo em tudo, para que o conteúdo mude quando necessário',
          'Desligar o cache',
          'Cachear só páginas personalizadas'
        ], 'Nome novo é chave nova: o conteúdo muda sem invalidar, e o TTL longo mantém acertos. TTL de 1 s e cache desligado perdem o benefício; páginas personalizadas não devem ser cacheadas assim.'),
        mcq('q6', 'O que significa proteger a origem de uma CDN?', 'b', [
          'Deixar o bucket de origem público para facilitar o acesso',
          'Aceitar na origem só tráfego vindo das bordas',
          'Gravar o segredo de acesso no código da página',
          'Desativar o TLS entre a borda e a origem para ganhar tempo'
        ], 'Restringir a origem às bordas evita contornar as proteções da CDN. As outras opções ampliam a exposição ou revelam segredos.'),
        mcq('q7', 'Após corrigir um arquivo na origem, a borda continua entregando a versão antiga. O que resolve imediatamente?', 'a', [
          'Invalidar o caminho do arquivo na CDN',
          'Reiniciar o servidor de origem e esperar a borda atualizar sozinha',
          'Aumentar o TTL',
          'Apagar o bucket e recriá-lo'
        ], 'A invalidação remove a cópia da borda antes do TTL. Reiniciar a origem não limpa o cache, aumentar o TTL prolonga a cópia antiga e recriar o bucket é desnecessário e perigoso.'),
        fill('q8', 'Complete com o nome do tempo que define por quanto tempo a borda reaproveita uma cópia.', `item = (conteudo, agora + ___)   # tempo de vida do cache`, ['ttl', 'self.ttl'], 'O TTL determina até quando a cópia é considerada válida na borda.')
      ]
    },
    {
      id: 'cci-14-autoescalonamento-politicas-e-esfriamento',
      title: 'Autoescalonamento: políticas e esfriamento',
      goal: 'Distinguir políticas de rastreamento de alvo, por etapas e agendadas, e entender aquecimento, esfriamento e oscilação.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O grupo de autoescalonamento',
            'Em «Autoescalonamento (visão)» você viu que a elasticidade é crescer e encolher automaticamente. O grupo de autoescalonamento é o componente que faz isso com instâncias: você define um mínimo, um máximo e uma capacidade desejada de instâncias, e uma política que ajusta o número desejado conforme uma métrica. O mínimo garante disponibilidade (use pelo menos 2 em zonas diferentes), o máximo limita o custo e protege as dependências (um banco que não aguenta mil conexões não deve receber mil servidores).'
          ),
          sl(
            'Três famílias de política',
            'Rastreamento de alvo: você escolhe uma métrica e um valor-alvo (por exemplo, CPU média em 60%), e o serviço ajusta a quantidade para manter a métrica perto do alvo, algo como desejado = arredondar para cima(carga / (capacidade por servidor x alvo)). É a mais simples e a mais usada. Por etapas: alarmes com faixas, cada uma com um passo (acima de 70%, some 2; acima de 90%, some 5); dá controle fino, com mais configuração. Agendada: a capacidade muda em horários conhecidos (começa o expediente, promoção marcada), sem esperar a métrica. As políticas se combinam: agendada antes do pico conhecido e rastreamento para o imprevisto.'
          ),
          sl(
            'Aquecimento, esfriamento e oscilação',
            'Uma instância nova não resolve a carga na hora: leva minutos para iniciar, carregar o sistema e passar na verificação de saúde. Esse é o tempo de aquecimento (warm-up); a métrica não deve contar a instância como pronta antes disso. O esfriamento (cooldown) é um intervalo depois de uma ação de escala no qual novas ações são adiadas, para que o efeito apareça na métrica. Sem ele ocorre a oscilação (flapping): sobe, desce, sobe, desce, pagando instâncias que mal chegam a trabalhar e deixando a carga sem atendimento durante o aquecimento. A regra comum é subir rápido e descer devagar, porque errar para menos custa disponibilidade e errar para mais custa só um pouco de dinheiro por pouco tempo.'
          ),
          sl(
            'Métrica, limites e cuidados',
            'A métrica deve cair quando se adicionam servidores: a utilização média de CPU serve para servidores de uso geral; para trabalhadores que consomem uma fila, o melhor é o tamanho da fila por trabalhador. Métricas que não respondem ao número de servidores (como o total de pedidos) causam escalas errôneas. Verifique a verificação de saúde (substituir instâncias doentes), os limites de cota do provedor e o tempo de aquecimento da imagem: imagens prontas (sem instalar tudo no boot) aquecem mais rápido. Em segurança, as instâncias criadas devem nascer da imagem aprovada, com permissões mínimas e sem segredos embutidos.'
          ),
          sl(
            'Simulação',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Cada servidor aguenta 100 pedidos/s, o alvo é 60% de utilização e a instância nova leva 3 minutos para ficar pronta. A carga alterna 150 e 400 pedidos/s, com quedas breves. Comparamos esfriamento de 0 e de 5 minutos, contando ações de escala e minutos com carga acima da capacidade. A saída é a real.',
            `import math

CAPACIDADE = 100          # pedidos por segundo que cada servidor aguenta
ALVO = 0.60               # alvo de utilizacao media
AQUECIMENTO = 3           # minutos ate um servidor novo ficar pronto

carga = [150] * 5 + ([400] * 3 + [150] * 1) * 5 + [150] * 10   # por minuto

def simular(esfriamento):
    prontos, chegando = 3, []          # chegando: lista de minutos em que ficam prontos
    ultimo = -999
    acoes = 0
    historico = []
    for t, c in enumerate(carga):
        prontos += sum(1 for x in chegando if x == t)
        chegando = [x for x in chegando if x > t]
        total = prontos + len(chegando)
        util = c / (prontos * CAPACIDADE)
        desejado = max(1, math.ceil(c / (CAPACIDADE * ALVO)))
        if t - ultimo >= esfriamento and desejado != total:
            if desejado > total:
                chegando += [t + AQUECIMENTO] * (desejado - total)
            else:
                prontos -= min(prontos - 1, total - desejado)
            acoes += 1
            ultimo = t
        historico.append(prontos)
    sobrecarga = sum(1 for t, c in enumerate(carga) if c > historico[t] * CAPACIDADE)
    return acoes, sobrecarga, max(historico)

for esf in (0, 5):
    acoes, sobrecarga, pico = simular(esf)
    print('esfriamento', esf, 'min -> acoes de escala:', acoes, '| minutos sobrecarregados:', sobrecarga, '| max servidores:', pico)

# agendado: a capacidade sobe antes do horario conhecido de pico
agenda = {5: 7}
print('agendado: as 5 min ja pede', agenda[5], 'servidores (sem esperar a metrica)')

# --- saída real (executado nesta máquina) ---
# esfriamento 0 min -> acoes de escala: 10 | minutos sobrecarregados: 15 | max servidores: 3
# esfriamento 5 min -> acoes de escala: 4 | minutos sobrecarregados: 9 | max servidores: 7
# agendado: as 5 min ja pede 7 servidores (sem esperar a metrica)`
          ),
          sl(
            'Leitura',
            'Sem esfriamento, houve 10 ações de escala e 15 minutos de sobrecarga, e o número de servidores prontos nunca passou de 3: o sistema encolhia a cada queda breve e as instâncias novas não chegavam a ficar prontas. Com esfriamento de 5 minutos, foram 4 ações e 9 minutos de sobrecarga, chegando a 7 servidores. Ainda houve sobrecarga porque o aquecimento atrasa a resposta; por isso a política agendada é útil para picos previsíveis. Boa prática: testar a política com carga controlada antes da produção.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma loja tem pico previsível todos os dias às 18h. Qual política é mais adequada para ter capacidade antes do pico?', 'b', [
          'Só rastreamento de alvo, que reage antes do pico',
          'Agendada, aumentando a capacidade no horário conhecido, antes de a métrica subir',
          'Reduzir o mínimo a zero',
          'Aumentar o esfriamento para horas'
        ], 'Quando o horário é conhecido, agendar evita esperar a métrica e o aquecimento. Rastreamento reage depois que a métrica sobe, e mínimo zero ou esfriamento enorme pioram a situação.'),
        mcq('q2', 'Com rastreamento de alvo em 60% de CPU, 5 servidores e a CPU média subindo a 90%, o que a política tende a fazer?', 'b', [
          'Remover servidores para economizar, pois a CPU alta indica sobra de capacidade na frota',
          'Adicionar servidores para trazer a média de volta perto de 60%',
          'Manter a quantidade e ignorar a métrica',
          'Desligar o balanceador'
        ], 'O objetivo da política é manter a métrica no alvo: com 90% a resposta é aumentar. Remover agravaria; ignorar e desligar o balanceador contrariam a política.'),
        mcq('q3', 'Qual é o objetivo do esfriamento (cooldown)?', 'c', [
          'Resfriar fisicamente os servidores para evitar superaquecimento',
          'Aumentar o número máximo de instâncias do grupo de escala',
          'Adiar novas escalas até o efeito aparecer',
          'Reduzir a latência das consultas de DNS dos clientes'
        ], 'O esfriamento evita escalar de novo antes de o resultado da ação anterior ser medido. Não tem relação com temperatura, com o máximo ou com DNS.'),
        fill('q4', 'Complete com o nome do fenômeno em que o grupo sobe e desce repetidamente por reagir rápido demais.', `acoes_de_escala = 10   # sem esfriamento ocorre ___ (flapping)`, ['oscilacao', 'oscilação', 'flapping'], 'A oscilação (flapping) é subir e descer repetidamente, pagando instâncias que quase não chegam a atender.'),
        mcq('q5', 'A carga é de 450 pedidos/s, cada servidor aguenta 100 e o alvo é 60% de utilização. Quantos servidores a fórmula de rastreamento pede?', 'a', [
          '8 servidores, pois o teto de 450 / 60 é 7,5',
          '5 servidores, pois 450 / 100 arredondado para cima, sem considerar o alvo',
          '4 servidores',
          '7 servidores, pois 7,5 arredondado para baixo'
        ], 'desejado = teto de 450 / (100 x 0,6) = teto de 7,5 = 8. Usar 5 ignora o alvo de 60%, 4 também ignora o alvo e arredonda para baixo, e 7 vem de arredondar para baixo, deixando a frota sem a folga desejada.'),
        mcq('q6', 'Por que a recomendação costuma ser "subir rápido, descer devagar"?', 'b', [
          'Porque descer instâncias é proibido pelos provedores',
          'Faltar capacidade custa disponibilidade, e sobrar custa só um pouco de dinheiro por pouco tempo',
          'Porque instâncias novas ficam prontas na hora',
          'Porque o mínimo é sempre igual ao máximo'
        ], 'Os custos dos erros são assimétricos: falta de capacidade derruba o serviço. Descer não é proibido, as instâncias levam minutos para ficar prontas, e mínimo igual ao máximo anularia o autoescalonamento.'),
        mcq('q7', 'Uma fila de tarefas é consumida por servidores trabalhadores. Qual métrica é melhor para escalar?', 'd', [
          'Total de pedidos por segundo, que independe do número de trabalhadores e por isso não indica sobra',
          'Idade do sistema operacional',
          'Tamanho do disco',
          'Tamanho da fila por trabalhador, que cai ao adicionar trabalhadores'
        ], 'A métrica deve responder ao número de servidores: fila por trabalhador responde. O total de pedidos não muda ao adicionar servidores, e idade do sistema ou disco não medem carga.'),
        fill('q8', 'Complete com a função que arredonda para cima, usada para calcular o número desejado de servidores.', `import math
desejado = math.___(carga / (capacidade * alvo))`, ['ceil'], 'ceil arredonda para cima: é melhor ter um servidor a mais do que a menos.')
      ]
    },
    {
      id: 'cci-15-alta-disponibilidade-multi-zona',
      title: 'Alta disponibilidade multi-zona',
      goal: 'Remover pontos únicos de falha, distribuir por zonas, planejar a capacidade após a perda de uma zona e calcular a disponibilidade em série e em paralelo.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Ponto único de falha',
            'Um ponto único de falha (SPOF) é qualquer componente cuja falha derruba o serviço inteiro: um servidor só, um banco só, um NAT só, uma zona só. Alta disponibilidade é projetar para que a falha de qualquer peça isolada não derrube o serviço. O primeiro exercício é listar todos os componentes do caminho (DNS, balanceador, servidores, banco, fila, saída de rede) e perguntar: se este cair, o que acontece? Zonas de disponibilidade (vistas em «Regiões, zonas e pontos de presença») são locais isolados dentro da região, com energia e rede independentes, e são a unidade natural de distribuição.'
          ),
          sl(
            'Distribuir por zonas e capacidade após a perda',
            'Distribuir é colocar instâncias em pelo menos duas ou, melhor, três zonas, atrás de um balanceador que também esteja em várias zonas. Mas existe um detalhe de capacidade: se uma zona falha, o que sobrou precisa aguentar toda a carga. Com N zonas iguais, perder uma deixa (N-1)/N da capacidade. Exemplo: carga de 450 pedidos/s com 3 zonas e 2 servidores de 100 por zona (600 no total): perdida uma zona, sobram 400 e o serviço fica sobrecarregado; com 3 por zona (900), sobram 600 e a carga cabe. Isso é o planejamento N+1: ter capacidade suficiente mesmo depois de perder uma zona. Custa mais, e é o preço da disponibilidade.'
          ),
          sl(
            'Em série e em paralelo',
            'A disponibilidade do conjunto depende de como os componentes se ligam. Em paralelo (redundância), o conjunto só cai se todos caírem: 1 - (1 - a)^n, supondo falhas independentes. Duas zonas de 99% dão 99,99% e três dão 99,9999%. Em série (uma cadeia em que todos são necessários), as disponibilidades se multiplicam e o resultado é igual ou pior que o do pior elo: servidores em três zonas (99,9999%) em série com um banco único de 99,5% resultam em cerca de 99,5%. A redundância de um elo não compensa um elo único. Por isso todo o caminho precisa ser analisado, inclusive o banco (próximas lições) e a saída de rede.'
          ),
          sl(
            'Saúde, failover e testes',
            'Failover é a troca automática para a capacidade que sobrou. Depende de verificação de saúde nos balanceadores e no DNS, e de dados disponíveis em todas as zonas (estado fora do servidor: banco replicado, objetos em armazenamento regional, sessões em cache compartilhado). Um failover que nunca foi testado costuma falhar quando necessário: faça exercícios controlados (desligar uma zona em um ambiente de teste, ou uma instância em produção com planejamento) e meça o tempo de recuperação. Cuidado: multi-zona NÃO protege contra a falha de uma região inteira, contra um erro de implantação que sobe a mesma versão quebrada em todas as zonas, contra exclusão de dados (para isso há backup) nem contra falha de configuração.'
          ),
          sl(
            'Simulação',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Calculamos, para três desenhos, a capacidade normal e a capacidade no pior caso (quando uma zona cai) e se aguenta 450 pedidos/s, e depois a disponibilidade com a fórmula em paralelo e em série, com valores fictícios (99% por zona, 99,5% para o banco). A saída é a real.',
            `CAP = 100   # pedidos/s por servidor

def capacidade(servidores_por_zona, zonas_vivas):
    return sum(n for z, n in servidores_por_zona.items() if z in zonas_vivas) * CAP

carga = 450
layouts = {
    'tudo em 1 zona (6 servidores)': {'z1': 6},
    '3 zonas, 2 por zona': {'z1': 2, 'z2': 2, 'z3': 2},
    '3 zonas, 3 por zona': {'z1': 3, 'z2': 3, 'z3': 3},
}
for nome, lay in layouts.items():
    pior = min(capacidade(lay, set(lay) - {z}) for z in lay)
    print(nome, '| capacidade normal', capacidade(lay, set(lay)), '| pior caso (1 zona cai)', pior,
          '| aguenta', carga, '?', pior >= carga)

# disponibilidade (valores FICTICIOS e falhas independentes)
a = 0.99
print('1 zona :', a)
print('2 zonas:', round(1 - (1 - a) ** 2, 6))
print('3 zonas:', round(1 - (1 - a) ** 3, 9))
# ponto unico de falha: o banco em serie com os servidores
banco = 0.995
print('servidores 3 zonas + 1 banco unico:', round((1 - (1 - a) ** 3) * banco, 6))
print('servidores 3 zonas + banco em 2 zonas:', round((1 - (1 - a) ** 3) * (1 - (1 - banco) ** 2), 6))

# --- saída real (executado nesta máquina) ---
# tudo em 1 zona (6 servidores) | capacidade normal 600 | pior caso (1 zona cai) 0 | aguenta 450 ? False
# 3 zonas, 2 por zona | capacidade normal 600 | pior caso (1 zona cai) 400 | aguenta 450 ? False
# 3 zonas, 3 por zona | capacidade normal 900 | pior caso (1 zona cai) 600 | aguenta 450 ? True
# 1 zona : 0.99
# 2 zonas: 0.9999
# 3 zonas: 0.999999
# servidores 3 zonas + 1 banco unico: 0.994999
# servidores 3 zonas + banco em 2 zonas: 0.999974`
          ),
          sl(
            'Leitura',
            'Com os 6 servidores em uma só zona, a perda da zona zera a capacidade. Com 2 por zona o pior caso é 400, menos que 450; só com 3 por zona o pior caso (600) aguenta. Na disponibilidade, três zonas dão 99,9999%, mas com um banco único de 99,5% o conjunto fica em cerca de 99,4999%, e com banco em duas zonas sobe para cerca de 99,9974%. Conclusão: distribua, calcule a capacidade N+1, elimine pontos únicos em toda a cadeia, teste o failover e lembre que os números são fictícios e as falhas reais nem sempre são independentes.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que é um ponto único de falha?', 'c', [
          'Um servidor com bastante memória e muitos processadores',
          'Uma zona de disponibilidade com muitos servidores',
          'Peça cuja falha derruba todo o serviço',
          'Um balanceador configurado com várias regras'
        ], 'SPOF é a peça sem redundância da qual o serviço depende. Muita memória, muitos servidores ou várias regras não caracterizam isso.'),
        mcq('q2', 'Uma aplicação tem 3 zonas com 2 servidores de 100 pedidos/s cada e carga de 450 pedidos/s. O que ocorre se uma zona falhar?', 'a', [
          'Restam 400 pedidos/s, menos que a carga: há sobrecarga',
          'Restam 600 pedidos/s, então a carga de 450 cabe sem problema algum',
          'A capacidade não muda',
          'A carga cai pela metade sozinha'
        ], 'Duas zonas restantes têm 4 servidores, ou 400 pedidos/s, menos que 450. Os outros valores ignoram a perda da zona ou inventam redução de carga.'),
        mcq('q3', 'Dois componentes em série têm 99% e 99,5% de disponibilidade. Qual é a disponibilidade conjunta aproximada?', 'd', [
          'Cerca de 99,995%, pois as duas disponibilidades se somam',
          '99,5%, a do melhor componente',
          '100%',
          'Cerca de 98,5%, pois as disponibilidades se multiplicam'
        ], 'Em série multiplicam-se: 0,99 x 0,995 = 0,98505, ou cerca de 98,5%. A soma seria uma conta de paralelo, a do melhor elo ignora a falha do outro e 100% é impossível.'),
        fill('q4', 'Complete o expoente: com n componentes redundantes em paralelo, a disponibilidade é 1 - (1 - a) elevado a ___.', `n = 3
disp = 1 - (1 - a) ** ___`, ['n', '3'], 'Em paralelo, todos precisam falhar: a probabilidade de falha conjunta é (1 - a) elevado a n.'),
        mcq('q5', 'Por que um banco de dados único anula boa parte da redundância dos servidores em três zonas?', 'd', [
          'Porque bancos não funcionam em mais de uma zona',
          'Porque os servidores ficam sem energia',
          'Porque o balanceador desliga o banco',
          'Porque está em série com eles: a disponibilidade do conjunto fica limitada pela do banco'
        ], 'Em série, o elo mais fraco domina o resultado. Bancos podem ser replicados entre zonas, e energia e balanceador não são a causa.'),
        mcq('q6', 'Qual cenário a multi-zona NÃO resolve?', 'a', [
          'Uma versão com defeito implantada igualmente em todas as zonas',
          'A queda de energia que afeta uma zona de disponibilidade da região',
          'A falha de um servidor isolado',
          'A falha de rede em uma zona'
        ], 'Se o defeito está no código implantado em todas as zonas, todas falham. Falhas locais de energia, servidor ou rede são o que a distribuição por zonas cobre.'),
        mcq('q7', 'Por que um failover precisa ser testado periodicamente?', 'a', [
          'Porque failover nunca testado costuma falhar',
          'Porque o provedor cobra uma tarifa por cada teste de failover',
          'Porque os testes aumentam a disponibilidade da zona',
          'Porque o contrato de serviço obriga a testar todo mês'
        ], 'Testar revela falhas de configuração e mede o tempo de recuperação. Custo por teste, aumento direto da disponibilidade e exigência do provedor não são o motivo.'),
        fill('q8', 'Complete com a sigla que descreve planejar capacidade para continuar atendendo mesmo após perder uma unidade (uma zona).', `planejamento = "N+___"   # perdendo uma zona`, ['1'], 'N+1 é ter capacidade para a carga mesmo depois de perder uma unidade, como uma zona.')
      ]
    },
    {
      id: 'cci-16-replicacao-de-bancos-leitura-e-failover',
      title: 'Replicação de bancos: leitura e failover',
      goal: 'Entender réplicas de leitura, atraso de replicação, leitura do próprio dado gravado e a promoção de uma réplica, com RPO e RTO.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Replicar um banco',
            'Replicar um banco é manter cópias dele em outros servidores. Um servidor é a primária (aceita gravações) e os demais são réplicas, que recebem da primária o registro das alterações (o log) e as aplicam na mesma ordem. Há dois motivos: escalar leituras (réplicas de leitura) e sobreviver a falhas (alta disponibilidade, com réplica em outra zona). Replicação NÃO é backup: se alguém apagar uma tabela na primária, o comando também é replicado; veja «Backup e restauração» para a diferença. O curso de Computação Distribuída trata consenso e replicação em teoria; aqui o foco é o serviço gerenciado.'
          ),
          sl(
            'Réplicas de leitura',
            'Uma réplica de leitura atende consultas de leitura (SELECT) e alivia a primária. É ótima para relatórios, painéis e telas muito consultadas. Limites: a aplicação precisa saber para onde mandar cada operação (gravações sempre para a primária; leituras, se toleram o atraso, para as réplicas); e elas NÃO escalam gravações, pois toda gravação ainda passa por uma só primária. Muitos serviços oferecem um endereço de leitura que distribui entre as réplicas. Erro comum: mandar tudo para as réplicas e receber erro ao gravar, ou esperar que mais réplicas acelerem as gravações.'
          ),
          sl(
            'Atraso de replicação',
            'A replicação costuma ser assíncrona: a primária confirma a gravação sem esperar a réplica aplicá-la. O intervalo até a réplica refletir a alteração é o atraso de replicação (replication lag), medido em tempo ou em quantidade de operações. Consequência: o usuário grava e, ao ler logo depois de uma réplica, vê o dado antigo. Mitigações: ler da primária logo após gravar (leitura do que se gravou), usar a réplica só para leituras que toleram dado velho, monitorar a métrica de atraso e alertar. Na replicação síncrona, a primária espera confirmação da réplica: não perde dados, mas as gravações ficam mais lentas e dependem da réplica.'
          ),
          sl(
            'Failover, promoção, RPO e RTO',
            'Quando a primária falha, o failover promove uma réplica a nova primária, redireciona o endereço do banco (o nome DNS do banco muda de destino) e as aplicações reconectam. Duas métricas definem o que é aceitável. RPO (objetivo de ponto de recuperação) é o quanto de dados você aceita perder, em tempo ou em operações. RTO (objetivo de tempo de recuperação) é o quanto você aceita ficar fora do ar. Com replicação assíncrona, a promoção pode perder as últimas gravações que não chegaram à réplica: o RPO é maior que zero. Para minimizar, o serviço promove a réplica mais atualizada. Com replicação síncrona, o RPO tende a zero, ao custo de latência. Teste o failover periodicamente e garanta que a aplicação reconecta sozinha.'
          ),
          sl(
            'Simulação',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A primária grava 6 versões do mesmo pedido, numeradas em um log. A réplica-1 aplica as 6, a réplica-2 só as 4 primeiras (atraso de 2). Mostramos a leitura de dado velho, a promoção da réplica mais atualizada e o que se perderia se a promovida fosse a atrasada. A saída é a real.',
            `class No:
    def __init__(self, nome):
        self.nome, self.dados, self.aplicado = nome, {}, 0

primaria = No('primaria')
r1, r2 = No('replica-1'), No('replica-2')
log = []   # (numero, chave, valor)

def gravar(chave, valor):
    n = len(log) + 1
    log.append((n, chave, valor))
    primaria.dados[chave] = valor
    primaria.aplicado = n

def replicar(r, ate):
    for n, k, v in log:
        if r.aplicado < n <= ate:
            r.dados[k] = v
            r.aplicado = n

for i in range(1, 7):
    gravar('pedido', 'v' + str(i))
replicar(r1, 6)     # replica-1 em dia
replicar(r2, 4)     # replica-2 atrasada em 2 gravacoes
print('primaria:', primaria.dados['pedido'], '| replica-1:', r1.dados['pedido'], '| replica-2:', r2.dados['pedido'])
print('atraso (gravacoes): r1', primaria.aplicado - r1.aplicado, '| r2', primaria.aplicado - r2.aplicado)

# leitura apos escrita: o usuario grava e le logo em seguida na replica atrasada
print('le na replica-2 logo apos gravar:', r2.dados['pedido'], '(veria dado antigo)')

# a primaria falha: promove a replica mais atualizada
candidatas = [r1, r2]
nova = max(candidatas, key=lambda r: r.aplicado)
perdidas = len(log) - nova.aplicado
print('promovida:', nova.nome, '| gravacoes perdidas:', perdidas)

# se a unica replica disponivel fosse a atrasada
perdidas_r2 = len(log) - r2.aplicado
print('se promovesse a replica-2:', perdidas_r2, 'gravacoes perdidas (replicacao assincrona)')

# --- saída real (executado nesta máquina) ---
# primaria: v6 | replica-1: v6 | replica-2: v4
# atraso (gravacoes): r1 0 | r2 2
# le na replica-2 logo apos gravar: v4 (veria dado antigo)
# promovida: replica-1 | gravacoes perdidas: 0
# se promovesse a replica-2: 2 gravacoes perdidas (replicacao assincrona)`
          ),
          sl(
            'Leitura',
            'A primária e a réplica-1 mostram v6; a réplica-2 mostra v4, com atraso de 2 gravações: quem lê dela logo após gravar vê dado antigo. Ao promover a mais atualizada (réplica-1), nenhuma gravação se perde (RPO zero nesse cenário); se fosse a réplica-2, 2 gravações se perderiam. Boas práticas: replicar entre zonas, acompanhar o atraso, escolher conscientemente assíncrono ou síncrono conforme o RPO, manter o RTO medido e proteger as réplicas (rede privada, criptografia, mesmas permissões e retenção, pois são cópias dos mesmos dados pessoais).'
          )
        ]
      },
      questions: [
        mcq('q1', 'Para que servem as réplicas de leitura?', 'c', [
          'Aumentar a velocidade das gravações, porque dividem o trabalho de escrita',
          'Substituir o backup',
          'Atender consultas de leitura, aliviando a primária',
          'Criptografar os dados em trânsito'
        ], 'Réplicas de leitura distribuem as consultas de leitura. Gravações continuam na primária, replicação não é backup e a cifra em trânsito é feita por TLS.'),
        mcq('q2', 'Um usuário grava um comentário e, ao recarregar a tela, ele não aparece porque a leitura foi à réplica. Qual é a causa?', 'c', [
          'A gravação foi rejeitada pela primária',
          'O TTL do DNS expirou',
          'Atraso de replicação: a réplica ainda não aplicou a gravação feita na primária',
          'A réplica foi promovida'
        ], 'Em replicação assíncrona, a réplica pode estar atrasada. Se a gravação fosse rejeitada, nem a primária mostraria; TTL e promoção não explicam o caso.'),
        mcq('q3', 'Qual abordagem reduz o problema de "gravar e não ver o dado"?', 'd', [
          'Mandar todas as gravações para as réplicas, que assim distribuem o trabalho de escrita e evitam atraso',
          'Aumentar o TTL',
          'Desligar a replicação',
          'Ler da primária logo após gravar e deixar as réplicas para leituras que toleram dado antigo'
        ], 'Ler da primária após gravar garante ver o que foi gravado. Gravar em réplicas não é possível em geral, TTL não afeta isso e desligar a replicação elimina a proteção.'),
        fill('q4', 'Complete com a sigla do objetivo que define quanto de dados se aceita perder em uma falha.', `objetivo = "___"   # ponto de recuperação (quantidade aceitável de perda)`, ['rpo'], 'RPO é o objetivo de ponto de recuperação: o quanto de dados se aceita perder.'),
        mcq('q5', 'Um banco usa replicação assíncrona e a primária falha com a réplica 2 gravações atrasada. Promovendo-a, o que ocorre?', 'd', [
          'Nada é perdido, pois a replicação é síncrona nesse modo',
          'A réplica recupera as gravações da primária que falhou',
          'O banco é restaurado ao estado de uma semana atrás por padrão',
          'As 2 gravações que não chegaram à réplica se perdem'
        ], 'No modo assíncrono, o que não foi replicado antes da falha se perde, e é por isso que o RPO é maior que zero. Síncrono evitaria isso; a réplica não consegue ler a primária caída.'),
        mcq('q6', 'Qual é a diferença entre RPO e RTO?', 'b', [
          'RPO é quanto tempo se aceita ficar fora do ar; RTO é quanto de dados se aceita perder, medido em operações',
          'RPO é quanto de dados se aceita perder; RTO é quanto tempo se aceita ficar fora do ar',
          'São o mesmo conceito com nomes diferentes',
          'RPO mede o custo e RTO mede a latência'
        ], 'RPO se refere a dados e RTO se refere a tempo de recuperação. A segunda opção inverte os significados, e as outras negam a diferença ou inventam outras.'),
        mcq('q7', 'Uma equipe acredita que ter duas réplicas dispensa o backup. Qual é o erro?', 'd', [
          'As réplicas não guardam dados, só ponteiros',
          'O backup é obrigatório por lei em todos os casos',
          'Réplicas só podem ficar em uma zona',
          'A replicação copia também erros e exclusões, então não protege contra eles'
        ], 'Um DROP TABLE na primária se propaga às réplicas, e só um backup com retenção permite voltar. Réplicas guardam dados e podem estar em várias zonas; backup não é obrigação legal universal.'),
        fill('q8', 'Complete com o nome do nó que aceita gravações e envia o log de alterações às réplicas.', `noh = "___"   # recebe as gravações; réplicas copiam o log dela`, ['primaria', 'primária', 'primary'], 'A primária aceita gravações; as réplicas aplicam o log que ela produz.')
      ]
    },
    {
      id: 'cci-17-bancos-relacionais-gerenciados',
      title: 'Bancos relacionais gerenciados',
      goal: 'Entender o que o serviço gerenciado automatiza (backups, manutenção, failover) e o que continua com o cliente: restauração em ponto no tempo, conexões e limites.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que o serviço gerencia e o que sobra para você',
            'Em «Bancos de dados na nuvem (visão)» você viu a ideia geral. Em um banco relacional gerenciado, o provedor cuida da instalação, das atualizações de segurança do sistema e do banco, dos backups automáticos, do monitoramento básico e, se você ativar, do failover entre zonas. O cliente continua responsável pelo desenho das tabelas e das consultas, pelo tamanho da instância, pelos usuários e permissões do banco, pela rede (quem alcança o banco), pela criptografia ligada e pelos dados em si, inclusive os pessoais. É responsabilidade compartilhada: a nuvem não cuida de tudo.'
          ),
          sl(
            'Backups automáticos e pontos de restauração',
            'O serviço faz um backup completo (um snapshot) em intervalo regular e, entre eles, guarda continuamente o log de transações. Com os dois é possível a restauração em um ponto no tempo (PITR): pega-se o último backup anterior ao momento desejado e reaplica-se o log até aquele instante. Aspectos importantes: a retenção define até quando é possível voltar (por exemplo, 7 dias; configure conforme a necessidade e a política de dados); a restauração geralmente cria uma NOVA instância, não sobrescreve a antiga, e a aplicação precisa ser apontada para ela; o backup deve ser criptografado e ter acesso restrito; e o backup precisa ser TESTADO restaurando de verdade, porque backup nunca restaurado é só uma esperança. Exclusão do banco pode apagar também os backups automáticos: mantenha cópias manuais quando necessário.'
          ),
          sl(
            'Janelas de manutenção',
            'O provedor precisa aplicar correções que às vezes exigem reiniciar o banco. Para isso, define-se uma janela de manutenção: um intervalo semanal (por exemplo, domingo das 3h às 4h) em que essas ações ocorrem. Escolha um horário de baixo uso. Em instâncias com failover entre zonas, o impacto costuma ser menor porque a manutenção pode ocorrer em uma réplica e depois trocar (a documentação do provedor detalha). A aplicação precisa suportar reconexão. Adiar manutenções por tempo demais deixa vulnerabilidades sem correção; algumas são obrigatórias.'
          ),
          sl(
            'Conexões e limites',
            'Cada conexão aberta com o banco consome memória, então o número máximo de conexões depende do tamanho da instância. Ao chegar ao limite, novas conexões são recusadas (erro do tipo "too many connections"). Causas comuns: aplicações que abrem uma conexão por pedido e não fecham, e muitas instâncias ou funções sob demanda abrindo conexões ao mesmo tempo. Soluções: pool de conexões (um conjunto reutilizável por aplicação), um proxy de conexões do serviço e limites por aplicação. Segurança: o banco deve ficar em sub-rede privada, aceitar apenas as aplicações autorizadas (regras de rede), exigir TLS, usar credenciais guardadas em gestor de segredos (nunca no código) e permissões mínimas por usuário do banco.'
          ),
          sl(
            'Simulação com sqlite3',
            'Simulação didática em Python puro com sqlite3: o conceito é o mesmo, o serviço real é muito mais complexo. Criamos uma tabela, fazemos um backup no instante 3 com a API de backup do sqlite3, continuamos gravando até o instante 6 e restauramos para o instante 5 e para o instante 3 (backup mais reaplicação do log). Depois simulamos um limite de 3 conexões com 5 aplicações e uma checagem de janela de manutenção. A saída é a real.',
            `import sqlite3

banco = sqlite3.connect(':memory:')
banco.execute('CREATE TABLE pedidos (id INTEGER PRIMARY KEY, valor INTEGER)')
log = []                              # registro de transacoes: (instante, comando)

def executar(instante, valor):
    banco.execute('INSERT INTO pedidos (valor) VALUES (?)', (valor,))
    banco.commit()
    log.append((instante, valor))

for t, v in [(1, 10), (2, 20), (3, 30)]:
    executar(t, v)

# backup automatico (copia de ponto no tempo) no instante 3
copia = sqlite3.connect(':memory:')
banco.backup(copia)
instante_backup = 3

for t, v in [(4, 40), (5, 50), (6, 60)]:
    executar(t, v)
print('antes do erro:', banco.execute('SELECT COUNT(*), SUM(valor) FROM pedidos').fetchone())

# no instante 6 alguem apagou os dados por engano; restaurar para o instante 5
def restaurar_ate(instante_alvo):
    novo = sqlite3.connect(':memory:')
    copia.backup(novo)
    for t, v in log:
        if instante_backup < t <= instante_alvo:
            novo.execute('INSERT INTO pedidos (valor) VALUES (?)', (v,))
    return novo

r5 = restaurar_ate(5)
print('restaurado ate 5:', r5.execute('SELECT COUNT(*), SUM(valor) FROM pedidos').fetchone())
r3 = restaurar_ate(3)
print('so o backup (3):', r3.execute('SELECT COUNT(*), SUM(valor) FROM pedidos').fetchone())

# limite de conexoes: o servidor aceita no maximo 3 ao mesmo tempo
class Servidor:
    def __init__(self, maximo):
        self.maximo, self.abertas = maximo, 0
    def conectar(self):
        if self.abertas >= self.maximo:
            return False
        self.abertas += 1
        return True
    def fechar(self):
        self.abertas -= 1

srv = Servidor(3)
resultados = [srv.conectar() for _ in range(5)]
print('5 aplicacoes tentando conectar:', resultados)

# janela de manutencao: so manutencao automatica dentro de 3h-4h
def na_janela(hora):
    return 3 <= hora < 4
print('manutencao as 3h?', na_janela(3), '| as 14h?', na_janela(14))

# --- saída real (executado nesta máquina) ---
# antes do erro: (6, 210)
# restaurado ate 5: (5, 150)
# so o backup (3): (3, 60)
# 5 aplicacoes tentando conectar: [True, True, True, False, False]
# manutencao as 3h? True | as 14h? False`
          ),
          sl(
            'Leitura e privacidade',
            'Antes da restauração a tabela tinha 6 pedidos (soma 210). Restaurar ao instante 5 deu 5 pedidos (soma 150); só o backup (instante 3) deu 3 pedidos (soma 60): o log fez a diferença. Das 5 aplicações, as 2 últimas foram recusadas por causa do limite de 3 conexões, e a manutenção só ocorre na janela. Privacidade: backups e restaurações contêm os mesmos dados pessoais da produção; não restaure uma cópia de produção em ambiente de teste sem mascarar ou anonimizar os dados, mantenha a retenção coerente com a finalidade e os prazos definidos (a LGPD, em visão geral, pede minimização e segurança; não substitui orientação jurídica).'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que continua sendo responsabilidade do cliente em um banco relacional gerenciado?', 'b', [
          'A atualização do sistema operacional e do firmware dos servidores físicos do datacenter',
          'Usuários, permissões, regras de rede, desenho das tabelas e os dados',
          'A energia do datacenter',
          'A troca de discos defeituosos'
        ], 'O cliente cuida do que é seu: acessos, rede, esquema e dados. Sistema do servidor físico, energia e discos são do provedor.'),
        mcq('q2', 'Como funciona a restauração em um ponto no tempo (PITR)?', 'c', [
          'Copiam-se só os dados criados depois do momento desejado, descartando o resto',
          'Recria-se o banco vazio e pede-se aos usuários que refaçam tudo manualmente',
          'Backup anterior mais reaplicação do log até o instante',
          'Desliga-se a primária e promove-se uma réplica no lugar'
        ], 'O backup dá a base e o log leva o estado ao instante escolhido. As demais opções descrevem outras coisas: a promoção de réplica é failover, e um banco vazio não restaura nada.'),
        mcq('q3', 'Após uma restauração em ponto no tempo, onde costuma ficar o banco restaurado?', 'd', [
          'Sobre a instância original',
          'Em um arquivo local no computador do usuário',
          'Na instância de outro cliente',
          'Em uma nova instância, para a qual a aplicação precisa ser apontada depois'
        ], 'Normalmente a restauração cria uma nova instância, e é preciso ajustar o endereço na aplicação. Sobrescrever, baixar para um computador local ou usar a instância de outro cliente não é o comportamento.'),
        fill('q4', 'Complete com a sigla da restauração em um ponto no tempo (point-in-time recovery).', `tecnica = "___"   # backup + log de transações até o instante escolhido`, ['pitr'], 'PITR é a restauração em ponto no tempo: backup mais reaplicação do log.'),
        mcq('q5', 'Uma aplicação recebe o erro de excesso de conexões depois que o número de instâncias subiu. Qual é uma solução adequada?', 'b', [
          'Aumentar o TTL do DNS para que menos clientes consultem o endereço do banco',
          'Usar pool ou proxy de conexões e limitar conexões por aplicação',
          'Desligar a criptografia',
          'Remover a verificação de saúde'
        ], 'Pool e proxy reutilizam conexões e controlam o total. TTL, criptografia e verificação de saúde não resolvem o limite de conexões.'),
        mcq('q6', 'Qual é a finalidade de uma janela de manutenção?', 'a', [
          'Definir quando o provedor aplica correções',
          'Impedir qualquer atualização do banco de dados',
          'Aumentar o número máximo de conexões do banco',
          'Apagar os backups mais antigos para liberar espaço'
        ], 'A janela concentra as ações de manutenção em um horário combinado. Ela não impede atualizações, não muda limites de conexão nem apaga backups.'),
        mcq('q7', 'Uma equipe restaura uma cópia da produção em um ambiente de testes aberto a muitos colaboradores. Qual é o problema?', 'd', [
          'O banco restaurado fica mais lento e passa a consumir mais conexões do que a produção, o que atrapalha os testes',
          'A restauração apaga a produção',
          'Backups não podem ser restaurados',
          'Dados pessoais reais ficam expostos fora da finalidade; é preciso mascarar ou anonimizar'
        ], 'Dados pessoais de produção em testes ampliam o risco e fogem da finalidade; a prática é mascarar ou anonimizar. Lentidão, apagar produção e impossibilidade de restaurar não decorrem disso.'),
        fill('q8', 'Complete com o nome do recurso que reutiliza um conjunto de conexões abertas em vez de abrir uma por pedido.', `conexoes = ___(maximo=10)   # conjunto reutilizável de conexões`, ['pool', 'pool_de_conexoes'], 'Um pool de conexões reutiliza conexões já abertas, evitando estourar o limite do banco.')
      ]
    },
    {
      id: 'cci-18-bancos-nosql-chave-valor-e-documentos',
      title: 'Bancos NoSQL: chave-valor e documentos',
      goal: 'Entender os modelos chave-valor e documento, por que o acesso é feito pela chave, como a consistência configurável afeta a leitura e quando um banco NoSQL é (ou não é) a escolha certa.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que existem bancos NoSQL',
            'Um banco relacional gerenciado (visto nas lições anteriores) é excelente para dados ligados entre si, mas costuma ter um único nó recebendo as escritas: quando o volume cresce muito, esse nó vira limite. Bancos NoSQL ("não só SQL") abrem mão de parte do modelo relacional (junções entre tabelas, esquema rígido, transações amplas) para ganhar escala horizontal (dividir os dados entre muitas máquinas) e tempo de resposta previsível. Não são "melhores" nem "piores": são outra ferramenta, com outros trade-offs. Para o contexto geral de NoSQL e sua modelagem a partir das consultas, veja também o curso de Big Data.'
          ),
          sl(
            'Modelo chave-valor',
            'No modelo chave-valor, o banco guarda pares: uma chave (identificador único, como "cli#42") e um valor. As operações básicas são três: gravar (put), ler (get) e apagar (delete), sempre informando a chave. Pense em um armário com gavetas numeradas: se você sabe o número, abre a gaveta na hora; se só sabe o que há dentro, terá de abrir uma por uma. O valor é opaco: o banco não olha dentro dele. Erro comum: tratar o banco como uma tabela consultável por qualquer campo; sem planejamento, só a chave é rápida.'
          ),
          sl(
            'Modelo de documento',
            'No modelo de documento, o valor é um documento estruturado (em geral parecido com JSON), com campos e até listas dentro. Os documentos de uma mesma coleção podem ter campos diferentes. Como o banco entende a estrutura, é possível ler apenas alguns campos e criar índices sobre eles. Exemplo fictício: o documento do pedido "pedido#1" guarda status e a lista de itens dentro dele mesmo, sem precisar de uma tabela separada de itens e de uma junção. Isso é chamado de desnormalizar: reunir no mesmo lugar o que será lido junto.'
          ),
          sl(
            'Acesso por chave x varredura (executado)',
            'O código abaixo cria 1.000 clientes fictícios. A busca pela chave "cli#42" é um acesso direto: 1 leitura. Já achar todos os clientes de uma cidade, sem índice, obriga a varrer (scan): o laço percorre os 1.000 itens, conta as leituras em "lidos" e guarda em "achados" as chaves que casam. Na primeira parte, três réplicas guardam a tabela; a escrita entra na réplica 0 e é copiada para as outras depois (assíncrona). "ler_eventual" escolhe uma réplica qualquer; "ler_forte" lê da réplica que recebeu a escrita. Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A leitura eventual usa sorteio com semente fixa; sem ela o resultado variaria por execução.',
            `import random
random.seed(7)

# Tres replicas de uma tabela chave-valor; a escrita vai primeiro para a replica 0
replicas = [{}, {}, {}]
pendentes = []  # replicacao assincrona: (replica, chave, valor)

def escrever(chave, valor):
    replicas[0][chave] = valor
    pendentes.append((1, chave, valor))
    pendentes.append((2, chave, valor))

def replicar_um():
    if pendentes:
        r, k, v = pendentes.pop(0)
        replicas[r][k] = v

def ler_eventual(chave):
    return random.choice(replicas).get(chave)   # qualquer replica

def ler_forte(chave):
    return replicas[0].get(chave)               # sempre a replica que recebeu a escrita

escrever("pedido#1", {"status": "pago", "itens": 2})
print("eventual:", [ler_eventual("pedido#1") for _ in range(4)])
print("forte   :", ler_forte("pedido#1"))
while pendentes:
    replicar_um()
print("depois de replicar, eventual:", [ler_eventual("pedido#1") for _ in range(3)])

# Acesso por chave x varredura
itens = {f"cli#{i}": {"cidade": "Cidade" + str(i % 5)} for i in range(1000)}
print("busca por chave: 1 leitura ->", itens["cli#42"])
lidos = 0
achados = []
for k, v in itens.items():
    lidos += 1
    if v["cidade"] == "Cidade3":
        achados.append(k)
print("varredura por atributo:", lidos, "leituras,", len(achados), "achados")

# Saída real desta execução (Python 3, biblioteca padrão):
# eventual: [None, {'status': 'pago', 'itens': 2}, None, None]
# forte   : {'status': 'pago', 'itens': 2}
# depois de replicar, eventual: [{'status': 'pago', 'itens': 2}, {'status': 'pago', 'itens': 2}, {'status': 'pago', 'itens': 2}]
# busca por chave: 1 leitura -> {'cidade': 'Cidade2'}
# varredura por atributo: 1000 leituras, 200 achados`
          ),
          sl(
            'Consistência configurável',
            'Para ser rápido e tolerar falhas, o banco mantém várias cópias (réplicas) do dado, e a cópia entre elas leva algum tempo. Muitos serviços deixam você escolher, a cada leitura: consistência eventual (lê de qualquer réplica; é mais barata e rápida, mas pode devolver um valor antigo, ou nenhum, logo após uma escrita) ou consistência forte (lê de forma a enxergar a última escrita confirmada; custa mais latência e pode ficar indisponível durante falhas). Regra prática: use a forte onde um dado desatualizado causa dano (saldo, estoque final) e a eventual onde um atraso curto é inofensivo (contador de visualizações). A teoria de replicação está nas lições anteriores e no curso de Computação Distribuída.'
          ),
          sl(
            'Modelar a partir das consultas e quando usar',
            'Em NoSQL você desenha os dados a partir das perguntas que a aplicação fará ("dado o id do cliente, quero o perfil e os últimos pedidos"), e não a partir das entidades. Como não há junções baratas, é normal duplicar informação para atender a cada consulta. Bom uso: perfis, carrinhos, sessões, catálogos, dados de dispositivos, qualquer padrão de leitura e escrita por chave em grande volume. Mau uso: relatórios ad hoc que cruzam muitas entidades, transações entre várias tabelas ou consultas que ainda não se conhecem. Nesses casos o banco relacional gerenciado costuma ser mais simples.'
          ),
          sl(
            'Privacidade: cuidado com a chave',
            'Chaves aparecem em logs, métricas, URLs e mensagens de erro, muito mais do que os valores. Por isso, use como chave um identificador opaco (um número ou UUID gerado pelo sistema), e não CPF, e-mail ou nome completo. Dado pessoal fica dentro do valor, criptografado em repouso, com o mínimo de campos necessário para a finalidade (princípio da minimização da LGPD, em visão geral; não substitui orientação jurídica). Nos exemplos deste curso todos os nomes e identificadores são fictícios.'
          )
        ]
      },
      questions: [
          mcq('q1', 'Um aplicativo lê o perfil do usuário sempre pelo identificador dele, faz milhões de leituras por segundo e nunca precisa cruzar o perfil com outras tabelas. Qual modelo combina melhor com esse padrão de acesso?', 'd', [
          'Varredura periódica dos perfis, filtrando em memória o usuário desejado a cada leitura',
          'Banco relacional de nó único com relatórios de junções ad hoc, que cruza qualquer tabela a cada consulta',
          'Um arquivo de texto compartilhado entre as instâncias, relido por inteiro a cada requisição',
          'Chave-valor ou documento, pois o acesso é direto pela chave e a tabela escala em várias máquinas'
        ], 'Quando o padrão é ler por identificador e sem junções, o acesso direto pela chave é o ponto forte do NoSQL e permite escalar horizontalmente. Junções ad hoc pedem o relacional; varrer tudo ou reler um arquivo inteiro faz o custo crescer com o volume.'),
          mcq('q2', 'Uma tabela tem 1.000.000 de itens e a equipe passa a consultar "todos os clientes da Cidade3" sem criar nenhum índice. O que acontece com o custo dessa consulta?', 'b', [
          'Continua em uma leitura só, porque o banco NoSQL indexa automaticamente cada campo do item',
          'Ela vira uma varredura: o banco precisa ler os itens, e o custo cresce com o tamanho da tabela',
          'Passa a funcionar na réplica de leitura, que guarda uma cópia ordenada por cidade',
          'Fica mais barata a cada consulta repetida, porque o banco aprende onde estão os itens e guarda o caminho'
        ], 'Sem índice nem chave desenhada para a pergunta, o banco precisa percorrer os itens (como no exemplo de 1.000 leituras para achar 200). A solução é criar um índice ou escolher a chave a partir da consulta. Os outros efeitos descritos não existem.'),
          mcq('q3', 'Logo depois de gravar "pedido#1", uma leitura eventual devolveu vazio, mas uma leitura forte devolveu o pedido. Qual é a explicação?', 'a', [
          'A réplica sorteada ainda não recebera a cópia da escrita; a leitura forte foi a quem a recebeu primeiro',
          'O banco apagou o pedido assim que a primeira réplica o copiou, para economizar espaço',
          'A escrita falhou e o banco só devolveu o pedido na leitura forte por engano de cache, ocultando o erro',
          'A leitura eventual descriptografa o valor antes de devolver e por isso demora mais'
        ], 'A cópia entre réplicas é assíncrona. A leitura eventual pode cair em uma réplica atrasada; a forte garante enxergar a última escrita confirmada. Não houve falha de escrita, criptografia nem apagamento.'),
          fill('q4', 'Complete: no modelo chave-valor, o acesso eficiente é feito pela ___ do item.', `# get/put/delete recebem sempre a ___
valor = itens["cli#42"]`, ['chave', 'key'], 'Em chave-valor, as operações recebem a chave: ela localiza o valor sem varrer a tabela.'),
          mcq('q5', 'Qual escolha de chave para uma tabela de clientes respeita melhor a privacidade e o funcionamento do banco?', 'c', [
          'O e-mail do cliente, que é único e fácil de lembrar para quem faz o suporte técnico',
          'O nome completo com a data de nascimento, formando uma chave natural legível',
          'Um identificador opaco gerado pelo sistema, com os dados pessoais dentro do valor',
          'O CPF do cliente, porque já identifica a pessoa sem ambiguidade'
        ], 'Chaves vazam em logs, métricas e URLs. Um identificador opaco não revela nada se aparecer ali; e-mail, CPF e nome são dados pessoais e não devem ser expostos como chave. A minimização da LGPD pede coletar e espalhar o mínimo.'),
          mcq('q6', 'Uma área de finanças pede relatórios que cruzam clientes, pedidos e produtos de formas que mudam toda semana, além de transações que alteram várias tabelas ao mesmo tempo. Qual banco tende a servir melhor?', 'a', [
          'Banco relacional gerenciado, com junções, SQL e transações',
          'Um banco chave-valor puro, porque lê qualquer campo do valor sem precisar de índice',
          'Uma réplica de leitura eventual do mesmo banco NoSQL, ordenada por data de pedido',
          'Um banco de documentos com cada relatório guardado como um documento único e fixo'
        ], 'Consultas imprevisíveis e transações multi-tabela são o território do relacional. NoSQL exige conhecer as consultas de antemão e não oferece junções baratas.'),
          mcq('q7', 'Qual é a diferença central entre os modelos chave-valor e documento?', 'b', [
          'O chave-valor guarda os dados em mais réplicas que o documento, por isso é mais seguro',
          'No documento, o banco entende a estrutura do valor (campos, listas) e pode indexar campos; no chave-valor, o valor é opaco',
          'O documento só aceita chaves numéricas, enquanto o chave-valor aceita texto',
          'O documento obriga o mesmo conjunto de campos em cada item da coleção'
        ], 'A distinção está em o valor ser opaco ou estruturado e inspecionável. Tipo da chave e número de réplicas não definem o modelo; e documentos de uma coleção podem ter campos diferentes.'),
          fill('q8', 'Complete com o tipo de consistência que pode devolver um dado antigo logo após a escrita, em troca de menor latência.', `# leitura de qualquer réplica, possivelmente desatualizada
consistencia = "___"`, ['eventual'], 'A consistência eventual lê de qualquer réplica e pode devolver valor antigo por um curto período.')
      ]
    },
    {
      id: 'cci-19-particionamento-e-chaves-quentes',
      title: 'Particionamento e chaves quentes',
      goal: 'Entender como o banco divide os dados em partições por hash, por que a distribuição pode ficar desigual (chave quente) e como uma chave composta espalha a carga.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que dividir os dados em partições',
            'Uma só máquina tem limite de disco, memória e requisições por segundo. Para passar desse limite, bancos de nuvem dividem a tabela em partições (também chamadas shards): cada partição fica em um nó e atende só às chaves que lhe pertencem. A capacidade total vira a soma das partições, desde que o trabalho seja repartido por igual. A teoria geral de particionamento está no curso de Computação Distribuída; aqui o foco é o comportamento dos serviços gerenciados e suas armadilhas.'
          ),
          sl(
            'Partição por hash',
            'Como decidir em qual partição cada chave vai? A forma mais comum é aplicar uma função de hash à chave (uma conta que transforma o texto em um número aparentemente aleatório, sempre o mesmo para a mesma entrada) e tomar o resto da divisão pelo número de partições: partição = hash(chave) mod N. Chaves vizinhas, como "user#1" e "user#2", caem em partições distantes, o que espalha bem a carga. A contrapartida é que não dá para pedir um intervalo de chaves a baixo custo: elas estão espalhadas por todas as partições.'
          ),
          sl(
            'Chave quente: quando a carga não se espalha',
            'O hash espalha chaves diferentes, mas não consegue dividir requisições para a MESMA chave: toda leitura de "produto#promocao" cai na mesma partição, sempre. Se essa chave recebe a maior parte do tráfego, uma partição fica sobrecarregada (partição quente) enquanto as outras ociosas, e adicionar mais nós não ajuda. Exemplos reais: o item de uma promoção, o contador global, o perfil de uma pessoa muito seguida. Erro comum: achar que "mais partições" resolve qualquer lentidão; o gargalo pode ser a distribuição, não a capacidade total.'
          ),
          sl(
            'Medindo no código (executado)',
            'O código usa hash MD5 (apenas para espalhar chaves, sem finalidade de segurança) e 4 partições. Primeiro simula 8.000 requisições a usuários fictícios diferentes. Depois, 60% das requisições vão à chave "produto#promocao". Por fim aplica um sufixo aleatório de 0 a 7 à chave quente, criando 8 chaves distintas ("produto#promocao#3" etc.). A função "carga" conta quantas requisições cada partição recebe. Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Valores com semente fixa.',
            `import hashlib, random
random.seed(11)
N = 4

def particao(chave):
    h = int(hashlib.md5(chave.encode()).hexdigest(), 16)
    return h % N

def carga(chaves):
    c = [0] * N
    for k in chaves:
        c[particao(k)] += 1
    return c

# 1) Trafego espalhado: 8000 requisicoes de usuarios fictícios diferentes
uniforme = [f"user#{random.randint(1, 8000)}" for _ in range(8000)]
print("uniforme      :", carga(uniforme))

# 2) Chave quente: 60% das requisicoes vao para a mesma chave
quente = ["produto#promocao" if random.random() < 0.6 else f"user#{random.randint(1, 8000)}" for _ in range(8000)]
print("chave quente  :", carga(quente))

# 3) Chave composta: sufixo aleatorio 0..7 espalha a chave quente
def com_sufixo(k):
    return k + "#" + str(random.randint(0, 7)) if k == "produto#promocao" else k
espalhado = [com_sufixo(k) for k in quente]
print("com sufixo 0-7:", carga(espalhado))
print("custo: ler a chave quente agora exige consultar 8 chaves e somar")

# Saída real desta execução (Python 3, biblioteca padrão):
# uniforme      : [2004, 2048, 1947, 2001]
# chave quente  : [824, 785, 5605, 786]
# com sufixo 0-7: [3255, 1405, 1986, 1354]
# custo: ler a chave quente agora exige consultar 8 chaves e somar`
          ),
          sl(
            'Chave composta e espalhamento',
            'A saída mostra o efeito: com tráfego uniforme, cada partição recebe cerca de 2.000 requisições; com a chave quente, uma partição passa de 5.600 e as demais ficam em torno de 800. Com o sufixo, a maior partição cai para 3.255: melhora, mas não fica perfeito, porque apenas 8 chaves ainda caem de forma desigual em 4 partições (com mais sufixos ficaria mais uniforme). O truque é a chave composta: chave original + sufixo. O preço é que ler o valor total passa a exigir consultar todos os sufixos e somar. Use quando a escrita na chave quente é o problema (contadores).'
          ),
          sl(
            'Como reconhecer e evitar',
            'Sinais de chave quente: erros de limitação (throttling) em uma partição enquanto o consumo total está baixo; latência alta só para certas chaves; métricas do serviço apontando uma partição concentrada. Boas práticas: escolher chave com muitos valores distintos e acesso parecido (id de usuário, não "país" nem "status"); evitar chaves que crescem de forma sequencial no tempo para tudo o que é escrito agora (data como única chave); colocar cache na frente de leituras muito repetidas (próxima lição); e dividir contadores com sufixo. Em dados pessoais, lembre: a chave de partição também aparece em métricas; prefira ids opacos.'
          )
        ]
      },
      questions: [
          mcq('q1', 'Em uma tabela com 4 partições, 60% das requisições vão para a chave "produto#promocao". O que é esperado acontecer?', 'c', [
          'As quatro partições recebem a mesma carga, porque o hash divide as requisições da mesma chave',
          'O banco divide a chave quente em quatro cópias independentes que aceitam escrita',
          'Uma partição concentra a maior parte do tráfego; as outras ficam quase ociosas',
          'As partições ficam lentas por igual, porque o hash soma a carga antes de distribuir'
        ], 'O hash decide a partição pela chave: todas as requisições à mesma chave vão para a mesma partição. Ele só espalha chaves diferentes. Não há divisão automática da chave nem soma de carga entre partições.'),
          mcq('q2', 'Um time dobrou o número de partições, mas o erro de limitação continuou, e o monitoramento mostra uma única partição saturada enquanto as outras estão quase vazias. Qual é o diagnóstico mais provável?', 'd', [
          'A rede entre as partições está lenta e basta trocar o tipo de disco dos nós',
          'Faltam nós: é preciso dobrar de novo, até a capacidade total superar o pico',
          'O hash está quebrado e deve ser trocado por ordenação alfabética das chaves',
          'Há uma chave quente: o problema é a distribuição, não a capacidade total'
        ], 'Uma partição saturada com as outras ociosas é o sintoma clássico de chave quente: mais partições não dividem a carga de uma única chave. Alfabética ou disco mais rápido não resolvem a causa.'),
          mcq('q3', 'No exemplo, a chave quente foi trocada por 8 chaves com sufixo de 0 a 7. Qual é o custo dessa técnica?', 'd', [
          'O banco passa a aceitar leituras de uma réplica só, perdendo a tolerância a falhas',
          'A função de hash deixa de funcionar e a escolha da partição passa a ser manual',
          'Cada chave do banco precisa ser regravada com sufixo para manter a consistência',
          'Para obter o total é preciso ler as 8 chaves e somar os resultados'
        ], 'Espalhar a escrita em várias chaves obriga a leitura agregada a consultar todos os sufixos. As demais consequências citadas não decorrem do sufixo.'),
          fill('q4', 'Complete: a partição de uma chave é calculada como hash(chave) ___ N, onde N é o número de partições (operação "resto da divisão").', `def particao(chave):
    h = int(hashlib.md5(chave.encode()).hexdigest(), 16)
    return h ___ N`, ['%', 'mod'], 'O resto da divisão (em Python, %) por N garante um número entre 0 e N-1, que é o índice da partição.'),
          mcq('q5', 'Qual destas é a melhor chave de partição para uma tabela de eventos de dispositivos, com milhões de dispositivos enviando dados com frequência parecida?', 'b', [
          'O nome do país do dispositivo, que agrupa os dados de forma legível para relatórios',
          'O identificador do dispositivo, que tem muitos valores distintos e acesso parecido',
          'O status "ativo" ou "inativo", que separa o que está em uso do que não está',
          'A data de hoje como chave única, para manter os eventos recentes agrupados'
        ], 'Uma boa chave tem muitos valores e acesso equilibrado. País e status têm pouquíssimos valores (poucas partições recebem tudo); data atual concentra todas as escritas de agora em uma partição.'),
          mcq('q6', 'Em uma promoção, 90% das leituras pedem o mesmo item de catálogo, que quase nunca muda. Qual medida ataca melhor a causa?', 'c', [
          'Trocar a função de hash por outra, que distribua a mesma chave',
          'Aumentar a tabela com mais itens de catálogo para diluir o tráfego do item em promoção',
          'Colocar um cache na frente do banco para absorver as leituras repetidas desse item',
          'Gravar o item em várias partições com a mesma chave, para que cada uma responda'
        ], 'Uma leitura muito repetida de um valor estável é o caso ideal de cache. Mais itens ou outro hash não dividem requisições para a mesma chave, e chaves iguais em várias partições não existem.'),
          mcq('q7', 'Por que escolher um CPF como chave de partição é uma má ideia do ponto de vista de privacidade?', 'a', [
          'Chaves aparecem em logs, métricas e mensagens de erro, expondo um dado pessoal fora do valor protegido',
          'O hash MD5 só aceita texto como entrada e rejeita números',
          'O CPF tem poucos dígitos e gera partições pequenas demais para o banco',
          'O CPF muda com frequência e obriga o banco a repartir a tabela inteira'
        ], 'A chave circula em muito mais lugares que o valor. Um identificador opaco evita expor dado pessoal. As outras justificativas são falsas: CPF é aceito como texto e não muda.'),
          fill('q8', 'Complete: uma chave que recebe muito mais tráfego que as outras é chamada de chave ___.', `# 60% das requisições vão para "produto#promocao"
# essa é uma chave ___`, ['quente', 'hot'], 'Chave quente (hot key) é a que concentra tráfego desproporcional e sobrecarrega uma partição.')
      ]
    },
    {
      id: 'cci-20-cache-estrategias-e-invalidacao',
      title: 'Cache: estratégias e invalidação',
      goal: 'Entender cache-aside e escrita direta, expiração (TTL), por que a invalidação é difícil e como evitar avalanche e estouro de cache.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Para que serve um cache',
            'Um cache é uma cópia temporária e rápida de dados que são caros de obter (consultas ao banco, resultados calculados). Ele fica na memória de um serviço dedicado, muito mais rápida que o disco do banco. Dois ganhos: respostas mais rápidas e menos carga no banco, que pode ficar menor e mais barato. O preço é um risco novo: o cache pode ficar desatualizado em relação à fonte da verdade. Conceitos gerais de cache distribuído estão no curso de Computação Distribuída; aqui veremos as estratégias e as falhas típicas em serviços de nuvem.'
          ),
          sl(
            'Cache-aside (carga sob demanda)',
            'É a estratégia mais comum. A aplicação lê assim: 1) procura a chave no cache; 2) se achou (acerto, hit), devolve; 3) se não achou (erro, miss), lê do banco, grava o resultado no cache e devolve. Na escrita, a aplicação atualiza o banco e remove (invalida) a chave no cache. Vantagem: só ocupa o cache com o que é realmente lido, e se o cache cair a aplicação continua funcionando, só mais lenta. Desvantagem: a primeira leitura sempre é mais lenta e há uma janela em que o cache pode ter o valor antigo.'
          ),
          sl(
            'Escrita direta e expiração',
            'Na escrita direta (write-through), cada gravação atualiza o banco e o cache juntos, mantendo-os alinhados, ao custo de gravações mais lentas e de guardar no cache dados que talvez nunca sejam lidos. Em qualquer estratégia, a rede de segurança é a expiração: cada entrada recebe um TTL (tempo de vida, em inglês time to live); ao fim dele a entrada some e a próxima leitura vai ao banco buscar o valor atual. TTL curto = dado mais fresco, menos acertos; TTL longo = mais acertos, mais risco de dado antigo. Escolha pelo quanto de atraso o negócio tolera.'
          ),
          sl(
            'Invalidação: o problema difícil',
            'Invalidar é decidir quando uma cópia deixa de valer. Remover a chave ao gravar resolve o caso simples, mas falha quando vários serviços mudam o mesmo dado, quando a mesma informação está copiada em várias chaves (a lista e o detalhe do produto) ou quando uma leitura concorrente repõe o valor antigo logo depois da remoção. Por isso o TTL continua sendo útil como limite de dano: mesmo uma invalidação esquecida corrige-se sozinha ao expirar. Nunca guarde no cache, sem controle, dados sensíveis por mais tempo do que a finalidade exige; o cache também é um lugar onde dado pessoal existe.'
          ),
          sl(
            'Avalanche de cache (executado)',
            'Se muitas chaves recebem o mesmo TTL ao mesmo tempo (por exemplo, todas carregadas na partida), todas expiram juntas e, no mesmo instante, todas as leituras caem no banco: é a avalanche de cache. O código simula 60 itens e 60 leituras por tick (instante lógico). A função "simular" tem a opção "jitter": quando ligada, soma 0 a 5 ticks ao TTL de 10, espalhando as expirações. Cada elemento da lista impressa é o número de leituras que chegaram ao banco naquele tick. Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Semente fixa.',
            `import random
random.seed(5)

class Cache:
    def __init__(self):
        self.d = {}            # chave -> (valor, expira_em)
        self.acertos = self.erros = 0
    def get(self, k, agora):
        e = self.d.get(k)
        if e and e[1] > agora:
            self.acertos += 1
            return e[0]
        self.erros += 1
        return None
    def set(self, k, v, expira):
        self.d[k] = (v, expira)

def simular(jitter):
    cache = Cache()
    banco_por_tick = []
    for agora in range(0, 24):
        leituras = 0
        for _ in range(60):
            k = f"item#{random.randint(0, 59)}"
            if cache.get(k, agora) is None:       # cache-aside: erro -> le o banco -> grava no cache
                leituras += 1
                ttl = 10 + (random.randint(0, 5) if jitter else 0)
                cache.set(k, "valor", agora + ttl)
        banco_por_tick.append(leituras)
    return banco_por_tick, cache.acertos, cache.erros

for nome, j in (("TTL fixo 10        ", False), ("TTL 10 + jitter 0-5", True)):
    ticks, a, e = simular(j)
    print(nome, "| leituras no banco por tick:", ticks)
    print("   taxa de acerto: %.0f%%" % (100 * a / (a + e)))

# Saída real desta execução (Python 3, biblioteca padrão):
# TTL fixo 10         | leituras no banco por tick: [38, 15, 4, 1, 1, 0, 1, 0, 0, 0, 22, 22, 9, 4, 1, 1, 1, 0, 0, 0, 14, 18, 11, 9]
#    taxa de acerto: 88%
# TTL 10 + jitter 0-5 | leituras no banco por tick: [42, 12, 3, 3, 0, 0, 0, 0, 0, 0, 7, 6, 10, 10, 10, 8, 3, 5, 0, 1, 1, 3, 2, 2]
#    taxa de acerto: 91%`
          ),
          sl(
            'Lendo o resultado e o estouro de cache',
            'Com TTL fixo, depois do início quase nada chega ao banco, mas nos ticks 10 e 11 saltam 22 leituras em cada um; com jitter, o pico depois da partida fica em 10, bem espalhado. Ao lado vem o estouro de cache (cache stampede ou "thundering herd"): uma chave muito popular expira e, enquanto o primeiro processo ainda recalcula o valor, centenas de outros também erram e fazem a mesma consulta pesada. Defesas: jitter no TTL, trava de recálculo (apenas um processo recalcula e os outros esperam), renovar antes de expirar e manter o valor antigo por alguns segundos enquanto se atualiza. Sempre meça a taxa de acerto: ela diz se o cache vale o custo.'
          )
        ]
      },
      questions: [
          mcq('q1', 'Na estratégia cache-aside, o que a aplicação faz quando a chave NÃO está no cache?', 'b', [
          'Espera o cache se atualizar sozinho a partir do banco, sem consultar nada',
          'Lê do banco, grava no cache e devolve o valor',
          'Grava no banco um valor vazio para a chave e tenta ler outra vez',
          'Devolve erro ao usuário, pois só o cache é consultado nas leituras'
        ], 'No cache-aside, a aplicação é quem carrega o cache sob demanda: ao errar, consulta a fonte (banco) e preenche o cache. O cache não busca dados sozinho e a falta de uma chave não é erro de negócio.'),
          mcq('q2', 'Uma loja grava o preço no banco e remove a chave do cache. Mesmo assim, em alguns casos o preço antigo reaparece. Qual causa é plausível?', 'a', [
          'Uma leitura concorrente leu o valor antigo do banco antes da gravação e o repôs no cache depois da remoção',
          'A remoção de chave só vale para a primeira leitura depois da gravação',
          'O cache converte automaticamente todo preço para o valor mais alto já visto',
          'O TTL é ignorado quando a chave é removida, deixando o valor antigo sem prazo de validade'
        ], 'Há uma corrida: um leitor busca o valor antigo, a escrita acontece e invalida, e então o leitor grava o antigo no cache. O TTL é a rede de segurança que corrige isso ao expirar. As outras explicações são inventadas.'),
          mcq('q3', 'No exemplo da simulação, com TTL fixo de 10, os ticks 10 e 11 mostraram 22 leituras no banco cada, contra 0 a 1 antes. Com jitter, o pico depois da partida ficou em 10. O que explica isso?', 'c', [
          'O TTL fixo desliga o cache no tick 10, para forçar a limpeza da memória',
          'O jitter aumenta o tamanho do cache e, por isso, o banco recebe menos requisições novas a cada tick',
          'Com TTL fixo, entradas carregadas juntas expiram juntas; o jitter espalha as expirações',
          'O jitter troca a estratégia cache-aside por escrita direta, que não consulta o banco'
        ], 'Entradas gravadas no mesmo instante com o mesmo TTL expiram no mesmo instante (avalanche). Somar um valor aleatório ao TTL desfaz a sincronia. O jitter não muda o tamanho do cache nem a estratégia.'),
          fill('q4', 'Complete com o nome do tempo de vida de uma entrada no cache (sigla em inglês de time to live).', `cache.set("item#7", valor, agora + ___)  # tempo até a entrada expirar`, ['ttl'], 'TTL é o tempo de vida da entrada: depois dele, a leitura seguinte vai à fonte de dados.'),
          mcq('q5', 'Uma chave muito popular expira, e mil requisições simultâneas erram o cache e disparam a mesma consulta cara ao banco. Qual defesa ataca diretamente esse problema?', 'd', [
          'Desativar a invalidação e a expiração, para que o cache mantenha as chaves',
          'Reduzir o TTL das chaves para um segundo, a fim de renovar com mais frequência os valores',
          'Duplicar o banco de dados de origem para que cada consulta rode duas vezes',
          'Deixar só um processo recalcular o valor, enquanto os outros esperam ou usam o antigo'
        ], 'O estouro de cache é causado por muitos recálculos paralelos da mesma chave; uma trava de recálculo deixa só um fazer o trabalho. TTL menor aumentaria os erros e duplicar o banco não evita a repetição.'),
          mcq('q6', 'Um serviço guarda no cache o perfil de usuários, que contém dados pessoais, com TTL de 30 dias "para ganhar desempenho". Qual é a objeção correta do ponto de vista de privacidade?', 'c', [
          'Dados pessoais só podem ficar no banco; qualquer cópia fora dele é proibida pela LGPD',
          'Caches guardam só números inteiros e não aceitam texto',
          'O cache também armazena dado pessoal; o TTL deve ser o mínimo que atenda à finalidade, com acesso protegido',
          'O TTL longo faz o cache enviar os dados para outras regiões automaticamente'
        ], 'O cache é mais um local onde o dado existe: minimização e finalidade valem para ele, com TTL curto e acesso controlado. As outras afirmações são falsas; a LGPD não proíbe cópias, exige tratamento adequado e seguro.'),
          mcq('q7', 'Quando a escrita direta (write-through) é mais adequada que o cache-aside?', 'b', [
          'Quando se deseja eliminar a necessidade de qualquer expiração por TTL',
          'Quando o dado lido logo após gravar precisa estar sempre alinhado ao banco e a gravação pode ser um pouco mais lenta',
          'Quando o banco ficará indisponível e o cache passa a ser a única fonte de dados',
          'Quando se quer guardar no cache o que raramente é lido'
        ], 'Na escrita direta o cache é atualizado junto com o banco, mantendo-os alinhados ao custo de gravação mais lenta. Ela tende a guardar dados que talvez ninguém leia, não substitui o banco e não dispensa o TTL como rede de segurança.'),
          fill('q8', 'Complete: a situação em que muitas chaves expiram ao mesmo tempo e todas as leituras caem no banco é chamada de ___ de cache.', `# TTL igual para todas as chaves carregadas juntas -> ___ de cache`, ['avalanche'], 'Avalanche de cache: expirações sincronizadas geram um pico de leituras na fonte de dados.')
      ]
    },
    {
      id: 'cci-57-busca-e-indexacao-gerenciadas',
      title: 'Busca e indexação gerenciadas',
      goal: 'Entender o índice invertido, a tokenização e a relevância simples, o atraso de indexação e a reindexação, e decidir quando usar um serviço de busca em vez de consultar o banco, com um índice executado em Python.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Busca não é consulta ao banco',
            'Um banco responde bem a perguntas exatas: "o pedido de número 4812", "os clientes da cidade X". Mas e se a pessoa digita "backup banco" e espera encontrar todos os textos que falam dessas palavras, com os mais relevantes no topo, mesmo que a frase esteja escrita de outro jeito? Procurar com LIKE \'%palavra%\' em milhões de linhas lê tudo, não ordena por relevância e não perdoa variações. Para isso existe a busca de texto: um sistema que prepara os textos antes (indexa) para responder rápido a consultas por palavras. Na nuvem ela costuma ser oferecida como um serviço de busca gerenciado (uma categoria de serviço: o provedor cuida de máquinas, fragmentação e atualização; você envia documentos e consulta). A fonte da verdade continua sendo o banco; a busca é uma visão derivada, otimizada para encontrar texto.'
          ),
          sl(
            'Tokenização e índice invertido',
            'Tokenizar é quebrar um texto em unidades de busca (tokens, normalmente palavras) e normalizá-las: passar para minúsculas, remover pontuação e, em sistemas reais, tratar acentos, palavras muito comuns ("de", "a") e variações da mesma raiz ("configurar" e "configuração"). Sem normalizar, "Backup" e "backup" seriam termos diferentes e a busca falharia. O índice invertido é a estrutura central: em vez de guardar, para cada documento, as suas palavras, ele guarda, para cada palavra, a lista de documentos em que ela aparece, exatamente como o índice remissivo no fim de um livro (palavra, páginas). Para buscar "backup", basta olhar essa entrada e pegar a lista, sem ler os documentos. Consultas com várias palavras combinam as listas. Ele se chama invertido porque inverte a relação documento para palavras.'
          ),
          sl(
            'Relevância simples',
            'Achar documentos não basta: é preciso ordená-los. A relevância mais simples conta quantas palavras da consulta aparecem em cada documento; quem tem mais coincidências vem primeiro. Sistemas reais refinam isso: palavras raras valem mais que palavras comuns, repetir muito uma palavra tem retorno decrescente, o tamanho do documento entra na conta (famílias de fórmulas como TF-IDF e BM25) e títulos podem pesar mais que o corpo. O que importa aqui é a ideia: relevância é uma pontuação calculada, ajustável, e não uma propriedade exata do texto. Erro comum: esperar que a ordem seja "óbvia"; em busca, quem decide a ordem é a regra de pontuação que você configurou.'
          ),
          sl(
            'Atraso de indexação, reindexação e quando usar busca',
            'Quando um documento novo é gravado no banco, ele só aparece na busca depois de ser enviado e indexado: há um atraso (de frações de segundo a minutos), ou seja, consistência eventual, a mesma ideia de réplicas atrasadas e de cache (veja «Cache: estratégias e invalidação»). Para corrigir ou mudar regras (novo tratamento de acentos, novo campo, nova pontuação) é preciso reindexar: reconstruir o índice a partir da fonte da verdade, em geral criando um índice novo ao lado e trocando o apontamento quando estiver pronto, para não tirar a busca do ar. Use busca para texto livre, tolerância a erros de digitação, filtros e contagens por categoria. NÃO use como banco principal (não substitui transações nem garante durabilidade do mesmo jeito) nem para consultas simples por chave, em que o banco (veja «Bancos NoSQL: chave-valor e documentos») é mais barato e direto. Em escala, o índice também é dividido em fragmentos (veja «Particionamento e chaves quentes»).'
          ),
          sl(
            'Privacidade na busca',
            'O índice é uma CÓPIA dos dados e herda os riscos deles. Indexe só os campos necessários para buscar (minimização): não indexe CPF, senha, dados de saúde ou campos que ninguém vai pesquisar. Se uma pessoa titular pede a eliminação dos seus dados, apagar do banco não basta: é preciso remover também do índice (e de réplicas e backups conforme a política). Controle quem pode consultar (a busca pode revelar o que o banco esconderia, se o filtro de permissão não acompanhar o documento) e evite registrar consultas com dados pessoais nos logs. Esta é uma visão geral e não substitui orientação jurídica; a LGPD (Lei 13.709/2018) trata de princípios como finalidade e minimização.'
          ),
          sl(
            'Simulação: um índice invertido em Python',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. tokenizar usa uma expressão regular para pegar sequências de letras e dígitos em minúsculas. indice é um dicionário de palavra para conjunto de ids de documento. buscar soma 1 ponto por palavra da consulta encontrada em cada documento e ordena por pontos (maior primeiro) e depois por id. No fim, um documento novo é gravado mas só aparece na busca depois de indexado. Os textos são fictícios, sem acentos para simplificar. Executado de verdade; a saída abaixo é a real.',
            `import re
from collections import defaultdict

docs = {
    1: 'Guia de backup em nuvem para pequenas empresas',
    2: 'Como configurar backup automatico de banco de dados',
    3: 'Receita de bolo de cenoura',
    4: 'Banco de dados na nuvem: backup e restauracao',
}

def tokenizar(texto):
    return re.findall(r'[a-z0-9]+', texto.lower())

indice = defaultdict(set)
for doc_id, texto in docs.items():
    for palavra in tokenizar(texto):
        indice[palavra].add(doc_id)

def buscar(consulta):
    pontos = defaultdict(int)
    for palavra in tokenizar(consulta):
        for doc_id in indice.get(palavra, ()):
            pontos[doc_id] += 1
    return sorted(pontos.items(), key=lambda p: (-p[1], p[0]))

print('backup ->', buscar('backup'))
print('banco backup ->', buscar('banco backup'))
print('bolo ->', buscar('bolo'))

# atraso de indexacao: documento novo ainda fora do indice
docs[5] = 'Backup incremental de banco'
print('antes de indexar:', buscar('incremental'))
for palavra in tokenizar(docs[5]):
    indice[palavra].add(5)
print('depois de indexar:', buscar('incremental'))

# --- saída real (executado nesta máquina) ---
# backup -> [(1, 1), (2, 1), (4, 1)]
# banco backup -> [(2, 2), (4, 2), (1, 1)]
# bolo -> [(3, 1)]
# antes de indexar: []
# depois de indexar: [(5, 1)]`
          ),
          sl(
            'Lendo o resultado',
            'A palavra "backup" aparece nos documentos 1, 2 e 4, todos com 1 ponto. A consulta "banco backup" dá 2 pontos aos documentos 2 e 4 (têm as duas palavras) e 1 ponto ao documento 1, que só tem "backup": a relevância simples já separa os melhores. "bolo" só encontra o documento 3. Antes de indexar o documento 5, a busca por "incremental" volta vazia, apesar de o documento existir: é o atraso de indexação. Depois de indexar, ele aparece. Limitação desta simulação: ela não trata acentos, plural, raiz de palavras nem erros de digitação, que os serviços reais oferecem por configuração.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um portal de suporte tem 2 milhões de artigos. Os usuários digitam frases livres e esperam os artigos mais relevantes primeiro, mesmo quando só algumas palavras coincidem. Qual abordagem se encaixa melhor?', 'c', [
          'Criar uma tabela com uma coluna para cada palavra possível e marcar os artigos',
          'Consultar o banco com LIKE nas colunas de texto a cada pesquisa e ordenar por data',
          'Um serviço de busca com índice invertido e pontuação de relevância',
          'Guardar cada artigo em um arquivo de objetos e ler os arquivos um a um na consulta'
        ], 'O índice invertido encontra os documentos por palavra sem ler todos e a pontuação ordena por relevância. LIKE varre tudo e não mede relevância, ler objetos um a um é lento e a tabela por palavra não escala nem trata variações.'),
        mcq('q2', 'Um índice invertido tem as entradas: "banco" -> {2, 3}; "backup" -> {1, 2}; "nuvem" -> {1}. Que documentos contêm a palavra "backup"?', 'c', [
          'Os documentos 2 e 3',
          'Os documentos 1, 2 e 3',
          'Os documentos 1 e 2',
          'O documento 1, que também contém "nuvem"'
        ], 'Cada entrada lista os documentos em que a palavra aparece; "backup" aponta para 1 e 2. O conjunto 2 e 3 pertence a "banco" e o 1 sozinho a "nuvem".'),
        mcq('q3', 'Um usuário busca por "Backup" e não encontra um artigo que contém "backup", escrito com b minúsculo. O que a tokenização deveria ter feito?', 'a', [
          'Normalizar para minúsculas, na indexação e na consulta, para as grafias virarem o mesmo termo',
          'Guardar cada documento duas vezes, uma com maiúsculas e outra com minúsculas, e consultar nos dois',
          'Remover o termo do índice, pois palavras com maiúsculas atrapalham a busca',
          'Mandar o usuário digitar exatamente como o texto foi escrito'
        ], 'A normalização faz as variações caírem no mesmo token, sem duplicar dados. Duplicar o conteúdo desperdiça espaço e continua falhando em outras variações, e transferir o problema ao usuário piora a experiência.'),
        fill('q4', 'Complete para registrar o documento no índice da palavra (o conjunto recebe o novo id).', `from collections import defaultdict

indice = defaultdict(set)
indice['backup'].___(5)
print(indice['backup'])`, ['add'], 'Conjuntos em Python recebem elementos com add; o conjunto evita ids repetidos para a mesma palavra.'),
        mcq('q5', 'Uma pessoa publica um artigo e, um segundo depois, a busca ainda não o encontra, embora ele já esteja no banco. A busca funciona normalmente para os demais artigos. Qual é a explicação mais provável?', 'd', [
          'A relevância do artigo novo é zero, e por isso o provedor o esconde até o próximo recálculo do índice',
          'O índice invertido só aceita novos documentos à meia-noite',
          'O banco perdeu o artigo e só a tela mostra o conteúdo',
          'Atraso de indexação: o documento ainda não chegou ao índice, que é uma cópia do banco'
        ], 'O índice é atualizado depois da gravação, o que gera consistência eventual por frações de segundo a minutos. O artigo está no banco, não há janela fixa de meia-noite e relevância baixa não esconde resultados que casam.'),
        mcq('q6', 'Uma usuária pede a eliminação dos seus dados. O time apagou o registro do banco, mas o nome dela ainda aparece em resultados de busca. O que faltou?', 'c', [
          'Nada: o índice se atualiza sozinho e o dado antigo some em poucos dias, sem ação',
          'Reduzir a relevância do documento até ele sair da primeira página',
          'Remover também o documento do índice de busca (e tratar réplicas e backups conforme a política de retenção)',
          'Aumentar o tempo de vida do cache do navegador, para limpar o resultado antigo'
        ], 'O índice é uma cópia independente dos dados; apagar só a fonte deixa a cópia exposta. O índice não se limpa sozinho e esconder o resultado por relevância não elimina o dado.'),
        mcq('q7', 'A equipe decidiu tratar acentos de outro modo (por exemplo, "nuvem" e "núvem" devem coincidir). Os documentos já indexados foram tokenizados pela regra antiga. O que fazer?', 'b', [
          'Duplicar as consultas dos usuários com variações de acento, sem tocar no índice',
          'Reindexar a partir do banco com a nova regra',
          'Apenas alterar a regra e esperar: os documentos antigos serão corrigidos aos poucos sem nova indexação',
          'Apagar o banco e recriar os documentos, já que o índice é a fonte da verdade'
        ], 'Documentos antigos continuam com os tokens da regra velha até serem reindexados; como o banco é a fonte da verdade, reconstrói-se o índice a partir dele. Apagar o banco destrói dados e variar consultas é gambiarra frágil.'),
        fill('q8', 'Complete a linha que soma 1 ponto ao documento a cada palavra da consulta encontrada nele.', `pontos = {2: 1}
pontos[2] += ___
print(pontos)`, ['1'], 'Na relevância simples, cada palavra da consulta encontrada vale 1 ponto, então o documento 2 passa de 1 para 2.')
      ]
    },
    {
      id: 'cci-21-filas-e-entrega-ao-menos-uma-vez',
      title: 'Filas e entrega ao menos uma vez',
      goal: 'Entender visibilidade, reentrega, ordem e mensagens duplicadas em filas gerenciadas, e como idempotência e fila de mensagens mortas tornam o consumo seguro.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Para que serve uma fila',
            'Uma fila é um intermediário: quem produz mensagens as coloca ali e quem consome as retira depois, no seu próprio ritmo. Isso desacopla os dois lados (o produtor não espera o consumidor), absorve picos (a fila cresce e o consumidor vai esvaziando) e permite adicionar mais consumidores para trabalhar em paralelo. Exemplo fictício: o site recebe um pedido e põe "gerar nota fiscal" na fila; o serviço de notas processa quando puder. A visão geral de mensageria está no curso de Computação Distribuída; aqui veremos os detalhes de entrega.'
          ),
          sl(
            'Visibilidade: como a fila evita trabalho em dobro',
            'Quando um consumidor recebe uma mensagem, ela NÃO é apagada: fica invisível para os outros por um tempo, chamado tempo de visibilidade. Se o consumidor terminar, ele confirma apagando a mensagem. Se travar ou demorar mais que o tempo, a mensagem volta a ficar visível e outro consumidor a recebe: é a reentrega. Isso garante que nada se perca por causa de uma falha, e é também a origem do principal efeito colateral das filas, a duplicata.'
          ),
          sl(
            'Ao menos uma vez e a duplicata',
            'A garantia mais comum é "ao menos uma vez" (at-least-once): cada mensagem é entregue uma ou mais vezes, nunca zero (se foi aceita). A consequência é que o consumidor pode ver a mesma mensagem duas vezes: por exemplo, ele fez o efeito (cobrou o cliente) e caiu antes de apagar a mensagem. Garantir "exatamente uma vez" de ponta a ponta é caro e raramente completo. A solução prática é aceitar duplicatas e tornar o processamento idempotente: repetir a mesma mensagem não pode repetir o efeito. Erro comum: supor que a fila nunca duplica.'
          ),
          sl(
            'Ordem de entrega',
            'Filas comuns de nuvem priorizam escala e disponibilidade e, em geral, não garantem a ordem exata das mensagens: a 2 pode chegar antes da 1, principalmente com vários consumidores ou depois de uma reentrega. Existem filas com ordem garantida dentro de um grupo (por exemplo, por cliente), com menos vazão. Se a ordem importa, ou você usa esse tipo de fila, ou desenha a mensagem para ser independente da ordem (carrega um número de versão, ou o estado final completo em vez de um "+1").'
          ),
          sl(
            'Mensagem venenosa e fila de mensagens mortas',
            'Uma mensagem venenosa (poison message) é uma que sempre falha no consumidor: um formato inesperado, um dado inválido. Sem proteção, ela seria recebida, falharia, reapareceria e travaria o trabalho para sempre. A defesa é limitar o número de recebimentos e, passado o limite, mover a mensagem para a fila de mensagens mortas (dead-letter queue, DLQ), um lugar à parte onde uma pessoa ou um processo investiga. Monitore o tamanho da DLQ: uma DLQ crescendo é um alarme. Cuidado de privacidade: o conteúdo das mensagens, e portanto da DLQ, pode ter dados pessoais; proteja o acesso e defina retenção.'
          ),
          sl(
            'Simulação executada',
            'O código implementa uma fila com tempo de visibilidade 3 e no máximo 3 recebimentos. Entram quatro mensagens: "ok", "falha-uma-vez" (o consumidor faz o efeito e cai antes de apagar na primeira tentativa), "veneno" (sempre falha) e outro "ok". O dicionário "processadas" é a proteção de idempotência: guarda os ids já tratados. A variável "efeitos" conta quantas vezes o efeito rodaria SEM essa proteção. Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo.',
            `class Fila:
    def __init__(self, visibilidade=3, max_recebimentos=3):
        self.msgs = {}   # id -> dict
        self.vis = visibilidade
        self.max = max_recebimentos
        self.mortas = []
    def enviar(self, mid, corpo):
        self.msgs[mid] = {"corpo": corpo, "invisivel_ate": 0, "recebida": 0}
    def receber(self, agora):
        for mid, m in list(self.msgs.items()):
            if m["invisivel_ate"] <= agora:
                if m["recebida"] >= self.max:          # fila de mensagens mortas
                    self.mortas.append(mid)
                    del self.msgs[mid]
                    continue
                m["recebida"] += 1
                m["invisivel_ate"] = agora + self.vis  # fica invisivel enquanto processa
                return mid, m["corpo"]
        return None
    def apagar(self, mid):
        self.msgs.pop(mid, None)

f = Fila()
for i, c in enumerate(["ok", "falha-uma-vez", "veneno", "ok"], start=1):
    f.enviar(f"m{i}", c)

processadas = {}    # idempotencia: id -> resultado
tentativas = {}
efeitos = 0         # quantas vezes o efeito colateral rodou SEM protecao
for agora in range(0, 20):
    r = f.receber(agora)
    if not r:
        continue
    mid, corpo = r
    tentativas[mid] = tentativas.get(mid, 0) + 1
    if corpo == "veneno":
        print(f"t={agora:02d} {mid} veneno -> falhou (sem apagar)")
        continue
    efeitos += 1
    if corpo == "falha-uma-vez" and tentativas[mid] == 1:
        print(f"t={agora:02d} {mid} efeito feito, mas o consumidor caiu antes de apagar")
        processadas[mid] = "feito"
        continue
    if mid in processadas:
        print(f"t={agora:02d} {mid} duplicada ignorada")
    else:
        processadas[mid] = "feito"
        print(f"t={agora:02d} {mid} processada")
    f.apagar(mid)
print("efeitos sem protecao:", efeitos, "| mensagens distintas processadas:", len(processadas))
print("fila de mensagens mortas:", f.mortas)

# Saída real desta execução (Python 3, biblioteca padrão):
# t=00 m1 processada
# t=01 m2 efeito feito, mas o consumidor caiu antes de apagar
# t=02 m3 veneno -> falhou (sem apagar)
# t=03 m4 processada
# t=04 m2 duplicada ignorada
# t=05 m3 veneno -> falhou (sem apagar)
# t=08 m3 veneno -> falhou (sem apagar)
# efeitos sem protecao: 4 | mensagens distintas processadas: 3
# fila de mensagens mortas: ['m3']`
          ),
          sl(
            'O que a saída mostra',
            'A mensagem m2 teve o efeito feito duas vezes (t=01 e t=04), mas a proteção reconheceu o id e ignorou a repetição: 4 efeitos desprotegidos contra 3 mensagens distintas realmente tratadas. A m3 (veneno) foi recebida em t=02, t=05 e t=08 e, esgotado o limite de 3, foi para a fila de mensagens mortas. O aprendizado: fila ao-menos-uma-vez + consumidor idempotente + DLQ monitorada é o trio que torna o consumo seguro.'
          )
        ]
      },
      questions: [
          mcq('q1', 'Um consumidor recebe uma mensagem, mas cai antes de apagá-la. O que a fila faz?', 'a', [
          'Depois do tempo de visibilidade, a mensagem reaparece e é entregue de novo',
          'A mensagem é apagada automaticamente, pois já foi recebida uma vez',
          'A fila envia a mensagem para a fila de mensagens mortas imediatamente',
          'A fila bloqueia a mensagem até um operador reiniciar o consumidor manualmente'
        ], 'Receber não apaga: a mensagem só some quando o consumidor confirma. Sem confirmação dentro do tempo de visibilidade, ela é reentregue. A DLQ só entra depois de muitos recebimentos.'),
          mcq('q2', 'O que significa a garantia de entrega "ao menos uma vez"?', 'd', [
          'Cada mensagem chega exatamente uma vez, sem duplicatas, graças a um relógio global sincronizado',
          'Cada mensagem pode ser perdida, mas nunca duplicada',
          'As mensagens chegam na ordem de envio, com uma cópia por consumidor',
          'Cada mensagem aceita chega a algum consumidor uma ou mais vezes, então pode haver duplicata'
        ], 'Ao menos uma vez prefere repetir a perder: pode haver duplicatas. Não garante ordem nem exatidão de uma só entrega.'),
          mcq('q3', 'Uma função de cobrança lê da fila e cobra o cliente. A fila é ao menos uma vez. O que evita cobrar duas vezes quando a mesma mensagem é reentregue?', 'c', [
          'Rodar um único consumidor, o que impediria a reentrega pela fila',
          'Aumentar o tempo de visibilidade para 1 hora, de modo que a reentrega não aconteça mais',
          'Guardar o id da mensagem tratada e ignorar ids repetidos (processamento idempotente)',
          'Apagar a mensagem antes de cobrar, para que ela não seja mais recebida'
        ], 'Idempotência neutraliza duplicatas independente da causa. Um tempo longo apenas atrasa a reentrega; um único consumidor ainda pode cair; apagar antes de cobrar arrisca perder a cobrança se o consumidor falhar.'),
          fill('q4', 'Complete com o nome do tempo em que a mensagem recebida fica escondida dos outros consumidores.', `# enquanto durar o tempo de ___, ninguém mais recebe a mensagem
m["invisivel_ate"] = agora + self.vis`, ['visibilidade', 'visibility'], 'O tempo de visibilidade esconde a mensagem durante o processamento; se não houver confirmação, ela reaparece.'),
          mcq('q5', 'Uma mensagem com formato inválido falha toda vez que é processada. Sem nenhuma proteção, o que acontece?', 'b', [
          'O produtor é obrigado a reenviá-la corrigida pela própria fila',
          'Ela é recebida, falha e reaparece repetidamente, consumindo capacidade do consumidor',
          'O consumidor passa a aceitá-la, porque o erro se repete e vira o novo padrão da aplicação',
          'A fila a descarta sozinha na primeira falha, sem registrar nada'
        ], 'Sem limite de recebimentos, a mensagem venenosa circula sem fim. A solução é um limite com envio à DLQ. A fila não descarta nem corrige sozinha.'),
          mcq('q6', 'No exemplo, m3 foi recebida em t=02, t=05 e t=08 (limite de 3 recebimentos). Onde ela foi parar depois disso?', 'd', [
          'Na fila de origem, com o contador de recebimentos reiniciado para 0',
          'Foi apagada, e o produtor recebeu um aviso de sucesso na entrega',
          'No cache do consumidor, aguardando a próxima tentativa',
          'Na fila de mensagens mortas, para investigação'
        ], 'Esgotado o limite, a mensagem vai para a fila de mensagens mortas, onde pode ser analisada. Apagá-la em silêncio esconderia o problema; reiniciar o contador repetiria o ciclo.'),
          mcq('q7', 'Um sistema atualiza o estoque com mensagens "+1" e "-1" e a fila não garante ordem. Qual desenho torna o consumo mais seguro?', 'a', [
          'Enviar o estado final ou um número de versão na mensagem, para que a ordem de chegada não mude o resultado',
          'Pôr um intervalo fixo de 1 segundo entre mensagens para forçar a ordem',
          'Aumentar o número de consumidores, para que as mensagens cheguem mais rápido',
          'Reduzir o tamanho da mensagem, pois mensagens pequenas não chegam fora de ordem'
        ], 'Mensagens que carregam o estado final ou versão são tolerantes à ordem. Intervalos fixos e mais consumidores não garantem ordem; o tamanho da mensagem não a controla.'),
          fill('q8', 'Complete: a fila separada onde ficam as mensagens que esgotaram as tentativas é a fila de mensagens ___ (sigla DLQ, em inglês dead-letter).', `# DLQ = fila de mensagens ___`, ['mortas'], 'Fila de mensagens mortas (dead-letter queue): destino das mensagens que excederam o limite de recebimentos.')
      ]
    },
    {
      id: 'cci-22-topicos-e-logs-de-eventos',
      title: 'Tópicos e logs de eventos',
      goal: 'Entender publicação e assinatura, a diferença entre fila e log de eventos, retenção, repetição de leitura e grupos de consumidores.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Publicação e assinatura',
            'Na publicação e assinatura (publish/subscribe), quem publica envia um evento a um tópico, sem saber quem vai ler. Cada assinante recebe sua própria cópia do fluxo. Diferença para a fila clássica: na fila, cada mensagem vai para UM consumidor do grupo (divisão de trabalho); no tópico, cada assinante independente recebe TODAS as mensagens (difusão). Exemplo fictício: o evento "pedido pago" é lido pelo faturamento, pelo estoque e pelo relatório, cada um no seu ritmo, sem que o serviço de pedidos conheça nenhum deles.'
          ),
          sl(
            'Log de eventos',
            'Um log de eventos (como o modelo de plataformas de streaming) é um registro apenas de acréscimo: eventos são anexados ao fim e recebem um número sequencial, o offset. Ler não apaga nada. O consumidor guarda "até onde já li" (o seu offset) e pede os próximos. Como o evento continua lá depois de lido, vários consumidores leem o mesmo log de forma independente, cada um com o seu offset. É a grande diferença para a fila, em que confirmar uma mensagem a remove.'
          ),
          sl(
            'Retenção',
            'Um log não cresce para sempre: a retenção define por quanto tempo ou por quanto volume os eventos são mantidos (por exemplo, 7 dias). Passado o limite, os mais antigos são descartados. Consequência importante: um consumidor muito atrasado pode perder eventos, porque o offset dele já aponta para algo que foi apagado. Defina a retenção pensando no pior atraso aceitável dos consumidores e na recuperação de falhas. Privacidade: retenção também é a forma de limitar quanto tempo um dado pessoal fica no log; eventos não devem carregar mais dados do que o necessário.'
          ),
          sl(
            'Grupos de consumidores e repetição de leitura',
            'Um grupo de consumidores é um conjunto de instâncias de um mesmo serviço que dividem o trabalho de ler o log, com um offset compartilhado do grupo. Grupos diferentes (faturamento, estoque) leem tudo, cada um no seu ritmo. Como o log é mantido, é possível repetir a leitura (replay): basta voltar o offset para trás e reprocessar, por exemplo depois de corrigir um erro no consumidor ou para criar um novo serviço que precisa do histórico. Isso só é seguro se o processamento for idempotente (veja a lição anterior sobre filas).'
          ),
          sl(
            'Simulação executada',
            'O código define a classe "Topico" com retenção de 5 eventos. "publicar" anexa o evento com o próximo offset e descarta os mais antigos além do limite. "ler" devolve um lote a partir do offset do grupo e avança esse offset. Publicamos 8 eventos, o que deixa só os 5 últimos (base = 3). Dois grupos leem de forma independente e, no fim, o grupo "faturamento" volta o offset para 0 e repete a leitura. Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo.',
            `class Topico:
    def __init__(self, retencao):
        self.log = []          # lista de (offset, evento)
        self.base = 0          # offset do primeiro evento ainda retido
        self.prox = 0
        self.retencao = retencao
        self.offsets = {}      # grupo -> proximo offset a ler
    def publicar(self, ev):
        self.log.append((self.prox, ev))
        self.prox += 1
        while len(self.log) > self.retencao:      # retencao: descarta os mais antigos
            self.log.pop(0)
            self.base += 1
    def ler(self, grupo, quantos):
        o = max(self.offsets.get(grupo, 0), self.base)   # offset ja expirado -> pula para o mais antigo retido
        lote = [e for (off, e) in self.log if o <= off < o + quantos]
        self.offsets[grupo] = o + len(lote)
        return lote

t = Topico(retencao=5)
for i in range(1, 9):
    t.publicar(f"evento-{i}")
print("retidos:", [e for _, e in t.log], "| base =", t.base)
print("grupo faturamento le 3:", t.ler("faturamento", 3))
print("grupo estoque     le 2:", t.ler("estoque", 2))
print("grupo faturamento le 3:", t.ler("faturamento", 3))
t.offsets["faturamento"] = 0               # repeticao de leitura: volta o offset
print("faturamento repete    :", t.ler("faturamento", 10))

# Saída real desta execução (Python 3, biblioteca padrão):
# retidos: ['evento-4', 'evento-5', 'evento-6', 'evento-7', 'evento-8'] | base = 3
# grupo faturamento le 3: ['evento-4', 'evento-5', 'evento-6']
# grupo estoque     le 2: ['evento-4', 'evento-5']
# grupo faturamento le 3: ['evento-7', 'evento-8']
# faturamento repete    : ['evento-4', 'evento-5', 'evento-6', 'evento-7', 'evento-8']`
          ),
          sl(
            'O que a saída mostra e como escolher',
            'Dos 8 eventos, restam 5: "evento-4" a "evento-8", e o offset do grupo foi ajustado ao mais antigo retido (o 1 a 3 já foram perdidos). Faturamento e estoque leram o mesmo "evento-4" e "evento-5", cada um com seu offset; e a repetição trouxe os 5 retidos de novo. Como escolher: fila quando a mensagem é uma tarefa a ser feita uma vez por um trabalhador; tópico/log quando vários consumidores precisam do mesmo fato, quando você quer histórico e repetição de leitura, ou fluxo contínuo de dados. Muitos sistemas usam os dois.'
          )
        ]
      },
      questions: [
          mcq('q1', 'Três serviços (faturamento, estoque e relatório) precisam receber TODO evento "pedido pago", cada um no seu ritmo. Qual desenho se encaixa?', 'b', [
          'Uma fila única compartilhada, em que cada mensagem vai para só um dos três serviços',
          'Um tópico com assinatura independente: cada serviço lê os eventos com seu próprio offset',
          'Um arquivo de texto no armazenamento de objetos, reescrito a cada novo pedido',
          'Três cópias do banco de dados, uma por serviço, sincronizadas por consulta manual a cada hora'
        ], 'Quando todos precisam do mesmo fato, usa-se publicação e assinatura, com leitura independente. Numa fila compartilhada cada mensagem iria para um só serviço.'),
          mcq('q2', 'Qual é a principal diferença entre ler de uma fila e ler de um log de eventos?', 'a', [
          'No log a leitura não apaga o evento e cada consumidor mantém seu offset; na fila, confirmar a mensagem a remove',
          'No log os eventos são sempre entregues fora de ordem; na fila a ordem é sempre exata',
          'O log só aceita um consumidor por vez, enquanto a fila aceita muitos',
          'A fila guarda os dados de forma permanente e o log os descarta ao ler'
        ], 'O log é um registro de acréscimo, e ler não apaga; a retenção cuida da remoção. Na fila, a confirmação elimina a mensagem. As demais afirmações trocam as características.'),
          mcq('q3', 'Um log tem retenção de 5 eventos, já recebeu 8 e um consumidor ainda não leu nada (offset 0). O que acontece na próxima leitura dele?', 'c', [
          'Ele recebe só o último evento, pois o log mantém só o estado mais recente',
          'A leitura falha e o log é apagado por inteiro, para recomeçar do zero',
          'Ele começa do evento mais antigo ainda retido; os descartados estão perdidos para ele',
          'Ele recebe os 8 eventos, porque o log guarda os dados enquanto houver consumidores atrasados'
        ], 'A retenção descarta os mais antigos independente de haver consumidores atrasados; por isso o offset é ajustado ao primeiro evento retido, e os anteriores se perderam para ele.'),
          fill('q4', 'Complete com o termo que designa o número sequencial de um evento no log.', `# cada evento anexado recebe um ___
self.log.append((self.prox, ev))`, ['offset'], 'O offset é a posição sequencial do evento; o consumidor guarda o offset de onde parou.'),
          mcq('q5', 'Depois de corrigir um defeito no serviço de faturamento, a equipe quer reprocessar os eventos dos últimos dias. O que torna isso possível e seguro em um log?', 'd', [
          'Aumentar o número de consumidores do grupo, que passam a ler o passado automaticamente',
          'Apagar o tópico e recriá-lo, pois o log recompõe os eventos a partir do banco',
          'Pedir ao produtor que publique de novo os eventos do passado em um novo tópico',
          'Recuar o offset do grupo, com processamento idempotente'
        ], 'Como a leitura não apaga, basta recuar o offset; a idempotência evita efeito duplicado nos eventos já tratados. As outras ações não existem ou perdem dados.'),
          mcq('q6', 'Dois grupos de consumidores, "faturamento" e "estoque", leem o mesmo tópico. O faturamento já leu 3 eventos e o estoque 2. O que isso indica?', 'd', [
          'O faturamento apagou 3 eventos do log, deixando menos para o estoque',
          'O estoque está quebrado, pois os grupos deveriam ler o mesmo número de eventos',
          'Os dois grupos dividem os eventos entre si, cada evento indo a só um grupo',
          'Cada grupo tem seu offset e avança no seu ritmo'
        ], 'Grupos diferentes são independentes, com offsets próprios. A divisão de eventos acontece dentro de um grupo, não entre grupos, e a leitura não apaga.'),
          mcq('q7', 'Por que a retenção também é uma questão de privacidade?', 'a', [
          'Ela define por quanto tempo os eventos, que podem conter dados pessoais, ficam guardados',
          'Eventos com dados pessoais são proibidos em tópicos configurados com qualquer tempo de retenção',
          'Ela criptografa os eventos antes de qualquer consumidor lê-los',
          'Quanto maior a retenção, menos réplicas o log precisa manter'
        ], 'Retenção limita o tempo de guarda, alinhado à minimização. Não criptografa nada por si, não proíbe dados pessoais (exige tratamento adequado) e não altera o número de réplicas.'),
          fill('q8', 'Complete: ler de novo eventos já lidos, voltando o offset, é chamado de repetição de leitura, em inglês ___.', `# t.offsets["faturamento"] = 0  -> reprocessar tudo (___)`, ['replay'], 'Replay é reprocessar eventos do passado voltando o offset do consumidor.')
      ]
    },
    {
      id: 'cci-58-notificacoes-e-comunicacao-como-servico',
      title: 'Notificações e comunicação como serviço',
      goal: 'Entender e-mail, SMS, push e webhooks como serviços, o papel das filas de envio, a reputação, os limites de taxa, o consentimento e a reentrega, com uma simulação executada com contatos fictícios.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Quatro canais de comunicação',
            'Quase todo sistema precisa avisar alguém: pedido enviado, senha redefinida, pagamento aprovado. Na nuvem, o envio é oferecido como serviço: sua aplicação chama uma API com destinatário e conteúdo e o provedor cuida da entrega. E-mail: barato, aceita textos longos, mas a entrega não é garantida (pode cair no spam) e depende de reputação. SMS: chega a qualquer celular, é curto, custa por mensagem e não é um canal seguro para dados sensíveis. Push: notificação no aparelho de quem instalou o aplicativo, barata e rápida, mas exige que a pessoa tenha instalado e permitido. Webhook: em vez de uma pessoa, avisa outro SISTEMA, enviando uma requisição HTTP para um endereço que o parceiro cadastrou. Escolha pelo destinatário (pessoa ou sistema), pela urgência e pelo risco do conteúdo.'
          ),
          sl(
            'Filas de envio, reentrega e falhas',
            'Enviar uma mensagem chama um serviço externo, que pode estar lento ou fora do ar. Se a sua aplicação espera a resposta antes de continuar, a lentidão do envio trava a compra. A solução é a fila de envio (veja «Filas e entrega ao menos uma vez»): a aplicação coloca o pedido de envio na fila e segue; trabalhadores consomem a fila e chamam o provedor. Se o envio falha por motivo temporário, a mensagem volta à fila e é reentregue algumas vezes (com espera crescente); passado o número máximo de tentativas, vai para a fila de mensagens mortas, onde uma pessoa investiga. Como "ao menos uma vez" pode duplicar, o envio deve ser idempotente: um identificador de mensagem evita mandar o mesmo aviso duas vezes. Falhas definitivas (caixa inexistente, número inválido) não devem ser retentadas para sempre.'
          ),
          sl(
            'Limites de taxa e reputação',
            'Provedores limitam quantas mensagens por segundo ou por dia você pode enviar (limite de taxa), e redes de e-mail e de telefonia limitam o remetente que parece abusivo. Por isso o trabalhador de envio deve controlar o ritmo e tratar a resposta "limite excedido" esperando e tentando depois, em vez de insistir. Para e-mail existe ainda a reputação do remetente: a soma de sinais como mensagens devolvidas por endereço inexistente (bounces), reclamações de spam e envios para listas compradas. Reputação ruim faz seus e-mails irem para a caixa de spam ou serem recusados, inclusive os importantes. Boas práticas: manter uma lista de supressão (endereços que devolveram ou pediram para sair) e não enviar a eles; limpar endereços inválidos; e autenticar o domínio remetente com registros DNS (SPF, DKIM e DMARC são os nomes das técnicas) que provam que o provedor está autorizado a enviar em nome do seu domínio.'
          ),
          sl(
            'Webhooks: quando você é quem recebe ou quem envia',
            'No webhook, o remetente faz uma requisição HTTP ao endereço do parceiro. Quem envia deve esperar uma resposta de sucesso rápida; se vier erro ou demora, reentrega com espera crescente, o que também pode duplicar eventos. Quem recebe deve responder rápido (guardar o evento e processar depois), tratar duplicatas pelo identificador do evento (idempotência) e confirmar que a requisição veio mesmo do remetente, por exemplo verificando uma assinatura calculada com um segredo compartilhado, em vez de confiar em qualquer requisição que chegue ao endereço. Esse endereço é público e, portanto, alvo de requisições falsas.'
          ),
          sl(
            'Consentimento, finalidade e privacidade',
            'E-mail, telefone e identificador de aparelho são dados pessoais. Antes de enviar, pergunte: para que finalidade eu tenho este contato e a pessoa concordou ou existe outra base legal? Mensagens transacionais (confirmar um pedido que a pessoa fez) diferem de mensagens promocionais (marketing), que costumam exigir consentimento claro e uma forma simples de cancelar. Registre a escolha da pessoa (o que aceitou e quando) e respeite o cancelamento: quem pediu para sair vai para a lista de supressão. Minimização: não coloque dados sensíveis no corpo de SMS ou e-mail (podem ser lidos fora do seu controle), colete só o contato necessário e não grave endereços completos nos logs (mascare, por exemplo a***@example.com). Ao contratar o serviço, a empresa costuma ser a controladora e o provedor a operadora dos dados (visão geral da LGPD); isto não substitui orientação jurídica.'
          ),
          sl(
            'Simulação: fila de envio com limite e reentrega',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Os contatos são fictícios (example.com). Quem não aceita e-mail é descartado antes de entrar na fila (consentimento). A fila é uma deque; a cada tick (passo de tempo) o trabalhador envia no máximo LIMITE_POR_TICK mensagens (limite de taxa). A caixa cheia sempre falha: a mensagem é reenfileirada até MAX_TENTATIVAS e então vai para a fila morta. Executado de verdade; a saída abaixo é a real.',
            `import collections

contatos = [
    {'email': 'ana@example.com', 'aceita_email': True},
    {'email': 'bruno@example.com', 'aceita_email': False},
    {'email': 'carla@example.com', 'aceita_email': True},
    {'email': 'caixa-cheia@example.com', 'aceita_email': True},
]
LIMITE_POR_TICK = 2
MAX_TENTATIVAS = 3

fila = collections.deque()
for c in contatos:
    if c['aceita_email']:
        fila.append({'para': c['email'], 'tentativas': 0})
    else:
        print('descartado (sem consentimento):', c['email'])

morta = []
tick = 0
while fila:
    tick += 1
    print('tick', tick)
    for _ in range(min(LIMITE_POR_TICK, len(fila))):
        msg = fila.popleft()
        msg['tentativas'] += 1
        if msg['para'] == 'caixa-cheia@example.com':
            if msg['tentativas'] >= MAX_TENTATIVAS:
                morta.append(msg['para'])
                print('  falha definitiva ->', msg['para'])
            else:
                fila.append(msg)
                print('  falha, reenfileirada ->', msg['para'], msg['tentativas'])
        else:
            print('  entregue ->', msg['para'])
print('fila morta:', morta)

# --- saída real (executado nesta máquina) ---
# descartado (sem consentimento): bruno@example.com
# tick 1
#   entregue -> ana@example.com
#   entregue -> carla@example.com
# tick 2
#   falha, reenfileirada -> caixa-cheia@example.com 1
# tick 3
#   falha, reenfileirada -> caixa-cheia@example.com 2
# tick 4
#   falha definitiva -> caixa-cheia@example.com
# fila morta: ['caixa-cheia@example.com']`
          ),
          sl(
            'Lendo o resultado',
            'Bruno não aceitou e-mail e nem entrou na fila. No tick 1, o limite de 2 mensagens por tick deixou passar Ana e Carla, entregues. A caixa cheia só foi tentada no tick 2, falhou, voltou à fila e falhou de novo no tick 3; na terceira tentativa foi para a fila morta, em vez de ficar tentando para sempre. Limitações: a simulação não tem espera crescente entre tentativas, nem distingue falha temporária de definitiva (um serviço real separa as duas), e não implementa idempotência por identificador.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um parceiro logístico precisa ser avisado automaticamente, por sistema, sempre que um pedido for pago. Qual canal combina melhor com esse destinatário?', 'd', [
          'SMS para o celular do gerente do parceiro, com os dados do pedido',
          'E-mail com o resumo do pedido enviado para a caixa postal geral do parceiro toda manhã',
          'Notificação push no aplicativo do cliente final',
          'Webhook, que envia uma requisição HTTP ao endereço cadastrado pelo parceiro'
        ], 'O destinatário é um sistema, e o webhook entrega o evento diretamente a ele. SMS e e-mail dependem de uma pessoa ler e agir, e o push vai para o cliente, não para o parceiro.'),
        mcq('q2', 'A tela de checkout chama diretamente o serviço de e-mail e espera a resposta. Quando o provedor de e-mail fica lento, os pagamentos demoram. Qual mudança resolve a causa?', 'd', [
          'Trocar o e-mail por SMS nas compras para evitar o provedor lento',
          'Enviar o mesmo e-mail três vezes para compensar a lentidão do provedor',
          'Aumentar o tempo limite da chamada do checkout para vários minutos',
          'Enfileirar o envio e deixar trabalhadores chamarem o provedor'
        ], 'A fila desacopla a compra do envio: a lentidão do provedor afeta só o ritmo dos e-mails. Esperar mais ou duplicar mensagens piora a experiência e trocar de canal não remove o acoplamento.'),
        mcq('q3', 'Uma campanha para 50 mil endereços comprados em uma lista externa teve muitas mensagens devolvidas e reclamações de spam. Dias depois, até e-mails de redefinição de senha caem no spam. Qual é o mecanismo e a correção?', 'a', [
          'A reputação do remetente caiu; é preciso parar de enviar a endereços inválidos e manter lista de supressão',
          'Os e-mails de senha usam um protocolo especial, que os provedores bloqueiam depois de campanhas',
          'O provedor aplicou um limite de taxa temporário; basta esperar o limite renovar sem mudar nada',
          'Os destinatários trocaram de operadora de internet, o que afeta a entrega'
        ], 'Devoluções e reclamações derrubam a reputação, que afeta todo o domínio remetente, inclusive mensagens importantes. Limite de taxa limita o volume, não explica a ida ao spam, e não existe protocolo especial de senha bloqueado nem relação com a operadora.'),
        fill('q4', 'Complete para decidir se a mensagem ainda pode ser reenfileirada.', `MAX_TENTATIVAS = 3
tentativas = 2
if tentativas < ___:
    print('reenfileirar')
else:
    print('fila morta')`, ['MAX_TENTATIVAS', '3'], 'Enquanto o número de tentativas for menor que o máximo, a mensagem volta à fila; ao atingir o máximo, vai para a fila de mensagens mortas.'),
        mcq('q5', 'Um serviço de SMS aceita no máximo 100 mensagens por minuto. Você precisa enviar 10.000 avisos, respeitando o limite, em um único canal. Quanto tempo leva no mínimo?', 'd', [
          '10 minutos',
          '1.000 minutos',
          '10.000 minutos',
          '100 minutos'
        ], 'Tempo mínimo é o total dividido pela taxa: 10.000 / 100 = 100 minutos. Os demais valores ignoram a divisão ou erram a ordem de grandeza.'),
        mcq('q6', 'Um cliente cancela o recebimento de promoções por e-mail, mas continua comprando. Como o sistema deve agir?', 'a', [
          'Registrar o cancelamento e suprimir o contato do marketing, mantendo avisos do pedido',
          'Ignorar o pedido enquanto ele continuar comprando, pois a compra renova o consentimento',
          'Apagar a conta inteira do cliente, inclusive o histórico de pedidos',
          'Continuar enviando, mas com o assunto em letras minúsculas para parecer menos comercial'
        ], 'O cancelamento vale para a finalidade promocional e deve ser respeitado, sem prejudicar avisos do pedido. Comprar não renova o consentimento, apagar tudo é desproporcional e disfarçar a mensagem desrespeita a escolha da pessoa.'),
        mcq('q7', 'Um receptor de webhook recebeu duas vezes o mesmo evento "pedido 4812 pago" (mesmo identificador de evento), porque o remetente reentregou ao não ver a confirmação a tempo. O que evita cobrar ou despachar duas vezes?', 'c', [
          'Pedir ao remetente que nunca reentregue nada, mesmo quando houver falha',
          'Desligar o webhook e consultar o parceiro uma vez por dia',
          'Guardar os identificadores de evento já processados e ignorar repetições',
          'Processar toda requisição que chegar, pois cada uma pode ser um evento diferente'
        ], 'A reentrega ao menos uma vez torna duplicatas normais; o identificador permite reconhecer o repetido. Desligar perde tempo real, exigir fim das reentregas faz perder eventos em falhas e processar tudo duplica o efeito.'),
        fill('q8', 'Complete para calcular quantas mensagens cabem neste tick, sem passar do limite nem do tamanho da fila.', `from collections import deque

fila = deque(['a', 'b', 'c'])
LIMITE_POR_TICK = 2
n = min(LIMITE_POR_TICK, ___(fila))
print(n)`, ['len'], 'len devolve o tamanho da fila; o mínimo entre o limite e esse tamanho evita tentar enviar mais do que existe: min(2, 3) = 2.')
      ]
    },
    {
      id: 'cci-23-funcoes-eventos-limites-e-partida-a-frio',
      title: 'Funções, eventos, limites e partida a frio',
      goal: 'Entender gatilhos, tempo máximo, memória e concorrência de funções sob demanda, o que é partida a frio e por que o estado precisa ficar fora da função.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é uma função sob demanda',
            'Uma função sob demanda (a ideia por trás do FaaS, já vista no curso de Modelos de Nuvem) é um pedaço de código que a plataforma executa quando algo acontece, sem que você mantenha servidor ligado. Você envia o código, define um gatilho e paga pelo tempo de execução. A plataforma cria e destrói as instâncias que rodam o código conforme a demanda. Aqui veremos os limites técnicos que moldam o que cabe nesse modelo.'
          ),
          sl(
            'Gatilhos e eventos',
            'Um gatilho (trigger) liga um evento à função: uma requisição HTTP chegando a um gateway, um arquivo gravado no armazenamento de objetos, uma mensagem na fila, um horário agendado. O evento é entregue à função como dados de entrada (quem, o quê, quando). Boa prática: validar o evento (ele vem de fora) e tratar a possibilidade de a plataforma entregar o mesmo evento mais de uma vez, tornando a função idempotente. Exemplo fictício: "arquivo enviado" dispara a função que cria a miniatura da imagem.'
          ),
          sl(
            'Limites: tempo, memória e concorrência',
            'Funções têm limites configuráveis, até o teto do provedor (conforme a documentação do provedor na versão em uso): tempo máximo de execução (passou dele, a plataforma interrompe), memória (e, em geral, a CPU acompanha a memória) e concorrência (quantas instâncias rodam ao mesmo tempo; acima disso, as requisições são recusadas ou enfileiradas). Consequência de projeto: tarefas longas devem ser divididas em etapas curtas ou ir para outro serviço (lote, contêiner). Erro comum: esquecer o limite de concorrência e, numa rajada, derrubar o banco que a função usa ou ser limitado pela plataforma.'
          ),
          sl(
            'Partida a frio',
            'Quando chega uma requisição e não há instância pronta, a plataforma precisa criar uma: baixar o código, iniciar o ambiente e rodar a inicialização. Esse atraso extra é a partida a frio (cold start). Se já existe uma instância ociosa (quente, warm), ela atende na hora. Depois de um período sem uso a instância é descartada, e o ciclo recomeça. Mitigações: pacote pequeno, inicialização leve (abrir conexões fora do caminho de cada requisição, quando possível), manter instâncias pré-aquecidas (com custo) e aceitar o atraso quando a tarefa é assíncrona.'
          ),
          sl(
            'Estado externo',
            'Cada instância é descartável e atende apenas parte das requisições. Uma variável guardada na memória de uma instância não é vista pelas outras e some quando ela é descartada. Por isso o estado que precisa durar ou ser compartilhado (contadores, sessões, resultados) deve ficar fora: em banco, cache ou armazenamento de objetos. Dentro da instância, só vale guardar o que pode ser refeito (um cache local de configuração, por exemplo). Segredos entram por variáveis protegidas ou cofre, nunca no código da função (veja as lições seguintes de segredos).'
          ),
          sl(
            'Simulação executada',
            'O código modela a plataforma: partida a frio custa 300 ms, requisição em instância quente 20 ms, execução 100 ms, no máximo 3 instâncias e descarte após 5.000 ms de ociosidade. Na rajada de t=0 a t=40, as três primeiras criam instâncias; as duas seguintes encontram o limite e são rejeitadas (None). Em t=1000 e t=1200, instâncias quentes respondem em 120 ms. Em t=20000, passou muito tempo e todas foram descartadas: novas partidas a frio. Por fim, dois contadores locais divergem do contador externo. Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Tempos em ms são fictícios.',
            `class Plataforma:
    def __init__(self, max_inst=3, ociosa=5000, frio=300, quente=20):
        self.inst = []      # cada instancia: {"livre_em": t, "ultimo_uso": t}
        self.max, self.ociosa, self.frio, self.quente = max_inst, ociosa, frio, quente
        self.frias = self.quentes = self.rejeitadas = 0
    def invocar(self, t, duracao=100):
        # remove instancias ociosas ha mais de 'ociosa' ms
        self.inst = [i for i in self.inst if t - i["ultimo_uso"] <= self.ociosa]
        for i in self.inst:
            if i["livre_em"] <= t:                  # instancia quente e livre
                i["livre_em"] = i["ultimo_uso"] = t + self.quente + duracao
                self.quentes += 1
                return self.quente + duracao
        if len(self.inst) < self.max:               # cria instancia: partida a frio
            fim = t + self.frio + duracao
            self.inst.append({"livre_em": fim, "ultimo_uso": fim})
            self.frias += 1
            return self.frio + duracao
        self.rejeitadas += 1                        # limite de concorrencia atingido
        return None

p = Plataforma()
# tempos de chegada em ms: uma rajada, um intervalo curto e outro longo
chegadas = [0, 10, 20, 30, 40, 1000, 1200, 20000, 20050]
for t in chegadas:
    print(f"t={t:6d}ms latencia={p.invocar(t)}")
print("frias:", p.frias, "quentes:", p.quentes, "rejeitadas:", p.rejeitadas)

# Estado: variavel local da instancia x armazenamento externo
local = [{"contador": 0}, {"contador": 0}]
externo = {"contador": 0}
for n in range(6):
    local[n % 2]["contador"] += 1       # cada requisicao cai em uma instancia
    externo["contador"] += 1
print("contadores locais:", [x["contador"] for x in local], "| externo:", externo["contador"])

# Saída real desta execução (Python 3, biblioteca padrão):
# t=     0ms latencia=400
# t=    10ms latencia=400
# t=    20ms latencia=400
# t=    30ms latencia=None
# t=    40ms latencia=None
# t=  1000ms latencia=120
# t=  1200ms latencia=120
# t= 20000ms latencia=400
# t= 20050ms latencia=400
# frias: 5 quentes: 2 rejeitadas: 2
# contadores locais: [3, 3] | externo: 6`
          )
        ]
      },
      questions: [
          mcq('q1', 'O que é uma partida a frio (cold start) em uma função sob demanda?', 'c', [
          'O tempo que o banco leva para esfriar depois de uma grande rajada de consultas',
          'O tempo de espera do usuário quando a função usa criptografia em repouso para ler os dados',
          'O atraso extra para criar uma instância e inicializar o código quando não há uma pronta',
          'O desligamento programado das funções às 3 da manhã para manutenção'
        ], 'A partida a frio ocorre quando é preciso criar uma instância nova antes de atender. Não tem relação com criptografia, manutenção agendada ou temperatura do banco.'),
          mcq('q2', 'Uma função que gera relatórios leva 40 minutos, mas o limite de tempo máximo da plataforma é bem menor. O que fazer?', 'b', [
          'Remover o tempo máximo por configuração, pois ele existe só para facilitar a cobrança',
          'Dividir em etapas curtas ou levar o trabalho a um serviço de lote ou contêiner sem esse limite',
          'Chamar a função várias vezes ao mesmo tempo, de modo que o relatório complete antes de expirar',
          'Aumentar a memória até a função terminar mais rápido que o limite, sem mudar o código'
        ], 'Limites de tempo são impostos pela plataforma. Tarefas longas devem ser quebradas ou migradas para outro modelo. Memória extra só ajuda se o gargalo fosse memória e não elimina o teto; rodar em paralelo não junta as partes.'),
          mcq('q3', 'Cinco requisições chegam em 40 ms, o limite é de 3 instâncias e cada requisição ocupa uma instância por 100 ms ou mais. O que ocorre com as duas que passam do limite?', 'a', [
          'São rejeitadas ou enfileiradas pela plataforma, porque o limite de concorrência foi atingido',
          'A plataforma cria instâncias adicionais acima do limite e cobra o valor em dobro por cada uma delas',
          'Elas são executadas em uma instância quente que já estava ocupada, ao mesmo tempo',
          'Elas esperam dentro da própria função, que aumenta sua memória sozinha'
        ], 'O limite de concorrência impede mais instâncias simultâneas; as excedentes são recusadas ou enfileiradas (na simulação, rejeitadas). Uma instância que atende uma requisição por vez não atende outra ao mesmo tempo.'),
          fill('q4', 'Complete com o nome do atraso extra causado pela criação de uma nova instância (em inglês, cold start; em português, partida a ___).', `# 300 ms a mais quando não há instância pronta: partida a ___
return self.frio + duracao`, ['frio'], 'Partida a frio é o atraso de criar e inicializar uma instância nova.'),
          mcq('q5', 'Uma função incrementa uma variável global na memória a cada chamada para contar acessos. Com várias instâncias, a contagem sai errada. Por quê?', 'c', [
          'A linguagem da função limita variáveis globais a no máximo 10 incrementos',
          'A plataforma soma os contadores das instâncias com cinco minutos de atraso a cada leitura feita',
          'Cada instância tem memória própria, que não é compartilhada e some quando ela é descartada',
          'O gatilho apaga a variável a cada evento, para evitar vazamento de dados'
        ], 'Instâncias são isoladas e descartáveis; estado compartilhado precisa ficar em armazenamento externo. Não há soma automática nem limite de incrementos.'),
          mcq('q6', 'Uma API chama a função tanto de forma síncrona por usuários quanto em lotes noturnos. Os usuários reclamam de lentidão esporádica logo na primeira requisição depois de períodos parados. Qual é a causa mais provável e uma mitigação?', 'd', [
          'Falta de memória no banco; migrar o banco para um disco maior',
          'Um limite de tempo muito alto, e a solução seria reduzi-lo a 1 segundo para a função falhar rápido',
          'O gatilho estar duplicado; removê-lo para as requisições chegarem uma vez só',
          'Partida a frio; reduzir o pacote e a inicialização ou manter instâncias pré-aquecidas'
        ], 'A lentidão só na primeira requisição depois de ociosidade é típica de partida a frio. Pacote enxuto ou instâncias pré-aquecidas atacam a causa. Disco do banco, limite de tempo e gatilho duplicado não explicam o padrão.'),
          mcq('q7', 'Qual é a boa prática para a função que processa um arquivo enviado e pode receber o mesmo evento mais de uma vez?', 'b', [
          'Confiar em que a plataforma entrega cada evento exatamente uma vez e dispensar qualquer verificação',
          'Tornar a função idempotente, de modo que processar o evento de novo não duplique o efeito',
          'Guardar o contador de eventos processados na memória da instância',
          'Desativar o gatilho depois do primeiro evento, para evitar qualquer repetição'
        ], 'Eventos podem ser entregues mais de uma vez, então a função deve tolerar repetição. Desativar o gatilho interromperia o serviço; supor entrega única é arriscado; a memória da instância se perde e não é compartilhada.'),
          fill('q8', 'Complete: o estado que precisa durar deve ficar em armazenamento ___ à função (fora da instância).', `# contador compartilhado fora da instância
externo = {"contador": 0}   # armazenamento ___ à função`, ['externo', 'externa'], 'O estado duradouro vai para armazenamento externo (banco, cache, objetos), pois as instâncias são descartáveis.')
      ]
    },
    {
      id: 'cci-24-conteineres-registro-e-escalonamento',
      title: 'Contêineres: registro e escalonamento',
      goal: 'Entender imagens e registros, a diferença entre tag e digest, como um escalonador encaixa contêineres em nós usando requisições e limites e por que isso é um problema de empacotamento (bin packing).',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Imagem, registro e contêiner em nuvem',
            'Uma imagem é o pacote imutável com o programa e suas dependências; um contêiner é a imagem em execução (a base está no curso de Containers, que cobre Docker; aqui vemos o lado de operação em nuvem). Imagens ficam em um registro (registry): um serviço de armazenamento de imagens, privado ou público, com controle de acesso. O pipeline de entrega envia a imagem ao registro e os nós da nuvem a baixam de lá para executar. Por isso o registro é uma peça crítica: se estiver fora do ar ou for comprometido, ninguém consegue implantar, e imagens maliciosas viram código dentro da sua rede.'
          ),
          sl(
            'Tag x digest',
            'Uma imagem é identificada de duas formas. O digest é uma impressão digital (hash) do conteúdo: mudou um byte, mudou o digest, e ele nunca aponta para outra coisa. A tag ("loja:estavel") é um apelido legível que o publicador pode mover para outra imagem a qualquer momento. Consequência: implantar por tag pode trazer, sem aviso, um conteúdo diferente do testado; implantar por digest é reproduzível. Boas práticas: fixar digest em produção, usar registro privado, varrer imagens em busca de vulnerabilidades conhecidas, e nunca embutir segredos na imagem, pois as camadas ficam armazenadas e podem ser extraídas.'
          ),
          sl(
            'Nós e escalonador',
            'Os contêineres rodam em nós (nodes): máquinas virtuais ou físicas com CPU e memória. Quem decide em qual nó cada contêiner roda é o escalonador (scheduler) de um orquestrador (o próximo tópico do curso trata de Kubernetes). Ele olha o que cada nó tem livre e o que cada contêiner pede, e escolhe um nó onde cabe. Se nenhum nó tem espaço, o contêiner fica pendente até haver capacidade (ou até o autoescalonamento adicionar um nó).'
          ),
          sl(
            'Requisições e limites',
            'Cada contêiner declara dois números por recurso. A requisição (request) é a quantidade reservada: o escalonador soma as requisições para decidir se cabe. O limite (limit) é o teto de uso: acima dele a CPU é estrangulada, e a memória excedida faz o contêiner ser encerrado (por falta de memória). Erros comuns: não declarar requisições (o escalonador empilha tudo no mesmo nó e a máquina sufoca), declarar requisições muito acima do uso real (nós "cheios" no papel e ociosos na prática, com custo desperdiçado) e limite de memória abaixo do pico (encerramentos repetidos).'
          ),
          sl(
            'Empacotamento (bin packing) executado',
            'Encaixar contêineres em nós é o problema clássico de empacotamento: itens de tamanhos diferentes em caixas de capacidade fixa, usando o menor número de caixas. Achar a solução ótima é difícil; heurísticas simples funcionam bem. O código tem nós de 4 CPU e 8 GiB e seis contêineres com requisições. "encaixar" percorre a ordem dada e põe cada contêiner no primeiro nó onde cabem CPU e memória (primeiro encaixe, first-fit). Rodamos na ordem de chegada e depois com os maiores primeiro. Na segunda parte, uma tag é movida para outro digest. Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo.',
            `import hashlib
nos = [{"nome": f"no-{i}", "cpu": 4.0, "mem": 8.0, "pods": []} for i in range(4)]
# pedidos (requests) de cada conteiner: (nome, cpu, memoria em GiB)
pedidos = [("api-a", 2.0, 2.0), ("cache", 1.0, 3.0), ("api-b", 2.0, 2.0),
           ("batch", 3.0, 2.0), ("web", 1.0, 1.0), ("relatorio", 3.0, 4.0)]

def encaixar(nos, ordem):
    for n in nos:
        n["pods"], n["usa_cpu"], n["usa_mem"] = [], 0.0, 0.0
    sem_lugar = []
    for nome, cpu, mem in ordem:
        for n in nos:
            if n["usa_cpu"] + cpu <= n["cpu"] and n["usa_mem"] + mem <= n["mem"]:
                n["pods"].append(nome); n["usa_cpu"] += cpu; n["usa_mem"] += mem
                break
        else:
            sem_lugar.append(nome)
    return sem_lugar

por_tamanho = sorted(pedidos, key=lambda p: -(p[1] / 4 + p[2] / 8))
for titulo, ordem in (("na ordem de chegada", pedidos), ("maiores primeiro   ", por_tamanho)):
    sem = encaixar(nos, ordem)
    usados = sum(1 for n in nos if n["pods"])
    print(titulo, "| nos usados:", usados, "| sem lugar:", sem)
    for n in nos:
        if n["pods"]:
            print("   ", n["nome"], n["pods"], "cpu %.1f/4 mem %.1f/8" % (n["usa_cpu"], n["usa_mem"]))

# Imagem: o digest identifica o conteudo; a tag e so um apelido que pode mudar
v1 = hashlib.sha256(b"camadas-da-imagem-v1").hexdigest()[:12]
v2 = hashlib.sha256(b"camadas-da-imagem-v2").hexdigest()[:12]
tags = {"loja:estavel": v1}
print("tag loja:estavel ->", tags["loja:estavel"])
tags["loja:estavel"] = v2
print("depois de novo push ->", tags["loja:estavel"], "(o digest antigo", v1, "continua existindo)")

# Saída real desta execução (Python 3, biblioteca padrão):
# na ordem de chegada | nos usados: 4 | sem lugar: []
#     no-0 ['api-a', 'cache', 'web'] cpu 4.0/4 mem 6.0/8
#     no-1 ['api-b'] cpu 2.0/4 mem 2.0/8
#     no-2 ['batch'] cpu 3.0/4 mem 2.0/8
#     no-3 ['relatorio'] cpu 3.0/4 mem 4.0/8
# maiores primeiro    | nos usados: 3 | sem lugar: []
#     no-0 ['relatorio', 'cache'] cpu 4.0/4 mem 7.0/8
#     no-1 ['batch', 'web'] cpu 4.0/4 mem 3.0/8
#     no-2 ['api-a', 'api-b'] cpu 4.0/4 mem 4.0/8
# tag loja:estavel -> 335313fbc085
# depois de novo push -> c67dbde97c61 (o digest antigo 335313fbc085 continua existindo)`
          ),
          sl(
            'Lendo o resultado',
            'Na ordem de chegada, foram usados 4 nós, com nós quase vazios (o nó-1 usa só 2 de 4 CPU). Com os maiores primeiro, os mesmos seis contêineres cabem em 3 nós, todos com 4/4 de CPU. A ordem mudou o custo: um nó a menos para pagar. Na prática o escalonador também considera afinidades, falhas de zona e margem para picos, então nunca se enche tudo a 100%; mas a lição vale: requisições realistas e bom empacotamento economizam nós. Fique atento também à tag: no fim da saída, mover "loja:estavel" mudou o digest apontado, enquanto o digest antigo continua existindo.'
          )
        ]
      },
      questions: [
          mcq('q1', 'Qual é a diferença entre a tag e o digest de uma imagem?', 'c', [
          'A tag identifica a imagem de forma imutável e o digest só informa o tamanho',
          'A tag é calculada a partir do conteúdo, enquanto o digest é escolhido livremente pelo publicador',
          'O digest identifica o conteúdo exato e é fixo; a tag é um apelido que pode ser movido',
          'Os dois são apelidos legíveis; o digest só é usado em registros públicos'
        ], 'O digest é um hash do conteúdo e, portanto, imutável; a tag pode ser reapontada. Por isso fixar o digest dá reprodutibilidade. As outras alternativas invertem ou inventam os papéis.'),
          mcq('q2', 'Um time implanta sempre "loja:estavel" em produção. Em um dia, o comportamento muda sem que ninguém tenha alterado a implantação. Qual é uma explicação plausível?', 'a', [
          'A tag foi movida para uma imagem nova e a implantação passou a baixar outro conteúdo',
          'O escalonador reescreveu o código da imagem ao encaixá-la em um nó',
          'O registro converteu a tag em um digest aleatório, para reforçar a segurança do pipeline',
          'A imagem envelheceu e perdeu bytes depois de muitos dias armazenada'
        ], 'Tags são móveis: quem publica pode apontá-la para outro conteúdo. Fixar o digest evita a surpresa. Escalonadores não alteram imagens, e o conteúdo armazenado não se degrada.'),
          mcq('q3', 'Em um nó de 4 CPU, já há contêineres com requisições somando 3 CPU. Um novo contêiner pede 2 CPU. O que o escalonador faz com esse nó?', 'b', [
          'Coloca o contêiner no nó e encerra o que usa mais memória',
          'Não o escolhe: a soma das requisições passaria de 4 CPU, então procura outro nó',
          'Escolhe o nó e usa o limite do contêiner novo para decidir se cabe',
          'Escolhe o nó e reduz as requisições dos outros contêineres automaticamente para caber'
        ], 'O escalonador soma requisições (reservas); 3 + 2 > 4, então não cabe. Ele não reduz reservas alheias, não olha o limite para decidir o encaixe e não encerra contêineres por conta própria nesse momento.'),
          fill('q4', 'Complete: a quantidade que o contêiner reserva e que o escalonador soma para decidir o encaixe é chamada de ___ (em inglês, request).', `# o escalonador soma as ___ de cada contêiner
n["usa_cpu"] + cpu <= n["cpu"]`, ['requisição', 'requisicao', 'requisições', 'requisicoes', 'request'], 'A requisição é o valor reservado considerado no encaixe; o limite é o teto de uso.'),
          mcq('q5', 'Um contêiner usa 900 MiB de memória no pico e tem limite de 512 MiB. O que se espera?', 'd', [
          'O escalonador o move para outro nó sem perder dado algum em memória',
          'Ele será estrangulado e ficará mais lento, mas continuará rodando sem interrupção nem perda',
          'O limite é ignorado, porque só a requisição vale para memória',
          'Ele será encerrado ao exceder o limite de memória, e isso pode se repetir a cada pico'
        ], 'Memória acima do limite leva ao encerramento do contêiner (a CPU é que é estrangulada). Mover de nó não preserva a memória nem resolve o pico.'),
          mcq('q6', 'Na simulação, os mesmos seis contêineres ocuparam 4 nós na ordem de chegada e 3 nós com os maiores primeiro. O que isso demonstra?', 'b', [
          'Os nós têm capacidade diferente dependendo de quando são usados',
          'A ordem de encaixe altera quantos nós são necessários',
          'Três nós bastam, qualquer que seja a soma das requisições pedidas',
          'O tamanho dos contêineres muda sozinho conforme a ordem de chegada'
        ], 'Com os mesmos itens e as mesmas caixas, outra ordem deu outro resultado: é a essência das heurísticas de empacotamento. Nada mudou no tamanho dos itens nem na capacidade; três nós só bastam porque a soma permitiu.'),
          mcq('q7', 'Por que embutir uma chave de acesso em uma imagem de contêiner é perigoso, mesmo que a imagem esteja em um registro privado?', 'c', [
          'Imagens com segredos não podem ser executadas em nós gerenciados',
          'A chave expira quando a imagem é enviada ao registro',
          'As camadas ficam armazenadas e podem ser extraídas por quem tiver acesso à imagem, inclusive em versões antigas',
          'O registro apaga imagens que contenham texto parecido com senhas'
        ], 'O conteúdo da imagem é distribuído e guardado em camadas; quem puxar a imagem (ou uma versão antiga) lê o segredo. O segredo deve ser injetado em tempo de execução por cofre ou variável protegida. As demais afirmações são falsas.'),
          fill('q8', 'Complete com o nome do problema clássico de encaixar itens de tamanhos diferentes no menor número de caixas, em inglês bin ___.', `# encaixar contêineres em nós = problema de bin ___
sem_lugar = encaixar(nos, ordem)`, ['packing', 'empacotamento'], 'Bin packing (empacotamento) descreve o encaixe de itens em caixas de capacidade fixa; o escalonador usa heurísticas para ele.')
      ]
    },
    {
      id: 'cci-56-armazenamento-persistente-para-conteineres',
      title: 'Armazenamento persistente para contêineres',
      goal: 'Entender por que o contêiner é efêmero, como volumes e serviços externos guardam o estado, o efeito da zona e do desempenho do volume e os riscos de perder dados, com um manifesto ilustrativo e uma simulação de reinício.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O contêiner é efêmero',
            'Em «Contêineres: registro e escalonamento» você viu que um contêiner nasce de uma imagem e que o escalonador pode iniciá-lo em outro nó. Isso tem uma consequência: tudo que o contêiner escreve em seu próprio sistema de arquivos vive numa camada gravável criada junto com ele e é descartado quando ele é removido. Reiniciar após uma falha, atualizar a imagem, mover para outro nó ou reduzir réplicas recria o contêiner do zero, a partir da imagem. Se um banco de dados ou os envios de arquivos dos usuários estavam apenas ali, desapareceram. Erro comum: testar localmente, ver que "os arquivos ficam lá" e esquecer que em produção o contêiner é substituído com frequência. A regra de projeto é: contêineres devem poder morrer a qualquer momento sem que ninguém perca nada.'
          ),
          sl(
            'Volumes e estado fora do contêiner',
            'Há duas saídas. A primeira é montar um volume: um armazenamento com vida própria, ligado ao contêiner como se fosse uma pasta, que continua existindo quando o contêiner é recriado. A segunda é tirar o estado do contêiner: gravar em um banco gerenciado, em armazenamento de objetos ou em uma fila, mantendo o contêiner sem estado (stateless), que é o desenho mais simples de escalar, como já visto com as funções sob demanda. Os volumes existem em tipos parecidos com os de armazenamento já estudados: de bloco (um disco, anexado a um nó por vez, veja «Armazenamento em bloco: IOPS, vazão e latência»), de arquivos compartilhados (vários contêineres lendo e escrevendo ao mesmo tempo, em rede) e de objetos (acesso por API, não como pasta). Na prática, o contêiner pede um volume por uma "reivindicação" (quantidade, tipo e modo de acesso) e a plataforma o provê e anexa.'
          ),
          sl(
            'Zona, desempenho e custo do volume',
            'Um volume de bloco vive em UMA zona de disponibilidade (veja «Alta disponibilidade multi-zona»). Se o nó dessa zona cai e o escalonador tenta iniciar o contêiner em outra zona, ele não consegue anexar o disco: o contêiner fica pendente até a zona voltar ou até você restaurar o volume de um instantâneo. Volumes compartilhados em rede atravessam zonas, porém com latência maior que o disco local. O desempenho do volume (IOPS, vazão e latência) é contratado separadamente do contêiner: um banco com muitas gravações precisa de volume provisionado para isso, e aumentar CPU não resolve gargalo de disco. Também há custo: volumes cobram por tamanho reservado, usado ou não, e continuam cobrando mesmo sem nenhum contêiner anexado.'
          ),
          sl(
            'Backups e o risco de perder dados',
            'Volume não é backup. Um volume protege contra o contêiner morrer, mas não contra apagar por engano, corrupção por um defeito da aplicação, ou remoção do volume junto com o recurso. A réplica entre zonas copia também o erro: se você apaga a tabela, a réplica apaga também. Proteja com instantâneos (snapshots) periódicos guardados fora do volume, retenção definida, cópia em outra região quando o risco justificar e, principalmente, teste de restauração (um backup nunca restaurado é uma esperança, não uma garantia; veja o tema de recuperação de desastres mais adiante no curso). Atenção à política de exclusão: em algumas configurações, apagar a aplicação apaga o volume e os dados (confira a documentação do provedor na versão em uso). Segurança e privacidade: volumes com dados pessoais devem ser cifrados em repouso (veja «Criptografia em repouso e em trânsito»), com acesso mínimo e prazo de retenção definido para eliminar o que não é mais necessário.'
          ),
          sl(
            'Manifesto ilustrativo: pedir e montar um volume',
            'Ilustrativo, não executado aqui: a sintaxe muda entre plataformas e versões, então confira a documentação do orquestrador em uso. A ideia é: uma reivindicação de volume (nome, tamanho, modo de acesso) e um contêiner que a monta em uma pasta.',
            `# ILUSTRATIVO: nao executado aqui
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: dados-app
spec:
  accessModes: ["ReadWriteOnce"]   # um no por vez (tipo bloco)
  resources:
    requests:
      storage: 10Gi
---
apiVersion: v1
kind: Pod
metadata:
  name: app
spec:
  containers:
    - name: app
      image: registro.example.com/app:1.0
      volumeMounts:
        - name: dados
          mountPath: /var/dados
  volumes:
    - name: dados
      persistentVolumeClaim:
        claimName: dados-app`
          ),
          sl(
            'Simulação: reinício com e sem volume',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A função executar representa uma execução do contêiner: o estado nasce na memória (um contador de pedidos) e, se houver um caminho de volume, é lido do arquivo ao iniciar e gravado a cada mudança. "Reiniciar" é chamar a função de novo: tudo que estava só na memória some. No fim, o arquivo do volume é apagado, simulando a remoção do volume sem backup. Executado de verdade; a saída abaixo é a real.',
            `import json, os, tempfile

def executar(volume):
    # o "conteiner" mantem o contador; o estado so sobrevive se for gravado no volume
    memoria = {'pedidos': 0}
    if volume and os.path.exists(volume):
        memoria = json.load(open(volume))
    for _ in range(3):
        memoria['pedidos'] += 1
        if volume:
            json.dump(memoria, open(volume, 'w'))
    return memoria['pedidos']

pasta = tempfile.mkdtemp()
vol = os.path.join(pasta, 'dados.json')

print('sem volume, 1a execucao:', executar(None))
print('sem volume, apos reinicio:', executar(None))
print('com volume, 1a execucao:', executar(vol))
print('com volume, apos reinicio:', executar(vol))
os.remove(vol)  # volume apagado junto com o recurso, sem backup
print('volume apagado, apos reinicio:', executar(vol))

# --- saída real (executado nesta máquina) ---
# sem volume, 1a execucao: 3
# sem volume, apos reinicio: 3
# com volume, 1a execucao: 3
# com volume, apos reinicio: 6
# volume apagado, apos reinicio: 3`
          ),
          sl(
            'Lendo o resultado',
            'Sem volume, toda execução recomeça do zero: depois do reinício, o contador volta a 3, e os 3 pedidos da execução anterior se perderam. Com volume, a segunda execução leu o 3 gravado e chegou a 6: o estado sobreviveu ao "contêiner" ser recriado. Quando o arquivo do volume foi apagado, a próxima execução voltou a 3: o volume não é backup. Limitações: a simulação usa um arquivo local e não modela zonas, concorrência entre vários contêineres nem desempenho; num serviço real, vários contêineres gravando no mesmo volume exigem um tipo de volume compartilhado e cuidados com bloqueio.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma aplicação em contêiner grava as imagens enviadas pelos usuários na pasta /tmp/uploads do próprio contêiner. Após uma atualização da imagem, as fotos sumiram. Qual é a correção de projeto adequada?', 'b', [
          'Atualizar a imagem com mais frequência para renovar a camada gravável',
          'Gravar os envios em armazenamento de objetos ou em um volume independente do contêiner',
          'Fixar o contêiner em um nó específico, adiar as atualizações da imagem e fazer cópias manuais de vez em quando',
          'Aumentar a memória do contêiner, para manter os arquivos em RAM por mais tempo'
        ], 'A camada gravável morre com o contêiner, então o dado precisa estar em armazenamento externo. Mais atualizações pioram, memória não persiste entre recriações e fixar o nó impede correções e continua perdendo dados se o nó falhar.'),
        mcq('q2', 'Um contêiner usa um volume de bloco criado na zona A. A zona A fica indisponível e o escalonador tenta iniciar o contêiner na zona B. O que se espera?', 'c', [
          'O contêiner inicia com um volume novo e vazio e o dado antigo é copiado depois',
          'O volume migra para a zona B por conta própria, sem ação de ninguém',
          'O contêiner fica pendente, porque o disco existe só na zona A e não pode ser anexado na zona B',
          'O contêiner inicia na zona B e lê os dados pela memória do nó antigo'
        ], 'Volumes de bloco são presos a uma zona; sem a zona ou sem restaurar de um instantâneo, o contêiner não consegue anexá-lo. Não há migração automática instantânea, não se lê a memória de nó caído, e um volume novo e vazio perderia os dados.'),
        mcq('q3', 'O volume de um banco em contêiner é replicado de forma síncrona para outra zona. Alguém executa por engano um comando que apaga uma tabela importante. Por que a réplica NÃO substitui um backup?', 'd', [
          'Porque a réplica fica na mesma zona do volume original',
          'Porque réplicas só servem para leitura e não guardam dados completos',
          'Porque a réplica envelhece e é descartada pelo provedor depois de um dia',
          'Porque a réplica reproduz a exclusão'
        ], 'A replicação protege contra falha de infraestrutura, mas copia também erros e exclusões. O instantâneo periódico e testado permite voltar a um estado anterior. As outras razões descrevem comportamentos que não existem ou contradizem o cenário.'),
        fill('q4', 'Complete para verificar se o arquivo do volume já existe antes de ler.', `import os

volume = '/var/dados/estado.json'
if volume and os.path.___(volume):
    print('ler estado salvo')`, ['exists'], 'os.path.exists devolve verdadeiro se o caminho existe; na primeira execução o volume está vazio e o programa começa do zero.'),
        mcq('q5', 'Uma equipe remove a aplicação para reimplantá-la. Sem saber, a configuração do volume diz que ele deve ser excluído junto com o recurso e não há instantâneo. O que acontece com os dados?', 'a', [
          'Eles são apagados com o volume, sem cópia de onde restaurar',
          'Eles migram para o armazenamento de objetos do projeto',
          'Eles continuam no volume, pois remover a aplicação nunca afeta o disco',
          'Eles ficam guardados automaticamente por 30 dias pelo orquestrador'
        ], 'A política de exclusão manda apagar o volume, e sem instantâneo não existe cópia de onde restaurar. Não há retenção automática garantida nem migração para objetos, e o volume não é independente quando a política o vincula ao recurso.'),
        mcq('q6', 'Três réplicas do mesmo contêiner, em nós diferentes, precisam ler e gravar os mesmos arquivos de mídia ao mesmo tempo. Qual tipo de armazenamento é mais indicado?', 'c', [
          'O disco local de cada nó, copiando os arquivos de vez em quando',
          'Um volume de bloco comum, que é anexado a um nó por vez e montado nos três nós',
          'Um sistema de arquivos compartilhado em rede ou armazenamento de objetos',
          'A camada gravável de cada contêiner, que o orquestrador sincroniza'
        ], 'Acesso simultâneo por vários nós pede armazenamento compartilhado ou por API. Disco de bloco comum é anexado a um nó por vez, cópias periódicas divergem e a camada gravável não é sincronizada entre contêineres.'),
        mcq('q7', 'Uma simulação mostra que, sem volume, cada execução do contêiner começa em 0 e termina em 3 pedidos; com volume, a segunda execução termina em 6. Se o volume for apagado antes de uma terceira execução, qual deve ser o resultado dessa terceira execução?', 'b', [
          '0, porque apagar o volume impede qualquer execução',
          '3, porque o estado salvo no volume foi perdido e a execução recomeça do zero',
          '6, pois o contêiner guarda uma cópia do estado na memória',
          '9, porque os dados são somados mesmo com o volume apagado'
        ], 'Sem o arquivo, a execução recomeça do zero e acrescenta 3. O estado em memória some com a recriação do contêiner e o programa não falha, apenas começa do início.'),
        fill('q8', 'Complete o modo de abertura para gravar o estado no arquivo do volume, sobrescrevendo o conteúdo anterior.', `import json

estado = {'pedidos': 3}
json.dump(estado, open('/var/dados/estado.json', '___'))`, ['w'], 'O modo "w" abre para escrita e substitui o conteúdo anterior; "r" só lê e o dado novo não seria gravado.')
      ]
    },
    {
      id: 'cci-25-kubernetes-conceitos-essenciais',
      title: 'Kubernetes: conceitos essenciais',
      goal: 'Entender pods, implantações, serviços e o modelo de estado desejado, lendo um manifesto ilustrativo e vendo a reconciliação em uma simulação.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que o Kubernetes resolve',
            'Kubernetes é um orquestrador de contêineres: um sistema que mantém, em um conjunto de máquinas, o número desejado de contêineres rodando, reiniciando os que caem, distribuindo-os entre os nós e expondo-os na rede. Em nuvem, os provedores oferecem versões gerenciadas, em que o plano de controle (o "cérebro") é operado por eles e você cuida das suas cargas de trabalho (já visto no curso de Modelos de Nuvem). O curso de Containers cobre o Docker; aqui o foco são os conceitos essenciais do Kubernetes.'
          ),
          sl(
            'Pod',
            'O pod é a menor unidade que o Kubernetes agenda: um ou mais contêineres que compartilham rede e armazenamento e vivem e morrem juntos. Na maioria dos casos, um pod tem um contêiner principal. Pods são efêmeros: quando um morre, ele não "volta"; outro novo, com outro nome e outro endereço, é criado. Por isso nunca se depende do endereço de um pod específico, e dados importantes não ficam no disco do pod. Erro comum: criar pods soltos à mão: se o nó falhar, ninguém os recria.'
          ),
          sl(
            'Implantação (Deployment)',
            'A implantação descreve "quero N cópias deste pod, com esta imagem" e cuida do resto: cria os pods, substitui os que morrem e faz atualizações graduais (troca alguns pods por vez, para não derrubar o serviço), podendo voltar à versão anterior. Você não gerencia pods um a um; você declara o estado desejado (3 réplicas da imagem X) e o sistema trabalha para que o estado real se iguale a ele. Rótulos (labels), pares chave=valor, marcam os pods e permitem que outros objetos os encontrem.'
          ),
          sl(
            'Serviço (Service)',
            'Como acessar pods cujo endereço muda o tempo todo? O serviço é um ponto de acesso estável (um nome e um endereço fixos dentro do cluster) que distribui as requisições entre os pods que casam com um seletor de rótulos. Quando um pod morre ou nasce, a lista é atualizada sozinha. Tipos comuns: interno ao cluster, ou exposto externamente por um balanceador. A comunicação entre serviços é tema da próxima lição.'
          ),
          sl(
            'Estado desejado e reconciliação (executado)',
            'O coração do modelo é o laço de reconciliação: o controlador compara continuamente o estado desejado com o estado real e age para diminuir a diferença. O código simula isso: "desejado" é o número de réplicas; "reconciliar" remove pods mortos e cria os que faltam (ou remove os que sobram); "servico" devolve só os pods vivos com o rótulo escolhido. Um pod morre, o serviço deixa de enviar tráfego a ele, a reconciliação cria um novo e, por fim, alteramos o desejado para 5. Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. O curso de Infraestrutura como Código trata a reconciliação declarativa com mais detalhes.',
            `desejado = 3                       # estado desejado: 3 replicas do rotulo "loja"
pods = [{"nome": f"loja-{i}", "rotulo": "loja", "viva": True} for i in range(3)]
contador = 3

def reconciliar():
    global contador
    pods[:] = [p for p in pods if p["viva"]]      # pods mortos saem da lista
    while len(pods) < desejado:                   # falta pod -> cria
        pods.append({"nome": f"loja-{contador}", "rotulo": "loja", "viva": True})
        contador += 1
    while len(pods) > desejado:                   # sobra pod -> remove
        pods.pop()

def servico(seletor):
    return [p["nome"] for p in pods if p["rotulo"] == seletor and p["viva"]]

print("inicio                :", servico("loja"))
pods[1]["viva"] = False                           # um pod morre
print("apos falha, service ve:", servico("loja"))
reconciliar()
print("apos reconciliar      :", servico("loja"))
desejado = 5                                      # alguem edita o estado desejado
reconciliar()
print("desejado=5            :", servico("loja"))

# Saída real desta execução (Python 3, biblioteca padrão):
# inicio                : ['loja-0', 'loja-1', 'loja-2']
# apos falha, service ve: ['loja-0', 'loja-2']
# apos reconciliar      : ['loja-0', 'loja-2', 'loja-3']
# desejado=5            : ['loja-0', 'loja-2', 'loja-3', 'loja-4', 'loja-5']`
          ),
          sl(
            'Manifesto ilustrativo',
            'O estado desejado costuma ser escrito em um arquivo YAML, o manifesto. O trecho abaixo é ilustrativo, não executado aqui: a sintaxe e as versões mudam, confira a documentação do Kubernetes na versão em uso. Ele pede 3 réplicas do rótulo app=loja usando uma imagem de um registro de exemplo, com requisições e limites, e um serviço que seleciona esses pods. Segurança: nunca coloque segredos no manifesto (use o mecanismo de segredos do cluster ou um cofre) e rode os contêineres sem privilégios de administrador, com permissões mínimas.',
            `apiVersion: apps/v1
kind: Deployment
metadata:
  name: loja
spec:
  replicas: 3
  selector:
    matchLabels:
      app: loja
  template:
    metadata:
      labels:
        app: loja
    spec:
      containers:
        - name: loja
          image: registro.example.com/loja@sha256:<DIGEST>
          resources:
            requests: { cpu: "250m", memory: "128Mi" }
            limits: { cpu: "500m", memory: "256Mi" }
---
apiVersion: v1
kind: Service
metadata:
  name: loja
spec:
  selector:
    app: loja
  ports:
    - port: 80`
          ),
          sl(
            'Armadilhas e visão de operação',
            'Kubernetes traz poder e complexidade: muitas peças para aprender e operar. Para uma aplicação pequena, um serviço gerenciado mais simples (plataforma de aplicações, funções) pode ser melhor. Se adotar, cuide de: permissões mínimas de acesso à API do cluster; separação de ambientes e de equipes; limites de recursos em todos os contêineres; atualização do cluster e das imagens; e registros e métricas sem dados pessoais. O ponto central a lembrar: você declara o estado desejado; o sistema o reconcilia continuamente.'
          )
        ]
      },
      questions: [
          mcq('q1', 'O que é um pod no Kubernetes?', 'a', [
          'A menor unidade agendada: contêineres que compartilham rede e armazenamento',
          'Uma máquina virtual completa que hospeda o cluster inteiro com seus serviços',
          'Um arquivo YAML que descreve o estado desejado da aplicação',
          'Um balanceador que distribui as requisições entre os nós do cluster'
        ], 'O pod agrupa contêineres que vivem juntos e são agendados em um nó. O YAML é o manifesto, a máquina é o nó, e a distribuição de requisições é papel do serviço.'),
          mcq('q2', 'Um pod morre e o Kubernetes cria outro para substituí-lo. Por que não se deve apontar uma aplicação diretamente para o endereço do pod antigo?', 'd', [
          'O novo pod herda o endereço, mas com uma porta aleatória',
          'O endereço do pod antigo passa a pertencer ao registro de imagens, que o revende ao pod seguinte',
          'Pods aceitam requisições só vindas do mesmo nó',
          'O novo pod terá outro nome e outro endereço; o acesso estável vem de um serviço'
        ], 'Pods são efêmeros e seus endereços mudam. O serviço oferece um nome e endereço estáveis e acompanha os pods vivos. As outras explicações não correspondem ao comportamento real.'),
          mcq('q3', 'Na simulação, após um pod morrer, a saída mostrou o serviço vendo ["loja-0", "loja-2"] e, depois da reconciliação, ["loja-0", "loja-2", "loja-3"]. O que isso demonstra?', 'a', [
          'O serviço deixa de usar pods mortos e a reconciliação recria a réplica que faltava para atingir o desejado',
          'O serviço guarda cópia do pod morto e o restaura sozinho na mesma posição',
          'A reconciliação reduziu o estado desejado para 2 réplicas para igualar o real',
          'O pod "loja-1" voltou à vida com um nome novo por causa do cache do serviço'
        ], 'O serviço enxerga só pods vivos; a reconciliação compara real com desejado (3) e cria um pod novo. O estado desejado não foi alterado, e o pod morto não é restaurado.'),
          fill('q4', 'Complete com o nome do objeto que descreve "quero N réplicas deste pod" e faz atualizações graduais.', `kind: ___   # em português, implantação`, ['deployment'], 'O Deployment mantém o número desejado de réplicas e conduz atualizações graduais.'),
          mcq('q5', 'Qual é o papel dos rótulos (labels) e do seletor em um serviço?', 'c', [
          'Os rótulos definem quanta CPU cada pod recebe e o seletor aplica o limite',
          'Os rótulos indicam a versão do cluster e o seletor escolhe o nó de destino',
          'Rótulos marcam os pods; o seletor escolhe quais atender',
          'Os rótulos criptografam a comunicação e o seletor guarda a chave'
        ], 'Rótulos são pares chave=valor nos pods; o seletor do serviço seleciona pods com certos rótulos, mantendo a lista atualizada. Não têm relação com criptografia, CPU ou versão do cluster.'),
          mcq('q6', 'Um time cria dez pods soltos, sem implantação, e depois um nó falha. O que ocorre com os pods que estavam nele?', 'd', [
          'Eles migram para o registro de imagens até o nó voltar',
          'O Kubernetes os recria automaticamente em outro nó, porque pods soltos têm réplicas ocultas',
          'O serviço assume o papel de recriá-los, pois o seletor encontra os pods perdidos',
          'Eles se perdem e ninguém os recria, pois nenhum controlador mantém o estado desejado'
        ], 'Sem um controlador (como o Deployment) com estado desejado, não há quem reponha pods perdidos. O registro guarda imagens, não pods, e o serviço apenas roteia tráfego.'),
          mcq('q7', 'No manifesto ilustrativo, a imagem é referenciada por digest e há requisições e limites. Qual cuidado de segurança falta se o manifesto contivesse uma senha de banco escrita no texto?', 'b', [
          'A senha deveria ser escrita em base64, o que a torna criptografada',
          'A senha deveria vir de um mecanismo de segredos ou cofre, pois o manifesto vai para repositórios e é amplamente lido',
          'Nenhum: manifestos são privados por definição e não vão para repositórios',
          'A senha poderia ficar, desde que o contêiner rodasse como administrador'
        ], 'Manifestos costumam ser versionados e lidos por muita gente; segredo em texto ali vaza. Base64 é só codificação, não criptografia, e privilégio de administrador piora a segurança.'),
          fill('q8', 'Complete: o laço em que o sistema compara o estado desejado ao real e age para igualá-los chama-se ___.', `# estado desejado x estado real -> ___
def reconciliar():`, ['reconciliação', 'reconciliacao'], 'Reconciliação é o laço que aproxima continuamente o estado real do desejado.')
      ]
    },
    {
      id: 'cci-26-comunicacao-entre-servicos-e-malha',
      title: 'Comunicação entre serviços e malha',
      goal: 'Entender descoberta de serviços, chamadas síncronas e assíncronas e o conceito de malha de serviços (service mesh).',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O problema: como um serviço acha outro',
            'Em uma aplicação dividida em serviços, o serviço de pedidos precisa chamar o de pagamentos. Mas as instâncias de pagamentos nascem, morrem e mudam de endereço o tempo todo (autoescalonamento, atualizações, falhas). Escrever o endereço fixo no código quebra assim que isso acontece. A descoberta de serviços (service discovery) resolve: em vez de saber endereços, o chamador pergunta por um NOME ("pagamentos") e recebe a lista atual de endereços saudáveis.'
          ),
          sl(
            'Registro com aluguel (TTL)',
            'Um desenho comum: as instâncias se registram em um registro de serviços e renovam o registro periodicamente (um batimento ou aluguel com validade). Se uma instância trava e deixa de renovar, o registro expira sozinho e ela deixa de ser indicada. Outra forma é o DNS interno (um nome que resolve para os endereços atuais) ou o serviço do orquestrador, visto na lição anterior. O que importa: o cliente usa nomes, e o registro mantém só instâncias vivas, o que também permite balancear entre elas.'
          ),
          sl(
            'Síncrono x assíncrono',
            'Na chamada síncrona, o chamador envia a requisição e espera a resposta (por exemplo, uma chamada HTTP). É simples de entender e dá resposta imediata, mas acopla os tempos: se o chamado está lento ou fora, o chamador também fica. Na comunicação assíncrona, o chamador deixa uma mensagem em uma fila ou tópico e segue em frente; o outro serviço processa quando puder. Dá mais resiliência e absorve picos, mas a resposta final não é imediata e é preciso lidar com duplicatas e consistência eventual (vistas nas lições sobre filas). Regra: síncrono para o que o usuário precisa agora; assíncrono para o que pode acontecer depois.'
          ),
          sl(
            'Executado: descoberta e latência',
            'O código registra duas instâncias fictícias de "pagamentos" em endereços de documentação (198.51.100.x) com aluguel de 3 unidades de tempo. Em t=4 só a primeira renovou em t=3, então só ela aparece. A segunda parte soma o tempo de quatro etapas de um pedido: no modo síncrono o cliente espera todas (440 ms); no assíncrono, só espera reservar estoque e cobrar (160 ms) e a nota e o e-mail saem por fila. Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Tempos fictícios.',
            `# Registro de servicos: cada instancia renova um aluguel (TTL); sem renovar, some do registro
registro = {}   # nome -> {endereco: expira_em}
def registrar(nome, endereco, agora, ttl=3):
    registro.setdefault(nome, {})[endereco] = agora + ttl
def descobrir(nome, agora):
    return sorted(e for e, exp in registro.get(nome, {}).items() if exp > agora)

registrar("pagamentos", "198.51.100.10:8080", 0)
registrar("pagamentos", "198.51.100.11:8080", 0)
print("t=0 :", descobrir("pagamentos", 0))
registrar("pagamentos", "198.51.100.10:8080", 3)       # so a primeira renova
print("t=4 :", descobrir("pagamentos", 4))

# Sincrono x assincrono: o cliente espera ou nao
etapas = {"reservar estoque": 40, "cobrar": 120, "emitir nota": 200, "enviar e-mail": 80}   # ms
sincrono = sum(etapas.values())
assincrono = etapas["reservar estoque"] + etapas["cobrar"]    # o resto sai por fila, depois da resposta
print("resposta ao cliente - sincrono:", sincrono, "ms | assincrono (nota e e-mail em fila):", assincrono, "ms")

# Saída real desta execução (Python 3, biblioteca padrão):
# t=0 : ['198.51.100.10:8080', '198.51.100.11:8080']
# t=4 : ['198.51.100.10:8080']
# resposta ao cliente - sincrono: 440 ms | assincrono (nota e e-mail em fila): 160 ms`
          ),
          sl(
            'Malha de serviços (service mesh)',
            'Com muitos serviços, cada um precisa de coisas parecidas: descobrir destinos, retentar, impor tempo limite, criptografar o tráfego entre serviços, medir e registrar chamadas. Repetir isso em cada serviço, em cada linguagem, é trabalhoso e inconsistente. Uma malha de serviços move essas funções para uma camada de infraestrutura: um pequeno proxy ao lado de cada instância intercepta o tráfego e aplica políticas definidas centralmente. Ganhos: mTLS (criptografia e autenticação mútua entre serviços), observabilidade uniforme, controle de tráfego. Custos: mais componentes, mais latência e mais complexidade operacional.'
          ),
          sl(
            'Quando usar e cuidados',
            'Uma malha compensa quando há muitos serviços e a necessidade de segurança e observabilidade uniformes justifica o custo; para poucos serviços, bibliotecas ou configurações simples costumam bastar. Cuidados: criptografar o tráfego interno (a rede "interna" não é automaticamente confiável); autorizar chamadas entre serviços com privilégio mínimo; registrar chamadas sem dados pessoais nos cabeçalhos e no conteúdo; e testar o que acontece quando o registro de serviços falha. Detalhes de resiliência estão em uma lição mais adiante no curso.'
          )
        ]
      },
      questions: [
          mcq('q1', 'Por que escrever o endereço fixo de um serviço no código de outro é frágil em nuvem?', 'a', [
          'Instâncias nascem, morrem e mudam de endereço',
          'O endereço funciona uma vez e depois é revogado pelo provedor',
          'A nuvem proíbe chamadas entre serviços da mesma aplicação',
          'Endereços de rede não podem ser guardados em texto, só em variáveis numéricas'
        ], 'Instâncias são efêmeras; por isso se usa descoberta por nome. As outras alternativas são falsas: não há essas proibições nem revogação por uso.'),
          mcq('q2', 'No exemplo, duas instâncias foram registradas com aluguel de 3 unidades; só a primeira renovou em t=3. O que descobrir("pagamentos", 4) devolve?', 'c', [
          'A segunda instância, porque a mais antiga é a escolhida',
          'As duas instâncias, pois o registro nunca remove entradas por expiração',
          'A primeira instância, pois o aluguel da outra expirou',
          'Uma lista vazia, pois renovar apaga o registro anterior'
        ], 'Instâncias que não renovam o aluguel saem da lista quando ele expira. Renovar prolonga a validade, não apaga.'),
          mcq('q3', 'Um usuário clica em "finalizar compra". Reservar estoque (40 ms) e cobrar (120 ms) precisam estar prontos para responder; emitir nota (200 ms) e enviar e-mail (80 ms) podem ocorrer depois. Qual desenho reduz a espera?', 'b', [
          'Eliminar a cobrança para o usuário não esperar nada',
          'Responder após reservar e cobrar (160 ms) e mandar nota e e-mail por fila, de forma assíncrona',
          'Fazer as quatro etapas em sequência, de forma síncrona, e responder ao final do processo, em 440 ms',
          'Pôr as quatro etapas em fila e só depois reservar o estoque e confirmar a cobrança'
        ], 'O que o usuário precisa saber agora fica no caminho síncrono; o restante vai para fila. Remover a cobrança destrói o negócio, e reservar depois de tudo em fila perde a garantia imediata.'),
          fill('q4', 'Complete com o nome do mecanismo que permite achar as instâncias de um serviço pelo nome (em inglês, service discovery).', `# descoberta de serviços: o cliente pergunta pelo ___
descobrir("pagamentos", agora)`, ['nome'], 'Na descoberta de serviços, o chamador usa o nome e recebe os endereços atuais.'),
          mcq('q5', 'Qual é a principal desvantagem da chamada síncrona entre serviços?', 'd', [
          'Ela impede o uso de balanceadores de carga entre as instâncias',
          'Ela obriga os dois serviços a usarem a mesma linguagem de programação',
          'Ela só permite o envio de mensagens, sem qualquer resposta',
          'O chamador fica preso se o chamado está lento ou fora'
        ], 'A chamada síncrona acopla o tempo do chamador ao do chamado. Linguagem, balanceamento e respostas não são restritos por ela.'),
          mcq('q6', 'Qual problema uma malha de serviços busca resolver?', 'd', [
          'Substituir o banco de dados de cada serviço por um banco único compartilhado',
          'Fazer os serviços rodarem em um único processo, sem rede',
          'Eliminar a necessidade de autenticação entre serviços da mesma aplicação',
          'Aplicar de forma uniforme criptografia, tempo limite, retentativas e observabilidade sem repetir o código em cada serviço'
        ], 'A malha move funções comuns da comunicação para uma camada de infraestrutura. Não une bancos, não elimina autenticação (ela a reforça com mTLS) nem junta serviços em um processo.'),
          mcq('q7', 'Uma equipe decide que "a rede interna é confiável" e deixa o tráfego entre serviços sem criptografia nem autorização. Qual é a objeção correta?', 'c', [
          'Nenhuma: dentro da rede interna os pacotes são criptografados pelo provedor por padrão',
          'A autorização só é necessária para chamadas feitas por usuários finais',
          'Quem comprometer um serviço ou entrar na rede interna poderá observar e chamar os outros; convém criptografar e autorizar também o tráfego interno',
          'O tráfego interno não pode ser criptografado sem uma malha de serviços'
        ], 'Confiar no perímetro é frágil: um serviço invadido enxerga o resto. Criptografia e autorização entre serviços limitam o dano. A criptografia pode ser feita sem malha, e o pressuposto de criptografia automática não deve ser assumido.'),
          fill('q8', 'Complete: a comunicação em que o chamador deixa uma mensagem e segue em frente, sem esperar a resposta, é a ___ (oposto de síncrona).', `# nota e e-mail saem por fila, depois da resposta: comunicação ___`, ['assíncrona', 'assincrona'], 'Na comunicação assíncrona, o chamador não espera: usa fila ou tópico e o processamento ocorre depois.')
      ]
    },
    {
      id: 'cci-27-gateway-de-apis-e-limitacao-de-taxa',
      title: 'Gateway de APIs e limitação de taxa',
      goal: 'Entender o gateway como ponto de entrada (autenticação, cotas, roteamento) e a limitação de taxa pelo algoritmo token bucket, executado em Python.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O gateway de APIs',
            'Um gateway de APIs é o ponto de entrada único entre os clientes (aplicativos, parceiros) e os serviços por trás. Em vez de cada serviço ser exposto diretamente, o gateway recebe todas as chamadas e aplica funções comuns: roteamento ao serviço certo, autenticação, autorização, limitação de taxa, cotas, validação básica das requisições, registro e métricas. Vantagens: um só lugar para aplicar regras e esconder a estrutura interna. Cuidado: o gateway vira ponto crítico; precisa de alta disponibilidade e não pode concentrar lógica de negócio.'
          ),
          sl(
            'Autenticação e cotas',
            'Autenticação é provar quem chama (por chave de API, token ou certificado); autorização é decidir o que essa pessoa ou sistema pode fazer. O gateway costuma verificar a identidade na borda, rejeitando requisições sem credencial válida antes que cheguem aos serviços. A cota é o limite de uso por cliente em um período (por exemplo, certo número de chamadas por dia, de acordo com o plano contratado). Chaves e tokens são segredos: nunca em código, repositório ou URL; devem ser rotacionáveis, com escopo mínimo e prazo de validade.'
          ),
          sl(
            'Por que limitar a taxa',
            'A limitação de taxa (rate limiting) restringe quantas requisições um cliente pode fazer por unidade de tempo. Serve para: proteger os serviços de sobrecarga acidental (um laço com defeito do cliente), dividir a capacidade de forma justa entre clientes, limitar abusos e tentativas automatizadas (como adivinhar senhas) e controlar custos. Ao exceder o limite, a resposta padrão é o código HTTP 429 (muitas requisições), em geral com a indicação de quando tentar de novo. O cliente educado responde com espera e retentativa com recuo (próximas lições).'
          ),
          sl(
            'Token bucket (balde de fichas)',
            'Um algoritmo popular é o token bucket. Imagine um balde que comporta no máximo C fichas e que recebe R fichas novas por segundo, até encher. Cada requisição consome uma ficha; se há ficha, passa; se não, é recusada. Dois parâmetros controlam o comportamento: a capacidade C define a rajada máxima aceita de uma vez, e a taxa R define o ritmo sustentado no longo prazo. Assim, rajadas curtas passam, mas o uso médio fica limitado. Erro comum: pensar que o limite é fixo por segundo; o balde permite acumular folga.'
          ),
          sl(
            'Executado: um balde por cliente',
            'A classe "TokenBucket" guarda "tokens", reabastece proporcionalmente ao tempo decorrido (limitado à capacidade "cap") e consome 1 por requisição aceita. O primeiro teste usa capacidade 5 e reposição de 2 por segundo, com 12 chegadas. O segundo usa um balde por chave de API (capacidade 3, reposição 1 por segundo): o "cliente-a" faz 10 requisições em menos de meio segundo e o "cliente-b" faz uma. Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Tempos fictícios.',
            `class TokenBucket:
    def __init__(self, capacidade, reposicao_por_s):
        self.cap, self.taxa = capacidade, reposicao_por_s
        self.tokens, self.ultimo = capacidade, 0.0
    def permitir(self, agora):
        self.tokens = min(self.cap, self.tokens + (agora - self.ultimo) * self.taxa)
        self.ultimo = agora
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False

# capacidade 5 (rajada) e reposicao de 2 tokens por segundo
b = TokenBucket(5, 2)
chegadas = [0.0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 1.0, 1.5, 2.0, 2.1, 2.2]
for t in chegadas:
    print(f"t={t:.1f}s ->", "200 ok" if b.permitir(t) else "429 limite excedido")

# Um balde por cliente: um cliente barulhento nao consome a cota do outro
baldes = {}
def requisicao(chave_api, t):
    baldes.setdefault(chave_api, TokenBucket(3, 1))
    return baldes[chave_api].permitir(t)
res = {"cliente-a": 0, "cliente-b": 0}
for i in range(10):
    res["cliente-a"] += requisicao("cliente-a", i * 0.05)    # 10 requisicoes em 0,45 s
res["cliente-b"] += requisicao("cliente-b", 0.2)
print("aceitas:", res)

# Saída real desta execução (Python 3, biblioteca padrão):
# t=0.0s -> 200 ok
# t=0.1s -> 200 ok
# t=0.2s -> 200 ok
# t=0.3s -> 200 ok
# t=0.4s -> 200 ok
# t=0.5s -> 200 ok
# t=0.6s -> 429 limite excedido
# t=1.0s -> 200 ok
# t=1.5s -> 200 ok
# t=2.0s -> 200 ok
# t=2.1s -> 429 limite excedido
# t=2.2s -> 429 limite excedido
# aceitas: {'cliente-a': 3, 'cliente-b': 1}`
          ),
          sl(
            'Lendo a saída e a operação',
            'Nas primeiras 6 chegadas (t=0,0 a 0,5) todas passam: a rajada gasta as 5 fichas iniciais e a reposição cobre mais uma. Em t=0,6 o balde está vazio e vem 429. Depois do descanso, em t=1,0 e 1,5 volta a passar; em 2,1 e 2,2 falta de novo. No segundo teste, "cliente-a" teve só 3 aceitas de 10, e o "cliente-b" teve 1: cada cliente tem o seu balde, então o barulhento não consome a cota do outro. Em operação real, o estado dos baldes fica em um armazenamento compartilhado (como um cache) para valer em todas as instâncias do gateway. Registre os bloqueios com o identificador do cliente, não com dados pessoais.'
          )
        ]
      },
      questions: [
          mcq('q1', 'Qual é uma vantagem de colocar um gateway de APIs na frente dos serviços?', 'b', [
          'Garantir a disponibilidade dos serviços mesmo sem redundância',
          'Centralizar autenticação, limites e roteamento em um ponto, escondendo a estrutura interna',
          'Eliminar a necessidade de autenticação nos serviços internos, que passam a confiar no gateway',
          'Armazenar os dados de negócio dos clientes em um único lugar'
        ], 'O gateway concentra funções transversais na borda. Não elimina a segurança interna, não garante disponibilidade por si só (é preciso torná-lo redundante) e não é lugar de dados de negócio.'),
          mcq('q2', 'Um cliente excede o limite de taxa. Qual é a resposta padrão esperada do gateway?', 'a', [
          'Uma resposta com código 429, de excesso de requisições',
          'O envio automático das requisições à fila de mensagens mortas do cliente',
          'O bloqueio definitivo da conta do cliente por tempo indeterminado',
          'Uma resposta 200, com o conteúdo vazio, para não alertar o cliente'
        ], 'O código 429 sinaliza excesso de requisições e permite ao cliente reagir com espera. Responder 200 esconderia o problema, e encerrar a conta seria desproporcional.'),
          mcq('q3', 'Um token bucket tem capacidade 5 e reposição de 2 fichas por segundo, e está cheio. Chegam 8 requisições no mesmo instante, sem tempo para repor fichas. O que se espera?', 'c', [
          'Nenhuma passa, porque a rajada excede a taxa sustentada de 2 por segundo',
          'Passam 2, porque a taxa limita a rajada ao valor da reposição por segundo, e a capacidade é ignorada',
          'Cerca de 5 passam e as demais são recusadas, pois só há 5 fichas acumuladas',
          'As 8 passam, porque a reposição é de 2 por segundo'
        ], 'A capacidade define a rajada aceita: com 5 fichas, cerca de 5 passam; a taxa define o ritmo depois do esgotamento. Nem todas passam, nem nenhuma, nem só 2.'),
          fill('q4', 'Complete com o código HTTP de "muitas requisições" retornado quando o limite é excedido.', `return "200 ok" if b.permitir(t) else "___ limite excedido"`, ['429'], 'O código 429 (Too Many Requests) é o padrão para indicar excesso de taxa.'),
          mcq('q5', 'Na simulação, o "cliente-a" fez 10 requisições em menos de meio segundo e teve 3 aceitas; o "cliente-b" fez uma e teve 1 aceita. O que explica o comportamento?', 'b', [
          'O limite de 3 vale por segundo para os dois, então o cliente-b ficou dentro dele',
          'Cada cliente tem seu balde, e o consumo de um não afeta o outro',
          'O cliente-b foi aceito porque o gateway aceita o último cliente a chegar',
          'Os dois clientes compartilham o mesmo balde e o primeiro consumiu três fichas'
        ], 'Baldes por chave de API isolam clientes: o barulhento esgota o seu, não o do outro. Não há prioridade por chegada nem balde compartilhado.'),
          mcq('q6', 'Um serviço de login recebe milhares de tentativas por minuto para a mesma conta, vindas de muitos endereços. Qual uso da limitação de taxa ajuda mais aqui?', 'a', [
          'Limitar tentativas por conta e por origem, e registrar os bloqueios sem expor a senha tentada',
          'Aumentar a capacidade do balde para aceitar as tentativas, legítimas ou não, sem barrar o excesso de requisições',
          'Registrar em log a senha digitada, para análise posterior de padrões',
          'Desligar o gateway para que o próprio serviço decida o que fazer'
        ], 'Limitar tentativas dificulta adivinhar senhas, e o registro deve evitar dados sensíveis (nunca a senha digitada). Desligar o gateway remove a proteção; aceitar tudo anula o limite.'),
          mcq('q7', 'Uma API tem 3 instâncias de gateway e cada uma guarda os baldes em memória própria. Um cliente com limite de 100 chamadas por minuto consegue chegar a cerca de 300. Qual é a correção?', 'd', [
          'Reduzir para uma única instância de gateway, sem se preocupar com disponibilidade',
          'Pedir ao cliente que escolha a mesma instância em cada chamada',
          'Aumentar o limite para 300 e informar ao cliente que o limite é maior',
          'Guardar o estado dos baldes em um armazenamento compartilhado, como um cache, para valer em todas as instâncias'
        ], 'Com estado local, cada instância permite 100, somando 300. Estado compartilhado impõe o limite global. Uma instância só cria ponto único de falha, e depender do cliente não é controle.'),
          fill('q8', 'Complete: o parâmetro do token bucket que define a rajada máxima aceita de uma vez é a ___ do balde.', `TokenBucket(___, 2)   # quantas fichas cabem: define a rajada`, ['capacidade', 'cap'], 'A capacidade é o máximo de fichas acumuláveis e, portanto, a rajada aceita de uma vez.')
      ]
    },
    {
      id: 'cci-55-seguranca-de-apis-chaves-tokens-e-cors',
      title: 'Segurança de APIs: chaves, tokens e CORS',
      goal: 'Distinguir chaves de API e tokens de acesso com validade e escopo, validar tudo no servidor, entender o CORS como política do navegador e reconhecer erros comuns de configuração, com um validador de token fictício executado.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Chaves de API: identificam o cliente, não a pessoa',
            'Em «Gateway de APIs e limitação de taxa» você viu o gateway como porta de entrada. Uma das primeiras coisas que ele pergunta é "quem está chamando?". A chave de API é um texto longo e aleatório entregue a um cliente (um aplicativo, um parceiro) e enviado em cada chamada, em um cabeçalho. Ela identifica quem chama para fins de cota, cobrança e bloqueio, mas NÃO prova qual pessoa está usando. Cuidados: é um segredo, então fica no servidor, em cofre, nunca no código de um site ou aplicativo distribuído (qualquer pessoa extrai); viaja só por HTTPS e em cabeçalho, não na URL (URLs aparecem em logs e históricos); cada cliente tem a sua, para revogar uma sem derrubar as outras; e é rotacionada periodicamente. Exemplos usam sempre <CHAVE-DE-API>.'
          ),
          sl(
            'Tokens de acesso: validade e escopos',
            'Um token de acesso é uma credencial que prova "este portador foi autorizado a fazer isto, por este tempo". Diferente da chave, ele tem prazo de validade curto (por exemplo minutos), campo de expiração e escopos: a lista do que o token permite (ler, escrever, administrar). A validade curta limita o estrago se o token vazar: ele deixa de funcionar sozinho. O escopo aplica o privilégio mínimo (veja o assunto no módulo de identidade e acesso mais adiante no curso): um painel de consulta recebe token só com "ler". Para renovar sem pedir a senha de novo, usa-se um token de renovação, mais protegido e de vida mais longa, guardado com mais cuidado. Muitos tokens são assinados: o servidor emite um conteúdo (quem, escopos, expiração) com uma assinatura calculada com um segredo; qualquer alteração no conteúdo invalida a assinatura.'
          ),
          sl(
            'Validar no servidor e nunca confiar só no cliente',
            'Tudo que vem do cliente pode ser forjado: o navegador, o aplicativo e as ferramentas de linha de comando enviam o que o usuário quiser. Por isso, as verificações que importam acontecem no servidor, a cada chamada: a assinatura do token confere? Não expirou? O escopo cobre esta operação? E, além disso, este usuário pode acessar ESTE objeto específico (se ele pediu o pedido 4812, ele é o dono)? Esconder um botão na tela ou validar um campo só no navegador melhora a experiência, mas não é segurança: quem chama a API direto ignora tudo isso. Mensagens de erro devem ser úteis sem revelar detalhes internos, e registros não devem guardar o token inteiro nem dados pessoais.'
          ),
          sl(
            'CORS: uma política do navegador',
            'O navegador aplica a política da mesma origem: uma página só lê respostas de servidores com a mesma origem (esquema, nome do servidor e porta iguais). Uma página em https://app.example.com chamando https://api.example.com está fazendo uma chamada entre origens diferentes. Sem permissão, o navegador bloqueia a leitura da resposta, para impedir que um site malicioso, aberto na mesma aba do usuário, leia dados do serviço em que ele está logado. CORS (compartilhamento de recursos entre origens) é o mecanismo pelo qual o SERVIDOR diz ao navegador quais origens podem ler suas respostas, por cabeçalhos como Access-Control-Allow-Origin. Para chamadas "complexas", o navegador pergunta antes com uma requisição de verificação prévia (preflight, método OPTIONS). O ponto-chave: CORS protege o usuário dentro do navegador; NÃO é autenticação e não impede que outro programa (um script, um servidor) chame a API.'
          ),
          sl(
            'Erros comuns de configuração e como corrigir',
            'Erro 1: "resolver" o erro de CORS liberando qualquer origem (*), ou refletindo a origem recebida, junto com credenciais: qualquer site passa a ler dados do usuário logado. Correção: lista explícita de origens permitidas, e credenciais só para elas. Erro 2: achar que CORS fecha a API para quem não é do site; correção: autenticação e autorização no servidor. Erro 3: chave de API embutida no JavaScript de uma página pública; correção: chamar a API a partir do servidor, que guarda o segredo, ou usar tokens de curta duração emitidos para o usuário. Erro 4: token com validade de meses e todos os escopos; correção: validade curta e escopos mínimos. Erro 5: comparar assinaturas com == comum; correção: usar uma função de comparação em tempo constante da biblioteca. Defesa em camadas: gateway, validação no servidor e limite de taxa trabalham juntos.'
          ),
          sl(
            'Simulação: validar um token assinado fictício',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Produtos reais usam bibliotecas testadas e padrões revisados para tokens; NÃO escreva sua própria criptografia em produção. Aqui, CHAVE é um placeholder (em produção viria de um cofre de segredos). emitir monta o conteúdo (usuário, escopos, expiração em minutos), codifica e assina com HMAC-SHA256. validar refaz a assinatura, compara com hmac.compare_digest, confere a expiração e o escopo. O token adulterado tenta ganhar o escopo "escrever" sem refazer a assinatura. Executado de verdade; a saída abaixo é a real.',
            `import hmac, hashlib, base64, json

CHAVE = b'<SEGREDO-PLACEHOLDER>'  # em producao: vem de um cofre de segredos

def b64(dados):
    return base64.urlsafe_b64encode(dados).decode().rstrip('=')

def emitir(sub, escopos, exp):
    corpo = b64(json.dumps({'sub': sub, 'escopos': escopos, 'exp': exp}, sort_keys=True).encode())
    assinatura = b64(hmac.new(CHAVE, corpo.encode(), hashlib.sha256).digest())
    return corpo + '.' + assinatura

def validar(token, agora, escopo_exigido):
    try:
        corpo, assinatura = token.split('.')
    except ValueError:
        return 'recusado: formato'
    esperada = b64(hmac.new(CHAVE, corpo.encode(), hashlib.sha256).digest())
    if not hmac.compare_digest(assinatura, esperada):
        return 'recusado: assinatura'
    dados = json.loads(base64.urlsafe_b64decode(corpo + '=' * (-len(corpo) % 4)))
    if agora >= dados['exp']:
        return 'recusado: expirado'
    if escopo_exigido not in dados['escopos']:
        return 'recusado: escopo'
    return 'aceito: ' + dados['sub']

t = emitir('usuario-demo', ['ler'], exp=1000)
print(validar(t, 500, 'ler'))
print(validar(t, 500, 'escrever'))
print(validar(t, 1000, 'ler'))
adulterado = emitir('usuario-demo', ['ler', 'escrever'], exp=1000).split('.')[0] + '.' + t.split('.')[1]
print(validar(adulterado, 500, 'escrever'))

# --- saída real (executado nesta máquina) ---
# aceito: usuario-demo
# recusado: escopo
# recusado: expirado
# recusado: assinatura`
          ),
          sl(
            'Lendo o resultado',
            'O token válido com escopo "ler" foi aceito. A mesma chamada exigindo "escrever" foi recusada por escopo: o token é autêntico, mas não autoriza aquela operação. No minuto 1000, igual à expiração, a recusa foi por expiração (o código usa agora >= exp). O token adulterado, com escopos inflados, foi recusado por assinatura: sem a chave, não é possível refazer a assinatura. Observe a ordem: formato, assinatura, expiração, escopo; só depois a regra do objeto. Limitações: não há emissor nem audiência, nem revogação antecipada, nem rotação de chave; os serviços reais tratam tudo isso.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um time coloca a chave de API do parceiro de mapas diretamente no JavaScript do site público. Qual é o problema e a correção?', 'a', [
          'A chave fica exposta a quem ler o código; deve ficar no servidor',
          'A chave passa a funcionar para um único visitante, o que limita o uso',
          'Não há problema, pois a chave identifica o cliente e não a pessoa',
          'O problema é só de desempenho, pois o arquivo JavaScript fica maior'
        ], 'Tudo que é enviado ao navegador pode ser lido, então um segredo ali é público e pode ser usado e cobrado por terceiros. A chave ser do cliente não a torna inofensiva, o tamanho do arquivo é irrelevante e ela não se vincula ao primeiro visitante.'),
        mcq('q2', 'Por que tokens de acesso costumam ter validade de poucos minutos em vez de meses?', 'd', [
          'O servidor precisa de tempo para esquecer o usuário',
          'Tokens com validade longa não podem ser assinados',
          'O navegador apaga sozinho os tokens depois de poucos minutos, mesmo que ainda sejam válidos',
          'Um token vazado deixa de funcionar logo, limitando o estrago'
        ], 'A validade curta reduz a janela de abuso de um token roubado. Assinatura independe do prazo, o servidor não precisa de tempo para esquecer e o navegador não apaga tokens por conta própria.'),
        mcq('q3', 'Uma página em https://app.example.com tenta ler a resposta de https://api.example.com e o navegador bloqueia. O que o CORS é, nessa situação?', 'd', [
          'Um protocolo de autenticação que verifica a senha do usuário na API',
          'Um firewall da nuvem, que bloqueia o endereço IP do usuário',
          'Uma criptografia que protege a resposta durante o trajeto até o navegador',
          'Uma regra do navegador que só libera a leitura se a API permitir aquela origem nos cabeçalhos'
        ], 'As origens diferem (outro nome de servidor), e o navegador consulta os cabeçalhos CORS do servidor para decidir se entrega a resposta à página. Não é firewall, não autentica ninguém e não cifra o tráfego, que é papel do TLS.'),
        fill('q4', 'Complete a condição que recusa o token quando a hora atual alcança ou passa a expiração.', `dados = {'exp': 1000}
agora = 1000
if agora >= dados['___']:
    print('recusado: expirado')`, ['exp'], 'O campo exp guarda o instante de expiração; ao atingir ou ultrapassar esse valor, o token deixa de valer.'),
        mcq('q5', 'Para "fazer o erro de CORS parar", um desenvolvedor configura a API para refletir qualquer origem recebida e aceitar cookies de sessão. Qual é o risco?', 'b', [
          'O risco é só estético, pois o navegador mostra um aviso amarelo',
          'Qualquer site passa a ler dados do usuário logado pela API',
          'Não há risco, porque o CORS só vale para imagens e fontes estáticas',
          'O risco é a API ficar mais lenta, o que se resolve com cache'
        ], 'Refletir origens com credenciais anula a proteção: sites maliciosos leem respostas autenticadas do usuário. Não há aviso estético, o impacto não é desempenho e o CORS vale para chamadas de dados, não só imagens.'),
        mcq('q6', 'Uma colega afirma: "Com CORS configurado só para o nosso site, ninguém mais consegue chamar a API". Está correta?', 'd', [
          'Sim, pois o servidor recusa qualquer requisição de origem diferente',
          'Não, mas só porque o curl ignora o TLS ao se conectar',
          'Sim, desde que a API use HTTPS, que restringe quem pode chamar',
          'Não: CORS só vale para navegadores; scripts e servidores ainda chamam a API'
        ], 'CORS é uma regra aplicada por navegadores; clientes que não são navegadores não a aplicam. Quem protege a API é a autenticação e a autorização no servidor. HTTPS cifra o tráfego, não restringe quem chama.'),
        mcq('q7', 'Um token assinado traz escopos ["ler"] e expira em 1000. A API recebe uma requisição DELETE com esse token no instante 500 e a assinatura confere. O que o servidor deve fazer?', 'c', [
          'Aceitar, pois a assinatura confere e o token ainda não expirou',
          'Recusar porque o token deveria ter sido renovado antes do instante 500',
          'Recusar a operação por escopo insuficiente, mesmo com token autêntico e dentro da validade',
          'Aceitar e acrescentar o escopo "escrever" ao token'
        ], 'Autenticidade e validade não bastam: a operação exige o escopo adequado, e a verificação é feita no servidor. Escopos não são ampliados pelo servidor e o instante 500 ainda está dentro da validade.'),
        fill('q8', 'Complete a verificação de que o escopo exigido está na lista do token.', `escopos = ['ler']
escopo_exigido = 'ler'
if escopo_exigido ___ escopos:
    print('permitido')`, ['in'], 'O operador in testa se o item faz parte da lista de escopos do token; se não fizer, a chamada deve ser recusada.')
      ]
    },
    {
      id: 'cci-28-tres-camadas-e-monolito',
      title: 'Três camadas e monolito',
      goal: 'Entender a arquitetura em três camadas (apresentação, aplicação, dados), como escalar cada uma e quando o monolito bem organizado é suficiente.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'As três camadas',
            'A arquitetura em três camadas separa a aplicação por responsabilidade. A camada de apresentação cuida do que o usuário vê e toca (páginas, aplicativo, ou a entrada de uma API). A camada de aplicação (ou lógica de negócio) executa as regras (calcular um pedido, validar um pagamento). A camada de dados guarda e recupera as informações (banco, cache, armazenamento de objetos). Cada camada conversa só com a vizinha: a apresentação chama a aplicação, e a aplicação chama os dados; o usuário nunca fala direto com o banco.'
          ),
          sl(
            'Diagrama em texto',
            'O diagrama mostra o caminho de uma requisição e onde ficam as redes (sub-redes). A camada pública recebe o tráfego da internet; as camadas internas não têm acesso direto de fora. Cada seta é um ponto onde se aplicam autenticação, limites e criptografia em trânsito. Pense nele como um prédio com recepção, escritórios e cofre: o visitante só passa pela recepção.',
            `Internet
   |
[ Balanceador / borda ]            <- sub-rede pública
   |
[ Camada de apresentação ]  x4     <- sem estado, servem páginas/API
   |
[ Camada de aplicação ]     x3     <- regras de negócio, sub-rede privada
   |
[ Camada de dados ]         x1     <- banco + cache, sub-rede isolada

Regra: cada camada só aceita tráfego da camada de cima.`
          ),
          sl(
            'Escalar cada camada separadamente',
            'A grande vantagem é escalar cada camada de acordo com sua carga. A apresentação e a aplicação, quando sem estado (o estado fica no banco ou no cache), crescem com facilidade: basta mais instâncias atrás de um balanceador. A camada de dados é a mais difícil: escalar leituras com réplicas de leitura e cache é simples; escalar escritas exige particionar (visto nas lições anteriores). Por isso o banco costuma ser o gargalo final, e é onde mais se investe em projeto. Erro comum: adicionar instâncias de aplicação sem olhar o banco, que só piora a fila lá.'
          ),
          sl(
            'Gargalo executado',
            'O código dá a cada camada um número de instâncias e uma capacidade por instância em requisições por segundo (rps). A capacidade da camada é o produto dos dois; o sistema inteiro rende o que rende a camada mais fraca, o gargalo. Depois dobramos o banco (por exemplo, com uma réplica de leitura) e vemos o gargalo se deslocar. Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Números fictícios.',
            `# Capacidade de cada camada (requisicoes por segundo por instancia)
camadas = {
    "apresentacao": {"instancias": 4, "rps_por_instancia": 200},
    "aplicacao":    {"instancias": 3, "rps_por_instancia": 100},
    "dados":        {"instancias": 1, "rps_por_instancia": 250},
}
def capacidades():
    return {n: c["instancias"] * c["rps_por_instancia"] for n, c in camadas.items()}

caps = capacidades()
print("capacidade por camada:", caps)
gargalo = min(caps, key=caps.get)
print("gargalo:", gargalo, "->", caps[gargalo], "rps")
camadas["dados"]["instancias"] += 1          # escalar a camada de dados (replica de leitura)
caps = capacidades()
print("depois de dobrar dados:", caps, "| gargalo agora:", min(caps, key=caps.get))

# Saída real desta execução (Python 3, biblioteca padrão):
# capacidade por camada: {'apresentacao': 800, 'aplicacao': 300, 'dados': 250}
# gargalo: dados -> 250 rps
# depois de dobrar dados: {'apresentacao': 800, 'aplicacao': 300, 'dados': 500} | gargalo agora: aplicacao`
          ),
          sl(
            'Lendo o resultado',
            'Apresentação: 4 x 200 = 800 rps; aplicação: 3 x 100 = 300 rps; dados: 1 x 250 = 250 rps. O gargalo é a camada de dados, e o sistema aguenta 250 rps, não importa quão folgada esteja a apresentação. Ao dobrar os dados para 500, o gargalo passa para a aplicação (300). A lição: escalar a camada errada não ajuda; meça e escale o gargalo. O sistema também é tão disponível quanto sua camada menos redundante: uma só instância de dados é ponto único de falha.'
          ),
          sl(
            'Quando o monolito basta',
            'Um monolito é uma aplicação implantada como uma unidade só (que pode ter as três camadas dentro). Ele é mais simples de desenvolver, testar, implantar e depurar: chamadas são locais, sem rede, e uma transação cobre tudo. Para times pequenos, produtos em fase inicial ou cargas moderadas, um monolito bem organizado (com módulos de limites claros) costuma ser a melhor escolha, com várias cópias atrás de um balanceador. Dividir em serviços traz custos que a próxima lição de microsserviços detalha. Escolha pela necessidade real, não pela moda.'
          )
        ]
      },
      questions: [
          mcq('q1', 'Em uma arquitetura de três camadas, qual é o papel da camada de dados?', 'b', [
          'Balancear as requisições entre as instâncias da aplicação',
          'Guardar e recuperar as informações, como em um banco, um cache ou um armazenamento de objetos',
          'Calcular as regras de negócio, como validar um pagamento ou aplicar um desconto ao carrinho do cliente',
          'Mostrar as páginas e receber os cliques do usuário'
        ], 'A camada de dados é responsável pela persistência. Regras ficam na aplicação, a interface na apresentação, e o balanceamento é uma função de infraestrutura na borda.'),
          mcq('q2', 'Em uma aplicação em três camadas, qual regra de rede protege melhor o banco?', 'a', [
          'Colocar o banco em uma sub-rede isolada que só aceita tráfego da camada de aplicação',
          'Dar ao banco um endereço público para que as instâncias o encontrem facilmente',
          'Colocar o banco na mesma sub-rede pública do balanceador, para reduzir a latência',
          'Abrir o banco à internet nas portas de administração, para facilitar a manutenção remota'
        ], 'O banco não precisa ser acessível de fora: só a aplicação fala com ele. Um endereço público ou a sub-rede pública ampliam a exposição.'),
          mcq('q3', 'Na simulação, as capacidades eram 800 rps (apresentação), 300 rps (aplicação) e 250 rps (dados). A equipe adiciona 10 instâncias à apresentação. O que acontece com a capacidade do sistema?', 'c', [
          'Cai, porque mais instâncias na apresentação sobrecarregam o balanceador',
          'Sobe para 800 rps, pois a apresentação é a porta de entrada',
          'Continua em 250 rps, pois o gargalo é a camada de dados',
          'Sobe para 2.800 rps, a soma de todas as camadas depois do aumento'
        ], 'O sistema rende o que rende a camada mais fraca; escalar a que não é gargalo não muda o resultado. A capacidade não é a soma das camadas.'),
          fill('q4', 'Complete com o nome da camada da arquitetura em três camadas que contém as regras de negócio.', `# apresentação -> ___ -> dados
# a camada do meio executa as regras de negócio`, ['aplicação', 'aplicacao', 'negócio', 'negocio'], 'A camada do meio, de aplicação (lógica de negócio), executa as regras.'),
          mcq('q5', 'Por que é mais fácil escalar a camada de aplicação do que a de dados?', 'd', [
          'A camada de aplicação não precisa de rede para funcionar',
          'O banco só funciona com uma instância e não pode ter réplicas',
          'A camada de dados não aceita mais de uma conexão por vez',
          'Quando sem estado, ela cresce com mais instâncias atrás de um balanceador, enquanto os dados exigem replicação e particionamento'
        ], 'Sem estado local, instâncias são intercambiáveis. Dados têm estado que precisa de coerência, o que complica a escala. Bancos têm réplicas e conexões múltiplas; a aplicação precisa de rede.'),
          mcq('q6', 'Uma startup com 4 pessoas lança um produto novo, com poucos milhares de usuários e regras ainda mudando. Qual abordagem costuma fazer mais sentido?', 'd', [
          'Dividir imediatamente em dezenas de serviços, cada um com seu banco e sua equipe',
          'Adiar a implantação até existir uma malha de serviços completa e madura',
          'Migrar o produto para funções sob demanda, uma para cada tela do aplicativo',
          'Um monolito organizado em módulos, com cópias atrás de um balanceador'
        ], 'Para times pequenos e requisitos instáveis, o monolito é mais simples e rápido, e pode ser dividido depois. Dezenas de serviços e malha antes da necessidade só somam custo.'),
          mcq('q7', 'A camada de dados tem uma única instância de banco. Qual é o risco principal, além da capacidade?', 'b', [
          'O banco passa a aceitar leituras, mas deixa de aceitar escritas por completo',
          'Ponto único de falha: se ela cair, o sistema perde os dados',
          'A camada de apresentação perde o acesso à internet e deixa de responder',
          'O banco consome toda a memória das camadas de cima, que ficam sem espaço'
        ], 'Sem redundância, a falha da instância derruba o sistema. Réplicas e multi-zona (lições anteriores) mitigam isso. As outras consequências não decorrem disso.'),
          fill('q8', 'Complete: a parte do sistema que limita a capacidade total é chamada de ___.', `# o sistema rende o que rende a camada mais fraca: o ___
gargalo = min(caps, key=caps.get)`, ['gargalo'], 'O gargalo é o componente de menor capacidade, que limita o resultado do conjunto.')
      ]
    },
    {
      id: 'cci-29-microsservicos-quando-e-como',
      title: 'Microsserviços: quando e como',
      goal: 'Entender limites por domínio, os custos da distribuição (latência acumulada e disponibilidade em série), dados por serviço e quando não adotar microsserviços.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que são microsserviços',
            'Microsserviços são uma forma de organizar a aplicação como vários serviços pequenos e independentes, cada um responsável por uma capacidade de negócio (pedidos, pagamentos, catálogo), implantado e escalado separadamente e comunicando-se pela rede. A promessa: equipes autônomas, implantações independentes, escala seletiva e falhas isoladas. A contrapartida: o sistema vira distribuído, com todos os problemas que isso traz (rede, falhas parciais, consistência). É uma decisão de organização e de arquitetura, não só de tecnologia. O curso de Computação Distribuída trata esse assunto sob a ótica de sistemas distribuídos.'
          ),
          sl(
            'Limites por domínio',
            'Onde cortar? O corte saudável segue o domínio do negócio: cada serviço agrupa o que muda junto e tem fronteiras claras (pedidos sabe de pedidos; pagamentos sabe de pagamentos). Cortes ruins seguem camadas técnicas (um serviço "só de banco", outro "só de tela"): toda mudança de negócio atravessa vários serviços. Sinal de corte errado: duas equipes sempre precisando alterar e implantar juntas, ou chamadas em cascata para realizar uma tarefa simples. Antes de dividir, vale entender o domínio com um monolito modular.'
          ),
          sl(
            'Dados por serviço',
            'Cada serviço deve ser dono dos seus dados: ninguém lê ou grava direto no banco de outro serviço; o acesso é pela API ou por eventos. Isso permite mudar o esquema e a tecnologia de um serviço sem quebrar os outros. Em troca, perdem-se junções entre serviços e transações únicas: relatórios exigem juntar dados de várias fontes, e operações que atravessam serviços precisam de consistência eventual (veja as lições seguintes de eventos e idempotência). Erro comum: dividir o código em serviços, mas manter um banco único compartilhado: o acoplamento continua, só ficou escondido.'
          ),
          sl(
            'Os custos da distribuição (executado)',
            'Chamar uma função na mesma memória leva microssegundos; chamar outro serviço pela rede leva milissegundos e pode falhar ou demorar. Além disso, latências se somam e as caudas longas (os casos lentos) pesam. O código simula 20.000 requisições que fazem 5 chamadas: no monolito, em memória; em microsserviços, cada chamada é um salto de rede com latência aleatória de cauda longa (distribuição lognormal, apenas um modelo). Também calcula a disponibilidade de 5 serviços em série, cada um com 99,9%. Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Valores em ms são fictícios; varia com a semente.',
            `import random, statistics
random.seed(42)

def salto_rede():            # latencia de um salto de rede em ms, com cauda longa
    return random.lognormvariate(0.7, 0.8)

def percentil(v, q):
    v = sorted(v)
    return v[int(q * (len(v) - 1))]

N = 20000
monolito = [sum(random.lognormvariate(-1.5, 0.3) for _ in range(5)) for _ in range(N)]   # 5 chamadas em memoria
micro = [sum(salto_rede() for _ in range(5)) for _ in range(N)]                           # 5 saltos de rede
print("5 chamadas em memoria: mediana %.2f ms | p99 %.2f ms" % (statistics.median(monolito), percentil(monolito, 0.99)))
print("5 saltos pela rede   : mediana %.2f ms | p99 %.2f ms" % (statistics.median(micro), percentil(micro, 0.99)))

disp = 0.999
print("disponibilidade de 1 servico: %.3f%% | 5 em serie: %.3f%%" % (disp * 100, disp ** 5 * 100))

# Saída real desta execução (Python 3, biblioteca padrão):
# 5 chamadas em memoria: mediana 1.16 ms | p99 1.60 ms
# 5 saltos pela rede   : mediana 12.71 ms | p99 32.76 ms
# disponibilidade de 1 servico: 99.900% | 5 em serie: 99.501%`
          ),
          sl(
            'Lendo o resultado',
            'No monolito, a mediana de 5 chamadas ficou em 1,16 ms e o p99 (o valor abaixo do qual caem 99% das requisições) em 1,60 ms; pela rede, a mediana foi 12,71 ms e o p99 32,76 ms: não só mais lento, a cauda cresce muito mais. Quanto à disponibilidade: se a requisição depende de 5 serviços em série, ela só funciona se todos funcionam: 0,999 elevado a 5 = 99,501%, pior que cada um. Quanto mais serviços na cadeia, menor a disponibilidade total, a não ser que haja tempos limite, retentativas, disjuntores e chamadas assíncronas (próximas lições).'
          ),
          sl(
            'Quando NÃO usar e como começar',
            'Evite microsserviços quando: a equipe é pequena; o domínio ainda não é claro; a carga é moderada; não há automação de implantação, observabilidade e experiência operacional. Sinais de que podem valer a pena: várias equipes que se atrapalham no mesmo código; partes com escalas ou ciclos de vida muito diferentes; necessidade de isolar falhas. Caminho seguro: começar com um monolito modular; extrair um serviço por vez, quando houver razão clara; dar a cada serviço seu dono, seus dados, seu monitoramento e suas permissões mínimas; e tratar a LGPD também na troca de dados entre serviços: compartilhe só o necessário.'
          )
        ]
      },
      questions: [
          mcq('q1', 'Qual critério de corte de serviços tende a dar mais autonomia às equipes?', 'a', [
          'Cortar pelo domínio de negócio, agrupando o que muda junto',
          'Cortar pela linguagem de programação preferida de cada pessoa',
          'Cortar por camada técnica: um serviço só de banco, outro só de telas',
          'Cortar pelo tamanho do arquivo de código, para cada serviço ter poucas linhas'
        ], 'Fronteiras de domínio reduzem mudanças que atravessam serviços. Cortes por camada técnica obrigam toda mudança de negócio a tocar vários serviços; tamanho de arquivo e preferência de linguagem não refletem o negócio.'),
          mcq('q2', 'Uma equipe separa o código em cinco serviços, mas todos leem e gravam em um único banco compartilhado. Qual é o problema?', 'c', [
          'Não há problema: o banco compartilhado é a prática recomendada em microsserviços',
          'Os serviços deixam de conseguir se comunicar entre si pela rede interna da nuvem',
          'O acoplamento permanece: uma mudança no esquema pode quebrar vários serviços',
          'O banco passa a exigir uma licença separada para cada serviço que o acesse e o consulte'
        ], 'Dados por serviço é um princípio central; o banco compartilhado mantém o acoplamento escondido. A comunicação e as licenças não são o problema.'),
          mcq('q3', 'Na simulação, 5 chamadas em memória tiveram mediana 1,16 ms e p99 1,60 ms; 5 saltos pela rede tiveram mediana 12,71 ms e p99 32,76 ms. O que isso ilustra?', 'd', [
          'O p99 mede a média das chamadas mais rápidas',
          'A latência aumenta se os serviços estiverem em regiões diferentes, mas não na mesma região',
          'A rede reduz a latência, pois o p99 é medido em outro servidor',
          'A distribuição aumenta a latência típica e, sobretudo, a latência dos casos mais lentos'
        ], 'Cada salto de rede soma latência e variabilidade, e a cauda cresce mais que a mediana. O p99 olha o limite dos casos lentos, não a média dos rápidos, e o efeito ocorre mesmo na mesma região.'),
          fill('q4', 'Complete com o valor aproximado da disponibilidade (em %) de 5 serviços em série, cada um com 99,9%: 0,999 elevado a 5 é cerca de 99,___ por cento (digite só os dígitos depois da vírgula, com três casas).', `print("5 em série: %.3f%%" % (0.999 ** 5 * 100))   # 99,___`, ['501'], 'O produto 0,999^5 é cerca de 0,99501, ou 99,501%: a disponibilidade da cadeia é menor que a de cada elo.'),
          mcq('q5', 'Por que a disponibilidade total cai quando uma requisição depende de vários serviços em série?', 'a', [
          'A requisição só tem sucesso se todos funcionarem, e as probabilidades se multiplicam',
          'A soma dos tempos de espera ultrapassa o limite do balanceador',
          'Cada serviço adicional reduz a disponibilidade dos outros por contágio de energia entre eles',
          'Os serviços em série compartilham a mesma zona e caem juntos'
        ], 'Em série, a falha de qualquer elo falha a cadeia; as probabilidades se multiplicam. Não há contágio nem dependência de zona nessa conta, e o tempo é outro problema.'),
          mcq('q6', 'Uma equipe de 4 pessoas, com um produto novo e regras ainda em mudança, quer adotar microsserviços "porque grandes empresas usam". Qual conselho é mais adequado?', 'c', [
          'Adotar uma malha de serviços antes de escrever a primeira funcionalidade',
          'Dividir já em dezenas de serviços, para evitar a refatoração no futuro',
          'Começar com um monolito modular e extrair serviços quando houver razão clara, como times que se atrapalham ou escalas muito diferentes',
          'Dar a cada pessoa um banco de dados diferente, sem acordos de interface'
        ], 'Microsserviços trazem custos operacionais que só compensam em certos contextos. Antes disso, um monolito modular é mais simples e deixa a divisão para depois. Dezenas de serviços ou bancos soltos aumentam o risco.'),
          mcq('q7', 'O serviço de pagamentos precisa saber o e-mail do cliente para enviar um recibo. Qual prática respeita melhor os dados por serviço e a minimização de dados pessoais?', 'b', [
          'Ler diretamente a tabela de clientes do outro serviço, que já tem tudo',
          'Receber só o necessário (por exemplo, um identificador e o endereço de envio) pela API ou por evento, sem ler o banco do outro serviço',
          'Copiar os dados cadastrais completos do cliente para cada serviço, para ganhar velocidade',
          'Guardar o e-mail em arquivo de log para ser consultado depois'
        ], 'Cada serviço é dono dos seus dados e compartilha só o necessário por interfaces definidas. Ler o banco alheio acopla; copiar tudo amplia a exposição; log com e-mail expõe dado pessoal.'),
          fill('q8', 'Complete: o percentil que representa "99% das requisições foram mais rápidas que este valor" chama-se ___.', `print("... p99 %.2f ms" % percentil(micro, 0.99))   # percentil ___`, ['p99'], 'O p99 é o valor abaixo do qual ficam 99% das medições; mostra a cauda de casos lentos.')
      ]
    },
    {
      id: 'cci-30-arquitetura-orientada-a-eventos',
      title: 'Arquitetura orientada a eventos',
      goal: 'Entender eventos, produtores e consumidores, a coreografia entre serviços, a consistência eventual e como manter rastreabilidade com um identificador de correlação.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Eventos como fatos',
            'Em uma arquitetura orientada a eventos, os serviços se comunicam anunciando o que aconteceu: "PedidoCriado", "PagamentoAprovado". Um evento é um fato no passado, imutável, com nome, dados e momento. Quem o emite é o produtor; quem reage é o consumidor. O produtor não sabe quem escuta nem o que será feito: isso reduz o acoplamento, pois adicionar um novo consumidor (por exemplo, um serviço de relatórios) não exige alterar o produtor. Os mecanismos de transporte (filas, tópicos e logs) foram vistos nas lições anteriores.'
          ),
          sl(
            'Comando x evento',
            'Um comando pede algo ("reservar estoque") e tem destinatário certo; um evento informa algo que já ocorreu ("estoque reservado") e pode ter vários interessados, ou nenhum. Nomear eventos no passado ajuda a manter a diferença. Erro comum: usar eventos como comandos disfarçados ("PedidoCriado" que obriga o serviço de estoque a agir de certo jeito), recriando o acoplamento. O evento deve carregar o necessário para quem consome entender o fato, sem dados pessoais além do mínimo (a LGPD pede minimização; prefira identificadores a dados cadastrais completos).'
          ),
          sl(
            'Coreografia',
            'Quando cada serviço reage aos eventos dos outros e emite os seus, sem um coordenador central, chama-se coreografia: pedido criado, estoque reserva e emite "EstoqueReservado", faturamento cobra e emite "PagamentoAprovado", relatório atualiza sua visão. Vantagem: serviços independentes e fáceis de estender. Desvantagem: o fluxo de ponta a ponta fica implícito, espalhado em vários lugares, e é mais difícil de entender e depurar. A alternativa é a orquestração, em que um serviço central comanda os passos.'
          ),
          sl(
            'Consistência eventual',
            'Como cada serviço processa o evento depois, em seu tempo, o sistema como um todo não fica coerente no mesmo instante: logo após o pedido, o relatório ainda não o mostra; segundos depois, sim. Isso é a consistência eventual: se nada mais mudar, todos acabam concordando. O desenho precisa aceitar isso: telas que mostram "processando", leituras que toleram atraso, e passos de compensação quando algo falha no meio (desfazer a reserva de estoque se o pagamento for recusado). As lições seguintes tratam idempotência e reprocessamento.'
          ),
          sl(
            'Executado: fluxo e rastreabilidade',
            'O código cria um barramento: "assinar" liga um tipo de evento a uma função, "publicar" coloca o evento na fila com um identificador de correlação (a "corr-001" que acompanha o pedido do começo ao fim). Três serviços fictícios reagem em cadeia. A lista "registro" guarda a trilha: (correlação, serviço, evento). A variável "vistas" é a visão de leitura do relatório. Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo.',
            `import itertools
barramento = {}     # tipo de evento -> lista de assinantes
def assinar(tipo, fn): barramento.setdefault(tipo, []).append(fn)

fila_eventos = []
ids = itertools.count(1)
def publicar(tipo, dados, correlacao):
    fila_eventos.append({"id": next(ids), "tipo": tipo, "dados": dados, "correlacao": correlacao})

estoque = {"camiseta": 10}
vistas = {"pedidos_pagos": 0}      # visao de leitura mantida por outro servico
registro = []

def servico_estoque(ev):
    estoque[ev["dados"]["item"]] -= ev["dados"]["qtd"]
    registro.append((ev["correlacao"], "estoque", ev["tipo"]))
    publicar("EstoqueReservado", ev["dados"], ev["correlacao"])
def servico_faturamento(ev):
    registro.append((ev["correlacao"], "faturamento", ev["tipo"]))
    publicar("PagamentoAprovado", ev["dados"], ev["correlacao"])
def servico_relatorio(ev):
    vistas["pedidos_pagos"] += 1
    registro.append((ev["correlacao"], "relatorio", ev["tipo"]))

assinar("PedidoCriado", servico_estoque)
assinar("EstoqueReservado", servico_faturamento)
assinar("PagamentoAprovado", servico_relatorio)

publicar("PedidoCriado", {"item": "camiseta", "qtd": 2}, "corr-001")
print("logo apos publicar -> relatorio ve:", vistas["pedidos_pagos"], "pedidos pagos")
while fila_eventos:
    ev = fila_eventos.pop(0)
    for fn in barramento.get(ev["tipo"], []):
        fn(ev)
print("depois de processar -> relatorio ve:", vistas["pedidos_pagos"], "| estoque:", estoque)
for r in registro:
    print("trilha:", r)

# Saída real desta execução (Python 3, biblioteca padrão):
# logo apos publicar -> relatorio ve: 0 pedidos pagos
# depois de processar -> relatorio ve: 1 | estoque: {'camiseta': 8}
# trilha: ('corr-001', 'estoque', 'PedidoCriado')
# trilha: ('corr-001', 'faturamento', 'EstoqueReservado')
# trilha: ('corr-001', 'relatorio', 'PagamentoAprovado')`
          ),
          sl(
            'O que a saída mostra e como operar',
            'Logo depois de publicar, o relatório vê 0 pedidos pagos; depois de processar toda a cadeia, vê 1: é a consistência eventual na prática. A trilha com o mesmo identificador de correlação reconstrói o caminho do pedido por três serviços; sem ele, depurar um fluxo coreografado seria muito difícil. Em operação real: propague o identificador de correlação em todos os eventos e registros (sem dados pessoais nele), monitore o atraso das filas, versione o formato dos eventos para mudar sem quebrar consumidores e mantenha uma fila de mensagens mortas para eventos que falham.'
          )
        ]
      },
      questions: [
          mcq('q1', 'Qual é a diferença entre um comando e um evento?', 'c', [
          'O comando é sempre assíncrono, enquanto o evento é sempre síncrono',
          'O evento tem destinatário único e o comando é transmitido a todos',
          'O comando pede uma ação a um destinatário; o evento anuncia um fato já ocorrido, para quem tiver interesse',
          'Os dois são idênticos; só o nome muda por convenção de cada equipe'
        ], 'Comando solicita; evento informa algo passado e pode ter vários consumidores ou nenhum. Não se definem por serem síncronos ou assíncronos, e a distinção é real, não só de nome.'),
          mcq('q2', 'Qual é a principal vantagem de o produtor de eventos não conhecer os consumidores?', 'a', [
          'Novos consumidores entram sem alterar o produtor',
          'O produtor passa a garantir que os consumidores processem sem erros',
          'O sistema passa a ser consistente no mesmo instante em cada um dos serviços',
          'Os eventos deixam de precisar de qualquer formato definido'
        ], 'O baixo acoplamento permite estender o sistema com novos consumidores. Não garante o sucesso dos consumidores, não dispensa formato e não elimina o atraso entre serviços.'),
          mcq('q3', 'Na simulação, logo após publicar "PedidoCriado", o relatório mostrava 0 pedidos pagos e, depois de processar a cadeia, 1. O que isso ilustra?', 'd', [
          'Perda de eventos, pois o relatório recebeu o evento só depois',
          'Um defeito: o relatório deveria mostrar 1 imediatamente em qualquer arquitetura de eventos',
          'Que o relatório lê um banco diferente por causa de uma falha de criptografia',
          'Consistência eventual: os serviços concordam depois de algum tempo, não no mesmo instante'
        ], 'A visão do relatório só é atualizada depois que os eventos percorrem a cadeia: é o comportamento esperado da consistência eventual. Não houve perda nem defeito de criptografia.'),
          fill('q4', 'Complete com o nome do identificador que acompanha todos os eventos de um mesmo pedido para permitir rastrear o caminho.', `publicar("PedidoCriado", dados, "corr-001")   # identificador de ___`, ['correlação', 'correlacao'], 'O identificador de correlação liga todos os eventos e registros do mesmo fluxo.'),
          mcq('q5', 'Em uma coreografia, o fluxo de ponta a ponta fica espalhado entre vários serviços. Qual prática ajuda a depurá-lo?', 'b', [
          'Reduzir o número de eventos até restar um só por pedido, sem nome definido',
          'Propagar um identificador de correlação em cada evento e registro e consultá-lo para reconstruir a trilha',
          'Desativar o registro de eventos para diminuir o ruído',
          'Mover todo o fluxo para dentro de um único serviço, sem eventos'
        ], 'O identificador de correlação reconstrói o caminho. Reduzir eventos, desligar registros ou centralizar tudo elimina a visibilidade ou a arquitetura.'),
          mcq('q6', 'O pagamento foi recusado depois de o estoque já ter sido reservado, em um fluxo por eventos. O que o desenho precisa prever?', 'c', [
          'Nada: o estoque percebe sozinho que o pagamento falhou, por observar o banco do outro serviço',
          'Apagar o evento "EstoqueReservado" do histórico para tudo voltar ao começo',
          'Um passo de compensação, como um evento que faz o estoque liberar a reserva',
          'Uma transação única que cubra os serviços envolvidos e desfaça tudo automaticamente'
        ], 'Sem transação global, as falhas no meio do fluxo são tratadas por compensação (um novo evento que desfaz o efeito). Os serviços não leem bancos alheios; eventos passados não se apagam.'),
          mcq('q7', 'Qual cuidado de privacidade é adequado ao definir o conteúdo de um evento "PedidoCriado"?', 'a', [
          'Incluir identificadores e só os dados necessários aos consumidores, evitando dados pessoais completos',
          'Incluir a senha do cliente criptografada, para o serviço de faturamento validar o pedido',
          'Incluir o CPF e o e-mail em texto aberto, que facilita a depuração',
          'Incluir o cadastro completo do cliente, para os consumidores não precisarem consultar nada'
        ], 'Eventos circulam e ficam retidos em vários lugares: minimização reduz o risco. Cadastro completo, CPF e e-mail abertos ou senhas ampliam a exposição desnecessariamente.'),
          fill('q8', 'Complete: quando os serviços reagem aos eventos uns dos outros, sem coordenador central, o estilo é chamado de ___ (a alternativa é a orquestração).', `# sem coordenador central: ___ de serviços`, ['coreografia'], 'Coreografia: cada serviço reage a eventos e emite os seus, sem um serviço central comandando.')
      ]
    },
    {
      id: 'cci-31-resiliencia-timeout-retentativa-e-disjuntor',
      title: 'Resiliência: tempo limite, retentativa e disjuntor',
      goal: 'Entender tempo limite, retentativa com recuo exponencial e jitter, disjuntor e bulkhead, vendo cada mecanismo implementado e executado.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Falhas parciais são normais',
            'Em sistemas distribuídos, partes falham ou ficam lentas enquanto o resto funciona. O pior caso é a lentidão: uma dependência que não responde segura threads, conexões e memória de quem a chama, e a falha se espalha em cascata. Resiliência é projetar para continuar útil mesmo assim, com quatro defesas que se complementam: tempo limite, retentativa, disjuntor e anteparo (bulkhead). O curso de Computação Distribuída trata os padrões de resiliência em teoria; aqui as implementamos.'
          ),
          sl(
            'Tempo limite (timeout)',
            'Todo chamada pela rede precisa de um tempo limite: se a resposta não vem em X, o chamador desiste e trata o erro. Sem ele, a espera é indefinida e os recursos ficam presos. Escolha X pela latência normal do serviço (por exemplo, um pouco acima do p99), e respeite o orçamento total: se o usuário espera 2 s no total, a soma dos tempos limite da cadeia não pode passar disso. Erro comum: deixar o valor padrão da biblioteca, que muitas vezes é enorme ou infinito.'
          ),
          sl(
            'Retentativa, recuo exponencial e jitter',
            'Muitas falhas são passageiras, então repetir a chamada ajuda, mas com cuidado. Retentar imediatamente e muitas vezes piora uma sobrecarga. O recuo exponencial espera cada vez mais entre tentativas (0,1 s, 0,2 s, 0,4 s...), até um teto, e o jitter sorteia um valor aleatório até esse atraso, para que milhares de clientes não retentem sincronizados e voltem juntos como uma onda. Regras: limite o número de tentativas; retente só erros temporários (rede, 503), não erros do cliente (400); e retente apenas operações idempotentes ou com chave de idempotência (próxima lição).'
          ),
          sl(
            'Disjuntor (circuit breaker)',
            'O disjuntor funciona como o da instalação elétrica: depois de falhas repetidas, ele abre e passa a recusar as chamadas na hora, sem tentar o serviço doente. Isso poupa recursos do chamador e dá tempo de o serviço se recuperar. Estados: fechado (normal, contando falhas); aberto (recusa, durante um tempo de espera); meio-aberto (passa uma chamada de teste: se der certo, fecha; se falhar, volta a abrir). Quando aberto, o chamador usa um plano B (valor em cache, resposta simplificada, mensagem clara), não só um erro.'
          ),
          sl(
            'Bulkhead (anteparo)',
            'Em um navio, anteparos dividem o casco em compartimentos para que um furo não afunde tudo. No software, o bulkhead limita os recursos que cada dependência pode usar (por exemplo, no máximo 2 chamadas simultâneas ao serviço X, com conexões separadas). Assim, se X travar, ele consome só a sua parte, e as chamadas a outros serviços continuam funcionando. É a defesa contra uma dependência lenta que sequestra todas as threads do chamador.'
          ),
          sl(
            'Executado: as três defesas',
            'O código tem três partes. "atrasos" calcula as esperas do recuo exponencial (base 0,1 s, dobrando, teto de 5 s), com e sem jitter (sorteio com semente fixa; sem ela, o com jitter variaria por execução). A classe "Disjuntor" abre depois de 3 falhas, espera 5 unidades e então testa de novo; o serviço fictício volta a funcionar em t=8. A classe "Anteparo" aceita no máximo 2 entradas simultâneas. Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo.',
            `import random
random.seed(8)

# 1) Recuo exponencial com jitter (calculamos os atrasos sem dormir de verdade)
def atrasos(tentativas, base=0.1, teto=5.0, jitter=True):
    out = []
    for n in range(tentativas):
        espera = min(teto, base * 2 ** n)
        out.append(round(random.uniform(0, espera) if jitter else espera, 2))
    return out
print("sem jitter:", atrasos(6, jitter=False))
print("com jitter:", atrasos(6))

# 2) Disjuntor
class Disjuntor:
    def __init__(self, limite=3, espera=5):
        self.estado, self.falhas = "fechado", 0
        self.limite, self.espera, self.abriu_em = limite, espera, 0
    def chamar(self, fn, agora):
        if self.estado == "aberto":
            if agora - self.abriu_em < self.espera:
                return "rejeitada sem chamar"
            self.estado = "meio-aberto"           # deixa passar uma chamada de teste
        try:
            r = fn()
        except Exception:
            self.falhas += 1
            if self.estado == "meio-aberto" or self.falhas >= self.limite:
                self.estado, self.abriu_em = "aberto", agora
            return "falhou"
        self.falhas, self.estado = 0, "fechado"
        return r

saudavel = [False]
def servico():
    if not saudavel[0]:
        raise RuntimeError("fora do ar")
    return "ok"

d = Disjuntor()
for t in range(0, 14):
    if t == 8:
        saudavel[0] = True
    print(f"t={t:2d} {d.chamar(servico, t):22s} estado={d.estado}")

# 3) Bulkhead (anteparo): limite de chamadas simultaneas por dependencia
class Anteparo:
    def __init__(self, limite):
        self.limite, self.em_uso = limite, 0
    def entrar(self):
        if self.em_uso >= self.limite:
            return False
        self.em_uso += 1
        return True
a = Anteparo(2)
print("anteparo (limite 2):", [a.entrar() for _ in range(4)])

# Saída real desta execução (Python 3, biblioteca padrão):
# sem jitter: [0.1, 0.2, 0.4, 0.8, 1.6, 3.2]
# com jitter: [0.02, 0.19, 0.05, 0.56, 0.14, 0.79]
# t= 0 falhou                 estado=fechado
# t= 1 falhou                 estado=fechado
# t= 2 falhou                 estado=aberto
# t= 3 rejeitada sem chamar   estado=aberto
# t= 4 rejeitada sem chamar   estado=aberto
# t= 5 rejeitada sem chamar   estado=aberto
# t= 6 rejeitada sem chamar   estado=aberto
# t= 7 falhou                 estado=aberto
# t= 8 rejeitada sem chamar   estado=aberto
# t= 9 rejeitada sem chamar   estado=aberto
# t=10 rejeitada sem chamar   estado=aberto
# t=11 rejeitada sem chamar   estado=aberto
# t=12 ok                     estado=fechado
# t=13 ok                     estado=fechado
# anteparo (limite 2): [True, True, False, False]`
          ),
          sl(
            'Lendo a saída',
            'Sem jitter os atrasos são 0,1; 0,2; 0,4; 0,8; 1,6; 3,2: todos os clientes esperam o mesmo; com jitter, cada um sorteia um valor entre 0 e o limite. No disjuntor, três falhas (t=0 a 2) o abriram; de t=3 a 6 as chamadas foram recusadas sem tocar o serviço; em t=7 o teste (meio-aberto) falhou e reabriu; em t=12, com o serviço saudável, o teste deu certo e fechou. O anteparo aceitou 2 entradas e recusou as outras 2. Combine as defesas: tempo limite em toda chamada, retentativa limitada com jitter, disjuntor para falhas persistentes e bulkhead para isolar dependências.'
          )
        ]
      },
      questions: [
          mcq('q1', 'Por que toda chamada pela rede precisa de um tempo limite?', 'b', [
          'O tempo limite faz o serviço chamado responder mais rápido',
          'Sem ele, uma dependência lenta prende threads e conexões do chamador por tempo indefinido e a falha se espalha',
          'A rede cobra por cada milissegundo que a conexão permanece aberta',
          'Os pacotes expiram sozinhos e precisam ser reenviados manualmente'
        ], 'O tempo limite libera recursos do chamador quando o outro lado não responde. Ele não acelera o serviço chamado, nem tem relação com tarifa por milissegundo ou expiração de pacotes.'),
          mcq('q2', 'Mil clientes falham ao mesmo tempo e todos retentam após exatamente 1 s, 2 s, 4 s. Qual é o problema e a correção?', 'd', [
          'O serviço deve recusar o cliente que falhou uma vez e mantê-lo bloqueado por tempo indeterminado',
          'Eles voltam muito devagar; basta usar tempo fixo de 0,1 s entre tentativas',
          'O recuo exponencial é inadequado; deve-se retentar sem pausa até obter sucesso',
          'Voltam em ondas sincronizadas e sobrecarregam o serviço; o jitter espalha as retentativas'
        ], 'Atrasos idênticos sincronizam os clientes. O jitter sorteia o atraso e dilui a onda. Retentar sem pausa ou com tempo curto fixo piora a sobrecarga, e banir clientes não resolve.'),
          mcq('q3', 'Qual destes erros é adequado retentar automaticamente?', 'c', [
          'Um erro 400 causado por dados inválidos enviados pelo próprio cliente na requisição',
          'Um erro de autenticação causado por senha incorreta digitada pelo usuário no login',
          'Uma falha temporária de rede ou um erro 503 de serviço indisponível',
          'Um erro 404 por recurso inexistente'
        ], 'Falhas temporárias podem se resolver sozinhas. Erros do cliente (400, senha incorreta, 404) vão se repetir sempre que reenviados, e só aumentam a carga.'),
          fill('q4', 'Complete com o nome do estado do disjuntor em que as chamadas são recusadas sem tentar o serviço.', `if self.estado == "___":   # recusa sem chamar o serviço
    return "rejeitada sem chamar"`, ['aberto'], 'No estado aberto, o disjuntor recusa as chamadas imediatamente até o fim do tempo de espera.'),
          mcq('q5', 'Na simulação, o disjuntor abriu em t=2, teste em t=7 falhou e ele reabriu, e em t=12 o teste deu certo. O que o estado meio-aberto faz?', 'd', [
          'Deixa passar as chamadas, e fecha só depois de 3 sucessos',
          'Mantém o disjuntor aberto até o operador reiniciá-lo manualmente',
          'Recusa as chamadas, mas registra cada uma na fila de mensagens mortas do serviço chamado',
          'Deixa passar uma chamada de teste: se der certo, fecha; se falhar, volta a abrir'
        ], 'O meio-aberto testa o serviço com poucas chamadas antes de voltar ao normal. Não libera tudo, não exige reinício manual nem envia chamadas à DLQ.'),
          mcq('q6', 'Uma API chama o serviço X (lento) e o serviço Y (normal) usando o mesmo conjunto de 20 threads. Quando X trava, as chamadas a Y também deixam de funcionar. Qual defesa ataca essa causa?', 'a', [
          'Bulkhead: limitar os recursos de cada dependência, para X consumir só a sua parte',
          'Remover o tempo limite de X, para não cortar chamadas lentas',
          'Aumentar o número de retentativas para X, até ele responder',
          'Fazer Y consultar X antes de responder, para detectar o problema cedo e evitar chamadas'
        ], 'O anteparo isola recursos por dependência. Mais retentativas e sem tempo limite pioram o esgotamento; fazer Y chamar X cria nova dependência.'),
          mcq('q7', 'Uma operação de "cobrar cartão" falhou por tempo limite, e o código retenta automaticamente. Qual é o risco e a defesa?', 'b', [
          'O risco é só de lentidão, e a defesa é aumentar o tempo limite para 1 hora',
          'A cobrança original pode ter sido feita, e retentar cobraria duas vezes; usar uma chave de idempotência',
          'O risco é a perda de segurança, e a defesa é remover o jitter',
          'Nenhum risco: um tempo limite significa que a operação nunca chegou ao serviço'
        ], 'Um tempo limite não diz se a operação foi aplicada: pode ter sido feita e a resposta se perdeu. A chave de idempotência torna a repetição segura. As outras afirmações são falsas.'),
          fill('q8', 'Complete: o recuo ___ dobra o atraso a cada nova tentativa, até um teto.', `espera = min(teto, base * 2 ** n)   # recuo ___`, ['exponencial'], 'Recuo exponencial: o atraso cresce de forma multiplicativa (0,1; 0,2; 0,4...) até o teto.')
      ]
    },
    {
      id: 'cci-32-idempotencia-e-reprocessamento',
      title: 'Idempotência e reprocessamento',
      goal: 'Entender chaves de idempotência, como repetir uma operação sem efeito duplicado e como reprocessar eventos com segurança.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é idempotência',
            'Uma operação é idempotente quando executá-la uma vez ou várias vezes produz o mesmo resultado final. "Definir o saldo como 70" é idempotente; "subtrair 30 do saldo" não é: repetir três vezes subtrai 90. Em nuvem, repetições acontecem o tempo todo: o cliente não recebeu a resposta (tempo limite) e tentou de novo; a fila reentregou a mensagem; um operador reexecutou um trabalho. Sem idempotência, cada repetição vira cobrança em dobro, e-mail duplicado ou estoque errado.'
          ),
          sl(
            'Chave de idempotência',
            'Quando a operação em si não é idempotente (cobrar, criar um pedido), usa-se uma chave de idempotência: um identificador único que o cliente gera para a intenção ("este pedido") e envia com cada tentativa. O servidor guarda as chaves já tratadas com o resultado: se a chave já existe, devolve o resultado guardado e NÃO repete o efeito. A chave deve ser gerada uma vez por operação lógica (não por tentativa), e guardada por tempo suficiente para cobrir as repetições possíveis. Erro comum: gerar chave nova a cada tentativa, o que anula a proteção.'
          ),
          sl(
            'Onde guardar e como verificar',
            'O registro das chaves precisa ser durável e compartilhado entre as instâncias (banco ou cache com expiração), e a verificação e a gravação do efeito devem ser atômicas, ou duas tentativas simultâneas passariam juntas. Uma forma é usar uma restrição de unicidade no banco: a segunda inserção da mesma chave falha. Outra é guardar o efeito e a chave na mesma transação. A chave não deve conter dados pessoais (use um identificador aleatório) e o registro deve ter prazo de retenção definido.'
          ),
          sl(
            'Reprocessar com segurança',
            'Reprocessar é reaplicar eventos ou mensagens já vistas: depois de corrigir um defeito, ao recuperar de uma falha ou ao reconstruir uma visão a partir do log de eventos (veja a lição sobre logs). Só é seguro se o consumidor for idempotente: ele guarda os ids de evento processados e ignora repetições, ou grava o estado final (substituição) em vez de acumular (soma). Prefira registrar "quais eventos já apliquei" junto ao resultado, na mesma transação, para que ficar no meio do caminho não deixe o sistema inconsistente.'
          ),
          sl(
            'Executado',
            'O código tem duas partes. Na primeira, "cobrar_ingenuo" subtrai sempre; "cobrar" usa o dicionário "chaves": se a chave já foi vista, devolve o resultado guardado. O cliente repete a mesma operação 3 vezes (timeout). Na segunda, uma lista de eventos com duplicatas (de uma reentrega) é aplicada com e sem controle de ids vistos. Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo.',
            `saldo = {"conta-1": 100}
cobrancas_ingenuas = []

def cobrar_ingenuo(conta, valor):
    saldo[conta] -= valor
    cobrancas_ingenuas.append(valor)

chaves = {}    # chave de idempotencia -> resultado guardado
def cobrar(conta, valor, chave):
    if chave in chaves:
        return chaves[chave] + " (repetido, sem novo efeito)"
    saldo[conta] -= valor
    chaves[chave] = "cobrado %d" % valor
    return chaves[chave]

# o cliente nao viu a resposta (timeout) e repetiu a mesma operacao 3 vezes
for _ in range(3):
    cobrar_ingenuo("conta-1", 30)
print("sem chave: saldo", saldo["conta-1"], "| cobrancas:", len(cobrancas_ingenuas))

saldo["conta-1"] = 100
for _ in range(3):
    print(cobrar("conta-1", 30, "pedido-77"))
print("com chave: saldo", saldo["conta-1"])

# Reprocessar: reaplicar eventos com seguranca (a reentrega trouxe duplicatas)
eventos = [("e1", 10), ("e2", 5), ("e3", 20), ("e2", 5), ("e1", 10)]
total, vistos = 0, set()
for eid, v in eventos:
    if eid in vistos:
        continue
    vistos.add(eid)
    total += v
print("total correto:", total, "| total ingenuo:", sum(v for _, v in eventos))

# Saída real desta execução (Python 3, biblioteca padrão):
# sem chave: saldo 10 | cobrancas: 3
# cobrado 30
# cobrado 30 (repetido, sem novo efeito)
# cobrado 30 (repetido, sem novo efeito)
# com chave: saldo 70
# total correto: 35 | total ingenuo: 50`
          ),
          sl(
            'Lendo a saída',
            'Sem chave, o saldo foi de 100 para 10 (três cobranças de 30). Com a chave "pedido-77", só a primeira executou o efeito (saldo 70) e as outras devolveram o resultado guardado. No reprocessamento, o total correto é 35 (e1=10, e2=5, e3=20) contra 50 ao somar todas as entregas, duplicatas incluídas. Regra de ouro: num sistema que reentrega, o consumidor idempotente não é opcional; é o que torna seguras as retentativas, as filas ao menos uma vez e o reprocessamento.'
          )
        ]
      },
      questions: [
          mcq('q1', 'Qual destas operações é idempotente?', 'b', [
          'Subtrair 30 do saldo da conta a cada nova tentativa',
          'Definir o status do pedido como "pago"',
          'Acrescentar um item à lista de compras do cliente',
          'Enviar um e-mail de boas-vindas ao cliente novo'
        ], 'Definir um valor fixo leva ao mesmo resultado, mesmo repetido. Subtrair, acrescentar e enviar e-mail acumulam efeitos a cada repetição.'),
          mcq('q2', 'Um cliente enviou um pagamento e não recebeu a resposta por tempo limite. Ele repete a requisição com a mesma chave de idempotência. O que o servidor deve fazer?', 'c', [
          'Recusar a requisição com erro e apagar a cobrança original',
          'Cobrar de novo e estornar a primeira cobrança depois',
          'Reconhecer a chave e devolver o resultado guardado',
          'Cobrar de novo, porque cada requisição é uma nova intenção'
        ], 'A chave identifica a intenção; repetir com a mesma chave não repete o efeito. Cobrar de novo ou estornar cria dupla operação desnecessária.'),
          mcq('q3', 'No exemplo, três cobranças de 30 sobre um saldo de 100 deixaram 10 sem chave e 70 com chave. O que explica a diferença?', 'd', [
          'Com chave, a cobrança é dividida igualmente entre as três tentativas',
          'Sem chave, o servidor recusa a segunda e a terceira tentativas por uma regra de segurança do banco',
          'Com chave, o servidor devolve ao cliente o valor das duas tentativas extras',
          'Com chave, só a primeira executou o efeito; as repetições devolveram o resultado guardado'
        ], 'A chave evita reaplicar o efeito. Não há divisão do valor, e sem chave o servidor aplica todas as repetições, como mostrou o saldo 10.'),
          fill('q4', 'Complete com o termo que designa o identificador enviado pelo cliente para que repetições da mesma operação não repitam o efeito (chave de ___).', `def cobrar(conta, valor, chave):   # chave de ___
    if chave in chaves:`, ['idempotência', 'idempotencia'], 'A chave de idempotência identifica a operação lógica e permite descartar repetições.'),
          mcq('q5', 'Um cliente gera uma chave de idempotência nova a cada tentativa de pagamento. Qual é a consequência?', 'a', [
          'A proteção deixa de funcionar: cada tentativa parece uma operação nova',
          'Não há problema: o servidor compara o valor e detecta a repetição pelo conteúdo',
          'O servidor passa a cobrar só uma vez por dia por cliente, ignorando as demais tentativas',
          'A chave nova faz o pagamento falhar até que a chave antiga seja revogada'
        ], 'A chave deve ser gerada uma vez por operação lógica e reusada nas tentativas. Com chaves diferentes, o servidor não reconhece a repetição. Não existe comparação automática por valor nem limite diário implícito.'),
          mcq('q6', 'Duas requisições com a mesma chave chegam ao mesmo tempo a instâncias diferentes. Qual desenho evita cobrar duas vezes?', 'c', [
          'Adicionar um atraso aleatório de 1 segundo em uma das instâncias',
          'Confiar em que o balanceador não enviará duas requisições iguais ao mesmo tempo para instâncias distintas',
          'Registro de chaves compartilhado e atômico, como uma restrição de unicidade no banco',
          'Guardar as chaves na memória de cada instância, que respondem separadamente'
        ], 'A verificação precisa ser compartilhada e atômica. Memória local não vê as chaves da outra instância; o balanceador pode enviar; um atraso apenas reduz a chance sem eliminar.'),
          mcq('q7', 'Um consumidor reprocessará 5.000 eventos antigos, entre eles repetições de uma reentrega, depois de corrigir um defeito. Qual é a condição para isso ser seguro?', 'd', [
          'Que o consumidor rode em uma instância bem maior, para terminar mais rápido',
          'Que o log seja apagado antes, para evitar eventos duplicados',
          'Que os eventos antigos sejam reenviados com ids novos, tratados como novos',
          'Que o consumidor guarde os ids de evento já aplicados e ignore repetições, ou grave estados finais em vez de acumular'
        ], 'A idempotência do consumidor torna o reprocessamento seguro. Mais capacidade não altera a lógica; apagar o log perde histórico; ids novos fariam as repetições parecerem eventos diferentes.'),
          fill('q8', 'Complete: uma operação é ___ quando repeti-la produz o mesmo resultado final que executá-la uma vez.', `# "definir saldo = 70" é ___; "subtrair 30" não é`, ['idempotente'], 'Operações idempotentes podem ser repetidas sem efeito duplicado.')
      ]
    },
    {
      id: 'cci-33-iam-papeis-politicas-e-privilegio-minimo',
      title: 'IAM: papéis, políticas e privilégio mínimo',
      goal: 'Entender identidades, papéis, políticas, negação explícita e credenciais temporárias, e como um avaliador decide permitir ou negar, com um exemplo executado.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Identidade e acesso (IAM)',
            'IAM (identidade e gerenciamento de acesso) é o conjunto de serviços que responde a duas perguntas: quem é você (autenticação) e o que pode fazer (autorização). A visão inicial está no curso de Modelos de Nuvem; aqui vemos como funciona por dentro. Principais: identidades (pessoas, aplicações, serviços), papéis (conjuntos de permissões que uma identidade assume), políticas (regras que dizem quais ações são permitidas ou negadas sobre quais recursos) e credenciais (o que prova a identidade). A conta de administração raiz é a mais poderosa: proteja-a com autenticação multifator e evite o uso diário.'
          ),
          sl(
            'Papéis e credenciais temporárias',
            'Um papel (role) é uma identidade sem senha própria, que pessoas ou serviços assumem por um tempo. Ao assumir, recebem credenciais temporárias, que expiram sozinhas (minutos ou horas). Vantagem: se vazarem, o estrago tem prazo; e não há chave de longa duração para esquecer num repositório. Prefira papéis a chaves de acesso fixas: uma aplicação rodando na nuvem assume um papel e recebe credenciais renovadas automaticamente. Chaves fixas, quando inevitáveis, precisam de rotação e escopo mínimo.'
          ),
          sl(
            'Políticas: ação, recurso e efeito',
            'Uma política é uma lista de declarações. Cada declaração tem: efeito (permitir ou negar), ações (o que se pode fazer: ler, gravar, listar), recursos (sobre o quê: uma pasta, um bucket) e, às vezes, condições. Curingas (*) cobrem padrões: "ler*" casa com "ler" e "lerMetadados". O JSON de política mostrado adiante é ilustrativo, não executado: cada provedor tem seu formato, confira a documentação na versão em uso. O que vale em todos: ação + recurso + efeito.'
          ),
          sl(
            'Como o avaliador decide',
            'A regra geral dos provedores é: 1) tudo é negado por padrão; 2) uma permissão explícita abre o acesso; 3) uma negação explícita vence qualquer permissão. Isso permite escrever "permitir ler relatórios" e depois "negar tudo na pasta confidencial", e a segunda prevalece. Sem nenhuma regra que case, o resultado é negado. Detalhe: se uma requisição não casa com nenhuma permissão, não é preciso uma regra de negação para barrá-la.'
          ),
          sl(
            'Privilégio mínimo',
            'Conceder só o que é necessário, no menor escopo e pelo menor tempo. Ruim: dar "armazenamento:*" em todos os recursos porque "funciona". Bom: o serviço de backup só pode gravar em "backups/*"; o analista só lê relatórios. Passos: começar com nada e acrescentar; revisar permissões periodicamente e remover as não usadas; separar contas e ambientes; exigir autenticação multifator para ações sensíveis; e registrar quem fez o quê (logs de auditoria, sem dados pessoais desnecessários). Permissões demais são a configuração incorreta mais comum que expõe dados na nuvem.'
          ),
          sl(
            'Avaliador executado',
            'O código define políticas para dois papéis fictícios. A função "avaliar" percorre as declarações: se ação e recurso casam (usando curingas com fnmatch) com uma declaração de negação, devolve negado na hora; se casam com uma permissão, marca como permitido; ao fim, sem permissão, nega por padrão. Também mostra uma credencial temporária de 900 s. Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. As políticas reais dos provedores têm muito mais recursos (condições, herança, limites).',
            `from fnmatch import fnmatch

politicas = {
    "analista": [
        {"efeito": "permitir", "acoes": ["armazenamento:Ler*", "armazenamento:Listar*"], "recursos": ["bucket/relatorios/*"]},
        {"efeito": "negar",    "acoes": ["armazenamento:*"], "recursos": ["bucket/relatorios/confidencial/*"]},
    ],
    "backup": [
        {"efeito": "permitir", "acoes": ["armazenamento:Gravar"], "recursos": ["bucket/backups/*"]},
    ],
}

def avaliar(papel, acao, recurso):
    permitido = False
    for p in politicas[papel]:
        if any(fnmatch(acao, a) for a in p["acoes"]) and any(fnmatch(recurso, r) for r in p["recursos"]):
            if p["efeito"] == "negar":
                return "NEGADO (negacao explicita)"
            permitido = True
    return "PERMITIDO" if permitido else "NEGADO (padrao: sem permissao)"

testes = [
    ("analista", "armazenamento:Ler", "bucket/relatorios/vendas.csv"),
    ("analista", "armazenamento:Ler", "bucket/relatorios/confidencial/folha.csv"),
    ("analista", "armazenamento:Gravar", "bucket/relatorios/vendas.csv"),
    ("backup",   "armazenamento:Gravar", "bucket/backups/dia1.bak"),
    ("backup",   "armazenamento:Ler", "bucket/backups/dia1.bak"),
]
for papel, acao, rec in testes:
    print(f"{papel:9s} {acao:22s} {rec:42s} -> {avaliar(papel, acao, rec)}")

# Credencial temporaria: expira sozinha
def valida(emitida_em, duracao, agora):
    return agora < emitida_em + duracao
print("credencial de 900 s emitida em t=0: t=600 ->", valida(0, 900, 600), "| t=901 ->", valida(0, 900, 901))

# Saída real desta execução (Python 3, biblioteca padrão):
# analista  armazenamento:Ler      bucket/relatorios/vendas.csv               -> PERMITIDO
# analista  armazenamento:Ler      bucket/relatorios/confidencial/folha.csv   -> NEGADO (negacao explicita)
# analista  armazenamento:Gravar   bucket/relatorios/vendas.csv               -> NEGADO (padrao: sem permissao)
# backup    armazenamento:Gravar   bucket/backups/dia1.bak                    -> PERMITIDO
# backup    armazenamento:Ler      bucket/backups/dia1.bak                    -> NEGADO (padrao: sem permissao)
# credencial de 900 s emitida em t=0: t=600 -> True | t=901 -> False`
          ),
          sl(
            'Política em JSON (ilustrativo)',
            'Este JSON é ilustrativo, não executado aqui: usa um formato inventado só para o curso, parecido com os dos provedores. Mostra o papel "analista": leitura em "relatorios/*" e negação explícita em "relatorios/confidencial/*". A negação vence a permissão, como na simulação. Em produção, siga a documentação do provedor e teste as políticas em um simulador antes de aplicar.',
            `{
  "papel": "analista",
  "declaracoes": [
    {
      "efeito": "permitir",
      "acoes": ["armazenamento:Ler*", "armazenamento:Listar*"],
      "recursos": ["bucket/relatorios/*"]
    },
    {
      "efeito": "negar",
      "acoes": ["armazenamento:*"],
      "recursos": ["bucket/relatorios/confidencial/*"]
    }
  ]
}`
          )
        ]
      },
      questions: [
          mcq('q1', 'Qual é a diferença entre autenticação e autorização?', 'a', [
          'Autenticação prova quem você é; autorização decide o que você pode fazer',
          'As duas são o mesmo processo, executado em momentos diferentes do dia',
          'Autenticação serve só para pessoas, e autorização só para aplicações',
          'Autenticação define o que você pode fazer; autorização é o que prova quem você é'
        ], 'Autenticação identifica; autorização concede ou nega ações. Não são iguais nem separadas por tipo de identidade.'),
          mcq('q2', 'Qual é a vantagem de uma aplicação usar um papel com credenciais temporárias em vez de uma chave de acesso fixa?', 'b', [
          'O papel dá acesso ampliado a qualquer recurso da conta, enquanto as chaves fixas dão acesso restrito',
          'Se as credenciais vazarem, expiram sozinhas e não há chave fixa para esquecer em um repositório',
          'O papel impede qualquer registro de auditoria sobre as ações da aplicação',
          'O papel torna a aplicação mais rápida, pois dispensa a criptografia'
        ], 'Credenciais de curta duração reduzem a janela de abuso. O papel não acelera nem dispensa criptografia, não dá acesso total e não impede auditoria.'),
          mcq('q3', 'No exemplo, o analista tem permissão de leitura em "bucket/relatorios/*" e uma negação em "bucket/relatorios/confidencial/*". Ao tentar ler "bucket/relatorios/confidencial/folha.csv", qual foi o resultado?', 'a', [
          'Negado: a negação explícita prevalece sobre a permissão',
          'Indefinido: o avaliador pede confirmação ao usuário antes de decidir',
          'Permitido: a permissão de leitura mais ampla cobre o arquivo',
          'Permitido: o último comando avaliado é o que decide o resultado'
        ], 'Na avaliação, uma negação explícita vence qualquer permissão. A ordem de escrita não decide e o avaliador não pergunta ao usuário.'),
          fill('q4', 'Complete com o resultado padrão quando nenhuma declaração casa com a requisição: o acesso é ___.', `return "PERMITIDO" if permitido else "___ (padrão: sem permissão)"`, ['negado'], 'O padrão é negar: sem permissão explícita, o acesso é negado.'),
          mcq('q5', 'O papel "backup" só tem permissão de gravar em "bucket/backups/*". Ele tenta ler "bucket/backups/dia1.bak". Qual é o resultado esperado?', 'c', [
          'Negado se existir uma regra de negação escrita para a ação',
          'Permitido, porque quem pode gravar também pode ler os dados',
          'Negado por padrão, pois não há permissão de leitura',
          'Permitido, pois o recurso está na mesma pasta da permissão'
        ], 'Permissões são específicas por ação; sem permissão de leitura, o padrão é negar, sem precisar de regra explícita de negação.'),
          mcq('q6', 'Um serviço precisa gravar relatórios em uma pasta. Qual concessão segue o privilégio mínimo?', 'd', [
          'Compartilhar uma chave de acesso fixa entre os serviços da equipe',
          'Dar ao serviço o papel de administrador da conta, para evitar erros de permissão',
          'Permitir qualquer ação em qualquer recurso de armazenamento da conta',
          'Permitir a ação de gravar, limitada à pasta de relatórios'
        ], 'Privilégio mínimo é o menor conjunto de ações e recursos necessário. Permissões amplas, administrador e chave compartilhada ampliam muito o dano de qualquer vazamento.'),
          mcq('q7', 'A conta de administração raiz da nuvem é usada por toda a equipe no dia a dia. Qual é a melhor correção?', 'b', [
          'Trocar a senha da raiz a cada hora, sem alterar o uso diário',
          'Proteger a conta raiz com autenticação multifator, reservá-la para tarefas excepcionais e dar a cada pessoa seu papel com permissões mínimas',
          'Compartilhar a senha da raiz em um chat da equipe, para facilitar o acesso rápido',
          'Remover o registro de auditoria da conta raiz, para reduzir o volume de logs'
        ], 'A raiz tem poder ilimitado; deve ser rara e protegida por MFA, e o dia a dia deve usar papéis mínimos. Compartilhar senha, trocar toda hora sem mudar o uso ou apagar a auditoria agravam o risco.'),
          fill('q8', 'Complete: uma declaração de política é composta por efeito, ações e ___ (sobre o que se aplica).', `politica = {"efeito": "permitir", "acoes": [...], "___": ["bucket/relatorios/*"]}`, ['recursos'], 'Cada declaração define o efeito, as ações e os recursos sobre os quais valem.')
      ]
    },
    {
      id: 'cci-54-autenticacao-de-usuarios-da-aplicacao',
      title: 'Autenticação de usuários da aplicação',
      goal: 'Entender cadastro e login de usuários finais como serviço, senhas e MFA, sessões e tokens, federação com provedores de identidade, recuperação de conta e dados mínimos, com uma simulação de sessões com expiração.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Quem são os usuários e por que um serviço',
            'Em «IAM: papéis, políticas e privilégio mínimo» a identidade era a de pessoas e sistemas que OPERAM a nuvem. Aqui o assunto é outro: os usuários finais da sua aplicação, os clientes que se cadastram e entram na loja ou no portal. Autenticação é provar quem a pessoa é; autorização é decidir o que ela pode fazer depois disso. Na nuvem existe o serviço de identidade de usuários: um diretório gerenciado com cadastro, login, recuperação de conta, segundo fator e emissão de tokens. Por que não construir tudo? Porque guardar senhas, limitar tentativas, recuperar contas e suportar padrões são tarefas delicadas em que erros viram vazamentos. Você continua responsável por configurar o serviço corretamente, definir regras e proteger os dados que ele guarda (responsabilidade compartilhada).'
          ),
          sl(
            'Senhas e múltiplos fatores',
            'Uma senha nunca deve ser guardada legível, nem cifrada de modo reversível. O correto é guardar o resultado de uma função de hash lenta, com sal (um valor aleatório por usuário): ao entrar, calcula-se o hash da senha digitada e compara-se. Assim, mesmo um vazamento do banco não entrega as senhas diretamente, e o sal impede que duas pessoas com a mesma senha tenham o mesmo hash. O serviço gerenciado faz isso por você. Regras de senha úteis: comprimento mínimo razoável e rejeitar senhas conhecidas e vazadas, em vez de exigir símbolos complicados. A autenticação multifator (MFA) acrescenta um segundo fator: algo que a pessoa tem (aplicativo gerador de códigos, chave de segurança) ou é. Se a senha vaza ou é adivinhada, o atacante ainda precisa do segundo fator. Códigos por SMS ajudam, mas são mais fracos que aplicativos ou chaves de segurança. Limite tentativas de login e bloqueie temporariamente para impedir tentativas em massa.'
          ),
          sl(
            'Sessões e tokens',
            'Depois do login, a pessoa não digita a senha a cada clique: a aplicação cria uma sessão. Há dois modelos. Sessão no servidor: o servidor guarda os dados da sessão e entrega ao navegador um identificador aleatório e opaco (em um cookie); a cada requisição o servidor consulta a sessão. Revogar é fácil (apagar a sessão). Token autossuficiente: o servidor entrega um token assinado com os dados e o prazo de validade, e qualquer serviço o valida sem consultar um banco; é prático em arquiteturas distribuídas, mas revogar antes do prazo exige listas extras, e por isso usa-se validade curta mais um token de renovação (veja «Segurança de APIs: chaves, tokens e CORS»). Em ambos: expiração por ociosidade (X minutos sem atividade) e expiração absoluta (X minutos desde o login); cookies com HttpOnly (JavaScript não lê), Secure (só HTTPS) e SameSite (limita o envio entre sites); e novo identificador após o login, para evitar fixação de sessão.'
          ),
          sl(
            'Federação com provedores de identidade',
            'Federação é deixar que outro serviço, o provedor de identidade (IdP), autentique a pessoa e informe o resultado à sua aplicação (login com a conta corporativa ou com uma conta de um provedor social). Dois padrões aparecem em conceito. OIDC (OpenID Connect) é uma camada de identidade sobre o OAuth 2.0: a aplicação redireciona a pessoa ao IdP, que devolve um token de identidade (ID token) assinado, com o identificador estável da pessoa. SAML usa documentos em XML e é comum no mundo corporativo para login único (SSO). Benefícios: a aplicação nunca vê a senha, a organização centraliza regras e MFA, e o usuário tem uma credencial a menos. Cuidados: validar assinatura, emissor, audiência (para quem o token foi emitido) e expiração; e vincular contas pelo identificador estável do IdP, e não só pelo endereço de e-mail, que pode mudar ou ser reaproveitado.'
          ),
          sl(
            'Recuperação de conta e dados mínimos',
            'A recuperação de conta é o elo mais fraco: de que adianta um bom MFA se qualquer pessoa consegue redefinir a senha? Boas práticas: link de redefinição de uso único, curto e com validade de minutos; nunca enviar a senha por mensagem; resposta idêntica ("se o endereço existir, enviamos instruções") para que ninguém descubra quem tem conta (enumeração de usuários); e avisar a pessoa quando a senha mudar. Privacidade: colete o mínimo para o propósito. Muitos produtos nem precisam de e-mail ou telefone no cadastro; se precisa, justifique a finalidade. Não peça CPF, data de nascimento ou endereço só para entrar. Nos registros, não grave senhas nem tokens completos. Em visão geral da LGPD: a empresa é em geral a controladora, o provedor do serviço de identidade é operador; valem princípios de finalidade, minimização, segurança e eliminação quando o cadastro for encerrado. Isto não substitui orientação jurídica.'
          ),
          sl(
            'Simulação: emitir e expirar sessões',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Os usuários são fictícios. login cria um identificador aleatório com o módulo secrets (o valor varia a cada execução, mas a saída abaixo não o imprime) e guarda a sessão com o minuto de criação e da última atividade. checar aplica as duas expirações em minutos: TTL_OCIOSO (30) e TTL_ABSOLUTO (120). Cada acesso válido atualiza a última atividade. A usuária fictícia fica 40 minutos parada; o outro usuário acessa a cada cerca de 25 minutos, mas atinge o limite absoluto. Executado de verdade; a saída abaixo é a real.',
            `import secrets

TTL_OCIOSO = 30     # minutos sem atividade
TTL_ABSOLUTO = 120  # minutos desde o login
sessoes = {}

def login(usuario, agora):
    sid = secrets.token_hex(4)  # varia a cada execucao
    sessoes[sid] = {'usuario': usuario, 'criada': agora, 'ultima': agora}
    return sid

def checar(sid, agora):
    s = sessoes.get(sid)
    if s is None:
        return 'sem sessao'
    if agora - s['criada'] >= TTL_ABSOLUTO:
        del sessoes[sid]
        return 'expirada (limite absoluto)'
    if agora - s['ultima'] >= TTL_OCIOSO:
        del sessoes[sid]
        return 'expirada (ociosidade)'
    s['ultima'] = agora
    return 'ok: ' + s['usuario']

a = login('maria-demo', 0)
print(checar(a, 10))
print(checar(a, 50))
print(checar(a, 55))
b = login('joao-demo', 0)
for minuto in (25, 50, 75, 100, 119):
    print(minuto, checar(b, minuto))
print(120, checar(b, 120))
print("sessoes ativas:", len(sessoes))

# --- saída real (executado nesta máquina) ---
# ok: maria-demo
# expirada (ociosidade)
# sem sessao
# 25 ok: joao-demo
# 50 ok: joao-demo
# 75 ok: joao-demo
# 100 ok: joao-demo
# 119 ok: joao-demo
# 120 expirada (limite absoluto)
# sessoes ativas: 0`
          ),
          sl(
            'Lendo o resultado',
            'maria-demo acessou no minuto 10 (ok) e voltou no minuto 50: ficou 40 minutos parada, mais que os 30 permitidos, então a sessão expirou por ociosidade e foi apagada; no minuto 55 já não existia. joao-demo foi ativo a cada 25 minutos e nunca ficou ocioso, mas no minuto 120 (120 minutos desde o login) a sessão expirou pelo limite absoluto, mesmo ativo: o objetivo é limitar a vida de uma sessão eventualmente roubada. No fim não restam sessões ativas. Limitações: sem cookie, sem vínculo com o dispositivo, sem armazenamento persistente e sem MFA; um serviço real trata todos esses detalhes.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a forma correta de guardar a senha de um usuário no banco da aplicação?', 'c', [
          'Um hash rápido e sem sal, igual para quem usa a mesma senha, para facilitar a busca',
          'A senha em texto legível, protegida só por permissão no banco',
          'Um hash lento com sal por usuário, comparado com o hash da senha digitada no login',
          'A senha cifrada com uma chave reversível, para poder enviá-la se a pessoa esquecer'
        ], 'O hash lento com sal impede recuperar a senha original e dificulta ataques em massa, mesmo se o banco vazar. Cifra reversível permite recuperar a senha por quem tiver a chave, texto legível expõe tudo e hash sem sal revela quem repete senhas.'),
        mcq('q2', 'A senha de uma cliente vazou em um site de terceiros, onde ela usava a mesma senha. A aplicação exige MFA com aplicativo gerador de códigos. O que isso muda?', 'b', [
          'O MFA só protege depois que a sessão da cliente expira',
          'Quem tem só a senha não entra: falta o segundo fator',
          'Nada, pois a senha vazada já basta para entrar em qualquer conta com MFA',
          'O MFA troca a senha da cliente automaticamente sem avisar'
        ], 'O segundo fator é independente da senha, então o vazamento sozinho não dá acesso. O MFA não troca senhas e age no momento do login, não depois da expiração.'),
        mcq('q3', 'Um portal de funcionários precisa que, ao suspeitar de uma conta comprometida, o acesso seja derrubado imediatamente. Qual modelo facilita isso?', 'b', [
          'Cookie sem expiração, que o navegador guarda indefinidamente',
          'Sessão no servidor com identificador opaco: apagar a sessão revoga o acesso na próxima requisição',
          'Token autossuficiente válido por 30 dias, sem lista de revogação',
          'Senha única compartilhada, trocada uma vez por ano'
        ], 'Com estado no servidor, a revogação é imediata. Um token longo sem lista de revogação continua válido até vencer, e cookie eterno ou senha compartilhada ampliam o risco em vez de permitir controle por usuário.'),
        fill('q4', 'Complete a condição de expiração por ociosidade (minutos desde a última atividade).', `TTL_OCIOSO = 30
s = {'ultima': 10}
agora = 50
if agora - s['ultima'] >= ___:
    print('expirada')`, ['TTL_OCIOSO', '30'], 'A diferença entre agora e a última atividade (40) é comparada ao limite de ociosidade (30); como 40 >= 30, a sessão expira.'),
        mcq('q5', 'A aplicação aceita login por um provedor de identidade externo. Dois usuários diferentes do provedor usaram, em momentos distintos, o mesmo endereço de e-mail (um domínio foi reaproveitado). Como evitar misturar as contas?', 'c', [
          'Vincular só pelo e-mail, por ser mais fácil de ler no suporte',
          'Pedir ao usuário para digitar o e-mail de novo a cada acesso',
          'Vincular pelo identificador estável do provedor, não só pelo e-mail',
          'Guardar a senha do provedor no banco da aplicação para comparar a cada novo acesso'
        ], 'O identificador do provedor é único e estável; e-mails podem mudar ou ser reaproveitados. Redigitar não resolve a ambiguidade e a aplicação nem deve ver a senha do provedor, que é justamente o benefício da federação.'),
        mcq('q6', 'No formulário de "esqueci a senha", a tela informa "este e-mail não está cadastrado" quando o endereço não existe e "enviamos um link" quando existe. Qual é o problema?', 'd', [
          'A tela deveria exibir a senha atual quando o e-mail existe',
          'Não há problema: informar com precisão sempre ajuda a pessoa a se lembrar',
          'O problema é só estético, pois as duas mensagens são longas',
          'Revela quem tem conta; a resposta deveria ser a mesma'
        ], 'Respostas diferentes permitem listar contas válidas para ataques e golpes; uma mensagem neutra evita isso. Nunca se deve mostrar nem enviar a senha atual, e o problema não é de estética.'),
        mcq('q7', 'Uma loja virtual de camisetas planeja exigir, apenas para criar o login, nome completo, CPF, data de nascimento e endereço. Pela ideia de minimização de dados, qual é a melhor decisão?', 'a', [
          'Coletar só o necessário ao propósito do login e pedir o resto apenas quando uma etapa exigir',
          'Coletar tudo, mas guardar sem proteção para facilitar o acesso do time',
          'Coletar e vender os dados para parceiros, já que o cliente aceitou os termos',
          'Coletar tudo agora, pois dados extras podem ser úteis no futuro'
        ], 'Minimização significa limitar a coleta à finalidade declarada; quanto menos dados, menor o risco de vazamento. Guardar sem proteção e repassar sem base legal contrariam finalidade e segurança (visão geral, sem orientação jurídica).'),
        fill('q8', 'Complete o comando que remove a sessão expirada do dicionário de sessões.', `sessoes = {'abc': {'usuario': 'maria-demo'}}
sid = 'abc'
del sessoes[___]
print(len(sessoes))`, ['sid', '\'abc\'', '"abc"'], 'Apagar a entrada da sessão pelo identificador a invalida: a próxima requisição com esse identificador encontra "sem sessão".')
      ]
    },
    {
      id: 'cci-34-segredos-e-chaves',
      title: 'Segredos e chaves',
      goal: 'Entender cofre de segredos, rotação, referências em vez de valores e por que segredos nunca ficam em código, com uma varredura de segredos fictícios executada.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é um segredo',
            'Segredo é qualquer informação que dá acesso ou poder: senhas, chaves de acesso, tokens de API, certificados e chaves de criptografia. Quem tem o segredo age como o dono. O problema mais comum não é invasão sofisticada: é o segredo escrito em código, em arquivo de configuração versionado ou em imagem de contêiner, vazando por um repositório, um backup ou um log. Uma vez no histórico do repositório, ele continua lá mesmo depois de apagado do arquivo: o segredo vazado deve ser considerado comprometido e substituído. (Os exemplos deste curso usam apenas valores fictícios e marcadores.)'
          ),
          sl(
            'Cofre de segredos',
            'Um cofre de segredos é um serviço feito para guardar segredos de forma criptografada, com controle de acesso, registro de auditoria de quem leu o quê e versões. A aplicação não carrega o segredo no código: ela recebe uma permissão (por papel, não por chave fixa) e busca o valor no cofre quando precisa, ou o recebe injetado no ambiente de execução. Ganhos: um lugar único e protegido, acesso por identidade com privilégio mínimo, trilha de auditoria e a possibilidade de trocar o valor sem mudar o código.'
          ),
          sl(
            'Referência em vez de valor',
            'O princípio prático: no código e na configuração versionada, escreva uma referência ("loja/api-token"), não o valor. A referência não dá acesso a nada sozinha. O valor só existe no cofre e na memória da aplicação em execução. Cuidados: não imprimir segredos em logs ou mensagens de erro; não colocá-los em parâmetros de URL (que ficam em logs de acesso); não incluí-los em imagens de contêiner nem em arquivos que vão para o repositório; usar arquivos de exemplo com marcadores (<SEGREDO>) e ignorá-los no controle de versão quando contiverem valores reais.'
          ),
          sl(
            'Rotação',
            'Rotacionar é trocar o segredo periodicamente e sempre que houver suspeita de vazamento. Reduz a vida útil de um segredo vazado. Como fazer sem derrubar nada: gerar a nova versão, manter as duas ativas por um período de transição, migrar os clientes para a nova e só então revogar a antiga. Se o sistema aceita só um valor por vez, a troca causa indisponibilidade. O ideal é automatizar a rotação e preferir credenciais temporárias, que expiram por conta própria.'
          ),
          sl(
            'Varredura executada',
            'O código simula um verificador de segredos, como os usados em pipelines. Ele examina três arquivos fictícios com uma expressão regular que procura nomes como "password" ou "token" seguidos de um valor literal, ignora linhas que só fazem referência (ambiente ou cofre) e mascara o valor ao mostrar o achado, para o próprio relatório não vazar o segredo. Todos os valores são fictícios (marcador "<FICTICIO...>"). A segunda parte mostra uma rotação com duas versões ativas. Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Ferramentas reais detectam muitos formatos e usam mais heurísticas.',
            `import re

arquivos = {
    "app/config_ruim.py": 'DB_PASSWORD = "<FICTICIO-senha-do-banco-123>"\\nAPI_TOKEN = "<FICTICIO-token-abc123xyz>"\\nDEBUG = True\\n',
    "app/config_boa.py": 'import os\\nDB_PASSWORD = os.environ["DB_PASSWORD"]\\nAPI_TOKEN = cofre.obter("loja/api-token")\\n',
    "infra/exemplo.env": 'REGION=regiao-exemplo\\nCHAVE_DE_ACESSO=<FICTICIO-chave-0000>\\n',
}
padrao = re.compile(r'(password|senha|token|secret|chave)\\w*\\s*[=:]\\s*["\\']?(<FICTICIO[^"\\'\\n]*|[A-Za-z0-9_\\-]{8,})', re.I)

def mascarar(v):
    return v[:3] + "... (" + str(len(v)) + " caracteres)"

achados = 0
for nome, texto in arquivos.items():
    for n, linha in enumerate(texto.splitlines(), start=1):
        if "os.environ" in linha or "cofre.obter" in linha:
            continue            # referencia, nao valor
        m = padrao.search(linha)
        if m:
            achados += 1
            print(f"{nome}:{n} possivel segredo -> {mascarar(m.group(2))}")
print("total de achados:", achados)

# Rotacao com duas versoes ativas durante a transicao
versoes = {1: "ativa", 2: "ativa"}
print("durante a rotacao:", versoes)
versoes[1] = "revogada"
print("depois de migrar os clientes:", versoes)

# Saída real desta execução (Python 3, biblioteca padrão):
# app/config_ruim.py:1 possivel segredo -> <FI... (29 caracteres)
# app/config_ruim.py:2 possivel segredo -> <FI... (26 caracteres)
# infra/exemplo.env:2 possivel segredo -> <FI... (21 caracteres)
# total de achados: 3
# durante a rotacao: {1: 'ativa', 2: 'ativa'}
# depois de migrar os clientes: {1: 'revogada', 2: 'ativa'}`
          ),
          sl(
            'Lendo a saída e prevenção',
            'Foram encontrados 3 possíveis segredos: dois em "config_ruim.py" e um no arquivo ".env" de exemplo. "config_boa.py" não gerou achado, pois usa referências ("os.environ" e "cofre.obter"). Note que o relatório mostra só o início do valor e seu tamanho. Prevenção em camadas: varredura automática antes do commit e no pipeline; arquivos com valores reais fora do repositório; cofre e papéis; rotação; e, se um segredo vazar, revogue e troque imediatamente (apagar o commit não basta). Registre acessos ao cofre, sem registrar os valores.'
          )
        ]
      },
      questions: [
          mcq('q1', 'Uma pessoa percebe que uma chave de acesso foi enviada por engano a um repositório e a apaga em um novo commit. O que ainda é necessário fazer?', 'b', [
          'Esperar 24 horas, porque o repositório apaga o histórico automaticamente',
          'Revogar e substituir a chave, pois ela continua no histórico do repositório e deve ser considerada comprometida',
          'Trocar o nome do arquivo, mantendo o conteúdo e a chave',
          'Nada: apagar o arquivo no commit seguinte remove o segredo dos clones'
        ], 'O histórico preserva o segredo, e clones e backups podem já tê-lo copiado; a única resposta segura é revogar e trocar. Nenhuma das outras ações remove o risco.'),
          mcq('q2', 'Qual é a vantagem de uma aplicação buscar a senha do banco em um cofre de segredos em vez de tê-la no código?', 'a', [
          'O valor fica em um lugar protegido, com acesso por identidade, auditoria e possibilidade de troca sem alterar o código',
          'O cofre dispensa qualquer autenticação da aplicação',
          'O cofre torna a senha pública, o que facilita a conexão de novos serviços',
          'O cofre faz o banco aceitar qualquer senha, mesmo errada'
        ], 'O cofre centraliza proteção, controle de acesso e auditoria. Não torna a senha pública, não dispensa autenticação e não altera o comportamento do banco.'),
          mcq('q3', 'No exemplo, a varredura não gerou achado para "config_boa.py", que usa os.environ e cofre.obter. Por quê?', 'd', [
          'O verificador examina só arquivos terminados em ".env", ignorando os de código',
          'O verificador ignora qualquer linha que contenha a palavra "password"',
          'O arquivo está criptografado e o verificador não consegue lê-lo',
          'As linhas só trazem referências ao valor, não o valor'
        ], 'O verificador procura valores literais e ignora referências a ambiente e cofre. Ele examinou arquivos .py e .env, e o arquivo não está criptografado.'),
          fill('q4', 'Complete: ao mostrar um achado, o relatório deve ___ o valor, para o próprio relatório não vazar o segredo.', `print(f"... possivel segredo -> {___(m.group(2))}")   # esconde parte do valor`, ['mascarar'], 'Mascarar o valor evita que o relatório de varredura se torne uma nova fonte de vazamento.'),
          mcq('q5', 'Qual é a forma correta de rotacionar uma senha usada por dez serviços sem derrubá-los?', 'c', [
          'Revogar a antiga primeiro e criar a nova depois que os serviços falharem',
          'Manter a senha antiga indefinidamente e só adicionar a nova no cofre',
          'Criar a nova versão, manter as duas ativas na transição, migrar os serviços e então revogar a antiga',
          'Trocar a senha de uma vez no banco e reiniciar os serviços, torcendo para dar certo durante o horário comercial'
        ], 'A transição com duas versões ativas evita indisponibilidade. Trocar de uma vez ou revogar primeiro causa falhas; manter a antiga para sempre anula a rotação.'),
          mcq('q6', 'Uma equipe põe o token de API como parâmetro na URL de uma chamada. Qual é o risco?', 'a', [
          'URLs são registradas em logs de acesso e históricos, expondo o token a quem os ler',
          'Não há risco: parâmetros de URL são criptografados de ponta a ponta e não ficam registrados',
          'A URL fica mais longa, o que torna o servidor mais lento',
          'O token fica inválido no primeiro uso e a chamada seguinte falha'
        ], 'URLs aparecem em logs de servidores, proxies e navegadores; segredos devem ir em cabeçalhos ou corpo protegidos. Os demais efeitos citados não ocorrem.'),
          mcq('q7', 'Qual prática ajuda a evitar que segredos entrem no repositório em primeiro lugar?', 'd', [
          'Aumentar o tamanho do repositório para dificultar a busca',
          'Pedir às pessoas que lembrem de não colocar segredos no código, sem nenhuma verificação automática',
          'Guardar os segredos em comentários do código, que a compilação ignora',
          'Varredura automática antes do commit e no pipeline, com arquivos de exemplo que usam marcadores'
        ], 'Automação detecta e bloqueia o que a atenção humana deixa passar; marcadores evitam valores reais em exemplos. Comentários e tamanho do repositório não protegem nada.'),
          fill('q8', 'Complete: trocar um segredo periodicamente, reduzindo a vida útil de um possível vazamento, é a ___.', `versoes[1] = "revogada"   # fim da ___ do segredo`, ['rotação', 'rotacao'], 'Rotação é a troca periódica ou por suspeita de vazamento do segredo.')
      ]
    },
    {
      id: 'cci-35-seguranca-de-rede-em-camadas',
      title: 'Segurança de rede em camadas',
      goal: 'Entender defesa em profundidade com segurança na borda, na rede, na aplicação e nos dados, segmentação e um auditor de regras de firewall executado.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Defesa em profundidade',
            'Nenhum controle de segurança é perfeito: um firewall pode ter regra errada, uma senha pode vazar, uma biblioteca pode ter falha. A defesa em profundidade empilha camadas independentes, de modo que a falha de uma não exponha tudo. Quatro camadas são úteis para organizar: borda (o que entra pela internet), rede (como as partes se isolam), aplicação (quem pode fazer o quê) e dados (proteção do que importa). Regras de rede são só uma das camadas, e a responsabilidade por configurá-las na nuvem é do cliente (responsabilidade compartilhada).'
          ),
          sl(
            'Borda',
            'A borda é o ponto onde o tráfego de fora entra. Controles típicos: balanceador com TLS (criptografia em trânsito); firewall de aplicação web (filtra padrões comuns de abuso); proteção contra negação de serviço distribuída (DDoS); CDN; limitação de taxa no gateway; e expor apenas o necessário (por exemplo, a porta 443). Regra básica: tudo o que não precisa ser público não tem endereço público, e administração remota nunca fica aberta para a internet inteira; use acesso por VPN ou por serviço de acesso seguro.'
          ),
          sl(
            'Rede e segmentação',
            'Dentro da nuvem, a rede virtual é dividida em segmentos (sub-redes) com regras entre eles: grupos de segurança ou firewalls que dizem quem pode falar com quem, em qual porta. Segmentar limita o movimento lateral: se um atacante comprometer o servidor web, ele não alcança automaticamente o banco. Padrão: web aceita da internet só na 443; aplicação aceita só da camada web; banco aceita só da aplicação, em uma sub-rede privada sem rota para a internet. Prefira regras por origem específica (o segmento da aplicação), não "0.0.0.0/0" (qualquer lugar).'
          ),
          sl(
            'Aplicação e dados',
            'Mesmo com a rede certa, a aplicação precisa de autenticação, autorização com privilégio mínimo (lições anteriores), validação das entradas e dependências atualizadas. E os dados precisam de proteção própria: criptografia em repouso e em trânsito (inclusive entre camadas), chaves gerenciadas em cofre, backups isolados e logs sem dados pessoais. Se um firewall for mal configurado, a criptografia e a autorização ainda impedem que o dado seja lido: é a ideia da defesa em profundidade.'
          ),
          sl(
            'Configuração errada: a causa mais comum',
            'A maior parte dos incidentes em nuvem vem de configuração errada, e não de ataques sofisticados: banco com porta aberta para o mundo, administração remota exposta, regra "permitir tudo" criada para testar e esquecida. Portanto vale auditar regras de forma automática e contínua, e tratá-las como código revisado (veja os cursos de Infraestrutura como Código e de Redes). Princípio: negar por padrão e abrir só o necessário, com origem e porta específicas.'
          ),
          sl(
            'Auditor de regras executado',
            'O código define um conjunto de regras fictícias e um auditor simples. Ele usa o módulo "ipaddress": uma origem "0.0.0.0/0" tem comprimento de prefixo 0, ou seja, é a internet inteira. Se a porta é "*" e a origem é aberta, é crítico; se a porta é sensível (SSH 22, RDP 3389, bancos 5432/3306, cache 6379) e a origem é aberta, é alto; se a camada de dados tem origem aberta, também. As regras que não geraram achado são listadas ao final. Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Auditores reais verificam muito mais coisas.',
            `import ipaddress

SENSIVEIS = {22: "SSH", 3389: "RDP", 5432: "banco", 3306: "banco", 6379: "cache"}
regras = [
    {"nome": "web-https",   "camada": "borda", "origem": "0.0.0.0/0",   "porta": 443,  "acao": "permitir"},
    {"nome": "admin-ssh",   "camada": "app",   "origem": "0.0.0.0/0",   "porta": 22,   "acao": "permitir"},
    {"nome": "app-para-db", "camada": "dados", "origem": "10.0.2.0/24", "porta": 5432, "acao": "permitir"},
    {"nome": "db-aberto",   "camada": "dados", "origem": "0.0.0.0/0",   "porta": 5432, "acao": "permitir"},
    {"nome": "tudo",        "camada": "app",   "origem": "0.0.0.0/0",   "porta": "*",  "acao": "permitir"},
]

def auditar(regras):
    for r in regras:
        aberta = ipaddress.ip_network(r["origem"]).prefixlen == 0
        if r["porta"] == "*" and aberta:
            yield r["nome"], "CRITICO: todas as portas abertas para a internet"
        elif aberta and r["porta"] in SENSIVEIS:
            yield r["nome"], f"ALTO: porta {r['porta']} ({SENSIVEIS[r['porta']]}) aberta para a internet"
        elif r["camada"] == "dados" and aberta:
            yield r["nome"], "ALTO: camada de dados exposta"

achados = list(auditar(regras))
for nome, msg in achados:
    print(f"{nome:12s} {msg}")
print("regras sem achado:", [r["nome"] for r in regras if r["nome"] not in {n for n, _ in achados}])

# Saída real desta execução (Python 3, biblioteca padrão):
# admin-ssh    ALTO: porta 22 (SSH) aberta para a internet
# db-aberto    ALTO: porta 5432 (banco) aberta para a internet
# tudo         CRITICO: todas as portas abertas para a internet
# regras sem achado: ['web-https', 'app-para-db']`
          ),
          sl(
            'Lendo a saída e o que fazer',
            'Achados: "admin-ssh" (porta 22 aberta para a internet), "db-aberto" (porta 5432 aberta) e "tudo" (todas as portas). Sem achado: "web-https" (443 público é esperado numa borda web) e "app-para-db" (origem restrita ao segmento da aplicação). Correções: restringir o SSH a um endereço de administração ou a uma VPN; trocar a origem do banco por "10.0.2.0/24", como na regra correta; apagar a regra "tudo". Depois, registre a mudança e reaudite. Um achado crítico não deve esperar o próximo sprint.'
          )
        ]
      },
      questions: [
          mcq('q1', 'O que significa defesa em profundidade?', 'b', [
          'Esconder a arquitetura, em vez de aplicar controles em cada camada',
          'Usar camadas de proteção independentes, para que a falha de uma não exponha o sistema',
          'Proteger só os dados, pois as demais camadas são redundantes',
          'Concentrar a proteção em um único firewall, muito bem configurado e revisado com frequência'
        ], 'A ideia é empilhar controles independentes. Depender de um único ponto, ou proteger só uma camada, deixa tudo exposto quando ele falha; esconder a arquitetura não é controle.'),
          mcq('q2', 'Qual desenho de regras protege melhor o banco de uma aplicação em três camadas?', 'c', [
          'O banco aceitando conexões de qualquer origem, desde que usem a porta correta',
          'O banco aceitando conexões da faixa 10.0.0.0/8, que inclui as máquinas da empresa e de parceiros',
          'O banco em sub-rede privada que só aceita conexões do segmento da aplicação, na porta do banco',
          'O banco na sub-rede pública, com senha forte como única proteção'
        ], 'Origem restrita ao segmento da aplicação e sub-rede privada limitam o alcance. Qualquer origem, sub-rede pública ou uma faixa enorme ampliam o risco.'),
          mcq('q3', 'Na simulação, "admin-ssh" (porta 22, origem 0.0.0.0/0) foi sinalizada como achado alto. Qual é o problema?', 'b', [
          'O auditor considera qualquer regra de permitir um erro',
          'A administração remota ficou aberta para a internet inteira, exposta a tentativas automatizadas',
          'A porta 22 é exclusiva de bancos de dados e não deveria aparecer em regras da camada de aplicação',
          'A origem 0.0.0.0/0 representa só a rede interna da empresa'
        ], 'Origem 0.0.0.0/0 é a internet inteira, e SSH exposto é alvo constante de tentativas automatizadas. Prefira VPN ou endereços de administração. A 22 é SSH, e o auditor não condena toda regra de permitir (web-https passou).'),
          fill('q4', 'Complete com o prefixo que representa "a internet inteira" na origem de uma regra: 0.0.0.0/___.', `origem = "0.0.0.0/___"   # prefixo 0 = qualquer endereço`, ['0'], 'O prefixo /0 não fixa bits do endereço, então cobre todos os endereços IPv4.'),
          mcq('q5', 'A regra "web-https" (porta 443, origem 0.0.0.0/0) não gerou achado. Por quê?', 'd', [
          'A porta 443 não passa por firewall algum e por isso não precisa de regra',
          'A regra está na camada de dados, que o auditor ignora',
          'Toda regra que usa HTTPS é considerada segura, mesmo com origem aberta e sem verificação',
          'A borda web precisa receber tráfego público na porta 443, que é esperado, e a porta não está na lista de portas sensíveis'
        ], 'O auditor distingue a exposição esperada de uma borda web (443) da exposição de portas sensíveis. Ainda assim, a borda deve ter outros controles; não é por usar HTTPS que tudo está seguro.'),
          mcq('q6', 'Um firewall foi mal configurado e deixou o tráfego chegar ao banco. Qual camada ainda pode proteger o dado?', 'a', [
          'Autenticação e autorização no banco e criptografia dos dados em repouso e em trânsito',
          'A CDN, que fica na borda e filtra o acesso ao banco',
          'Nenhuma camada: se o firewall falhar, as outras proteções deixam de funcionar junto com ele',
          'O log de acesso, que impede por si só a leitura dos dados'
        ], 'Camadas independentes reduzem o dano de uma falha: sem credenciais válidas e sem a chave, o dado continua protegido. CDN e logs não impedem acesso ao banco.'),
          mcq('q7', 'Qual é a causa mais comum de exposição de dados na nuvem, segundo o que este módulo mostrou?', 'c', [
          'Excesso de criptografia, que confunde os sistemas e derruba os serviços',
          'Defeitos físicos nos servidores do provedor, que o cliente não controla',
          'Configuração errada, como portas abertas para o mundo e permissões amplas demais',
          'Falhas desconhecidas e sofisticadas, exploradas só por grupos muito avançados'
        ], 'Configurações incorretas sob responsabilidade do cliente são a origem típica dos incidentes. Auditoria automatizada e infraestrutura como código revisado ajudam. As outras opções não refletem a realidade comum.'),
          fill('q8', 'Complete: ao projetar regras de rede, o padrão é ___ tudo e abrir apenas o necessário, com origem e porta específicas.', `# regra de partida do firewall: ___ por padrão`, ['negar'], 'Negar por padrão e permitir só o necessário reduz a superfície de ataque.')
      ]
    },
    {
      id: 'cci-36-registros-metricas-e-rastros',
      title: 'Registros, métricas e rastros',
      goal: 'Entender os três pilares da observabilidade, correlacionar uma requisição entre serviços, controlar o custo da telemetria com amostragem e manter os registros livres de dados pessoais.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que observar um sistema na nuvem',
            'Uma aplicação em nuvem costuma ser feita de vários serviços: balanceador, aplicação, fila, banco, cache. Quando algo dá errado, o problema pode estar em qualquer um deles, e você não consegue abrir a máquina e olhar, porque as instâncias nascem e morrem sozinhas. Observabilidade é a capacidade de entender o que acontece por dentro do sistema a partir do que ele emite para fora. Esse material emitido se chama telemetria. Sem ela, o jeito de descobrir um problema é o cliente reclamar.'
          ),
          sl(
            'Os três pilares',
            'Registros (logs) são eventos isolados, com hora e campos: «pagamento falhou para o pedido 42». Métricas são números agregados ao longo do tempo: requisições por segundo, taxa de erro, latência. Rastros (traces) mostram o caminho de UMA requisição por vários serviços; cada pedaço do caminho, com início e duração, se chama trecho (span). Regra prática: a métrica avisa QUE algo está errado, o rastro mostra ONDE o tempo ou o erro está, e o registro explica POR QUÊ. Erro comum: usar só registros e tentar calcular tudo a partir deles, o que é lento e caro.'
          ),
          sl(
            'Correlação por identificador de requisição',
            'Como juntar o que cada serviço registrou sobre a MESMA requisição? Quem recebe o pedido primeiro (o gateway ou o balanceador) gera um identificador único, por exemplo req-002, e o repassa em um cabeçalho a cada chamada seguinte. Cada serviço grava esse identificador em todos os seus registros e trechos. Depois, filtrar por req-002 reúne a história completa. Erro comum: um serviço novo esquecer de repassar o cabeçalho; a partir dele o rastro se quebra em pedaços que ninguém consegue ligar.'
          ),
          sl(
            'Simulação: uma requisição lenta e com erro',
            'O código abaixo (simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo) atende 8 requisições fictícias. Para cada uma, sorteia o tempo de dois serviços (semente fixa, então a saída é sempre a mesma), grava dois trechos, dois registros e atualiza um contador (métrica). Depois acha a requisição mais lenta, mostra seus registros e trechos pelo identificador, e decide quais rastros guardar: sempre os com erro e 25% dos demais, escolhidos por um valor derivado do identificador (hash), para que a decisão seja a mesma em qualquer serviço. Note que o registro guarda cli-2, um código sem significado fora do sistema, e não o nome ou o e-mail da pessoa.',
            `import random
import hashlib

random.seed(7)
logs, spans, contadores, com_erro = [], [], {"ok": 0, "erro": 0}, set()

def atender(n):
    rid = f"req-{n:03d}"
    t_pedido = random.randint(20, 60)
    t_pagto = random.randint(30, 400)
    erro = t_pagto > 350
    spans.append((rid, "pedidos", 0, t_pedido + t_pagto))
    spans.append((rid, "pagamento", t_pedido, t_pagto))
    logs.append({"req": rid, "servico": "pedidos", "msg": "pedido recebido", "cliente": f"cli-{n % 3}"})
    logs.append({"req": rid, "servico": "pagamento", "msg": "falha no pagamento" if erro else "pagamento aprovado"})
    contadores["erro" if erro else "ok"] += 1
    if erro:
        com_erro.add(rid)

for n in range(1, 9):
    atender(n)

print("metricas:", contadores)
lento = max((s for s in spans if s[1] == "pedidos"), key=lambda s: s[3])
print("requisicao mais lenta:", lento[0], lento[3], "ms")
print("registros dessa requisicao:")
for l in logs:
    if l["req"] == lento[0]:
        print("  ", l)
print("trechos (spans) dessa requisicao:")
for s in spans:
    if s[0] == lento[0]:
        print("  ", s[1], "comeca em", s[2], "ms e dura", s[3], "ms")

def guardar(rid, taxa=0.25):
    if rid in com_erro:
        return True
    h = int(hashlib.sha256(rid.encode()).hexdigest(), 16) % 100
    return h < taxa * 100

todos = sorted({s[0] for s in spans})
print("rastros guardados:", [r for r in todos if guardar(r)])

# Saída real desta execução:
# metricas: {'ok': 7, 'erro': 1}
# requisicao mais lenta: req-002 408 ms
# registros dessa requisicao:
#    {'req': 'req-002', 'servico': 'pedidos', 'msg': 'pedido recebido', 'cliente': 'cli-2'}
#    {'req': 'req-002', 'servico': 'pagamento', 'msg': 'falha no pagamento'}
# trechos (spans) dessa requisicao:
#    pedidos comeca em 0 ms e dura 408 ms
#    pagamento comeca em 45 ms e dura 363 ms
# rastros guardados: ['req-002', 'req-007']`
          ),
          sl(
            'Amostragem e custo da telemetria',
            'Telemetria tem preço: ocupa rede, processamento e armazenamento, e o volume cresce com o número de requisições e com o nível de detalhe. Guardar todos os rastros de um serviço movimentado pode custar mais do que o próprio serviço. Amostragem é guardar só uma fração. Uma política sensata guarda SEMPRE os rastros com erro ou muito lentos, que são os que você vai querer investigar, e uma fração pequena dos normais. Métricas agregadas são baratas e podem ser guardadas por muito tempo; registros muito detalhados são caros e merecem retenção curta. Defina retenção por tipo de dado, não um prazo único para tudo.'
          ),
          sl(
            'Registros sem dados pessoais',
            'Registros costumam ser lidos por muita gente e guardados por muito tempo, então são um lugar comum de vazamento. Pela LGPD, vale a ideia de minimização: grave só o necessário. Não grave senhas, tokens, chaves, números de documento, e-mails completos nem o corpo inteiro das requisições. Use identificadores internos (cli-2) em vez de nomes, restrinja quem lê os registros e defina prazo de retenção. Ressalva: um identificador interno ainda pode ser dado pessoal se alguém conseguir ligá-lo a uma pessoa, e este curso não substitui orientação jurídica. Erro comum: ligar o registro do corpo completo «só para depurar» e esquecer ligado em produção.',
            `# ilustrativo: o que NÃO gravar e a correção
registrar("login", corpo_da_requisicao)          # inseguro: pode conter senha e e-mail
registrar("login", usuario="cli-2", resultado="falha")   # correto: só o necessário`
          )
        ]
      },
      questions: [
        mcq('q1', 'Um painel de métricas mostra que a taxa de erro do pedido subiu. Você quer saber em qual serviço da cadeia a requisição perdeu tempo. Qual pilar responde melhor a essa pergunta?', 'd', [
          'As métricas, porque já mostram a taxa de erro de cada serviço da cadeia',
          'Os registros de acesso do balanceador, que guardam o horário de entrada de cada pedido',
          'A amostragem, porque ela escolhe automaticamente o serviço culpado pelo atraso',
          'Os rastros, porque mostram cada trecho da requisição com sua duração em cada serviço'
        ], 'Rastros decompõem o caminho de uma requisição em trechos com duração, apontando ONDE está o tempo. A métrica avisa que há problema, mas não localiza o trecho; o registro do balanceador só vê a entrada; amostragem é uma política de custo, não um diagnóstico.'),
        mcq('q2', 'Para que serve gerar um identificador de requisição na entrada e repassá-lo a todos os serviços?', 'a', [
          'Para juntar registros e trechos de serviços diferentes que são da mesma requisição',
          'Para impedir que a mesma pessoa envie duas requisições seguidas ao sistema',
          'Para criptografar a comunicação entre os serviços sem precisar de certificados',
          'Para reduzir o volume de registros gravados, já que cada serviço grava menos linhas'
        ], 'O identificador é a chave de correlação: filtrando por ele se reconstrói a história completa. Não limita requisições, não criptografa nada e não reduz volume (ele até acrescenta um campo).'),
        mcq('q3', 'Um serviço movimentado gera muitos rastros e a conta de telemetria disparou. Qual política reduz o custo sem perder o que mais importa na investigação?', 'c', [
          'Guardar só os rastros das primeiras horas de cada dia e descartar o restante do tráfego',
          'Desligar a coleta de métricas e manter os rastros por retenção longa',
          'Guardar todos os rastros com erro ou lentos e apenas uma fração dos demais',
          'Guardar um rastro a cada mil requisições, sem olhar o resultado dele, para manter a regra simples'
        ], 'Os rastros com erro ou lentidão são os que se investigam, então são mantidos; os normais podem ser amostrados. Guardar só o começo do dia cria pontos cegos, métricas são baratas e valiosas, e amostrar sem olhar o resultado pode descartar justamente os casos raros e ruins.'),
        fill('q4', 'Complete: qual pilar mostra o caminho de uma única requisição por vários serviços?', `pilar = "___"   # caminho de uma requisição, dividido em trechos com duração`, ['rastros', 'rastro', 'traces', 'trace'], 'Rastros (traces) representam o caminho de uma requisição; métricas são números agregados e registros são eventos isolados.'),
        mcq('q5', 'Qual das linhas abaixo é a mais adequada para gravar em um registro de produção?', 'b', [
          'login falhou, corpo={"email":"usuario@example.com","senha":"<SENHA>"}',
          'pedido aprovado, cliente=cli-2, req=req-007',
          'token de acesso recebido: <TOKEN-DE-ACESSO> para o usuário',
          'pedido aprovado para Maria Silva, documento 000.000.000-00, endereço completo'
        ], 'Um identificador interno e o identificador da requisição bastam para investigar. Senhas, tokens, documentos, e-mails e endereços não devem ir para registros: muita gente lê e eles ficam guardados por muito tempo.'),
        mcq('q6', 'Depois de ligar o nível mais detalhado de registros em produção, a conta de armazenamento de telemetria triplicou. Qual é a ação mais adequada?', 'd', [
          'Aumentar o prazo de retenção, para que o custo seja diluído em mais tempo',
          'Trocar os registros por rastros completos de 100% das requisições',
          'Apagar as métricas antigas, porque o que cresceu foi o volume de registros detalhados',
          'Voltar ao nível normal, manter retenção curta para registros detalhados e usar métricas para o acompanhamento contínuo'
        ], 'O volume de registros detalhados é o que cresce; o remédio é reduzir o nível e a retenção, deixando o acompanhamento diário nas métricas, que são baratas. Reter por mais tempo aumenta o custo, rastros completos custam ainda mais e apagar métricas não ataca a causa.'),
        mcq('q7', 'Você precisa acompanhar a taxa de erro por minuto nos últimos 30 dias com o menor custo possível. O que é mais adequado?', 'b', [
          'Os registros brutos de cada requisição, contados quando o painel for aberto',
          'Uma métrica agregada, que guarda poucos números por minuto',
          'Rastros completos de cada requisição, consultados um a um',
          'Um alerta por e-mail a cada erro individual que ocorrer'
        ], 'Métrica agregada guarda poucos números por minuto e responde rápido, por muito tempo. Contar registros ou rastros de tudo é lento e caro, e um e-mail por erro é ruído, não um acompanhamento de tendência.'),
        fill('q8', 'Complete: qual dado de acesso do usuário não deve ser gravado nos registros?', `# não gravar a ___ do usuário nos registros`, ['senha', 'senhas'], 'Senhas (e também tokens e chaves) não devem aparecer em registros: quem lê o log passaria a poder se passar pelo usuário.')
      ]
    },
    {
      id: 'cci-37-slos-alertas-e-incidentes',
      title: 'SLOs, alertas e incidentes',
      goal: 'Definir indicadores e objetivos de nível de serviço, calcular o orçamento de erros e a taxa de queima, escrever alertas úteis em vez de ruído e conduzir incidentes sem culpa.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'SLI: medir o que o usuário sente',
            'Um indicador de nível de serviço (SLI) é uma medida de como o serviço está se comportando do ponto de vista de quem o usa. Exemplos: a proporção de requisições que terminam com sucesso, ou a proporção que responde em menos de 300 ms. Repare que é uma PROPORÇÃO de eventos bons sobre o total. Erro comum: escolher como indicador algo interno, como o uso de CPU; o usuário não sente a CPU, sente a página lenta ou com erro.'
          ),
          sl(
            'SLO: a meta, e o SLA',
            'Um objetivo de nível de serviço (SLO) é a meta para um SLI em uma janela de tempo, por exemplo «99,9% das requisições com sucesso em 30 dias». Um acordo de nível de serviço (SLA) é o contrato com o cliente, com consequências como créditos; o SLO interno costuma ser mais rígido que o SLA, para dar folga antes de descumprir o contrato (veja o curso de Modelos de Nuvem para o SLA do ponto de vista de quem contrata). Não faz sentido mirar 100%: cada nove a mais custa mais e deixa menos espaço para mudar o sistema.'
          ),
          sl(
            'Orçamento de erros',
            'O orçamento de erros é o quanto de falha o SLO permite: 1 menos o SLO. Com meta de 99,9% e 10 milhões de requisições no mês, são 10.000 requisições ruins. Isso transforma confiabilidade em uma decisão de gestão: enquanto há orçamento, a equipe pode lançar novidades e aceitar algum risco; quando o orçamento acaba, as mudanças arriscadas são pausadas e o trabalho vai para estabilidade. A taxa de queima mede a velocidade do gasto: taxa 1 gasta o orçamento exatamente no fim da janela; taxa 14 o gasta em um décimo-quarto do tempo.'
          ),
          sl(
            'Cálculo executado',
            'O código abaixo calcula o orçamento para 10 milhões de requisições, o equivalente em minutos de indisponibilidade total, o consumo por três incidentes fictícios e a taxa de queima de três horas diferentes, cada uma com 50.000 requisições. A taxa de queima é a taxa de falhas observada dividida pela taxa de falhas permitida (1 menos o SLO). Os números são determinísticos, então a saída abaixo é a mesma em toda execução.',
            `slo = 0.999
total = 10_000_000
orcamento = int(total * (1 - slo))
minutos_mes = 30 * 24 * 60
print("orcamento de erros:", orcamento, "requisicoes ruins em", total)
print("equivalente em indisponibilidade total:", round(minutos_mes * (1 - slo), 1), "min por mes")

incidentes = [("falha de deploy", 3200), ("dependencia lenta", 2100), ("pico inesperado", 1500)]
gasto = 0
for nome, falhas in incidentes:
    gasto += falhas
    print(f"{nome}: {falhas} falhas | gasto acumulado {gasto/orcamento:.0%} do orcamento")
print("restante:", orcamento - gasto, "falhas")

def taxa_queima(falhas, requisicoes):
    return (falhas / requisicoes) / (1 - slo)

# janela de 1 hora com 50000 requisicoes
for falhas in (30, 250, 700):
    q = taxa_queima(falhas, 50_000)
    horas = 720 / q
    print(f"{falhas} falhas em 50000 requisicoes: queima {q:.1f}x -> orcamento do mes acaba em {horas:.0f} h")

# Saída real desta execução:
# orcamento de erros: 10000 requisicoes ruins em 10000000
# equivalente em indisponibilidade total: 43.2 min por mes
# falha de deploy: 3200 falhas | gasto acumulado 32% do orcamento
# dependencia lenta: 2100 falhas | gasto acumulado 53% do orcamento
# pico inesperado: 1500 falhas | gasto acumulado 68% do orcamento
# restante: 3200 falhas
# 30 falhas em 50000 requisicoes: queima 0.6x -> orcamento do mes acaba em 1200 h
# 250 falhas em 50000 requisicoes: queima 5.0x -> orcamento do mes acaba em 144 h
# 700 falhas em 50000 requisicoes: queima 14.0x -> orcamento do mes acaba em 51 h`
          ),
          sl(
            'Alertas úteis x ruído',
            'Um alerta existe para chamar uma pessoa para AGIR. Alerta útil: descreve um sintoma que o usuário sente (queima rápida do orçamento de erros), é acionável e tem dono e um roteiro de ação (runbook). Ruído: alertar para cada pico de CPU ou cada erro isolado; a equipe aprende a ignorar e perde o alerta importante (fadiga de alertas). Uma boa combinação usa duas faixas: queima rápida acorda alguém na hora; queima lenta abre um chamado para o horário comercial. Revise os alertas que dispararam sem ação e apague ou ajuste.'
          ),
          sl(
            'Resposta a incidentes sem culpa',
            'Incidente é um evento que degrada o serviço além do aceitável. Durante ele: defina papéis (quem comanda, quem opera, quem comunica), mitigue primeiro (reverter a última mudança, desviar tráfego) e investigue a causa depois. Ao final, faça uma revisão sem culpa: a pergunta é «que falha do sistema ou do processo permitiu isso?», não «quem errou?». Quando as pessoas temem punição, escondem informações e os problemas se repetem. Registre a linha do tempo e as ações corretivas com dono e prazo, e mantenha dados pessoais fora do texto da revisão.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é o melhor exemplo de indicador de nível de serviço (SLI) para uma loja virtual?', 'd', [
          'O uso médio de CPU das instâncias de aplicação',
          'A quantidade de instâncias em execução na região',
          'O número de alertas disparados pela equipe no mês',
          'A proporção de pedidos concluídos sem erro em relação ao total de tentativas'
        ], 'O SLI deve refletir a experiência do usuário como proporção de eventos bons: pedidos concluídos sem erro. CPU, quantidade de instâncias e número de alertas são medidas internas que o usuário não sente diretamente.'),
        mcq('q2', 'Um serviço tem SLO de 99,9% de sucesso e recebeu 2.000.000 de requisições no mês. Qual é o orçamento de erros em requisições ruins?', 'a', [
          '2.000',
          '200',
          '20.000',
          '1.998.000'
        ], 'O orçamento é (1 − 0,999) × 2.000.000 = 2.000. 200 seria o de 99,99%; 20.000 o de 99%; 1.998.000 é o número de requisições boas esperadas, não de ruins.'),
        mcq('q3', 'A equipe já gastou todo o orçamento de erros do mês e há uma nova funcionalidade arriscada pronta. O que a abordagem de orçamento de erros recomenda?', 'a', [
          'Pausar mudanças arriscadas e priorizar o trabalho de estabilidade até recuperar margem',
          'Lançar mesmo assim, já que o orçamento do mês seguinte será maior',
          'Aumentar o SLO para 100% e continuar lançando com mais cuidado',
          'Apagar as métricas do mês para recomeçar a contagem do zero'
        ], 'O orçamento esgotado indica que o risco aceito já foi usado; a resposta é reduzir mudanças arriscadas e investir em estabilidade. Contar com o mês seguinte, mirar 100% ou apagar métricas não resolvem nada e escondem o problema.'),
        fill('q4', 'Complete: com SLO de 99,9% (taxa de falhas permitida de 0,001), 250 falhas em 50.000 requisições dão taxa de queima de ___.', `taxa_queima = (250 / 50000) / (1 - 0.999)
print(taxa_queima)   # ___`, ['5', '5.0', '5,0', '5x'], '250/50000 = 0,005; dividido por 0,001, dá 5. O orçamento está sendo gasto cinco vezes mais rápido que o ritmo que o faria durar a janela inteira.'),
        mcq('q5', 'Qual alerta é o mais útil para acordar alguém de madrugada?', 'c', [
          'CPU de uma instância acima de 80% por trinta segundos',
          'Um único erro 500 registrado em qualquer serviço',
          'Queima rápida do orçamento de erros',
          'Disco com 60% de uso em uma máquina de testes'
        ], 'A queima rápida do orçamento indica que usuários estão sendo afetados agora e exige ação. Picos curtos de CPU, erros isolados e disco de teste a 60% geram ruído que a equipe aprende a ignorar.'),
        mcq('q6', 'Durante um incidente, a última implantação é a suspeita mais provável. Qual é a primeira atitude mais adequada?', 'b', [
          'Ler os registros do mês inteiro para achar a causa exata antes de qualquer ação',
          'Reverter a implantação para restabelecer o serviço e investigar a causa depois',
          'Esperar a próxima janela de manutenção, para não mudar nada em produção',
          'Pedir a quem fez a implantação que explique por escrito o que fez de errado'
        ], 'Mitigar primeiro reduz o impacto no usuário; a causa raiz se investiga com calma depois. Investigar tudo antes prolonga a indisponibilidade, esperar a janela também, e buscar culpado atrapalha a colaboração.'),
        mcq('q7', 'Qual pergunta resume bem uma revisão de incidente sem culpa?', 'b', [
          'Qual pessoa da equipe deve ser responsabilizada pelo erro desta vez?',
          'Que falha do sistema ou do processo permitiu isso?',
          'Quantos minutos o serviço ficou fora, sem analisar o motivo do problema?',
          'Como garantir que o incidente fique fora de qualquer relatório externo?'
        ], 'O foco é aprender e corrigir o sistema, criando ações com dono e prazo. Procurar culpado faz as pessoas esconderem fatos, medir só minutos não leva à correção e esconder o incidente impede o aprendizado.'),
        fill('q8', 'Complete: um alerta deve apontar para uma ação clara; o documento com os passos de resposta se chama ___ (em inglês, run...).', `# alerta -> dono -> ___ (roteiro de resposta com os passos)`, ['runbook', 'runbooks'], 'O runbook é o roteiro com os passos de diagnóstico e mitigação associados a um alerta, para que quem for chamado saiba o que fazer.')
      ]
    },
    {
      id: 'cci-38-entrega-continua-e-implantacao-gradual',
      title: 'Entrega contínua e implantação gradual',
      goal: 'Entender o pipeline de entrega, os testes automáticos, o canário e o azul/verde, e a reversão rápida, vendo um canário que reverte sozinho em uma simulação executada.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O problema: mudar sem quebrar',
            'A maior parte das indisponibilidades começa por uma mudança: uma nova versão, uma configuração alterada. Entrega contínua é a prática de manter o software sempre pronto para ir a produção, com um caminho automatizado e repetível entre o código e o usuário. Esse caminho se chama pipeline. A ideia não é mudar com mais pressa, é mudar em passos pequenos e frequentes, que são mais fáceis de entender e de desfazer do que grandes pacotes raros.'
          ),
          sl(
            'O pipeline e seus portões',
            'Um pipeline típico tem etapas em sequência: compilar e testar o código (testes unitários), montar o pacote ou a imagem, rodar testes de integração em um ambiente parecido com produção, implantar. Cada etapa é um portão: se falha, a mudança para ali. Segurança faz parte do pipeline: credenciais temporárias e segredos vindos de um cofre (nunca escritos no repositório), revisão por outra pessoa antes de entrar, e verificação do que está sendo empacotado. Erro comum: confiar tanto nos testes que não se observa produção; testes cobrem o que você previu, produção mostra o resto.'
          ),
          sl(
            'Implantação canário',
            'No canário, a versão nova recebe primeiro uma fatia pequena do tráfego (5%, por exemplo), enquanto o resto continua na versão antiga. Se as métricas ficam saudáveis, a fatia cresce por etapas; se passam de um limite, o tráfego volta à versão antiga automaticamente. O nome vem do canário que alertava os mineiros sobre gás. A fatia inicial precisa ser grande o bastante para ter amostras: com poucas requisições, uma versão boa pode parecer ruim ou uma ruim parecer boa por acaso.'
          ),
          sl(
            'Azul/verde e reversão',
            'No azul/verde há dois ambientes completos: o azul recebe os usuários (versão atual) enquanto o verde é preparado com a versão nova. Quando o verde está pronto, a rota troca de uma vez; se algo der errado, volta-se ao azul, que continua intacto. Custa mais, porque duplica a capacidade durante a troca, mas a reversão é imediata. Cuidado com o banco de dados: ele é compartilhado, então mudanças de estrutura devem funcionar com as DUAS versões ao mesmo tempo (primeiro adicionar, depois migrar, só no final remover), senão a volta ao azul quebra.'
          ),
          sl(
            'Simulação: pipeline, canário e azul/verde',
            'O código abaixo (simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo) passa duas versões, v2 (com um defeito que causa 9% de erros) e v3 (1%), por um pipeline em que todos os testes passam, e depois pelo canário com etapas de 5%, 25%, 50% e 100%, limite de 4% de erros e 2.000 requisições de referência. Os sorteios usam semente fixa, então a saída é a mesma em cada execução. O defeito de v2 passou nos testes, mas o canário o detectou na primeira etapa e reverteu, afetando poucos usuários. No final, o trecho azul/verde mostra a troca de rota e a volta.',
            `import random

random.seed(11)
TAXA_REAL = {"v1": 0.01, "v2": 0.09, "v3": 0.01}

def pipeline(versao, testes_ok=True):
    etapas = [("testes unitarios", True), ("build da imagem", True), ("testes de integracao", testes_ok)]
    for nome, ok in etapas:
        print(f"  {nome}: {'ok' if ok else 'FALHOU'}")
        if not ok:
            return False
    return True

def canario(nova, antiga="v1", etapas=(5, 25, 50, 100), limite=0.04, n=2000):
    for pct in etapas:
        qtd = int(n * pct / 100)
        erros = sum(random.random() < TAXA_REAL[nova] for _ in range(qtd))
        taxa = erros / qtd
        print(f"  {pct:3d}% do trafego em {nova}: {erros}/{qtd} erros ({taxa:.1%})")
        if taxa > limite:
            print(f"  limite {limite:.0%} excedido -> reversao para {antiga}")
            return antiga
    return nova

for versao in ("v2", "v3"):
    print("versao", versao)
    if pipeline(versao):
        ativa = canario(versao)
        print("  versao em producao:", ativa)

print("azul/verde:")
ambientes = {"azul": "v1", "verde": "v3"}
ativo = "azul"
print("  ativo:", ativo, ambientes[ativo])
ativo = "verde"
print("  troca de rota -> ativo:", ativo, ambientes[ativo])
ativo = "azul"
print("  problema detectado, volta a rota -> ativo:", ativo, ambientes[ativo])

# Saída real desta execução:
# versao v2
#   testes unitarios: ok
#   build da imagem: ok
#   testes de integracao: ok
#     5% do trafego em v2: 10/100 erros (10.0%)
#   limite 4% excedido -> reversao para v1
#   versao em producao: v1
# versao v3
#   testes unitarios: ok
#   build da imagem: ok
#   testes de integracao: ok
#     5% do trafego em v3: 0/100 erros (0.0%)
#    25% do trafego em v3: 0/500 erros (0.0%)
#    50% do trafego em v3: 4/1000 erros (0.4%)
#   100% do trafego em v3: 16/2000 erros (0.8%)
#   versao em producao: v3
# azul/verde:
#   ativo: azul v1
#   troca de rota -> ativo: verde v3
#   problema detectado, volta a rota -> ativo: azul v1`
          ),
          sl(
            'Boas práticas e armadilhas',
            'Defina antes quais métricas decidem a promoção (taxa de erro, latência) e os limites; automatize a reversão. Separe implantar de liberar: uma funcionalidade pode estar no ar, mas desligada por um interruptor (feature flag), e ser ligada aos poucos. Mantenha ambientes parecidos com produção. Registre quem aprovou e o que mudou, sem dados pessoais. Armadilhas: pular o ambiente de teste «só desta vez», canário sem métricas que o julguem, e migração de banco que impede a reversão. Veja o curso de Infraestrutura como Código para versionar também a infraestrutura.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a vantagem principal de mudanças pequenas e frequentes em relação a grandes pacotes raros?', 'a', [
          'Cada mudança é mais fácil de testar, entender e desfazer se algo falha',
          'O pipeline deixa de precisar de testes automáticos porque o risco é pequeno',
          'A quantidade total de código a revisar cai pela metade em todos os projetos',
          'Produção passa a ser idêntica ao ambiente de testes, sem diferenças'
        ], 'Mudanças pequenas têm poucas causas possíveis e reversão simples. Elas não eliminam os testes, não reduzem automaticamente o código total e não tornam produção idêntica ao teste.'),
        mcq('q2', 'Em um canário, o limite de erros é 4% e a versão nova mostra 10% de erros com 5% do tráfego. O que o mecanismo deve fazer?', 'c', [
          'Aumentar o tráfego para 25% para coletar mais dados antes de decidir',
          'Ignorar o resultado, porque os testes de integração já passaram',
          'Devolver o tráfego à versão antiga e interromper a promoção',
          'Trocar o limite para 10% e continuar a promoção normalmente'
        ], 'O canário existe para limitar o dano: ao exceder o limite, reverte. Aumentar o tráfego expõe mais usuários ao defeito, testes verdes não anulam o sinal de produção, e mudar o limite para passar derrota a finalidade da verificação.'),
        mcq('q3', 'Qual é o principal custo do azul/verde em comparação com o canário?', 'b', [
          'Perder a possibilidade de voltar à versão anterior depois da troca',
          'Manter dois ambientes completos durante a troca',
          'Obrigar todos os usuários a se autenticarem de novo a cada troca',
          'Impedir o uso de testes automáticos antes da troca de rota'
        ], 'No azul/verde o ambiente antigo fica intacto, o que permite voltar na hora, e o custo é manter duas capacidades. A reversão é um ponto forte, e a autenticação e os testes não são afetados pela técnica.'),
        fill('q4', 'Complete: para decidir se promove ou reverte um canário, o limite de erros é comparado à ___ de erros observada.', `taxa = erros / total
if taxa > limite:
    # a ___ de erros passou do limite: reverter`, ['taxa'], 'A decisão compara a taxa de erros (erros sobre o total) ao limite definido antes da implantação.'),
        mcq('q5', 'Um canário com apenas 30 requisições na primeira etapa reprovou uma versão boa (1/30 = 3,3% de erro, com limite de 3%). Qual é a melhor correção?', 'a', [
          'Aumentar o tamanho da amostra da etapa ou a duração dela, para que a taxa seja estatisticamente confiável',
          'Remover o canário e implantar direto para 100% do tráfego',
          'Reduzir o limite para 1%, para ser ainda mais rigoroso com as versões novas',
          'Executar os testes de integração duas vezes antes de cada canário'
        ], 'Com amostra muito pequena, o acaso pesa demais: uma etapa maior ou mais longa dá taxas confiáveis. Tirar o canário perde a proteção, um limite mais apertado piora os falsos alarmes e repetir testes não muda a amostra de produção.'),
        mcq('q6', 'A versão nova exige remover uma coluna do banco de dados. Para permitir a volta ao ambiente azul se algo der errado, qual é a sequência mais segura?', 'd', [
          'Remover a coluna antiga antes da troca para que o verde já nasça limpo',
          'Criar um banco separado só para o ambiente verde e apagar o azul',
          'Fazer a remoção durante a troca de rota, para economizar uma etapa',
          'Adicionar o novo campo, migrar os dados, implantar a versão nova e remover a coluna antiga só depois de estável'
        ], 'O banco é compartilhado; enquanto a versão antiga puder voltar, a estrutura precisa servir às duas. Remover antes ou durante a troca quebraria o azul, e apagar o azul elimina a reversão.'),
        mcq('q7', 'Qual prática reduz o risco de segredos vazarem a partir do pipeline?', 'd', [
          'Gravar as chaves em variáveis dentro do arquivo do pipeline versionado no repositório',
          'Compartilhar uma única credencial permanente entre os pipelines da empresa',
          'Incluir as chaves na imagem do contêiner para que a aplicação já as encontre',
          'Buscar os segredos em um cofre durante a execução, usando credenciais temporárias'
        ], 'Cofre e credenciais temporárias limitam o que um vazamento permite. Segredos em arquivo versionado, credencial permanente compartilhada ou chaves dentro da imagem ficam expostos a quem lê o repositório ou a imagem.'),
        fill('q8', 'Complete: uma funcionalidade pode estar no ar, mas desligada, e ser liberada aos poucos por um ___ de funcionalidade (feature flag).', `if flag_ligada("novo-checkout", usuario="cli-2"):
    # o ___ de funcionalidade decide se este usuário vê a novidade`, ['interruptor', 'interruptores'], 'O interruptor de funcionalidade separa implantar de liberar: o código vai a produção desligado e é ligado aos poucos.')
      ]
    },
    {
      id: 'cci-39-infraestrutura-como-codigo-visao',
      title: 'Infraestrutura como código: a visão da arquitetura',
      goal: 'Entender por que declarar a infraestrutura em arquivos melhora repetibilidade, revisão e segurança, e ver na prática como um mesmo modelo gera ambientes que diferem só no que deveria.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O problema dos cliques manuais',
            'Imagine montar um ambiente de produção clicando no console do provedor: rede, máquinas, banco, permissões. Funciona uma vez. Meses depois ninguém lembra exatamente o que foi feito, o ambiente de testes ficou diferente do de produção e uma alteração manual de emergência nunca foi anotada. Essa diferença acumulada entre o que se acha que existe e o que realmente existe se chama deriva. Reconstruir o ambiente depois de um desastre, ou criar um novo para outro cliente, vira um trabalho lento e propenso a erro.'
          ),
          sl(
            'Declarar em vez de clicar',
            'Infraestrutura como código (IaC) é descrever a infraestrutura em arquivos de texto, que uma ferramenta lê e aplica. No estilo declarativo, você escreve o ESTADO DESEJADO («2 réplicas, banco criptografado») e a ferramenta descobre o que fazer para chegar lá. Como são arquivos, ganham o que o código tem: versionamento (histórico de quem mudou o quê), revisão por outra pessoa antes de entrar, testes e repetição idêntica. Para as ferramentas e técnicas em si, veja o curso de Infraestrutura como Código; aqui interessa o PORQUÊ do ponto de vista da arquitetura.'
          ),
          sl(
            'Como fica um arquivo (ilustrativo)',
            'O trecho abaixo é ilustrativo, não executado aqui: a sintaxe real muda entre ferramentas, provedores e versões, e você deve conferir a documentação do que usar. Veja como ele registra decisões de arquitetura de forma legível e revisável. Repare no segredo: ele NÃO aparece escrito no arquivo, porque arquivos vão para repositórios e são lidos por muita gente; o arquivo só aponta para o cofre de segredos.',
            `# ilustrativo, não executado aqui
ambiente: homologacao
rede:
  faixa: 10.2.0.0/16
aplicacao:
  replicas: 2
  tamanho: pequeno
banco:
  criptografado: true
  senha: <SEGREDO-DO-COFRE>   # referência ao cofre, valor nunca no arquivo
etiquetas:
  equipe: loja
  ambiente: homologacao`
          ),
          sl(
            'Mini simulação: um modelo, vários ambientes',
            'O código abaixo (simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo) escreve UMA função que descreve um ambiente e a chama duas vezes com parâmetros diferentes, para dev e prod. Depois compara os dois e imprime só o que muda, confere que regras comuns (banco criptografado, etiqueta de equipe) valem nos dois e, por fim, aplica a declaração duas vezes para mostrar que a segunda aplicação não muda nada. Aplicar de novo sem efeito colateral se chama idempotência.',
            `def ambiente(nome, indice, replicas, tamanho, backup_dias):
    resultado = {
        "rede.cidr": f"10.{indice}.0.0/16",
        "app.replicas": replicas,
        "app.tamanho": tamanho,
        "banco.backup_dias": backup_dias,
        "banco.criptografado": True,
        "etiqueta.ambiente": nome,
        "etiqueta.equipe": "loja",
        }
    return resultado

envs = {
    "dev": ambiente("dev", 1, 1, "pequeno", 1),
    "prod": ambiente("prod", 3, 4, "medio", 14),
}

print("diferencas entre dev e prod:")
for chave in envs["dev"]:
    a, b = envs["dev"][chave], envs["prod"][chave]
    if a != b:
        print(f"  {chave}: {a} -> {b}")

print("regras que valem para todos os ambientes:")
for nome, cfg in envs.items():
    assert cfg["banco.criptografado"] is True
    assert "etiqueta.equipe" in cfg
    print(f"  {nome}: banco criptografado e etiqueta de equipe presentes")

# aplicar a mesma declaracao duas vezes nao muda nada (idempotencia)
estado = {}
def aplicar(desejado):
    mudancas = [k for k, v in desejado.items() if estado.get(k) != v]
    estado.update(desejado)
    return len(mudancas)

print("1a aplicacao mudou", aplicar(envs["prod"]), "itens")
print("2a aplicacao mudou", aplicar(envs["prod"]), "itens")

# Saída real desta execução:
# diferencas entre dev e prod:
#   rede.cidr: 10.1.0.0/16 -> 10.3.0.0/16
#   app.replicas: 1 -> 4
#   app.tamanho: pequeno -> medio
#   banco.backup_dias: 1 -> 14
#   etiqueta.ambiente: dev -> prod
# regras que valem para todos os ambientes:
#   dev: banco criptografado e etiqueta de equipe presentes
#   prod: banco criptografado e etiqueta de equipe presentes
# 1a aplicacao mudou 7 itens
# 2a aplicacao mudou 0 itens`
          ),
          sl(
            'Segurança e governança na IaC',
            'Os mesmos arquivos que facilitam o trabalho também concentram poder: quem altera o arquivo altera a infraestrutura. Por isso: exigir revisão antes de aplicar, dar à ferramenta apenas as permissões de que precisa (privilégio mínimo) e usar credenciais temporárias; guardar os arquivos de estado (que podem conter dados sensíveis) em local protegido; e passar verificações automáticas de política antes de aplicar, como «banco sempre criptografado». Uma configuração insegura escrita no código se espalha para todos os ambientes, então a correção também deve entrar pelo código.'
          ),
          sl(
            'Erros comuns e quando começar',
            'Erros comuns: continuar alterando a infraestrutura à mão depois de adotar IaC (a deriva volta); aplicar sem ler o que vai mudar; colocar segredos no arquivo; criar um arquivo gigante em vez de pedaços reutilizáveis por tipo de ambiente. Comece por algo pequeno e repetido, como a rede e um ambiente de testes, e só depois leve para produção. Ao final, o resultado esperado é que reconstruir um ambiente seja uma operação de minutos, revisada, e não uma lembrança.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O ambiente de produção foi criado à mão há meses e uma alteração de emergência nunca foi anotada. Como se chama a diferença entre o que se acredita existir e o que realmente existe?', 'b', [
          'Elasticidade',
          'Deriva',
          'Idempotência',
          'Escalonamento'
        ], 'Deriva é a divergência acumulada entre o estado esperado e o real. Elasticidade é ajustar capacidade, idempotência é poder aplicar de novo sem efeito extra e escalonamento é aumentar ou reduzir capacidade.'),
        mcq('q2', 'No estilo declarativo de infraestrutura como código, o que a pessoa escreve?', 'a', [
          'O estado desejado, e a ferramenta calcula as ações para chegar',
          'A lista exata de cliques e comandos a executar, em ordem, no console',
          'A senha do administrador de cada recurso, que a ferramenta gera',
          'Um relatório mensal do que foi feito à mão na infraestrutura'
        ], 'Declarar é dizer COMO deve ficar (réplicas, criptografia) e deixar a ferramenta decidir os passos. Listar cliques é o estilo manual ou imperativo, senhas não devem estar nos arquivos e relatório de cliques não é IaC.'),
        mcq('q3', 'Qual dessas linhas de um arquivo de infraestrutura segue uma boa prática de segurança?', 'a', [
          'senha: <SEGREDO-DO-COFRE>, apontando para o cofre de segredos',
          'senha: "troque123", para facilitar a recriação do ambiente',
          'senha: <valor real colado direto no arquivo>, para não depender de outro serviço',
          'senha: a mesma do administrador, repetida entre os ambientes'
        ], 'O arquivo vai para um repositório lido por muita gente; só uma referência ao cofre evita expor o segredo. Senha fraca, valor real no arquivo e senha repetida entre ambientes ampliam o dano de qualquer vazamento.'),
        fill('q4', 'Complete: aplicar a mesma declaração duas vezes e a segunda não mudar nada é uma propriedade chamada ___.', `# 1a aplicação mudou 7 itens
# 2a aplicação mudou 0 itens  -> propriedade: ___`, ['idempotência', 'idempotencia', 'idempotente'], 'Idempotência: repetir a operação não produz efeito adicional. A simulação mostra 7 mudanças na primeira aplicação e nenhuma na segunda.'),
        mcq('q5', 'Uma equipe adotou IaC, mas continua corrigindo problemas direto no console e não atualiza os arquivos. Qual é o efeito mais provável?', 'a', [
          'A deriva volta, e a próxima aplicação pode desfazer a correção manual ou falhar',
          'Os arquivos passam a se atualizar sozinhos para refletir o que foi alterado à mão',
          'O provedor bloqueia as alterações feitas no console para proteger os arquivos',
          'A infraestrutura se torna mais barata, porque deixa de ser versionada'
        ], 'Alterações manuais criam divergência entre arquivo e realidade; ao reaplicar, a ferramenta pode sobrescrever a correção. Arquivos não se atualizam sozinhos, o provedor não bloqueia o console por conta da IaC e custo não depende disso.'),
        mcq('q6', 'Por que arquivos de estado de uma ferramenta de IaC devem ficar em local protegido?', 'c', [
          'Porque são tão grandes que o repositório comum não aguenta guardá-los',
          'Porque o provedor de nuvem só reconhece arquivos de estado em armazenamento privado',
          'Podem conter valores sensíveis, e quem os altera pode mudar a infraestrutura',
          'Porque seu conteúdo é público por definição e precisa ser ocultado dos auditores'
        ], 'Estado pode conter dados sensíveis e dar pistas ou controle sobre os recursos; por isso acesso restrito, cifra e histórico. O tamanho, o reconhecimento pelo provedor e uma suposta publicidade do conteúdo não são o motivo.'),
        mcq('q7', 'Qual é o melhor primeiro passo para uma equipe que quer adotar IaC sem grande risco?', 'a', [
          'Começar por testes e pela rede, com revisão, e só depois ir à produção',
          'Converter todo o ambiente de produção de uma vez, aproveitando o fim de semana',
          'Escrever um único arquivo gigante com tudo, para facilitar a leitura',
          'Esperar que o provedor ofereça uma ferramenta própria que faça tudo sozinha'
        ], 'Começar pequeno em ambiente não crítico permite aprender, criar padrões e revisar antes de arriscar produção. Converter tudo de uma vez é arriscado, um arquivo gigante é difícil de manter e esperar adia o ganho.'),
        fill('q8', 'Complete: guardar o histórico de quem mudou o quê nos arquivos de infraestrutura é possível porque eles têm ___ (como o código).', `# arquivos de texto -> ___ : histórico de mudanças, revisão e volta a versões antigas`, ['versionamento', 'versionamento de código', 'controle de versão'], 'Por serem arquivos de texto, entram em controle de versão, que registra autoria, permite revisão e reverter mudanças.')
      ]
    },
    {
      id: 'cci-40-capacidade-e-testes-de-carga',
      title: 'Capacidade e testes de carga',
      goal: 'Estimar a demanda de pico, aplicar margem, validar com teste de carga, reconhecer o ponto de saturação e a curva de latência, e ver uma fila simulada ficar lenta perto do limite.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Estimar a demanda',
            'Capacidade é quanto trabalho o sistema aguenta por unidade de tempo, em requisições por segundo, por exemplo. Para dimensionar, estime a demanda de PICO, não a média: o sistema precisa aguentar o pior momento esperado. Exemplo com números fictícios: 12.000 pessoas usando ao mesmo tempo no pico, cada uma fazendo uma requisição a cada 30 segundos, geram 12.000 / 30 = 400 requisições por segundo. Fontes de estimativa: histórico de acessos, calendário de campanhas, crescimento previsto e a forma como o uso se concentra no dia.'
          ),
          sl(
            'Margem de capacidade',
            'Dimensionar exatamente para o pico estimado é frágil: a estimativa pode errar, uma instância pode falhar ou estar em atualização, e o crescimento continua. Por isso se acrescenta uma margem (folga), por exemplo 30%. Se cada instância atende 100 requisições por segundo e o pico é 420, com margem de 30% o alvo é 420 × 1,3 = 546, ou seja, 6 instâncias, que no pico ficam em 70% de uso. A margem custa dinheiro, mas é o seguro contra lentidão e quedas; combine com o autoescalonamento visto antes para não pagar a folga o tempo todo.'
          ),
          sl(
            'Por que não usar 100% da capacidade',
            'Intuição errada: «se a instância aguenta 100 requisições por segundo, posso mandar 100». Quando as requisições chegam em momentos aleatórios, algumas chegam juntas e formam fila; quanto mais perto de 100% de uso, mais longas ficam as filas, e a espera cresce de forma muito mais rápida que a carga. Em 50% de uso a fila quase não existe; em 95% ela domina o tempo de resposta. O gráfico da latência contra a carga tem um «joelho»: plano no início, curva para cima perto da saturação. O ponto de saturação é o limite em que a vazão deixa de crescer e a latência ou os erros disparam.'
          ),
          sl(
            'Simulação: fila de um servidor',
            'O código abaixo (simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo) simula um servidor com capacidade de 100 requisições por segundo. As chegadas e os tempos de atendimento são aleatórios (semente fixa, então a saída é a mesma em cada execução). A cada requisição, a espera é a espera anterior mais o serviço anterior menos o intervalo entre chegadas, nunca abaixo de zero. Imprime latência média e p95 (o valor abaixo do qual ficam 95% das respostas) para 50%, 70%, 85% e 95% de uso, e depois faz a conta de capacidade com margem.',
            `import math
import random

random.seed(3)

def simular(chegadas_por_s, atendimentos_por_s, n=40000):
    espera, servico_anterior, lats = 0.0, 0.0, []
    for _ in range(n):
        intervalo = random.expovariate(chegadas_por_s)
        servico = random.expovariate(atendimentos_por_s)
        espera = max(0.0, espera + servico_anterior - intervalo)
        lats.append((espera + servico) * 1000)
        servico_anterior = servico
    lats.sort()
    return sum(lats) / len(lats), lats[int(0.95 * len(lats))]

print("capacidade de 1 instancia: 100 req/s")
print("utilizacao | latencia media | p95 (ms)")
for u in (0.50, 0.70, 0.85, 0.95):
    media, p95 = simular(100 * u, 100)
    print(f"   {u:.0%}     |   {media:7.1f}      | {p95:7.1f}")

pico = 420
margem = 0.30
por_instancia = 100
necessarias = math.ceil(pico * (1 + margem) / por_instancia)
print("pico estimado:", pico, "req/s; margem:", f"{margem:.0%}")
print("instancias para pico com margem:", necessarias)
print("utilizacao no pico com essa frota:", f"{pico / (necessarias * por_instancia):.0%}")

# Saída real desta execução:
# capacidade de 1 instancia: 100 req/s
# utilizacao | latencia media | p95 (ms)
#    50%     |      20.2      |    60.7
#    70%     |      33.2      |    99.4
#    85%     |      70.3      |   230.8
#    95%     |     189.4      |   512.2
# pico estimado: 420 req/s; margem: 30%
# instancias para pico com margem: 6
# utilizacao no pico com essa frota: 70%`
          ),
          sl(
            'Teste de carga',
            'Teste de carga é gerar tráfego sintético, crescente, contra o sistema para descobrir onde ele satura, antes que os usuários descubram. Boas práticas: usar um ambiente parecido com produção, com dados SINTÉTICOS (nunca dados reais de clientes), em horário combinado com a equipe; testar só sistemas seus ou com autorização; subir a carga em degraus; observar latência p95, taxa de erro e uso de recursos. Cuidado: testar um ambiente muito menor que produção e extrapolar leva a conclusões erradas, e testar contra serviços de terceiros pode violar o contrato.'
          ),
          sl(
            'Achando o gargalo',
            'Ao saturar, normalmente um componente chega ao limite antes dos outros: o gargalo. Adicionar instâncias de aplicação não ajuda se o gargalo for o banco de dados, o limite de conexões ou uma dependência externa. Procure qual recurso está em 100% quando a vazão para de crescer (CPU, memória, disco, rede, conexões) e atue nele: cache, réplicas de leitura, consultas melhores, filas. Olhe sempre a cauda (p95) e não só a média, porque a média esconde a minoria de usuários que sofre respostas lentas. Repita o teste após cada mudança relevante.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O pico estimado é de 400 requisições por segundo, cada instância atende 100 requisições por segundo e a equipe quer capacidade total 25% acima do pico (pico × 1,25). Quantas instâncias são necessárias?', 'a', [
          '5',
          '4',
          '6',
          '10'
        ], '400 × 1,25 = 500, e 500 / 100 = 5 instâncias. Quatro atenderiam o pico exato, sem margem; seis seriam folga maior que a pedida; dez seriam cálculo errado.'),
        mcq('q2', 'Por que é arriscado manter as instâncias perto de 100% de uso mesmo que, em média, deem conta da carga?', 'd', [
          'Porque instâncias muito usadas ficam mais caras por hora a partir de 90% de uso',
          'Porque o balanceador deixa de enxergar instâncias com uso acima de 90%, o que impede a distribuição',
          'Porque o provedor desliga automaticamente máquinas que passam de 95% de CPU',
          'Porque requisições chegam juntas, formam fila e a espera cresce muito mais depressa que a carga perto do limite'
        ], 'Por chegarem de forma aleatória, as requisições se acumulam em fila, e a espera explode perto da saturação. O preço por hora não muda com o uso, o balanceador continua enxergando as instâncias e o provedor não as desliga por causa disso.'),
        mcq('q3', 'Uma equipe quer fazer um teste de carga e propõe disparar tráfego de produção real contra o sistema, com os dados de clientes copiados. Qual é a melhor alternativa?', 'c', [
          'Copiar o banco de produção, mas apagar as senhas, e rodar o teste no horário de pico real',
          'Disparar o teste contra o serviço de um parceiro, que tem capacidade de sobra para aguentar',
          'Montar um ambiente parecido com produção, com dados sintéticos, e subir a carga em degraus combinados com a equipe',
          'Rodar o teste só com um usuário por vez, para não incomodar os demais serviços'
        ], 'Dados sintéticos evitam expor dados pessoais, o ambiente parecido torna o resultado confiável e os degraus mostram o ponto de saturação. Copiar produção mantém dados pessoais, testar sistema de terceiros pode violar o contrato e um usuário por vez não gera carga.'),
        fill('q4', 'Complete: o limite em que a vazão deixa de crescer e a latência dispara se chama ponto de ___.', `# o ponto de ___ é onde a latência dispara e a vazão estaciona`, ['saturação', 'saturacao'], 'Ponto de saturação: o recurso mais limitado chega a 100% e mais carga só aumenta a fila e os erros.'),
        mcq('q5', 'Em um teste, subir a utilização de 50% para 95% levou a latência média de cerca de 20 ms para cerca de 190 ms. O que isso indica?', 'a', [
          'A latência cresce de modo não linear, e a fila domina perto do limite',
          'A latência é proporcional à utilização, e o aumento já era esperado',
          'O teste está com erro de medição, porque a latência deveria ficar estável',
          'A instância tem pouca memória; dobrar a memória resolve o problema'
        ], 'Utilização subiu menos que duas vezes e a latência subiu quase dez: é a curva do joelho, típica de filas. Não é proporcional, não é necessariamente erro de medição e nada nos dados aponta para memória.'),
        mcq('q6', 'Por que olhar o p95 e não só a média da latência?', 'c', [
          'O p95 é menor que a média, o que torna os relatórios mais bonitos',
          'A média só pode ser calculada em ambientes de produção reais e o p95 em testes',
          'A média esconde a minoria com respostas lentas, e o p95 mostra essa cauda',
          'O p95 mede o uso de CPU em vez de medir o tempo de resposta das requisições'
        ], 'Poucas requisições muito lentas pesam pouco na média, mas são a experiência de uma parcela dos usuários; o p95 as revela. O p95 costuma ser maior que a média, vale para testes e produção e é uma medida de tempo.'),
        mcq('q7', 'Depois de dobrar o número de instâncias de aplicação, a vazão do sistema não aumentou e o banco de dados está com 100% de CPU. Onde está o gargalo?', 'd', [
          'Na aplicação, e a ação certa é dobrar novamente as instâncias até a vazão subir',
          'No balanceador, e a ação certa é trocar o algoritmo de distribuição por outro mais rápido',
          'Na rede do usuário, e não existe nada que a equipe possa fazer a respeito',
          'No banco de dados: cache, consultas melhores ou réplicas de leitura'
        ], 'A vazão estacionou com o banco no limite: ele é o gargalo e deve ser tratado (cache, consultas, réplicas). Mais instâncias só aumentariam a fila no banco, o balanceador não está saturado e a rede do usuário não explica o 100% de CPU do banco.'),
        fill('q8', 'Complete: no cálculo de capacidade, o fator extra de folga acima do pico estimado se chama ___.', `necessarias = math.ceil(pico * (1 + ___) / por_instancia)`, ['margem', 'folga'], 'A margem (folga) cobre erros de estimativa, falhas e crescimento; no código, é o percentual somado a 1 e multiplicado pelo pico.')
      ]
    },
    {
      id: 'cci-41-modelos-de-compra-e-reservas',
      title: 'Modelos de compra e reservas',
      goal: 'Escolher entre sob demanda, compromisso e capacidade interruptível conforme o padrão de uso, e comparar contas em unidades fictícias, incluindo o erro de comprometer demais.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Três jeitos de comprar a mesma máquina',
            'O mesmo tipo de máquina virtual pode ser comprado de formas diferentes, com preço e garantias diferentes. Sob demanda: paga-se por hora de uso, sem compromisso; é o mais flexível e o mais caro por hora. Compromisso (reserva): você promete usar certa quantidade por um prazo longo e, em troca, recebe preço menor por hora; paga-se o compromisso mesmo que a máquina fique parada. Capacidade interruptível: aproveita a capacidade ociosa do provedor com desconto grande, mas o provedor pode retomar a máquina com aviso curto. As condições exatas variam: confira a documentação do provedor na versão em uso.'
          ),
          sl(
            'Quando usar cada um',
            'Regra de ouro: combine os três conforme o padrão de uso. A BASE estável, que roda o mês inteiro, vai para o compromisso. Os PICOS imprevisíveis ficam sob demanda, porque você paga só quando precisa. O trabalho TOLERANTE a interrupção (processamento em lote, renderização, análise) vai para a capacidade interruptível, desde que grave o progresso (checkpoint) para continuar de onde parou. O que não pode ser interrompido, como o banco de dados principal de produção, não deve usar capacidade interruptível.'
          ),
          sl(
            'Os riscos de cada modelo',
            'Sob demanda: conta alta se o uso for constante e previsível, e risco de faltar capacidade em momentos de alta procura na região. Compromisso: o erro mais comum é comprometer demais; se o uso cair, você paga pelo que não usa. Comece comprometendo MENOS que o piso medido de uso, e aumente com o tempo. Interruptível: o trabalho precisa tolerar interrupção e retrabalho; se parar o tempo todo, o desconto some no custo de refazer. Em todos os casos, meça o uso real por um período antes de decidir.'
          ),
          sl(
            'Conta em unidades fictícias',
            'O código abaixo (cálculo didático em Python puro, com preços inventados em U$ fictícios) compara quatro estratégias para a mesma carga: 4 máquinas o mês todo (720 horas), mais 4 máquinas extras por 6 horas por dia durante 30 dias (720 horas-máquina) e um lote de 400 horas-máquina que tolera interrupção. Preços por hora: sob demanda 1,00, compromisso 0,60 e interruptível 0,30; o interruptível inclui 20% de retrabalho. No cenário «compromisso exagerado», compram-se 8 máquinas mas só se usam 4 na base: observe o resultado.',
            `HORAS_MES = 720
PRECO = {"demanda": 1.00, "compromisso": 0.60, "interruptivel": 0.30}

# carga: 4 maquinas o mes todo + 4 maquinas extras por 6 h/dia (720 h-maquina/mes)
# + trabalho em lote de 400 h-maquina que tolera interrupcao
base_h = 4 * HORAS_MES
pico_h = 4 * 6 * 30
lote_h = 400

def conta(compromisso_maquinas, lote_interruptivel):
    comprometido = compromisso_maquinas * HORAS_MES * PRECO["compromisso"]
    usado_base_pico = base_h + pico_h
    cobertas = min(usado_base_pico, compromisso_maquinas * HORAS_MES)
    demanda = (usado_base_pico - cobertas) * PRECO["demanda"]
    if lote_interruptivel:
        lote = lote_h * 1.2 * PRECO["interruptivel"]   # 20% de retrabalho por interrupcoes
    else:
        lote = lote_h * PRECO["demanda"]
    return comprometido + demanda + lote

cenarios = [
    ("tudo sob demanda", conta(0, False)),
    ("compromisso para a base (4)", conta(4, False)),
    ("base + lote interruptivel", conta(4, True)),
    ("compromisso exagerado (8)", conta(8, True)),
]
for nome, valor in cenarios:
    print(f"{nome:32s} {valor:8.1f} U$ ficticios")

# Saída real desta execução:
# tudo sob demanda                   4000.0 U$ ficticios
# compromisso para a base (4)        2848.0 U$ ficticios
# base + lote interruptivel          2592.0 U$ ficticios
# compromisso exagerado (8)          3600.0 U$ ficticios`
          ),
          sl(
            'Lendo o resultado',
            'Tudo sob demanda custou 4000; comprometer a base de 4 máquinas reduziu para 2848; mandar o lote para a capacidade interruptível reduziu para 2592. Já o compromisso exagerado, com 8 máquinas, subiu para 3600: as 4 máquinas comprometidas a mais foram pagas e quase não usadas (o excesso só cobre parte do pico). Moral: o desconto só vale se o uso confirmar a promessa. Prazos longos e compromissos grandes merecem aprovação de quem responde pelo orçamento e revisão periódica; custos sem dono tendem a ser esquecidos.'
          ),
          sl(
            'Boas práticas',
            'Acompanhe a cobertura (quanto do uso está sob compromisso) e a utilização do compromisso (quanto dele você realmente usa). Use etiquetas para saber quem consome o quê. Revise antes de renovar. Não escolha só pelo menor preço por hora: considere flexibilidade, risco de interrupção e a possibilidade de sair. Lembre que arquiteturas elásticas mudam o piso de uso: antes de comprometer, otimize o dimensionamento (mais adiante no curso há uma lição só sobre isso), porque comprometer-se com máquinas grandes demais só trava o desperdício por anos.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma aplicação roda 4 máquinas durante o mês inteiro, todos os meses, sem previsão de mudar. Qual modelo de compra costuma ser o mais vantajoso para essa base estável?', 'd', [
          'Sob demanda, porque a flexibilidade é mais importante que o preço por hora',
          'Capacidade interruptível, porque o desconto compensa qualquer interrupção',
          'Nenhum, porque o preço por hora é sempre igual entre os modelos',
          'Compromisso, porque o uso é constante e o preço por hora é menor'
        ], 'Para uso constante e previsível, o compromisso dá o menor preço por hora. Sob demanda é mais caro nesse padrão, a capacidade interruptível pode ser retomada pelo provedor e os modelos têm preços diferentes.'),
        mcq('q2', 'Qual carga de trabalho é a melhor candidata à capacidade interruptível?', 'b', [
          'O banco de dados principal da loja virtual em produção',
          'Lote com checkpoint, que retoma de onde parou',
          'O servidor que recebe os pagamentos dos clientes',
          'O balanceador que distribui o tráfego de entrada'
        ], 'Lote com checkpoint tolera interrupção e retrabalho. Banco principal, pagamentos e balanceador são partes críticas do caminho do usuário e não toleram ser retomadas pelo provedor.'),
        mcq('q3', 'Uma equipe comprometeu 8 máquinas por um prazo longo, mas a medição mostra que o uso estável é de 4. Qual é o resultado mais provável?', 'd', [
          'A conta cai pela metade, porque o preço por hora comprometido é menor que o sob demanda',
          'O provedor devolve o valor das máquinas não usadas ao fim do mês, sem custos',
          'As máquinas excedentes são desligadas e deixam de ser cobradas',
          'Paga pelas 4 máquinas comprometidas que quase não usa, e a conta fica maior que a de comprometer só 4'
        ], 'O compromisso é pago mesmo parado, então o excesso vira desperdício. Devolução automática e desligamento sem cobrança não são o funcionamento padrão desse modelo, e o desconto por hora não compensa máquinas sem uso.'),
        fill('q4', 'Complete com o resultado: uma máquina com compromisso a 0,60 por hora, durante 720 horas, custa ___ unidades fictícias.', `print(0.60 * 720)   # resultado: ___`, ['432', '432.0', '432,0'], '0,60 × 720 = 432, valor pago no mês mesmo que a máquina fique parada.'),
        mcq('q5', 'Um lote de 400 horas-máquina custaria 1,00 por hora sob demanda. Na capacidade interruptível custa 0,30 por hora, com 20% de horas extras por retrabalho. Qual é o custo interruptível?', 'b', [
          '120 (400 × 0,30), porque o retrabalho já está incluído no preço',
          '144 (400 × 1,2 × 0,30)',
          '400, igual ao sob demanda, porque o retrabalho anula o desconto',
          '480 (400 × 1,2), porque o retrabalho se paga pelo preço sob demanda'
        ], 'Com 20% de retrabalho, são 480 horas pagas a 0,30 = 144. Ignorar o retrabalho daria 120 (errado, o enunciado diz que ele existe), e as outras opções usam preços ou premissas que não são as do enunciado.'),
        mcq('q6', 'Antes de comprometer máquinas por vários anos, qual é o passo mais sensato?', 'd', [
          'Comprometer o número de máquinas do maior pico previsto para o ano, para garantir desconto máximo',
          'Escolher o prazo mais longo disponível, porque ele sempre dá o melhor preço',
          'Esperar o provedor avisar quando o desconto acabar para decidir',
          'Medir o uso real por um período e comprometer menos que o piso estável observado'
        ], 'O compromisso só compensa para uso confirmado; ficar abaixo do piso medido evita pagar por ociosidade. Comprometer o pico gera desperdício fora dele, prazo longo aumenta o risco se o uso cair e esperar aviso do provedor não é um critério de decisão.'),
        mcq('q7', 'Um trabalho em lote é interrompido o tempo todo e refaz boa parte do que já fez. O que explica o custo ter ficado alto apesar do desconto?', 'd', [
          'O preço por hora da capacidade interruptível muda toda vez que há uma interrupção',
          'Capacidade interruptível só pode ser usada por até uma hora por máquina',
          'O provedor cobra dobrado pelas horas em que a máquina foi retomada',
          'O retrabalho por interrupções consome o desconto, e o trabalho deveria gravar o progresso'
        ], 'Sem checkpoint, cada interrupção joga fora horas de trabalho já pagas, e o retrabalho anula o desconto. As outras explicações inventam regras de preço que não fazem parte do modelo apresentado.'),
        fill('q8', 'Complete: pagar por hora, sem prazo e sem compromisso, é o modelo de compra sob ___.', `# preço por hora, sem prazo: compra sob ___`, ['demanda', 'demanda.'], 'Sob demanda é o modelo flexível: sem compromisso e, em geral, com o maior preço por hora.')
      ]
    },
    {
      id: 'cci-42-otimizacao-de-custos',
      title: 'Otimização de custos',
      goal: 'Aplicar dimensionamento correto, desligamento do que está ocioso, camadas de armazenamento e redução de transferência de dados sem perder confiabilidade, medindo cada ganho em uma simulação.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Medir antes de cortar',
            'Otimizar custo começa por saber onde o dinheiro vai. Etiquetas (tags) em cada recurso e relatórios de custo mostram os itens maiores e quem os criou; atacar o que pesa mais traz mais resultado do que caçar centavos. A otimização tem duas regras: cada corte deve ter um ganho medido, e nenhum corte pode derrubar uma exigência de confiabilidade ou de segurança já definida (multi-zona, backup, criptografia). O objetivo é pagar pelo que de fato se usa, não pagar menos por um serviço pior.'
          ),
          sl(
            'Dimensionar certo e desligar o ocioso',
            'Dimensionar certo (right-sizing) é ajustar o tamanho do recurso ao uso medido: uma máquina de 8 vCPUs com 12% de uso médio e picos baixos provavelmente cabe em uma menor. Faça por etapas e observe depois, porque o pico real pode ser maior que a média. Desligar o ocioso é a economia mais simples: ambientes de teste e desenvolvimento ligados 24 horas por dia, mas usados 12 horas em dias úteis, custam mais que o dobro do necessário. Também há recursos esquecidos: discos soltos, endereços sem uso, cópias antigas. Apague com cuidado: confirme o dono e faça backup antes.'
          ),
          sl(
            'Camadas de armazenamento e transferência',
            'Dados antigos e pouco acessados podem ir para camadas mais baratas de armazenamento (frias), que cobram menos por gigabyte guardado, mas cobram para recuperar e podem demorar mais para responder. Use regras de ciclo de vida que movem e apagam dados automaticamente pelo tempo, respeitando a retenção definida (dados pessoais não devem ficar além do necessário). Quanto à transferência: a saída de dados para a internet e a troca de dados entre regiões costumam ser cobradas. Servir conteúdo estático por uma rede de entrega (CDN) reduz a saída da origem, e serviços que conversam muito devem ficar na mesma região.'
          ),
          sl(
            'Simulação: quatro alavancas',
            'O código abaixo (cálculo didático em Python puro, com preços inventados em U$ fictícios) aplica as quatro alavancas. 1) Reduz o tamanho de máquinas com pouco uso, mas só enquanto o uso projetado depois da redução ficar em até 60%. 2) Compara um ambiente de teste ligado o mês todo (720 horas) e só no expediente (12 horas × 22 dias). 3) Compara 1.000 GB todos na camada quente com 800 GB antigos na camada fria. 4) Calcula a saída de dados de 3.000 GB com e sem uma rede de entrega com 80% de acerto no cache. Repare que app-3, com 70% de uso, não foi reduzida.',
            `# tudo em unidades ficticias (U$ ficticio)
# 1) dimensionar certo
frota = [("app-1", 8, 12), ("app-2", 8, 15), ("app-3", 8, 70)]  # nome, vCPU, uso medio %
preco_vcpu = 5.0
antes = sum(v * preco_vcpu for _, v, _ in frota)
depois = 0
for nome, vcpu, uso in frota:
    novo = vcpu
    while novo > 2 and uso * vcpu / (novo / 2) <= 60:   # meta: ate 60% de uso apos reduzir
        novo //= 2
    print(f"{nome}: {vcpu} vCPU a {uso}% -> {novo} vCPU")
    depois += novo * preco_vcpu
print(f"dimensionamento: {antes:.0f} -> {depois:.0f}")

# 2) desligar ambientes de teste fora do expediente
horas_mes, expediente = 720, 12 * 22
custo_hora = 4 * 1.0
print(f"teste ligado 24x7: {horas_mes * custo_hora:.0f} | so no expediente: {expediente * custo_hora:.0f}")

# 3) camadas de armazenamento
dados = [("recentes", 200, "quente"), ("antigos", 800, "frio")]
tabela = {"quente": 0.10, "frio": 0.03}
tudo_quente = sum(gb for _, gb, _ in dados) * tabela["quente"]
em_camadas = sum(gb * tabela[camada] for _, gb, camada in dados)
print(f"armazenamento: tudo quente {tudo_quente:.0f} | em camadas {em_camadas:.0f}")

# 4) transferencia de dados: servir pela borda reduz saida da origem
gb_saida, preco_saida_origem, preco_saida_borda, taxa_cache = 3000, 0.09, 0.05, 0.80
sem_borda = gb_saida * preco_saida_origem
com_borda = gb_saida * (1 - taxa_cache) * preco_saida_origem + gb_saida * preco_saida_borda
print(f"transferencia: {sem_borda:.0f} -> {com_borda:.0f}")

# Saída real desta execução:
# app-1: 8 vCPU a 12% -> 2 vCPU
# app-2: 8 vCPU a 15% -> 2 vCPU
# app-3: 8 vCPU a 70% -> 8 vCPU
# dimensionamento: 120 -> 60
# teste ligado 24x7: 2880 | so no expediente: 1056
# armazenamento: tudo quente 100 | em camadas 44
# transferencia: 270 -> 204`
          ),
          sl(
            'Arquitetura mais barata sem perder confiabilidade',
            'Algumas mudanças de arquitetura reduzem custo e mantêm a resiliência: cache na frente do banco (menos consultas caras), filas que suavizam picos em vez de dimensionar para eles, funções sob demanda para cargas esporádicas, escala automática que encolhe à noite. O que NÃO se corta: réplicas em mais de uma zona e backups em produção, criptografia e trilhas de auditoria. Para ambientes de teste, sim, é aceitável usar menos réplicas, uma zona só e dados sintéticos, porque uma queda ali não afeta clientes.'
          ),
          sl(
            'Rotina e armadilhas',
            'Torne a otimização uma rotina mensal: ver o relatório, listar os cinco itens mais caros, decidir ações com dono e prazo. Armadilhas: reduzir demais e causar lentidão (meça o p95 depois); comprometer-se por prazo longo antes de dimensionar certo; mover para camada fria dados que são lidos todo dia (a recuperação custa mais que a economia); e cortar redundância de produção para bater uma meta. Registre o custo por unidade de negócio, como custo por pedido, para saber se o sistema está ficando mais eficiente enquanto cresce.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma máquina de 8 vCPUs tem 15% de uso médio e picos de 35%. Qual é a atitude mais adequada?', 'b', [
          'Manter como está, porque máquinas grandes sempre são mais seguras',
          'Reduzir o tamanho em etapas e acompanhar o uso depois de cada passo',
          'Dobrar o tamanho, porque o pico de 35% indica falta de capacidade',
          'Trocar por uma máquina com 1 vCPU em um só passo, sem observação posterior'
        ], 'O uso é baixo, então há espaço para reduzir, mas por etapas e com medição, já que o pico real pode surpreender. Manter paga ociosidade, dobrar não é justificado por 35% de pico e reduzir de uma vez sem observar é arriscado.'),
        mcq('q2', 'Um ambiente de testes custa 4 por hora. Ele fica ligado 720 horas no mês, mas só é usado no expediente, 12 horas por dia em 22 dias. Quanto custa se for ligado só no expediente?', 'b', [
          '2.880 unidades fictícias',
          '1.056 unidades fictícias',
          '528 unidades fictícias',
          '1.320 unidades fictícias'
        ], '12 × 22 = 264 horas, e 264 × 4 = 1.056. O valor de 2.880 é o do ambiente ligado o mês todo; 528 e 1.320 resultam de contas de horas incorretas.'),
        mcq('q3', 'Há 800 GB de dados antigos, quase nunca lidos. A camada quente cobra 0,10 por GB e a fria 0,03. Qual é a economia mensal ao mover os dados e o que deve ser verificado antes?', 'a', [
          '56 por mês; verificar a frequência de leitura, a recuperação e a retenção',
          '80 por mês; verificar só se existe espaço disponível na camada fria',
          '24 por mês; verificar o nome do bucket e da região do provedor',
          '56 por mês; não é preciso verificar nada, pois a camada fria funciona igual à quente'
        ], '800 × (0,10 − 0,03) = 56. Camadas frias cobram recuperação e respondem de forma diferente, e dados pessoais seguem a retenção definida, então esses pontos precisam ser conferidos. As outras opções erram a conta ou ignoram essas diferenças.'),
        fill('q4', 'Complete: servir conteúdo estático pela ___ (CDN) reduz a saída de dados da origem.', `# conteúdo estático servido pela ___ reduz a saída de dados da origem`, ['borda', 'cdn'], 'A rede de entrega de conteúdo guarda cópias em pontos de borda, evitando que cada acesso saia da origem, que é cobrado.'),
        mcq('q5', 'Qual dessas economias é aceitável sem comprometer a confiabilidade de clientes?', 'c', [
          'Remover as réplicas em outra zona do banco de produção para reduzir a conta',
          'Suspender os backups de produção durante o fim do trimestre',
          'Usar uma só zona e menos réplicas no ambiente de testes',
          'Desativar a criptografia em repouso do banco de produção para ganhar desempenho'
        ], 'Ambiente de testes não atende clientes, então uma zona e menos réplicas são aceitáveis. Réplicas de produção, backups e criptografia protegem disponibilidade, recuperação e privacidade, e não devem ser cortados para economizar.'),
        mcq('q6', 'Dois serviços trocam muitos dados o tempo todo e foram colocados em regiões diferentes. A conta de transferência cresceu. Qual é a medida mais adequada?', 'b', [
          'Aumentar o tamanho das instâncias dos dois serviços para compensar a transferência',
          'Colocar os dois serviços na mesma região, mantendo a redundância entre zonas dela',
          'Mover os dois serviços para a camada fria de armazenamento',
          'Remover a criptografia do tráfego entre os serviços'
        ], 'Transferência entre regiões é cobrada; aproximar os serviços reduz o custo e a latência e a redundância entre zonas mantém a confiabilidade. Instâncias maiores, camada fria e remover a criptografia não atacam a causa e, no último caso, prejudicam a segurança.'),
        mcq('q7', 'Por onde começar a otimizar custos em uma conta que ninguém consegue explicar?', 'c', [
          'Apagar os recursos sem nome amigável para forçar os donos a aparecerem',
          'Comprar compromissos de longo prazo para as máquinas antes de dimensionar',
          'Colocar etiquetas, gerar relatório por dono e atacar os itens mais caros',
          'Trocar de provedor, porque o custo desconhecido indica um provedor caro'
        ], 'Sem visibilidade não há decisão segura: etiquetas e relatórios mostram quem gasta e onde. Apagar às cegas pode derrubar serviços, comprometer antes de dimensionar trava desperdício e trocar de provedor não explica o gasto.'),
        fill('q8', 'Complete: um recurso ligado sem uso, como um ambiente de testes durante a madrugada, é um custo ___.', `# recurso ligado que ninguém usa = custo ___`, ['ocioso', 'ociosos'], 'Custo ocioso é o que se paga por capacidade sem uso; desligar ou reduzir é a economia mais simples.')
      ]
    },
    {
      id: 'cci-43-recuperacao-de-desastres',
      title: 'Recuperação de desastres',
      goal: 'Definir RPO e RTO, comparar estratégias de recuperação por custo e velocidade, testar a restauração e proteger os backups entre regiões com atenção à privacidade.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Desastre, RPO e RTO',
            'Desastre é qualquer evento que tira o sistema do ar por muito tempo: falha de uma região inteira, erro humano que apaga dados, ataque que criptografa tudo. Dois números guiam o plano. RPO (objetivo de ponto de recuperação) é o máximo de dados que você aceita perder, medido em tempo: RPO de 15 minutos significa que, no pior caso, perdem-se os últimos 15 minutos de dados. RTO (objetivo de tempo de recuperação) é o máximo de tempo que o sistema pode ficar fora: RTO de 2 horas significa voltar a operar em até 2 horas. Esses números vêm do negócio, não da tecnologia.'
          ),
          sl(
            'O intervalo de backup define o RPO',
            'Se o backup é feito uma vez por dia, no pior caso você perde um dia de dados: o RPO real é de 24 horas. Para RPO de 15 minutos é preciso replicação contínua ou backups muito frequentes. Erro comum: declarar um RPO no papel sem conferir se a técnica realmente o entrega. Outra distinção importante vista antes: replicação não substitui backup, porque um erro ou um ataque também é replicado imediatamente; o backup guarda pontos no tempo para voltar ao estado anterior ao problema.'
          ),
          sl(
            'Estratégias de recuperação',
            'De mais barata e lenta para mais cara e rápida: (1) backup e restauração: copiar dados e refazer tudo depois do desastre; (2) luz piloto: o núcleo (dados) replicado e o resto desligado, ligado quando necessário; (3) espera morna: ambiente completo, em tamanho reduzido, pronto para crescer; (4) ativo-ativo: dois ambientes atendendo ao mesmo tempo. A estratégia certa é a mais barata que ainda cumpre o RPO e o RTO do sistema. Um blog interno e um sistema de pagamentos não precisam da mesma.'
          ),
          sl(
            'Tabela executada',
            'O código abaixo (cálculo didático em Python puro, com valores fictícios em minutos e custo relativo) guarda as quatro estratégias com seus RPO, RTO e custo, e escolhe, para três sistemas, a mais barata que atende às exigências. Para o fim, mostra como o intervalo do backup define o pior RPO. Os valores são inventados para a ilustração; os reais dependem do sistema e do provedor e devem ser medidos em testes.',
            `# valores ficticios, em minutos, so para ilustrar a relacao custo x velocidade
estrategias = [
    # nome, RPO (min), RTO (min), custo relativo
    ("backup e restauracao", 1440, 480, 1),
    ("luz piloto", 15, 120, 2),
    ("espera morna", 5, 30, 4),
    ("ativo-ativo", 1, 2, 8),
]

def escolher(rpo_max, rto_max):
    ok = [e for e in estrategias if e[1] <= rpo_max and e[2] <= rto_max]
    return min(ok, key=lambda e: e[3]) if ok else None

print(f"{'estrategia':22s} {'RPO':>5s} {'RTO':>5s} {'custo':>6s}")
for nome, rpo, rto, custo in estrategias:
    print(f"{nome:22s} {rpo:5d} {rto:5d} {custo:6d}x")

for sistema, rpo_max, rto_max in [("blog interno", 1440, 600), ("loja virtual", 15, 120), ("pagamentos", 2, 5)]:
    e = escolher(rpo_max, rto_max)
    print(sistema, "-> exige RPO<=", rpo_max, "RTO<=", rto_max, "->", e[0] if e else "nenhuma estrategia da tabela atende")

# intervalo de backup define o pior RPO
for intervalo in (1440, 60, 5):
    print(f"backup a cada {intervalo} min -> pode perder ate {intervalo} min de dados")

# Saída real desta execução:
# estrategia               RPO   RTO  custo
# backup e restauracao    1440   480      1x
# luz piloto                15   120      2x
# espera morna               5    30      4x
# ativo-ativo                1     2      8x
# blog interno -> exige RPO<= 1440 RTO<= 600 -> backup e restauracao
# loja virtual -> exige RPO<= 15 RTO<= 120 -> luz piloto
# pagamentos -> exige RPO<= 2 RTO<= 5 -> ativo-ativo
# backup a cada 1440 min -> pode perder ate 1440 min de dados
# backup a cada 60 min -> pode perder ate 60 min de dados
# backup a cada 5 min -> pode perder ate 5 min de dados`
          ),
          sl(
            'Testar a recuperação',
            'Backup que nunca foi restaurado é uma esperança, não um plano. Faça testes periódicos de restauração e exercícios de recuperação (game days) em ambiente próprio, cronometrando para conhecer o RTO REAL e conferindo se os dados voltam íntegros. Documente os passos em um roteiro (runbook), com quem decide declarar o desastre e como comunicar clientes. Os testes costumam revelar o que faltava: permissão que ninguém tinha, chave de criptografia guardada só no ambiente que caiu, dependência esquecida.'
          ),
          sl(
            'Backups entre regiões, segurança e privacidade',
            'Copiar backups para OUTRA região protege contra a perda de uma região inteira. Cuidados: a cópia é um novo local de tratamento, então confira se a região de destino é permitida para aqueles dados (residência de dados, contratos, LGPD; este curso não substitui orientação jurídica); criptografe os backups e proteja as chaves em um lugar que sobreviva ao desastre; separe o acesso (quem administra a produção não deveria poder apagar os backups); considere cópias imutáveis, que não podem ser alteradas por um tempo, contra ataques que tentam destruir também as cópias. Aplique a retenção: backup antigo com dados pessoais também precisa ser eliminado no prazo.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que significa RPO de 15 minutos?', 'a', [
          'Aceita-se perder, no máximo, os últimos 15 minutos de dados',
          'O sistema deve voltar a operar em até 15 minutos após a falha',
          'O backup leva 15 minutos para ser restaurado, no mínimo',
          'Os dados ficam guardados por 15 minutos antes de serem apagados'
        ], 'RPO mede perda de dados em tempo. O tempo para voltar a operar é o RTO, o tempo de restauração depende da estratégia e a retenção é outro conceito.'),
        mcq('q2', 'Um sistema precisa voltar a operar em até 2 horas depois de um desastre. Qual indicador expressa essa exigência?', 'c', [
          'RPO',
          'SLI',
          'RTO',
          'Margem de capacidade'
        ], 'RTO é o tempo máximo de recuperação. RPO trata de perda de dados, SLI é um indicador de nível de serviço e margem de capacidade é folga de dimensionamento.'),
        mcq('q3', 'Uma loja exige RPO de 15 minutos, mas faz backup completo a cada 60 minutos. O que se pode afirmar?', 'c', [
          'A exigência é cumprida, porque o backup é completo e não incremental',
          'A exigência é cumprida desde que o backup fique em outra região',
          'A exigência não é cumprida: no pior caso se perdem 60 minutos, e é preciso backup mais frequente ou replicação contínua',
          'A exigência é cumprida porque o RTO é independente do RPO e já está definido'
        ], 'O pior caso de perda é o intervalo entre backups (60 minutos), maior que 15. Backup completo, cópia em outra região ou RTO não mudam o intervalo que define o RPO.'),
        fill('q4', 'Complete: o tempo máximo que o sistema pode ficar fora do ar, definido pelo negócio, se chama ___.', `# tempo máximo para voltar a operar = ___`, ['rto'], 'RTO (objetivo de tempo de recuperação) define quanto tempo de indisponibilidade o negócio tolera.'),
        mcq('q5', 'Use a tabela fictícia (RPO em min; RTO em min; custo): backup e restauração (1440; 480; 1), luz piloto (15; 120; 2), espera morna (5; 30; 4), ativo-ativo (1; 2; 8). Qual é a estratégia mais barata para um sistema que exige RPO de até 15 e RTO de até 120?', 'd', [
          'Backup e restauração',
          'Espera morna',
          'Ativo-ativo',
          'Luz piloto'
        ], 'Backup e restauração não cumpre RPO e RTO exigidos (1440 e 480), luz piloto cumpre (15 e 120) com custo 2, e espera morna e ativo-ativo também cumprem, mas custam mais (4 e 8).'),
        mcq('q6', 'A equipe vai copiar os backups de dados pessoais para outra região. Qual cuidado é fundamental?', 'd', [
          'Desligar a criptografia para que a cópia termine mais rápido',
          'Usar a mesma conta e as mesmas permissões da produção para simplificar o acesso',
          'Guardar as chaves de criptografia só na região principal, que é a mais segura',
          'Confirmar a região, criptografar a cópia e restringir o acesso'
        ], 'A cópia é um novo local de tratamento: região permitida, criptografia e acesso restrito são essenciais. Desligar a criptografia expõe dados, juntar acessos permite apagar produção e backups juntos e chaves só na região principal se perdem no desastre.'),
        mcq('q7', 'Os backups de um banco nunca foram restaurados. Em um desastre real, qual é o maior risco?', 'd', [
          'Os backups ocupam espaço demais e a conta será maior do que o previsto',
          'O provedor impede a restauração de backups com mais de um mês de idade',
          'A restauração funciona, mas os dados voltam sem criptografia por padrão',
          'A restauração pode falhar ou demorar muito mais que o RTO previsto, por problemas que nunca foram descobertos'
        ], 'Só o teste revela permissões faltando, chaves perdidas e tempos reais. Custo de espaço é um tema separado, e as outras opções são afirmações sem base no que foi ensinado.'),
        fill('q8', 'Complete: copiar backups para outra ___ protege contra a perda de uma região inteira.', `# backup copiado para outra ___ protege contra a perda da região original`, ['região', 'regiao'], 'Uma cópia em outra região sobrevive à perda da região original; lembre de checar residência, criptografia e acesso.')
      ]
    },
    {
      id: 'cci-44-migracao-de-aplicacoes',
      title: 'Migração de aplicações',
      goal: 'Fazer inventário e mapa de dependências, ordenar a migração em ondas com ordenação topológica, escolher estratégia por aplicação e reconhecer os riscos principais.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Inventário: saber o que existe',
            'Migrar começa por um inventário: lista de aplicações, onde rodam, quem é o dono, quanto são usadas, que dados guardam (há dados pessoais?), que tecnologia usam e o que exigem de segurança e disponibilidade. Não se migra bem o que não se conhece. Erro comum: o inventário esquecer sistemas «de sombra», como planilhas com macros e scripts agendados que alguém liga toda noite e que na verdade sustentam um processo importante. Entreviste as equipes e confirme com tráfego de rede real.'
          ),
          sl(
            'Dependências e ondas',
            'Nenhuma aplicação vive sozinha: o portal chama uma API, a API usa o banco, o banco é lido pelos relatórios. Mapeie quem depende de quem. Em geral, migram-se as dependências primeiro; e aplicações que conversam muito entre si devem ir JUNTAS, na mesma onda, porque a latência entre o ambiente antigo e o novo costuma ser muito maior que a de dentro do mesmo lugar. Uma onda é um grupo de aplicações migradas juntas; as ondas começam por aplicações simples e de baixo risco (para ensaiar o processo) e deixam as críticas para depois.'
          ),
          sl(
            'Ordenação topológica com graphlib',
            'Ordenar por dependência é um problema clássico: ordenação topológica. Em Python, o módulo graphlib faz isso. Você passa um dicionário «aplicação → o que ela exige» para TopologicalSorter; prepare() fixa o grafo; get_ready() devolve as que já podem ir (sem pendências); done() marca como concluídas, liberando as próximas. Cada rodada de get_ready() é uma onda. Se há um ciclo (a depende de b, b de c, c de a), não existe ordem possível e o graphlib levanta CycleError: a solução é tratar o grupo do ciclo como uma única onda.'
          ),
          sl(
            'Simulação executada',
            'O código abaixo (didático, biblioteca padrão do Python) define seis aplicações fictícias e calcula as ondas. O banco, sem dependências, vai primeiro; autenticação e relatórios dependem só dele e vão na segunda; a API, na terceira; e e-mails e portal, que dependem da API, na quarta. O final mostra um ciclo detectado, com o caminho do ciclo. Em um projeto real, o grafo vem do inventário e de dados de tráfego, e ainda se ajusta por risco, janela de manutenção e esforço.',
            `from graphlib import TopologicalSorter, CycleError

# aplicacao -> aplicacoes das quais ela depende (precisam migrar antes ou juntas)
dependencias = {
    "portal": {"api", "autenticacao"},
    "api": {"banco", "autenticacao"},
    "relatorios": {"banco"},
    "autenticacao": {"banco"},
    "banco": set(),
    "emails": {"api"},
}

ts = TopologicalSorter(dependencias)
ts.prepare()
onda = 0
while ts.is_active():
    pronta = sorted(ts.get_ready())
    onda += 1
    print(f"onda {onda}: {pronta}")
    ts.done(*pronta)

ciclo = {"a": {"b"}, "b": {"c"}, "c": {"a"}}
try:
    list(TopologicalSorter(ciclo).static_order())
except CycleError as erro:
    print("ciclo detectado:", erro.args[1])

# Saída real desta execução:
# onda 1: ['banco']
# onda 2: ['autenticacao', 'relatorios']
# onda 3: ['api']
# onda 4: ['emails', 'portal']
# ciclo detectado: ['a', 'c', 'b', 'a']`
          ),
          sl(
            'Estratégias por aplicação',
            'Cada aplicação pode ter um destino diferente: rehost (mover como está, para máquinas virtuais), replatform (pequenos ajustes, como usar banco gerenciado), refactor (reescrever para aproveitar a nuvem), repurchase (trocar por um serviço pronto), retire (aposentar o que quase ninguém usa) e retain (manter onde está, por motivo técnico ou regulatório). O detalhamento das estratégias está no curso de Modelos de Nuvem. O ponto aqui é decidir caso a caso: aposentar costuma ser a migração mais barata, e migrar à força o que deveria ser aposentado é desperdício.'
          ),
          sl(
            'Riscos e como reduzir',
            'Riscos principais: dependências ocultas que quebram depois da migração, perda ou corrupção de dados, indisponibilidade na virada, custo maior que o previsto, e segurança e privacidade (dados pessoais passam por redes e cópias temporárias). Defesas: onda piloto com aplicação de baixo risco; plano de reversão testado para cada onda; dados cifrados em trânsito e em repouso; região de destino permitida para os dados; eliminação segura das cópias temporárias e do ambiente antigo; acesso mínimo para quem executa a migração; e comunicação clara aos usuários sobre janelas e impactos.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Por que o inventário é o primeiro passo de uma migração?', 'c', [
          'Porque o provedor de nuvem exige uma planilha de inventário para criar a conta',
          'Porque o inventário diminui automaticamente o custo de cada aplicação migrada',
          'Porque não se migra com segurança o que não se conhece',
          'Porque ele substitui a necessidade de testar a aplicação depois da migração'
        ], 'O inventário evita surpresas, como dependências e sistemas «de sombra». Não é exigência do provedor, não reduz custo por si só e nunca substitui testes.'),
        mcq('q2', 'O banco não depende de ninguém; a API depende do banco; o portal depende da API; os relatórios dependem do banco. Qual é uma ordem de migração válida?', 'c', [
          'portal, api, banco, relatorios',
          'api, banco, portal, relatorios',
          'banco, api, portal, relatorios',
          'relatorios, portal, banco, api'
        ], 'A ordem válida coloca cada aplicação depois das que ela exige: banco antes da API, API antes do portal, banco antes dos relatórios. Nas demais, o portal vem antes da API ou a API antes do banco.'),
        mcq('q3', 'Três aplicações dependem em círculo (a precisa de b, b de c, c de a), e a ordenação topológica acusa erro. Qual é o tratamento adequado?', 'c', [
          'Migrar só a primeira da lista e deixar as outras duas para depois',
          'Remover a verificação do graphlib para a ordenação passar',
          'Tratar as três como um grupo e migrá-las na mesma onda',
          'Aposentar as três aplicações imediatamente, sem consultar os donos'
        ], 'Dependência circular impede uma ordem linear; o grupo deve ir junto. Migrar só uma quebra as outras, desligar a verificação esconde o problema e aposentar sem consultar é risco sem justificativa.'),
        fill('q4', 'Complete o uso do graphlib: antes de pedir as aplicações prontas, chama-se ts.___().', `ts = TopologicalSorter(dependencias)
ts.___()
while ts.is_active():
    pronta = sorted(ts.get_ready())`, ['prepare'], 'prepare() fixa o grafo e valida os ciclos; depois get_ready() devolve as que podem ir e done() as marca como concluídas.'),
        mcq('q5', 'Uma aplicação interna não tem usuários nos últimos meses e não tem dono. Qual estratégia costuma ser a mais econômica?', 'd', [
          'Refatorar para a arquitetura mais moderna disponível',
          'Rehost como está, para manter tudo igual na nuvem',
          'Repurchase, comprando um produto pronto semelhante',
          'Aposentar (retire), depois de confirmar com as áreas que ninguém precisa dela'
        ], 'Aposentar o que não é usado elimina custo e risco de migração. Refatorar, mover ou comprar substituto gastam dinheiro com algo que talvez ninguém use; a confirmação com as áreas evita apagar algo útil.'),
        mcq('q6', 'Qual sequência é a mais prudente para a primeira onda de uma migração?', 'a', [
          'Aplicação simples e de baixo risco, com plano de reversão testado',
          'O sistema mais crítico da empresa, para provar rapidamente o valor da nuvem',
          'O conjunto completo de aplicações, aproveitando um fim de semana prolongado',
          'Uma aplicação escolhida por sorteio, sem avaliar dependências'
        ], 'A primeira onda serve para aprender com baixo risco. Começar pelo mais crítico ou migrar tudo de uma vez amplia o dano de erros, e escolher por sorteio ignora as dependências.'),
        mcq('q7', 'A migração passa dados pessoais fictícios de clientes pelo ambiente de transição. Qual cuidado de segurança e privacidade é mais adequado?', 'b', [
          'Deixar as cópias temporárias por meses, para o caso de precisar delas',
          'Cifrar em trânsito e em repouso, usar região permitida e eliminar as cópias temporárias quando terminar',
          'Dar a todos da equipe de TI acesso completo ao ambiente de transição',
          'Trafegar os dados sem criptografia dentro da rede, que é considerada confiável'
        ], 'A migração cria novos pontos de exposição: criptografia, região permitida e descarte das cópias reduzem o risco. Guardar cópias, dar acesso amplo ou dispensar criptografia ampliam a exposição.'),
        fill('q8', 'Complete: aplicações sem dependências entre si e do mesmo risco podem migrar juntas na mesma ___.', `# um grupo de aplicações migradas juntas se chama ___`, ['onda'], 'Uma onda é o grupo de aplicações migradas ao mesmo tempo; as ondas são ordenadas pelas dependências e pelo risco.')
      ]
    },
    {
      id: 'cci-45-migracao-de-dados-e-banco',
      title: 'Migração de dados e de banco',
      goal: 'Migrar dados com cópia inicial e sincronização, planejar a janela de corte, validar por contagem e soma de verificação e manter um plano de reversão, vendo tudo em uma simulação com SQLite.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O desafio: mover dados que continuam mudando',
            'Aplicações podem ser reiniciadas em minutos, mas bancos de dados guardam o estado do negócio e continuam recebendo escritas enquanto você os copia. Copiar 500 GB pode levar horas; durante esse tempo, pedidos novos entram na origem. Se você desligasse tudo para copiar, o serviço ficaria fora do ar por muito tempo. A técnica usual é migrar em duas fases: cópia inicial com a origem em uso e depois sincronização das mudanças, para que a parada final seja curta.'
          ),
          sl(
            'Cópia inicial, sincronização e janela de corte',
            '1) Cópia inicial: copia-se o conjunto de dados para o destino, sem parar a origem. 2) Sincronização: aplicam-se no destino as mudanças feitas na origem durante a cópia; ferramentas de replicação leem o registro de mudanças do banco e as repetem no destino, até a diferença ficar mínima. 3) Janela de corte: período curto, combinado com o negócio, em que a origem fica somente leitura, a última sincronização é aplicada, os dados são validados e o tráfego é trocado para o destino. 4) Acompanhamento: monitorar erros e latência logo após a virada.'
          ),
          sl(
            'Validação: contagem e soma de verificação',
            'Como saber que os dados chegaram corretos? Contagem de linhas por tabela é o primeiro teste, rápido e útil, mas insuficiente: uma linha alterada continua contando como uma linha. Por isso se calcula também uma soma de verificação (checksum): uma função de hash aplicada às linhas em ordem fixa gera uma impressão digital curta; se uma única letra mudar em qualquer linha, a impressão muda. Origem e destino devem ter a mesma contagem E a mesma soma. Em tabelas enormes, calcula-se por faixas de linhas para localizar onde está a diferença.'
          ),
          sl(
            'Simulação executada com SQLite',
            'O código abaixo (didático, usa sqlite3 e hashlib da biblioteca padrão; dados fictícios, bancos em memória) cria uma tabela de clientes na origem, copia as 5 linhas ao destino e, depois, a origem recebe uma linha nova e uma alteração de saldo. A função resumo() devolve a contagem e a soma de verificação. Veja que, depois da cópia inicial, os resumos divergem. Na janela de corte, as diferenças são sincronizadas (inserir ou atualizar, o chamado upsert) e a validação só libera a virada se contagem e soma coincidirem. As somas são deterministas, então a saída é a mesma em toda execução.',
            `import hashlib
import sqlite3

origem = sqlite3.connect(":memory:")
destino = sqlite3.connect(":memory:")
for db in (origem, destino):
    db.execute("CREATE TABLE clientes (id INTEGER PRIMARY KEY, nome TEXT, saldo INTEGER)")

origem.executemany("INSERT INTO clientes VALUES (?, ?, ?)",
                   [(i, f"cliente {i}", i * 10) for i in range(1, 6)])
origem.commit()

def resumo(db):
    linhas = db.execute("SELECT id, nome, saldo FROM clientes ORDER BY id").fetchall()
    soma = hashlib.sha256(repr(linhas).encode()).hexdigest()[:12]
    return len(linhas), soma

# 1) copia inicial (a origem continua em uso)
for linha in origem.execute("SELECT id, nome, saldo FROM clientes"):
    destino.execute("INSERT INTO clientes VALUES (?, ?, ?)", linha)
destino.commit()

# 2) enquanto isso, a origem recebe mudancas
origem.execute("INSERT INTO clientes VALUES (6, 'cliente 6', 60)")
origem.execute("UPDATE clientes SET saldo = 999 WHERE id = 2")
origem.commit()
print("apos a copia inicial  origem:", resumo(origem), "destino:", resumo(destino))

# 3) janela de corte: origem em somente leitura, sincroniza o que mudou
for id_, nome, saldo in origem.execute("SELECT id, nome, saldo FROM clientes"):
    destino.execute("INSERT INTO clientes VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET nome=excluded.nome, saldo=excluded.saldo",
                    (id_, nome, saldo))
destino.commit()
a, b = resumo(origem), resumo(destino)
print("apos a sincronizacao  origem:", a, "destino:", b)
print("validacao:", "OK, pode virar o trafego" if a == b else "DIVERGENTE, nao virar; manter a origem")

# Saída real desta execução:
# apos a copia inicial  origem: (6, '82c7853b718d') destino: (5, 'b12c21050859')
# apos a sincronizacao  origem: (6, '82c7853b718d') destino: (6, '82c7853b718d')
# validacao: OK, pode virar o trafego`
          ),
          sl(
            'Reversão e o ponto sem volta',
            'Sempre tenha um plano de volta. Depois da virada, mantenha a origem intacta, em somente leitura, por um período combinado. Se algo der errado, o tráfego volta para a origem. Atenção: se o destino já recebeu escritas novas, voltar significa perder essas escritas, a menos que haja sincronização no sentido contrário; defina antes qual é o ponto sem volta e quem pode decidir passar por ele. Ensaie o processo inteiro (cópia, corte, validação e volta) em um ambiente de testes antes de fazê-lo valer, cronometrando a janela.'
          ),
          sl(
            'Segurança e privacidade na migração',
            'A migração cria cópias de dados pessoais em lugares novos. Cuidados: cifrar em trânsito e em repouso; usar conectividade privada ou túnel cifrado, não a internet aberta; confirmar que a região do destino é permitida para esses dados; dar acesso mínimo e temporário a quem executa a migração; usar dados sintéticos ou mascarados nos ensaios; e eliminar de forma comprovada as cópias temporárias e, ao fim, a base antiga, respeitando a retenção. Registre o que foi feito sem copiar dados pessoais para os registros.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Por que se faz uma cópia inicial com a origem em uso e depois uma sincronização, em vez de desligar a aplicação e copiar tudo de uma vez?', 'c', [
          'Para que o destino fique com mais dados que a origem, o que é uma vantagem para consultas',
          'Porque copiar com a aplicação desligada é proibido pelos provedores de banco de dados gerenciado',
          'Para que a parada final seja curta, aplicando só as mudanças que ocorreram durante a cópia',
          'Porque a sincronização elimina a necessidade de validar os dados depois da virada'
        ], 'A cópia inicial leva horas e a sincronização leva só o que mudou, reduzindo a parada. O destino não deve ter mais dados que a origem, copiar com aplicação desligada não é proibido (só é demorado) e a validação continua necessária.'),
        mcq('q2', 'O que acontece, em ordem, na janela de corte?', 'd', [
          'Troca do tráfego, depois validação, depois sincronização final e por fim a origem em modo leitura',
          'Apagar a origem, copiar os dados de novo, trocar o tráfego e validar depois',
          'Validação antes de qualquer sincronização, depois troca do tráfego sem acompanhar o resultado',
          'Origem em somente leitura, última sincronização, validação, troca do tráfego e acompanhamento'
        ], 'É preciso congelar as escritas, aplicar o resto das mudanças e validar ANTES de virar o tráfego, e acompanhar depois. Trocar antes de validar arrisca expor dados errados, e apagar a origem elimina a reversão.'),
        mcq('q3', 'Origem e destino têm a mesma contagem de linhas, 1.000 em cada, mas a soma de verificação das tabelas é diferente. O que isso indica e o que fazer?', 'd', [
          'Nada de grave, porque a contagem é o que importa; seguir para a virada',
          'O destino tem linhas a mais, e as linhas extras podem ser apagadas',
          'A soma de verificação difere entre bancos distintos, e deve ser ignorada',
          'Há linhas com conteúdo diferente: não virar e investigar'
        ], 'Mesma contagem com somas diferentes significa linhas alteradas ou perdidas e duplicadas; a virada deve esperar a investigação. A contagem sozinha não basta, e a soma deveria coincidir quando os dados são iguais.'),
        fill('q4', 'Complete: além da contagem de linhas, usa-se a soma de ___ (checksum) para detectar linhas com conteúdo diferente.', `# validação = contagem + soma de ___ comparadas entre origem e destino`, ['verificação', 'verificacao', 'checksum'], 'A soma de verificação é a impressão digital calculada por hash sobre as linhas em ordem fixa; ela detecta mudanças que a contagem não vê.'),
        mcq('q5', 'Depois da virada, o destino já recebeu pedidos novos e surge um problema grave. Qual dessas afirmações sobre voltar para a origem está correta?', 'a', [
          'Voltar pode perder os pedidos novos do destino, a menos que exista sincronização no sentido contrário definida antes',
          'Voltar não tem custo, porque a origem acompanha automaticamente o destino depois da virada',
          'Voltar é impossível, porque a origem foi apagada no momento da virada',
          'Voltar só é permitido se todo o tráfego for desligado por pelo menos uma semana'
        ], 'Escritas feitas no destino não existem na origem, e a reversão precisa tratar isso. A origem não se atualiza sozinha, ela deve ser mantida (não apagada) e não há uma regra de semana desligada.'),
        mcq('q6', 'A equipe quer ensaiar a migração com os dados reais de clientes em um ambiente de testes. Qual é a melhor prática?', 'c', [
          'Usar os dados reais, desde que o ambiente de testes tenha o mesmo nome do de produção',
          'Copiar os dados reais e deixá-los no ambiente de testes para ensaios futuros',
          'Usar dados sintéticos ou mascarados, e eliminar as cópias do ensaio depois',
          'Liberar o acesso do ambiente de testes a qualquer desenvolvedor da empresa'
        ], 'Ensaios não precisam de dados pessoais reais: sintéticos ou mascarados evitam exposição. Copiar dados reais para ambientes de teste, mantê-los lá e liberar acesso amplo viola a minimização e o princípio do menor privilégio.'),
        mcq('q7', 'Qual é a ordem mais adequada para uma migração de banco bem planejada?', 'b', [
          'Virar o tráfego, copiar os dados, sincronizar e validar depois, e descartar a origem no mesmo dia',
          'Ensaiar, copiar, sincronizar, validar, virar e manter a origem por um período',
          'Fazer a cópia inicial direto em produção, sem ensaio, e validar se o cliente reclamar',
          'Validar somente a contagem de linhas, virar o tráfego e apagar a origem'
        ], 'Ensaio, cópia, sincronização, validação e virada com a origem preservada formam um caminho reversível. As outras ordens tiram a validação ou a reversão do plano.'),
        fill('q8', 'Complete: se a validação divergir, não ___ o tráfego para o destino; mantenha a origem.', `if resumo(origem) != resumo(destino):
    # não ___ o tráfego; manter a origem`, ['virar', 'trocar', 'redirecionar', 'migrar'], 'Com divergência, a virada espera: o tráfego continua na origem até a causa ser encontrada e corrigida.')
      ]
    },
    {
      id: 'cci-46-dados-e-analitica-visao',
      title: 'Dados e analítica: a visão da arquitetura',
      goal: 'Entender o caminho dos dados do armazenamento bruto ao processamento e ao armazém de dados, com os cuidados de governança e custo, vendo um mini fluxo executado.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Dados como matéria-prima',
            'Uma aplicação gera dados o tempo todo: pedidos, cliques, leituras de sensores. A analítica transforma esses dados em respostas: quais produtos vendem mais, em que horário o sistema fica lento. Na nuvem, o caminho típico tem três partes: um lugar barato para guardar os dados como chegam, uma etapa de processamento que limpa e transforma, e um armazém estruturado para consultar. Para aprofundar tecnologias e volumes enormes, veja o curso de Big Data; aqui está a visão de arquitetura.'
          ),
          sl(
            'Armazenamento bruto',
            'O armazenamento de dados bruto (muitas vezes chamado de lago de dados) guarda os dados exatamente como chegaram, em armazenamento de objetos: arquivos de texto, JSON, imagens. É barato e flexível: não obriga a decidir hoje todas as perguntas de amanhã. A estrutura é aplicada na leitura (esquema na leitura). Riscos: sem organização e sem dono vira um depósito onde ninguém sabe o que existe, e pode acumular dados pessoais esquecidos. Por isso, organize em pastas por origem e data, registre o dono, a classificação dos dados e a retenção.'
          ),
          sl(
            'Processamento e armazém de dados',
            'Processamento é a etapa que valida, limpa, junta e transforma os dados, em lotes (por exemplo, toda noite) ou em fluxo contínuo. Linhas defeituosas devem ser rejeitadas e contadas, ou enviadas a uma área de quarentena para análise, e não derrubar todo o processo nem entrar sujas no resultado. O armazém de dados guarda tabelas estruturadas, com esquema definido antes (esquema na escrita), e responde rápido a consultas SQL com somas e agrupamentos. Duas ordens clássicas: ETL transforma antes de carregar; ELT carrega o bruto e transforma dentro do armazém, o que permite reprocessar com regras novas.'
          ),
          sl(
            'Mini fluxo executado',
            'O código abaixo (didático, em Python puro com sqlite3; dados fictícios sem pessoas reais) simula o caminho. Cinco linhas brutas chegam em JSON, uma delas corrompida. O processamento tenta ler cada linha, valida os campos, converte o valor para número e conta as rejeitadas. As linhas boas vão para uma tabela estruturada no SQLite, que faz o papel do armazém, e uma consulta agrupa por ação, contando eventos e somando valores. O usuário aparece como u1, u2, u3: códigos sem significado fora do sistema.',
            `import json
import sqlite3

# 1) armazenamento bruto: dados como chegaram, sem estrutura imposta (inclui linha com defeito)
bruto = [
    '{"usuario": "u1", "acao": "compra", "valor": 120}',
    '{"usuario": "u2", "acao": "visita", "valor": 0}',
    '{"usuario": "u1", "acao": "compra", "valor": 80}',
    'linha corrompida {{',
    '{"usuario": "u3", "acao": "compra", "valor": 45}',
]

# 2) processamento: valida e transforma
limpo, rejeitadas = [], 0
for linha in bruto:
    try:
        e = json.loads(linha)
        limpo.append((e["usuario"], e["acao"], int(e["valor"])))
    except (json.JSONDecodeError, KeyError, ValueError):
        rejeitadas += 1
print("linhas validas:", len(limpo), "| rejeitadas:", rejeitadas)

# 3) armazem de dados: tabela estruturada, boa para consultas
dw = sqlite3.connect(":memory:")
dw.execute("CREATE TABLE eventos (usuario TEXT, acao TEXT, valor INTEGER)")
dw.executemany("INSERT INTO eventos VALUES (?, ?, ?)", limpo)
for linha in dw.execute("SELECT acao, COUNT(*), SUM(valor) FROM eventos GROUP BY acao ORDER BY acao"):
    print(linha)

# Saída real desta execução:
# linhas validas: 4 | rejeitadas: 1
# ('compra', 3, 245)
# ('visita', 1, 0)`
          ),
          sl(
            'Governança, privacidade e custo',
            'Dados concentrados são alvo e risco. Classifique os dados (público, interno, confidencial, pessoal); mantenha o mínimo necessário; aplique retenção e eliminação; dê acesso por função e com menor privilégio; criptografe em repouso e em trânsito; e registre quem consultou o quê, sem copiar dados pessoais para os registros. Atenção: trocar o nome por um código (pseudonimização) NÃO torna os dados anônimos: quem tem a tabela de correspondência pode identificar a pessoa. Quanto ao custo, serviços modernos separam armazenamento (barato e constante) de computação (paga quando se consulta); consultas mal escritas que varrem tudo custam caro, então limite e monitore.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é uma característica do armazenamento de dados bruto (lago de dados)?', 'b', [
          'Exige definir antes o esquema completo e rejeita dados que não o seguem',
          'Guarda os dados como chegaram, de forma barata, deixando a estrutura para a hora da leitura',
          'Aceita só tabelas relacionais e responde a consultas SQL',
          'Elimina a necessidade de classificar dados e definir donos'
        ], 'O lago guarda o bruto e aplica a estrutura na leitura, o que dá flexibilidade. A definição prévia de esquema é do armazém, o lago aceita vários formatos, e sem dono e classificação ele vira depósito sem governança.'),
        mcq('q2', 'Para que serve o armazém de dados no caminho da analítica?', 'd', [
          'Servir como armazenamento temporário das sessões de login dos usuários',
          'Substituir o processamento e dispensar a limpeza dos dados',
          'Guardar os registros de depuração das aplicações por tempo indefinido',
          'Guardar tabelas estruturadas e responder rápido a consultas SQL'
        ], 'O armazém é feito para consultas analíticas sobre dados estruturados. Sessões vão para cache, a limpeza continua necessária e registros de depuração têm retenção própria.'),
        mcq('q3', 'Em um lote de dados, uma das linhas está corrompida e não pode ser lida. Qual é o melhor tratamento?', 'c', [
          'Interromper todo o processamento até que alguém corrija a linha manualmente',
          'Gravar a linha corrompida no armazém, mesmo sem entendê-la',
          'Rejeitar a linha, contá-la e guardá-la para análise, e seguir',
          'Apagar o lote inteiro e pedir novo envio dos dados da origem'
        ], 'Rejeitar e registrar o defeito mantém o fluxo e o rastro do problema. Parar tudo por uma linha é frágil, gravar lixo contamina as consultas e descartar o lote inteiro desperdiça o que estava correto.'),
        fill('q4', 'Complete: o ___ de dados guarda tabelas estruturadas e responde consultas SQL de forma rápida.', `# o ___ de dados guarda tabelas estruturadas para consultas`, ['armazém', 'armazem'], 'Armazém de dados (data warehouse): estrutura definida antes e foco em consultas analíticas.'),
        mcq('q5', 'Uma equipe substitui os nomes dos clientes por códigos como u1, u2 e u3 e diz que os dados agora são anônimos. A afirmação está correta?', 'a', [
          'Não, porque quem tiver a tabela de correspondência ainda identifica as pessoas, e os dados seguem exigindo cuidado',
          'Sim, porque códigos não permitem identificar a pessoa de forma alguma',
          'Sim, desde que os códigos sejam trocados uma vez por ano',
          'Não, mas basta criptografar a coluna de códigos para que os dados sejam anônimos'
        ], 'Pseudonimização reduz o risco, mas não é anonimização: a ligação ainda é possível com informação adicional. Trocar códigos periodicamente ou criptografar a coluna não elimina essa possibilidade.'),
        mcq('q6', 'Qual é a vantagem da separação entre armazenamento e computação em serviços de dados?', 'c', [
          'A computação passa a funcionar sem custo, desde que os dados estejam em um lago',
          'O armazenamento deixa de precisar de criptografia, porque está separado',
          'O armazenamento é barato e constante, e a computação só é paga ao consultar',
          'As consultas ficam automaticamente mais rápidas, mesmo se forem mal escritas'
        ], 'Separar permite pagar computação só quando se consulta e guardar muito dado barato. A computação continua cobrada, a criptografia continua necessária e consultas ruins continuam caras.'),
        mcq('q7', 'Em que situação a ordem ELT (carregar o bruto e transformar dentro do armazém) costuma ser preferida à ETL?', 'a', [
          'Quando se quer guardar o bruto e reprocessar com regras novas depois',
          'Quando os dados são pequenos demais para serem guardados em um armazém',
          'Quando não há transformação a fazer nos dados',
          'Quando o armazém só aceita linhas já limpas e finais de cada consulta'
        ], 'ELT preserva o bruto e permite novas transformações sobre ele. Dados pequenos e ausência de transformação não definem a escolha, e armazéns que só aceitam o resultado final favorecem justamente o ETL.'),
        fill('q8', 'Complete o SQL para contar eventos por tipo de ação:', `SELECT acao, COUNT(*) FROM eventos GROUP BY ___`, ['acao', 'acao;'], 'GROUP BY acao agrupa as linhas por tipo de ação, e COUNT(*) conta quantas há em cada grupo.')
      ]
    },
    {
      id: 'cci-47-aprendizado-de-maquina-como-servico-visao',
      title: 'Aprendizado de máquina como serviço: a visão',
      goal: 'Distinguir treino e inferência, escolher entre serviços prontos e modelos próprios, proteger os dados enviados a terceiros e comparar o custo por uso com o custo fixo.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Treino e inferência',
            'Aprendizado de máquina é a técnica de fazer um programa aprender padrões a partir de exemplos, em vez de seguir regras escritas à mão. Duas fases: o TREINO ajusta o modelo usando muitos dados e costuma ser caro e ocasional; a INFERÊNCIA usa o modelo pronto para responder a uma entrada nova, como classificar uma foto ou resumir um texto, e acontece o tempo todo, com baixa latência. Quem usa um serviço pronto quase sempre só faz inferência; o treino já foi feito pelo provedor do serviço.'
          ),
          sl(
            'Serviços prontos x modelos próprios',
            'Serviços prontos de aprendizado de máquina (reconhecimento de fala, tradução, análise de imagens, geração de texto) são chamados por uma API, cobram por uso e dispensam equipe especializada. Modelos próprios, treinados ou ajustados por você, dão mais controle e podem ser melhores para um problema muito específico, mas exigem dados, equipe, infraestrutura e manutenção. Critério prático: comece pelo serviço pronto; migre para um modelo próprio quando os resultados não bastarem, o volume tornar o custo por uso alto ou os dados não puderem sair do seu ambiente.'
          ),
          sl(
            'Dados enviados a terceiros e privacidade',
            'Usar um serviço pronto significa ENVIAR dados a um terceiro. Pergunte: o contrato permite que o provedor use meus dados para treinar os modelos dele? Por quanto tempo ele os retém? Em qual região são processados (transferência internacional)? Quem é controlador e quem é operador? Minimize: envie só o necessário, retire ou mascare dados pessoais antes (e-mail, documento), e evite enviar dados sensíveis sem base legal e sem contrato adequado. Esses pontos são visão geral: a LGPD e os contratos têm detalhes que exigem orientação jurídica, e este curso não a substitui.'
          ),
          sl(
            'Simulação: máscara e ponto de equilíbrio',
            'O código abaixo (didático, em Python puro, com dados e preços fictícios) tem duas partes. Primeira: a função mascarar() troca por padrões o e-mail e o CPF de uma mensagem fictícia antes de enviá-la a um serviço de terceiros. Veja na saída que o nome «Ana» continua: mascarar por padrões não pega tudo, então a minimização deve vir também do que se coleta. Segunda: compara o custo por uso de um serviço pronto (0,002 por chamada) com um modelo próprio (custo fixo mensal de 1.500 mais 0,0002 por chamada) em quatro volumes e calcula o ponto de equilíbrio.',
            `import re

# 1) minimizar e mascarar antes de enviar texto a um servico de terceiros (dados ficticios)
def mascarar(texto):
    texto = re.sub(r"[\\w.+-]+@[\\w-]+\\.[\\w.]+", "[EMAIL]", texto)
    texto = re.sub(r"\\b\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2}\\b", "[CPF]", texto)
    return texto

msg = "Ola, sou a cliente Ana, meu email e usuario@example.com e meu CPF 000.000.000-00. Meu pedido atrasou."
print("original :", msg)
print("a enviar :", mascarar(msg))
print("obs: o nome 'Ana' continua; mascara por padroes nao pega tudo")

# 2) servico pronto (custo por uso) x modelo proprio (custo fixo + operacao), unidades ficticias
preco_por_chamada = 0.002
custo_fixo_mensal = 1500.0
custo_marginal = 0.0002
for chamadas in (100_000, 500_000, 1_000_000, 5_000_000):
    pronto = chamadas * preco_por_chamada
    proprio = custo_fixo_mensal + chamadas * custo_marginal
    melhor = "pronto" if pronto < proprio else "proprio"
    print(f"{chamadas:>9,} chamadas/mes: pronto {pronto:8.0f} | proprio {proprio:8.0f} -> {melhor}")
ponto = custo_fixo_mensal / (preco_por_chamada - custo_marginal)
print(f"ponto de equilibrio: cerca de {ponto:,.0f} chamadas por mes")

# Saída real desta execução:
# original : Ola, sou a cliente Ana, meu email e usuario@example.com e meu CPF 000.000.000-00. Meu pedido atrasou.
# a enviar : Ola, sou a cliente Ana, meu email e [EMAIL] e meu CPF [CPF]. Meu pedido atrasou.
# obs: o nome 'Ana' continua; mascara por padroes nao pega tudo
#   100,000 chamadas/mes: pronto      200 | proprio     1520 -> pronto
#   500,000 chamadas/mes: pronto     1000 | proprio     1600 -> pronto
# 1,000,000 chamadas/mes: pronto     2000 | proprio     1700 -> proprio
# 5,000,000 chamadas/mes: pronto    10000 | proprio     2500 -> proprio
# ponto de equilibrio: cerca de 833,333 chamadas por mes`
          ),
          sl(
            'Custo por uso x custo fixo',
            'No serviço pronto, o custo cresce em linha reta com o uso; em volume baixo é imbatível, porque você não paga estrutura parada. No modelo próprio, há um custo fixo (máquinas, equipe, manutenção) e um custo por chamada menor; acima de certo volume, o próprio compensa. O ponto de equilíbrio é o custo fixo dividido pela diferença entre os preços por chamada. A conta real deve incluir a equipe e a operação, que costumam ser o maior custo do modelo próprio, e a variação de preço do serviço pronto com o tempo.'
          ),
          sl(
            'Riscos e decisões automatizadas',
            'Modelos erram e podem refletir vieses dos dados em que foram treinados. Quando uma decisão afeta pessoas (crédito, seleção, atendimento), mantenha revisão humana, registre como o resultado foi usado, monitore a qualidade ao longo do tempo e informe as pessoas sobre o uso. A LGPD trata de decisões tomadas apenas por tratamento automatizado; consulte o jurídico sobre as obrigações no seu caso. Também cuide das entradas do modelo: textos de usuários podem tentar manipular o sistema, então nunca dê ao modelo acesso direto a segredos ou a ações irreversíveis sem controles.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um aplicativo envia a foto de um produto a um serviço pronto e recebe a categoria do produto. Qual fase de aprendizado de máquina está sendo usada pelo aplicativo?', 'b', [
          'Treino',
          'Inferência',
          'Anonimização',
          'Replicação'
        ], 'Usar um modelo já pronto para classificar uma entrada nova é inferência. Treino é a fase de ajustar o modelo com dados, anonimização é outro tema e replicação é cópia de dados.'),
        mcq('q2', 'Uma pequena equipe precisa traduzir textos simples e não tem especialistas em aprendizado de máquina. Qual é a abordagem mais razoável para começar?', 'b', [
          'Treinar um modelo próprio do zero, para ter o máximo de controle desde o começo',
          'Usar um serviço pronto por API e reavaliar se custo ou qualidade deixarem de servir',
          'Contratar uma infraestrutura de treino dedicada antes de testar qualquer serviço pronto',
          'Evitar qualquer automação, já que o aprendizado de máquina exige uma equipe enorme'
        ], 'Serviço pronto dispensa equipe especializada e infraestrutura, e permite validar o valor antes de investir. Treinar do zero ou montar infraestrutura antes de testar gera custo e prazo sem necessidade, e evitar automação ignora a opção simples.'),
        mcq('q3', 'Antes de enviar mensagens de clientes a um serviço de terceiros, qual conjunto de cuidados é o mais adequado?', 'b', [
          'Enviar a conversa completa, para a qualidade ser a melhor possível, e depois ver as regras',
          'Ler o contrato sobre uso e retenção dos dados, saber a região de processamento, minimizar e mascarar dados pessoais',
          'Confiar que o provedor sempre apaga tudo, sem consultar o contrato',
          'Remover só a assinatura de e-mail e enviar o restante do texto sem outras verificações'
        ], 'Contrato, região, retenção e minimização são o mínimo antes de compartilhar dados pessoais. Enviar tudo, confiar sem ler e remover só a assinatura deixam a privacidade ao acaso.'),
        fill('q4', 'Complete: a fase em que um modelo pronto responde a uma entrada nova se chama ___.', `# usar o modelo pronto para responder a uma nova entrada = ___`, ['inferência', 'inferencia'], 'Inferência é a fase de uso do modelo, diferente do treino, que ajusta o modelo.'),
        mcq('q5', 'Um serviço pronto custa 0,002 por chamada. Um modelo próprio custa 1.500 fixos por mês mais 0,0002 por chamada. Para 5.000.000 de chamadas por mês, qual é mais barato?', 'd', [
          'O serviço pronto, com 10.000 contra 12.500 do modelo próprio',
          'Os dois custam o mesmo, porque a diferença do preço por chamada é pequena',
          'O serviço pronto, porque dispensa custo fixo em qualquer volume de uso',
          'O modelo próprio, com 2.500 contra 10.000 do serviço pronto'
        ], 'Próprio: 1.500 + 5.000.000 × 0,0002 = 2.500. Pronto: 5.000.000 × 0,002 = 10.000. O custo fixo se dilui em volumes altos; as demais contas estão erradas.'),
        mcq('q6', 'A função mascarar() troca e-mails e CPFs por marcas, mas o nome da cliente continuou no texto. O que isso mostra?', 'a', [
          'Mascarar por padrões ajuda, mas não pega tudo, e a minimização deve acontecer também na coleta e no envio',
          'Que o nome não é dado pessoal e pode ser enviado a qualquer serviço',
          'Que o código está com erro e deveria apagar o texto inteiro',
          'Que basta criptografar o texto para o nome deixar de ser dado pessoal'
        ], 'Padrões pegam formatos conhecidos, mas dados livres como nomes escapam; por isso envie menos e revise. Nomes são dados pessoais, apagar tudo inutiliza o texto e criptografar o texto não muda sua natureza para o destinatário.'),
        mcq('q7', 'Um modelo é usado para sugerir se um cadastro de cliente deve ser aprovado. Qual é a postura mais adequada?', 'd', [
          'Deixar o modelo decidir sozinho, pois um modelo bem treinado dispensa acompanhamento',
          'Esconder dos clientes que um modelo participa da decisão, para evitar dúvidas',
          'Dar ao modelo acesso aos bancos de dados da empresa para melhorar os resultados',
          'Manter revisão humana, acompanhar a qualidade e consultar o jurídico sobre o caso'
        ], 'Decisões que afetam pessoas pedem revisão humana, monitoramento e orientação jurídica. Dispensar acompanhamento, esconder o uso ou dar acesso amplo aumentam riscos de erro, viés e vazamento.'),
        fill('q8', 'Complete: enviar dados a um serviço em outro país é uma transferência ___ de dados.', `# dados processados em outro país: transferência ___ de dados`, ['internacional'], 'Transferência internacional de dados é tema da LGPD que exige atenção ao contrato e à base legal; consulte o jurídico.')
      ]
    },
    {
      id: 'cci-48-privacidade-lgpd-e-conformidade-na-arquitetura',
      title: 'Privacidade, LGPD e conformidade na arquitetura',
      goal: 'Traduzir princípios de privacidade em decisões de arquitetura (minimização, retenção, residência, criptografia, acesso e auditoria) e verificá-los com um verificador simples.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'A LGPD em visão geral',
            'A Lei Geral de Proteção de Dados (Lei 13.709/2018) trata de dados pessoais: qualquer informação sobre uma pessoa identificada ou identificável. Em visão geral: o titular é a pessoa a quem os dados se referem; o controlador decide por que e como tratar os dados; o operador trata os dados em nome do controlador. Princípios incluem finalidade (usar os dados para um propósito claro), necessidade ou minimização (só o indispensável), segurança e transparência. Este curso é uma introdução técnica e NÃO substitui orientação jurídica; consulte profissionais do direito e o encarregado da sua organização.'
          ),
          sl(
            'Das regras às decisões de arquitetura',
            'Cada princípio vira escolhas técnicas. Minimização: coletar menos campos e guardar menos tempo. Retenção: definir prazo por tipo de dado e eliminar automaticamente, inclusive em backups e cópias. Residência: saber em que região os dados e as cópias ficam e se ela é permitida. Criptografia: em repouso e em trânsito. Acesso: por função, com menor privilégio e autenticação multifator. Auditoria: registrar quem acessou o quê e quando, sem gravar o conteúdo dos dados pessoais. Além disso, para atender a direitos do titular (como acesso e eliminação), é preciso saber ONDE estão os dados: inventário e mapa de fluxo.'
          ),
          sl(
            'Responsabilidade compartilhada e contratos',
            'Na nuvem, o provedor cuida da segurança da infraestrutura dele, e você continua responsável por configurar, proteger e tratar os dados corretamente. Contratos e termos de serviço definem papéis (controlador e operador), subprocessadores, locais de processamento, notificação de incidentes e destino dos dados no fim do contrato; leia e peça apoio jurídico. Certificações e relatórios de terceiros (ISO/IEC 27001, SOC 2 e outros) são evidências sobre controles do provedor, mas não tornam automaticamente a SUA aplicação adequada à lei.'
          ),
          sl(
            'Verificador executado',
            'O código abaixo (didático, em Python puro, dados fictícios) descreve três repositórios de dados com os campos finalidade, região, criptografia, retenção, acesso e auditoria, e uma política com regiões permitidas e retenção máxima. A função verificar() aplica regras: dados pessoais sem finalidade, sem prazo de retenção, fora da região permitida ou sem auditoria são apontados; também falta de criptografia em repouso e acesso aberto a todos. O repositório «marketing» é inseguro de propósito, para mostrar os achados.',
            `politica = {"regioes_permitidas": {"regiao-br-1", "regiao-br-2"}, "retencao_max_dias": 365}

repositorios = [
        {"nome": "cadastro", "dados": "pessoais", "finalidade": "entregar pedidos", "regiao": "regiao-br-1",
         "cripto_repouso": True, "retencao_dias": 365, "acesso": ["app-pedidos"], "auditoria": True},
        {"nome": "marketing", "dados": "pessoais", "finalidade": "", "regiao": "regiao-ext-9",
         "cripto_repouso": False, "retencao_dias": None, "acesso": ["*"], "auditoria": False},
        {"nome": "metricas", "dados": "anonimos", "finalidade": "capacidade", "regiao": "regiao-br-2",
         "cripto_repouso": True, "retencao_dias": 90, "acesso": ["equipe-sre"], "auditoria": True},
]

def verificar(r):
    achados = []
    if r["dados"] == "pessoais":
        if not r["finalidade"]:
            achados.append("sem finalidade declarada")
        if r["retencao_dias"] is None:
            achados.append("sem prazo de retencao")
        elif r["retencao_dias"] > politica["retencao_max_dias"]:
            achados.append("retencao acima da politica")
        if r["regiao"] not in politica["regioes_permitidas"]:
            achados.append("regiao fora da politica (revisar transferencia)")
        if not r["auditoria"]:
            achados.append("sem trilha de auditoria")
    if not r["cripto_repouso"]:
        achados.append("sem criptografia em repouso")
    if "*" in r["acesso"]:
        achados.append("acesso aberto a todos")
    return achados

for r in repositorios:
    achados = verificar(r)
    print(r["nome"], "->", "conforme a politica" if not achados else achados)

# Saída real desta execução:
# cadastro -> conforme a politica
# marketing -> ['sem finalidade declarada', 'sem prazo de retencao', 'regiao fora da politica (revisar transferencia)', 'sem trilha de auditoria', 'sem criptografia em repouso', 'acesso aberto a todos']
# metricas -> conforme a politica`
          ),
          sl(
            'O que o verificador não prova',
            'Um verificador automático ajuda a achar erros de configuração e deve rodar sempre que algo muda, mas NÃO prova conformidade com a lei: não sabe se a finalidade declarada é legítima, se há base legal, se o contrato está adequado ou se os direitos dos titulares são atendidos. Nenhum achado significa só que as regras codificadas passaram. Use-o como parte de um processo, com revisão por pessoas, avaliação de impacto quando o tratamento for de risco e responsável designado.'
          ),
          sl(
            'Boas práticas e erros comuns',
            'Boas práticas: mapear os dados, classificar, definir dono e finalidade para cada repositório, automatizar retenção, cifrar e controlar chaves, centralizar trilhas de auditoria em uma conta separada, treinar as equipes e ensaiar a resposta a incidentes de dados. Erros comuns: guardar «para o caso de precisar», copiar produção para testes, deixar backups sem prazo de retenção, registrar dados pessoais em logs, esquecer que ferramentas de terceiros (suporte, análise) também recebem dados, e tratar conformidade como projeto de uma vez em vez de rotina contínua.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma loja usa um serviço de e-mail em nuvem para enviar mensagens a seus clientes. Em visão geral, quais são os papéis típicos?', 'c', [
          'O provedor é o controlador e a loja é a titular dos dados dos clientes',
          'Os clientes são os controladores, porque os dados são deles, e a loja é a operadora',
          'A loja é o controlador, que decide a finalidade, e o serviço atua como operador',
          'Não há papéis, porque a LGPD só se aplica a empresas de tecnologia'
        ], 'Quem decide por que e como tratar é o controlador (a loja); quem trata em nome dele é o operador (o serviço). Titulares são os clientes, e a lei não se limita a empresas de tecnologia. Os detalhes de cada caso dependem de orientação jurídica.'),
        mcq('q2', 'Um formulário de cadastro de newsletter pede data de nascimento e endereço completo, que nunca são usados. Qual princípio está sendo ferido e qual a correção?', 'd', [
          'Criptografia; guardar os campos em um banco mais caro e protegido',
          'Disponibilidade; aumentar o número de réplicas para suportar mais campos',
          'Residência; mover o formulário para uma região mais barata',
          'Minimização; coletar só o necessário, removendo os campos'
        ], 'Pedir dados que não servem à finalidade fere a minimização; a correção é não coletá-los. Criptografia protege, mas não resolve o excesso; réplicas e região não tratam do problema.'),
        mcq('q3', 'Qual é uma boa prática de retenção para pedidos que contêm dados pessoais?', 'a', [
          'Prazo por tipo de dado e eliminação automática, inclusive em backups',
          'Guardar para sempre, porque o espaço na nuvem é barato e os dados podem ser úteis',
          'Eliminar só da base principal e manter cópias antigas em qualquer lugar',
          'Deixar cada funcionário decidir quando apagar, de acordo com o seu critério'
        ], 'A retenção precisa de prazo, automação e abrangência sobre cópias e backups. Guardar indefinidamente, apagar só uma cópia ou depender de critérios individuais fere a minimização e produz inconsistência.'),
        fill('q4', 'Complete: coletar apenas o necessário para a finalidade é o princípio da ___.', `# coletar só o necessário para a finalidade = princípio da ___`, ['minimização', 'minimizacao', 'necessidade'], 'Minimização (ou necessidade): limitar a coleta ao indispensável para a finalidade informada.'),
        mcq('q5', 'O verificador apontou, para o repositório «marketing», dados pessoais em uma região fora da política. Qual é a ação mais adequada?', 'b', [
          'Ignorar, porque a região não influencia nada na proteção dos dados',
          'Revisar a transferência: conferir contrato e base legal, ou migrar os dados para uma região permitida',
          'Apagar o aviso do verificador para que o relatório fique limpo',
          'Aumentar o tamanho das máquinas na região em que os dados estão'
        ], 'Dados fora da região permitida exigem revisão de contrato e base legal ou mudança de local. Ignorar, esconder o alerta ou mudar o tamanho das máquinas não resolve o achado.'),
        mcq('q6', 'Qual é a melhor definição de uma trilha de auditoria adequada à privacidade?', 'c', [
          'Gravar o conteúdo completo de cada consulta, incluindo os dados de clientes',
          'Registrar só as ações feitas por administradores, ignorando contas de aplicação',
          'Registrar quem acessou qual recurso e quando, sem gravar o conteúdo pessoal',
          'Manter registros por tempo ilimitado, sem acesso restrito, para facilitar consultas'
        ], 'A trilha serve para responsabilizar e investigar: quem, o quê, quando, sem copiar o conteúdo. Gravar dados pessoais nos logs, ignorar contas de aplicação ou deixar tudo sem acesso restrito cria novos riscos.'),
        mcq('q7', 'O verificador não apontou nenhum achado em um repositório. Qual conclusão é correta?', 'b', [
          'O repositório está plenamente de acordo com a LGPD e não precisa de revisão',
          'As regras codificadas passaram, mas isso não prova adequação à lei, que depende de finalidade, base legal e contratos',
          'O repositório está seguro contra qualquer ataque porque não houve achados',
          'O encarregado de dados não é mais necessário, porque o verificador o substitui'
        ], 'O verificador cobre só o que foi codificado: não avalia finalidade legítima, base legal ou direitos dos titulares. Também não garante segurança total nem dispensa pessoas responsáveis.'),
        fill('q8', 'Complete: a trilha que registra quem acessou o quê, sem gravar o conteúdo, é a trilha de ___.', `# quem acessou o quê e quando, sem o conteúdo: trilha de ___`, ['auditoria'], 'Trilha de auditoria: base para investigar incidentes e demonstrar controles, sem registrar dados pessoais.')
      ]
    },
    {
      id: 'cci-49-contas-organizacao-e-isolamento',
      title: 'Contas, organização e isolamento',
      goal: 'Separar ambientes e equipes em contas, entender políticas herdadas e raio de impacto e verificar regras de bloqueio herdadas com um verificador simples.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que várias contas',
            'Uma conta (ou assinatura, ou projeto, conforme o provedor) é um contêiner de recursos com fronteira de permissões, de custos e de limites. Colocar tudo em uma única conta mistura produção e testes, equipes e custos; um erro de configuração ou uma credencial vazada afeta tudo. Usar várias contas dá isolamento: o erro fica na conta onde ocorreu (raio de impacto menor), cada equipe vê só o seu, os custos são separados naturalmente e as cotas do provedor não são compartilhadas entre ambientes.'
          ),
          sl(
            'Organização em árvore e políticas herdadas',
            'As contas se agrupam em uma organização, em forma de árvore: a raiz, grupos (por exemplo produção e desenvolvimento) e as contas dentro deles. Políticas definidas em um nível valem para tudo abaixo (herança). Há dois tipos de política: as que PERMITEM (dão acesso a algo) e os guarda-corpos preventivos que PROÍBEM ações, mesmo se o administrador da conta quiser, como desativar a auditoria ou usar uma região não aprovada. Os guarda-corpos são um teto: a permissão final é o que é concedido e não está proibido por nenhum nível acima.'
          ),
          sl(
            'Padrões úteis de contas',
            'Padrão comum: contas separadas para produção e desenvolvimento (e homologação), por aplicação ou por equipe; uma conta de segurança e auditoria que recebe os registros de todas as outras (assim quem administra produção não consegue apagar a evidência); uma conta de rede compartilhada; e uma conta para backups. Cuidados: a conta administradora principal (raiz) deve ter autenticação multifator, não ser usada no dia a dia, ter credenciais guardadas com cuidado e gerar alerta quando usada. Para emergências, tenha um acesso controlado e auditado.'
          ),
          sl(
            'Verificador executado',
            'O código abaixo (didático, em Python puro, nomes fictícios) monta uma árvore com raiz, produção, desenvolvimento e duas contas. Cada nível define o que proíbe. A função proibido_para() sobe a árvore juntando as proibições de todos os níveis acima, e permitido() decide uma ação. Veja: na produção, excluir backup e desativar a auditoria são bloqueados (o segundo vem da raiz); em desenvolvimento, excluir backup é permitido porque a proibição só existe no grupo de produção, mas acessar dados de produção é bloqueado. A última linha mostra o raio de impacto: um erro em desenvolvimento afeta 25 dos 65 recursos.',
            `# arvore da organizacao: no -> pai
pai = {"raiz": None, "producao": "raiz", "desenvolvimento": "raiz",
       "conta-loja-prod": "producao", "conta-loja-dev": "desenvolvimento"}

# o que cada nivel PROIBE (guarda-corpo herdado)
proibe = {
    "raiz": {"desativar_auditoria", "usar_regiao_nao_aprovada"},
    "producao": {"excluir_backup", "criar_chave_de_acesso_longa"},
    "desenvolvimento": {"acessar_dados_de_producao"},
}

def proibido_para(conta):
    total, no = set(), conta
    while no:
        total |= proibe.get(no, set())
        no = pai[no]
    return total

def permitido(conta, acao):
    return acao not in proibido_para(conta)

for conta, acao in [("conta-loja-prod", "excluir_backup"),
                    ("conta-loja-prod", "desativar_auditoria"),
                    ("conta-loja-dev", "excluir_backup"),
                    ("conta-loja-dev", "acessar_dados_de_producao")]:
    print(f"{conta:16s} {acao:28s}", "permitido" if permitido(conta, acao) else "BLOQUEADO pela politica herdada")

# raio de impacto: um erro de configuracao fica na conta onde ocorreu
recursos = {"conta-loja-prod": 40, "conta-loja-dev": 25}
print("recursos afetados por um erro em dev:", recursos["conta-loja-dev"], "de", sum(recursos.values()), "no total")

# Saída real desta execução:
# conta-loja-prod  excluir_backup               BLOQUEADO pela politica herdada
# conta-loja-prod  desativar_auditoria          BLOQUEADO pela politica herdada
# conta-loja-dev   excluir_backup               permitido
# conta-loja-dev   acessar_dados_de_producao    BLOQUEADO pela politica herdada
# recursos afetados por um erro em dev: 25 de 65 no total`
          ),
          sl(
            'Raio de impacto e limites',
            'Raio de impacto é o quanto um erro ou invasão consegue alcançar. Com contas separadas, uma credencial de desenvolvimento vazada não alcança os recursos de produção, e um laço de repetição descontrolado que consome cota fica restrito a uma conta. Mas conta separada não é isolamento automático de rede: a conectividade entre contas é decidida por você, e permissões cruzadas (uma conta autorizando outra) devem ser mínimas e revisadas. O isolamento também ajuda na privacidade: dados pessoais ficam em contas específicas, com acesso restrito.'
          ),
          sl(
            'Erros comuns',
            'Erros comuns: tudo em uma conta «por enquanto»; criar contas sem padrão de nomes e sem dono, o que gera contas esquecidas e custos sem responsável; políticas de proibição excessivas que travam o trabalho legítimo, ou muito frouxas e sem efeito; esquecer a conta raiz sem multifator; e dar permissão administrativa ampla entre contas para resolver um problema rápido. Defina o desenho com antecedência, automatize a criação das contas com os guarda-corpos já aplicados e revise periodicamente.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a principal vantagem de separar produção e desenvolvimento em contas diferentes?', 'a', [
          'Erro ou credencial vazada em desenvolvimento não alcança diretamente a produção',
          'As contas de desenvolvimento passam a ter um desempenho melhor que as de produção',
          'O provedor deixa de cobrar pelos recursos de desenvolvimento nas contas separadas',
          'O desenvolvimento ganha acesso automático aos dados de produção para testes realistas'
        ], 'Contas distintas criam fronteiras de permissão e de impacto. Elas não mudam desempenho, não zeram cobrança e não devem dar acesso automático a dados de produção.'),
        mcq('q2', 'Uma política na raiz da organização proíbe desativar a auditoria. O administrador de uma conta de desenvolvimento tenta desativá-la. O que acontece?', 'c', [
          'A ação é permitida, porque o administrador da conta tem sempre a palavra final',
          'A ação é permitida só se feita em horário comercial',
          'A ação é bloqueada, porque a proibição vem de um nível acima e é herdada',
          'A ação é bloqueada só para contas de produção'
        ], 'Guarda-corpos herdados valem para todas as contas abaixo, inclusive contra administradores. Não dependem de horário nem se restringem à produção.'),
        mcq('q3', 'No verificador, a conta de desenvolvimento pode excluir backup, mas a de produção não. Por quê?', 'c', [
          'O verificador tem um erro, pois as duas contas deveriam ter a mesma permissão',
          'A conta de desenvolvimento tem permissão de administrador em toda a organização',
          'A proibição existe no grupo de produção e não é herdada por desenvolvimento',
          'A conta de produção não tem permissão alguma, só a de desenvolvimento tem'
        ], 'A herança vai de cima para baixo na própria linhagem: produção herda do grupo de produção, e desenvolvimento não. Não há erro e as demais explicações inventam permissões que o código não define.'),
        fill('q4', 'Complete: uma política definida na raiz vale para as contas abaixo por ___.', `# política definida na raiz vale para os níveis abaixo por ___`, ['herança', 'heranca'], 'Herança: os níveis abaixo recebem as políticas dos níveis acima, formando um teto de permissões.'),
        mcq('q5', 'Em uma organização com 65 recursos, 25 estão na conta de desenvolvimento e 40 na de produção. Um erro de configuração ocorre em desenvolvimento. O que isso mostra sobre o raio de impacto?', 'b', [
          'O erro alcança os 65 recursos, porque estão na mesma organização',
          'O erro alcança no máximo os 25 recursos da conta',
          'O erro alcança só 5 recursos, porque cada conta tem um limite fixo de 5',
          'Não há raio de impacto, porque contas separadas eliminam qualquer erro'
        ], 'A fronteira da conta limita o alcance do erro a 25 recursos. Estar na mesma organização não une as permissões, não há limite fixo de 5 e contas separadas reduzem o erro, mas não o eliminam.'),
        mcq('q6', 'Por que registros de auditoria de todas as contas são enviados a uma conta separada de segurança?', 'c', [
          'Para economizar armazenamento, porque registros ocupam menos espaço em uma conta só',
          'Para que os registros possam ser lidos livremente por qualquer pessoa da empresa',
          'Para que quem administra produção não apague a evidência',
          'Para dispensar a criptografia, já que a conta de segurança é segura por definição'
        ], 'Separar os registros protege a integridade da evidência. Não se trata de economia de espaço, os registros continuam com acesso restrito e criptografia continua necessária.'),
        mcq('q7', 'Qual é uma boa prática para a conta administradora principal (raiz) de uma organização?', 'b', [
          'Compartilhar a senha com toda a equipe de TI para facilitar a administração',
          'Ativar multifator, não usá-la no dia a dia e alertar quando for usada',
          'Usá-la para as tarefas diárias, para não precisar criar outras identidades',
          'Guardar a senha em um arquivo na área de trabalho de quem administra'
        ], 'A conta raiz tem poder máximo; multifator, uso mínimo e alerta reduzem o risco. Compartilhar a senha, uso diário e senha em arquivo exposto ampliam o dano de um vazamento.'),
        fill('q8', 'Complete: separar ambientes em contas reduz o raio de ___ de um erro ou invasão.', `# separar ambientes em contas reduz o raio de ___`, ['impacto'], 'Raio de impacto é o alcance de um erro ou ataque; fronteiras de conta o limitam.')
      ]
    },
    {
      id: 'cci-50-observabilidade-de-custos-e-finops',
      title: 'Observabilidade de custos e FinOps',
      goal: 'Alocar custos por etiqueta, ler relatórios, detectar anomalias e definir responsabilidade por custo, com uma simulação em unidades fictícias.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Custo também é telemetria',
            'Assim como se observa latência e erros, observa-se o custo. FinOps é a prática de gestão financeira da nuvem: engenharia, finanças e negócio decidem juntos, com dados, como usar a nuvem de forma econômica. O ciclo é: ver o custo (visibilidade), entender quem o causa (alocação), agir (otimizar) e repetir. Como na nuvem o gasto acontece a cada recurso ligado, sem alguém aprovar uma compra, é fácil perder o controle sem esse ciclo. Aqui o foco é a observação e a responsabilidade; as técnicas de redução vêm em outra lição do curso.'
          ),
          sl(
            'Alocação por etiqueta',
            'Alocar é atribuir cada custo a uma equipe, produto ou ambiente. A ferramenta básica é a etiqueta (tag): um par chave-valor em cada recurso, como equipe=loja ou ambiente=prod. Boas práticas: um conjunto pequeno e padronizado de chaves obrigatórias (equipe, ambiente, aplicação), aplicadas automaticamente na criação e verificadas por política; relatórios agrupados por etiqueta. Cuidados: valores inconsistentes («Loja», «loja», «lojas») quebram os relatórios; e etiquetas NÃO devem conter dados pessoais, como nome ou e-mail de uma pessoa, porque aparecem em faturas e relatórios vistos por muita gente: use o código da equipe.'
          ),
          sl(
            'Showback, chargeback e custos compartilhados',
            'Showback mostra a cada área quanto ela gasta, sem cobrar de fato; chargeback repassa o custo ao orçamento da área. O showback é o começo comum: cria consciência sem atrito. Alguns custos não têm um dono único: rede compartilhada, registros centralizados, suporte. Eles são divididos por uma regra explícita (por exemplo, proporcional ao uso ou ao consumo de cada equipe) para que ninguém considere a parcela comum como «de graça». A parcela sem etiqueta deve ser tratada como pendência a resolver, não como categoria permanente.'
          ),
          sl(
            'Simulação: alocação e anomalia',
            'O código abaixo (didático, em Python puro, valores em unidades fictícias) agrupa oito linhas de custo do mês por etiqueta de equipe, tratando as que não têm etiqueta como «SEM ETIQUETA», e imprime o valor e o percentual de cada grupo. Depois examina o custo diário de nove dias e marca como anomalia o dia que se afasta demais da mediana. Usa-se a mediana, e não a média, porque a mediana quase não é afetada pelo próprio valor anormal que se quer detectar. O limite (cinco vezes o desvio típico) é só ilustrativo e deve ser ajustado ao seu caso.',
            `import statistics

# linhas de custo do mes (unidades ficticias): recurso, etiqueta de equipe (ou None), custo
linhas = [
    ("vm-1", "loja", 300), ("vm-2", "loja", 280), ("banco-1", "loja", 450),
    ("vm-3", "entregas", 220), ("fila-1", "entregas", 60), ("disco-9", None, 120),
    ("vm-4", None, 90), ("bucket-1", "escola", 40),
]
por_equipe = {}
for _, equipe, custo in linhas:
    por_equipe[equipe or "SEM ETIQUETA"] = por_equipe.get(equipe or "SEM ETIQUETA", 0) + custo
total = sum(por_equipe.values())
for equipe, custo in sorted(por_equipe.items(), key=lambda x: -x[1]):
    print(f"{equipe:13s} {custo:5d}  {custo/total:5.1%}")

# anomalia: custo diario muito acima do que e tipico
diario = [100, 98, 103, 101, 99, 102, 100, 240, 101]
mediana = statistics.median(diario)
desvio = statistics.median(abs(x - mediana) for x in diario)
for dia, valor in enumerate(diario, 1):
    if abs(valor - mediana) > 5 * max(desvio, 1):
        print(f"dia {dia}: custo {valor} muito acima da mediana {mediana} -> investigar")

# Saída real desta execução:
# loja           1030  66.0%
# entregas        280  17.9%
# SEM ETIQUETA    210  13.5%
# escola           40   2.6%
# dia 8: custo 240 muito acima da mediana 101 -> investigar`
          ),
          sl(
            'Anomalias, orçamentos e alertas',
            'Uma anomalia de custo é um gasto diferente do padrão esperado: uma máquina esquecida ligada, um laço de repetição de uma função que se chama sem parar, um bucket público baixado por muita gente. Quanto mais cedo o alerta, menor o prejuízo. Configure orçamentos por equipe com alertas em percentuais do previsto (por exemplo, ao atingir parte do orçamento e na previsão de estourar), enviados ao DONO e não a uma caixa que ninguém lê, e com uma ação definida. Anomalias de custo também podem ser sinal de incidente de segurança, como uso indevido de credenciais; investigue com essa hipótese em mente.'
          ),
          sl(
            'Responsabilidade por custo',
            'Cada recurso precisa de um dono que responda por ele. Torne rotina: relatório mensal por equipe, reunião curta de revisão, lista de ações com dono e prazo, e indicadores de eficiência, como custo por pedido, que mostram se o gasto cresce de forma saudável. Quem cria o recurso vê o custo dele. Erros comuns: tratar o custo como assunto só das finanças, nenhuma etiqueta obrigatória, orçamento sem alerta, recursos de teste sem data para sumir (uma etiqueta de expiração ajuda) e cortar custo sem olhar confiabilidade e segurança.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a principal função das etiquetas (tags) na gestão de custos?', 'b', [
          'Criptografar os recursos para impedir acessos de pessoas não autorizadas',
          'Atribuir o custo de cada recurso a uma equipe ou produto, por relatório',
          'Reduzir automaticamente o preço por hora dos recursos que as recebem',
          'Substituir a necessidade de orçamentos e de alertas de custo'
        ], 'Etiquetas são metadados que viabilizam a alocação por equipe ou produto. Não criptografam, não alteram preços e não dispensam orçamentos e alertas.'),
        mcq('q2', 'Em um relatório, 210 de 1.560 unidades fictícias do mês estão sem etiqueta (cerca de 13,5%). Qual é a ação mais adequada?', 'a', [
          'Identificar os donos desses recursos e exigir etiquetas obrigatórias por política, tratando o valor como pendência',
          'Ratear o valor por igual entre as equipes e encerrar o assunto',
          'Apagar os recursos sem etiqueta imediatamente, antes de saber o que são',
          'Ignorar, porque 13,5% é uma parcela pequena demais para importar'
        ], 'O não alocado deve ser rastreado e reduzido com dono e política. Ratear às cegas esconde o problema, apagar sem saber pode derrubar serviços e ignorar deixa o desperdício sem responsável.'),
        mcq('q3', 'Uma área recebe todo mês um relatório com o que gasta na nuvem, mas o orçamento continua sendo pago pela área central de TI. Como se chama esse modelo?', 'a', [
          'Showback',
          'Chargeback',
          'Anomalia',
          'Rateio'
        ], 'No showback a área vê o custo sem pagá-lo; no chargeback o valor é repassado ao orçamento dela. Anomalia é um gasto fora do padrão, e rateio é a divisão de custos compartilhados.'),
        fill('q4', 'Complete: um gasto diário muito acima do padrão esperado é chamado de ___ de custo.', `# custo diário muito acima do típico = ___ de custo`, ['anomalia'], 'Anomalia de custo é o gasto fora do padrão, e merece investigação rápida.'),
        mcq('q5', 'Os custos diários foram 100, 98, 103, 101, 99, 102, 100, 240 e 101. Por que a mediana (101) é melhor que a média para detectar o dia 240?', 'd', [
          'Porque a mediana é sempre maior que a média, o que torna o alerta mais sensível',
          'Porque a média só funciona com mais de mil dias de histórico',
          'Porque a mediana é calculada com o último valor da série',
          'Porque a média é puxada pelo próprio valor anormal, e a mediana quase não muda'
        ], 'O valor 240 eleva a média (cerca de 116) e esconde parte do desvio; a mediana permanece perto do padrão normal. A relação entre as duas varia, a média não exige mil dias e a mediana usa todos os valores, não só o último.'),
        mcq('q6', 'Qual configuração de alerta de orçamento é a mais útil?', 'b', [
          'Um único alerta após o orçamento já ter sido ultrapassado no fim do mês',
          'Alertas em percentuais do previsto, ao dono da equipe, com ação definida',
          'Alertas enviados a uma caixa de e-mail compartilhada que ninguém acompanha',
          'Alertas sobre cada centavo de variação diária, em cada recurso'
        ], 'Alerta cedo, ao responsável e com ação previsível permite evitar o estouro. Alertar só depois do estouro, para uma caixa sem leitor ou a cada variação mínima gera atraso ou ruído.'),
        mcq('q7', 'Qual valor de etiqueta evita risco de privacidade?', 'd', [
          'responsavel=Maria da Silva, usuario@example.com',
          'solicitante=CPF 000.000.000-00',
          'dono=nome completo e telefone da pessoa',
          'equipe=loja'
        ], 'Etiquetas aparecem em faturas e relatórios vistos por muita gente; usar o código da equipe evita expor dados pessoais. Nome, e-mail, documento e telefone são dados pessoais que não precisam estar ali.'),
        fill('q8', 'Complete: cada recurso precisa de um ___ que responda pelo seu custo.', `# todo recurso tem um ___ que responde pelo custo`, ['dono', 'responsável', 'responsavel'], 'O dono (responsável) é quem decide manter, ajustar ou desligar o recurso e responde pelo seu custo.')
      ]
    },
    {
      id: 'cci-51-portabilidade-e-dependencia-de-fornecedor',
      title: 'Portabilidade e dependência de fornecedor',
      goal: 'Comparar serviços proprietários e padrões abertos, estimar o custo de saída e decidir quando aceitar a dependência, com uma matriz ponderada executada com valores fictícios.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é dependência de fornecedor',
            'Dependência de fornecedor (lock-in) é quando mudar de provedor ou de produto custa tão caro que, na prática, você fica. Ela vem de vários lugares: dados em formato difícil de exportar, interfaces (APIs) específicas do serviço usadas no código, habilidades da equipe voltadas a uma só plataforma, e contratos com prazos e multas. Não é pecado: toda escolha cria alguma dependência. O erro é depender sem perceber, sem calcular o preço da saída e sem plano.'
          ),
          sl(
            'Proprietário x padrão aberto',
            'Serviço proprietário tem interface própria do provedor: costuma ser mais produtivo e integrado, mas seu código fica preso a ele. Padrão aberto usa interfaces e formatos conhecidos por vários produtos, como SQL, protocolos de mensagens amplamente adotados e imagens de contêiner padronizadas, o que facilita trocar. Há opções intermediárias: um serviço gerenciado que fala um protocolo aberto (você ganha a operação do provedor e mantém a porta de saída), e a opção autogerenciada sobre padrões abertos (mais portável, mais trabalho). Confira, na documentação do provedor, o que cada serviço suporta na versão em uso.'
          ),
          sl(
            'Custo de saída',
            'O custo de saída é tudo o que se paga para sair: transferir os dados (a saída de dados costuma ser cobrada), reescrever as partes ligadas ao serviço proprietário, retreinar a equipe, operar os dois ambientes em paralelo durante a transição e o risco de erro. Estimar esse custo ANTES de escolher transforma a dependência em uma decisão consciente: se o custo de saída é baixo, aceita-se a dependência com mais tranquilidade; se é enorme, o benefício do serviço precisa ser enorme também. Contratos também contam: leia sobre exportação de dados, prazos, devolução e eliminação ao encerrar.'
          ),
          sl(
            'Matriz executada com valores fictícios',
            'O código abaixo (didático, em Python puro, notas e preços inventados) tem duas partes. Uma matriz de decisão: quatro critérios com pesos (produtividade 4, custo de saída 3, habilidades da equipe 2, desempenho 1) e notas de 1 a 5 para três opções; a pontuação é a soma de nota × peso, de no máximo 50. Depois, uma função que calcula o custo de saída em unidades fictícias: 2.000 GB a 0,09 por GB de saída mais horas de reescrita a 40 por hora, comparando 900 horas (serviço proprietário) com 120 horas (protocolo aberto). Mudar os pesos muda o resultado: a matriz explicita critérios, não decide por você.',
            `# valores ficticios: nota de 1 a 5 por criterio e peso (soma dos pesos = 10)
criterios = {"produtividade": 4, "custo de saida": 3, "habilidades da equipe": 2, "desempenho": 1}
opcoes = {
    "servico proprietario": {"produtividade": 5, "custo de saida": 1, "habilidades da equipe": 4, "desempenho": 5},
    "gerenciado com protocolo aberto": {"produtividade": 4, "custo de saida": 4, "habilidades da equipe": 4, "desempenho": 4},
    "autogerenciado, padrao aberto": {"produtividade": 2, "custo de saida": 5, "habilidades da equipe": 3, "desempenho": 4},
}
for nome, notas in opcoes.items():
    pontos = sum(notas[c] * p for c, p in criterios.items())
    print(f"{nome:34s} {pontos:3d} / {5 * sum(criterios.values())}")

# custo de saida em unidades ficticias
def custo_saida(gb, preco_gb_saida, horas_reescrita, preco_hora):
    return gb * preco_gb_saida + horas_reescrita * preco_hora

for nome, gb, horas in [("proprietario", 2000, 900), ("protocolo aberto", 2000, 120)]:
    print(f"sair de {nome}: {custo_saida(gb, 0.09, horas, 40):.0f} U$ ficticios")

# Saída real desta execução:
# servico proprietario                36 / 50
# gerenciado com protocolo aberto     40 / 50
# autogerenciado, padrao aberto       33 / 50
# sair de proprietario: 36180 U$ ficticios
# sair de protocolo aberto: 4980 U$ ficticios`
          ),
          sl(
            'Quando aceitar a dependência',
            'Aceitar é razoável quando: o serviço proprietário poupa muito esforço operacional ou tempo de lançamento; o custo de saída estimado é tolerável diante do benefício; os dados podem ser exportados em formatos abertos; a funcionalidade é um diferencial real; ou a equipe é pequena demais para operar a alternativa com segurança (operar mal é um risco de segurança). Evite quando: o serviço guarda o núcleo do negócio sem forma de exportar, ou o custo de saída supera o benefício. Muitas empresas adotam uma regra: dependência é aceitável se há dono, custo de saída estimado e plano de saída documentado.'
          ),
          sl(
            'Como reduzir o custo de saída',
            'Medidas práticas: exportar periodicamente os dados em formatos abertos e TESTAR a importação em outro lugar; usar padrões abertos nas partes mais valiosas (dados, contêineres, SQL); isolar as chamadas ao serviço proprietário em uma camada do código, de modo que a troca mexa em poucos pontos; documentar o plano de saída e atualizá-lo. Cuidado com o exagero: abstrair tudo para ser portável tem custo de desenvolvimento e pode eliminar as vantagens do serviço, então proteja o que importa. Para o contexto de vários provedores, o curso de Modelos de Nuvem trata do multicloud e do lock-in.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que é dependência de fornecedor (lock-in)?', 'a', [
          'Quando sair do provedor custa tanto que, na prática, a troca é evitada',
          'Contrato que impede que o provedor altere os preços do serviço durante o prazo',
          'Uso de mais de um provedor ao mesmo tempo, para distribuir os riscos',
          'Obrigação legal de guardar os dados dos clientes por um período mínimo'
        ], 'Lock-in é o custo de saída que prende o cliente. Preço fixo é uma cláusula contratual, usar mais de um provedor é multicloud e guarda de dados é obrigação de retenção.'),
        mcq('q2', 'Sair de um serviço proprietário exige transferir 2.000 GB a 0,09 por GB de saída e reescrever o código em 900 horas a 40 por hora. Qual é o custo de saída em unidades fictícias?', 'a', [
          '36.180',
          '3.780',
          '18.180',
          '40.000'
        ], '2.000 × 0,09 = 180 e 900 × 40 = 36.000, somando 36.180. As outras opções erram horas, preço de saída ou somam valores que não aparecem no enunciado.'),
        mcq('q3', 'Em qual situação aceitar a dependência de um serviço proprietário é mais razoável?', 'a', [
          'Quando o serviço poupa muito trabalho operacional, o custo de saída é tolerável e os dados podem ser exportados',
          'Quando ele guarda o núcleo do negócio e não oferece forma de exportar os dados',
          'Quando ninguém sabe estimar o custo de saída, mas o serviço é popular entre empresas',
          'Quando o contrato proíbe a retirada dos dados ao final, mas oferece desconto alto'
        ], 'Benefício claro, custo de saída conhecido e dados exportáveis tornam a dependência uma escolha consciente. Núcleo sem exportação, custo desconhecido e contrato que bloqueia dados são sinais de risco, mesmo com popularidade ou desconto.'),
        fill('q4', 'Complete: o custo de ___ é o que se paga para deixar um fornecedor e migrar para outro.', `# o custo de ___ inclui transferir dados, reescrever e retreinar`, ['saída', 'saida'], 'Custo de saída: transferência de dados, reescrita, treinamento, operação em paralelo e risco de erro.'),
        mcq('q5', 'Na matriz do exemplo, as pontuações (máximo 50) foram 36 para o serviço proprietário, 40 para o gerenciado com protocolo aberto e 33 para o autogerenciado. Se a equipe mudar os pesos, dando muito mais importância à produtividade e quase ignorando o custo de saída, o que pode ocorrer?', 'b', [
          'O resultado continua igual, porque a matriz é um cálculo objetivo e não depende dos pesos',
          'O resultado pode mudar, pois os pesos refletem prioridades',
          'A pontuação máxima passa a ser 100, e as notas deixam de importar',
          'A opção autogerenciada vence automaticamente, porque é a mais portável'
        ], 'A matriz organiza a decisão, mas os pesos expressam prioridades; mudá-los pode favorecer o serviço proprietário. A pontuação máxima depende dos pesos, não de um valor fixo, e a opção autogerenciada tem a menor nota de produtividade.'),
        mcq('q6', 'Qual medida reduz de verdade o custo de saída sem abrir mão do serviço gerenciado?', 'd', [
          'Guardar a senha do administrador em um arquivo, para acessar rápido na hora da saída',
          'Escrever as chamadas do código por uma camada genérica que oculta tudo, sem exceção',
          'Assinar um contrato de prazo mais longo para ganhar desconto adicional',
          'Exportar os dados em formato aberto com frequência e testar a importação'
        ], 'Dados exportáveis e importação testada mantêm a porta de saída aberta. Senha em arquivo é um risco de segurança, abstrair tudo gera custo e perde vantagens e prazo mais longo aumenta a prisão.'),
        mcq('q7', 'Antes de contratar um serviço, o que convém verificar no contrato sobre o fim do relacionamento?', 'a', [
          'Formato e prazo de exportação dos dados e eliminação depois da saída',
          'Só o nome comercial do plano e o logotipo que será exibido no painel',
          'O valor do primeiro mês, porque o resto não tem impacto na saída',
          'O número de funcionários do provedor, para estimar o tamanho dele'
        ], 'Exportação e eliminação definem se você consegue sair e se seus dados deixam de existir lá. Nome do plano, primeiro mês e tamanho do provedor não dizem nada sobre a saída.'),
        fill('q8', 'Complete: dados exportados em formato ___ facilitam mudar de fornecedor.', `# dados exportados em formato ___ facilitam a mudança de fornecedor`, ['aberto', 'abertos'], 'Formatos abertos podem ser lidos por vários produtos, reduzindo o custo de saída.')
      ]
    },
    {
      id: 'cci-52-estudos-de-caso-de-arquitetura',
      title: 'Estudos de caso de arquitetura',
      goal: 'Aplicar o que foi aprendido a três casos fictícios (loja virtual, aplicativo de entregas e portal escolar), com requisitos, escolhas, riscos, custos, segurança e privacidade, e usar uma lista de verificação de revisão.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Como ler os casos',
            'Os três casos a seguir são FICTÍCIOS, inventados para treino; nomes, números e escolhas são ilustrativos e não representam empresas reais nem receitas prontas. Cada um parte de requisitos (o que o negócio exige), passa pelas escolhas de arquitetura, aponta riscos, comenta custos em termos qualitativos e fecha com segurança e privacidade. A boa arquitetura nasce dos requisitos e dos trade-offs, e não da lista de serviços que a equipe conhece. Em cada caso, pergunte: o que muda se o requisito mudar?'
          ),
          sl(
            'Caso 1: loja virtual',
            'Requisitos: picos fortes em datas promocionais, pedidos não podem ser perdidos, pagamento seguro, dados de clientes. Escolhas: balanceador e instâncias em duas zonas com escala automática; cache para o catálogo; fila entre o recebimento do pedido e o processamento (pico não derruba o sistema, pedidos esperam); banco relacional gerenciado com réplica em outra zona e backups testados; pagamento delegado a um serviço especializado, de modo que dados de cartão não passem pelos sistemas da loja. Riscos: estoque inconsistente (use idempotência e controle de concorrência), ataque de repetição de pedidos (limite de taxa). Custos: base reservada para o uso estável e escala sob demanda para os picos. Privacidade: retenção definida para dados de clientes, registros sem dados pessoais.'
          ),
          sl(
            'Caso 2: aplicativo de entregas',
            'Requisitos: acompanhar entregadores em tempo real, picos na hora do almoço e do jantar, atualização rápida do status do pedido. Escolhas: eventos de localização e de status em uma plataforma de mensagens; processamento por consumidores que escalam com a fila; cache de posições recentes; banco para pedidos e outro, otimizado para séries de tempo, para o histórico; escala automática com limites e alertas por orçamento de erros. Riscos: mensagens duplicadas (consumidores idempotentes), picos que enchem a fila (monitorar atraso), custos de tráfego. Privacidade: localização é dado pessoal; minimize a precisão e o tempo de guarda, apague ou agregue o histórico após a entrega, e restrinja quem acessa. Custos: pagar pelo uso na ponta e evitar capacidade fixa para o pico.'
          ),
          sl(
            'Caso 3: portal escolar',
            'Requisitos: acesso por professores, alunos e responsáveis; picos em períodos de matrícula e de notas; orçamento pequeno; dados de crianças e adolescentes. Escolhas: plataforma gerenciada (PaaS) para reduzir operação, banco gerenciado com backup e restauração testados, autenticação com multifator para a equipe e perfis de acesso por papel (um professor vê só as suas turmas), conteúdo estático por rede de entrega. Riscos: equipe pequena e erro de configuração, exposição de notas, perda de dados. Privacidade: a LGPD prevê cuidados reforçados para dados de crianças e adolescentes; confirme bases legais, contratos e avisos com a orientação jurídica da escola, que este curso não substitui. Custos: dimensionar para o uso real e desligar ambientes fora de uso.'
          ),
          sl(
            'Lista de verificação de revisão',
            'Uma revisão de arquitetura percorre uma lista de perguntas: há mais de uma zona? Há backup com restauração testada? Criptografia em repouso e em trânsito? Identidades com menor privilégio e multifator? Etiquetas de custo e dono? Registros sem dados pessoais e alertas úteis? Prazo de retenção para dados pessoais? O código abaixo (didático, em Python puro) guarda a lista e os itens atendidos por cada caso, imprime a contagem e as lacunas. Os itens «atendidos» foram escolhidos para o exercício e NÃO descrevem os casos acima por completo; nos casos reais a lista seria preenchida pela equipe.',
            `CHECKLIST = {
    "multi_zona": "app e banco em mais de uma zona",
    "backup_testado": "backup com restauracao testada",
    "cripto": "criptografia em repouso e em transito",
    "privilegio_minimo": "identidades com privilegio minimo e MFA",
    "etiquetas": "etiquetas de custo e dono",
    "observabilidade": "registros sem dados pessoais, metricas e alertas",
    "retencao": "prazo de retencao definido para dados pessoais",
}

casos = {
    "loja virtual": {"multi_zona", "backup_testado", "cripto", "privilegio_minimo", "etiquetas", "observabilidade"},
    "app de entregas": {"multi_zona", "cripto", "etiquetas", "observabilidade", "retencao"},
    "portal escolar": {"cripto", "privilegio_minimo", "backup_testado"},
}

for nome, atendidos in casos.items():
    faltam = [CHECKLIST[k] for k in CHECKLIST if k not in atendidos]
    print(f"{nome}: {len(atendidos)}/{len(CHECKLIST)} itens")
    for f in faltam:
        print("   falta:", f)

# Saída real desta execução:
# loja virtual: 6/7 itens
#    falta: prazo de retencao definido para dados pessoais
# app de entregas: 5/7 itens
#    falta: backup com restauracao testada
#    falta: identidades com privilegio minimo e MFA
# portal escolar: 3/7 itens
#    falta: app e banco em mais de uma zona
#    falta: etiquetas de custo e dono
#    falta: registros sem dados pessoais, metricas e alertas
#    falta: prazo de retencao definido para dados pessoais`
          ),
          sl(
            'Revisando em equipe',
            'Revise em grupo, com quem opera, quem desenvolve, quem cuida de segurança e quem responde pelo negócio. Comece pelos requisitos (disponibilidade, RPO e RTO, volume, orçamento, dados), registre decisões e suas razões (o porquê vale mais que o quê), liste riscos aceitos com dono e prazo e planeje como saber se a arquitetura continua adequada (indicadores, alertas, revisão periódica). Armadilhas: escolher serviços antes de entender o problema, projetar para um pico improvável, esquecer privacidade e retenção, e não reservar tempo para testar a recuperação e as mudanças. O curso termina aqui no nível intermediário; no avançado, estes temas voltam com mais profundidade.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Na loja virtual fictícia, o sistema recebe picos fortes em promoções e não pode perder pedidos. Qual escolha ajuda diretamente nessas duas exigências?', 'b', [
          'Um servidor único e muito grande, dimensionado para o pico, ligado o ano inteiro',
          'Uma fila entre o recebimento e o processamento dos pedidos, com consumidores escalando conforme a fila',
          'Cache de catálogo como única proteção, dispensando fila e banco',
          'Desativar a escala automática nas promoções, para manter o custo previsível'
        ], 'A fila absorve picos e guarda os pedidos até serem processados, e a escala dos consumidores acompanha o volume. Servidor único não tolera falha, cache sozinho não guarda pedidos e desligar a escala prejudica o atendimento no pico.'),
        mcq('q2', 'No aplicativo de entregas fictício, o histórico de localização do entregador já não tem uso depois que a entrega é concluída. Qual é a conduta mais adequada?', 'b', [
          'Guardar a trilha completa indefinidamente, caso um dia seja útil para estudos',
          'Apagar ou agregar o histórico, sem identificar a pessoa, com retenção definida',
          'Compartilhar a trilha com as equipes da empresa para facilitar análises',
          'Colocar o nome do entregador nas etiquetas dos recursos para encontrar os dados depois'
        ], 'Localização é dado pessoal; manter só o necessário e pelo tempo necessário segue minimização e retenção. Guardar para sempre, abrir o acesso a todos ou espalhar nomes em etiquetas aumenta os riscos.'),
        mcq('q3', 'No portal escolar fictício, os dados são de crianças e adolescentes. Qual conjunto de medidas é o mais adequado?', 'c', [
          'Um perfil único de administrador para todos os funcionários, a fim de simplificar o suporte',
          'Deixar as notas acessíveis por um endereço público, para facilitar o acesso dos responsáveis',
          'Perfis por papel, multifator para a equipe, retenção definida e orientação jurídica',
          'Dispensar a revisão jurídica porque o portal é interno da escola'
        ], 'Dados de menores pedem cuidado reforçado: acesso mínimo por papel, multifator, retenção e apoio jurídico. Perfil único, página pública e dispensa de revisão expõem os dados.'),
        fill('q4', 'Complete: a lacuna da lista é «falta: prazo de ___ definido para dados pessoais».', `# falta: prazo de ___ definido para dados pessoais`, ['retenção', 'retencao'], 'Prazo de retenção define por quanto tempo os dados pessoais são guardados antes de serem eliminados.'),
        mcq('q5', 'Uma revisão do portal escolar mostrou que faltam, entre outros, registros sem dados pessoais e prazo de retenção. Do ponto de vista de privacidade, o que isso significa?', 'd', [
          'Nada de relevante, porque são itens estéticos da lista de verificação',
          'Que o portal pode armazenar os dados em qualquer região sem restrições',
          'Que o portal está pronto, pois a ausência de itens indica simplicidade',
          'Risco de dados de alunos vazarem e ficarem guardados demais'
        ], 'Logs com dados pessoais e retenção indefinida ferem minimização e segurança. Os itens não são estéticos, não liberam região e simplicidade não substitui os controles.'),
        mcq('q6', 'Por que, no aplicativo de entregas, convém pagar pelo uso na ponta e evitar capacidade fixa dimensionada para o pico do almoço?', 'c', [
          'Porque capacidade fixa não consegue atender a pico algum, por menor que seja',
          'Porque a escala automática dispensa o monitoramento de filas e de erros',
          'Porque o pico é curto e capacidade fixa ficaria ociosa e cara fora dele',
          'Porque o custo por uso é menor que o custo de capacidade reservada'
        ], 'Picos curtos favorecem escala sob demanda; capacidade fixa para o pico fica parada fora dele. Capacidade fixa pode atender picos (a custo alto), a escala ainda exige monitoramento e o custo por uso nem sempre é menor.'),
        mcq('q7', 'Qual é a melhor forma de iniciar uma revisão de arquitetura em equipe?', 'c', [
          'Pela lista de serviços que a equipe já conhece, para ganhar tempo',
          'Pela escolha do provedor mais popular, para reduzir a necessidade de análise',
          'Pelos requisitos, registrando decisões, riscos aceitos e responsáveis',
          'Pelo orçamento máximo, deixando disponibilidade e privacidade para a produção'
        ], 'Requisitos orientam as escolhas e permitem avaliar trade-offs; decisões e riscos registrados com dono evitam surpresas. Começar por serviços conhecidos, popularidade ou só orçamento deixa de lado as exigências reais.'),
        fill('q8', 'Complete: a escolha dos serviços deve partir dos ___ do negócio.', `# a escolha de serviços deve partir dos ___ do negócio`, ['requisitos'], 'Requisitos de disponibilidade, desempenho, segurança, privacidade e custo guiam as escolhas, e não o contrário.')
      ]
    },
  ]
};

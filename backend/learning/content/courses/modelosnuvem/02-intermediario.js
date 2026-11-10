// Módulo "Nuvem Intermediário" do curso de Modelos de Nuvem (SaaS, IaaS, PaaS) — nível intermediário.
// Cada lição tem 8 questões (3 múltipla escolha + 1 lacuna, duas vezes). Ver ../../index.js para
// o formato e a validação de boot. Conceitual: exemplos executáveis são simulações em Python (biblioteca
// padrão) com saída real; comandos e arquivos de provedores são ilustrativos. Dados, custos, IPs
// (faixas de documentação) e domínios são fictícios; segredos sempre <placeholder>; nenhuma marca,
// versão, preço ou estatística é afirmada. LGPD só em visão geral, sem substituir orientação jurídica.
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
  id: 'intermediario-modelosnuvem',
  levelKey: 'intermediate',
  order: 2,
  title: 'Nuvem Intermediário',
  subtitle: 'Modelo do NIST, IaaS em profundidade, redes virtuais, balanceamento, escala, alta disponibilidade, recuperação de desastres, PaaS, contêineres e serverless',
  accent: '#06b6d4',
  lessons: [
    {
      id: 'mni-01-modelo-de-referencia-do-nist',
      title: 'O modelo de referência do NIST',
      goal: 'Conhecer a definição de computação em nuvem do NIST (5 características, 3 modelos de serviço, 4 de implantação), mapear serviços reais a ela e reconhecer seus limites.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Uma definição que virou referência',
            'O NIST (instituto de padrões dos Estados Unidos) publicou uma definição curta de computação em nuvem que até hoje serve de vocabulário comum para fornecedores, clientes e cursos. Ela diz que nuvem é um modelo para acesso, pela rede e sob demanda, a um conjunto compartilhado de recursos de computação (redes, servidores, armazenamento, aplicações, serviços) que podem ser reservados e liberados rapidamente, com pouco esforço de gerenciamento. A definição tem três partes: 5 características essenciais, 3 modelos de serviço e 4 modelos de implantação. Ela é uma referência conceitual, não uma norma que um produto "cumpre" ou "não cumpre". Erro comum: tratar a definição como certificação ("este serviço é NIST"). Ela só ajuda a descrever e comparar.'
          ),
          sl(
            'As 5 características essenciais',
            '1) Autoatendimento sob demanda: o cliente cria e remove recursos sozinho, pelo painel ou por API, sem abrir chamado e conversar com uma pessoa. 2) Amplo acesso pela rede: os recursos são acessados por mecanismos padrão (navegador, aplicativo, API) a partir de vários tipos de dispositivo. 3) Agrupamento de recursos: o provedor reúne recursos físicos em um grande conjunto compartilhado entre clientes (multi-inquilino), e o cliente em geral não escolhe o equipamento exato. 4) Elasticidade rápida: a capacidade aumenta e diminui rapidamente, muitas vezes de forma automática, e para o cliente parece ilimitada. 5) Serviço medido: o uso é medido, controlado e informado, e é isso que permite cobrar só pelo consumido. Se uma delas falta (por exemplo, para ter mais capacidade você espera semanas por um técnico), o ambiente pode ser virtualizado, mas não é nuvem no sentido do NIST.'
          ),
          sl(
            'Os 3 modelos de serviço',
            'Os modelos de serviço descrevem O QUE o cliente consome e, portanto, o que ainda administra. IaaS (infraestrutura como serviço): o cliente recebe computação, armazenamento e rede virtuais e administra sistema operacional, programas e dados. PaaS (plataforma como serviço): o cliente publica o seu código em um ambiente de execução gerenciado e cuida só da aplicação e dos dados. SaaS (software como serviço): o cliente usa uma aplicação pronta, como um webmail, e administra apenas o uso, a configuração e as contas. Quanto mais "alto" o modelo, menos o cliente administra e menos controle ele tem. Erro comum: achar que um é "melhor" que o outro; são trocas entre controle e trabalho.'
          ),
          sl(
            'Os 4 modelos de implantação',
            'Os modelos de implantação descrevem ONDE a nuvem roda e PARA QUEM. Nuvem pública: oferecida ao público em geral por um provedor, em infraestrutura dele. Nuvem privada: usada por uma única organização, que pode operá-la ela mesma ou contratar alguém para isso. Nuvem comunitária: compartilhada por organizações com interesses em comum (por exemplo, requisitos regulatórios parecidos). Nuvem híbrida: combinação de duas ou mais infraestruturas distintas (por exemplo, privada e pública) ligadas por tecnologia que permite mover dados e aplicações entre elas. Modelo de serviço e modelo de implantação são eixos independentes: um IaaS pode ser público ou privado.'
          ),
          sl(
            'Mapeando serviços reais ao modelo',
            'Para classificar um serviço, use uma pergunta prática: "o que o cliente ainda precisa administrar?". Se ele administra o sistema operacional, é IaaS. Se só envia o código da aplicação, é PaaS. Se só usa o programa e configura contas e dados, é SaaS. O código abaixo é uma simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A função recebe a lista do que o cliente administra e devolve o modelo mais provável; o dicionário "servicos" descreve exemplos genéricos (nomes inventados). A saída abaixo foi obtida de verdade ao executar o código.',
            `def classificar(administra):
    if 'sistema_operacional' in administra:
        return 'IaaS'
    if 'codigo_da_aplicacao' in administra:
        return 'PaaS'
    return 'SaaS'

servicos = {
    'maquina virtual avulsa': ['sistema_operacional', 'codigo_da_aplicacao', 'dados'],
    'plataforma que recebe o codigo': ['codigo_da_aplicacao', 'dados'],
    'webmail no navegador': ['contas_e_configuracao'],
}
for nome, adm in servicos.items():
    print(nome, '->', classificar(adm))

# Saída real (executado nesta máquina):
# maquina virtual avulsa -> IaaS
# plataforma que recebe o codigo -> PaaS
# webmail no navegador -> SaaS`
          ),
          sl(
            'Limites do modelo',
            'O modelo do NIST é de 2011 e foi pensado para um mundo mais simples. Por isso: (a) serviços como funções sob demanda (FaaS) e contêineres como serviço não têm um nome próprio entre os três modelos; encaixam-se por aproximação (FaaS como um PaaS levado ao extremo, por exemplo) ou ganham siglas novas; (b) as fronteiras são borradas: um banco de dados gerenciado tem cara de PaaS, mas muita gente o trata como SaaS; (c) o modelo não diz nada sobre custo, segurança, desempenho ou qualidade, nem sobre responsabilidade legal. Use-o como mapa de vocabulário, e sempre leia o contrato e a documentação do serviço real. Quanto à segurança e à privacidade, a classificação só indica quem administra o quê; os dados pessoais continuam sob responsabilidade de quem os controla, conforme a LGPD (visão geral, sem substituir orientação jurídica).'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma empresa recebe, por relatório mensal, o total de horas de máquina virtual e de gigabytes armazenados que usou, e é cobrada por esses números. Qual característica essencial do NIST isso ilustra?', 'b', [
          'Agrupamento de recursos',
          'Serviço medido',
          'Amplo acesso pela rede',
          'Autoatendimento sob demanda'
        ], 'O consumo é medido, controlado e informado, e é isso que sustenta cobrar só pelo usado. O agrupamento trata do compartilhamento do hardware, o amplo acesso trata de como se chega ao serviço e o autoatendimento trata de o cliente criar recursos sozinho.'),
        mcq('q2', 'Uma analista cria um servidor virtual pelo painel em poucos minutos, sem abrir chamado nem falar com o fornecedor. Qual característica do NIST isso demonstra?', 'd', [
          'Elasticidade rápida, porque o servidor aumentou de tamanho sozinho durante um pico de uso',
          'Serviço medido, porque o painel mostra o custo do servidor criado',
          'Agrupamento de recursos, porque o servidor roda em um equipamento compartilhado com outros clientes',
          'Autoatendimento sob demanda, pois criou o recurso sozinha, sem ajuda do fornecedor'
        ], 'Criar e remover recursos sozinho, sem intervenção humana do provedor, é o autoatendimento sob demanda. Nenhum dos outros fatos do cenário descreve isso: não houve pico, nem foi pedido o custo, nem se falou de compartilhamento.'),
        mcq('q3', 'Uma equipe recebe uma máquina virtual vazia e instala o sistema operacional, o servidor web e o seu programa. Que modelo de serviço ela está consumindo?', 'b', [
          'PaaS, porque o servidor web já vem pronto e a equipe só ajusta a configuração',
          'IaaS, porque a equipe administra o sistema operacional e tudo o que roda acima dele',
          'SaaS, porque o provedor sempre entrega um recurso que já funciona pela internet',
          'FaaS, porque a máquina só é cobrada enquanto está ligada'
        ], 'Quando o cliente administra o sistema operacional, o modelo é IaaS. Em PaaS o ambiente de execução já vem pronto, em SaaS o cliente nem toca no software, e FaaS é outro formato, de funções disparadas por eventos.'),
        fill('q4', 'Os 4 modelos de implantação do NIST são pública, privada, comunitária e ___ (combinação de duas ou mais infraestruturas distintas).', `modelos = ['publica', 'privada', 'comunitaria', '___']`, ['híbrida', 'hibrida', 'híbrido', 'hibrido'], 'A nuvem híbrida combina duas ou mais infraestruturas distintas ligadas por tecnologia que permite mover dados e aplicações entre elas.'),
        mcq('q5', 'Uma equipe usa um webmail pelo navegador e só cria contas e define regras de filtro. Como classificar esse serviço?', 'd', [
          'IaaS, já que existe uma infraestrutura de servidores por trás do webmail',
          'PaaS, já que o webmail é uma plataforma sobre a qual os usuários trabalham',
          'Nuvem privada, porque só a equipe acessa as suas caixas de e-mail',
          'SaaS, pois a equipe só usa o programa pronto e configura contas e regras'
        ], 'O cliente usa uma aplicação pronta e administra só contas e configurações: SaaS. Toda nuvem tem infraestrutura por trás, o que não torna o serviço IaaS, e privada é um modelo de implantação, não de serviço.'),
        mcq('q6', 'A definição do NIST não traz um nome próprio para funções sob demanda (FaaS). O que isso revela sobre o modelo?', 'a', [
          'É uma referência conceitual antiga; serviços novos se encaixam por aproximação ou ganham siglas',
          'FaaS não é considerado nuvem de verdade, porque os provedores só aceitam como válidos os três modelos de serviço listados pelo NIST',
          'O NIST proíbe novos modelos de serviço sem uma revisão formal do provedor',
          'FaaS é uma característica essencial e por isso não precisa de um modelo próprio'
        ], 'O modelo é um mapa de vocabulário, não uma lista fechada nem uma certificação; ele envelhece e serviços novos são descritos por analogia. As outras opções inventam regras que o NIST não estabelece.'),
        mcq('q7', 'Para decidir se um serviço é IaaS, PaaS ou SaaS, qual pergunta ajuda mais?', 'c', [
          'Qual provedor entrega o serviço e onde fica o seu data center?',
          'O serviço é cobrado por hora, por mês ou por requisição?',
          'O que o cliente ainda precisa administrar?',
          'O serviço usa ou não máquinas virtuais por trás?'
        ], 'A fronteira entre os modelos é a divisão de administração entre provedor e cliente. Quem fornece, a forma de cobrança e o uso de máquinas virtuais por baixo não definem o modelo.'),
        fill('q8', 'Na função abaixo, quem administra o sistema operacional está no modelo ___.', `def classificar(administra):
    if 'sistema_operacional' in administra:
        return '___'
    if 'codigo_da_aplicacao' in administra:
        return 'PaaS'
    return 'SaaS'`, ['IaaS'], 'Se o cliente administra o sistema operacional, o serviço entregue a ele é infraestrutura: IaaS.')
      ]
    },
    {
      id: 'mni-02-iaas-computacao-armazenamento-e-rede',
      title: 'IaaS: computação, armazenamento e rede',
      goal: 'Entender os três pilares do IaaS, o ciclo de vida de uma máquina virtual e o que continua sendo administrado pelo cliente.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Os três pilares do IaaS',
            'Infraestrutura como serviço entrega recursos básicos de TI, virtualizados e alugados. Há três pilares. Computação: máquinas virtuais (processador e memória) onde rodam sistema operacional e programas. Armazenamento: discos para a máquina (bloco), arquivos compartilhados e depósitos de objetos, vistos em detalhe mais adiante. Rede: redes virtuais, endereços, sub-redes, regras de firewall e balanceadores. Os três se combinam: uma máquina precisa de um disco para guardar o sistema e de uma rede para ser alcançada. Erro comum: pensar que contratar só a máquina basta; sem armazenamento e rede configurados, ela não serve a ninguém.'
          ),
          sl(
            'O ciclo de vida de uma máquina virtual',
            'Uma máquina virtual (VM) passa por estados. Ela é criada a partir de uma imagem (um modelo com sistema operacional), fica em execução (rodando e consumindo processador e memória), pode ser parada (desligada, mas ainda existindo) e, por fim, encerrada (removida de vez). A cobrança segue os estados: normalmente a computação é cobrada enquanto a VM executa, mas o disco continua ocupando espaço e costuma continuar sendo cobrado mesmo com a VM parada (confira as regras do provedor e do serviço em uso). Só encerrar a VM e apagar seus discos interrompe os custos dela. Erro comum e caro: "desligar" a máquina e esquecer de que o disco, o endereço reservado e os backups seguem gerando custo.'
          ),
          sl(
            'Simulando o ciclo e a cobrança',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A classe Vm guarda o estado e acumula o custo, em unidades fictícias por hora: computação só custa em execução (2 unidades por hora) e o disco custa sempre que existe (0,5 por hora). O método passar_horas soma o custo do estado atual; parar e encerrar mudam o estado. A saída foi obtida de verdade ao executar o código.',
            `class Vm:
    def __init__(self):
        self.estado = 'em_execucao'
        self.custo = 0.0
    def passar_horas(self, h):
        if self.estado == 'em_execucao':
            self.custo += 2.0 * h
        if self.estado != 'encerrada':
            self.custo += 0.5 * h
    def parar(self):
        self.estado = 'parada'
    def encerrar(self):
        self.estado = 'encerrada'

vm = Vm()
vm.passar_horas(10)
print('apos 10h em execucao:', vm.custo)
vm.parar()
vm.passar_horas(10)
print('apos 10h parada:', vm.custo)
vm.encerrar()
vm.passar_horas(10)
print('apos 10h encerrada:', vm.custo)

# Saída real (executado nesta máquina):
# apos 10h em execucao: 25.0
# apos 10h parada: 30.0
# apos 10h encerrada: 30.0`
          ),
          sl(
            'O que o provedor administra',
            'No IaaS o provedor cuida de tudo que fica abaixo do hipervisor (o software que divide o hardware em máquinas virtuais): prédios, energia, refrigeração, equipamentos físicos, a rede física e a virtualização. Ele também entrega as APIs e o painel por onde você cria recursos. É por isso que você não troca discos defeituosos nem compra servidores: o hardware é problema dele.'
          ),
          sl(
            'O que o cliente continua administrando',
            'Acima da virtualização, quase tudo é do cliente: sistema operacional e suas atualizações de segurança (correções), programas instalados, configuração de firewall e de rede virtual, contas e permissões, backups, criptografia dos dados e monitoramento. Esta é a responsabilidade compartilhada em IaaS: o provedor protege a nuvem; o cliente protege o que coloca nela. Erro comum e frequente: uma VM com sistema desatualizado e a porta de administração aberta para o mundo inteiro. Quem deixou assim foi o cliente, não o provedor. Quando há dados pessoais, o cliente também responde por finalidade, minimização e segurança, conforme a LGPD (visão geral, sem substituir orientação jurídica).'
          ),
          sl(
            'Quando o IaaS é a boa escolha',
            'IaaS vale a pena quando você precisa de controle: sistema operacional específico, software legado que não roda em plataformas prontas, configuração fina de rede ou migração de servidores existentes com poucas mudanças (o chamado "lift and shift", visto adiante). O preço do controle é trabalho: atualizar, proteger e monitorar o que você instalou. Se sua necessidade é só publicar uma aplicação comum, um modelo mais alto (PaaS) costuma dar menos trabalho.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Quais são os três pilares do IaaS?', 'a', [
          'Computação, armazenamento e rede, de forma virtual',
          'Aplicação, banco de dados e interface do usuário',
          'Planejamento, desenvolvimento e implantação do software',
          'Hipervisor, contrato de serviço e painel de cobrança'
        ], 'IaaS entrega recursos básicos: máquinas, discos e rede. As outras opções misturam camadas de software, etapas de projeto ou itens administrativos que não são os pilares da infraestrutura.'),
        mcq('q2', 'Uma equipe parou uma VM no fim do expediente para economizar. Na fatura, ainda aparece custo. Qual a explicação mais provável?', 'b', [
          'A VM parada continua consumindo processador em segundo plano, por isso é cobrada integralmente',
          'O disco da VM continua existindo e ocupando espaço, e segue sendo cobrado enquanto não for apagado',
          'Parar a VM e encerrá-la são a mesma operação para o provedor, e por isso a cobrança só muda no ciclo de faturamento do mês seguinte',
          'O provedor cobra uma taxa fixa de parada quando uma VM é desligada antes do fim do ciclo de cobrança mensal'
        ], 'Computação costuma deixar de ser cobrada com a VM parada, mas o armazenamento persiste. Parada e encerrada são estados diferentes, e não há multa por parar; as demais explicações inventam regras.'),
        mcq('q3', 'Em IaaS, quem aplica as correções de segurança do sistema operacional de uma VM?', 'b', [
          'O provedor, pois o sistema operacional faz parte da infraestrutura entregue',
          'O cliente, que administra o sistema operacional da VM por inteiro',
          'O fabricante do hardware, durante a virtualização das máquinas',
          'Ninguém precisa aplicar, porque a VM é recriada a cada acesso'
        ], 'Acima da virtualização é responsabilidade do cliente, inclusive o sistema operacional. O provedor cuida do hardware e da camada de virtualização; o fabricante e a recriação automática não fazem parte do acordo.'),
        fill('q4', 'Complete: uma VM sai do estado "parada" e deixa de gerar qualquer custo (disco incluído) quando passa para o estado ___ (removida de vez).', `class Vm:
    def encerrar(self):
        self.estado = '___'`, ['encerrada', 'encerrado'], 'Encerrar remove a VM (e, ao apagar os discos, interrompe os custos). Parar apenas desliga.'),
        mcq('q5', 'Uma empresa precisa rodar um programa antigo que exige um sistema operacional específico e uma configuração de rede muito particular. Qual modelo é o mais adequado?', 'a', [
          'IaaS, pois dá controle sobre o sistema operacional e a rede',
          'SaaS, pois o programa antigo pode ser trocado por um webmail pronto',
          'PaaS, pois a plataforma já traz qualquer sistema operacional exigido',
          'Modelo algum, porque a nuvem aceita aplicações modernas e já empacotadas'
        ], 'A necessidade de controle fino do sistema e da rede aponta para IaaS. Plataformas prontas trazem ambientes pré-definidos, e SaaS não se aplica a um programa próprio.'),
        mcq('q6', 'Qual item continua sendo responsabilidade do cliente mesmo em IaaS?', 'c', [
          'Trocar discos defeituosos e peças com falha nos servidores do data center',
          'Manter a refrigeração e a energia dos servidores',
          'Configurar as regras de firewall da rede virtual',
          'Atualizar o firmware dos equipamentos físicos'
        ], 'Regras de rede virtual são configuradas pelo cliente. Discos físicos, energia, refrigeração e firmware são da camada física, do provedor.'),
        mcq('q7', 'Na simulação, a VM ficou 10 horas parada e o custo subiu de 25,0 para 30,0. O que explica o aumento?', 'd', [
          'O processador foi cobrado a 2,0 por hora, como em execução',
          'Foi cobrada uma taxa fixa sempre que a máquina é parada',
          'O custo da VM encerrada foi antecipado',
          'Só o disco foi cobrado (0,5 por hora)'
        ], 'Com a VM parada, apenas o disco custa 0,5 por hora, o que dá 5,0 em 10 horas. Computação só é cobrada em execução e nada na simulação cobra taxa de parada.'),
        fill('q8', 'Complete: a camada que divide o hardware físico em várias máquinas virtuais é a de ___ (hipervisor).', `# provedor administra: hardware, rede fisica e ___
# cliente administra: sistema operacional, apps, dados`, ['virtualização', 'virtualizacao'], 'A virtualização, feita pelo hipervisor, é a fronteira: abaixo dela é o provedor, acima é o cliente.')
      ]
    },
    {
      id: 'mni-03-tipos-de-instancia-e-dimensionamento',
      title: 'Tipos de instância e dimensionamento',
      goal: 'Conhecer as famílias de instância (uso geral, memória, CPU), dimensionar uma VM pela necessidade real (right-sizing) e evitar pagar por capacidade ociosa.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é uma instância e por que existem tipos',
            'Instância é o nome usual de uma máquina virtual criada a partir de um tipo (ou tamanho): uma combinação pré-definida de vCPUs (processadores virtuais), memória e rede. Os provedores oferecem vários tipos para que você não pague por um recurso que não usa. Um tipo maior custa mais por hora. Os nomes e tamanhos reais variam por provedor e mudam com o tempo; consulte a documentação na versão em uso. Aqui usamos nomes inventados.'
          ),
          sl(
            'Famílias de instância',
            'Os tipos são agrupados em famílias conforme a proporção entre CPU e memória. Uso geral: equilíbrio entre CPU e memória, boa para sites, aplicações pequenas e ambientes de teste. Otimizada para memória: muita memória por CPU, boa para bancos de dados em memória, caches e análises que carregam muitos dados. Otimizada para CPU: mais processador por unidade de memória, boa para codificação de vídeo, cálculo científico e servidores muito concorridos. Há outras (armazenamento rápido, aceleradores gráficos), mas estas três bastam para o conceito. Erro comum: escolher a família pelo tamanho do dado, e não pelo gargalo: se o programa fica sem memória, mais CPU não ajuda.'
          ),
          sl(
            'Right-sizing: o tamanho certo',
            'Right-sizing é ajustar o tipo de instância ao consumo real medido. Os dois erros são simétricos: superdimensionar (pagar por CPU e memória ociosas, o erro mais comum e silencioso) e subdimensionar (lentidão e quedas por falta de recursos). A prática é medir a utilização de CPU e memória por um período representativo (incluindo picos), escolher o menor tipo que atende com folga e revisar de tempos em tempos, porque a carga muda. Em nuvem trocar o tamanho é fácil, o que torna a revisão contínua barata.'
          ),
          sl(
            'Simulando a escolha do tipo',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. O catálogo abaixo é inventado (vCPUs, memória em GB, preço fictício por hora). A função escolhe o tipo mais barato que atende ao pedido (vCPUs e memória mínimos) e a conta mostra o custo mensal em unidades fictícias (720 horas). Compare a carga pequena, a que exige muita memória e a superdimensionada. A saída foi obtida de verdade ao executar o código.',
            `catalogo = [
    ('pequena', 2, 4, 1.0),
    ('media', 4, 8, 2.0),
    ('grande', 8, 16, 4.0),
    ('memoria', 4, 32, 3.5),
]

def escolher(vcpu, mem):
    ok = [t for t in catalogo if t[1] >= vcpu and t[2] >= mem]
    return min(ok, key=lambda t: t[3])

for vcpu, mem in [(2, 3), (3, 20), (2, 4)]:
    nome, c, m, preco = escolher(vcpu, mem)
    print(vcpu, 'vCPU +', mem, 'GB ->', nome, '| mes:', preco * 720)

# right-sizing: uso medido de 1 vCPU e 2 GB em uma VM 'grande'
print('economia ao trocar grande por pequena:', (4.0 - 1.0) * 720)

# Saída real (executado nesta máquina):
# 2 vCPU + 3 GB -> pequena | mes: 720.0
# 3 vCPU + 20 GB -> memoria | mes: 2520.0
# 2 vCPU + 4 GB -> pequena | mes: 720.0
# economia ao trocar grande por pequena: 2160.0`
          ),
          sl(
            'Relação entre tamanho, desempenho e custo',
            'Dobrar o tamanho costuma dobrar o custo por hora, mas nem sempre dobra o desempenho: o programa pode não aproveitar mais núcleos (por exemplo, um trecho que roda em uma única thread) ou o gargalo pode estar em outro lugar (disco, rede, banco de dados). Antes de aumentar o tamanho (escala vertical), meça onde está o gargalo. Muitas vezes é melhor várias instâncias menores atrás de um balanceador (escala horizontal, tema de lições seguintes) do que uma gigante, também por resiliência: se uma cai, as outras seguem.'
          ),
          sl(
            'Armadilhas de custo',
            'Três armadilhas clássicas: (1) deixar instâncias de teste ligadas fora do horário de uso; (2) dimensionar para o pico do ano e pagar o ano inteiro, quando poderia escalar sob demanda; (3) copiar o tamanho do ambiente antigo ("tinha 16 GB, então peço 16 GB") sem medir. A defesa é a mesma: medir, etiquetar recursos com dono e finalidade, desligar o que não é usado e revisar relatórios de custo. Lembre que todo custo aqui é fictício; os preços reais variam por provedor, região e contrato.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um serviço mantém na memória um cache gigante e a VM atual fica sem memória, embora a CPU esteja sempre baixa. Qual família tende a resolver?', 'b', [
          'Otimizada para CPU, porque o problema é velocidade do serviço',
          'Otimizada para memória, que oferece mais RAM por vCPU para o cache',
          'Uso geral com o dobro de vCPUs, porque mais núcleos liberam memória',
          'Família alguma resolve, pois o limite de memória é do provedor e só muda ao trocar de fornecedor'
        ], 'O gargalo é memória, e a família otimizada para memória oferece mais memória por vCPU. Mais CPU não cria memória, e trocar de provedor não muda a necessidade.'),
        mcq('q2', 'O que é right-sizing?', 'a', [
          'Ajustar o tipo de instância ao consumo real medido',
          'Escolher o maior tipo disponível no catálogo logo de início, para evitar lentidão futura',
          'Reduzir o número de usuários permitidos em cada aplicação',
          'Trocar de sistema operacional a cada revisão de custos'
        ], 'Right-sizing escolhe o menor tipo que atende com folga, com base em medição. O maior tipo desperdiça dinheiro e as outras opções não têm relação com o tamanho da máquina.'),
        mcq('q3', 'Um relatório mostra uma VM grande usando 10% de CPU e 15% de memória durante um mês inteiro, inclusive nos picos. O que fazer?', 'c', [
          'Manter como está, porque capacidade ociosa é sinal de segurança',
          'Aumentar a VM para aproveitar melhor o dinheiro já gasto',
          'Testar um tipo menor e acompanhar as métricas de CPU e memória após a troca',
          'Desligar as métricas para que o relatório pare de alertar'
        ], 'Utilização baixa e constante indica superdimensionamento; a medida é reduzir e observar. Manter ou aumentar perpetua o desperdício, e desligar métricas apenas esconde o problema.'),
        fill('q4', 'Complete: pagar por mais CPU e memória do que a carga precisa é o erro de ___dimensionar.', `# superdimensionar = pagar por recurso ocioso
# subdimensionar = faltar recurso e ficar lento
erro = '___dimensionar'`, ['super', 'sobre'], 'O prefixo super (superdimensionar) descreve pagar por mais do que se usa. O erro oposto é subdimensionar.'),
        mcq('q5', 'Na simulação, o pedido de 3 vCPUs e 20 GB escolheu o tipo "memoria" (3,5 por hora) e não o "grande" (4,0). Por quê?', 'c', [
          'O tipo "grande" não tem vCPUs suficientes para o pedido',
          'O tipo "memoria" tem mais vCPUs que o "grande"',
          'O "grande" não atende (só 16 GB de memória); entre os que atendem, "memoria" é o mais barato',
          'A função escolhe o último tipo do catálogo que tenha memória suficiente, sem comparar o preço dele'
        ], 'A função filtra os tipos que atendem (memoria com 4 vCPUs e 32 GB; grande com 8 vCPUs e 16 GB, que não atende os 20 GB) e escolhe o mais barato. O raciocínio de que grande não teria vCPUs está errado: faltam GB de memória, não vCPUs.'),
        mcq('q6', 'Dobrar o tamanho da instância não dobrou a velocidade de um programa. Qual causa é plausível?', 'd', [
          'A nuvem limita o desempenho de qualquer instância em 50% do tipo contratado',
          'O programa só roda corretamente em instâncias pequenas',
          'Instâncias maiores desligam metade dos núcleos para economizar energia',
          'O programa usa um único núcleo na parte crítica e o gargalo não é a quantidade de vCPUs'
        ], 'Se o trecho crítico não paraleliza ou se o gargalo é disco, rede ou banco, mais vCPUs não ajudam. As demais explicações são afirmações sem base.'),
        mcq('q7', 'Qual prática ajuda a evitar custos com VMs de teste esquecidas ligadas?', 'a', [
          'Etiquetar cada recurso com dono e finalidade e revisar relatórios de custo',
          'Reservar o maior desconto possível por um prazo longo para cada VM, inclusive as de teste temporárias',
          'Manter os recursos em uma única conta compartilhada, sem identificação de dono ou finalidade',
          'Aumentar o tamanho das VMs de teste para terminarem os testes mais rápido'
        ], 'Etiquetas dão responsável e finalidade, permitindo localizar e desligar o que sobrou. Sem identificação ninguém sabe de quem é o recurso, e aumentar o tamanho só aumenta o gasto.'),
        fill('q8', 'Complete: a função escolhe, entre os tipos que atendem, o de menor ___.', `ok = [t for t in catalogo if t[1] >= vcpu and t[2] >= mem]
return min(ok, key=lambda t: t[___])`, ['3'], 'No catálogo de tuplas (nome, vCPU, memória, preço), o índice 3 é o preço; min com essa chave devolve o mais barato.')
      ]
    },
    {
      id: 'mni-04-imagens-e-templates-de-maquina',
      title: 'Imagens e templates de máquina',
      goal: 'Entender imagem base, imagem dourada, como aplicar correções gerando novas imagens e por que a imutabilidade reduz erros e riscos.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é uma imagem de máquina',
            'Imagem é um modelo congelado de uma máquina: contém sistema operacional e, opcionalmente, programas e configurações. Ao criar uma VM, você escolhe uma imagem e o provedor copia seu conteúdo para o disco da nova máquina. É como uma "forma de bolo": você faz quantas VMs iguais quiser a partir da mesma forma. Não confunda imagem de máquina com imagem de contêiner (assunto do curso de Containers): ambas são modelos, mas a de máquina inclui um sistema operacional completo e inicia uma VM inteira.'
          ),
          sl(
            'Imagem base e imagem dourada',
            'Imagem base é a fornecida pelo provedor ou pela comunidade: um sistema operacional limpo. Imagem dourada ("golden image") é a imagem da sua organização, construída a partir da base com tudo que toda máquina precisa: correções aplicadas, agentes de monitoramento, configurações de segurança, usuários padrão desativados e programas de apoio. Ganho: toda VM nasce igual, já endurecida (hardening, isto é, reduzida a superfície de ataque) e pronta, sem instalação manual. Erro comum: cada pessoa configurar a sua VM "à mão" e ninguém saber depois como ela foi montada.'
          ),
          sl(
            'Atualizações e correções',
            'Sistemas operacionais recebem correções de segurança com frequência. Há dois jeitos de mantê-las em dia. (1) Mutável: entrar em cada VM em execução e atualizar. É simples no começo, mas cada máquina vira um caso à parte ("servidor floco de neve"), e esquecer uma deixa uma falha aberta. (2) Imutável: nunca alterar uma VM em execução; para atualizar, gera-se uma NOVA imagem dourada com as correções, cria-se VMs novas a partir dela e as antigas são descartadas. O resultado é previsível e reproduzível, e voltar atrás é só usar a imagem anterior.'
          ),
          sl(
            'Imutabilidade na prática',
            'A infraestrutura imutável pede que a VM guarde só o que pode ser recriado: dados que importam ficam em armazenamento separado (disco de dados, banco ou objetos), e a configuração vem de fora (variáveis de ambiente, serviço de configuração). Assim, jogar uma VM fora não perde nada. O exemplo abaixo é ilustrativo, não executado aqui: a sintaxe e as ferramentas de construção de imagem variam entre provedores e versões, então confira a documentação. Note o que NÃO aparece: nenhuma senha ou chave. Segredos nunca entram na imagem, pois quem a copiar leva o segredo junto; eles são entregues na execução por um serviço de gerenciamento de segredos.',
            `# ILUSTRATIVO, nao executado aqui (pseudo-roteiro de construcao)
imagem_base: sistema-operacional-limpo
passos:
  - aplicar correcoes de seguranca
  - instalar agente de monitoramento
  - desativar login por senha e contas padrao
  - copiar o programa da versao 1.4 (pacote assinado)
saida: imagem-dourada-2025-03   # nome com data e versao
# segredos (<SEGREDO>) NAO ficam aqui: chegam na execucao`
          ),
          sl(
            'Ciclo de uma atualização imutável',
            'Fluxo típico: (1) sai uma correção; (2) um processo automatizado gera a imagem dourada nova; (3) testa-se a imagem em um ambiente de homologação; (4) substituem-se as VMs de produção aos poucos (algumas novas entram, as velhas saem, sem derrubar o serviço); (5) a imagem antiga é mantida por um tempo para reverter se algo falhar, e depois apagada, assim como as imagens obsoletas que continuam ocupando armazenamento e podem ter falhas conhecidas. Versione e dê nome claro às imagens, e registre quem as criou, sem expor dados pessoais nos registros.'
          ),
          sl(
            'Armadilhas e boas práticas',
            'Armadilhas: imagens "temporárias" que ninguém atualiza, segredos esquecidos dentro da imagem, imagem pública de origem desconhecida (pode conter software malicioso; prefira origens confiáveis e verifique assinaturas quando houver), e compartilhar imagens com contas externas sem necessidade (a imagem pode conter dados internos). Boas práticas: construir imagens de forma automatizada e repetível, mantê-las pequenas, versionadas e assinadas, rodar varredura de vulnerabilidades e ter um prazo máximo de validade para cada imagem.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que é uma imagem dourada (golden image)?', 'b', [
          'A imagem mais cara oferecida pelo provedor, com desempenho e disponibilidade garantidos por contrato premium',
          'A imagem padrão da organização, com correções e configurações de segurança já aplicadas',
          'Uma cópia do disco de dados de produção para uso em testes',
          'Uma imagem pública sem sistema operacional e sem programas, usada para guardar backups dos discos de produção'
        ], 'A imagem dourada é a base padronizada e endurecida da organização. O custo não define a imagem, e cópias de dados de produção ou imagens sem sistema operacional não cumprem esse papel.'),
        mcq('q2', 'Qual é a vantagem da infraestrutura imutável ao aplicar uma correção?', 'd', [
          'Cada VM é atualizada manualmente em execução, garantindo atenção individual e verificação de cada máquina da frota',
          'A imagem antiga é apagada imediatamente após a troca, para evitar confusão de versões entre os times de operação',
          'A correção só é aplicada quando a VM for reiniciada por falha',
          'Gera-se uma nova imagem e as VMs são substituídas, mantendo a frota igual e permitindo reverter'
        ], 'Substituir em vez de alterar mantém a frota uniforme e permite reverter com a imagem anterior. Atualizar à mão cria máquinas diferentes entre si, apagar a antiga tira a possibilidade de voltar atrás, e esperar uma falha deixa a vulnerabilidade aberta.'),
        mcq('q3', 'Onde devem ficar os dados importantes quando se usa VMs imutáveis?', 'a', [
          'Em armazenamento ou banco separados da VM',
          'Dentro do disco da VM, junto ao sistema operacional',
          'Dentro da imagem dourada, para que acompanhem cada VM criada a partir dela',
          'Em todos os registros de log da aplicação'
        ], 'Se a VM é descartável, os dados não podem morar nela. Colocá-los na imagem dourada também os copiaria para todas as VMs (e para quem copiar a imagem), e logs não substituem armazenamento de dados.'),
        fill('q4', 'Complete: segredos nunca devem ser gravados na ___ de máquina, pois quem a copiar leva o segredo junto.', `imagem_base: sistema-operacional-limpo
# senhas e chaves: nunca na ___`, ['imagem'], 'A imagem é copiada e compartilhada; segredo gravado nela vaza com cada cópia. Eles chegam na execução por um serviço de segredos.'),
        mcq('q5', 'Por que uma imagem pública de origem desconhecida é arriscada?', 'd', [
          'Imagens públicas não funcionam em contas de empresas por restrição do provedor e exigem uma conta pessoal',
          'Imagens públicas consomem mais CPU do que imagens próprias',
          'O provedor cobra uma taxa extra pelo uso de qualquer imagem pública',
          'Pode conter software malicioso ou configurações inseguras que passam a rodar nas suas VMs sem que ninguém perceba'
        ], 'Quem criou a imagem controla o que está dentro dela; usá-la é confiar nessa pessoa. As outras opções afirmam limitações técnicas e cobranças que não correspondem ao risco real.'),
        mcq('q6', 'Uma empresa descobre que a imagem usada tem uma falha de segurança corrigida em uma versão nova do sistema. Qual é o fluxo mais seguro?', 'a', [
          'Gerar nova imagem, testá-la e trocar as VMs aos poucos, guardando a anterior para poder reverter se algo falhar',
          'Trocar o conjunto de VMs de uma só vez, sem testes, para encerrar logo a exposição à falha',
          'Ignorar a falha até a próxima atualização anual da imagem',
          'Entrar em cada VM de produção e editar arquivos manualmente até a falha deixar de aparecer nas varreduras'
        ], 'O fluxo gradual com teste e possibilidade de reversão equilibra segurança e disponibilidade. Trocar tudo sem testar pode derrubar o serviço, ignorar mantém o risco e editar à mão cria máquinas divergentes.'),
        mcq('q7', 'Qual prática reduz o risco de imagens obsoletas?', 'd', [
          'Guardar as imagens antigas por prazo indefinido, pois o armazenamento é barato',
          'Deixar as imagens sem versão no nome, para evitar confusão de nomes',
          'Compartilhar as imagens com o maior número de contas possível',
          'Definir um prazo de validade e apagar as imagens que o venceram'
        ], 'Imagens antigas acumulam falhas conhecidas e custo. Sem versão não há como saber qual imagem está em uso, e compartilhar amplamente expõe conteúdo interno.'),
        fill('q8', 'Complete: em vez de alterar uma VM em execução, a abordagem ___ cria uma VM nova a partir de uma imagem atualizada (palavra: não mudável).', `# abordagem mutavel: altera a VM em execucao
# abordagem ___: substitui a VM por outra recriada da imagem`, ['imutável', 'imutavel'], 'Imutável é aquilo que não se altera depois de criado: para mudar, substitui-se.')
      ]
    },
    {
      id: 'mni-05-armazenamento-em-profundidade',
      title: 'Armazenamento em profundidade',
      goal: 'Comparar armazenamento de bloco, arquivo e objeto, diferenciar durabilidade de disponibilidade, escolher classes por frequência de acesso e usar ciclo de vida para controlar custos.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Bloco, arquivo e objeto',
            'Bloco: um disco bruto anexado a uma VM; o sistema operacional o formata e o usa como disco local. Tem baixa latência, serve para sistema e bancos de dados, em geral é acessado por uma VM por vez. Arquivo: um sistema de pastas e arquivos compartilhado pela rede entre várias VMs ao mesmo tempo, como uma pasta de rede. Objeto: depósito plano de objetos (arquivo + metadados + identificador), acessado por API/HTTP, quase sem limite de tamanho total, ótimo para fotos, vídeos, backups e dados analíticos, mas sem edição parcial de um objeto (troca-se o objeto inteiro). Erro comum: usar objeto como se fosse disco de banco de dados, ou bloco para guardar milhões de fotos.'
          ),
          sl(
            'Durabilidade e disponibilidade são coisas diferentes',
            'Durabilidade é a chance de o dado NÃO ser perdido ao longo do tempo (os provedores replicam em vários discos ou locais para que perdas sejam raríssimas). Disponibilidade é a chance de o serviço responder AGORA. Você pode ter durabilidade altíssima e indisponibilidade temporária (o dado existe, mas o serviço está fora por uma hora). Nenhuma das duas substitui o backup: apagar um arquivo por engano apaga todas as réplicas, e uma configuração errada pode expor ou corromper o dado em todas elas. Os números exatos variam por serviço e classe; confira a documentação e o contrato (SLA).'
          ),
          sl(
            'Classes de armazenamento por frequência de acesso',
            'Em armazenamento de objetos, os provedores oferecem classes: quente (acesso frequente, preço de armazenar mais alto, leitura barata), morna ou infrequente (acesso eventual, armazenar mais barato, leitura mais cara) e fria ou de arquivamento (quase nunca lido, armazenar baratíssimo, leitura cara e, às vezes, com espera de minutos ou horas). Escolher a classe errada custa caro: um dado muito lido em classe fria gera taxas de leitura altas, e um dado esquecido em classe quente paga caro à toa. Em geral há também tempo mínimo de permanência por classe.'
          ),
          sl(
            'Conta executada: qual classe compensa?',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Preços fictícios por GB-mês e por GB lido, para 1000 GB de dados. A função soma custo de armazenar mais custo de leitura para uma quantidade de leituras por mês. Veja como a classe barata vira cara quando se lê muito. A saída foi obtida de verdade ao executar o código.',
            `classes = {
    'quente':   {'armazenar': 0.023, 'ler': 0.000},
    'morna':    {'armazenar': 0.012, 'ler': 0.010},
    'arquivo':  {'armazenar': 0.002, 'ler': 0.030},
}

def custo_mensal(classe, gb, gb_lidos):
    c = classes[classe]
    return gb * c['armazenar'] + gb_lidos * c['ler']

for gb_lidos in (0, 100, 1000):
    print('lidos por mes:', gb_lidos)
    for nome in classes:
        print('  ', nome, round(custo_mensal(nome, 1000, gb_lidos), 2))

# Saída real (executado nesta máquina):
# lidos por mes: 0
#    quente 23.0
#    morna 12.0
#    arquivo 2.0
# lidos por mes: 100
#    quente 23.0
#    morna 13.0
#    arquivo 5.0
# lidos por mes: 1000
#    quente 23.0
#    morna 22.0
#    arquivo 32.0`
          ),
          sl(
            'Ciclo de vida: mover e apagar automaticamente',
            'Regras de ciclo de vida movem objetos entre classes por idade e removem os que perderam utilidade. Exemplo: logs ficam 30 dias na classe quente, passam para a morna até 90 dias, vão para arquivo e são apagados após 1 ano. Apagar no prazo também é obrigação de privacidade: a LGPD (visão geral, sem substituir orientação jurídica) exige guardar dados pessoais só pelo tempo necessário à finalidade, e a regra de ciclo de vida faz isso de forma automática. Versionamento de objetos protege de exclusão acidental, mas as versões antigas também custam e também contêm dados.'
          ),
          sl(
            'Segurança do armazenamento',
            'Três cuidados básicos. Criptografia em repouso (o dado é gravado cifrado) e em trânsito (viaja por conexão cifrada), em geral com chaves gerenciadas pelo provedor ou pelo cliente. Acesso: depósitos de objetos devem ser privados por padrão e liberados por permissões mínimas; um depósito "público" por engano é uma das causas mais comuns de vazamento. Backup em local e conta separados, testando a restauração, pois backup que nunca foi restaurado é só esperança. Dados pessoais exigem ainda atenção à localização (região) onde ficam guardados.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual tipo de armazenamento é o mais adequado para guardar milhões de fotos de um site, acessadas pela web por API?', 'c', [
          'Armazenamento de bloco anexado a uma única VM',
          'Um disco local de VM sem replicação',
          'Armazenamento de objetos',
          'Um banco de dados em memória'
        ], 'Objetos escalam para volumes enormes e são acessados por API. Bloco serve a uma VM e tem limites de tamanho; disco local e memória não oferecem durabilidade nem escala apropriadas.'),
        mcq('q2', 'Um serviço de objetos tem durabilidade altíssima, mas ficou duas horas fora do ar. O que isso ilustra?', 'a', [
          'Durabilidade (não perder o dado) é diferente de disponibilidade (responder agora)',
          'Que durabilidade e disponibilidade são o mesmo indicador, medido de formas diferentes pelos provedores de armazenamento',
          'Que o dado foi perdido durante a indisponibilidade',
          'Que a alta durabilidade dispensa o uso de qualquer SLA'
        ], 'O dado pode estar intacto e inacessível por um tempo. As demais opções confundem os conceitos ou concluem perda de dado sem qualquer indício.'),
        mcq('q3', 'Uma empresa guarda dados quase nunca lidos na classe quente. Qual o problema?', 'b', [
          'Os dados ficam mais expostos a vazamentos porque a classe quente usa menos criptografia que as classes frias',
          'Paga caro para armazenar um dado que não precisa de leitura rápida e barata',
          'A classe quente só aceita arquivos pequenos',
          'Os dados perdem durabilidade com o tempo por ficarem muito tempo sem leitura na classe quente'
        ], 'A classe quente cobra mais pelo armazenamento; para dados raramente lidos, uma classe fria custa menos. Segurança, tamanho e durabilidade não mudam por causa dessa escolha.'),
        fill('q4', 'Complete: regras de ___ de vida movem objetos entre classes por idade e apagam os que venceram.', `# regra: 30 dias quente -> 90 dias morna -> arquivo -> apagar
regra = 'ciclo de ___'`, ['vida'], 'O ciclo de vida automatiza transições de classe e exclusões, reduzindo custo e retenção desnecessária de dados.'),
        mcq('q5', 'Na simulação, com 1000 GB lidos por mês, qual classe fica mais cara para 1000 GB de dados?', 'd', [
          'Quente',
          'Morna',
          'As três custam o mesmo, pois o custo depende do volume armazenado',
          'Arquivo'
        ], 'Lendo todo o volume, arquivo custa 2 + 30 = 32, morna custa 12 + 10 = 22 e quente custa 23 + 0 = 23. A classe barata para guardar é a mais cara quando se lê muito, o que derruba a ideia de que custo depende só do volume.'),
        mcq('q6', 'Por que replicar dados em vários discos não dispensa o backup?', 'd', [
          'A replicação grava as cópias de forma assíncrona e perde as alterações recentes, o que exige backup para compensar',
          'O backup é obrigatório por lei em qualquer nuvem',
          'A replicação grava os dados sem criptografia',
          'Uma exclusão ou corrupção acidental é replicada para todas as cópias'
        ], 'A replicação protege contra falha de hardware, mas replica também erros humanos e ataques. Backup separado e versionado cobre esse risco. Não há obrigação legal universal citada, nem relação com criptografia.'),
        mcq('q7', 'Um depósito de objetos com documentos internos foi configurado como público. Qual a correção correta?', 'a', [
          'Torná-lo privado e liberar acesso só às identidades necessárias, com privilégio mínimo',
          'Deixá-lo público, pois um nome de depósito difícil de adivinhar sempre protege os arquivos guardados nele',
          'Apagar a criptografia, já que o acesso público dispensa proteção',
          'Mover os documentos para outro depósito público em outra região'
        ], 'Segredo pelo nome não é controle de acesso, e público em outra região continua público. A criptografia deve permanecer. O correto é privado por padrão e permissões mínimas.'),
        fill('q8', 'Complete: o armazenamento que se parece com um disco bruto anexado a uma VM é o de ___.', `tipos = ['bloco', 'arquivo', 'objeto']
disco_de_vm = '___'`, ['bloco'], 'O armazenamento de bloco funciona como um disco local da VM, com baixa latência.')
      ]
    },
    {
      id: 'mni-06-redes-virtuais-sub-redes-e-rotas',
      title: 'Redes virtuais, sub-redes e rotas',
      goal: 'Entender rede virtual, CIDR, sub-redes públicas e privadas, tabelas de rotas, NAT e gateway de internet, e calcular faixas CIDR.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Rede virtual: o seu pedaço isolado da nuvem',
            'Rede virtual (às vezes chamada de VPC ou VNet, nomes que variam por provedor) é uma rede privada e isolada, só sua, dentro da nuvem. Você escolhe a faixa de endereços IP, divide em sub-redes, define rotas e regras. Duas redes virtuais de clientes diferentes não se enxergam, mesmo que usem os mesmos endereços privados. Detalhes de protocolos (IP, TCP, DNS) estão no curso de Redes; aqui interessa como a nuvem os organiza.'
          ),
          sl(
            'CIDR: descrevendo faixas de endereços',
            'CIDR escreve uma faixa como endereço/prefixo, por exemplo 10.0.0.0/16. O prefixo diz quantos bits iniciais são fixos; os restantes variam. Um IPv4 tem 32 bits, então /16 deixa 16 bits livres: 2 elevado a 16 = 65.536 endereços. /24 deixa 8 bits livres: 256 endereços. Quanto MAIOR o número do prefixo, MENOR a faixa. Redes virtuais usam faixas privadas reservadas (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16), que não são roteadas na internet pública. Os provedores costumam reservar alguns endereços de cada sub-rede para uso interno, então o número útil é menor (confira a documentação). Erro comum: escolher uma faixa pequena demais e não conseguir crescer, ou duas redes com faixas sobrepostas que depois não se conectam.'
          ),
          sl(
            'Sub-redes públicas e privadas',
            'Sub-rede é uma fatia da rede virtual, normalmente associada a uma zona de disponibilidade. A diferença entre pública e privada é a ROTA. Pública: tem rota para um gateway de internet (a porta de entrada e saída da internet), e seus recursos podem ter IP público. Privada: não tem rota direta da internet; fica para bancos de dados e serviços internos. Padrão recomendado: só o que precisa ser alcançado de fora (balanceador) fica na pública; aplicação e banco ficam em privadas. Menos exposição, menos risco.'
          ),
          sl(
            'Tabelas de rotas e NAT',
            'Tabela de rotas é a lista de regras "para este destino, mande por este caminho". O roteador escolhe a regra mais específica (prefixo mais longo). Exemplo: 10.0.0.0/16 vai "local" (dentro da rede) e 0.0.0.0/0 (todo o resto) vai para o gateway de internet, na sub-rede pública. Uma máquina privada, que precisa baixar atualizações mas não deve ser alcançada de fora, usa um NAT (tradução de endereços): a saída sai pelo NAT, que fica na pública, e as respostas voltam, mas conexões iniciadas de fora não entram. Erro comum: achar que "ter IP privado" já é proteção suficiente; as regras de firewall (próxima lição) continuam necessárias.'
          ),
          sl(
            'Calculando faixas com ipaddress',
            'Código executado de verdade (módulo ipaddress, da biblioteca padrão do Python). Explicação linha a linha: ip_network cria uma faixa; num_addresses conta endereços; subnets(new_prefix=24) divide em faixas /24; overlaps diz se duas faixas se sobrepõem; ip_address(...) in rede testa pertencimento. A rota simulada escolhe o prefixo mais longo que contém o destino. Os IPs públicos usam as faixas reservadas para documentação (203.0.113.0/24), nunca endereços reais. Saída real abaixo.',
            `import ipaddress

rede = ipaddress.ip_network('10.0.0.0/16')
print('enderecos em /16:', rede.num_addresses)
subs = list(rede.subnets(new_prefix=24))
print('sub-redes /24:', len(subs), 'primeiras:', subs[0], subs[1], subs[2])
print('enderecos em /24:', subs[0].num_addresses)

a = ipaddress.ip_network('10.0.1.0/24')
b = ipaddress.ip_network('10.0.1.128/25')
print('a e b se sobrepoem?', a.overlaps(b))

rotas = [('10.0.0.0/16', 'local'), ('0.0.0.0/0', 'gateway de internet')]
def rotear(destino):
    d = ipaddress.ip_address(destino)
    achadas = [(ipaddress.ip_network(p), alvo) for p, alvo in rotas
               if d in ipaddress.ip_network(p)]
    return max(achadas, key=lambda x: x[0].prefixlen)[1]

print('10.0.5.20 ->', rotear('10.0.5.20'))
print('203.0.113.9 ->', rotear('203.0.113.9'))

# Saída real (executado nesta máquina):
# enderecos em /16: 65536
# sub-redes /24: 256 primeiras: 10.0.0.0/24 10.0.1.0/24 10.0.2.0/24
# enderecos em /24: 256
# a e b se sobrepoem? True
# 10.0.5.20 -> local
# 203.0.113.9 -> gateway de internet`
          ),
          sl(
            'Boas práticas de desenho',
            'Planeje as faixas antes de criar: reserve espaço para crescer e para futuras conexões (outra rede virtual, o escritório, uma nuvem parceira), sem sobreposição. Use ao menos duas zonas de disponibilidade com uma sub-rede de cada tipo em cada zona (tema da lição de alta disponibilidade). Separe ambientes (desenvolvimento, homologação, produção) em redes ou contas diferentes. Registre o desenho em um diagrama. E lembre: segmentação de rede é uma camada de defesa, não a única; identidade e acesso (privilégio mínimo, autenticação multifator) continuam obrigatórios.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Quantos endereços tem uma faixa /24?', 'd', [
          '24',
          '65.536',
          '1.024',
          '256'
        ], 'Um /24 deixa 8 bits livres e 2 elevado a 8 resulta em 256. 65.536 é o tamanho de um /16, e 24 é o prefixo, não a quantidade de endereços.'),
        mcq('q2', 'O que diferencia uma sub-rede pública de uma privada?', 'a', [
          'A pública tem rota para um gateway de internet; a privada não tem rota direta de entrada vinda da internet',
          'A pública usa endereços IPv6, enquanto a privada usa IPv4, o que define quem alcança a internet',
          'A privada é mais cara porque fica em uma zona de disponibilidade separada da zona da sub-rede pública',
          'A pública fica em outra região do provedor, mais próxima dos usuários, e a privada na região do banco'
        ], 'A diferença é a tabela de rotas, e não o tipo de endereço, o preço nem a região. Uma sub-rede é pública quando existe rota para o gateway de internet.'),
        mcq('q3', 'Uma VM em sub-rede privada precisa baixar atualizações da internet, mas não deve aceitar conexões iniciadas de fora. O que usar?', 'a', [
          'Um NAT na sub-rede pública, para saídas sem entradas',
          'Um IP público direto na VM, com a porta de administração liberada para a internet',
          'Mover a VM para a sub-rede pública sem mudar mais nada',
          'Desligar as atualizações automáticas da VM'
        ], 'O NAT permite saída e retorno, bloqueando conexões iniciadas de fora. IP público com portas abertas ou mover para a pública expõe a VM, e desligar atualizações aumenta o risco.'),
        fill('q4', 'Complete: na tabela de rotas, a rota padrão que significa "todo o resto" é 0.0.0.0/___.', `rotas = [('10.0.0.0/16', 'local'), ('0.0.0.0/___', 'internet')]`, ['0'], 'O prefixo /0 não fixa nenhum bit: casa com qualquer endereço, por isso é a rota padrão.'),
        mcq('q5', 'Duas redes virtuais usam 10.0.0.0/16 e depois precisam ser conectadas. Qual o problema?', 'c', [
          'As redes virtuais não aceitam conexão entre si, a menos que estejam em regiões diferentes do provedor',
          'A faixa 10.0.0.0/16 é reservada ao provedor e não pode ser usada em redes de clientes',
          'As faixas se sobrepõem, então o roteamento entre elas fica ambíguo',
          'O prefixo /16 impede o uso de sub-redes'
        ], 'Com os mesmos endereços nas duas pontas, o roteador não sabe para qual rede enviar. Redes diferentes podem repetir faixas (por isso o isolamento), mas não conectar sem renumerar.'),
        mcq('q6', 'Na simulação, por que 10.0.5.20 foi roteado para "local" e não para o gateway de internet, se 0.0.0.0/0 também o contém?', 'a', [
          'A regra escolhida é a de prefixo mais longo, ou seja, a mais específica',
          'Porque a regra que aparece primeiro na lista de rotas é a que o roteador aplica ao destino',
          'Porque endereços 10.x são privados e o gateway de internet só encaminha endereços públicos',
          'Porque o gateway de internet só atende IPs públicos de documentação'
        ], 'O roteador compara os prefixos que casam e usa o mais longo (/16 em vez de /0). Não é a ordem na lista que decide, e o motivo não é uma proibição ligada ao endereço.'),
        mcq('q7', 'Qual desenho reduz a exposição de uma aplicação com banco de dados?', 'a', [
          'Balanceador em sub-rede pública; aplicação e banco em sub-redes privadas',
          'Aplicação e banco na sub-rede pública, para facilitar o acesso da equipe e dos usuários ao sistema',
          'Banco de dados em sub-rede pública com senha forte',
          'Tudo em uma única sub-rede para reduzir custos'
        ], 'Só o ponto de entrada fica exposto, e o banco não é alcançável diretamente da internet. Senha forte não substitui a ausência de rota, e uma sub-rede única mistura tudo.'),
        fill('q8', 'Complete: um IPv4 tem 32 bits; com prefixo /24 sobram ___ bits livres para endereços.', `bits_livres = 32 - 24
print(bits_livres)  # ___`, ['8'], '32 menos 24 é 8, e 2 elevado a 8 dá os 256 endereços de um /24.')
      ]
    },
    {
      id: 'mni-07-firewalls-e-segmentacao',
      title: 'Firewalls e segmentação',
      goal: 'Entender grupos de segurança e listas de controle de acesso, regras de entrada e saída, o princípio da menor exposição e avaliar regras com um programa.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Firewall em nuvem',
            'Firewall é um filtro que decide quais conexões passam, com base em origem, destino, protocolo e porta. Porta é um número que identifica o serviço dentro do IP (por exemplo, 443 para HTTPS e 22 para administração remota por SSH). Em nuvem o firewall é virtual e configurado por regras, em dois níveis comuns: no nível da instância ou interface (grupo de segurança) e no nível da sub-rede (lista de controle de acesso, ACL). Os nomes exatos variam por provedor.'
          ),
          sl(
            'Grupos de segurança',
            'Grupo de segurança é um conjunto de regras ligado a uma ou mais instâncias. Características típicas (confira no provedor em uso): só tem regras de PERMISSÃO; o que não é permitido é negado por padrão; é com estado (stateful), isto é, se a entrada é permitida, a resposta volta automaticamente. Regras de entrada controlam o que chega; regras de saída controlam o que sai. Cada regra tem protocolo, porta e origem (um IP, uma faixa CIDR ou outro grupo de segurança). Referenciar outro grupo como origem é elegante: "o banco aceita conexão vinda da aplicação", sem listar IPs.'
          ),
          sl(
            'Listas de controle de acesso (ACL)',
            'ACL de sub-rede é uma lista NUMERADA de regras de permitir e de negar, avaliadas em ordem; vale a primeira que casa, e geralmente há uma regra final de negar tudo. Em muitos provedores é sem estado (stateless): é preciso liberar também o tráfego de resposta. Serve como camada extra e para bloquear faixas inteiras de uma só vez. Use grupos de segurança como controle principal e ACL como proteção adicional. Erro comum: esquecer a ordem e colocar um "permitir tudo" antes de um "negar", anulando o bloqueio.'
          ),
          sl(
            'Menor exposição',
            'Princípio: abra só o necessário, só para quem precisa. Um site público aceita 443 de qualquer lugar (0.0.0.0/0), mas a porta de administração (22) NUNCA deve ficar aberta ao mundo inteiro: restrinja ao IP do escritório (ou, melhor, use um acesso administrativo sem porta aberta, como um serviço de sessão gerenciado, conforme a documentação do provedor). O banco só aceita conexão da aplicação. Configuração errada é uma das causas mais comuns de exposição em nuvem, e varreduras automáticas encontram portas abertas em minutos. Logs de bloqueio ajudam a auditar, mas não devem guardar dados pessoais desnecessários.'
          ),
          sl(
            'Avaliador de regras em Python',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Cada regra tem porta e origem em CIDR (módulo ipaddress); a função permite() devolve True se alguma regra casa e False caso contrário (negar por padrão). O primeiro conjunto é a configuração insegura (SSH aberto ao mundo) e o segundo é a correção (SSH só para o IP de administração, de uma faixa de documentação). A saída foi obtida de verdade ao executar o código.',
            `import ipaddress

def permite(regras, porta, origem):
    ip = ipaddress.ip_address(origem)
    for r_porta, r_origem in regras:
        if porta == r_porta and ip in ipaddress.ip_network(r_origem):
            return True
    return False   # negar por padrao

inseguro = [(443, '0.0.0.0/0'), (22, '0.0.0.0/0')]
corrigido = [(443, '0.0.0.0/0'), (22, '198.51.100.7/32')]

print('inseguro  - SSH de 203.0.113.50:', permite(inseguro, 22, '203.0.113.50'))
print('corrigido - SSH de 203.0.113.50:', permite(corrigido, 22, '203.0.113.50'))
print('corrigido - SSH do admin       :', permite(corrigido, 22, '198.51.100.7'))
print('corrigido - HTTPS de qualquer  :', permite(corrigido, 443, '203.0.113.50'))
print('corrigido - porta 3306         :', permite(corrigido, 3306, '203.0.113.50'))

# Saída real (executado nesta máquina):
# inseguro  - SSH de 203.0.113.50: True
# corrigido - SSH de 203.0.113.50: False
# corrigido - SSH do admin       : True
# corrigido - HTTPS de qualquer  : True
# corrigido - porta 3306         : False`
          ),
          sl(
            'Segmentação em camadas',
            'Segmentar é separar a aplicação em camadas com regras entre elas: internet -> balanceador (443) -> aplicação (só aceita do balanceador) -> banco (só aceita da aplicação). Se alguém comprometer uma camada, o movimento lateral até as outras fica limitado. Segmentação não substitui autenticação forte, correções e criptografia: é uma camada dentro da defesa em profundidade. Revise regras periodicamente, remova as temporárias criadas "só para testar" e documente o motivo de cada regra.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é o comportamento padrão de um grupo de segurança para o tráfego de entrada que nenhuma regra permite?', 'c', [
          'É permitido, a menos que uma regra o negue',
          'É permitido durante o horário comercial',
          'É negado: só passa o que uma regra libera',
          'É encaminhado ao provedor para análise'
        ], 'Grupos de segurança funcionam com negar por padrão e só têm regras de permissão. As outras opções descrevem comportamentos que não existem nesse modelo.'),
        mcq('q2', 'Um site público precisa estar acessível a qualquer visitante, e a administração remota deve continuar protegida. Qual conjunto de regras é o mais adequado?', 'b', [
          'Porta 443 e porta 22 abertas à internet, com senhas fortes e bloqueio por tentativas',
          'Porta 443 aberta ao público e porta 22 restrita ao IP de administração',
          'Porta 443 restrita ao IP do escritório e porta 22 aberta à internet inteira para facilitar o suporte',
          'Portas liberadas amplamente durante a fase de testes e fechadas no lançamento'
        ], 'Só o serviço público é exposto; a administração fica restrita. Senhas fortes não justificam expor a porta 22, inverter as regras bloqueia visitantes e abrir tudo cria exposição desnecessária.'),
        mcq('q3', 'Qual é a diferença principal entre uma ACL de sub-rede e um grupo de segurança, segundo a lição?', 'a', [
          'A ACL tem regras numeradas avaliadas em ordem, com permitir e negar; o grupo só permite e é com estado',
          'A ACL é aplicada apenas a VMs Windows e o grupo apenas a VMs Linux',
          'A ACL é um recurso gratuito e o grupo de segurança é cobrado separadamente por cada regra criada nele',
          'Não há diferença, pois ambos usam as mesmas regras na mesma ordem'
        ], 'A ACL ordena regras e aceita negação explícita; o grupo de segurança nega por padrão e acompanha a resposta (com estado). Sistema operacional e preço não entram nessa distinção.'),
        fill('q4', 'Complete: o princípio de abrir só o necessário, só para quem precisa, é o da menor ___.', `# regra de ouro do firewall: menor ___`, ['exposição', 'exposicao'], 'Menor exposição reduz a superfície de ataque: cada porta aberta a mais é um risco a mais.'),
        mcq('q5', 'No avaliador, o que a função permite() devolve quando nenhuma regra casa?', 'd', [
          'True, porque o padrão é permitir',
          'Uma exceção que interrompe o programa',
          'None, deixando a decisão para o provedor',
          'False, porque o padrão é negar'
        ], 'O fim da função devolve False: sem regra que case, a conexão é negada, como um grupo de segurança.'),
        mcq('q6', 'Em uma ACL, uma regra "permitir tudo" foi colocada antes de uma regra "negar a faixa 203.0.113.0/24". O que acontece com essa faixa?', 'c', [
          'É negada, porque a regra de negar tem prioridade sobre qualquer permissão da lista',
          'É negada só fora do horário comercial, quando o provedor reaplica as regras',
          'É permitida, pois a primeira regra que casa vale',
          'A ACL é recusada pelo provedor por conter conflito'
        ], 'Em ACL a ordem decide: a regra "permitir tudo" casa primeiro e encerra a avaliação. O sistema não recusa a configuração nem aplica prioridade especial a negações.'),
        mcq('q7', 'Qual medida limita o movimento lateral caso a camada de aplicação seja comprometida?', 'b', [
          'Colocar os componentes na mesma sub-rede pública para simplificar as regras',
          'O banco aceitar conexões somente vindas do grupo da aplicação',
          'Compartilhar uma única conta administrativa entre os componentes do sistema',
          'Abrir a porta do banco para a internet inteira, protegendo o acesso com uma senha forte e rotação periódica'
        ], 'Segmentação com origem restrita impede que outros pontos alcancem o banco. As demais opções ampliam o alcance do invasor.'),
        fill('q8', 'Complete: a porta usada pelo HTTPS, aberta a todos em um site público, é a ___.', `regra_publica = (___, '0.0.0.0/0')  # HTTPS`, ['443'], 'HTTPS usa a porta 443; a porta 22 é a de administração por SSH e não deve ser aberta ao mundo.')
      ]
    },
    {
      id: 'mni-08-balanceamento-de-carga',
      title: 'Balanceamento de carga',
      goal: 'Entender para que serve o balanceador, os algoritmos round robin e menos conexões, as verificações de saúde e a persistência de sessão, com uma simulação.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Para que serve um balanceador',
            'Balanceador de carga é um serviço que recebe as requisições dos usuários em um único endereço e as distribui entre várias instâncias idênticas. Serve a dois objetivos: capacidade (várias máquinas atendem mais gente do que uma) e disponibilidade (se uma cai, as outras seguem). Para o usuário, nada muda: ele conhece só o endereço do balanceador. Os balanceadores mais comuns atuam na camada de aplicação (entendem HTTP e podem rotear por caminho) ou na camada de transporte (só encaminham conexões). Detalhes de protocolos estão no curso de Redes.'
          ),
          sl(
            'Algoritmos de distribuição',
            'Round robin (revezamento): a requisição 1 vai ao servidor A, a 2 ao B, a 3 ao C, a 4 volta ao A. Simples e justo quando as requisições custam o mesmo. Menos conexões: cada nova requisição vai ao servidor com menos conexões ativas no momento; se algumas requisições são longas e outras curtas, isso evita sobrecarregar quem pegou as pesadas. Existem variações com pesos (servidor maior recebe mais). Erro comum: usar round robin com requisições de duração muito diferente, deixando um servidor entupido enquanto outro fica ocioso.'
          ),
          sl(
            'Verificações de saúde',
            'O balanceador testa periodicamente cada servidor (por exemplo, pede um endereço de verificação que deve responder com sucesso). Se um servidor falha em algumas verificações seguidas, é retirado da rotação e deixa de receber tráfego; quando volta a responder, é reincluído. Sem isso o balanceador continuaria mandando usuários para uma máquina morta. A verificação deve testar o que importa (a aplicação está apta a atender?), não só se a máquina responde a ping, e a página de verificação não deve expor informações sensíveis.'
          ),
          sl(
            'Sessão e persistência',
            'Se a aplicação guarda o estado do usuário (por exemplo, o carrinho) na memória do servidor, a segunda requisição precisa cair no mesmo servidor: é a afinidade (sticky session), feita por cookie ou pelo IP. O custo: distribui pior, e se aquele servidor cair, o usuário perde o estado. A solução mais robusta é aplicação sem estado: o estado fica em um serviço externo (banco, cache) e qualquer servidor atende qualquer requisição (tema retomado em Twelve-Factor). Cookies de sessão devem ser protegidos e não conter dados pessoais em texto claro.'
          ),
          sl(
            'Simulação: round robin x menos conexões',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Três servidores; as requisições têm duração em unidades de tempo (uma pesada, de 10, no início, e as demais de 1). A função simula, em passos de tempo, qual servidor recebe cada requisição e mostra o total de trabalho atribuído a cada um. A segunda parte retira um servidor "doente" via verificação de saúde. A saída foi obtida de verdade ao executar o código.',
            `duracoes = [10, 1, 1, 1, 1, 1, 1, 1, 1]   # 1 pesada + 8 leves

def simular(politica, saudaveis=('A', 'B', 'C')):
    carga = {s: 0 for s in saudaveis}
    for i, d in enumerate(duracoes):
        if politica == 'round_robin':
            alvo = saudaveis[i % len(saudaveis)]
        else:  # menos carga acumulada (aproxima menos conexoes)
            alvo = min(saudaveis, key=lambda s: carga[s])
        carga[alvo] += d
    return carga

print('round robin  :', simular('round_robin'))
print('menos carga  :', simular('menos_conexoes'))
# verificacao de saude: o servidor C falhou e saiu da rotacao
print('sem C (RR)   :', simular('round_robin', ('A', 'B')))

# Saída real (executado nesta máquina):
# round robin  : {'A': 12, 'B': 3, 'C': 3}
# menos carga  : {'A': 10, 'B': 4, 'C': 4}
# sem C (RR)   : {'A': 14, 'B': 4}`
          ),
          sl(
            'Balanceadores e segurança',
            'O balanceador costuma ser o ponto de entrada público: por isso termina a conexão cifrada (TLS) com um certificado válido, aceita só as portas necessárias e é a única parte exposta, enquanto os servidores ficam em sub-redes privadas aceitando conexões apenas dele. Também pode aplicar limites de taxa e integrar um firewall de aplicação. Ele próprio é um ponto único de falha em potencial, mas os serviços gerenciados já são distribuídos por várias zonas pelo provedor (conforme a documentação do serviço).'
          )
        ]
      },
      questions: [
        mcq('q1', 'Quatro requisições chegam a três servidores A, B, C em round robin. Para qual servidor vai a quarta?', 'b', [
          'B',
          'A',
          'C',
          'Ao servidor com menos conexões, qualquer um'
        ], 'O revezamento é A, B, C, e a quarta volta ao A. Não se aplica o critério de menos conexões nesse algoritmo.'),
        mcq('q2', 'As requisições de um sistema têm durações muito diferentes (algumas de segundos, outras de milissegundos). Qual algoritmo tende a distribuir melhor a carga?', 'c', [
          'Round robin, porque o revezamento ignora a duração e por isso é mais justo',
          'Enviar tudo ao primeiro servidor até ele encher',
          'Menos conexões, que envia cada pedido ao servidor menos ocupado',
          'Sortear o servidor por data de criação da instância'
        ], 'Menos conexões leva em conta a carga atual de cada servidor. O revezamento ignora a duração e pode acumular requisições pesadas em um servidor.'),
        mcq('q3', 'Para que serve a verificação de saúde?', 'a', [
          'Retirar da rotação os servidores que não respondem e reincluí-los quando voltarem a responder bem',
          'Aumentar o tamanho das instâncias quando a CPU sobe e reduzi-las quando a demanda cai de novo',
          'Criptografar o tráfego entre o usuário e o servidor',
          'Medir a satisfação dos usuários com o serviço'
        ], 'A verificação de saúde evita enviar tráfego a máquinas com defeito. Aumentar tamanho é escala, cifrar é TLS, e satisfação de usuários é outra medida.'),
        fill('q4', 'Complete: o algoritmo que revezam os servidores em ordem circular chama-se round ___.', `algoritmo = 'round ___'`, ['robin'], 'Round robin significa revezamento em ordem circular entre os servidores.'),
        mcq('q5', 'O que acontece com o usuário quando se usa afinidade de sessão e o servidor com seu carrinho na memória cai?', 'd', [
          'Nada, pois o balanceador copia a memória a cada requisição',
          'O balanceador desliga os servidores restantes por segurança até a equipe revisar o incidente',
          'O provedor restaura o carrinho automaticamente do backup',
          'Perde o estado guardado naquele servidor, como o carrinho'
        ], 'O estado só existia na memória do servidor caído. Por isso é melhor guardar o estado externamente, em um serviço compartilhado.'),
        mcq('q6', 'Na simulação, com round robin, o servidor A recebeu 10+1+1 = 12 de carga, enquanto "menos carga" distribuiu melhor. Qual a lição?', 'b', [
          'Round robin é o algoritmo mais indicado quando as requisições têm durações diferentes entre si, pois equilibra o tempo',
          'Com durações desiguais, o revezamento simples pode desequilibrar a carga',
          'A duração das requisições não influencia a carga dos servidores',
          'Servidores com mais carga acumulada recebem as próximas requisições'
        ], 'A requisição pesada caiu no A e o revezamento continuou mandando mais a ele. O algoritmo de menos carga mandou as leves aos outros servidores, e não prioriza o mais carregado.'),
        mcq('q7', 'Por que os servidores de aplicação ficam em sub-redes privadas atrás do balanceador?', 'b', [
          'Porque servidores em sub-redes privadas sempre processam requisições mais rápido, já que a rede interna é menos disputada',
          'Para que só o balanceador seja exposto e os servidores aceitem tráfego dele',
          'Porque o balanceador precisa estar na mesma máquina dos servidores',
          'Porque sub-redes públicas não aceitam instâncias'
        ], 'Reduz a superfície de ataque. Velocidade, localização na mesma máquina e impossibilidade de instâncias em sub-redes públicas são afirmações sem fundamento.'),
        fill('q8', 'Complete: para qualquer servidor poder atender qualquer requisição, a aplicação deve ser sem ___ (o estado fica fora dela).', `# aplicacao sem ___: o carrinho fica em um servico externo`, ['estado'], 'Aplicação sem estado guarda o estado em serviço externo, o que dispensa afinidade de sessão.')
      ]
    },
    {
      id: 'mni-09-dns-cdn-e-entrega-de-conteudo',
      title: 'DNS, CDN e entrega de conteúdo',
      goal: 'Entender a resolução de nomes, o papel do cache e do TTL, como uma CDN usa pontos de borda para acelerar a entrega e simular um cache.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'DNS: a agenda telefônica da internet',
            'DNS (Sistema de Nomes de Domínio) traduz nomes legíveis (www.example.com) em endereços IP. Quando você digita o nome, o seu dispositivo pergunta a um resolvedor, que consulta servidores até encontrar o registro. Registros comuns: A (nome para IPv4), AAAA (nome para IPv6), CNAME (apelido para outro nome) e MX (servidores de e-mail). Os serviços de DNS em nuvem permitem criar e alterar registros por API e podem responder de acordo com saúde e localização. Mais protocolo, no curso de Redes. Use sempre domínios de exemplo (example.com) em testes.'
          ),
          sl(
            'Cache e TTL',
            'Para não perguntar toda hora, as respostas ficam guardadas em cache por um tempo chamado TTL (time to live), em segundos. TTL longo reduz consultas e acelera, mas uma mudança de endereço demora a ser percebida (usuários seguem recebendo o IP antigo até o cache expirar). TTL curto propaga mudanças rápido, mas aumenta consultas. Prática: antes de uma migração planejada, reduzir o TTL com antecedência; depois da estabilização, subi-lo de novo. Erro comum: mudar o registro e achar que "o DNS está quebrado" quando é só o cache.'
          ),
          sl(
            'O que é uma CDN',
            'CDN (rede de entrega de conteúdo) é um conjunto de servidores espalhados pelo mundo (pontos de borda, "edge") que guardam cópias de conteúdo (imagens, vídeos, scripts, páginas) perto dos usuários. O usuário recebe do ponto mais próximo, com menos latência (tempo de ida e volta), e o servidor de origem recebe bem menos requisições, o que reduz custo e carga. Quando o conteúdo está na borda é um acerto (hit); quando não está, é uma falha (miss): a borda busca na origem, guarda a cópia e entrega. Conteúdo dinâmico e personalizado, ou com dados pessoais, geralmente não deve ser guardado em cache compartilhado.'
          ),
          sl(
            'Controlando o cache da CDN',
            'Cada conteúdo tem um tempo de vida no cache (definido por cabeçalhos da origem ou regras da CDN). Para publicar uma nova versão antes do prazo, faz-se uma invalidação (purge), ou melhor, usa-se um nome diferente para o arquivo (por exemplo, com a versão ou o hash no nome), evitando depender de invalidar. Cuidados de segurança: conteúdo privado (faturas, perfis) não vai em cache público; o acesso a conteúdo restrito usa endereços assinados com validade curta; a origem deve aceitar tráfego só da CDN; e o tráfego usa TLS.'
          ),
          sl(
            'Simulação de cache com TTL',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Um cache guarda o conteúdo com TTL. A função pedir() devolve hit se a cópia existe e não expirou; senão busca na origem (miss) e guarda. O relógio é simulado por uma lista de instantes em segundos; o TTL é de 60 s. A taxa de acertos mostra o ganho da borda. A saída foi obtida de verdade ao executar o código.',
            `TTL = 60
cache = {}          # chave -> instante em que a copia expira
origem_chamadas = 0

def pedir(chave, agora):
    global origem_chamadas
    if chave in cache and cache[chave] > agora:
        return 'hit'
    origem_chamadas += 1         # busca na origem
    cache[chave] = agora + TTL
    return 'miss'

pedidos = [0, 5, 10, 59, 61, 62, 120, 125]
resultados = [pedir('logo.png', t) for t in pedidos]
print(resultados)
print('chamadas a origem:', origem_chamadas, 'de', len(pedidos), 'pedidos')
print('taxa de acertos:', resultados.count('hit') / len(pedidos))

# Saída real (executado nesta máquina):
# ['miss', 'hit', 'hit', 'hit', 'miss', 'hit', 'hit', 'miss']
# chamadas a origem: 3 de 8 pedidos
# taxa de acertos: 0.625`
          ),
          sl(
            'Quando usar e erros comuns',
            'Use CDN para conteúdo estático e muito acessado e para absorver picos; use DNS com TTL adequado para facilitar migrações e failover. Erros comuns: cachear respostas personalizadas e servir a página de uma pessoa a outra (vazamento de dados pessoais, grave); não versionar arquivos e ficar preso a versões antigas no cache; deixar a origem aberta a toda a internet, permitindo contornar a CDN; e esquecer que a CDN também gera registros de acesso (com IPs de usuários), que seguem as regras de privacidade, com retenção limitada e finalidade clara.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que o DNS faz?', 'c', [
          'Criptografa o conteúdo das páginas entre servidor e navegador',
          'Escolhe o servidor com menos conexões ativas',
          'Traduz nomes legíveis em endereços IP',
          'Armazena os arquivos do site em vários pontos do mundo'
        ], 'DNS resolve nomes em endereços IP. Criptografia é TLS, escolher o servidor menos carregado é balanceamento e distribuir cópias é papel da CDN.'),
        mcq('q2', 'Uma equipe alterou o IP de um site, mas alguns usuários ainda acessam o endereço antigo por mais de uma hora. Qual é a explicação mais provável?', 'b', [
          'O DNS apagou o registro novo por conflito com o antigo e precisa ser recriado manualmente pela equipe',
          'O TTL era longo e os caches ainda guardam o registro antigo',
          'O provedor de nuvem bloqueou a mudança até aprovação manual',
          'Os navegadores não aceitam IPs alterados'
        ], 'Respostas ficam em cache até o TTL expirar, e por isso a mudança se propaga aos poucos. As outras opções inventam mecanismos inexistentes.'),
        mcq('q3', 'Qual é o principal benefício de uma CDN para usuários distantes do servidor de origem?', 'd', [
          'Aumentar a capacidade de escrita do banco de dados da origem durante os picos de acesso',
          'Permitir que o conteúdo seja entregue sem criptografia',
          'Eliminar a necessidade de ter um servidor de origem',
          'Receber o conteúdo de um ponto de borda próximo, com menor latência'
        ], 'A cópia próxima reduz a latência. A CDN não escala o banco, não dispensa TLS e continua dependendo da origem para o conteúdo novo.'),
        fill('q4', 'Complete: o tempo durante o qual uma resposta fica em cache chama-se ___ (time to live).', `registro = {'nome': 'www.example.com', 'ttl': 300}  # o campo ___ controla o cache`, ['ttl'], 'TTL (time to live) define quantos segundos o cache pode reutilizar a resposta.'),
        mcq('q5', 'Qual cuidado evita expor dados pessoais ao usar CDN?', 'd', [
          'Aumentar o TTL das páginas personalizadas para reduzir consultas à origem durante os picos de acesso',
          'Liberar a origem a toda a internet para facilitar o diagnóstico',
          'Usar o mesmo endereço público de invalidação para cada cliente da CDN, para simplificar a operação diária',
          'Não guardar em cache compartilhado respostas personalizadas, como páginas de perfil, faturas e dados de pedidos'
        ], 'Páginas por usuário no cache compartilhado podem ser entregues a outra pessoa. TTL maior e origem aberta pioram a situação, e o endereço de invalidação não protege dados.'),
        mcq('q6', 'Na simulação, o pedido em 61 s foi miss, embora houvesse cópia desde 0 s. Por quê?', 'b', [
          'A cópia foi apagada pelo pedido feito em 59 s, que removeu a chave do cache antes do próximo acesso',
          'A cópia expirou em 60 s (TTL), então foi preciso buscar de novo na origem',
          'O relógio da simulação voltou ao zero depois do pedido em 59 s, e por isso a cópia pareceu nova',
          'A chave logo.png mudou de nome'
        ], 'O primeiro miss em 0 s guardou a cópia até 60; em 61 s ela já estava vencida. Nenhum outro evento (apagamento, relógio, nome) ocorre no código.'),
        mcq('q7', 'Qual estratégia permite publicar uma nova versão de um arquivo estático sem depender de invalidar o cache?', 'c', [
          'Reduzir o TTL do DNS para 1 segundo e aguardar a propagação nos resolvedores',
          'Apagar a origem por alguns minutos',
          'Colocar a versão ou um hash no nome do arquivo',
          'Pedir que cada usuário reinicie o navegador e limpe o cache local'
        ], 'Um nome novo é um conteúdo novo para o cache. O TTL do DNS e a origem indisponível não afetam o conteúdo em cache, e reiniciar navegadores é inviável.'),
        fill('q8', 'Complete: quando o conteúdo já está na borda e é entregue de lá, o resultado é um ___ (acerto de cache).', `resultado = pedir('logo.png', 5)   # devolve '___'`, ['hit'], 'Hit é o acerto de cache; miss é a falha, quando é preciso buscar na origem.')
      ]
    },
    {
      id: 'mni-10-autoscaling-politicas-e-metricas',
      title: 'Autoscaling: políticas e métricas',
      goal: 'Entender escala por métrica, agendada e preditiva, tempo de aquecimento, oscilação (flapping), limites mínimo e máximo, com uma simulação.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é autoscaling',
            'Autoscaling (escala automática) é o serviço que aumenta ou diminui o número de instâncias conforme a necessidade, sem ação humana. Ele depende de três coisas: um grupo de instâncias idênticas criadas a partir da mesma imagem, uma métrica que mede a carga e uma política que diz o que fazer. Escalar para fora (horizontal) adiciona instâncias; escalar para cima (vertical) aumenta o tamanho de uma. Autoscaling costuma ser horizontal, ligado a um balanceador, e exige aplicação sem estado.'
          ),
          sl(
            'Tipos de política',
            'Por métrica (ou por alvo): "manter a CPU média perto de 60%"; se sobe, adiciona instâncias; se cai, remove. Outras métricas úteis: requisições por instância e tamanho da fila de tarefas. Agendada: para picos previsíveis ("de segunda a sexta, às 8h, mínimo de 6 instâncias"). Preditiva: o serviço aprende padrões históricos e se antecipa (conceito; a disponibilidade e o funcionamento dependem do provedor). Em geral combinam-se: agendada para o previsível, por métrica para o imprevisto. Escolha uma métrica que realmente reflita a carga: CPU não revela gargalo de disco ou de banco.'
          ),
          sl(
            'Limites mínimo e máximo',
            'Todo grupo de autoscaling tem um mínimo e um máximo. O mínimo garante capacidade e disponibilidade (pelo menos duas instâncias em zonas diferentes em produção). O máximo é um freio de custo e segurança: evita uma conta enorme causada por erro, por um laço de requisições ou por ataque de negação de serviço. Sem máximo, uma falha de configuração vira prejuízo financeiro; com máximo baixo demais, o serviço não suporta o pico. Defina o máximo pensando no maior pico legítimo mais uma folga, e configure alertas de custo.'
          ),
          sl(
            'Aquecimento (cooldown) e oscilação (flapping)',
            'Uma instância nova leva tempo para ficar pronta (criar, iniciar, carregar a aplicação, passar nas verificações). Esse é o tempo de aquecimento. Se o autoscaling reavalia a carga imediatamente e ainda não vê o efeito das instâncias recém-criadas, ele pede mais e mais: exagera. Depois a carga cai e ele remove tudo, e depois adiciona de novo: isso é oscilação (flapping), que desperdiça dinheiro e prejudica a estabilidade. Defesas: período de espera (cooldown) entre ações, margens diferentes para subir e descer (por exemplo, sobe acima de 70%, desce abaixo de 30%) e olhar a média de uma janela de tempo, não um instante.'
          ),
          sl(
            'Simulação de autoscaling',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Cada instância atende 100 requisições por minuto. Regra: se a utilização passa de 70%, adiciona 1 instância; se cai abaixo de 30%, remove 1; mínimo 2, máximo 6. O cooldown é de 2 minutos entre ações. A lista é a carga por minuto (um pico e depois a queda). A saída foi obtida de verdade ao executar o código.',
            `carga = [150, 180, 400, 520, 520, 520, 300, 150, 80, 60]  # req/min
instancias, ultima_acao = 2, -99
MIN, MAX, COOLDOWN = 2, 6, 2

for minuto, c in enumerate(carga):
    util = c / (instancias * 100)
    acao = '-'
    if minuto - ultima_acao >= COOLDOWN:
        if util > 0.70 and instancias < MAX:
            instancias += 1; ultima_acao = minuto; acao = 'sobe'
        elif util < 0.30 and instancias > MIN:
            instancias -= 1; ultima_acao = minuto; acao = 'desce'
    print(minuto, 'carga', c, 'util', round(util, 2), acao, '->', instancias)

# Saída real (executado nesta máquina):
# 0 carga 150 util 0.75 sobe -> 3
# 1 carga 180 util 0.6 - -> 3
# 2 carga 400 util 1.33 sobe -> 4
# 3 carga 520 util 1.3 - -> 4
# 4 carga 520 util 1.3 sobe -> 5
# 5 carga 520 util 1.04 - -> 5
# 6 carga 300 util 0.6 - -> 5
# 7 carga 150 util 0.3 - -> 5
# 8 carga 80 util 0.16 desce -> 4
# 9 carga 60 util 0.15 - -> 4`
          ),
          sl(
            'Boas práticas',
            'Teste com carga antes do dia do pico; mantenha a imagem leve para o aquecimento ser rápido; use verificações de saúde para só enviar tráfego a instâncias prontas; monitore o custo; evite que filas ou conexões de longa duração percam trabalho na remoção (aguarde o término das conexões antes de encerrar uma instância); e não grave dados pessoais nos registros de decisão de escala, só números e identificadores técnicos.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual política é a mais adequada para um pico previsível, como a abertura diária do expediente às 8h?', 'd', [
          'Escala por tamanho de disco',
          'Escala vertical manual feita por uma pessoa de plantão',
          'Reduzir o máximo do grupo para zero',
          'Escala agendada'
        ], 'Picos previsíveis podem ser antecipados por agenda. Disco não mede carga de requisições, intervenção manual contradiz a automação e máximo zero desliga o serviço.'),
        mcq('q2', 'Para que serve o limite máximo de instâncias em um grupo de autoscaling?', 'c', [
          'Garantir que o serviço mantenha ao menos duas instâncias disponíveis, em zonas diferentes',
          'Aumentar o tempo de aquecimento das instâncias novas',
          'Evitar custo descontrolado causado por erro de configuração, laço de requisições ou ataque',
          'Impedir que o balanceador distribua a carga'
        ], 'O máximo é o freio de custo e de abuso; garantir mínimo é o papel do limite mínimo. O máximo não altera aquecimento nem o balanceamento.'),
        mcq('q3', 'O que é oscilação (flapping) em autoscaling?', 'a', [
          'Subir e descer instâncias repetidamente por reagir a variações curtas da carga',
          'Trocar a imagem das instâncias durante a escala, substituindo as antigas pelas versões atualizadas',
          'Mover todas as instâncias de uma região para outra',
          'Reduzir o limite mínimo para zero'
        ], 'Flapping é a instabilidade de adicionar e remover seguidamente, causando desperdício. As demais opções são operações diferentes.'),
        fill('q4', 'Complete: o intervalo de espera entre duas ações de escala, para dar tempo de a mudança fazer efeito, chama-se ___.', `COOLDOWN = 2   # minutos de ___ entre acoes`, ['cooldown', 'aquecimento', 'espera'], 'O cooldown evita decisões em cascata antes de as instâncias novas ficarem prontas.'),
        mcq('q5', 'Uma política adiciona instâncias quando a CPU passa de 70%, mas as novas levam cinco minutos para ficar prontas e a política reavalia a cada minuto. Qual risco existe?', 'c', [
          'Remover o grupo inteiro de uma vez por engano quando a CPU cai',
          'Escalar para zero instâncias, interrompendo o serviço até alguém corrigir a política',
          'Pedir instâncias demais antes de ver o efeito das primeiras',
          'Aumentar o tempo de resposta do DNS'
        ], 'Sem cooldown ou com aquecimento ignorado, a política exagera a expansão. Remover tudo ou escalar para zero não decorre dessa configuração, e o DNS não participa.'),
        mcq('q6', 'Na simulação, no minuto 3 (carga 520) a utilização era alta, mas o grupo só subiu no minuto 4. Por quê?', 'a', [
          'O cooldown de 2 minutos impediu uma nova ação logo após a anterior',
          'O limite máximo de instâncias foi atingido, e por isso a política não pôde adicionar mais máquinas',
          'A utilização estava abaixo de 70%',
          'A regra de descer foi executada primeiro'
        ], 'A última ação ocorreu no minuto 2 e o cooldown exige 2 minutos de intervalo. Nem o máximo (6) nem uma utilização baixa explicam: era alta e o grupo ainda estava abaixo do máximo.'),
        mcq('q7', 'Por que autoscaling horizontal exige, em geral, aplicação sem estado?', 'b', [
          'Porque balanceadores de carga recusam instâncias que guardam qualquer tipo de estado local na memória',
          'Porque qualquer instância precisa atender qualquer requisição e as instâncias são descartadas e recriadas',
          'Porque o provedor cobra mais por aplicações com estado',
          'Porque sem estado a CPU das instâncias fica abaixo de 70% e dispensa a política de escala'
        ], 'Instâncias descartáveis não podem guardar dados exclusivos. As outras opções são falsas ou irrelevantes.'),
        fill('q8', 'Complete: se a utilização passa de 0,70 e há espaço abaixo do máximo, o grupo ___ uma instância.', `if util > 0.70 and instancias < MAX:
    instancias ___ 1   # operador de aumento`, ['+=', '+ ='], 'Soma-se uma instância ao grupo com +=, respeitando o limite máximo.')
      ]
    },
    {
      id: 'mni-11-alta-disponibilidade-multi-zona',
      title: 'Alta disponibilidade e multi-zona',
      goal: 'Entender redundância, remoção de pontos únicos de falha e failover, e calcular o ganho de disponibilidade com uma simulação.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é alta disponibilidade',
            'Alta disponibilidade (HA) é projetar o sistema para continuar funcionando mesmo quando componentes falham, porque componentes sempre falham: discos, máquinas, redes, prédios inteiros. O objetivo não é eliminar falhas, é impedir que uma falha derrube o serviço. Isso se mede em disponibilidade (percentual de tempo no ar) e se promete em SLA (já visto). Erro comum: achar que "está na nuvem" já significa alta disponibilidade; uma única VM em uma única zona continua sendo um ponto único de falha.'
          ),
          sl(
            'Pontos únicos de falha (SPOF)',
            'Um ponto único de falha é qualquer componente cuja queda derruba tudo. Exemplos: uma só VM, um só banco, um só balanceador, um só link, um só segredo ou DNS. Para encontrá-los, percorra o caminho de uma requisição e pergunte, em cada passo, "e se isto cair?". A cura é a redundância: duas ou mais cópias independentes. O trabalho de HA é caçar SPOFs, do mais provável ao mais caro, e decidir quais vale a pena remover pelo custo.'
          ),
          sl(
            'Multi-zona: redundância independente',
            'Zona de disponibilidade é um local (um ou mais data centers) com energia, refrigeração e rede independentes dentro de uma região. Distribuir instâncias por pelo menos duas zonas protege de falha de uma zona inteira: a outra continua. Multi-região protege até de falha regional, com mais custo e complexidade (dados replicados à distância, latência, regras de localização de dados e LGPD sobre transferência internacional). Em muitos serviços gerenciados (banco, balanceador), o modo multi-zona é uma opção ligada por configuração e mais cara, vale conferir a documentação.'
          ),
          sl(
            'Failover',
            'Failover é a troca automática para o componente reserva quando o principal falha. Duas arquiteturas: ativo-ativo (todas as cópias atendem ao mesmo tempo, e se uma cai, as outras absorvem; é preciso ter folga de capacidade) e ativo-passivo (uma atende e outra espera; no failover a passiva assume, com algum tempo de troca). Ambas exigem detecção da falha (verificações de saúde) e dados sincronizados. Failover que nunca foi testado costuma falhar quando necessário: faça simulações periódicas de falha.'
          ),
          sl(
            'Conta e simulação: o ganho da redundância',
            'Se um componente tem disponibilidade a, e ele falha de forma independente, duas cópias em paralelo só ficam fora do ar se AMBAS falharem: disponibilidade = 1 - (1 - a) elevado a n. Em série (um depende do outro), multiplicam-se: a1 x a2. O código abaixo é simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo, e usa uma disponibilidade fictícia de 99% por componente. A segunda parte sorteia falhas (random com semente fixa) e conta quantos minutos o serviço ficou fora. A saída foi obtida de verdade ao executar o código.',
            `import random

a = 0.99
for n in (1, 2, 3):
    print(n, 'copia(s) em paralelo:', round(1 - (1 - a) ** n, 6))
print('app 0.99 em serie com banco 0.99:', round(0.99 * 0.99, 4))

random.seed(7)
MINUTOS = 100000
fora_1 = fora_2 = 0
for _ in range(MINUTOS):
    zona_a_cai = random.random() > a
    zona_b_cai = random.random() > a
    if zona_a_cai:
        fora_1 += 1                 # uma zona so: cai junto
    if zona_a_cai and zona_b_cai:
        fora_2 += 1                 # duas zonas: so cai se ambas caem
print('minutos fora, 1 zona :', fora_1)
print('minutos fora, 2 zonas:', fora_2)

# Saída real (executado nesta máquina):
# 1 copia(s) em paralelo: 0.99
# 2 copia(s) em paralelo: 0.9999
# 3 copia(s) em paralelo: 0.999999
# app 0.99 em serie com banco 0.99: 0.9801
# minutos fora, 1 zona : 984
# minutos fora, 2 zonas: 8`
          ),
          sl(
            'Custo x disponibilidade e armadilhas',
            'Cada "9" a mais custa mais caro: redundância dobra recursos, dados precisam ser sincronizados, e a complexidade traz novos erros. Decida pelo impacto de uma parada no negócio, não por perfeccionismo. Armadilhas: redundância que compartilha a mesma dependência escondida (duas VMs na mesma zona, ou dois serviços que usam o mesmo banco); dados replicados que também replicam um erro; capacidade insuficiente: se uma zona cai e a outra não aguenta a carga toda, o failover vira queda; e esquecer de testar. Backups e recuperação de desastres são o tema da próxima lição.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que é um ponto único de falha?', 'd', [
          'Um componente que consome mais de 90% da CPU',
          'Um servidor que fica em uma sub-rede privada',
          'Um componente com o certificado de segurança vencido',
          'Um componente cuja queda derruba o serviço inteiro, sem que nada o substitua'
        ], 'SPOF é definido pelo efeito da falha: tudo para. Carga alta, sub-rede privada ou certificado vencido podem ser problemas, mas não definem o conceito.'),
        mcq('q2', 'Uma empresa tem duas VMs de aplicação, mas ambas na mesma zona de disponibilidade. Qual risco continua?', 'a', [
          'A falha da zona inteira derruba as duas',
          'As VMs deixam de ser atendidas pelo balanceador',
          'As duas VMs passam a compartilhar a mesma memória',
          'A segunda VM é cobrada em dobro por estar na mesma zona'
        ], 'As duas dependem da mesma zona, então a redundância é parcial. Balanceador, memória compartilhada e cobrança em dobro não têm relação com o cenário.'),
        mcq('q3', 'Qual a diferença entre ativo-ativo e ativo-passivo?', 'b', [
          'No ativo-ativo existe uma única cópia em operação contínua; no ativo-passivo existem duas cópias idênticas',
          'No ativo-ativo todas as cópias atendem juntas; no ativo-passivo uma espera para assumir se a principal falhar',
          'No ativo-passivo as cópias ficam em regiões diferentes e no ativo-ativo na mesma zona de disponibilidade, o que explica os nomes',
          'São nomes diferentes para a mesma arquitetura'
        ], 'A diferença é o papel das cópias durante a operação normal. Não é o número de cópias nem sua localização.'),
        fill('q4', 'Complete: a troca automática para o componente reserva quando o principal falha chama-se ___ (em inglês).', `# detecta a falha -> dispara o ___ para o reserva`, ['failover', 'fail over'], 'Failover é a transferência automática da carga para a réplica ou o componente reserva.'),
        mcq('q5', 'Dois componentes em série, cada um com 99% de disponibilidade, resultam em qual disponibilidade conjunta?', 'a', [
          'Cerca de 98%, porque os dois precisam funcionar ao mesmo tempo',
          'Cerca de 99,99%, porque a redundância entre os dois componentes melhora o resultado final',
          'Exatamente 99%, porque a menor delas vale para o conjunto',
          'Cerca de 100%, porque as falhas se anulam'
        ], 'Em série multiplica-se: 0,99 x 0,99 = 0,9801. A melhora de 99,99% é o caso de dois componentes em paralelo, e as falhas não se anulam.'),
        mcq('q6', 'Um serviço roda em duas zonas, e cada uma usa 60% da sua capacidade. O que acontece se uma das zonas cai?', 'b', [
          'A zona restante absorve a carga sem problemas, pois a nuvem é elástica e cria capacidade na hora',
          'A zona restante recebe 120% da sua capacidade, e o failover vira degradação ou queda do serviço inteiro',
          'A carga some, porque os usuários param de acessar',
          'As duas zonas ficam com 60% cada uma novamente'
        ], 'Se cada zona já usa 60%, uma só não suporta 120%, a menos que escale rapidamente. Planeje folga ou autoscaling. A elasticidade não é garantia automática e a carga não some.'),
        mcq('q7', 'Qual prática aumenta a confiança de que o failover funcionará quando necessário?', 'c', [
          'Documentar o failover em detalhe e nunca executá-lo, para evitar riscos em produção',
          'Desligar as verificações de saúde para reduzir custos',
          'Simular falhas periodicamente e verificar a troca',
          'Confiar na disponibilidade informada no SLA do provedor como prova do funcionamento'
        ], 'Só o teste mostra se a troca funciona. Sem verificação de saúde não há detecção, e o SLA é uma promessa de compensação, não um teste.'),
        fill('q8', 'Complete: duas cópias em paralelo, com a = 0,99, dão 1 - (1 - 0,99) elevado a ___.', `n = ___   # numero de copias
print(1 - (1 - 0.99) ** n)`, ['2'], 'Com duas cópias o expoente é 2: 1 - 0,01 ao quadrado = 0,9999.')
      ]
    },
    {
      id: 'mni-12-recuperacao-de-desastres-rpo-e-rto',
      title: 'Recuperação de desastres: RPO e RTO',
      goal: 'Entender RPO e RTO, as quatro estratégias clássicas de recuperação de desastres e o equilíbrio entre custo e velocidade de recuperação.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Desastre, backup e recuperação',
            'Desastre é um evento que tira o serviço do ar por muito tempo ou destrói dados: falha de uma região, erro humano que apaga o banco, ataque de ransomware (sequestro dos dados por criptografia maliciosa), problema de software. Alta disponibilidade cobre falhas pequenas e rápidas; recuperação de desastres (DR) cobre o pior caso. Backup é uma cópia dos dados para poder restaurá-los; DR é o PLANO completo, com dados, infraestrutura, pessoas e testes, para voltar a operar. Erro comum: ter backup e acreditar que isso é um plano.'
          ),
          sl(
            'RPO e RTO',
            'RPO (objetivo de ponto de recuperação) é a quantidade MÁXIMA de dados que se aceita perder, medida em tempo: RPO de 1 hora significa que, no pior caso, perdem-se até 60 minutos de dados. Ele é determinado pela frequência da cópia: backup a cada 24 horas dá RPO de até 24 horas. RTO (objetivo de tempo de recuperação) é o tempo MÁXIMO aceitável para voltar a operar depois do desastre. RTO de 4 horas significa que o serviço deve estar de volta em até 4 horas. RPO olha para trás (dados), RTO olha para frente (tempo parado). São metas de negócio: quem decide é o dono do serviço, pelo impacto da perda e da parada.'
          ),
          sl(
            'As quatro estratégias clássicas',
            '1) Backup e restauração: copia-se os dados regularmente para outro local e, no desastre, recria-se a infraestrutura e restaura-se. Mais barato; RPO e RTO altos (horas ou dias). 2) Luz piloto: o mínimo essencial (por exemplo, o banco replicado) fica ligado no local de recuperação, e o resto é criado quando preciso. Custo baixo a médio; RTO menor. 3) Espera morna (warm standby): uma versão reduzida do ambiente completo já roda no local de recuperação e é ampliada no desastre. Custo médio; RTO de minutos. 4) Multi-site ativo-ativo: dois ou mais locais atendem de verdade ao mesmo tempo; quase sem perda e quase sem parada, mas com o maior custo e complexidade. Quanto menor o RPO/RTO, mais caro.'
          ),
          sl(
            'Tabela executada: escolhendo a estratégia',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Os números abaixo são FICTÍCIOS (RPO e RTO em minutos, custo em unidades por mês) apenas para ensinar o raciocínio. A função percorre as estratégias da mais barata para a mais cara e devolve a primeira que cumpre as metas. A segunda parte calcula o pior caso de perda de dados pelo intervalo do backup. A saída foi obtida de verdade ao executar o código.',
            `estrategias = [
    ('backup e restauracao', 1440, 1440, 10),
    ('luz piloto', 15, 240, 40),
    ('espera morna', 5, 30, 120),
    ('multi-site ativo-ativo', 0, 1, 300),
]

def escolher(rpo_max, rto_max):
    for nome, rpo, rto, custo in estrategias:
        if rpo <= rpo_max and rto <= rto_max:
            return nome, custo
    return None

print('RPO 24h, RTO 24h :', escolher(1440, 1440))
print('RPO 30min, RTO 6h:', escolher(30, 360))
print('RPO 5min, RTO 1h :', escolher(5, 60))
print('RPO 0, RTO 1min  :', escolher(0, 1))

intervalo_backup_h = 6
print('backup a cada', intervalo_backup_h, 'h -> perde ate', intervalo_backup_h, 'h de dados')

# Saída real (executado nesta máquina):
# RPO 24h, RTO 24h : ('backup e restauracao', 10)
# RPO 30min, RTO 6h: ('luz piloto', 40)
# RPO 5min, RTO 1h : ('espera morna', 120)
# RPO 0, RTO 1min  : ('multi-site ativo-ativo', 300)
# backup a cada 6 h -> perde ate 6 h de dados`
          ),
          sl(
            'Testar, proteger e eliminar',
            'Um plano de DR só vale se for testado: restaure um backup de verdade em ambiente isolado, meça o tempo real (comparando com o RTO) e corrija os problemas. Segurança do backup: cópia em conta e local separados (se a conta principal for invadida, o invasor não deve alcançar os backups), criptografia, versões imutáveis ou com bloqueio de exclusão contra ransomware e acesso mínimo. Privacidade: backup contém dados pessoais, então tem prazo de retenção e eliminação (a LGPD pede guardar só pelo tempo necessário; visão geral, sem substituir orientação jurídica) e a região do backup importa para a localização dos dados. Atenção a um conflito real: pedido de exclusão de um titular x cópias antigas; defina a política com orientação jurídica.'
          ),
          sl(
            'Armadilhas',
            'Armadilhas: nunca testar a restauração; backup na mesma conta e região do original; RPO e RTO nunca acordados com o negócio (ninguém sabe a meta); esquecer dependências (DNS, segredos, certificados, o diagrama da rede) que precisam também estar recuperáveis; manual de procedimentos desatualizado ou guardado só dentro do ambiente que caiu; e pensar que replicação é backup (a replicação copia também a exclusão acidental).'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que significa um RPO de 1 hora?', 'd', [
          'O serviço deve voltar a funcionar em até 1 hora depois de um desastre declarado',
          'O backup leva 1 hora para ser restaurado',
          'O serviço fica parado 1 hora por dia',
          'No pior caso, até 1 hora de dados pode ser perdida'
        ], 'RPO mede a perda máxima de dados no tempo. O tempo para voltar é o RTO, e as demais opções não são definições de RPO.'),
        mcq('q2', 'Qual métrica diz o tempo máximo aceitável para voltar a operar após um desastre?', 'b', [
          'RPO',
          'RTO',
          'SLA mensal de armazenamento',
          'Taxa de acertos do cache'
        ], 'RTO é o objetivo de tempo de recuperação. RPO trata de dados, o SLA de armazenamento fala de disponibilidade contratada e a taxa de acertos do cache é de desempenho.'),
        mcq('q3', 'Um backup é feito uma vez por dia. Qual é o pior caso de perda de dados se o desastre ocorrer pouco antes do próximo backup?', 'a', [
          'Quase 24 horas de dados',
          'Perda alguma, pois o último backup foi concluído com sucesso e está completo',
          'Uma hora de dados, que é o padrão da nuvem',
          'Os dados do mês inteiro'
        ], 'O RPO é determinado pelo intervalo da cópia: tudo o que foi gerado desde o último backup se perde. Não há padrão de uma hora nem perda mensal.'),
        fill('q4', 'Complete: a estratégia que mantém o mínimo essencial (como o banco replicado) ligado no local de recuperação chama-se luz ___.', `estrategia = 'luz ___'`, ['piloto'], 'Luz piloto lembra a chama sempre acesa de um aquecedor: o essencial fica ligado e o restante é criado quando necessário.'),
        mcq('q5', 'Uma empresa exige RPO de 5 minutos e RTO de 1 hora. Na tabela fictícia, qual é a estratégia mais barata que atende?', 'd', [
          'Backup e restauração',
          'Luz piloto',
          'Estratégia alguma serve, é preciso o multi-site ativo-ativo',
          'Espera morna'
        ], 'Espera morna tem RPO 5 e RTO 30, atendendo às metas. Backup e luz piloto têm RPO e RTO altos demais (luz piloto tem RPO de 15 minutos), e o multi-site é mais caro do que o necessário.'),
        mcq('q6', 'Por que replicar o banco para outra região não substitui o backup?', 'b', [
          'A replicação não funciona entre regiões diferentes, porque cada região usa um formato de dados próprio',
          'A replicação copia também a exclusão ou a corrupção acidental, quase em tempo real',
          'O backup é mais rápido de restaurar do que a réplica, por isso a réplica é dispensável',
          'A replicação grava os dados sem possibilidade de leitura'
        ], 'Se alguém apaga uma tabela, a réplica apaga também. O backup versionado permite voltar a um momento anterior. Replicação entre regiões existe e as outras afirmações não se sustentam.'),
        mcq('q7', 'Qual medida protege os backups de um ransomware que invada a conta principal?', 'c', [
          'Guardar os backups na mesma conta e com o mesmo usuário administrador, para simplificar a restauração',
          'Apagar os backups mais antigos a cada dia para reduzir a superfície disponível ao invasor',
          'Manter cópias em outra conta, com bloqueio de exclusão ou versões imutáveis',
          'Compartilhar os backups com a equipe inteira para ela poder restaurar sem pedir acesso'
        ], 'Separar conta e impedir a exclusão evita que o invasor destrua as cópias. As outras opções ampliam o acesso ou reduzem as cópias disponíveis.'),
        fill('q8', 'Complete: a restauração de um backup deve ser ___ periodicamente, medindo o tempo real e comparando com o RTO.', `# um plano de DR nao testado e so uma promessa
restauracao = '___'   # o que se faz com o backup, periodicamente`, ['testada', 'testado', 'testar', 'teste'], 'Sem teste de restauração não se sabe se o backup funciona nem quanto tempo leva.')
      ]
    },
    {
      id: 'mni-58-backup-e-dr-como-servico',
      title: 'Backup e recuperação de desastres como serviço',
      goal: 'Entender backup gerenciado, DR como serviço, políticas de retenção, testes de restauração, separação de acesso e criptografia, e cópias imutáveis como defesa contra ransomware, com uma simulação.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Backup gerenciado e DR como serviço',
            'Backup é uma cópia dos dados guardada à parte, para recuperar o que foi apagado, corrompido ou sequestrado. Backup gerenciado é o serviço em que o provedor agenda as cópias, guarda e controla a retenção; você define o que copiar, a frequência e por quanto tempo guardar. DR como serviço (disaster recovery as a service) vai além: mantém uma cópia replicada do ambiente em outra região para ligar o sistema quando a região principal falha. Retome da lição de RPO e RTO: o intervalo entre backups define o RPO (quantos dados você aceita perder) e o processo de restauração define o RTO (quanto tempo você aceita ficar fora).'
          ),
          sl(
            'Políticas de retenção',
            'Retenção é por quanto tempo cada cópia é guardada. Uma política comum guarda cópias diárias dos últimos dias, uma por semana nas últimas semanas e uma por mês nos últimos meses: assim há muitos pontos recentes e poucos antigos, equilibrando custo e opções de recuperação. Escolha pelo valor do dado e por exigências contratuais ou legais, sem exagerar: guardar para sempre custa dinheiro e, com dados pessoais, contraria a ideia de minimização. Defina também a eliminação: ao vencer, a cópia deve ser apagada de verdade, inclusive nas cópias replicadas.'
          ),
          sl(
            'Testes de restauração',
            'Um backup que nunca foi restaurado é uma esperança, não uma garantia: arquivos podem estar corrompidos, incompletos ou cifrados com uma chave que ninguém mais tem. Teste de restauração é recuperar uma cópia em ambiente de teste e conferir se os dados estão íntegros e se o tempo gasto cabe no RTO. Uma forma de conferir integridade é comparar o hash (resumo criptográfico) do original com o da cópia: se mudou um único caractere, o resumo muda. Faça testes periódicos, registre os resultados e ensaie o plano de recuperação completo.'
          ),
          sl(
            'Separação, criptografia e cópias imutáveis',
            'As cópias devem ficar protegidas separadamente da produção: conta e credenciais diferentes, chaves de criptografia guardadas à parte, autenticação multifator e acesso mínimo. Assim, quem invadir o ambiente de produção não consegue apagar nem cifrar também os backups. Ransomware é um software malicioso que cifra os dados e exige pagamento; a defesa é ter cópias que o atacante não consiga alterar. Cópia imutável é aquela que, depois de gravada, não pode ser modificada nem excluída até uma data de bloqueio, mesmo por quem tem credenciais altas. Regra prática 3-2-1: três cópias, em dois tipos de mídia, uma delas fora do local principal. Criptografe em repouso e em trânsito.'
          ),
          sl(
            'Simulação: retenção, imutabilidade e teste de restauração',
            'Simulação didática em Python puro: o conceito é o mesmo, serviços reais têm muito mais recursos. Linha a linha: ao longo de 120 dias, manter decide a classe de cada cópia: diária se tem menos de 7 dias, semanal se tem menos de 28 dias e cai em múltiplo de 7, mensal se tem menos de 90 dias e cai em múltiplo de 30. Depois, cada cópia mantida recebe um bloqueio por 30 dias, e excluir recusa apagar antes da data. Por fim, compara-se o hash do original com o de uma cópia boa e o de uma cópia com um caractere alterado.',
            `import hashlib

DIAS = 120
def manter(dia, hoje):
    idade = hoje - dia
    if idade < 7:
        return "diario"
    if idade < 28 and dia % 7 == 0:
        return "semanal"
    if idade < 90 and dia % 30 == 0:
        return "mensal"
    return None

hoje = DIAS
contagem = {"diario": 0, "semanal": 0, "mensal": 0}
mantidos = []
for dia in range(1, DIAS + 1):
    classe = manter(dia, hoje)
    if classe:
        contagem[classe] += 1
        mantidos.append(dia)
print(contagem, "total mantido:", len(mantidos), "de", DIAS)

# Copia imutavel: bloqueio ate uma data
bloqueio_ate = {d: d + 30 for d in mantidos}
def excluir(dia, agora):
    if agora < bloqueio_ate.get(dia, 0):
        return "negado (imutavel ate o dia " + str(bloqueio_ate[dia]) + ")"
    return "excluido"
print("excluir dia 119 no dia 120:", excluir(119, 120))
print("excluir dia 119 no dia 150:", excluir(119, 150))

# Teste de restauracao: compara o resumo (hash) do original e da copia
original = b"dados ficticios do banco"
resumo = hashlib.sha256(original).hexdigest()
copia_boa = original
copia_corrompida = b"dados ficticios do banc0"
print("restauracao ok:", hashlib.sha256(copia_boa).hexdigest() == resumo)
print("copia corrompida ok:", hashlib.sha256(copia_corrompida).hexdigest() == resumo)

# Saída real desta execução:
# {'diario': 7, 'semanal': 3, 'mensal': 2} total mantido: 12 de 120
# excluir dia 119 no dia 120: negado (imutavel ate o dia 149)
# excluir dia 119 no dia 150: excluido
# restauracao ok: True
# copia corrompida ok: False`
          ),
          sl(
            'Lendo o resultado',
            'Dos 120 backups diários, a política manteve 12: 7 diários, 3 semanais e 2 mensais; as demais 108 foram descartadas, o que limita custo e dados guardados. A tentativa de excluir a cópia do dia 119 no dia 120 foi negada porque ela está imutável até o dia 149; no dia 150 a exclusão passou. O teste de restauração com a cópia boa deu True e com a corrompida deu False: o resumo denuncia a diferença. Essa verificação deve ser feita regularmente, não só quando o desastre já aconteceu.'
          ),
          sl(
            'Erros comuns',
            'Guardar backups na mesma conta, com as mesmas credenciais e a mesma chave da produção; nunca testar a restauração; não copiar tudo o que é necessário (configurações, segredos em cofre, chaves); retenção infinita de dados pessoais; esquecer que a cópia replicada também precisa ser eliminada; e confiar só em replicação (que replica também a corrupção e o apagamento). Replicação não é backup: ela copia o erro junto. Para o desenho de RPO e RTO, volte à lição de recuperação de desastres.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma organização faz backups todo dia, mas nunca restaurou nenhum. O que se pode afirmar?', 'b', [
          'Está segura, pois o simples fato de existir uma cópia garante a recuperação',
          'Não se sabe se funcionam; só um teste de restauração mostra',
          'O RTO está garantido, pois o provedor mede o tempo de restauração sozinho',
          'A cópia diária substitui o plano de recuperação de desastres'
        ], 'Sem teste não se sabe se a cópia está íntegra nem quanto tempo leva restaurar. Ter cópia não garante recuperação, e o RTO precisa ser medido.'),
        mcq('q2', 'Backups são feitos uma vez por dia. Qual é o impacto no RPO?', 'c', [
          'O RPO passa a ser zero, pois existe uma cópia de cada dia',
          'O RPO passa a ser de uma semana, pois a retenção é semanal',
          'Pode haver perda de até cerca de 24 horas de dados',
          'O RPO é decidido só pelo tempo de restauração'
        ], 'O RPO é a perda máxima aceita e acompanha o intervalo entre cópias. Tempo de restauração define o RTO, e retenção não define o RPO.'),
        mcq('q3', 'Para que serve uma cópia imutável?', 'a', [
          'Impedir alteração e exclusão até uma data de bloqueio',
          'Acelerar a restauração e reduzir o RTO em um desastre',
          'Substituir sempre a criptografia em repouso dos dados guardados',
          'Dispensar a política de retenção e a eliminação das cópias antigas'
        ], 'A imutabilidade protege contra apagamento e cifragem maliciosos. Ela não acelera, não substitui criptografia nem retenção.'),
        fill('q4', 'Complete com o nome do teste que comprova se um backup realmente funciona.', `# um backup so e confiavel depois de um teste de ___
copia = restaurar("copia-do-dia")`, ['restauração', 'restauracao'], 'O teste de restauração comprova integridade e o tempo de recuperação.'),
        mcq('q5', 'Na simulação, 12 de 120 cópias foram mantidas. O que explica isso?', 'c', [
          'As outras 108 cópias falharam e foram perdidas',
          'O serviço só consegue guardar 12 cópias por limitação técnica',
          'Retenção escalonada: 7 diárias, 3 semanais, 2 mensais',
          'A política guarda uma cópia a cada 10 dias, sem distinção'
        ], 'A retenção escalonada mantém pontos recentes em maior número e poucos antigos. Não houve falha nem limite técnico, e a política tem três faixas.'),
        mcq('q6', 'Por que a exclusão da cópia do dia 119 foi negada no dia 120?', 'd', [
          'Porque o hash estava diferente',
          'Porque o dia 119 é semanal e não pode ser apagado',
          'Porque a cópia ainda estava em retenção diária por 7 dias',
          'Porque estava imutável até o dia 149'
        ], 'O bloqueio de imutabilidade (30 dias) vale até a data indicada. A exclusão não tem relação com hash, tipo semanal ou retenção diária.'),
        mcq('q7', 'Os backups ficam na mesma conta da produção, com a mesma chave de criptografia. Qual é o risco?', 'b', [
          'A restauração fica mais lenta por ser na mesma conta de produção',
          'Quem invadir a produção pode apagar ou cifrar também as cópias',
          'A criptografia deixa de funcionar nos backups dessa conta',
          'O provedor cobra duas vezes pelo armazenamento das cópias'
        ], 'A separação limita o dano de uma invasão. Não afeta a velocidade, a criptografia ou a cobrança por estar na mesma conta.'),
        fill('q8', 'Complete com o termo do resumo criptográfico usado para conferir se a cópia é igual ao original.', `import hashlib
# o ___ (resumo) do original deve ser igual ao da copia
resumo = hashlib.sha256(dados).hexdigest()`, ['hash'], 'O hash muda se os dados mudarem, permitindo conferir integridade.')
      ]
    },
    {
      id: 'mni-13-paas-em-profundidade',
      title: 'PaaS em profundidade',
      goal: 'Entender como funciona uma plataforma como serviço: implantação a partir do código, ambiente gerenciado, escala automática, configuração por variáveis de ambiente e a dependência do fornecedor.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Do código ao ar, sem servidor para administrar',
            'Em PaaS você envia o código (ou o artefato da aplicação) e a plataforma cuida do resto: prepara o ambiente de execução (a linguagem e suas bibliotecas base), instala as dependências, inicia a aplicação, expõe um endereço, renova certificados e reinicia se ela falhar. Você não administra sistema operacional, nem aplica correções do sistema, nem configura o firewall do servidor. Ganho: velocidade e menos operação. Isso explica por que PaaS é popular para sites, APIs e aplicações de negócio comuns.'
          ),
          sl(
            'Como é uma implantação em PaaS',
            'Fluxo típico: (1) você mantém o código em um repositório; (2) um comando ou o próprio repositório dispara a implantação; (3) a plataforma constrói a aplicação (build) a partir de um arquivo de dependências; (4) cria a nova versão em uma ou mais instâncias gerenciadas; (5) troca o tráfego para a nova versão e mantém a anterior para reverter. O trecho a seguir é ILUSTRATIVO, não executado aqui: o formato e os campos mudam entre plataformas e versões, e é preciso conferir a documentação da que você usa. Perceba que não aparece nenhuma senha: segredos vêm do serviço de segredos da plataforma, entregues como variáveis de ambiente.',
            `# ILUSTRATIVO, nao executado aqui (manifesto generico de uma plataforma)
aplicacao: loja-exemplo
runtime: linguagem-x versao-y        # ambiente gerenciado escolhido
comando_de_inicio: servidor --porta $PORT
escala:
  minimo: 2
  maximo: 6
  metrica: cpu-media 60
ambiente:
  MODO: producao
  BANCO_URL: <SEGREDO-GERENCIADO>     # referencia, nao o valor`
          ),
          sl(
            'Escala automática e serviços de apoio',
            'Plataformas de PaaS normalmente oferecem escala automática por métrica (como na lição de autoscaling), mas você precisa que a aplicação seja sem estado, porque instâncias são criadas e removidas pela plataforma. Também oferecem serviços de apoio: banco de dados gerenciado, fila, cache, armazenamento de objetos, domínio e certificado. Você os liga à aplicação pela configuração, sem instalar nada. Esses serviços contam como parte da arquitetura e têm custo e limites próprios.'
          ),
          sl(
            'Configuração e segredos por variáveis de ambiente',
            'Variáveis de ambiente são pares nome-valor entregues ao processo na hora de iniciar. A mesma versão do código roda em desenvolvimento e produção, mudando só a configuração: endereço do banco, modo, chaves. Regra de ouro: configuração e segredos NÃO ficam no código nem no repositório, pois quem tem o repositório teria o segredo. Para valores sensíveis, use o gerenciador de segredos da plataforma (com controle de acesso, rotação e auditoria) em vez de um campo de texto aberto. E não imprima segredos nem dados pessoais nos logs.'
          ),
          sl(
            'Limites e dependência do fornecedor',
            'PaaS troca controle por conveniência. Limites típicos: linguagens e versões suportadas definidas pela plataforma; tempo máximo de requisição; tamanho do pacote; disco local temporário (não guarde dados nele); portas e protocolos restritos; e regras de rede e de diagnóstico mais fechadas. Dependência do fornecedor (vendor lock-in): quanto mais você usa recursos proprietários (um banco com API própria, um formato de manifesto exclusivo), mais caro e trabalhoso é mudar de plataforma. Mitigação: manter o código em padrões abertos, isolar o acesso aos serviços proprietários em um módulo da aplicação, e registrar as dependências para estimar o custo de saída.'
          ),
          sl(
            'Quando escolher e responsabilidades',
            'Escolha PaaS quando a aplicação cabe nos limites da plataforma e a equipe prefere produzir funcionalidades a administrar servidores. Não escolha quando precisa de sistema operacional específico, software proprietário que exige instalação, ou controle fino da rede. Na responsabilidade compartilhada, o provedor cuida do sistema operacional, do ambiente de execução e da infraestrutura; o cliente continua responsável pelo código (incluindo vulnerabilidades e bibliotecas desatualizadas), pelas identidades e acessos, pelos dados e pela configuração. Se a aplicação trata dados pessoais, o cliente segue sendo o responsável por finalidade, minimização e segurança (LGPD, visão geral, sem substituir orientação jurídica).'
          )
        ]
      },
      questions: [
        mcq('q1', 'Em PaaS, o que a equipe NÃO precisa administrar?', 'c', [
          'O código da aplicação e as bibliotecas de terceiros usadas por ele',
          'As contas e permissões de acesso',
          'O sistema operacional e o ambiente de execução das instâncias onde a aplicação roda',
          'A configuração e os dados da aplicação'
        ], 'A plataforma assume o sistema e o ambiente de execução. Código, identidades, configuração e dados continuam sendo do cliente.'),
        mcq('q2', 'Qual é o jeito mais adequado de entregar a senha do banco a uma aplicação em PaaS?', 'd', [
          'Escrevendo a senha no código e salvando no repositório, para que a equipe inteira a encontre',
          'Imprimindo a senha no log para conferência',
          'Enviando a senha por e-mail para a equipe de plantão',
          'Por um gerenciador de segredos, entregue como variável de ambiente'
        ], 'Segredos fora do código, com controle de acesso, são o padrão. Repositório, log ou e-mail deixam a senha acessível a quem não deveria.'),
        mcq('q3', 'O que é dependência do fornecedor (vendor lock-in)?', 'c', [
          'Uma cláusula contratual que proíbe a empresa de contratar mais de um fornecedor para a mesma carga',
          'A obrigação legal de manter os dados no país do fornecedor',
          'Trocar de plataforma fica mais caro e trabalhoso quanto mais recursos proprietários dela se usam na aplicação',
          'A impossibilidade técnica de exportar qualquer dado'
        ], 'Lock-in é um custo de saída que aumenta com o uso de recursos exclusivos. Não é uma cláusula padrão, nem obrigação legal, nem impossibilidade absoluta.'),
        fill('q4', 'Complete: pares nome-valor entregues ao processo na inicialização, como MODO=producao, chamam-se variáveis de ___.', `ambiente:
  MODO: producao   # variavel de ___`, ['ambiente'], 'Variáveis de ambiente separam configuração e segredos do código, permitindo o mesmo código em vários ambientes.'),
        mcq('q5', 'Uma aplicação grava arquivos enviados por usuários no disco local da instância de PaaS. O que pode dar errado?', 'c', [
          'Os arquivos ficam públicos na internet automaticamente',
          'A plataforma recusa o primeiro arquivo enviado porque bloqueia qualquer gravação em disco local',
          'O disco local é temporário e as instâncias são recriadas: os arquivos podem sumir',
          'O disco local é cobrado por arquivo e fica caríssimo'
        ], 'O disco local da instância é descartável. Dados persistentes vão para armazenamento de objetos ou banco. As outras consequências não decorrem do disco local.'),
        mcq('q6', 'Uma equipe precisa de um sistema operacional específico, com um programa proprietário que exige instalação manual. Qual modelo é mais adequado?', 'd', [
          'PaaS, pois a plataforma instala qualquer programa a pedido',
          'SaaS, pois o programa passa a ser do provedor',
          'Modelo algum de nuvem atende a esse caso, e a empresa precisa manter servidores próprios',
          'IaaS, por dar controle sobre o sistema e permitir a instalação'
        ], 'O controle do sistema vem do IaaS. PaaS tem ambientes pré-definidos, e SaaS é software pronto de terceiros.'),
        mcq('q7', 'Na responsabilidade compartilhada em PaaS, quem responde por uma vulnerabilidade em uma biblioteca usada pelo código da aplicação?', 'b', [
          'O provedor da plataforma, pois ele executa o código',
          'O cliente, dono do código e das bibliotecas de terceiros que ele usa',
          'O fabricante do navegador do usuário',
          'Ninguém, pois bibliotecas são livres de responsabilidade'
        ], 'A plataforma executa o código, mas o código e suas dependências são do cliente. Navegador e a ideia de ausência de responsabilidade não se aplicam.'),
        fill('q8', 'Complete: manter o código em padrões abertos e isolar serviços proprietários em um módulo ajuda a reduzir o ___ (lock-in).', `# lock-in = dependencia do fornecedor
termo = 'dependencia do ___'`, ['fornecedor', 'provedor'], 'A dependência do fornecedor é o que torna a troca de plataforma cara.')
      ]
    },
    {
      id: 'mni-14-aplicacoes-twelve-factor',
      title: 'Aplicações twelve-factor',
      goal: 'Conhecer os doze fatores em linguagem clara, com ênfase em configuração no ambiente, processos sem estado e logs como fluxo, e ver um exemplo em Python.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é twelve-factor',
            'Twelve-factor ("doze fatores") é um conjunto de práticas para construir aplicações que funcionam bem em nuvem: fáceis de implantar, escalar e manter. Foi descrito por engenheiros de plataformas de PaaS e virou referência. Não é uma norma obrigatória, é um guia. Aplicações que seguem esses fatores se encaixam em PaaS, contêineres e autoscaling com poucos ajustes.'
          ),
          sl(
            'Os doze fatores em linguagem clara (parte 1)',
            '1) Base de código: um repositório por aplicação, várias implantações dele. 2) Dependências: declare todas explicitamente em um arquivo, não conte com o que "já existe" na máquina. 3) Configuração: guarde no ambiente, não no código. 4) Serviços de apoio: trate banco, fila e cache como recursos ligados por endereço configurável, trocáveis sem mexer no código. 5) Build, release, run: separe construir, combinar com a configuração e executar. 6) Processos: execute como processos sem estado, que não guardam nada local que importe.'
          ),
          sl(
            'Os doze fatores em linguagem clara (parte 2)',
            '7) Vínculo de porta: a aplicação expõe o serviço escutando uma porta, sem depender de um servidor externo. 8) Concorrência: escale criando mais processos, não só uma máquina maior. 9) Descartabilidade: processos iniciam rápido e terminam com elegância, podendo ser removidos a qualquer momento. 10) Paridade entre desenvolvimento e produção: mantenha os ambientes parecidos para evitar surpresas. 11) Logs: trate como fluxo de eventos escrito na saída padrão; a plataforma coleta e guarda. 12) Processos administrativos: tarefas pontuais (migração de banco) rodam como processos avulsos, no mesmo código e ambiente. Os três de maior impacto no dia a dia são configuração, processos sem estado e logs.'
          ),
          sl(
            'Configuração, estado e logs em detalhe',
            'Configuração: tudo que varia entre ambientes (endereços, modos, chaves) vem de variáveis de ambiente. Teste mental: "posso abrir este código ao público sem vazar nenhum segredo?". Se não, há configuração no código. Processos sem estado: o que precisa persistir (carrinho, sessão, arquivos) vai a um serviço de apoio; assim qualquer instância atende qualquer requisição e pode ser substituída. Logs como fluxo: a aplicação só escreve eventos, um por linha, na saída padrão; ela não gerencia arquivos de log nem rotação. Cuidado de privacidade: o log não deve conter senha, token nem dados pessoais (use identificadores técnicos e mascare).'
          ),
          sl(
            'Exemplo em Python executado',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A função configurar() recebe o "ambiente" como dicionário (no programa real seria os.environ) e devolve a configuração: o valor padrão é seguro (modo dev) e a senha vem do ambiente com um placeholder. O contador de acessos fica em "armazem", um dicionário que representa um serviço externo compartilhado: dois "processos" distintos o enxergam, mostrando um processo sem estado. O log sai com print (saída padrão), sem dados pessoais. A saída foi obtida de verdade ao executar o código.',
            `import json

def configurar(env):
    return {
        'modo': env.get('APP_MODO', 'dev'),
        'banco': env.get('BANCO_URL', 'sqlite-local'),
    }

print(configurar({}))
print(configurar({'APP_MODO': 'producao', 'BANCO_URL': '<SEGREDO>'}))

armazem = {'acessos': 0}      # servico externo compartilhado (simulado)

def processo(nome):
    armazem['acessos'] += 1
    evento = {'evento': 'acesso', 'processo': nome, 'total': armazem['acessos']}
    print(json.dumps(evento))   # log como fluxo na saida padrao

processo('instancia-1')
processo('instancia-2')

# Saída real (executado nesta máquina):
# {'modo': 'dev', 'banco': 'sqlite-local'}
# {'modo': 'producao', 'banco': '<SEGREDO>'}
# {"evento": "acesso", "processo": "instancia-1", "total": 1}
# {"evento": "acesso", "processo": "instancia-2", "total": 2}`
          ),
          sl(
            'Quando os fatores deixam de caber',
            'Twelve-factor não resolve tudo: aplicações com estado de verdade (bancos de dados, sistemas de arquivos distribuídos) têm seus próprios padrões; cargas muito específicas podem não separar build e run de forma limpa; e a paridade total entre desenvolvimento e produção nem sempre é possível. Use como lista de verificação para aplicações web e de serviços. Para contêineres, veja o curso de Containers, que mostra como esses fatores aparecem em um Dockerfile e na execução.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Segundo o twelve-factor, onde deve ficar a configuração que muda entre ambientes?', 'c', [
          'No código-fonte, em constantes do programa',
          'Em arquivos de log da aplicação',
          'No ambiente, por variáveis de ambiente lidas na hora de iniciar o processo',
          'Na imagem base do sistema operacional'
        ], 'Configuração no ambiente permite o mesmo código em vários ambientes e mantém segredos fora do repositório. Constantes no código, logs e imagem base não são lugares adequados.'),
        mcq('q2', 'Uma aplicação guarda o carrinho de compras na memória do processo. Por que isso contraria o fator "processos sem estado"?', 'c', [
          'Porque a memória do processo é muito cara na nuvem',
          'Porque o carrinho precisa estar registrado em um arquivo de log da aplicação para auditoria futura',
          'Se o processo for substituído ou outro atender a requisição, o carrinho se perde',
          'Porque processos não podem usar memória'
        ], 'Processos descartáveis não podem guardar dados importantes; o carrinho deve ir a um serviço de apoio. Custo de memória, logs e proibição de usar memória não são o motivo.'),
        mcq('q3', 'Qual é o tratamento de logs recomendado?', 'd', [
          'A aplicação gerencia seus próprios arquivos de log e a rotação deles em cada máquina onde roda',
          'Os logs devem conter os dados completos do usuário para facilitar suporte',
          'Logs só devem ser gerados em desenvolvimento',
          'A aplicação escreve eventos na saída padrão, um por linha, e a plataforma os coleta e armazena'
        ], 'Logs como fluxo simplificam a aplicação e permitem coleta central. Dados completos de usuários violam minimização, e produção também precisa de logs.'),
        fill('q4', 'Complete: em Python, as variáveis de ambiente podem ser lidas com os.___.get("NOME").', `import os
valor = os.___.get('APP_MODO', 'dev')`, ['environ'], 'os.environ é o mapeamento das variáveis de ambiente do processo.'),
        mcq('q5', 'Qual teste mental ajuda a descobrir se há configuração indevida no código?', 'd', [
          'Contar quantas linhas tem o arquivo de configuração e comparar com o tamanho do código-fonte',
          'Verificar se o código roda mais rápido em produção',
          'Checar se os comentários do código estão escritos em português',
          'Perguntar se o código poderia ser aberto ao público sem vazar senha ou endereço interno'
        ], 'Se abrir o código vazaria uma senha ou endereço interno, há configuração no código. As outras verificações não têm relação com isso.'),
        mcq('q6', 'Na simulação, as duas chamadas de processo() mostram total 1 e depois 2. O que isso prova?', 'c', [
          'Cada processo tem o seu próprio contador independente, e o total mostrado é a soma dos dois',
          'O contador é reiniciado a cada chamada',
          'O estado ficou em um serviço externo compartilhado entre os processos, e não dentro de cada um deles',
          'O log é escrito em arquivo local'
        ], 'Os dois processos incrementaram o mesmo armazém externo, por isso o 2 na segunda chamada. Contadores separados mostrariam 1 duas vezes.'),
        mcq('q7', 'Qual é a vantagem da descartabilidade (processos que iniciam rápido e terminam com elegância)?', 'b', [
          'Permite que o processo guarde dados no disco local e os recupere depois de reiniciar, sem serviço externo',
          'Permite escalar e substituir instâncias a qualquer momento sem perder trabalho',
          'Elimina a necessidade de verificações de saúde',
          'Faz o código executar em qualquer sistema operacional sem alterações'
        ], 'Instâncias descartáveis viabilizam autoscaling e atualizações. Guardar dados local é o contrário, verificações de saúde continuam necessárias e portabilidade total não é uma consequência.'),
        fill('q8', 'Complete: a aplicação deve escrever logs na saída ___ (o fluxo que a plataforma coleta).', `print(json.dumps(evento))   # escreve na saida ___`, ['padrão', 'padrao', 'padrão (stdout)', 'stdout'], 'A saída padrão (stdout) é o fluxo coletado pela plataforma, sem a aplicação gerenciar arquivos.')
      ]
    },
    {
      id: 'mni-15-conteineres-em-nuvem-caas',
      title: 'Contêineres em nuvem (CaaS)',
      goal: 'Entender contêineres como serviço, o registro de imagens, a orquestração em alto nível e as responsabilidades em CaaS. Veja o curso de Containers para o aprofundamento.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Contêiner em uma frase, e o que é CaaS',
            'Contêiner é um pacote que reúne a aplicação e suas dependências, executado de forma isolada compartilhando o núcleo do sistema operacional da máquina; é mais leve que uma VM e inicia em segundos. O aprofundamento (imagens, camadas, Dockerfile, redes) está no curso de Containers. CaaS (contêineres como serviço) é o serviço de nuvem em que você entrega a imagem do contêiner e o provedor cuida de executá-lo, agendá-lo e reiniciá-lo. Situa-se entre IaaS e PaaS: mais portável que um PaaS próprio, com menos operação que gerenciar as VMs por conta própria.'
          ),
          sl(
            'Registro de imagens',
            'Registro de imagens é o armazém onde as imagens de contêiner ficam, com nome e etiqueta de versão (tag). O fluxo: a equipe constrói a imagem, a envia ao registro e o serviço de execução a baixa para rodar. Cuidados: registro privado e com controle de acesso (a imagem pode conter código interno); etiquetas de versão fixas, não só "ultima", para saber exatamente o que roda; varredura de vulnerabilidades; e nenhum segredo dentro da imagem (quem baixar a imagem leva o segredo). Imagens públicas de origem desconhecida podem conter software malicioso.'
          ),
          sl(
            'Orquestração em alto nível',
            'Orquestrador é o sistema que, para muitos contêineres em muitas máquinas, decide onde cada um roda, reinicia os que falham, escala conforme a carga, distribui o tráfego e faz atualizações graduais. Você descreve o estado desejado ("quero 3 réplicas desta imagem, com este limite de memória") e o orquestrador trabalha para mantê-lo (reconciliação). Em CaaS, parte ou toda essa orquestração fica escondida: você define as réplicas, a imagem e os limites, e o serviço cuida do resto.'
          ),
          sl(
            'Exemplo ilustrativo de definição de serviço',
            'O trecho abaixo é ILUSTRATIVO, não executado aqui: cada provedor tem o seu formato, que muda entre versões, então confira a documentação do serviço usado. Ele mostra a ideia central: imagem versionada com etiqueta fixa, recursos limitados, número de réplicas, variáveis de ambiente e referência a um segredo gerenciado. Repare que não há senha escrita no arquivo.',
            `# ILUSTRATIVO, nao executado aqui (definicao generica de um servico de conteineres)
servico: loja-api
imagem: registro-privado.example.com/loja/api:1.4.2   # etiqueta fixa
replicas: 3
recursos:
  cpu: 0.5
  memoria: 512MB
ambiente:
  MODO: producao
  BANCO_URL: <SEGREDO-GERENCIADO>
porta: 8080
verificacao_de_saude: /saude`
          ),
          sl(
            'Responsabilidade compartilhada em CaaS',
            'Provedor: infraestrutura física, o orquestrador gerenciado (conforme o serviço) e, em modelos totalmente gerenciados, as máquinas onde os contêineres rodam. Cliente: a imagem (sistema base da imagem e bibliotecas atualizados), o código, as permissões (identidade do serviço com privilégio mínimo), as regras de rede, os segredos, os dados e o monitoramento. Erro comum: confiar numa imagem antiga e nunca reconstruí-la; as falhas de segurança das bibliotecas dentro dela continuam lá, mesmo com a plataforma sendo atualizada.'
          ),
          sl(
            'Quando escolher CaaS',
            'CaaS é bom quando você quer portabilidade (o mesmo contêiner roda em outro provedor ou localmente), múltiplos serviços pequenos, ou ambientes de execução que o PaaS não oferece. Pesa a favor também a rapidez de partida e a densidade (muitos contêineres por máquina). Contra: exige que a equipe conheça imagens, registro, redes e observabilidade. Se a necessidade é só publicar uma aplicação simples, um PaaS pode dar menos trabalho; se a complexidade crescer, o orquestrador completo (próxima lição) entra na conversa.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que o cliente entrega a um serviço de contêineres como serviço (CaaS)?', 'a', [
          'A imagem do contêiner e sua configuração de execução (réplicas, recursos e variáveis)',
          'O código-fonte puro, sem qualquer empacotamento',
          'Uma máquina virtual completa com sistema operacional',
          'Os dados da empresa, sem a aplicação'
        ], 'CaaS executa imagens de contêiner. Só código sem empacotamento é PaaS, VM completa é IaaS, e dados sem aplicação não rodam.'),
        mcq('q2', 'Qual a função de um registro de imagens?', 'a', [
          'Guardar as imagens de contêiner, com nome e versão, para o serviço de execução baixá-las',
          'Distribuir o tráfego de entrada entre os contêineres que estão em execução no momento',
          'Cobrar o uso de CPU de cada contêiner',
          'Criptografar o disco das máquinas virtuais'
        ], 'O registro é o armazém de imagens. Distribuição de tráfego é do balanceador, cobrança é da medição e criptografia de disco é outro recurso.'),
        mcq('q3', 'Por que usar uma etiqueta de versão fixa (como 1.4.2) em vez de "ultima"?', 'c', [
          'Porque a etiqueta "ultima" é proibida pelos provedores de registro e faz o serviço recusar a imagem',
          'Porque versões fixas nunca precisam de varredura de vulnerabilidades',
          'Para saber exatamente qual versão roda e poder reverter com segurança',
          'Porque a imagem fica menor com etiqueta numérica'
        ], 'Com versão fixa, o que roda é conhecido e reproduzível. "Ultima" pode mudar sem aviso, mas não é proibida; varredura continua necessária; etiqueta não altera o tamanho da imagem.'),
        fill('q4', 'Complete: o sistema que decide onde cada contêiner roda, reinicia os que falham e escala conforme a carga chama-se ___.', `# descreve o estado desejado: 3 replicas
# o ___ trabalha para mantê-lo`, ['orquestrador', 'orquestração', 'orquestracao'], 'O orquestrador mantém o estado desejado, decidindo posicionamento, reinício e escala.'),
        mcq('q5', 'Uma equipe descobre que a imagem do contêiner contém uma biblioteca com falha de segurança conhecida. Quem deve corrigir?', 'd', [
          'O provedor, atualizando o orquestrador gerenciado e as bibliotecas dentro de cada imagem',
          'O usuário final, atualizando o navegador',
          'Ninguém: a falha some quando o contêiner reinicia',
          'A equipe do cliente, reconstruindo a imagem com a biblioteca atualizada'
        ], 'A imagem e suas bibliotecas são do cliente. Atualizar o orquestrador não muda o conteúdo da imagem, e reiniciar o contêiner recria a mesma imagem vulnerável.'),
        mcq('q6', 'Qual prática correta aparece no exemplo ilustrativo de definição de serviço?', 'd', [
          'A senha do banco é escrita em texto claro para facilitar o suporte',
          'A imagem usa a etiqueta "ultima" para atualizar sozinha',
          'Os contêineres rodam sem limite de memória, para que o serviço não seja interrompido por falta de recurso',
          'A senha do banco é uma referência a um segredo gerenciado, não um valor escrito'
        ], 'Segredo referenciado evita a senha no arquivo e no repositório. As outras práticas são problemas: texto claro, versão flutuante e ausência de limites.'),
        mcq('q7', 'Em quais casos o CaaS costuma ser uma boa opção?', 'a', [
          'Quando se quer portabilidade e vários serviços pequenos empacotados',
          'Quando se quer um webmail pronto sem administrar nada',
          'Quando é obrigatório instalar o sistema operacional sozinho',
          'Quando a aplicação é um monolito legado que não pode ser empacotado de jeito algum'
        ], 'O contêiner é portátil e se presta a serviços pequenos. Webmail pronto é SaaS, e escolher o sistema operacional é típico de IaaS.'),
        fill('q8', 'Complete: a identificação da versão de uma imagem no registro é feita por uma ___ (tag).', `imagem = 'registro-privado.example.com/loja/api:1.4.2'   # o que vem depois de dois-pontos e a ___`, ['etiqueta', 'tag'], 'A etiqueta (tag) identifica a versão da imagem no registro.')
      ]
    },
    {
      id: 'mni-16-kubernetes-gerenciado-visao',
      title: 'Kubernetes gerenciado: visão geral',
      goal: 'Entender, em visão geral, o plano de controle gerenciado e os nós, pods e serviços, e decidir quando a complexidade do Kubernetes compensa. Veja o curso de Containers.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é Kubernetes e o que é a versão gerenciada',
            'Kubernetes é um orquestrador de contêineres de código aberto, hoje o mais usado para esse fim. Montar e operar um do zero é trabalhoso. Por isso os provedores oferecem Kubernetes gerenciado: eles operam o plano de controle (a parte que toma as decisões), e você cuida dos nós (as máquinas onde os contêineres rodam) e das aplicações, ou, em modos totalmente gerenciados, nem dos nós. Os recursos exatos variam, e é preciso conferir a documentação do provedor na versão em uso. O detalhe de uso do Kubernetes está no curso de Containers.'
          ),
          sl(
            'Plano de controle e nós',
            'Plano de controle: o cérebro do cluster. Guarda o estado desejado, agenda os contêineres nos nós e reage a falhas. Em um serviço gerenciado, é do provedor: alta disponibilidade, atualizações e correções dele ficam sob a responsabilidade do provedor (conforme o serviço). Nós (workers): as máquinas virtuais (ou físicas) que executam os contêineres. Você escolhe o tipo de instância, a quantidade e a escala dos nós, e é responsável por mantê-los atualizados, a menos que o modo seja totalmente gerenciado. Erro comum: achar que "gerenciado" significa que o provedor administra tudo, inclusive suas aplicações e permissões.'
          ),
          sl(
            'Pods, implantações e serviços',
            'Pod: a menor unidade que o Kubernetes executa; contém um ou mais contêineres que compartilham rede e armazenamento. Pods são descartáveis: se um morre, outro é criado, com outro endereço. Deployment (implantação): descreve "quero 3 réplicas desta imagem" e faz atualizações graduais e reversões. Service (serviço): dá um nome e um endereço estáveis a um conjunto de pods, balanceando entre eles. Ingress: a entrada externa (rotas HTTP para serviços). Cada recurso é declarado em um arquivo e o Kubernetes reconcilia a realidade com o desejado.'
          ),
          sl(
            'Exemplo ilustrativo',
            'O trecho abaixo é ILUSTRATIVO, não executado aqui: a sintaxe e os campos mudam entre versões, e é preciso conferir a documentação. Ele mostra a ideia declarativa: um Deployment com 3 réplicas e limites de recursos, e um Service que expõe os pods. A imagem usa um registro de exemplo e uma etiqueta fixa; nenhum segredo aparece, pois ficariam em um recurso próprio de segredos, de preferência integrado a um gerenciador de segredos.',
            `# ILUSTRATIVO, nao executado aqui (conceito de Deployment e Service)
tipo: Deployment
nome: loja-api
replicas: 3
imagem: registro-privado.example.com/loja/api:1.4.2
limites: {cpu: "500m", memoria: "512Mi"}
---
tipo: Service
nome: loja-api
seletor: loja-api
porta: 80 -> 8080`
          ),
          sl(
            'Segurança no cluster',
            'O cluster é um alvo atraente: concentra muitas aplicações. Pontos de atenção (consulte a documentação do serviço): controle de acesso por papéis com privilégio mínimo; API do cluster não exposta à internet sem necessidade; políticas de rede para limitar quem conversa com quem; segredos em um gerenciador, não no repositório; imagens de origem confiável e varridas; contas de serviço com permissões mínimas; e registros de auditoria sem dados pessoais. Configuração errada continua sendo a causa mais comum de exposição, mesmo em serviço gerenciado.'
          ),
          sl(
            'Quando a complexidade vale a pena',
            'Kubernetes compensa quando há muitos serviços, equipes diferentes publicando de forma independente, necessidade de portabilidade entre provedores ou de recursos avançados de agendamento e rede. Não compensa para uma aplicação simples ou uma equipe pequena sem experiência: o custo de aprender, operar e pagar o cluster supera o benefício, e um PaaS, um serviço de contêineres mais simples ou funções sob demanda resolvem com menos esforço. Uma regra: escolha a ferramenta mais simples que atende aos requisitos de hoje e de um futuro previsível.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que o provedor opera em um Kubernetes gerenciado, de forma geral?', 'b', [
          'O código das aplicações dos clientes',
          'O plano de controle, que gerencia o cluster',
          'As permissões de acesso de cada usuário do cliente',
          'Os dados armazenados pelas aplicações'
        ], 'O provedor opera o plano de controle. Código, permissões e dados são do cliente.'),
        mcq('q2', 'O que é um pod?', 'c', [
          'Um tipo de máquina virtual completa, com sistema operacional próprio e disco dedicado ao contêiner',
          'O serviço que cobra pelo uso do cluster',
          'A menor unidade executável, com um ou mais contêineres que compartilham rede',
          'A região onde o cluster está instalado'
        ], 'Pod é a unidade mínima de execução. Não é uma VM, nem o serviço de cobrança nem uma região.'),
        mcq('q3', 'Para que serve um Service no Kubernetes?', 'b', [
          'Guardar as imagens de contêiner e distribuí-las para os nós do cluster no momento da implantação',
          'Dar um nome e um endereço estáveis a um conjunto de pods, balanceando entre eles',
          'Aplicar correções ao sistema operacional dos nós',
          'Criar backups do banco de dados'
        ], 'Como pods são descartáveis e mudam de endereço, o Service oferece um ponto estável. As outras funções pertencem ao registro, aos nós e ao backup.'),
        fill('q4', 'Complete: a parte do cluster que guarda o estado desejado e agenda os contêineres chama-se plano de ___.', `# plano de ___ (controle) x nos (workers)`, ['controle'], 'O plano de controle decide; os nós executam.'),
        mcq('q5', 'Uma startup com um único serviço web simples e uma equipe de duas pessoas quer adotar Kubernetes "porque todo mundo usa". Qual é a avaliação mais sensata?', 'd', [
          'Adotar Kubernetes, pois ele reduz o custo de operação de aplicações de qualquer tamanho',
          'Adotar Kubernetes e delegar a segurança ao provedor, que cuida de tudo no cluster, inclusive das permissões das aplicações',
          'Recusar a nuvem e comprar servidores físicos',
          'Considerar uma opção mais simples, como PaaS, pois o custo de operar e aprender o cluster provavelmente supera o benefício'
        ], 'A complexidade só compensa quando há escala e necessidades que a justifiquem. Kubernetes não reduz o custo sempre, e a segurança continua sendo do cliente.'),
        mcq('q6', 'Quem é responsável pelas permissões que as aplicações têm dentro do cluster, mesmo no modo gerenciado?', 'a', [
          'O cliente, aplicando privilégio mínimo',
          'O provedor, que cria as permissões de cada aplicação',
          'O fabricante do contêiner',
          'A comunidade de código aberto'
        ], 'Permissões e identidades das aplicações são configuração do cliente. As demais partes não têm esse papel.'),
        mcq('q7', 'Se um pod morre, o que o Kubernetes faz para manter o estado desejado?', 'b', [
          'Desliga todo o cluster até alguém intervir',
          'Cria outro pod, talvez com outro endereço, e o Service passa a apontar para os pods ativos, mantendo o número de réplicas pedido',
          'Restaura o pod antigo exatamente como estava, com o mesmo endereço e o mesmo nome de antes',
          'Apaga o Deployment'
        ], 'A reconciliação mantém o número de réplicas pedido, e o Service oferece o ponto estável. Desligar o cluster e apagar o Deployment contrariam o objetivo.'),
        fill('q8', 'Complete: o objeto que descreve "quero 3 réplicas desta imagem" e faz atualizações graduais é o ___ (implantação).', `tipo: ___
replicas: 3`, ['deployment', 'implantação', 'implantacao'], 'O Deployment declara as réplicas desejadas e gerencia atualizações e reversões.')
      ]
    },
    {
      id: 'mni-17-serverless-e-faas-em-profundidade',
      title: 'Serverless e FaaS em profundidade',
      goal: 'Entender eventos, limites de tempo e memória, partida a frio, estado externo e idempotência em funções sob demanda, com uma simulação.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é FaaS e o que é serverless',
            'FaaS (função como serviço) é um modelo em que você envia pequenas funções e a plataforma as executa quando um evento acontece, sem você administrar servidores nem escala. Serverless (sem servidor) é o termo mais amplo: serviços em que o provedor cuida de servidores, escala e capacidade, e a cobrança é pelo uso real (por execução e por tempo/memória), de modo que ocioso custa nada ou quase nada. Continua havendo servidores, só que não são seus. Ele já apareceu no iniciante; aqui vamos ao detalhe de funcionamento.'
          ),
          sl(
            'Eventos: o que dispara uma função',
            'Função executa em resposta a um evento: uma requisição HTTP, um arquivo que chegou ao armazenamento de objetos, uma mensagem em uma fila, um horário agendado, uma mudança em um banco. A plataforma recebe o evento, cria (ou reaproveita) um ambiente, executa e entrega o resultado. Isso encaixa bem em tarefas curtas, intermitentes e orientadas a eventos: gerar miniatura de uma imagem enviada, processar um pagamento aprovado, rodar uma rotina noturna. Em tarefas longas e contínuas, uma VM ou um contêiner costuma ser mais adequado.'
          ),
          sl(
            'Limites de tempo e memória',
            'Cada função tem limites configurados e impostos pela plataforma (os valores exatos variam; confira a documentação em uso): tempo máximo de execução, memória disponível (e, em geral, CPU proporcional a ela), tamanho do pacote, número de execuções simultâneas e disco temporário pequeno. Se a função passa do tempo, é interrompida (timeout) e o trabalho pode ficar pela metade. Por isso, divida tarefas longas em pedaços menores (com filas) e defina o tempo e a memória pelo consumo medido (right-sizing de novo).'
          ),
          sl(
            'Partida a frio (cold start)',
            'Quando uma função é chamada e não há ambiente pronto (nunca foi executada ou ficou ociosa), a plataforma precisa criar um: baixar o pacote, iniciar o ambiente de execução e carregar o código. Essa demora extra é a partida a frio (cold start). Chamadas seguintes reaproveitam o ambiente quente e são mais rápidas. Efeitos: latência variável na primeira chamada depois de um período parado. Mitigações: pacotes menores, inicialização leve, reaproveitar conexões entre chamadas, recursos que mantêm ambientes prontos (conforme o provedor, com custo) e aceitar a latência quando ela é tolerável.'
          ),
          sl(
            'Estado externo e idempotência',
            'Funções são sem estado: nada que fique na memória ou no disco local pode ser considerado persistente; o ambiente some a qualquer momento. O estado vai a serviços externos (banco, cache, objetos). Além disso, muitas plataformas entregam eventos "pelo menos uma vez": o mesmo evento pode chegar duas vezes (por nova tentativa depois de uma falha). Por isso a função precisa ser idempotente: executá-la duas vezes com o mesmo evento produz o mesmo resultado que uma vez. Técnica: guardar o identificador de cada evento já processado e ignorar repetições. Exemplo de erro: somar o valor de um pagamento duas vezes, cobrando o cliente em dobro.'
          ),
          sl(
            'Simulação: partida a frio, timeout e idempotência',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Tempos em milissegundos FICTÍCIOS. A primeira chamada paga 800 ms de partida a frio; as seguintes, só o trabalho de 50 ms. Há um timeout de 100 ms: uma chamada longa (150 ms) é interrompida. Na parte de idempotência, o evento "pag-1" é entregue duas vezes e só deve somar uma vez, porque guardamos os identificadores processados em "vistos" (um serviço externo simulado). A saída foi obtida de verdade ao executar o código.',
            `ambiente_quente = False
TIMEOUT = 100

def invocar(trabalho_ms):
    global ambiente_quente
    total = trabalho_ms
    if not ambiente_quente:
        total += 800            # partida a frio
        ambiente_quente = True
    return total

print('1a chamada :', invocar(50), 'ms (com partida a frio)')
print('2a chamada :', invocar(50), 'ms (ambiente quente)')
print('chamada longa:', 'timeout' if 150 > TIMEOUT else 'ok')

vistos = set()
saldo = 0
def processar(evento):
    global saldo
    if evento['id'] in vistos:
        return 'ignorado (ja processado)'
    vistos.add(evento['id'])
    saldo += evento['valor']
    return 'somado'

for ev in [{'id': 'pag-1', 'valor': 30}, {'id': 'pag-1', 'valor': 30}, {'id': 'pag-2', 'valor': 20}]:
    print(ev['id'], processar(ev))
print('saldo:', saldo)

# Saída real (executado nesta máquina):
# 1a chamada : 850 ms (com partida a frio)
# 2a chamada : 50 ms (ambiente quente)
# chamada longa: timeout
# pag-1 somado
# pag-1 ignorado (ja processado)
# pag-2 somado
# saldo: 50`
          )
        ]
      },
      questions: [
        mcq('q1', 'O que dispara a execução de uma função em FaaS?', 'c', [
          'A ligação manual de um servidor pela equipe de operação, a cada vez que um usuário precisa da função',
          'O fim do mês, para fechar a cobrança',
          'Um evento, como uma requisição, um arquivo recebido ou uma mensagem em fila',
          'O acesso de um administrador pelo painel de controle da plataforma'
        ], 'Funções são orientadas a eventos e não dependem de servidor ligado por pessoas. O fechamento de cobrança não dispara código, e nem só administradores acionam funções.'),
        mcq('q2', 'O que é a partida a frio (cold start)?', 'b', [
          'A lentidão causada por excesso de execuções simultâneas, quando a plataforma atinge o limite de concorrência',
          'A demora extra da primeira chamada quando é preciso criar o ambiente de execução',
          'O desligamento automático da função por falta de pagamento',
          'A cópia de segurança diária dos dados da função'
        ], 'É o tempo de preparar um ambiente novo antes de executar. Temperatura, falta de pagamento e backup não têm relação com o conceito.'),
        mcq('q3', 'Uma função processa pagamentos e o mesmo evento chegou duas vezes por nova tentativa. Qual propriedade evita cobrar em dobro?', 'b', [
          'Elasticidade',
          'Idempotência',
          'Afinidade de sessão',
          'Compressão de dados'
        ], 'Idempotência garante que repetir o evento não altere o resultado final. Elasticidade trata de escala, afinidade de sessão de balanceamento e compressão de tamanho.'),
        fill('q4', 'Complete: executar uma função duas vezes com o mesmo evento e obter o mesmo resultado de uma vez é ser ___.', `# propriedade necessaria quando o evento pode chegar duas vezes
funcao_deve_ser = '___'`, ['idempotente'], 'Idempotente é a operação que, repetida, não muda o resultado além da primeira execução.'),
        mcq('q5', 'Uma tarefa de processamento leva 40 minutos e o limite da função é de 15 minutos. Qual é a abordagem mais adequada?', 'c', [
          'Ignorar o limite, pois a plataforma prorroga sozinha o tempo das funções que ainda estão trabalhando',
          'Aumentar a memória até o tempo de execução deixar de importar',
          'Dividir o trabalho em pedaços menores, com fila, ou usar um serviço sem limite curto de tempo, como uma VM',
          'Executar a tarefa duas vezes ao mesmo tempo para dobrar a velocidade'
        ], 'Limites são impostos, e a função seria interrompida. Dividir ou usar VM/contêiner resolve. Mais memória não elimina o limite de tempo, e executar duas vezes duplica o trabalho.'),
        mcq('q6', 'Na simulação, a segunda chamada levou 50 ms e a primeira 850 ms. Qual é a explicação?', 'a', [
          'A primeira pagou a partida a frio; a segunda reaproveitou o ambiente quente',
          'A segunda chamada foi cancelada pela plataforma por estar muito próxima da primeira execução',
          'A primeira chamada tinha mais trabalho a executar',
          'O relógio da simulação aumentou 800 ms por engano'
        ], 'A diferença de 800 ms é exatamente o custo fixo da partida a frio no código. Ambas fazem 50 ms de trabalho, e nada foi cancelado.'),
        mcq('q7', 'Qual é o problema de guardar um contador na memória de uma função?', 'a', [
          'O ambiente pode ser descartado a qualquer momento e o valor se perde ou diverge',
          'A memória da função só aceita texto',
          'O contador da função não pode ser maior que 100 por restrição de memória',
          'As funções não podem usar variáveis'
        ], 'Funções são sem estado: o ambiente é efêmero e pode haver vários ao mesmo tempo. Estado persistente fica em serviço externo. As demais afirmações são falsas.'),
        fill('q8', 'Complete: os identificadores de eventos já processados ficam em um conjunto que a função consulta; na simulação ele se chama ___.', `if evento['id'] in ___:
    return 'ignorado (ja processado)'`, ['vistos'], 'O conjunto "vistos" guarda os ids já processados; consultá-lo antes de agir torna a função idempotente.')
      ]
    },
    {
      id: 'mni-53-processamento-em-lote-e-computacao-de-alto-desempenho',
      title: 'Processamento em lote e computação de alto desempenho',
      goal: 'Entender jobs em lote, filas de trabalho, paralelismo pago por uso, aceleradores como GPUs, capacidade interruptível, checkpoint e retentativa, com uma simulação.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é processamento em lote',
            'Processamento em lote (batch) é executar uma grande quantidade de trabalho de uma vez, sem uma pessoa esperando a resposta de cada item. Cada unidade de trabalho é um job (tarefa): por exemplo, gerar 10 mil miniaturas de imagens, fechar a folha de uma empresa ou recalcular relatórios da noite. É o oposto do trabalho interativo, em que alguém clica e espera a tela. O que importa no lote é terminar tudo dentro de um prazo e pelo menor custo, não a resposta em milissegundos. Erro comum: manter servidores ligados 24 horas para um trabalho que roda duas horas por dia.'
          ),
          sl(
            'Filas de trabalho e paralelismo',
            'Uma fila de trabalho guarda os jobs pendentes (ideia da lição de mensageria). Os trabalhadores (workers) são máquinas ou funções que pegam um job da fila, executam e voltam para pegar o próximo. Se os jobs são independentes, dá para rodar muitos ao mesmo tempo: isso é paralelismo. Como a nuvem cobra por uso, 1 máquina por 100 horas custa quase o mesmo que 100 máquinas por 1 hora, mas o resultado sai muito mais cedo. Limites: jobs que dependem uns dos outros não se paralelizam bem, a parte sequencial do trabalho continua sendo gargalo, e as cotas do provedor limitam quantas máquinas existem ao mesmo tempo.'
          ),
          sl(
            'Computação de alto desempenho e aceleradores',
            'Computação de alto desempenho (HPC, high performance computing) reúne muitos nós ligados por uma rede muito rápida para problemas em que as partes conversam o tempo todo, como simulações de clima ou de engenharia. Aceleradores, como as GPUs, são chips especializados em fazer muitos cálculos simples ao mesmo tempo; servem a gráficos, aprendizado de máquina e simulações. Na nuvem você aluga esse hardware pelo tempo de uso em vez de comprar. Cuidados: costumam ser caros por hora, as cotas são limitadas, e um acelerador ocioso desperdiça dinheiro. Para a visão de processamento distribuído, veja o curso de Computação Distribuída.'
          ),
          sl(
            'Capacidade interruptível, checkpoint e retentativa',
            'Capacidade interruptível (a opção barata, vista na lição de modelos de compra) pode ser retomada pelo provedor a qualquer momento. Jobs em lote toleram isso se forem preparados. Checkpoint (ponto de controle) é salvar o progresso periodicamente em armazenamento durável, para retomar dali e não do zero. Retentativa é executar de novo um job que falhou ou foi interrompido; para ser seguro, o job deve ser idempotente, isto é, rodar duas vezes dá o mesmo resultado que rodar uma. Há um equilíbrio: checkpoint frequente gasta tempo salvando, checkpoint raro perde muito trabalho na interrupção.'
          ),
          sl(
            'Simulação: paralelismo e interrupção',
            'Simulação didática em Python puro: o conceito é o mesmo, os serviços reais de lote são muito mais complexos; valores em unidades fictícias. Linha a linha: executar recebe a duração de cada job, o número de trabalhadores e o preço por unidade de tempo; heapq mantém, em uma lista, o instante em que cada trabalhador fica livre, e cada job vai para o primeiro que ficar livre; o tempo total é o maior instante final e o custo é o trabalho total multiplicado pelo preço. A segunda parte compara uma interrupção na unidade 80 de um job de 100 unidades, com e sem checkpoint.',
            `import heapq

def executar(duracoes, trabalhadores, preco_por_unidade):
    livres = [0] * trabalhadores
    heapq.heapify(livres)
    ocupado = 0
    for d in duracoes:
        inicio = heapq.heappop(livres)
        heapq.heappush(livres, inicio + d)
        ocupado += d
    return max(livres), ocupado * preco_por_unidade

tarefas = [10, 12, 8, 15, 9, 11, 14, 10, 13, 7, 12, 9]
for n in (1, 3, 6):
    tempo, custo = executar(tarefas, n, 0.5)
    print(f"{n} trabalhador(es): tempo={tempo} unidades, custo={custo:.1f}")

def com_interrupcao(total, interrompe_em, a_cada):
    if a_cada is None:
        refeito = interrompe_em
    else:
        refeito = interrompe_em % a_cada
    return total + refeito

print("sem checkpoint:", com_interrupcao(100, 80, None), "unidades")
print("checkpoint a cada 10:", com_interrupcao(100, 80, 10), "unidades")
print("checkpoint a cada 25:", com_interrupcao(100, 80, 25), "unidades")

# Saída real desta execução:
# 1 trabalhador(es): tempo=130 unidades, custo=65.0
# 3 trabalhador(es): tempo=45 unidades, custo=65.0
# 6 trabalhador(es): tempo=24 unidades, custo=65.0
# sem checkpoint: 180 unidades
# checkpoint a cada 10: 100 unidades
# checkpoint a cada 25: 105 unidades`
          ),
          sl(
            'Lendo o resultado',
            'O custo ficou em 65.0 nos três casos, porque o trabalho total (130 unidades) é o mesmo; o tempo caiu de 130 para 45 e depois 24 com mais trabalhadores. Repare que 6 trabalhadores não deu 130/6 exato, porque os jobs têm tamanhos diferentes e o último a terminar define o fim. Na interrupção, sem checkpoint o job refaz as 80 unidades já feitas e termina em 180; com checkpoint a cada 10 refaz nada além do que passou do último ponto, e termina em 100 (ou 105 com checkpoint a cada 25, pois 5 unidades foram perdidas).'
          ),
          sl(
            'Segurança, privacidade e erros comuns',
            'Jobs em lote leem e gravam dados em massa: se a entrada tiver dados pessoais, aplique minimização, criptografia e acesso restrito, e não grave dados pessoais nos logs do job. Dê a cada trabalhador só a permissão de que precisa (privilégio mínimo) e use credenciais temporárias, nunca chaves dentro da imagem. Apague resultados e arquivos intermediários quando acabarem. Erros comuns: esquecer de desligar o cluster ao fim, não fazer checkpoint em capacidade interruptível, jobs que não são idempotentes e gerar cobranças duplicadas ao repetir, e usar acelerador caro para uma tarefa que uma máquina comum resolve.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual das cargas abaixo combina melhor com processamento em lote em capacidade interruptível?', 'c', [
          'Um banco de pedidos que precisa responder a clientes a qualquer hora',
          'A tela de login de um site de vendas durante uma campanha',
          'Gerar miniaturas de milhares de imagens independentes, com checkpoint e retentativa',
          'Uma API de pagamentos que exige resposta em poucos milissegundos'
        ], 'Jobs independentes, sem pessoa esperando, toleram interrupção se salvarem o progresso. Bancos, login e pagamentos são interativos e não podem parar no meio.'),
        mcq('q2', 'Há 100 horas de trabalho em jobs independentes. Comparando 1 máquina por 100 horas com 100 máquinas por 1 hora, em cobrança por uso, o que se espera?', 'b', [
          'A segunda opção custa cem vezes menos, pois cada máquina trabalha só uma hora e o preço da hora cai muito com o volume',
          'Custo parecido, mas o resultado sai muito mais cedo na segunda opção',
          'A segunda opção custa cem vezes mais, porque cada máquina cobra uma taxa de abertura',
          'Não há diferença de prazo, já que a nuvem executa os jobs sempre em sequência'
        ], 'O total de máquina-hora é o mesmo, então o custo é parecido; o ganho é o tempo. O preço não cai cem vezes, não há taxa por máquina nessa conta e a nuvem permite execução paralela.'),
        mcq('q3', 'O que é um checkpoint em um job de longa duração?', 'd', [
          'Uma cópia de segurança completa de todo o ambiente, feita uma vez por ano',
          'Um limite de tempo que encerra o job quando passa do previsto',
          'A conferência de identidade do usuário, feita apenas antes de iniciar o job',
          'Salvar o progresso periodicamente para retomar dali após uma falha'
        ], 'Checkpoint é um ponto de retomada: evita refazer tudo. Não é backup anual, não é limite de tempo e não é verificação de identidade.'),
        fill('q4', 'Complete com o nome do ponto de controle que salva o progresso de um job.', `for etapa in range(1, 101):
    processar(etapa)
    if etapa % 10 == 0:
        salvar_estado(etapa)   # ___ a cada 10 etapas`, ['checkpoint', 'ponto de controle'], 'Salvar o estado periodicamente para retomar dali é o checkpoint.'),
        mcq('q5', 'Na simulação, passar de 3 para 6 trabalhadores manteve o custo em 65.0 e reduziu o tempo de 45 para 24. Qual conclusão está correta?', 'a', [
          'O trabalho total é o mesmo, então o custo não mudou e o prazo encurtou pelo paralelismo',
          'Dobrar os trabalhadores dobra o custo, e o tempo ficou menor só por coincidência de tamanhos',
          'O tempo deveria cair exatamente à metade, então a simulação está com erro de cálculo',
          'O tempo não importa em lote, pois só o custo por job é medido na cobrança'
        ], 'Custo = trabalho total x preço, constante aqui. O tempo não cai exatamente à metade porque os jobs têm tamanhos diferentes. Tempo importa para prazos.'),
        mcq('q6', 'Um job de 100 unidades é interrompido na unidade 80. Por que o resultado foi 180 sem checkpoint e 100 com checkpoint a cada 10?', 'b', [
          'Com checkpoint o provedor cobra menos por unidade de tempo',
          'Sem checkpoint tudo recomeça; com ele refaz-se só o que passou do último ponto',
          'O checkpoint impede que o provedor interrompa a capacidade interruptível',
          'Sem checkpoint o job simplesmente é descartado e os 180 são o custo da multa por perder o resultado'
        ], 'O checkpoint limita o retrabalho ao intervalo desde o último salvamento. Ele não muda o preço nem impede a interrupção, e a falta dele não gera multa: apenas refaz o trabalho.'),
        mcq('q7', 'Uma equipe precisa treinar um modelo em aceleradores por dois dias, uma vez por trimestre. Qual a escolha mais sensata?', 'a', [
          'Alugar os aceleradores só durante os dias de uso e desligar depois',
          'Manter os aceleradores ligados o ano inteiro para não perder a cota',
          'Comprar os equipamentos, porque a nuvem não oferece esse tipo de hardware',
          'Usar uma única máquina comum de baixo custo, ainda que o treinamento leve meses'
        ], 'Uso raro e intenso é o caso ideal de aluguel por tempo. Deixar ligado desperdiça; a nuvem oferece aceleradores; uma máquina comum estenderia o prazo sem necessidade.'),
        fill('q8', 'Complete com a propriedade que torna seguro repetir um job: rodar duas vezes dá o mesmo resultado que uma.', `def reexecutar(job):
    # o job precisa ser ___ para que repetir nao duplique o resultado
    return job.executar()`, ['idempotente', 'idempotentes'], 'Um job idempotente pode ser repetido sem efeitos duplicados, requisito para a retentativa.')
      ]
    },
    {
      id: 'mni-18-baas-e-backends-prontos',
      title: 'BaaS: backends prontos para aplicativos',
      goal: 'Entender o que é BaaS (autenticação, banco e armazenamento prontos), seus prós e contras e o risco de dependência.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é BaaS',
            'BaaS (Backend as a Service, ou backend como serviço) é um conjunto de serviços de retaguarda já prontos, consumidos por API ou por uma biblioteca (SDK): cadastro e login de usuários, banco de dados, armazenamento de arquivos, envio de notificações e, às vezes, funções sob demanda. Quem desenvolve um aplicativo de celular ou um site escreve só a parte visível (o frontend) e usa o backend do provedor, sem montar nem operar servidores. Analogia: em vez de montar uma cozinha para abrir um restaurante, você contrata a cozinha de alguém e cuida só do atendimento. Na escala vista no curso, o BaaS fica entre o PaaS (você ainda escreve o servidor) e o SaaS (produto pronto para o usuário final): o desenvolvedor recebe peças prontas e monta o aplicativo com elas.'
          ),
          sl(
            'Autenticação pronta',
            'Autenticação é provar quem você é; autorização é decidir o que você pode fazer. O BaaS entrega a autenticação pronta: cadastro, login por usuário e senha, recuperação de senha, verificação em duas etapas (autenticação multifator) e, em alguns casos, entrada por conta de outro serviço. A vantagem é grande: guardar senha direito (com hash, conceito visto em segurança) é difícil e fácil de errar, e o provedor já resolveu isso. Atenção: o serviço identifica o usuário, mas QUEM DECIDE o que cada usuário pode ver continua sendo você. Erro comum: achar que, como o login é pronto, o aplicativo já está protegido.'
          ),
          sl(
            'Banco e armazenamento prontos',
            'O banco do BaaS costuma ser acessado direto pelo aplicativo do usuário (celular ou navegador), sem um servidor seu no meio. Por isso a proteção fica nas REGRAS DE ACESSO configuradas no serviço: por exemplo, "cada usuário só lê e altera os documentos dos quais é dono". O armazenamento de arquivos funciona como o armazenamento de objetos já estudado: fotos e documentos recebem um endereço e também precisam de regras. O erro mais comum e grave é deixar as regras abertas ("qualquer um lê e escreve") durante os testes e publicar o aplicativo assim: os dados de todos ficam expostos. Isso aplica o princípio do privilégio mínimo: cada pessoa recebe só o acesso de que precisa, e nada além.',
            `// Ilustrativo, não executado aqui (a sintaxe muda conforme o provedor)
// INSEGURO (só para testes): qualquer pessoa lê e escreve tudo
regra documentos: permitir leitura, escrita se verdadeiro

// CORRETO: só o dono do documento acessa o próprio documento
regra documentos/{id}: permitir leitura, escrita se
    usuario_autenticado e documento.dono == usuario.id`
          ),
          sl(
            'Prós e contras',
            'Prós: rapidez para lançar (semanas viram dias), menos operação (sem servidor para atualizar), escala feita pelo provedor e custo inicial baixo. Contras: DEPENDÊNCIA do fornecedor (lock-in, a dificuldade de trocar depois), limites e cotas do serviço, custo que pode crescer bastante com o uso, menos controle sobre o funcionamento interno e questões de onde os dados ficam guardados (localização dos dados). Quanto mais você usa recursos exclusivos de um provedor, mais caro e demorado fica migrar. Não é uma escolha certa ou errada: serve bem a protótipos e aplicativos simples, e exige mais cuidado quando o produto cresce.'
          ),
          sl(
            'Responsabilidade compartilhada e privacidade',
            'No BaaS o provedor cuida da infraestrutura, da disponibilidade e da proteção do serviço. Você continua responsável pelas regras de acesso, pelos dados que coloca ali, pelas chaves de acesso (segredos) do seu projeto e pela configuração. Se o seu aplicativo guarda dados de pessoas, essas pessoas são seus usuários e os dados continuam sendo sua responsabilidade perante a LGPD (visão geral: quem decide a finalidade do tratamento é o controlador; o provedor que processa em seu nome é o operador), mesmo que o servidor seja do provedor. Colete só o que o aplicativo precisa. Isto é uma visão geral e não substitui orientação jurídica.'
          ),
          sl(
            'Reduzindo a dependência',
            'Três hábitos diminuem o aperto. Primeiro, isole o acesso ao provedor em uma camada do seu código (uma "porta" única), para trocar o serviço mexendo em um lugar só. Segundo, escolha formatos e padrões abertos para os dados (JSON, CSV, SQL) e teste de vez em quando a exportação completa. Terceiro, escreva desde o início um plano de saída: o que acontece com os dados se você precisar migrar ou se o provedor mudar as condições. Veremos exportação e saída de dados em outra lição.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma pequena equipe quer lançar um aplicativo de lista de tarefas sem montar nem manter servidores próprios. O que o BaaS oferece nesse cenário?', 'c', [
          'Uma máquina virtual vazia, na qual a equipe instala o sistema operacional, o banco e o código do backend',
          'Um software de lista de tarefas pronto, que o usuário final só abre e usa, sem desenvolver nada',
          'Serviços de retaguarda prontos, como login, banco e armazenamento de arquivos, usados por API ou biblioteca',
          'Uma rede privada ligando o datacenter da equipe à nuvem para o aplicativo conversar com o banco local'
        ], 'BaaS entrega peças de backend prontas para o desenvolvedor montar o aplicativo. A máquina virtual vazia é IaaS, em que a equipe operaria tudo; o software pronto para o usuário final é SaaS; e a rede privada é conectividade de nuvem híbrida, um assunto diferente.'),
        mcq('q2', 'Por que usar a autenticação pronta de um BaaS costuma ser melhor do que programar o login do zero?', 'b', [
          'Com a autenticação pronta o aplicativo passa a ser automaticamente seguro, e a equipe não precisa mais definir quem acessa cada dado',
          'O provedor já resolveu o armazenamento seguro de senhas, a recuperação de conta e o multifator',
          'O login pronto elimina a necessidade de regra de acesso no banco, porque o usuário autenticado é confiável por definição',
          'Programar o login do zero é proibido pela LGPD, que obriga o uso de serviços de terceiros para identificar pessoas'
        ], 'Guardar senhas e recuperar contas são tarefas delicadas, e o provedor já as faz. Mas autenticar não é autorizar: as regras sobre o que cada usuário vê continuam sendo do cliente, e a LGPD não proíbe criar o próprio login.'),
        mcq('q3', 'Uma equipe publicou o aplicativo com a regra do banco "qualquer um lê e escreve", que era usada nos testes. Qual é o risco?', 'd', [
          'O aplicativo fica mais lento, porque o provedor verifica uma regra a mais a cada acesso e atrasa as respostas',
          'Só o provedor passa a enxergar os dados, já que regras abertas liberam o acesso ao administrador do serviço',
          'Nada muda para os usuários, pois o login do aplicativo já impede que um desconhecido chegue ao banco de dados',
          'Qualquer pessoa que descubra o endereço do banco consegue ler e alterar os dados de todos os usuários'
        ], 'Com regras abertas, o acesso ao banco não depende do login do aplicativo: quem conhece o endereço acessa. É uma configuração errada clássica que expõe dados de todos. Regras abertas não deixam o serviço lento, não restringem ao provedor e o login do aplicativo não as substitui.'),
        fill('q4', 'Complete: BaaS significa Backend as a ___ (em português, backend como ___).', `BaaS = Backend as a ___`, ['service', 'serviço', 'servico'], 'A sigla vem de Backend as a Service: o backend é consumido como um serviço pronto.'),
        mcq('q5', 'Um BaaS reduz o custo inicial, mas qual é um risco importante a longo prazo?', 'c', [
          'A impossibilidade de ter mais de mil usuários, já que todo BaaS impõe um limite fixo igual para qualquer aplicativo',
          'A perda automática dos dados quando o aplicativo deixa de ser acessado por algumas semanas seguidas',
          'A dependência do fornecedor, que torna a migração cara se o aplicativo usar muitos recursos exclusivos dele',
          'A obrigação de que o frontend do aplicativo seja escrito na mesma linguagem usada internamente pelo provedor'
        ], 'O principal custo do BaaS é o lock-in: quanto mais recursos próprios do provedor, mais difícil sair. Os limites variam conforme o serviço e o plano, os dados não somem por inatividade por padrão, e o frontend não é preso à linguagem do provedor.'),
        mcq('q6', 'Em um BaaS, quem é responsável por definir quem pode ler cada documento do banco do aplicativo?', 'd', [
          'O provedor, que já bloqueia automaticamente qualquer leitura entre usuários diferentes sem configuração',
          'O usuário final do aplicativo, que escolhe no próprio celular quais dados ficam visíveis para os demais',
          'Ninguém em particular, porque o acesso aos dados é definido pelo sistema operacional do aparelho do usuário',
          'O cliente, que configura as regras de acesso do seu projeto e decide quem lê cada documento'
        ], 'Na responsabilidade compartilhada o provedor protege a infraestrutura, mas as regras de acesso aos dados do projeto são do cliente. O provedor não adivinha a sua regra de negócio, o usuário final não configura o serviço e o sistema do aparelho não decide acesso a dados na nuvem.'),
        mcq('q7', 'Qual prática ajuda a diminuir a dependência de um provedor de BaaS?', 'c', [
          'Espalhar chamadas diretas ao provedor por todas as telas, para que cada tela funcione sem depender das outras',
          'Usar o maior número possível de recursos exclusivos, já que eles são mais bem otimizados e portanto mais fáceis de manter',
          'Concentrar o acesso ao provedor em uma camada do código e testar a exportação dos dados em formatos abertos',
          'Guardar os dados em um formato interno do provedor e exportar só no dia em que a migração for decidida'
        ], 'Uma camada única de acesso e a exportação testada em formatos abertos facilitam a troca. Chamadas espalhadas e recursos exclusivos aumentam o aperto, e deixar a exportação para o dia da migração é arriscado porque o plano de saída deve existir antes.'),
        fill('q8', 'Complete com o princípio de segurança que manda dar a cada usuário só o acesso de que precisa.', `Princípio do privilégio ___: cada usuário recebe só o acesso necessário`, ['mínimo', 'minimo'], 'O privilégio mínimo reduz o estrago de um erro ou de uma conta comprometida.')
      ]
    },
    {
      id: 'mni-19-bancos-gerenciados-relacional-e-nosql',
      title: 'Bancos gerenciados: relacional e NoSQL',
      goal: 'Entender o que o provedor opera num banco gerenciado, réplicas, backups, manutenção, failover e como escolher entre relacional e NoSQL.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que muda num banco gerenciado',
            'Um banco gerenciado (DBaaS, banco de dados como serviço) é um banco de dados cuja instalação, atualizações de correção, monitoramento, backups automáticos e recursos de alta disponibilidade ficam a cargo do provedor. É a mesma ideia do PaaS aplicada a dados. Você continua responsável pelo desenho das tabelas ou coleções, pelos dados, pelas consultas, pelos usuários do banco e por quem consegue chegar a ele pela rede. Ganho: menos trabalho de operação. Preço: menos controle sobre o sistema por baixo e dependência dos recursos oferecidos.'
          ),
          sl(
            'Relacional x NoSQL na hora de escolher o serviço',
            'Banco relacional organiza dados em tabelas ligadas por relações, usa SQL e oferece transações (um conjunto de operações que acontece por inteiro ou não acontece). É a escolha natural para dados estruturados que exigem consistência: pedidos, financeiro, cadastros. NoSQL é o nome de vários modelos diferentes: documentos (registros parecidos com JSON), chave-valor (busca rápida por uma chave), colunar e grafos. Costuma permitir esquemas flexíveis e crescer distribuindo dados por várias máquinas, mas muitas vezes aceita consistência eventual: por instantes, leituras podem ver dado antigo. Escolha pelo padrão de acesso e pela necessidade de consistência, não por moda. Erro comum: achar que NoSQL é sempre mais rápido ou que relacional não escala.'
          ),
          sl(
            'Réplicas de leitura e failover',
            'Num banco gerenciado há um nó primário, que recebe as escritas. Uma réplica de leitura é uma cópia mantida automaticamente que atende só consultas, aliviando o primário (por exemplo, para relatórios pesados). A cópia costuma ser assíncrona: há um atraso de replicação, e logo após escrever, a réplica pode ainda não ter o dado. Failover é a troca automática quando o primário falha: uma réplica é promovida a novo primário. Se a replicação era assíncrona, as últimas mudanças que ainda não tinham chegado podem ser perdidas. Isso se liga ao RPO visto em recuperação de desastres: quanto de dado você aceita perder.'
          ),
          sl(
            'Simulação: atraso de replicação e failover',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. O código cria um primário e uma réplica; cada escrita vai para a fila de pendentes e só chega à réplica quando "replicar" é chamado. Depois, o primário falha e a réplica é promovida. A saída abaixo foi obtida de verdade ao executar o programa.',
            `# Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo.
class No:
    def __init__(self, nome):
        self.nome = nome
        self.dados = {}
        self.versao = 0

primario = No('primario')
replica = No('replica-leitura')
pendentes = []  # mudanças que ainda não chegaram à réplica

def escrever(chave, valor):
    primario.versao += 1
    primario.dados[chave] = valor
    pendentes.append((primario.versao, chave, valor))

def replicar(n):
    for _ in range(min(n, len(pendentes))):
        versao, chave, valor = pendentes.pop(0)
        replica.dados[chave] = valor
        replica.versao = versao

escrever('pedido-1', 'pago')
escrever('pedido-2', 'pago')
print('Antes de replicar: réplica vê pedido-2 =', replica.dados.get('pedido-2'))
replicar(1)
print('Após replicar 1: pedido-1 =', replica.dados.get('pedido-1'), '| pedido-2 =', replica.dados.get('pedido-2'))
print('Atraso de replicação (versões):', primario.versao - replica.versao)

print('O primário falhou. Mudanças não replicadas:', len(pendentes))
replica.nome = 'novo-primario'  # failover: a réplica é promovida
print('O novo primário tem pedido-2?', 'pedido-2' in replica.dados)

# --- Saída real (executada na máquina de autoria) ---
# Antes de replicar: réplica vê pedido-2 = None
# Após replicar 1: pedido-1 = pago | pedido-2 = None
# Atraso de replicação (versões): 1
# O primário falhou. Mudanças não replicadas: 1
# O novo primário tem pedido-2? False`
          ),
          sl(
            'Backups automáticos e restauração',
            'O provedor faz backups automáticos em horários definidos e guarda por um período de retenção que você escolhe. Muitos serviços permitem restauração pontual: voltar o banco a um instante específico dentro da retenção, conforme a documentação do provedor na versão em uso. Duas regras valiosas. Primeira: réplica NÃO é backup, pois se alguém apaga uma tabela por engano a exclusão se replica. Segunda: backup que nunca foi restaurado em teste é uma aposta; teste a restauração. O backup também contém dados (inclusive pessoais), então precisa de criptografia e de controle de acesso, e a retenção deve respeitar a finalidade (guardar mais tempo que o necessário aumenta o risco).'
          ),
          sl(
            'Janelas de manutenção e segurança',
            'A janela de manutenção é o intervalo semanal em que o provedor pode aplicar correções que, às vezes, reiniciam o banco. Escolha um horário de baixo uso e deixe a aplicação preparada para reconectar. Segurança do banco gerenciado: manter o banco em rede privada, sem endereço aberto para a internet; permitir acesso só de quem precisa (privilégio mínimo); guardar a senha do banco em um cofre de segredos, não no código; ligar criptografia em repouso e em trânsito. Um banco exposto à internet é uma das configurações erradas mais comuns em incidentes.'
          )
        ]
      },
      questions: [
        mcq('q1', 'A equipe gera relatórios pesados que deixam o banco lento para os clientes. Qual recurso do banco gerenciado ajuda?', 'a', [
          'Direcionar os relatórios para uma réplica de leitura, deixando o primário livre para as escritas',
          'Criar uma segunda réplica de leitura que também aceita escritas, para que os relatórios gravem os resultados no primário sem espera',
          'Aumentar a janela de manutenção, porque assim o provedor tem mais tempo para otimizar as consultas em segundo plano',
          'Desligar os backups automáticos durante o horário comercial, já que eles competem pelos mesmos recursos que os relatórios'
        ], 'A réplica de leitura atende consultas e alivia o primário. Réplicas de leitura não aceitam escritas, janela de manutenção não otimiza consultas e desligar backups elimina a proteção sem resolver a causa.'),
        mcq('q2', 'Logo depois de gravar um pedido, a aplicação consulta a réplica de leitura e não encontra o pedido. Qual é a explicação mais provável?', 'b', [
          'O banco gerenciado perdeu o pedido definitivamente, pois toda gravação feita no primário é descartada se a réplica não a confirmar',
          'O atraso de replicação: a mudança gravada no primário ainda não chegou à réplica de leitura',
          'A réplica só guarda dados de dias anteriores e, por definição, não recebe o que foi gravado no mesmo dia',
          'O pedido foi criptografado em repouso e a réplica não tem permissão para descriptografar o conteúdo recente'
        ], 'Replicação assíncrona tem um atraso: o dado existe no primário e aparece depois na réplica. A gravação não é descartada, a réplica recebe dados do mesmo dia e a criptografia em repouso não causa essa ausência.'),
        mcq('q3', 'Na simulação, depois do failover o novo primário não tinha o pedido-2. O que isso ilustra?', 'd', [
          'Que a réplica estava com defeito e o provedor deve ser acionado, pois um failover correto não perde mudança alguma',
          'Que o pedido-2 foi apagado pelo backup automático, que remove dados novos para economizar espaço',
          'Que bancos gerenciados não guardam mais de uma mudança por vez e por isso descartam o restante na troca de primário',
          'Que mudanças ainda não replicadas podem se perder num failover de replicação assíncrona'
        ], 'O pedido-2 estava na fila de pendentes quando o primário caiu: é o efeito do atraso de replicação, ligado ao RPO. Não é defeito, nem ação do backup, nem limite de uma mudança por vez.'),
        fill('q4', 'Complete: a cópia do banco que atende só consultas e alivia o primário chama-se réplica de ___.', `réplica de ___`, ['leitura', 'leituras'], 'Réplica de leitura recebe as mudanças do primário e responde só a consultas.'),
        mcq('q5', 'Um sistema financeiro faz transferências entre contas, e cada operação deve acontecer por inteiro ou não acontecer. Qual serviço combina melhor?', 'c', [
          'Banco NoSQL de chave-valor, porque é o modelo que garante a consistência mais forte entre registros diferentes',
          'Qualquer um dos dois, porque a consistência é uma configuração do provedor e não depende do modelo de dados',
          'Banco relacional, por oferecer transações e consistência forte entre as contas envolvidas na operação',
          'Um armazenamento de arquivos, porque transferências são registradas como arquivos de texto simples em ordem'
        ], 'Transações com tudo-ou-nada e relações entre registros são pontos fortes do relacional. O chave-valor muitas vezes aceita consistência eventual, os modelos diferem de verdade nesse ponto e arquivos não oferecem transações.'),
        mcq('q6', 'Alguém executou por engano um comando que apagou uma tabela, e a exclusão apareceu também na réplica. O que resolve a situação?', 'b', [
          'Promover a réplica a primário, porque ela guarda uma cópia anterior do dado que ainda não foi alterada',
          'Restaurar de um backup, ou fazer restauração pontual para um instante anterior ao erro',
          'Aumentar o número de réplicas de leitura, de modo que alguma delas tenha a tabela apagada preservada',
          'Esperar a próxima janela de manutenção, pois o provedor reconstrói tabelas apagadas durante as correções'
        ], 'A réplica copia também as exclusões, então não é backup: a recuperação vem do backup ou da restauração pontual. Promover a réplica ou criar mais réplicas não traz a tabela de volta, e a manutenção não recupera dados apagados.'),
        mcq('q7', 'Qual é um bom critério para escolher o horário da janela de manutenção de um banco gerenciado?', 'c', [
          'O horário de maior movimento, para que o provedor teste as correções com carga real de usuários',
          'Qualquer horário, desde que seja de madrugada, pois o provedor garante que a manutenção não causa interrupção',
          'O período de menor uso do sistema, com a aplicação pronta para reconectar após o reinício',
          'O momento logo após cada escrita importante, para que a correção seja aplicada sobre os dados mais recentes'
        ], 'Correções podem reiniciar o banco, então o menor impacto vem do horário de baixa demanda e de uma aplicação que reconecta. Escolher o pico piora o efeito, e a manutenção pode, sim, causar breves interrupções.'),
        fill('q8', 'Complete: um banco gerenciado deve ficar em rede ___, sem endereço aberto à internet.', `banco-clientes: acesso_publico = falso; rede = ___`, ['privada', 'privado', 'privativa'], 'Manter o banco em rede privada reduz muito a chance de acesso por quem não deveria.')
      ]
    },
    {
      id: 'mni-54-dados-e-analytics-como-servico',
      title: 'Dados e analytics como serviço',
      goal: 'Entender armazém de dados e análise como serviço, a separação entre armazenamento e computação, o pagamento por consulta ou por capacidade, e governança e custo.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Analytics como serviço',
            'Analytics (análise de dados) é transformar dados em respostas: quanto vendemos por região? qual produto cresce? Um armazém de dados (data warehouse) é um banco organizado para consultas analíticas sobre grandes volumes históricos, diferente do banco gerenciado das lições anteriores, que atende o dia a dia da aplicação (muitas escritas pequenas). Como serviço, o provedor cuida de servidores, discos, atualização e escala; você carrega dados e escreve consultas. Para pipelines e Big Data em profundidade, veja o curso de Big Data.'
          ),
          sl(
            'Armazenamento separado da computação',
            'Nos serviços modernos de dados, armazenamento (onde os dados ficam) e computação (os recursos que executam consultas) são separados. Vantagem: você guarda muitos dados baratos e só liga computação quando precisa, ou escala cada parte de forma independente. Exemplo: um terabyte de histórico fica guardado por um custo baixo mensal; a análise de fim de mês usa muita computação por algumas horas. Erro comum: imaginar que guardar dados é o mesmo que pagar para consultá-los.'
          ),
          sl(
            'Pagar por consulta ou por capacidade',
            'Há dois modelos de cobrança. Por consulta (sob demanda): paga-se pela quantidade de dados lidos em cada consulta; ótimo para uso irregular e imprevisível. Por capacidade (reservada): paga-se um valor fixo por uma quantidade de computação, com consultas dentro dela; melhor quando o uso é alto e constante. Existe um ponto de equilíbrio: abaixo dele a cobrança por consulta compensa, acima dele a capacidade fixa compensa. Atenção: no modelo por consulta, uma consulta que lê a tabela inteira sai cara, e uma consulta mal escrita pode gerar uma conta grande.'
          ),
          sl(
            'Governança e custo',
            'Governança de dados é o conjunto de regras sobre quem pode ver quais dados, por quanto tempo eles ficam e de onde vieram. Na prática: acesso por privilégio mínimo (inclusive por tabela ou coluna), criptografia em repouso e em trânsito, catálogo de dados com descrição e dono, retenção definida e eliminação do que não é mais necessário. Dados pessoais exigem finalidade e minimização: leve para o armazém só as colunas necessárias, e prefira dados anonimizados ou pseudonimizados quando possível. Para custo: particione tabelas, selecione só colunas necessárias, defina limites de gasto e alertas.'
          ),
          sl(
            'Simulação: custo por consulta, particionamento e capacidade',
            'Simulação didática em Python puro, em unidades fictícias: o conceito é o mesmo, os serviços reais têm regras mais complexas. Linha a linha: a tabela tem 500 GB; guardar custa 0.02 por GB ao mês; cada GB lido numa consulta custa 0.005; uma capacidade fixa custa 300 por mês. Para cada volume de consultas, o código calcula o custo lendo a tabela inteira, o custo com particionamento (a consulta lê só 1/30 da tabela) e o valor fixo, e por fim o ponto de equilíbrio.',
            `tabela_gb = 500
preco_armazenamento_gb = 0.02   # por GB ao mes
preco_gb_lido = 0.005           # por GB lido em cada consulta
capacidade_fixa = 300.0         # por mes, consultas ilimitadas

armazenamento = tabela_gb * preco_armazenamento_gb
print(f"armazenamento: {armazenamento:.1f}")

for consultas in (50, 200, 1000):
    varredura_total = consultas * tabela_gb * preco_gb_lido
    # com particao, a consulta le so 1/30 da tabela
    varredura_particao = consultas * (tabela_gb / 30) * preco_gb_lido
    print(f"{consultas} consultas: lendo tudo={varredura_total:.1f} | particionada={varredura_particao:.1f} | capacidade fixa={capacidade_fixa:.1f}")

ponto = capacidade_fixa / (tabela_gb * preco_gb_lido)
print(f"equilibrio (lendo tudo): {ponto:.0f} consultas por mes")

# Saída real desta execução:
# armazenamento: 10.0
# 50 consultas: lendo tudo=125.0 | particionada=4.2 | capacidade fixa=300.0
# 200 consultas: lendo tudo=500.0 | particionada=16.7 | capacidade fixa=300.0
# 1000 consultas: lendo tudo=2500.0 | particionada=83.3 | capacidade fixa=300.0
# equilibrio (lendo tudo): 120 consultas por mes`
          ),
          sl(
            'Lendo o resultado',
            'O armazenamento custa só 10.0, muito menos que a computação: dados parados são baratos. Com 50 consultas lendo tudo, a conta é 125.0 e a cobrança por consulta compensa; com 200 já são 500.0 e a capacidade fixa (300.0) seria melhor; o equilíbrio fica em 120 consultas. Mas repare no efeito do particionamento: lendo 1/30 da tabela, mesmo 1000 consultas custam 83.3, bem abaixo dos 300.0 fixos. Otimizar a consulta muda a decisão. A escolha de modelo depende, então, do volume e de quanto cada consulta lê.'
          ),
          sl(
            'Erros comuns',
            'Consultas com "selecionar tudo" sobre tabelas enormes; deixar acesso amplo demais ao armazém inteiro; copiar dados pessoais em excesso para análise; não ter donos nem descrição dos conjuntos de dados; manter capacidade reservada ligada sem uso; ignorar a região onde os dados ficam (lição de residência de dados); e esquecer a retenção, mantendo histórico para sempre. Boa prática: orçamento e alerta de gasto por equipe, etiquetas (tags) nos recursos e revisão periódica de acessos.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual a diferença central entre um armazém de dados e o banco gerenciado que atende a aplicação no dia a dia?', 'd', [
          'O armazém serve para muitas escritas pequenas e rápidas de pedidos, como o banco da aplicação',
          'O armazém só guarda arquivos soltos, sem estrutura nem consulta',
          'O armazém dispensa qualquer controle de acesso, pois é só para leitura',
          'O armazém é otimizado para consultas analíticas sobre grandes volumes históricos'
        ], 'O armazém é voltado a análise sobre histórico. O perfil de muitas escritas pequenas é do banco operacional; armazém tem consulta estruturada e exige controle de acesso.'),
        mcq('q2', 'Qual é a vantagem de separar armazenamento e computação?', 'c', [
          'Os dados ficam fora do provedor e o cliente não precisa se preocupar com criptografia',
          'A consulta passa a ser gratuita, já que só o armazenamento é cobrado',
          'Guardar muitos dados por pouco e ligar computação só quando houver análise a fazer',
          'A computação precisa crescer na mesma proporção que o armazenamento, ligada o mês inteiro'
        ], 'Escalar cada parte de forma independente reduz custo. A separação não tira os dados do provedor nem dispensa criptografia, e a consulta continua custando computação.'),
        mcq('q3', 'Uma equipe faz poucas consultas, em dias imprevisíveis. Qual modelo tende a compensar?', 'a', [
          'Cobrança por consulta, pagando só pelo que for lido',
          'Capacidade fixa reservada o mês inteiro, pagando mesmo sem uso',
          'Duas capacidades reservadas em regiões diferentes, só por segurança',
          'Nenhuma cobrança, pois consultas ocasionais não são medidas'
        ], 'Uso baixo e irregular favorece pagar por consulta. A capacidade fixa paga por tempo ocioso; duplicar capacidade não resolve o custo; consultas são medidas.'),
        fill('q4', 'Complete com o termo do conjunto de regras sobre quem acessa os dados, por quanto tempo e de onde vieram.', `# regras de acesso, retencao, dono e origem dos dados
# formam a ___ de dados`, ['governança', 'governanca'], 'Governança de dados define acesso, retenção, donos e origem.'),
        mcq('q5', 'Na simulação, o equilíbrio entre cobrança por consulta (lendo a tabela inteira) e capacidade fixa foi de 120 consultas por mês. O que isso significa?', 'c', [
          'Acima de 120 consultas o serviço deixa de aceitar novas leituras',
          'Com 120 consultas exatas o armazenamento passa a ser gratuito',
          'Abaixo de 120 compensa pagar por consulta; acima disso, a capacidade fixa sai mais barata',
          'Abaixo de 120 consultas a capacidade fixa é mais barata, e acima compensa pagar por consulta'
        ], 'O ponto de equilíbrio é onde 120 x 500 x 0.005 = 300. Menos consultas custam menos que o fixo; mais consultas custam mais. A afirmação oposta inverte a relação.'),
        mcq('q6', 'Por que o particionamento fez 1000 consultas custarem 83.3 contra 2500.0 lendo tudo?', 'd', [
          'O particionamento compacta os dados e o provedor deixa de cobrar armazenamento',
          'As consultas particionadas rodam em outra região, que tem preço menor',
          'O particionamento reduz o número de consultas que os usuários precisam fazer',
          'Cada consulta lê só a parte necessária da tabela, e a cobrança é pelo dado lido'
        ], 'Na cobrança por dado lido, ler 1/30 da tabela custa 1/30. Não muda preço de armazenamento, região nem a quantidade de consultas.'),
        mcq('q7', 'Para uma análise, uma pessoa copia para o armazém todas as colunas de um cadastro de clientes, inclusive documentos e endereços, embora só precise de cidade e faixa etária. Qual princípio foi ignorado?', 'b', [
          'Elasticidade: criar mais computação conforme a demanda',
          'Minimização: só os dados necessários',
          'Disponibilidade: manter réplicas em mais de uma zona',
          'Portabilidade: usar formatos abertos para sair do serviço'
        ], 'Minimização reduz risco ao coletar e copiar só o necessário. Os outros princípios são válidos, mas não tratam de excesso de dados pessoais.'),
        fill('q8', 'Complete com o nome da técnica que divide a tabela em pedaços para que a consulta leia só o necessário.', `# dividir a tabela por data para ler so um pedaco
# tecnica chamada de ___ da tabela`, ['particionamento', 'particao', 'partição'], 'Particionar divide a tabela em partes, reduzindo o dado lido por consulta e o custo.')
      ]
    },
    {
      id: 'mni-20-mensageria-filas-e-eventos',
      title: 'Mensageria: filas, tópicos e eventos',
      goal: 'Entender filas, tópicos, publicação/assinatura, entrega ao menos uma vez, idempotência e fila de mensagens mortas.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que usar mensageria',
            'Imagine uma loja online: ao finalizar o pedido, o sistema grava o pedido, envia um e-mail e avisa o estoque. Se tudo é feito em sequência, um e-mail lento atrasa o cliente e uma falha no estoque derruba o pedido. Mensageria resolve isso desacoplando as partes: quem produz a tarefa (o produtor) deixa uma mensagem em um intermediário gerenciado e segue em frente; quem executa (o consumidor) pega a mensagem quando puder. É como a comanda do restaurante: o garçom deixa o pedido no balcão e a cozinha pega no seu ritmo. Mensagem é um pacote pequeno de dados, e evento é uma mensagem que descreve algo que já aconteceu, como "pedido.criado".'
          ),
          sl(
            'Fila, tópico e publicação/assinatura',
            'Fila: cada mensagem é entregue a UM consumidor (vários consumidores dividem o trabalho). Serve para distribuir tarefas, como gerar miniaturas de imagens. Tópico com publicação/assinatura (pub/sub): o produtor publica uma vez e CADA assinante recebe uma cópia. Serve para espalhar um evento, como "pedido.criado" chegando ao e-mail, ao estoque e à análise ao mesmo tempo. Os dois são serviços gerenciados: o provedor opera o intermediário, guarda as mensagens e escala. Erro comum: usar fila quando vários sistemas precisam receber a mesma notícia, pois só um deles a receberia.'
          ),
          sl(
            'Entrega ao menos uma vez e idempotência',
            'Para não perder mensagens, o consumidor confirma (ack) cada mensagem depois de processar. Se a confirmação não chega, o intermediário entrega a mensagem DE NOVO. Esse comportamento chama-se entrega ao menos uma vez: nenhuma se perde, mas pode haver duplicatas. Por isso o consumidor precisa ser idempotente: processar a mesma mensagem duas vezes tem o mesmo efeito de processar uma. A técnica comum é guardar o identificador das mensagens já tratadas e ignorar repetidas. Erro comum: assumir que "cada mensagem chega exatamente uma vez" e cobrar o cliente em dobro quando a mensagem duplica.'
          ),
          sl(
            'Fila de mensagens mortas',
            'Algumas mensagens nunca darão certo: formato inválido, dado que causa erro. Reentregá-las para sempre desperdiça recursos e atrapalha as demais. A fila de mensagens mortas (DLQ, dead-letter queue) recebe a mensagem depois de um número limite de tentativas. Lá ela fica guardada para análise: alguém investiga, corrige o problema e, se fizer sentido, reprocessa. Boa prática: criar um alarme quando a fila de mensagens mortas deixar de estar vazia.'
          ),
          sl(
            'Simulação executada',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A fila tem 3 mensagens: m1 (a confirmação se perde uma vez), m2 (normal) e m3 (defeituosa). O programa reentrega mensagens com erro, ignora duplicatas pelo identificador (idempotência) e envia a m3 à fila de mortas após 3 tentativas. A saída abaixo é real.',
            `# Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo.
from collections import deque

fila = deque([
    {'id': 'm1', 'tipo': 'pedido', 'valor': 10},
    {'id': 'm2', 'tipo': 'pedido', 'valor': 20},
    {'id': 'm3', 'tipo': 'defeituosa'},
])
processados = set()   # ids já tratados (idempotência)
tentativas = {}
mortas = []           # fila de mensagens mortas
confirmacao_perdida = {'m1': 1}  # a confirmação de m1 se perde 1 vez
total = 0

def processar(msg):
    global total
    if msg['tipo'] != 'pedido':
        raise ValueError('formato inválido')
    if msg['id'] in processados:
        print('   duplicada ignorada:', msg['id'])
        return
    total += msg['valor']
    processados.add(msg['id'])

while fila:
    msg = fila.popleft()
    tentativas[msg['id']] = tentativas.get(msg['id'], 0) + 1
    print('entrega', msg['id'], '- tentativa', tentativas[msg['id']])
    try:
        processar(msg)
        if confirmacao_perdida.get(msg['id'], 0) > 0:
            confirmacao_perdida[msg['id']] -= 1
            raise TimeoutError('confirmação perdida')
    except Exception as erro:
        print('   erro:', erro)
        if tentativas[msg['id']] >= 3:
            mortas.append(msg)
            print('   -> enviada para a fila de mensagens mortas')
        else:
            fila.append(msg)

print('Total processado:', total)
print('Mensagens mortas:', [m['id'] for m in mortas])

# --- Saída real (executada na máquina de autoria) ---
# entrega m1 - tentativa 1
#    erro: confirmação perdida
# entrega m2 - tentativa 1
# entrega m3 - tentativa 1
#    erro: formato inválido
# entrega m1 - tentativa 2
#    duplicada ignorada: m1
# entrega m3 - tentativa 2
#    erro: formato inválido
# entrega m3 - tentativa 3
#    erro: formato inválido
#    -> enviada para a fila de mensagens mortas
# Total processado: 30
# Mensagens mortas: ['m3']`
          ),
          sl(
            'Segurança e privacidade em mensagens',
            'Mensagens são dados em movimento e em repouso: use criptografia em trânsito e em repouso. Aplique privilégio mínimo: o produtor só pode publicar, o consumidor só pode ler a sua fila. Minimização: não coloque dados pessoais completos na mensagem; envie um identificador de referência e deixe o consumidor buscar o dado onde ele já está protegido. Defina um prazo de retenção curto, e lembre que a fila de mensagens mortas também guarda cópias: limite o acesso a ela e apague depois de analisar. Para filas em computação distribuída, veja também o curso de Computação Distribuída.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Ao finalizar um pedido, o sistema demora porque espera o envio do e-mail. Como a mensageria ajuda?', 'c', [
          'O envio do e-mail passa a ser feito antes da gravação do pedido, para que as duas tarefas deixem de depender uma da outra',
          'A fila aumenta a velocidade da rede entre o servidor e o provedor de e-mail e assim o envio termina mais rápido',
          'O pedido deixa uma mensagem na fila e segue; outro componente envia o e-mail no seu ritmo, sem travar o cliente',
          'O cliente passa a receber o e-mail no dia seguinte, o que dispensa qualquer tipo de processamento paralelo'
        ], 'Desacoplar com uma fila deixa o produtor livre, e o consumidor trabalha no seu ritmo. Inverter a ordem não desacopla, a fila não acelera a rede e o atraso de um dia não é requisito da solução.'),
        mcq('q2', 'Três sistemas (e-mail, estoque e análise) precisam receber o mesmo evento "pedido.criado". Qual recurso é mais adequado?', 'b', [
          'Uma única fila compartilhada pelos três, porque cada mensagem é entregue a cada consumidor conectado a ela',
          'Um tópico com publicação/assinatura, em que cada sistema assina e recebe sua cópia',
          'Uma fila de mensagens mortas, pois é ela que distribui as mensagens aos sistemas interessados',
          'Uma réplica de leitura do banco de pedidos, com um sistema consultando por vez a tabela de eventos'
        ], 'No pub/sub o evento é copiado para cada assinante. Numa fila comum cada mensagem vai para um só consumidor, a fila de mortas recebe mensagens que falharam e réplica de leitura é recurso de banco.'),
        mcq('q3', 'Um consumidor recebeu a mesma mensagem duas vezes. Por que isso pode acontecer num serviço de entrega ao menos uma vez?', 'a', [
          'A confirmação de processamento não chegou ao intermediário, que reentregou a mensagem por segurança',
          'O produtor publicou a mensagem duas vezes por defeito, o que mostra que o serviço de mensagens está mal configurado',
          'O consumidor leu a fila rápido demais, e o serviço, para compensar, duplica as mensagens lidas em excesso',
          'A fila de mensagens mortas devolve as mensagens antigas toda vez que a fila principal fica vazia'
        ], 'O intermediário prefere duplicar a perder: sem a confirmação, reentrega. É comportamento esperado, e por isso o consumidor deve ser idempotente. Não é defeito do produtor, nem efeito de leitura rápida, nem da fila de mortas.'),
        fill('q4', 'Complete: processar a mesma mensagem duas vezes com o mesmo efeito de uma só vez é a propriedade chamada ___.', `Consumidor ___: duplicatas não causam efeito duplo`, ['idempotência', 'idempotencia', 'idempotente'], 'Idempotência é a propriedade que torna seguras as reentregas.'),
        mcq('q5', 'Uma mensagem com formato inválido falha sempre que é processada. O que fazer para não reentregá-la para sempre?', 'a', [
          'Limitar as tentativas e enviá-la a uma fila de mensagens mortas, para analisar a causa depois',
          'Aumentar o número de consumidores, pois com mais consumidores alguém acabará processando a mensagem inválida com sucesso',
          'Apagar a mensagem sem registrar nada, porque mensagens inválidas não têm valor para a análise do problema',
          'Trocar a fila por um tópico, já que tópicos corrigem automaticamente o formato das mensagens publicadas'
        ], 'A fila de mortas isola a mensagem problemática e a deixa disponível para análise. Mais consumidores não corrigem uma mensagem inválida, apagar sem registro perde evidência e tópicos não corrigem formato.'),
        mcq('q6', 'Na simulação o total final foi 30, e não 40, mesmo com m1 sendo entregue duas vezes. O que garantiu isso?', 'd', [
          'A fila de mensagens mortas, que removeu a segunda cópia de m1 antes de chegar ao consumidor',
          'O limite de 3 tentativas, que impede qualquer mensagem de ser entregue mais de uma vez',
          'A confirmação perdida, que faz o intermediário apagar a mensagem sem processar a segunda vez',
          'A verificação do identificador na lista de processados, que ignorou a repetição de m1'
        ], 'O programa guarda os identificadores já tratados e ignora m1 na segunda entrega: é a idempotência. A fila de mortas só recebeu m3, o limite de tentativas não impede duplicatas e a confirmação perdida causou a reentrega, não a prevenção.'),
        mcq('q7', 'Uma mensagem de pedido carrega nome, e-mail e endereço completos do cliente. Que prática de privacidade é mais adequada?', 'd', [
          'Manter tudo na mensagem e guardá-la na fila sem prazo, para facilitar a consulta futura de qualquer informação',
          'Colocar os dados pessoais na fila de mensagens mortas, onde ficam mais bem protegidos do que na fila principal',
          'Remover a criptografia da fila, pois todo consumidor consegue ler a mensagem com menos etapas de processamento',
          'Enviar só um identificador do pedido e deixar o consumidor buscar os dados no sistema protegido'
        ], 'Minimização: a mensagem leva só o necessário, e os dados pessoais ficam onde já têm proteção. Reter sem prazo, tratar a fila de mortas como cofre ou remover criptografia aumentam o risco.'),
        fill('q8', 'Complete a verificação de idempotência: se o identificador da mensagem já está no conjunto de ___, ela é ignorada.', `if msg['id'] in ___:
    return  # duplicada`, ['processados', 'processadas'], 'O conjunto de mensagens já processadas (nesta simulação, processados) permite descartar repetições.')
      ]
    },
    {
      id: 'mni-21-cache-gerenciado-e-sessoes',
      title: 'Cache gerenciado e sessões',
      goal: 'Entender cache, expiração e invalidação, e por que as sessões devem ficar fora da instância.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é cache',
            'Cache é uma cópia temporária e rápida de um dado que é caro ou lento de buscar na origem (banco, API externa). Analogia: você anota na mão o telefone que mais usa para não abrir a agenda toda vez. Um cache gerenciado é um serviço de armazenamento em memória, do tipo chave-valor (guarda um valor associado a um nome), operado pelo provedor: ele cuida da instalação, da disponibilidade e do monitoramento. Vantagens: respostas mais rápidas e menos carga no banco. Importante: cache é um atalho, não o lugar onde a verdade mora; ele pode ser esvaziado a qualquer momento.'
          ),
          sl(
            'Acerto, falha e o padrão cache-aside',
            'Quando o dado está no cache, houve um acerto (cache hit); quando não está, uma falha (cache miss). O padrão mais usado, cache-aside, funciona assim: a aplicação pergunta ao cache; se for acerto, usa o valor; se for falha, busca na origem, devolve ao usuário e guarda uma cópia no cache para as próximas vezes. Quanto mais acertos, menos trabalho na origem. Erro comum: achar que o cache acelera qualquer coisa; ele só ajuda para dados lidos muitas vezes e que mudam pouco.'
          ),
          sl(
            'Expiração (TTL) e invalidação',
            'O problema do cache: a cópia pode ficar desatualizada. Duas defesas. A expiração define um TTL (tempo de vida, time to live): passado esse prazo, o item some e a próxima leitura busca de novo. A invalidação apaga o item do cache no momento em que o dado muda na origem. TTL curto deixa o dado mais fresco, porém reduz os acertos; TTL longo faz o inverso. Para dados que não podem ficar velhos (preço, saldo), invalide ao alterar e use TTL curto como rede de segurança. Erro comum: esquecer de invalidar e mostrar preço antigo ao cliente.'
          ),
          sl(
            'Sessões fora da instância',
            'Sessão é a memória do sistema sobre um usuário logado (quem é, o que tem no carrinho). Se a sessão ficar na memória de UMA instância, e o balanceador mandar o próximo pedido para outra instância, ou o autoscaling desligar aquela instância, o usuário parece deslogado. A solução, ligada aos princípios do twelve-factor (processos sem estado), é guardar a sessão fora da instância: em um cache gerenciado compartilhado (ou banco). Assim qualquer instância reconhece o usuário, e instâncias podem ser criadas e destruídas livremente.'
          ),
          sl(
            'Simulação executada',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. O relógio do cache é fictício (a variável "agora"). O programa mostra acerto, cache desatualizado, invalidação, expiração por TTL e duas instâncias lendo a mesma sessão de um armazenamento compartilhado. A saída abaixo é real.',
            `# Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo.
class Cache:
    def __init__(self):
        self.itens = {}
        self.agora = 0  # relógio fictício, em segundos

    def guardar(self, chave, valor, ttl):
        self.itens[chave] = (valor, self.agora + ttl)

    def ler(self, chave):
        item = self.itens.get(chave)
        if item is None:
            return None
        valor, expira_em = item
        if self.agora >= expira_em:
            del self.itens[chave]
            return None
        return valor

    def invalidar(self, chave):
        self.itens.pop(chave, None)

banco = {'produto-7': 100}
leituras_no_banco = 0
cache = Cache()

def preco(chave):
    global leituras_no_banco
    valor = cache.ler(chave)
    if valor is None:
        leituras_no_banco += 1
        valor = banco[chave]
        cache.guardar(chave, valor, ttl=30)
    return valor

print('1ª leitura:', preco('produto-7'), '| leituras no banco:', leituras_no_banco)
print('2ª leitura:', preco('produto-7'), '| leituras no banco:', leituras_no_banco)
banco['produto-7'] = 120  # o preço mudou no banco
print('Cache desatualizado:', preco('produto-7'))
cache.invalidar('produto-7')
print('Após invalidar:', preco('produto-7'))
banco['produto-7'] = 150
cache.agora = 31  # passou o TTL
print('Após expirar (TTL):', preco('produto-7'), '| leituras no banco:', leituras_no_banco)

# Sessões: duas instâncias da aplicação compartilham o mesmo armazenamento externo
sessoes = Cache()
sessoes.guardar('sessao-abc', {'usuario': 'usuario-ficticio'}, ttl=1800)
for instancia in ('instancia-A', 'instancia-B'):
    print(instancia, 'reconhece a sessão:', sessoes.ler('sessao-abc') is not None)

# --- Saída real (executada na máquina de autoria) ---
# 1ª leitura: 100 | leituras no banco: 1
# 2ª leitura: 100 | leituras no banco: 1
# Cache desatualizado: 100
# Após invalidar: 120
# Após expirar (TTL): 150 | leituras no banco: 3
# instancia-A reconhece a sessão: True
# instancia-B reconhece a sessão: True`
          ),
          sl(
            'Segurança e privacidade no cache',
            'O cache contém dados reais, então trate-o como um banco: mantenha-o em rede privada (sem exposição à internet), exija autenticação, use criptografia em trânsito e, se disponível, em repouso. Não guarde dados pessoais ali sem necessidade, e dê TTL a todo item. Para sessões: identificadores aleatórios e longos (impossíveis de adivinhar), expiração por inatividade e apagamento ao sair (logout). Nunca use o cache como única cópia de algo importante, como um pedido já pago: ele é volátil e pode perder dados.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma página lê o mesmo catálogo de produtos milhares de vezes por minuto, e o catálogo muda poucas vezes ao dia. Qual recurso ajuda?', 'a', [
          'Um cache gerenciado, para evitar consultar o banco a cada leitura do mesmo catálogo e aliviar a carga',
          'Uma fila de mensagens mortas, que acelera a leitura repetindo as consultas já feitas anteriormente ao banco',
          'Um tópico de publicação e assinatura, que obriga cada leitor a esperar sua vez de consultar o catálogo',
          'O desligamento do TTL, porque dados lidos com frequência devem permanecer fixos e sem invalidação'
        ], 'Dado muito lido e pouco alterado é o caso ideal de cache. Fila de mortas e tópicos não servem a esse propósito, e desligar a expiração e a invalidação deixaria o catálogo preso a valores antigos.'),
        mcq('q2', 'Na simulação, a leitura mostrou "Cache desatualizado: 100" depois que o preço mudou para 120 no banco. Por que isso ocorreu?', 'b', [
          'O banco recusou a gravação do novo preço, e por isso o valor 120 não chegou a existir na origem',
          'O item ainda estava dentro do TTL e ninguém o invalidou, então o cache serviu a cópia antiga',
          'O cache mostra o preço mais antigo do dia, porque é essa a regra de funcionamento de qualquer cache',
          'A leitura foi uma falha de cache, que devolve o valor da primeira consulta feita no sistema'
        ], 'A mudança ocorreu no banco, mas a cópia guardada continuou válida até o TTL ou a invalidação. A gravação funcionou, o cache não segue regra de preço mais antigo e uma falha de cache buscaria o valor atual na origem.'),
        mcq('q3', 'Uma aplicação guarda a sessão na memória de cada instância. Com um balanceador e autoscaling, usuários reclamam de serem deslogados do nada. O que fazer?', 'b', [
          'Reduzir o número de instâncias a uma só, para que a sessão não troque de máquina e o sistema deixe de escalar',
          'Mover as sessões para um armazenamento compartilhado fora das instâncias, como um cache gerenciado',
          'Aumentar o TTL do cache de produtos, já que isso mantém todas as sessões ativas por mais tempo',
          'Desligar o balanceador, de modo que os usuários passem a ser atendidos pela mesma instância fixa'
        ], 'Sessões externas permitem que qualquer instância reconheça o usuário. Reduzir a uma instância elimina escala e disponibilidade, o TTL do cache de produtos não afeta sessões e desligar o balanceador remove um componente essencial.'),
        fill('q4', 'Complete o parâmetro que define quanto tempo o item vale no cache (sigla em inglês para tempo de vida).', `cache.guardar(chave, valor, ___=30)`, ['ttl'], 'TTL (time to live) é o tempo de vida do item no cache, em segundos nesta simulação.'),
        mcq('q5', 'O que significa uma falha de cache (cache miss) no padrão cache-aside?', 'c', [
          'O cache apresentou um erro interno e precisa ser reiniciado pelo provedor antes de qualquer outra leitura',
          'O dado estava no cache, mas desatualizado, e a aplicação devolve um aviso ao usuário em vez do valor',
          'O dado não estava no cache; a aplicação busca na origem, devolve o valor e guarda uma cópia',
          'A origem está indisponível, e por isso a aplicação passa a usar o cache como fonte principal a partir desse momento'
        ], 'Miss é apenas a ausência do item no cache: o caminho normal é ir à origem e preencher o cache. Não é erro do serviço, não indica desatualização e não significa que a origem caiu.'),
        mcq('q6', 'Uma equipe pensa em guardar pedidos já pagos apenas no cache, sem banco. Qual é o principal problema?', 'b', [
          'O cache não aceita números, só textos, e por isso os valores dos pedidos seriam gravados de forma incorreta',
          'O cache é volátil e pode ser esvaziado, então não deve ser a única cópia de dados importantes',
          'O cache é lento demais para guardar pedidos, por ser mais devagar do que um banco de dados em disco',
          'A LGPD proíbe qualquer uso de memória para armazenar dados e exige que tudo fique em disco criptografado'
        ], 'O cache é um atalho temporário; a fonte da verdade deve ser um armazenamento durável. Ele aceita vários tipos de valor, é geralmente mais rápido que disco e a LGPD não proíbe o uso de memória.'),
        mcq('q7', 'Qual é uma boa prática de segurança para um cache gerenciado que guarda sessões?', 'b', [
          'Deixá-lo acessível pela internet para facilitar testes, já que os identificadores de sessão são difíceis de adivinhar',
          'Mantê-lo em rede privada, exigir autenticação e definir expiração por inatividade nas sessões',
          'Guardar a senha do usuário dentro da sessão, para o sistema pedir a senha de novo menos vezes',
          'Usar identificadores de sessão curtos e sequenciais, como 1, 2, 3, para que fiquem fáceis de depurar'
        ], 'Rede privada, autenticação e expiração reduzem a chance de acesso indevido e de sessões esquecidas. Expor o cache, guardar senhas na sessão e usar identificadores previsíveis são erros graves.'),
        fill('q8', 'Complete a chamada que remove do cache a cópia antiga quando o dado muda na origem.', `cache.___('produto-7')`, ['invalidar'], 'Invalidar apaga o item do cache para que a próxima leitura busque o valor atualizado.')
      ]
    },
    {
      id: 'mni-22-api-gateway-e-limites-de-taxa',
      title: 'API gateway e limites de taxa',
      goal: 'Entender o gateway de APIs, autenticação, cotas e limitação de taxa (token bucket) com código executado.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é um API gateway',
            'Uma API é a porta pela qual programas conversam com o seu sistema. Um API gateway (gateway de APIs, serviço gerenciado) é a entrada única dessas APIs: todos os pedidos passam por ele antes de chegar aos servidores. Analogia: a portaria de um prédio, que confere quem chega, anota a visita e encaminha ao apartamento certo. Funções típicas: roteamento (qual serviço atende qual caminho), autenticação, cotas e limites, registro de acessos, e tradução de formatos. Assim, as regras comuns ficam em um lugar só, e não repetidas em cada serviço.'
          ),
          sl(
            'Autenticação e chaves de API',
            'O gateway identifica quem faz o pedido, geralmente por uma chave de API (um código que identifica o aplicativo cliente) ou por um token emitido após o login. Depois ele autoriza: aquele cliente pode chamar aquela rota? A chave de API é um SEGREDO: não pode ficar no código-fonte, em repositório nem dentro de um aplicativo público (qualquer pessoa extrai o que está dentro do aplicativo instalado). Use um cofre de segredos, permissões mínimas por chave e troca (rotação) periódica. Todo o tráfego deve usar TLS, a criptografia em trânsito. O gateway complementa a validação do back-end, e não a substitui.'
          ),
          sl(
            'Cotas e limites de taxa',
            'Cota é o total permitido em um período maior, como 10.000 chamadas por mês. Limite de taxa (rate limiting) é o ritmo permitido, como 10 chamadas por segundo. Servem para proteger o back-end de sobrecarga, evitar abuso e erros de programação (um laço infinito do cliente), dividir a capacidade de forma justa e controlar custos, porque cada chamada gasta recursos. Quando o limite estoura, o gateway responde com o código HTTP 429 (muitas requisições), às vezes indicando quanto esperar. Um cliente bem escrito espera e tenta de novo com intervalos crescentes (backoff), em vez de repetir sem parar.'
          ),
          sl(
            'Token bucket (balde de fichas)',
            'O algoritmo mais comum de limite de taxa é o balde de fichas. Imagine um balde com capacidade de 5 fichas, que recebe 1 ficha nova por segundo (até encher). Cada pedido gasta uma ficha. Se há ficha, o pedido passa; se o balde está vazio, o pedido é recusado com 429. A capacidade define quantos pedidos em rajada são aceitos de uma vez; a taxa de reposição define o ritmo médio permitido a longo prazo. Quem ficou parado enche o balde de novo e pode fazer uma nova rajada.'
          ),
          sl(
            'Balde de fichas em Python (executado)',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A cada chamada a "permitir(agora)", o código repõe as fichas pelo tempo decorrido (limitando à capacidade), e gasta uma se houver. Os tempos são fictícios (0 e 2 segundos), então a saída é sempre a mesma.',
            `# Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo.
class BaldeDeFichas:
    def __init__(self, capacidade, fichas_por_segundo):
        self.capacidade = capacidade
        self.taxa = fichas_por_segundo
        self.fichas = capacidade
        self.ultimo = 0.0

    def permitir(self, agora):
        decorrido = agora - self.ultimo
        self.fichas = min(self.capacidade, self.fichas + decorrido * self.taxa)
        self.ultimo = agora
        if self.fichas >= 1:
            self.fichas -= 1
            return True
        return False

balde = BaldeDeFichas(capacidade=5, fichas_por_segundo=1)
resultados = []
for _ in range(7):                 # rajada de 7 pedidos no instante 0
    resultados.append(200 if balde.permitir(0.0) else 429)
print('Rajada em t=0:', resultados)
resultados = []
for _ in range(3):                 # 2 segundos depois
    resultados.append(200 if balde.permitir(2.0) else 429)
print('Pedidos em t=2:', resultados)

# --- Saída real (executada na máquina de autoria) ---
# Rajada em t=0: [200, 200, 200, 200, 200, 429, 429]
# Pedidos em t=2: [200, 200, 429]`
          ),
          sl(
            'Cuidados com o gateway',
            'O gateway concentra a entrada, então vira ponto único de falha se não for tolerante: use o serviço gerenciado com alta disponibilidade. Ele não substitui a validação e a autorização no back-end (defesa em camadas). Os registros de acesso do gateway devem evitar dados pessoais (por exemplo, não registrar corpo completo das requisições). Para entender o que é uma API em detalhe, veja o curso de Node.js ou de Redes; aqui o foco é o serviço de nuvem que governa o acesso a elas.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é o papel principal de um API gateway?', 'c', [
          'Guardar os dados do aplicativo em tabelas relacionais e responder às consultas do banco de maneira direta',
          'Criar réplicas dos servidores do aplicativo a cada aumento de acessos durante o dia',
          'Ser a entrada única das APIs, aplicando autenticação, limites e registro antes de encaminhar o pedido',
          'Armazenar os arquivos enviados pelos usuários e entregá-los por meio de cópias distribuídas pelo mundo'
        ], 'O gateway é a portaria das APIs. Guardar dados é função de banco, criar réplicas de servidores é autoscaling e distribuir arquivos pelo mundo é função de CDN.'),
        mcq('q2', 'Uma regra diz "no máximo 1.000 chamadas por dia para cada cliente". Como ela se classifica?', 'a', [
          'Uma cota, porque limita o total de chamadas somadas ao longo de um período de tempo',
          'Um limite de taxa, porque controla o ritmo de chamadas por segundo em cada instante',
          'Um balde de fichas, porque todo controle de chamadas é um balde de fichas por definição',
          'Uma fila de mensagens mortas, porque as chamadas excedentes são guardadas para análise'
        ], 'Cota é um total em um período maior (aqui, um dia); limite de taxa trata do ritmo. O balde de fichas é uma técnica de limite de taxa, e a fila de mortas é outro conceito, de mensageria.'),
        mcq('q3', 'Na simulação, a rajada de 7 pedidos em t=0 com capacidade 5 teve resultado [200, 200, 200, 200, 200, 429, 429]. Por quê?', 'b', [
          'O gateway recusa sempre os pedidos de clientes diferentes, e os dois últimos eram de outros clientes',
          'O balde tinha 5 fichas; os 5 primeiros pedidos gastaram uma cada, e os 2 últimos encontraram o balde vazio',
          'Os cinco primeiros pedidos eram legítimos e os dois últimos continham dados pessoais, que são bloqueados pelo gateway',
          'O servidor de destino caiu depois do quinto pedido e o gateway devolveu 429 por erro interno'
        ], 'O balde começa cheio com 5 fichas, e cada pedido gasta uma, então os pedidos 6 e 7 são recusados com 429. Não há distinção por cliente ou conteúdo na simulação, e 429 indica excesso de requisições, não queda do servidor.'),
        fill('q4', 'Complete com o código HTTP usado para dizer "muitas requisições".', `resultados.append(200 if balde.permitir(0.0) else ___)`, ['429'], 'O código 429 (Too Many Requests) é a resposta padrão de limite de taxa excedido.'),
        mcq('q5', 'Na simulação, 2 segundos depois da rajada, dois dos três novos pedidos passaram. Qual é a explicação?', 'b', [
          'O balde foi reiniciado com 5 fichas ao fim da rajada, e três pedidos deveriam ter passado',
          'Com a taxa de 1 ficha por segundo, o balde ganhou 2 fichas no intervalo',
          'O gateway aumentou a capacidade do balde para 7 depois de receber a rajada inicial de pedidos',
          'O terceiro pedido foi recusado porque o limite de cota diária tinha sido atingido durante a rajada'
        ], 'Duas fichas repostas permitem exatamente dois pedidos, e o terceiro encontra o balde vazio. Não há reinício do balde, a capacidade não muda sozinha e a simulação não envolve cota diária.'),
        mcq('q6', 'Um cliente recebeu vários 429 seguidos. Qual é o comportamento correto do programa cliente?', 'a', [
          'Esperar e tentar de novo com intervalos crescentes, respeitando o ritmo permitido',
          'Repetir o pedido imediatamente e sem pausa, até que o gateway aceite em algum momento',
          'Abrir várias conexões em paralelo para que, em conjunto, o gateway aceite ao menos uma delas',
          'Trocar a chave de API a cada tentativa, para que o gateway trate o cliente como novo a cada vez'
        ], 'O backoff respeita a capacidade do serviço e evita piorar a sobrecarga. Insistir sem pausa ou em paralelo agrava o problema, e trocar a chave é tentativa de burlar o limite, algo que o provedor pode tratar como abuso.'),
        mcq('q7', 'Uma equipe embutiu a chave de API de longa duração no código de um aplicativo móvel público. Qual é o risco e a melhoria?', 'd', [
          'Risco algum, porque o código do aplicativo é compilado e ninguém consegue ler o que está dentro dele',
          'O risco é de lentidão, porque a chave embutida deixa o aplicativo mais pesado; basta comprimi-la melhor',
          'O risco existe se a chave tiver letras maiúsculas, e a melhoria é usar uma chave toda em minúsculas',
          'Qualquer pessoa extrai a chave do app; o certo é usar tokens curtos emitidos após o login'
        ], 'O conteúdo de um aplicativo instalado pode ser examinado, então uma chave embutida deve ser considerada pública. Tokens curtos e permissões mínimas limitam o dano. Compilar não esconde segredos, e o risco não tem relação com tamanho nem com capitalização.'),
        fill('q8', 'Complete a condição que verifica se ainda há fichas no balde.', `if self.___ >= 1:
    self.fichas -= 1
    return True`, ['fichas'], 'O balde permite o pedido enquanto tiver ao menos uma ficha disponível.')
      ]
    },
    {
      id: 'mni-23-saas-multi-inquilino',
      title: 'SaaS multi-inquilino',
      goal: 'Entender multi-tenancy, os três modelos de dados, isolamento, personalização e o problema do vizinho barulhento.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é multi-inquilino',
            'Multi-inquilino (multi-tenancy) é a arquitetura em que UMA aplicação atende vários clientes, chamados inquilinos (tenants, em inglês), compartilhando servidores e software, com os dados de cada um isolados logicamente. É a base econômica do SaaS. Analogia: um prédio de apartamentos, em que a estrutura (encanamento, elevador) é comum, mas cada morador tem a sua chave e ninguém entra na casa do outro. Vantagens: custo menor por cliente, atualização única para todos e escala. Risco central: uma falha de isolamento mostra os dados de um cliente a outro.'
          ),
          sl(
            'Três modelos de dados',
            'Banco compartilhado, tabelas compartilhadas: todos os inquilinos ficam nas mesmas tabelas, com uma coluna que identifica o dono de cada linha. É o mais barato e o mais simples de operar, mas o isolamento depende de disciplina no código. Esquema por inquilino: um mesmo banco, com um conjunto de tabelas separado para cada cliente; isolamento melhor e custo médio. Instância (banco) dedicada por inquilino: cada cliente tem o seu banco; isolamento mais forte, personalização maior, backup e restauração por cliente, e custo e operação mais altos. A escolha equilibra custo, exigência de isolamento (contratos, regulação) e número de clientes.'
          ),
          sl(
            'Isolamento de dados',
            'No modelo compartilhado, TODA consulta precisa filtrar pelo inquilino; se um programador esquecer o filtro, os dados vazam entre clientes. Defesas: centralizar o acesso a dados em um só lugar que injeta o filtro automaticamente, escrever testes com dois inquilinos, usar mecanismos do banco que aplicam o filtro por linha (conceito conhecido como segurança em nível de linha, conforme a documentação do produto), e considerar chaves de criptografia separadas por inquilino. Para a LGPD, o inquilino costuma ser o controlador dos dados das suas pessoas, e o fornecedor do SaaS o operador (visão geral, sem substituir orientação jurídica).'
          ),
          sl(
            'Personalização sem bifurcar o produto',
            'Clientes pedem logotipo, campos extras, regras e integrações próprias. A boa prática é personalizar por CONFIGURAÇÃO guardada por inquilino (tema, campos opcionais, regras ativáveis), mantendo um único código para todos. Criar uma versão diferente do código para cada cliente multiplica o custo de correções e de atualizações e acaba com a vantagem do multi-inquilino. Um caminho comum: limites claros do que é configurável, e extensões por APIs e webhooks.'
          ),
          sl(
            'Vizinho barulhento e simulação executada',
            'Vizinho barulhento (noisy neighbor) é o inquilino que consome tanto recurso compartilhado que prejudica os outros. A defesa é medir o uso por inquilino e aplicar cotas e limites de taxa (lição anterior), filas separadas e, para os maiores clientes, capacidade dedicada. Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. O código usa SQLite em memória, com dados fictícios, para mostrar a consulta sem filtro (inseguro) e a corrigida, e uma capacidade de 10 unidades dividida com e sem cota. A saída é real.',
            `# Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo.
import sqlite3

bd = sqlite3.connect(':memory:')
bd.execute('CREATE TABLE faturas (inquilino TEXT, cliente TEXT, valor INTEGER)')
bd.executemany('INSERT INTO faturas VALUES (?, ?, ?)', [
    ('empresa-a', 'cliente-1', 100), ('empresa-a', 'cliente-2', 250),
    ('empresa-b', 'cliente-9', 999),
])

def listar_errado():
    return bd.execute('SELECT * FROM faturas').fetchall()  # esqueceu o filtro de inquilino

def listar_certo(inquilino):
    return bd.execute('SELECT * FROM faturas WHERE inquilino = ?', (inquilino,)).fetchall()

print('Sem filtro (VAZA dados de outros):', len(listar_errado()), 'linhas')
print('Com filtro de empresa-a:', listar_certo('empresa-a'))

# Vizinho barulhento: capacidade compartilhada de 10 unidades por rodada
pedidos = {'empresa-a': 40, 'empresa-b': 3, 'empresa-c': 3}

def sem_cota(pedidos, capacidade=10):
    atendido = {}
    for nome, n in pedidos.items():  # quem chega primeiro e pede mais consome tudo
        usado = min(n, capacidade)
        atendido[nome] = usado
        capacidade -= usado
    return atendido

def com_cota(pedidos, capacidade=10):
    cota = capacidade // len(pedidos)
    return {nome: min(n, cota) for nome, n in pedidos.items()}

print('Sem cota:', sem_cota(pedidos))
print('Com cota por inquilino:', com_cota(pedidos))

# --- Saída real (executada na máquina de autoria) ---
# Sem filtro (VAZA dados de outros): 3 linhas
# Com filtro de empresa-a: [('empresa-a', 'cliente-1', 100), ('empresa-a', 'cliente-2', 250)]
# Sem cota: {'empresa-a': 10, 'empresa-b': 0, 'empresa-c': 0}
# Com cota por inquilino: {'empresa-a': 3, 'empresa-b': 3, 'empresa-c': 3}`
          ),
          sl(
            'Como o cliente deve avaliar',
            'Ao contratar um SaaS multi-inquilino, pergunte: como os dados de clientes são isolados, se há criptografia em repouso e por inquilino, como são feitos os testes de isolamento, onde os dados ficam armazenados, o que acontece com o desempenho quando outro cliente tem pico, e como é feito o backup e a exclusão ao encerrar. Peça respostas por escrito e leia o contrato e os termos de serviço.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que caracteriza uma aplicação multi-inquilino?', 'a', [
          'Uma única aplicação atende vários clientes, com dados de cada um isolados logicamente',
          'Cada cliente recebe sua própria cópia completa da aplicação, instalada em servidores exclusivos',
          'Os dados dos clientes ficam misturados e visíveis entre si, para facilitar comparações',
          'A aplicação só funciona para clientes de uma mesma empresa, que compartilham as mesmas pessoas usuárias'
        ], 'Multi-inquilino é compartilhar a aplicação e a infraestrutura mantendo os dados separados logicamente. Uma cópia por cliente é o contrário, misturar dados visíveis é falha de isolamento, e o modelo existe justamente para atender organizações diferentes.'),
        mcq('q2', 'Qual modelo de dados costuma ser o mais barato e simples de operar, mas exige mais disciplina para manter o isolamento?', 'c', [
          'Uma instância de banco dedicada para cada inquilino',
          'Um esquema separado para cada inquilino dentro do mesmo banco',
          'Tabelas compartilhadas com uma coluna de inquilino',
          'Um servidor físico exclusivo para cada inquilino, com a aplicação instalada nele'
        ], 'No modelo compartilhado o custo é o menor, porém o isolamento depende do filtro correto em toda consulta. Esquema por inquilino e instância dedicada custam mais, e o servidor físico exclusivo é o caso mais caro.'),
        mcq('q3', 'Um cliente do setor de saúde exige isolamento forte, backup e restauração só dos seus dados e prazos próprios de exclusão. Qual modelo combina melhor?', 'c', [
          'Tabelas compartilhadas, porque o filtro por inquilino já garante isolamento e restauração por cliente automaticamente',
          'Um cache compartilhado, pois ele guarda os dados de cada cliente separadamente por padrão',
          'Instância de banco dedicada ao inquilino, com backup e exclusão próprios, mesmo com custo maior',
          'Modelo algum atende, já que multi-inquilino impede restaurar dados de um único cliente'
        ], 'Isolamento forte e operações por cliente favorecem a instância dedicada. Em tabelas compartilhadas, restaurar só um cliente é difícil; o cache não é um modelo de dados do SaaS, e a restauração por cliente é possível com instâncias dedicadas.'),
        fill('q4', 'Complete: em um SaaS multi-inquilino, cada cliente é chamado de ___ (em inglês, tenant).', `Cada cliente do SaaS é um ___`, ['inquilino', 'tenant'], 'Inquilino (tenant) é o cliente que compartilha a aplicação com outros, com dados isolados.'),
        mcq('q5', 'Na simulação, a função sem filtro retornou 3 linhas, incluindo dados da empresa-b. O que isso mostra?', 'b', [
          'Que o SQLite é um banco inseguro por natureza e deve ser trocado por outro em qualquer SaaS',
          'Que esquecer o filtro de inquilino na consulta vaza dados entre clientes',
          'Que os dados da empresa-b são públicos e por isso aparecem para qualquer inquilino',
          'Que a criptografia de transporte falhou, expondo a empresa-b durante a transmissão da consulta'
        ], 'A causa foi a consulta sem o filtro por inquilino, erro de aplicação e não do banco. Os dados de b não são públicos, e a criptografia em trânsito não tem papel na seleção de linhas.'),
        mcq('q6', 'Um inquilino executa tarefas pesadas e os outros passam a ter respostas lentas. Como se chama o problema e qual é uma defesa?', 'a', [
          'Vizinho barulhento; aplicar cotas e limites de taxa por inquilino',
          'Vazamento de isolamento; trocar o modelo para tabelas compartilhadas sem nenhuma cota',
          'Falha de TTL; reduzir o tempo de vida do cache da base inteira de inquilinos ao mesmo tempo',
          'Atraso de replicação; adicionar uma réplica de leitura para cada um dos clientes'
        ], 'O vizinho barulhento consome recursos compartilhados, e cotas ou limites por inquilino contêm o efeito. Não é vazamento de dados, nem TTL, nem atraso de replicação.'),
        mcq('q7', 'Um cliente pede um campo extra e uma regra própria. Qual é a abordagem mais saudável num SaaS multi-inquilino?', 'a', [
          'Oferecer a personalização como configuração por inquilino, mantendo um único código para todos',
          'Criar uma cópia do código só para esse cliente, com as alterações pedidas por ele',
          'Recusar qualquer personalização, porque multi-inquilino não admite diferenças entre clientes',
          'Alterar o código principal para a base inteira de clientes, mesmo que os demais não queiram o campo extra'
        ], 'Configuração por inquilino mantém um só produto e atende diferenças. Cópias de código multiplicam o custo de manutenção, recusar tudo é uma regra inexistente e impor o campo a todos é desnecessário.'),
        fill('q8', 'Complete a cláusula SQL que garante que a consulta traz apenas linhas do inquilino informado.', `SELECT * FROM faturas WHERE ___ = ?`, ['inquilino'], 'Filtrar pela coluna inquilino em toda consulta é o que mantém o isolamento no modelo de tabelas compartilhadas.')
      ]
    },
    {
      id: 'mni-24-integrar-saas-apis-webhooks-e-sso',
      title: 'Integrar SaaS: APIs, webhooks e SSO',
      goal: 'Entender APIs e webhooks de SaaS, verificar assinatura HMAC, tratar a chave de API como segredo e conhecer o SSO.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'APIs de um SaaS',
            'Quase todo SaaS oferece uma API: uma interface para que OUTROS programas leiam e gravem dados nele (por exemplo, criar um cliente no sistema de vendas a partir do seu site). A chamada vai pela internet, com TLS, e se identifica por uma chave de API ou por um token. A API tem limites de taxa e cotas (lição anterior) e pode mudar de versão: leia a documentação do provedor na versão em uso e prepare o seu sistema para respostas de erro. Integrar por API é a forma estável de ligar sistemas; copiar dados à mão ou depender de telas é frágil.'
          ),
          sl(
            'Webhooks: o SaaS chama você',
            'Na API você pergunta: "há novidades?" (consulta periódica, ou polling). No webhook é o contrário: você cadastra uma URL sua e o SaaS envia um pedido HTTP a ela assim que algo acontece (um pagamento aprovado, um chamado aberto). Vantagens: notícia na hora e menos consultas inúteis. Cuidados: sua URL fica exposta à internet, então QUALQUER pessoa pode tentar enviar um falso aviso a ela. E o SaaS reenvia quando você não responde a tempo, então o tratamento deve ser idempotente (como visto em mensageria) e responder rápido com sucesso (código 2xx), deixando o trabalho pesado para uma fila.'
          ),
          sl(
            'Assinatura HMAC: provar a origem',
            'Para provar que o aviso veio mesmo do SaaS e não foi alterado, usa-se uma assinatura HMAC. O SaaS e você compartilham um segredo. O SaaS calcula o HMAC (uma "impressão digital" do conteúdo que só quem tem o segredo consegue gerar) do corpo da mensagem, junto de um carimbo de data e hora, e envia o resultado em um cabeçalho. Ao receber, você recalcula com o seu segredo e compara. Se o corpo mudou, a assinatura não confere. O carimbo permite recusar avisos muito antigos (ataque de repetição). Compare com uma função de tempo constante, e não com ==, para não vazar informação pelo tempo de resposta.'
          ),
          sl(
            'Verificação em Python (executado)',
            'O código usa só a biblioteca padrão. "assinar" gera o HMAC-SHA256 de carimbo + corpo; "verificar" recusa carimbos fora da tolerância (300 segundos) e compara com hmac.compare_digest. O segredo do exemplo é fictício e está escrito no código apenas por ser didático: em produção ele vem de um cofre de segredos, nunca do código. Os tempos são números fixos, então a saída é sempre a mesma.',
            `import hmac, hashlib

SEGREDO = b'segredo-didatico-ficticio-nao-usar'  # em produção: vem de um cofre de segredos

def assinar(corpo: bytes, carimbo: int) -> str:
    mensagem = str(carimbo).encode() + b'.' + corpo
    return hmac.new(SEGREDO, mensagem, hashlib.sha256).hexdigest()

def verificar(corpo: bytes, carimbo: int, assinatura: str, agora: int, tolerancia=300) -> bool:
    if abs(agora - carimbo) > tolerancia:
        return False  # evento antigo demais (repetição)
    esperada = assinar(corpo, carimbo)
    return hmac.compare_digest(esperada, assinatura)  # comparação em tempo constante

corpo = b'{"evento":"pagamento.aprovado","pedido":"pedido-1"}'
carimbo = 1_700_000_000
assinatura = assinar(corpo, carimbo)

print('Legítimo        :', verificar(corpo, carimbo, assinatura, agora=carimbo + 10))
adulterado = b'{"evento":"pagamento.aprovado","pedido":"pedido-2"}'
print('Corpo alterado  :', verificar(adulterado, carimbo, assinatura, agora=carimbo + 10))
print('Repetido tarde  :', verificar(corpo, carimbo, assinatura, agora=carimbo + 3600))
print('Assinatura falsa:', verificar(corpo, carimbo, 'ab' * 32, agora=carimbo + 10))

# --- Saída real (executada na máquina de autoria) ---
# Legítimo        : True
# Corpo alterado  : False
# Repetido tarde  : False
# Assinatura falsa: False`
          ),
          sl(
            'Chave de API é segredo',
            'A chave de API dá poder: quem a tem age como o seu sistema. Regras: guardar em um cofre de segredos ou variável de ambiente injetada (nunca no código nem no repositório, nem em imagens e capturas de tela); dar a cada chave o menor escopo possível (privilégio mínimo); não colocar chave na URL, porque URLs aparecem em registros; girar (rotacionar) periodicamente; e, se vazar, REVOGAR e criar outra imediatamente, além de verificar o uso suspeito. Uma chave por integração facilita revogar uma sem derrubar as demais.'
          ),
          sl(
            'SSO em visão geral',
            'SSO (single sign-on, login único) permite entrar em vários SaaS com uma identidade só, mantida pelo provedor de identidade da organização. O usuário faz login uma vez, com a autenticação multifator da empresa, e o SaaS CONFIA na confirmação recebida, sem guardar outra senha. Existem padrões abertos para isso (como SAML e OpenID Connect, só para você reconhecer os nomes). Benefícios: menos senhas, MFA e políticas centralizados, e desligar um funcionário em um ponto só. Cuidado: confira se o desligamento também remove contas e acessos nos SaaS (provisionamento e desprovisionamento).'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a diferença entre consultar uma API periodicamente e usar um webhook?', 'b', [
          'No webhook você precisa perguntar ao SaaS a cada segundo, enquanto na API o SaaS avisa quando há novidade',
          'No webhook o SaaS envia um aviso à sua URL quando o evento acontece; na consulta, você pergunta de tempos em tempos',
          'Webhook é o nome do cofre onde a chave de API é guardada, e a consulta periódica é o nome do uso da chave',
          'Não há diferença prática, pois ambos exigem que a sua aplicação fique aguardando uma resposta imediata'
        ], 'Webhook é um aviso enviado pelo SaaS ao seu endereço; polling é você perguntando. Dizer que no webhook é você quem pergunta inverte os papéis; webhook não é cofre; e as duas formas funcionam de modo diferente.'),
        mcq('q2', 'Por que é importante verificar a assinatura de um webhook recebido?', 'b', [
          'Porque sem a assinatura o provedor deixa de enviar os avisos seguintes e você perde os eventos futuros',
          'Porque qualquer pessoa pode enviar um pedido falso à sua URL, e a assinatura prova a origem e a integridade',
          'Porque a assinatura criptografa o conteúdo e dispensa o uso de TLS na conexão com o seu servidor',
          'Porque a assinatura reduz o tamanho do corpo da mensagem e acelera o processamento do evento'
        ], 'Sua URL é pública, então é preciso distinguir o SaaS de um impostor e detectar alteração. A assinatura não impede o envio futuro, não substitui TLS e não comprime nada.'),
        mcq('q3', 'Na execução, a verificação do "corpo alterado" retornou False. O que isso significa?', 'c', [
          'O servidor estava fora do ar e não conseguiu verificar nenhuma assinatura naquele momento',
          'O corpo alterado era maior do que o original, e mensagens maiores são rejeitadas pelo receptor',
          'O HMAC recalculado não bate com a assinatura enviada, e a mensagem foi rejeitada',
          'O segredo foi trocado entre as duas verificações e passou a ser diferente para cada mensagem'
        ], 'Qualquer mudança no corpo muda o HMAC, e a comparação falha. Não é queda do servidor, não há regra de tamanho e o segredo permaneceu o mesmo.'),
        fill('q4', 'Complete com a função usada para comparar assinaturas em tempo constante.', `return hmac.___(esperada, assinatura)`, ['compare_digest'], 'hmac.compare_digest compara em tempo constante, evitando vazar informação pela duração da comparação.'),
        mcq('q5', 'Por que o código recusa o evento quando o carimbo está muito distante do horário atual?', 'a', [
          'Para impedir que uma mensagem legítima capturada seja reenviada mais tarde por outra pessoa',
          'Para economizar memória do servidor, já que eventos antigos ocupam espaço na fila de entrada',
          'Porque o relógio do provedor é mais preciso que o do cliente e só aceita mensagens do mesmo segundo',
          'Para trocar automaticamente o segredo compartilhado a cada vez que a tolerância é excedida'
        ], 'Com o carimbo na assinatura e uma tolerância, uma cópia antiga reenviada é recusada (defesa contra repetição). Não se trata de memória, nem de precisão de relógio, nem de troca de segredo.'),
        mcq('q6', 'A chave de API de uma integração foi publicada por engano em um repositório público. Qual é a primeira ação adequada?', 'a', [
          'Revogar a chave e emitir uma nova, e depois verificar se houve uso indevido',
          'Apagar o arquivo do repositório e continuar usando a mesma chave, já que o histórico não é visto por ninguém',
          'Esperar o fim do mês para rotacionar a chave junto da troca periódica já programada',
          'Trocar o nome da chave no código, pois as pessoas só procuram por nomes conhecidos de chaves'
        ], 'Uma chave exposta deve ser considerada comprometida: revogar e substituir. Apagar o arquivo não remove o histórico, esperar deixa a janela aberta e renomear não protege.'),
        mcq('q7', 'Qual é um benefício do SSO para uma organização que usa muitos SaaS?', 'b', [
          'Eliminar a necessidade de qualquer controle de acesso dentro de cada SaaS, pois o login único resolve tudo',
          'Centralizar o login e a autenticação multifator, e permitir desligar o acesso de uma pessoa em um só lugar',
          'Deixar cada SaaS armazenar uma cópia da senha da pessoa, para o caso de o provedor de identidade falhar',
          'Permitir que a organização use a mesma senha compartilhada em cada um dos sistemas'
        ], 'O SSO concentra a identidade e as políticas. Mesmo assim, papéis e permissões continuam existindo em cada SaaS; o SaaS não precisa da senha, e senha compartilhada é o oposto da proposta.'),
        fill('q8', 'Complete: a chave de API deve ser tratada como um ___, guardada em cofre e nunca no código.', `chave de API = ___ (guardar em cofre)`, ['segredo'], 'A chave de API é um segredo: quem a possui age em nome do sistema.')
      ]
    },
    {
      id: 'mni-25-saas-escolha-avaliacao-e-adocao',
      title: 'SaaS: escolha, avaliação e adoção',
      goal: 'Avaliar fornecedores de SaaS, conduzir um piloto, lidar com TI invisível e planejar a adoção.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Começar pela necessidade',
            'Antes de olhar produtos, descreva o problema: quais processos o SaaS vai apoiar, quem vai usar, quais dados vão entrar e quais integrações são indispensáveis. Liste requisitos obrigatórios (sem eles o produto não serve) e desejáveis. Calcule o custo total, e não só a mensalidade: licenças, implantação, treinamento, integração, suporte e o custo de sair depois. Erro comum: escolher pela demonstração mais bonita ou pelo menor preço, sem olhar segurança, privacidade e saída dos dados.'
          ),
          sl(
            'Avaliação de fornecedor: segurança e privacidade',
            'Pergunte e peça respostas por escrito: autenticação multifator e SSO; criptografia em trânsito e em repouso; isolamento entre clientes; registros de auditoria; como são tratados incidentes e em quanto tempo você é avisado; backup e eliminação de dados; onde os dados ficam (localização); quais são os subprocessadores (terceiros que o fornecedor usa para tratar seus dados); papéis na LGPD (você como controlador e o fornecedor como operador, visão geral) e o contrato de tratamento de dados. Relatórios e certificações de segurança são evidências de apoio, mas devem ser lidos quanto ao escopo; não substituem a sua análise nem orientação jurídica.'
          ),
          sl(
            'Matriz de decisão (executada)',
            'Uma forma simples de comparar é a matriz ponderada: cada critério recebe um peso conforme a importância para você, cada fornecedor recebe uma nota por critério e se soma peso x nota. Os pesos e as notas abaixo são fictícios, definidos pela equipe; o resultado só tem sentido se os pesos refletirem as prioridades reais. Veja que segurança e privacidade (peso 5) e saída de dados (peso 4) pesam mais que custo (peso 2). A saída é real.',
            `# Matriz de decisão ponderada (pesos e notas fictícios, de 0 a 5)
pesos = {'seguranca_privacidade': 5, 'integracao': 3, 'saida_de_dados': 4, 'custo': 2, 'usabilidade': 3}
notas = {
    'Fornecedor A': {'seguranca_privacidade': 4, 'integracao': 3, 'saida_de_dados': 2, 'custo': 5, 'usabilidade': 4},
    'Fornecedor B': {'seguranca_privacidade': 5, 'integracao': 4, 'saida_de_dados': 4, 'custo': 3, 'usabilidade': 3},
}
maximo = sum(pesos.values()) * 5
for nome, n in notas.items():
    total = sum(pesos[c] * n[c] for c in pesos)
    print(nome, 'pontos:', total, 'de', maximo, '=', round(100 * total / maximo), '%')

# --- Saída real (executada na máquina de autoria) ---
# Fornecedor A pontos: 59 de 85 = 69 %
# Fornecedor B pontos: 68 de 85 = 80 %`
          ),
          sl(
            'Teste piloto',
            'O piloto é uma adoção pequena e limitada no tempo para aprender antes de se comprometer. Defina: objetivo e critérios de sucesso mensuráveis (por exemplo, reduzir o tempo de uma tarefa), grupo pequeno e representativo, prazo curto, e quais dados entram. Use dados fictícios ou o mínimo necessário (minimização), porque o piloto também trata dados e muitas vezes ainda não tem contrato completo. Teste também o lado ruim: exportar os dados, retirar um usuário, simular um erro. Ao final, decida com base nos critérios, e não no entusiasmo.'
          ),
          sl(
            'TI invisível (shadow IT)',
            'TI invisível (shadow IT) é o uso de serviços, em geral SaaS, contratados por equipes por conta própria (às vezes com cartão pessoal ou da área) sem o conhecimento da área de TI e de segurança. Riscos: dados pessoais e da empresa fora de qualquer controle, ausência de contrato e de contrato de tratamento de dados, contas que continuam ativas depois que a pessoa sai, sem MFA nem SSO e sem backup. Não se resolve só proibindo: ofereça um catálogo de serviços aprovados, um processo de avaliação rápido, descoberta de serviços em uso e conversa para entender a necessidade que levou ao atalho.'
          ),
          sl(
            'Plano de adoção',
            'Contratar não é o fim. Um bom plano de adoção inclui: responsável pelo serviço (dono do produto), configuração segura desde o início (SSO, MFA, papéis com privilégio mínimo, retenção de dados), migração e importação de dados com validação, treinamento curto e prático, comunicação sobre o que muda, indicadores de uso e de valor, e revisão periódica de acessos e de custos. Combine também o plano de saída desde já (veja a lição sobre dados e saída).'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é o objetivo principal de um piloto antes da adoção completa de um SaaS?', 'b', [
          'Substituir o contrato definitivo, de modo que a equipe use o produto sem avaliar segurança ou privacidade',
          'Aprender, com grupo pequeno e critérios de sucesso, se o serviço atende antes de se comprometer',
          'Provar ao fornecedor que a empresa pode pagar mais caro do que os concorrentes',
          'Treinar a empresa inteira ao mesmo tempo, usando dados reais de produção desde o primeiro dia'
        ], 'O piloto reduz o risco: pequeno, curto e com critérios. Ele não substitui contrato nem avaliação de segurança, não serve para provar poder de pagamento e não deve envolver todos com dados reais.'),
        mcq('q2', 'Uma equipe de marketing contratou, por conta própria, uma ferramenta online e subiu a lista de contatos de clientes, sem avisar a TI. Como se chama isso e qual é o risco?', 'd', [
          'Multicloud; o risco é o aumento da latência entre os serviços usados pelo marketing',
          'Piloto controlado; o risco é a lista de contatos ficar pequena demais para o teste',
          'Failover; o risco é a ferramenta trocar de primário e perder a última mudança',
          'TI invisível; dados pessoais ficam fora de controle e sem contrato adequado'
        ], 'Contratar SaaS à margem de TI e segurança é shadow IT, que cria risco de privacidade, de contrato e de acesso. Multicloud, piloto controlado e failover são outros conceitos.'),
        mcq('q3', 'Na matriz da lição, o Fornecedor B obteve 80% e o A, 69%. O que explica a vantagem de B?', 'a', [
          'B teve notas melhores nos critérios de maior peso: segurança e privacidade e saída de dados',
          'B teve nota máxima em cada critério, enquanto A teve nota zero na maioria deles',
          'Os pesos são sempre decididos pelo fornecedor, e o B escolheu pesos que o favorecem na somatória',
          'B é mais barato, e o custo é o critério que mais pesa em qualquer matriz de decisão'
        ], 'Os pesos 5 e 4 em segurança/privacidade e saída de dados amplificam as notas altas de B, apesar da nota menor em custo. B não teve nota máxima em tudo, os pesos são da equipe avaliadora e o custo tinha peso baixo (2).'),
        fill('q4', 'Complete: a adoção pequena e limitada no tempo, usada para testar antes de comprometer-se, chama-se teste ___.', `teste ___ (grupo pequeno, prazo curto)`, ['piloto'], 'O piloto é o teste em pequena escala, com critérios de sucesso.'),
        mcq('q5', 'Que cuidado com os dados é adequado durante um piloto de um SaaS que ainda não tem contrato completo?', 'c', [
          'Importar a base completa de clientes, para que o teste seja o mais realista possível',
          'Liberar acesso total ao teste para a empresa inteira, para que ninguém se sinta excluído',
          'Usar dados fictícios ou o mínimo necessário, aplicando a minimização aos dados do teste',
          'Desativar a autenticação multifator durante o teste, para agilizar o acesso dos participantes'
        ], 'Com contrato incompleto, o melhor é expor poucos dados reais. Importar tudo, liberar acesso amplo e desligar MFA aumentam o risco sem benefício para o aprendizado.'),
        mcq('q6', 'Qual é uma resposta mais eficaz da organização ao problema da TI invisível?', 'a', [
          'Oferecer um catálogo de serviços aprovados e um processo rápido de avaliação, entendendo a necessidade das equipes',
          'Bloquear qualquer uso de aplicativo online e punir quem for identificado, sem oferecer alternativa',
          'Ignorar o assunto até que ocorra um incidente, já que cada equipe sabe o que é melhor para si',
          'Exigir que cada equipe construa o seu próprio software, para eliminar a necessidade de contratar serviços'
        ], 'O catálogo e a avaliação ágil resolvem a causa (necessidade sem caminho fácil). Só proibir empurra o uso para mais longe de TI, ignorar espera o incidente, e construir tudo internamente é inviável.'),
        mcq('q7', 'Qual item faz parte de uma boa avaliação de privacidade de um fornecedor de SaaS?', 'c', [
          'Verificar a cor da marca e o design do site, que indicam a seriedade do fornecedor',
          'Confirmar que o fornecedor possui um certificado, e dispensar a leitura do escopo e do contrato',
          'Saber quais subprocessadores ele usa, onde os dados ficam e se há contrato de tratamento de dados',
          'Perguntar quantos clientes ele tem, pois muitos clientes garantem que a privacidade é respeitada'
        ], 'Subprocessadores, localização e contrato são pontos concretos de privacidade. Design, certificado sem leitura do escopo e número de clientes não comprovam proteção.'),
        fill('q8', 'Complete a parte do código que percorre todos os critérios da matriz.', `total = sum(pesos[c] * n[c] for c in ___)`, ['pesos'], 'O programa soma, para cada critério presente em pesos, o peso multiplicado pela nota.')
      ]
    },
    {
      id: 'mni-55-licenciamento-de-software-na-nuvem',
      title: 'Licenciamento de software na nuvem',
      goal: 'Entender licença por assinatura, por usuário e por núcleo, traga a sua própria licença, o risco de não conformidade e o FinOps de licenças, com um cálculo.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que licenciamento importa',
            'Licença é a permissão contratual de usar um software, com regras sobre quanto, onde e por quem. Na nuvem as regras mudam: máquinas surgem e somem em minutos, e cada uma pode exigir licença. Duas consequências: custo (licenças podem custar mais que a própria máquina) e risco (usar mais do que o contratado é infração do contrato, mesmo sem querer). Esta lição dá o vocabulário; os termos exatos são sempre os do contrato do fornecedor, conforme a documentação na versão em uso, e dúvidas jurídicas pedem orientação especializada.'
          ),
          sl(
            'Assinatura, por usuário e por núcleo',
            'Licença por assinatura é paga periodicamente (mensal ou anual) enquanto você usa; ao parar de pagar, perde o direito. Por usuário (assento): paga-se por pessoa com acesso, típico de SaaS. Por núcleo (core): paga-se pela quantidade de núcleos de processador onde o software roda, típico de software de banco de dados e servidor; dobrar o tamanho da máquina pode dobrar a licença. Há ainda licença por capacidade ou por consumo. Exemplo: 50 usuários a 12 por mês dão 600 mensais; 8 núcleos a 40 por núcleo dão 320.'
          ),
          sl(
            'Traga a sua própria licença',
            'BYOL (bring your own license, traga a sua própria licença) significa usar na nuvem uma licença que a organização já comprou, em vez de pagar uma licença embutida no preço da máquina. Pode economizar, mas só se o contrato do fornecedor permitir o uso em nuvem e naquele tipo de ambiente; as regras de contagem de núcleos virtuais costumam ser diferentes das de servidores físicos. Alternativa: licença incluída (paga por hora junto com a máquina), mais simples e flexível, porém possivelmente mais cara em uso contínuo.'
          ),
          sl(
            'Não conformidade e FinOps de licenças',
            'Não conformidade de licença é usar mais licenças do que se tem direito: o fornecedor pode auditar e cobrar a diferença, mais encargos. Em nuvem isso acontece quando alguém cria máquinas novas sem avisar quem cuida de contratos. O oposto também ocorre: shelfware, licença paga e sem uso (assentos de quem saiu da empresa). FinOps de licenças é inventariar o que se tem e o que se usa, tirar assentos inativos, escolher o modelo mais barato para o padrão de uso e revisar antes de cada renovação. Para custos em geral, lembre-se das lições de FinOps e de modelos de compra.'
          ),
          sl(
            'Cálculo: assentos ociosos e núcleos acima do direito',
            'Valores em unidades fictícias, cálculo simples em Python puro: o conceito é o mesmo, contratos reais têm mais regras. Linha a linha: a lista de usuários traz os dias desde o último acesso; inativos são os que não entram há mais de 90 dias; compara-se o custo de 10 assentos pagos com o de assentos realmente em uso. Na segunda parte, soma-se os núcleos das máquinas implantadas e compara-se com os 16 núcleos que a organização tem direito de usar.',
            `# Licencas ficticias
usuarios = [("ana", 5), ("bruno", 120), ("carla", 3), ("davi", 200), ("elisa", 10), ("fabio", 1)]
preco_assinatura = 12.0
assentos_pagos = 10
inativos = [n for n, dias in usuarios if dias > 90]
ativos = len(usuarios) - len(inativos)
print("assentos pagos:", assentos_pagos, "| usuarios ativos:", ativos, "| inativos:", inativos)
print(f"assinatura mensal: {assentos_pagos * preco_assinatura:.1f}")
ajustado = ativos * preco_assinatura
print(f"assinatura ajustada ({ativos} assentos): {ajustado:.1f} | economia: {assentos_pagos * preco_assinatura - ajustado:.1f}")

# Licenca por nucleo (traga a sua licenca): inventario x direitos
direitos_nucleos = 16
vms = {"vm-app": 4, "vm-banco": 8, "vm-relatorios": 8}
implantados = sum(vms.values())
print("nucleos licenciados:", direitos_nucleos, "| implantados:", implantados)
if implantados > direitos_nucleos:
    falta = implantados - direitos_nucleos
    print("RISCO: faltam", falta, "licencas de nucleo; custo para regularizar:", falta * 40.0)
else:
    print("em conformidade")

# Saída real desta execução:
# assentos pagos: 10 | usuarios ativos: 4 | inativos: ['bruno', 'davi']
# assinatura mensal: 120.0
# assinatura ajustada (4 assentos): 48.0 | economia: 72.0
# nucleos licenciados: 16 | implantados: 20
# RISCO: faltam 4 licencas de nucleo; custo para regularizar: 160.0`
          ),
          sl(
            'Lendo o resultado',
            'Dos 10 assentos pagos, só 4 têm uso, e 2 pessoas estão inativas: pagar 120.0 em vez de 48.0 desperdiça 72.0 por mês (os outros 4 assentos pagos nem têm usuário). Já na parte por núcleo, a organização tem direito a 16 núcleos mas implantou 20: faltam 4, e regularizar custaria 160.0 nesta conta fictícia, além do risco contratual. Moral: um problema é pagar demais, o outro é pagar de menos; os dois se resolvem com inventário recorrente.'
          ),
          sl(
            'Erros comuns e cuidados',
            'Esquecer que o escalonamento automático cria máquinas que consomem licença; assumir que a licença local vale automaticamente em nuvem; deixar contas de pessoas desligadas ativas (também é risco de segurança); não registrar quem é o dono do contrato; e renovar no automático sem revisar. Boas práticas: inventário de software, etiquetas (tags) por aplicação, revisão de acessos periódica, dono para cada contrato e envolvimento do jurídico antes de assinar ou migrar. Nesta lição não há valores reais: consulte sempre o fornecedor.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma empresa paga por uma licença por núcleo e dobra o tamanho da máquina virtual para ganhar desempenho. O que acontece com a licença?', 'c', [
          'Fica igual, pois o preço de licença não depende do tamanho da máquina',
          'Cai pela metade, já que a máquina maior executa mais rápido',
          'Pode dobrar, porque a cobrança acompanha a quantidade de núcleos',
          'Passa a ser cobrada por usuário automaticamente'
        ], 'Na licença por núcleo, mais núcleos significam mais licença. O modelo não troca sozinho para usuário e a velocidade não reduz a contagem.'),
        mcq('q2', 'O que significa BYOL?', 'b', [
          'Receber do provedor uma licença gratuita, sem prazo de validade',
          'Usar na nuvem uma licença já comprada, se o contrato do fornecedor permitir',
          'Dividir uma licença entre várias empresas para reduzir custos, sem aviso ao fornecedor',
          'Substituir a licença por um contrato de suporte técnico'
        ], 'BYOL é levar a licença própria, desde que o contrato permita nuvem. Não é gratuidade, nem compartilhamento irregular, nem suporte.'),
        mcq('q3', 'Qual situação é um exemplo de risco de não conformidade de licença?', 'a', [
          'Implantar mais máquinas com licença por núcleo do que o contratado',
          'Pagar por assentos de SaaS que ninguém usa, o que é desperdício de custo',
          'Escolher licença incluída no preço por hora em vez de comprar uma própria',
          'Revisar o inventário antes da renovação do contrato'
        ], 'Usar além do direito contratado é não conformidade. Pagar por assento ocioso é desperdício (shelfware), não infração; as outras opções são boas práticas ou escolhas válidas.'),
        fill('q4', 'Complete com o nome da licença paga por pessoa com acesso ao software.', `# 50 pessoas x 12 por mes
# licenca por ___ (assento)`, ['usuário', 'usuario', 'assento'], 'Licença por usuário (assento) cobra por pessoa com acesso.'),
        mcq('q5', 'Na saída do cálculo, havia 10 assentos pagos e 4 em uso, com economia de 72.0. Qual medida gerou essa economia?', 'd', [
          'Trocar o fornecedor por outro, sem comparar condições',
          'Cancelar a assinatura e deixar os usuários sem acesso',
          'Aumentar o número de núcleos licenciados',
          'Ajustar a assinatura aos assentos realmente usados'
        ], 'A economia veio de contratar só o necessário: 4 x 12 = 48 contra 120. As outras ações não aparecem no cálculo.'),
        mcq('q6', 'No cálculo por núcleo, a organização tinha direito a 16 e implantou 20. O que está correto?', 'c', [
          'Sobram 4 licenças, que podem ser vendidas a terceiros',
          'Está em conformidade, pois a nuvem não conta núcleos virtuais',
          'Faltam 4 licenças de núcleo; há risco contratual',
          'O problema é de desempenho, não de licença'
        ], 'Implantado maior que o direito indica falta de licença e risco. Não há sobra e a conformidade depende do contrato, não da nuvem ignorar a contagem.'),
        mcq('q7', 'Por que o escalonamento automático exige atenção ao licenciamento?', 'b', [
          'Ele cancela automaticamente as licenças por usuário',
          'Novas máquinas criadas pela escala podem consumir licenças além do contratado',
          'Ele torna toda licença por núcleo gratuita nos picos',
          'Ele só funciona com software sem nenhuma licença'
        ], 'Cada instância criada pode exigir licença. A escala não cancela licenças, não as torna gratuitas e funciona com software licenciado.'),
        fill('q8', 'Complete com o termo para a licença paga e sem uso (por exemplo, assentos de quem saiu da empresa).', `# licenca paga e sem uso, desperdicio de dinheiro:
# ___ (do ingles, prateleira)`, ['shelfware'], 'Shelfware é a licença paga que ninguém usa.')
      ]
    },
    {
      id: 'mni-56-marketplaces-revendedores-e-contratacao',
      title: 'Marketplaces, revendedores e contratação',
      goal: 'Entender o mercado de aplicativos de nuvem, o papel de revendedores e integradores, contratos por consumo e por compromisso, faturamento consolidado e os riscos (suporte, responsabilidade, saída).',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Marketplace de nuvem',
            'Marketplace é uma loja dentro do provedor de nuvem onde fornecedores independentes oferecem software, imagens de máquina e serviços prontos. Vantagens: compra e implantação rápidas, cobrança pela própria fatura do provedor e, às vezes, descontos acumulados no contrato com o provedor. Cuidados: o fornecedor do produto não é o provedor, cada item tem seus próprios termos, preço e suporte, e o produto pode ter falhas de segurança como qualquer software. Antes de usar, leia termos, escopo de suporte e onde os dados ficam.'
          ),
          sl(
            'Revendedores e integradores',
            'Revendedor vende serviços de nuvem de um provedor em nome próprio, geralmente com condições comerciais, faturamento local e suporte. Integrador (ou parceiro) projeta, configura e liga sistemas: migra aplicações, monta a rede e a segurança, treina equipes. Vantagens: experiência, apoio em contratos e suporte em português. Riscos: camada extra no suporte (para quem você abre o chamado?), acesso do parceiro ao seu ambiente (exija privilégio mínimo, contas nominais e registros de auditoria) e dependência de um fornecedor específico.'
          ),
          sl(
            'Contratos por consumo e por compromisso',
            'Por consumo (sob demanda): sem mínimo, paga-se o que usar ao preço de tabela. Por compromisso: a organização promete gastar um valor mínimo por período e recebe desconto; se usar menos que o prometido, em geral paga a diferença. Compromisso funciona para uso estável e previsível, e é arriscado quando a previsão é fraca. Também existem créditos pré-pagos e contratos corporativos negociados. Sempre confira: o que acontece com a sobra, prazo de renovação, forma de cancelamento e reajustes (consulte o contrato real; aqui só há valores fictícios).'
          ),
          sl(
            'Faturamento consolidado e riscos',
            'Faturamento consolidado reúne em uma única fatura várias contas, equipes ou fornecedores, facilitando pagamento e controle; ainda assim é preciso etiquetar e dividir os custos por centro de custo (lição de FinOps). Riscos de contratação: suporte (quem responde por um problema do produto de terceiro?), responsabilidade (limites de responsabilidade previstos em contrato e no modelo de responsabilidade compartilhada), proteção de dados (o fornecedor é operador? há subprocessadores? veja a lição de LGPD e nuvem) e saída (como exportar dados e o que acontece ao cancelar, lição sobre dependência de fornecedor).'
          ),
          sl(
            'Simulação: consumo versus compromisso, e fatura consolidada',
            'Valores fictícios, simulação didática em Python puro: contratos reais têm mais cláusulas. Linha a linha: uso lista o consumo mensal a preço de tabela; com compromisso a organização promete gastar 1000 por mês e recebe 15% de desconto; cada mês o cobrado é o maior entre o consumo com desconto e o compromisso mínimo. Depois, três linhas de fatura de dois fornecedores são somadas por fornecedor em um dicionário, para mostrar o conceito de fatura consolidada.',
            `uso = [700, 900, 1100, 1300, 800, 1000]   # consumo mensal a preco de tabela (unidades de custo)
compromisso = 1000.0                       # valor minimo mensal comprometido
desconto = 0.15

total_demanda = 0.0
total_compromisso = 0.0
for mes, u in enumerate(uso, start=1):
    com_desc = u * (1 - desconto)
    cobrado = max(com_desc, compromisso)
    total_demanda += u
    total_compromisso += cobrado
    print(f"mes {mes}: uso={u} sob demanda={u:.1f} com compromisso={cobrado:.1f}")
print(f"total sob demanda: {total_demanda:.1f}")
print(f"total com compromisso: {total_compromisso:.1f}")

fatura = [("revendedor-a", "armazenamento", 320.0), ("fornecedor-b", "aplicativo", 540.0), ("fornecedor-b", "suporte", 90.0)]
por_fornecedor = {}
for forn, item, valor in fatura:
    por_fornecedor[forn] = por_fornecedor.get(forn, 0) + valor
print(por_fornecedor, "total:", sum(por_fornecedor.values()))

# Saída real desta execução:
# mes 1: uso=700 sob demanda=700.0 com compromisso=1000.0
# mes 2: uso=900 sob demanda=900.0 com compromisso=1000.0
# mes 3: uso=1100 sob demanda=1100.0 com compromisso=1000.0
# mes 4: uso=1300 sob demanda=1300.0 com compromisso=1105.0
# mes 5: uso=800 sob demanda=800.0 com compromisso=1000.0
# mes 6: uso=1000 sob demanda=1000.0 com compromisso=1000.0
# total sob demanda: 5800.0
# total com compromisso: 6105.0
# {'revendedor-a': 320.0, 'fornecedor-b': 630.0} total: 950.0`
          ),
          sl(
            'Lendo o resultado',
            'O consumo variou entre 700 e 1300 e o total sob demanda foi 5800.0; com compromisso o total foi 6105.0, mais caro, porque em cinco dos seis meses (1, 2, 3, 5 e 6) o consumo com desconto ficou abaixo do mínimo e pagou-se 1000.0, anulando a economia do desconto. Só no mês 4 o uso (1300 x 0.85 = 1105) ultrapassou o mínimo. Lição: com uso oscilante, compromisso alto sai caro; com uso estável acima do mínimo, o desconto compensa. Na fatura consolidada, a conta final (950.0) soma fornecedores diferentes, mas cada um tem suas regras.'
          ),
          sl(
            'Erros comuns',
            'Assinar compromisso grande sem histórico de uso; confundir quem é o suporte (provedor, fornecedor ou revendedor); dar ao parceiro acesso administrativo permanente e sem registro; não ler termos de produtos do marketplace; esquecer a renovação automática; e não planejar a saída. Antes de contratar, peça ao menos: escopo do suporte e prazos, papéis de proteção de dados, política de retenção e eliminação, e forma de exportação. Isto não substitui orientação jurídica, e os valores desta lição são fictícios.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma organização contrata, pelo marketplace do provedor, um software de um fornecedor independente. Quem define os termos e o suporte desse produto?', 'a', [
          'O fornecedor do produto, com termos próprios que precisam ser lidos',
          'O provedor de nuvem, em substituição aos termos do fornecedor',
          'O revendedor local, mesmo que não tenha participado da venda',
          'Ninguém, pois produtos de marketplace não têm termos'
        ], 'Produtos de terceiros têm termos e suporte próprios, mesmo comprados pela loja do provedor. Não há substituição automática e termos existem.'),
        mcq('q2', 'Qual é um risco típico ao dar a um integrador acesso ao ambiente de nuvem?', 'd', [
          'O integrador passa a ser dono dos dados, por força do contrato padrão',
          'O ambiente deixa de ter criptografia em repouso',
          'A nuvem proíbe acessos de terceiros em qualquer hipótese',
          'Acesso amplo e permanente, sem registros, que amplia a exposição'
        ], 'O mitigador é privilégio mínimo, contas nominais e auditoria. O integrador não vira dono dos dados por padrão, e a nuvem permite acessos delegados controlados.'),
        mcq('q3', 'O que caracteriza um contrato por compromisso?', 'a', [
          'Promete-se um gasto mínimo por período em troca de desconto',
          'Paga-se só o que usar, sem mínimo e sem desconto',
          'O fornecedor se compromete a nunca reajustar o preço, independentemente do contrato',
          'O cliente pode cancelar a qualquer momento sem regras'
        ], 'Compromisso troca flexibilidade por desconto, com mínimo a pagar. Consumo puro é a opção sem mínimo; congelamento de preço e cancelamento livre não são inerentes.'),
        fill('q4', 'Complete com o nome do modelo de contratação em que se paga somente o que usar, sem mínimo.', `# sem minimo, ao preco de tabela:
# contrato por ___`, ['consumo', 'uso', 'demanda'], 'No contrato por consumo, não há mínimo: paga-se pelo uso.'),
        mcq('q5', 'Na simulação, o total sob demanda foi 5800.0 e o total com compromisso 6105.0. Por que o compromisso saiu mais caro?', 'c', [
          'O desconto de 15% foi cobrado como taxa extra sobre o consumo',
          'A simulação soma o compromisso duas vezes no mês 4',
          'Em cinco meses o consumo com desconto ficou abaixo do mínimo',
          'O desconto só vale a partir do sétimo mês de contrato'
        ], 'Nos meses de 700, 900, 1100, 800 e 1000 o consumo com desconto não chega a 1000, e a diferença até o mínimo é paga. O desconto reduz o preço, não vira taxa.'),
        mcq('q6', 'O que o faturamento consolidado resolve?', 'd', [
          'Eliminar a necessidade de etiquetas e de dividir custos por equipe',
          'Garantir que os fornecedores tenham as mesmas regras de suporte',
          'Substituir o contrato de cada fornecedor por um contrato único com o provedor',
          'Reunir várias contas ou fornecedores em uma única fatura'
        ], 'Consolidar facilita o pagamento, mas não dispensa dividir custos nem unifica contratos e suporte.'),
        mcq('q7', 'Uma organização prevê crescimento incerto e quer contratar compromisso alto por três anos. Qual cuidado é mais adequado?', 'b', [
          'Comprometer o máximo possível para obter o maior desconto',
          'Avaliar o histórico de uso e comprometer a parte estável da demanda',
          'Evitar ler as condições de renovação, por serem padronizadas',
          'Contratar com um revendedor e dispensar o contrato por escrito'
        ], 'Compromisso deve cobrir a base estável; o restante fica sob demanda. Comprometer o máximo e ignorar as condições aumenta risco; contrato escrito é indispensável.'),
        fill('q8', 'Complete com o nome do parceiro que projeta, configura e liga sistemas, e migra aplicações.', `# parceiro que projeta e liga sistemas, migra aplicacoes:
# ___ de sistemas`, ['integrador'], 'Integrador é o parceiro que projeta e liga sistemas.')
      ]
    },
    {
      id: 'mni-26-dados-em-saas-exportacao-e-saida',
      title: 'Dados em SaaS: exportação e plano de saída',
      goal: 'Entender portabilidade, formatos abertos, exportação, plano de saída e o destino dos dados ao encerrar o serviço.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Seus dados, sua responsabilidade',
            'Em um SaaS os dados ficam no ambiente do fornecedor, mas continuam sendo da sua organização (ou das pessoas a quem se referem). Portabilidade é a capacidade de levar seus dados para fora e usá-los em outro lugar. Sem ela, você fica preso ao fornecedor (lock-in). Quando há dados pessoais, a LGPD também prevê direitos dos titulares (o que inclui a portabilidade, nos termos da regulamentação); em visão geral e sem substituir orientação jurídica, o seu fornecedor precisa permitir que você atenda a esses pedidos.'
          ),
          sl(
            'Formatos abertos',
            'Formato aberto é um formato documentado publicamente e que qualquer programa pode ler, como CSV (tabela em texto, valores separados por vírgula), JSON (dados estruturados em texto) ou SQL. Formato proprietário só abre no software do fornecedor. Vale conferir também o que a exportação inclui: só as tabelas principais, ou também anexos, histórico de alterações, comentários e relações entre registros? Exportar apenas "uma planilha dos clientes" pode perder metade da informação. Erro comum: descobrir isso só no dia em que precisa sair.'
          ),
          sl(
            'Exportando: JSON e CSV (executado)',
            'O código usa dados fictícios para gerar a exportação em JSON e em CSV e, em seguida, VERIFICA a exportação: reimporta os arquivos e compara com o original (contagem de linhas e conteúdo). Exportar sem verificar é fé, não prova. A saída abaixo é real. Exemplo de ideia em Python puro; o serviço real exporta por tela, por API ou por pedido ao suporte, conforme a documentação do provedor.',
            `import csv, io, json

clientes = [
    {'id': 1, 'nome': 'Cliente Fictício Um', 'email': 'cliente1@example.com', 'plano': 'basico'},
    {'id': 2, 'nome': 'Cliente Fictício Dois', 'email': 'cliente2@example.com', 'plano': 'premium'},
]

texto_json = json.dumps(clientes, ensure_ascii=False, indent=2)
print('--- JSON ---')
print(texto_json)

saida = io.StringIO()
escritor = csv.DictWriter(saida, fieldnames=['id', 'nome', 'email', 'plano'], lineterminator='\\n')
escritor.writeheader()
escritor.writerows(clientes)
print('--- CSV ---')
print(saida.getvalue())

# Verificação da exportação: reimportar e comparar
de_volta = json.loads(texto_json)
print('JSON reimportado igual ao original?', de_volta == clientes)
linhas = list(csv.DictReader(io.StringIO(saida.getvalue())))
print('Linhas no CSV:', len(linhas), '| mesmos e-mails?', [l['email'] for l in linhas] == [c['email'] for c in clientes])

# --- Saída real (executada na máquina de autoria) ---
# --- JSON ---
# [
#   {
#     "id": 1,
#     "nome": "Cliente Fictício Um",
#     "email": "cliente1@example.com",
#     "plano": "basico"
#   },
#   {
#     "id": 2,
#     "nome": "Cliente Fictício Dois",
#     "email": "cliente2@example.com",
#     "plano": "premium"
#   }
# ]
# --- CSV ---
# id,nome,email,plano
# 1,Cliente Fictício Um,cliente1@example.com,basico
# 2,Cliente Fictício Dois,cliente2@example.com,premium
#
# JSON reimportado igual ao original? True
# Linhas no CSV: 2 | mesmos e-mails? True`
          ),
          sl(
            'Plano de saída',
            'O plano de saída responde, ANTES de contratar: como retiramos tudo, em quanto tempo e a que custo? Itens: inventário dos dados e anexos; formato e frequência de exportação (testada periodicamente, não só no fim); cláusulas contratuais sobre prazo para devolver os dados, formato e eventual ajuda do fornecedor; uma cópia independente guardada por você; período de funcionamento em paralelo com o novo sistema; e quem decide e executa. Planejar a saída não significa desconfiar: significa ter escolha.'
          ),
          sl(
            'O que acontece ao encerrar',
            'Leia o contrato e os termos de serviço: por quanto tempo os dados continuam disponíveis depois do cancelamento, quando são apagados, se os backups do fornecedor também são apagados e em quanto tempo, e se terceiros (subprocessadores) também apagam. Peça confirmação escrita da eliminação. Há dados que a lei exige guardar por um prazo; a regra é guardar só o que a finalidade e a obrigação justificam. Ao retirar dados do SaaS, exporte ANTES de cancelar, pois depois o acesso pode cessar.'
          ),
          sl(
            'O arquivo exportado também precisa de proteção',
            'A exportação cria uma cópia nova dos dados, com dados pessoais, fora das proteções do SaaS. Guarde em local com acesso restrito, criptografado, com registro de quem acessa, sem deixar cópias soltas no computador, em e-mail ou em pastas compartilhadas, e APAGUE quando a finalidade terminar. Verifique a integridade (contagens e, quando possível, um resumo criptográfico, ou hash, do arquivo) e documente o que foi exportado, quando e por quem.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que significa portabilidade de dados em um SaaS?', 'b', [
          'Poder usar o aplicativo do SaaS em qualquer aparelho, como celular, tablet e computador',
          'Poder retirar os dados do serviço em formato utilizável e levá-los para outro lugar',
          'Poder copiar o código-fonte do SaaS para instalar o produto no próprio servidor da empresa',
          'Poder transferir a responsabilidade legal pelos dados para o fornecedor, que passa a ser o único dono deles'
        ], 'Portabilidade trata de levar os dados. Usar em vários aparelhos é compatibilidade, o código-fonte não faz parte do contrato de SaaS e a responsabilidade pelos dados não migra por completo para o fornecedor.'),
        mcq('q2', 'Qual formato de exportação favorece mais a troca de fornecedor?', 'd', [
          'Um arquivo em formato proprietário que só abre no próprio software do fornecedor',
          'Capturas de tela das telas do sistema, salvas como imagens',
          'Um arquivo protegido por uma senha que só o fornecedor conhece',
          'CSV ou JSON, que são formatos abertos e documentados'
        ], 'Formatos abertos podem ser lidos por muitos programas. O formato proprietário, as capturas de tela e a senha do fornecedor mantêm você preso.'),
        mcq('q3', 'Na execução, "JSON reimportado igual ao original? True" aparece depois da exportação. Qual é o valor dessa verificação?', 'a', [
          'Confirma que a exportação preservou o conteúdo, em vez de supor que ela deu certo',
          'Prova que o fornecedor do SaaS cumpre a LGPD e a legislação de qualquer outro país',
          'Garante que os dados exportados estão criptografados e seguros contra acessos indevidos',
          'Mostra que o arquivo CSV é mais leve do que o arquivo JSON equivalente em qualquer caso'
        ], 'Reimportar e comparar valida a integridade da exportação. A comparação não avalia conformidade legal, não implica criptografia e não mede o tamanho dos arquivos.'),
        fill('q4', 'Complete: formato de texto em que os valores de cada linha são separados por vírgula.', `formato aberto de tabela em texto: ___`, ['csv'], 'CSV (comma-separated values) é o formato de tabela em texto com valores separados por vírgula.'),
        mcq('q5', 'Quando um plano de saída deve ser pensado?', 'c', [
          'No dia em que o contrato for cancelado, quando o prazo de retirada já estiver correndo',
          'Depois de uma falha grave do fornecedor, para decidir se vale a pena sair',
          'Antes de contratar o SaaS, e depois testado periodicamente com uma exportação real',
          'Não precisa ser pensado, porque planejar a saída indica falta de confiança no fornecedor e prejudica a relação'
        ], 'A escolha de sair só é real se o plano existe e foi testado antes. Esperar o cancelamento ou uma falha deixa pouco tempo, e planejar não é desconfiança, é gestão de risco.'),
        mcq('q6', 'Qual pergunta é essencial sobre o encerramento do contrato de um SaaS?', 'a', [
          'Em quanto tempo os dados e os backups do fornecedor são apagados, e se há confirmação escrita',
          'Qual é a cor do logotipo que aparecerá na mensagem final de despedida do serviço',
          'Se o fornecedor pode guardar os dados por prazo indeterminado, para o caso de você voltar um dia',
          'Se o SaaS vai continuar enviando cobranças mesmo após o cancelamento, por precaução'
        ], 'Prazo de eliminação (inclusive em backups) e confirmação são pontos de privacidade e controle. O logotipo é irrelevante, a retenção indefinida contraria a minimização e a cobrança após cancelar é um problema, não um objetivo.'),
        mcq('q7', 'Depois de exportar dados de clientes, uma pessoa deixou o arquivo CSV na área de trabalho e o enviou por e-mail a um colega. Qual é o problema?', 'a', [
          'A exportação cria uma cópia de dados pessoais fora das proteções do SaaS, e ela foi espalhada sem controle',
          'Risco algum, porque dados exportados deixam de ser dados pessoais assim que saem do SaaS',
          'O problema é só o tamanho do arquivo, que pode exceder o limite de anexos do e-mail',
          'O problema é o formato CSV, que é inseguro por natureza, e deveria ter sido usado o formato proprietário'
        ], 'Cópias soltas ampliam o risco de vazamento e dificultam a eliminação. Dados continuam pessoais depois de exportados, o tamanho do anexo é secundário e o formato não é a causa do risco.'),
        fill('q8', 'Complete a comparação que verifica se os dados reimportados são iguais aos originais.', `de_volta == ___`, ['clientes'], 'A comparação confere o conteúdo reimportado com a lista original de clientes.')
      ]
    },
    {
      id: 'mni-57-desktops-virtuais-e-trabalho-remoto',
      title: 'Desktops virtuais e trabalho remoto',
      goal: 'Entender desktop como serviço, VDI, acesso remoto seguro, dados que não saem do ambiente, latência e custo por usuário, com um cálculo.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Desktop como serviço',
            'Um desktop virtual é um computador de trabalho (sistema, programas e arquivos) que roda em um servidor na nuvem ou no datacenter, e a pessoa o usa pela tela, teclado e mouse remotos, a partir de qualquer dispositivo. VDI (virtual desktop infrastructure) é a tecnologia que cria esses desktops; DaaS (desktop como serviço) é quando um provedor opera isso para você. Por que usar? Trabalho remoto, equipes temporárias, aplicações que precisam ficar perto dos dados e controle central de atualização e segurança. O dispositivo da pessoa funciona só como janela.'
          ),
          sl(
            'Dados que não saem do ambiente',
            'A maior vantagem de segurança: arquivos e programas ficam no ambiente central; só a imagem da tela viaja até o usuário. Se um notebook for perdido ou roubado, não há arquivos corporativos nele. Políticas podem bloquear copiar e colar, impressão local e transferência de arquivos, reduzindo o vazamento. Mas há limites: fotografar a tela não é impedido pela tecnologia, e configurações permissivas anulam o benefício. Dados pessoais acessados remotamente continuam sob as regras de proteção de dados (finalidade, minimização, acesso mínimo).'
          ),
          sl(
            'Acesso remoto seguro',
            'Acesso remoto seguro combina: autenticação multifator (senha mais outro fator), identidade centralizada, conexão criptografada, privilégio mínimo, verificação da saúde do dispositivo (atualizado, com proteção ativa) e registros de acesso sem dados pessoais desnecessários. Exposição direta de portas de acesso remoto à internet é uma causa comum de incidentes: prefira um gateway ou uma rede privada. Contas compartilhadas, sem multifator, são um erro típico: se alguém descobrir a senha, tem acesso a um ambiente inteiro.'
          ),
          sl(
            'Latência, desempenho e custo por usuário',
            'Latência é o tempo de ida e volta (RTT) entre usuário e desktop, medido em milissegundos; quanto maior, mais atraso ao digitar e mover o mouse. Por isso o desktop deve ficar numa região próxima dos usuários (lições de regiões e de desempenho). Largura de banda e a carga de gráficos também pesam. Custo: pode-se pagar por usuário (desktop dedicado) ou por sessão simultânea (um conjunto compartilhado, em que as pessoas se revezam). Se nem todos trabalham ao mesmo tempo, o conjunto compartilhado tende a custar menos.'
          ),
          sl(
            'Cálculo: dedicado versus conjunto e faixas de latência',
            'Valores fictícios e limites escolhidos só para ilustrar, em Python puro. Linha a linha: são 100 usuários, mas no máximo 60 conectados ao mesmo tempo; um desktop dedicado custa 30 por usuário ao mês e uma sessão simultânea em conjunto custa 45. A função qualidade classifica o tempo de ida e volta em boa (até 60 ms), aceitável (até 150 ms) e ruim; esses limites variam por aplicação e por pessoa.',
            `usuarios = 100
pico_simultaneo = 60
preco_desktop_dedicado = 30.0     # por usuario ao mes
preco_sessao_simultanea = 45.0    # por sessao simultanea ao mes (pool)
print(f"dedicado: {usuarios * preco_desktop_dedicado:.1f}")
print(f"pool: {pico_simultaneo * preco_sessao_simultanea:.1f}")

def qualidade(rtt_ms):
    if rtt_ms <= 60:
        return "boa"
    if rtt_ms <= 150:
        return "aceitavel"
    return "ruim"

for local, rtt in [("mesma regiao", 25), ("outro estado", 90), ("outro continente", 220)]:
    print(local, rtt, "ms ->", qualidade(rtt))

# Saída real desta execução:
# dedicado: 3000.0
# pool: 2700.0
# mesma regiao 25 ms -> boa
# outro estado 90 ms -> aceitavel
# outro continente 220 ms -> ruim`
          ),
          sl(
            'Lendo o resultado',
            'O desktop dedicado custa 3000.0 e o conjunto compartilhado 2700.0: mesmo com sessão mais cara (45 contra 30), pagar só pelo pico de 60 usuários compensa. Se o pico fosse 80, o conjunto custaria 3600.0 e o dedicado seria melhor: a decisão depende do pico real. Sobre latência, 25 ms (mesma região) é boa, 90 ms é aceitável para trabalho de escritório, e 220 ms (outro continente) é ruim para digitar ou editar. Escolher a região perto dos usuários melhora a experiência sem custo extra de licença.'
          ),
          sl(
            'Erros comuns',
            'Escolher a região só pelo preço, longe dos usuários; deixar o acesso remoto aberto à internet sem multifator; não aplicar atualizações às imagens dos desktops; manter desktops ligados fora do horário; dimensionar pelo total de usuários e não pelo pico; esquecer a licença do sistema e dos programas (lição de licenciamento) e permitir cópia livre de arquivos para o dispositivo pessoal. Teste com um grupo piloto antes de migrar todos.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um notebook com acesso a um desktop virtual é perdido. Por que o risco de vazamento de arquivos tende a ser menor?', 'a', [
          'Só a imagem da tela chega ao dispositivo; os arquivos ficam no ambiente central',
          'O notebook apaga os arquivos sozinho ao ficar sem energia',
          'O desktop virtual cifra o disco do notebook sem qualquer configuração',
          'O provedor monitora a localização do notebook por padrão'
        ], 'Os dados permanecem no ambiente central. Não há apagamento por falta de energia, nem criptografia automática do disco local, nem rastreamento padrão.'),
        mcq('q2', 'Qual medida torna o acesso remoto mais seguro?', 'd', [
          'Compartilhar uma conta administrativa entre toda a equipe',
          'Expor a porta de acesso remoto diretamente à internet',
          'Desativar os registros de acesso para economizar espaço',
          'Exigir multifator e contas individuais'
        ], 'Multifator, contas nominais e criptografia reduzem risco. Conta compartilhada, porta aberta e falta de registros aumentam a exposição.'),
        mcq('q3', 'Os usuários reclamam de atraso ao digitar no desktop virtual. A região do desktop está em outro continente. Qual ação é mais indicada?', 'c', [
          'Aumentar o número de licenças do pacote de escritório',
          'Reduzir a quantidade de usuários cadastrados',
          'Mover o desktop para uma região próxima dos usuários',
          'Desligar o multifator para a conexão ser mais rápida'
        ], 'A latência depende da distância e a solução é a proximidade. Licenças, número de usuários cadastrados e multifator não são a causa do atraso.'),
        fill('q4', 'Complete com o nome do tempo de ida e volta, medido em milissegundos, entre o usuário e o desktop.', `# tempo de ida e volta entre usuario e desktop
# chamado de ___ (em ms)`, ['latência', 'latencia', 'rtt'], 'Latência (RTT) é o tempo de ida e volta; quanto menor, melhor a experiência.'),
        mcq('q5', 'Na simulação, o conjunto compartilhado (60 sessões x 45) saiu a 2700.0 contra 3000.0 do dedicado. Qual a razão?', 'b', [
          'A sessão compartilhada custa menos por unidade que o desktop dedicado',
          'Paga-se pelo pico de usuários simultâneos, não pelo total cadastrado',
          'O dedicado tem multa por usuário inativo',
          'O conjunto dispensa a licença do sistema operacional'
        ], 'O número de sessões simultâneas (60) é menor que o de usuários (100); sessão compartilhada na verdade é mais cara por unidade (45 contra 30). Multa e dispensa de licença não aparecem.'),
        mcq('q6', 'Se o pico de usuários simultâneos subir para 80, qual cenário passa a custar menos, com os preços da simulação?', 'd', [
          'O conjunto, com 3600.0 contra 4000.0 do dedicado',
          'Ambos custam o mesmo, pois a conta independe do pico',
          'Nenhum dos dois, que ficam gratuitos acima de 70 usuários',
          'O dedicado, com 3000.0 contra 3600.0 do conjunto'
        ], 'Com 80 sessões, 80 x 45 = 3600, maior que 100 x 30 = 3000. A conta depende do pico e não há gratuidade.'),
        mcq('q7', 'Uma política permite copiar e colar e transferir arquivos livremente do desktop para o computador pessoal. Qual é a consequência?', 'a', [
          'A proteção diminui, porque os dados podem sair por esses canais',
          'Nenhuma, porque o desktop virtual impede qualquer cópia por natureza',
          'A latência cai para zero',
          'A conexão deixa de precisar de criptografia'
        ], 'A tecnologia só protege quando as políticas bloqueiam os canais de saída. Ela não impede cópia por natureza, não altera latência nem dispensa criptografia.'),
        fill('q8', 'Complete com o termo para a tecnologia que cria desktops virtuais (sigla de virtual desktop infrastructure).', `# tecnologia que cria desktops virtuais para usuarios
# sigla ___ (virtual desktop infrastructure)`, ['vdi'], 'VDI é a infraestrutura de desktops virtuais.')
      ]
    },
    {
      id: 'mni-27-nuvem-privada-e-hibrida-em-profundidade',
      title: 'Nuvem privada e híbrida em profundidade',
      goal: 'Entender conectividade segura entre datacenter e nuvem, identidade unificada, latência e cenários de uso.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que híbrida',
            'Nuvem privada é a infraestrutura de nuvem dedicada a uma única organização (própria ou hospedada). Nuvem híbrida é a combinação de duas ou mais infraestruturas (por exemplo, privada e pública) conectadas, de modo que sistemas e dados possam circular entre elas. As razões são concretas: manter localmente dados sensíveis ou regulados, aproveitar investimento em equipamentos que ainda têm vida útil, sistemas antigos difíceis de migrar, necessidade de baixa latência perto de uma fábrica ou loja, e migração em etapas. Híbrida não é um estado final: é frequentemente um caminho de transição.'
          ),
          sl(
            'Conectividade segura',
            'Três formas de ligar o datacenter à nuvem. Internet com TLS: cada aplicação protege sua comunicação; simples, mas a qualidade varia. VPN site a site: um túnel criptografado pela internet entre as duas redes; rápida de montar e de custo menor, porém a latência e a banda variam com a internet. Link dedicado: uma conexão física privada contratada, sem passar pela internet pública; latência e banda mais previsíveis, com custo e prazo maiores. Atenção: link dedicado é privado, mas não significa criptografado por padrão; dados sensíveis devem continuar criptografados em trânsito. Detalhes técnicos de produto: conforme a documentação do provedor na versão em uso.'
          ),
          sl(
            'Identidade unificada',
            'Se o datacenter e a nuvem têm cadastros de usuários separados, surgem contas duplicadas, senhas diferentes e desligamentos esquecidos. A solução é uma identidade unificada: um diretório central de pessoas e grupos, ligado aos dois ambientes por federação e SSO, com autenticação multifator e papéis consistentes (privilégio mínimo em ambos os lados). Assim, quando alguém sai da organização, o acesso é removido em um lugar e cessa em todo canto. Identidade é o novo perímetro: o ambiente híbrido é tão seguro quanto o seu elo mais fraco.'
          ),
          sl(
            'Latência e a "gravidade" dos dados',
            'Latência é o tempo de ida e volta de uma chamada entre dois pontos; cresce com a distância e com as etapas da rede. Uma aplicação que faz centenas de chamadas pequenas e sequenciais entre o datacenter e a nuvem fica lenta, mesmo que cada chamada seja rápida. Soluções: agrupar chamadas, colocar o código perto dos dados, copiar dados de leitura. "Gravidade dos dados" é a ideia de que dados grandes atraem as aplicações para perto de si, pois movê-los custa tempo e (conforme o contrato) dinheiro de saída de dados. O código abaixo calcula, com latências FICTÍCIAS, quanto 500 chamadas sequenciais levam em cada cenário; a saída é real, e os valores de redes reais variam.',
            `# Cálculo ilustrativo com latências fictícias (milissegundos por ida e volta)
chamadas = 500
cenarios = [('mesmo datacenter', 1), ('datacenter -> nuvem (VPN)', 30)]

for nome, latencia_ms in cenarios:
    segundos = chamadas * latencia_ms / 1000
    print(f'{nome}: {chamadas} chamadas em sequência = {segundos} s')

# Agrupar as 500 consultas em 1 só chamada reduz as idas e voltas
latencia_vpn = 30
print('500 consultas agrupadas em 1 chamada pela VPN =', latencia_vpn / 1000, 's (sem contar o processamento)')

# --- Saída real (executada na máquina de autoria) ---
# mesmo datacenter: 500 chamadas em sequência = 0.5 s
# datacenter -> nuvem (VPN): 500 chamadas em sequência = 15.0 s
# 500 consultas agrupadas em 1 chamada pela VPN = 0.03 s (sem contar o processamento)`
          ),
          sl(
            'Cenários de uso',
            'Quatro cenários comuns: (1) dados sensíveis ficam no datacenter e a parte voltada ao público roda na nuvem; (2) picos de demanda usam capacidade extra da nuvem enquanto o básico roda no local (às vezes chamado de "estouro para a nuvem", cloud bursting); (3) migração gradual, sistema por sistema, com os dois ambientes convivendo; (4) recuperação de desastres, com cópias e ambiente de reserva na nuvem (relacione com RPO e RTO).'
          ),
          sl(
            'Riscos e segurança',
            'Mais pontos de contato significam mais superfície a proteger. Cuidados: planejar endereços de rede sem sobreposição entre os ambientes; segmentar a rede e limitar o tráfego entre os lados ao necessário (firewalls, privilégio mínimo); monitoramento e registros unificados (sem dados pessoais); manter atualizações em dois mundos; e lembrar que a responsabilidade compartilhada vale na parte da nuvem, mas a parte local é toda sua. A complexidade de operar duas coisas é um custo real: inclua-o na decisão.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é um motivo comum para uma organização adotar uma nuvem híbrida?', 'd', [
          'Eliminar a necessidade de qualquer controle de segurança, pois a nuvem pública assume toda a responsabilidade',
          'Usar necessariamente dois provedores de nuvem pública diferentes para que haja redundância',
          'Impedir a migração de qualquer sistema, mantendo a operação fixa no datacenter de forma permanente',
          'Manter dados sensíveis ou regulados no datacenter e usar a nuvem pública para o restante'
        ], 'Híbrida combina ambientes, e proteger dados sensíveis localmente é um motivo típico. A responsabilidade compartilhada não elimina a do cliente, dois provedores públicos é multicloud e híbrida costuma ser caminho de migração.'),
        mcq('q2', 'Qual é a principal diferença entre uma VPN site a site e um link dedicado?', 'd', [
          'A VPN é uma conexão física exclusiva, e o link dedicado é um software de criptografia instalado nos servidores',
          'Não há diferença, pois ambas usam a internet pública com o mesmo custo e a mesma previsibilidade',
          'O link dedicado dispensa o uso de endereços de rede, e a VPN exige que cada usuário troque de senha',
          'VPN é um túnel criptografado pela internet; link dedicado é conexão privada contratada, mais previsível'
        ], 'A VPN trafega pela internet, com túnel criptografado; o link é físico e dedicado. Trocar os conceitos entre os dois está errado, negar a diferença ignora custo e previsibilidade reais, e endereços de rede e troca de senha são outros assuntos.'),
        mcq('q3', 'Uma organização contratou um link dedicado e decidiu desligar a criptografia do tráfego, porque a conexão é privada. Qual é a avaliação correta?', 'c', [
          'Está correto, pois qualquer link privado é automaticamente criptografado pelo provedor da conexão',
          'Está correto, pois a criptografia só é necessária em redes sem fio e dispensável em conexões físicas',
          'Privado não equivale a criptografado; dados sensíveis devem seguir criptografados em trânsito',
          'Está errado, mas só porque a criptografia reduz o custo do link dedicado ao longo do contrato'
        ], 'Um link privado reduz exposição, mas a criptografia em trânsito continua sendo uma camada importante de proteção. As alternativas afirmam proteções que não existem por padrão ou apresentam justificativa de custo sem relação.'),
        fill('q4', 'Complete: o tempo de ida e volta de uma chamada entre dois pontos é a ___.', `tempo de ida e volta = ___`, ['latência', 'latencia'], 'Latência é o tempo de ida e volta; ela pesa quando há muitas chamadas sequenciais entre ambientes distantes.'),
        mcq('q5', 'Qual benefício uma identidade unificada traz a um ambiente híbrido?', 'c', [
          'Permite que cada ambiente guarde uma cópia local da senha, para o caso de a rede cair',
          'Dispensa o uso de papéis, pois todas as pessoas passam a ter o mesmo nível de acesso',
          'Acesso removido em um só lugar quando a pessoa sai, com MFA e papéis consistentes',
          'Reduz a latência entre o datacenter e a nuvem, pois aproxima fisicamente as duas redes'
        ], 'Um diretório central com federação e SSO simplifica a gestão e o desligamento. Cópias de senha são risco, papéis iguais violam o privilégio mínimo e identidade não altera a latência.'),
        mcq('q6', 'Na execução, 500 chamadas sequenciais pela VPN levaram 15 s, contra 0,5 s no mesmo datacenter. O que a diferença sugere?', 'b', [
          'Que a VPN é defeituosa e deve ser trocada, já que uma conexão correta tem a mesma latência da rede local',
          'Que reduzir as idas e voltas, agrupando as chamadas, melhora muito o tempo entre ambientes distantes',
          'Que o número de chamadas não importa e só a quantidade de dados em cada chamada pesa',
          'Que aplicações híbridas não podem acessar dados que estejam no outro ambiente'
        ], 'Com 30 ms por ida e volta, muitas chamadas pequenas se acumulam; agrupá-las ajuda. A latência maior é natural da distância, o número de chamadas importa e há muitos usos válidos de acesso entre ambientes. Os números são fictícios.'),
        mcq('q7', 'Uma empresa tem um sistema antigo e sensível que ainda não pode ser migrado, e quer um novo portal público escalável. Qual arranjo é típico?', 'd', [
          'Migrar o sistema antigo para a nuvem de uma só vez, sem testes, para encerrar logo o ambiente local',
          'Hospedar o portal público dentro do sistema antigo, sem conexão com a nuvem, e abdicar de escalar',
          'Abrir o sistema antigo diretamente para a internet, para que o portal da nuvem se conecte sem túnel',
          'Manter o sistema antigo no datacenter e hospedar o portal na nuvem, com conexão segura entre os dois'
        ], 'O arranjo híbrido combina o legado local e o portal em nuvem conectados com segurança. Migração sem testes é arriscada, o portal preso ao legado não escala e expor o sistema sensível à internet é uma configuração insegura.'),
        fill('q8', 'Complete: mesmo em link dedicado, os dados sensíveis devem trafegar ___ (cifrados).', `tráfego sensível em link dedicado: manter ___`, ['criptografados', 'criptografado', 'cifrados', 'cifrado'], 'A criptografia em trânsito continua recomendada em links privados para dados sensíveis.')
      ]
    },
    {
      id: 'mni-28-multicloud-e-lock-in',
      title: 'Multicloud e lock-in',
      goal: 'Entender motivos e custos do multicloud, a dependência de serviços proprietários, padrões abertos e a estratégia de saída.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é multicloud',
            'Multicloud é usar serviços de DOIS OU MAIS provedores de nuvem pública (diferente de híbrida, que combina ambientes de tipos diferentes, como privado e público). Os motivos mais citados: não depender de um único fornecedor, escolher o melhor serviço de cada um para uma necessidade, atender exigências regionais ou regulatórias, aumentar a resiliência contra falhas de um provedor e herdar sistemas de empresas adquiridas. Multicloud pode acontecer por estratégia ou por acaso (cada equipe escolheu um provedor).'
          ),
          sl(
            'Custos de complexidade',
            'Usar dois provedores não custa duas vezes o trabalho: costuma custar mais. Cada um tem consoles, formas de gerenciar identidade, de configurar rede e de monitorar diferentes. A equipe precisa de habilidades duplicadas, os controles de segurança e de custo precisam cobrir os dois, e mover dados entre eles pode gerar custo de transferência. Há ainda o risco de usar só o "mínimo comum" entre os dois, desperdiçando recursos específicos que justificariam a escolha. Erro comum: achar que multicloud automaticamente deixa o sistema mais disponível; sem projeto, apenas aumenta o número de peças.'
          ),
          sl(
            'Lock-in: dependência de fornecedor',
            'Lock-in é a dificuldade (em custo, tempo e risco) de trocar de fornecedor. Vem de várias fontes: dados em formatos fechados, serviços proprietários com interfaces próprias (o código chama funções que só existem naquele provedor), ferramentas de automação específicas, conhecimento da equipe e termos de contrato. Lock-in não é bom nem mau em si: usar um serviço exclusivo pode entregar velocidade e qualidade. O erro é entrar sem enxergar o preço da saída. Meça o custo de sair de cada dependência e decida com consciência.'
          ),
          sl(
            'Padrões e formatos abertos',
            'Reduzem a dependência: contêineres e orquestradores padrão, SQL e bancos com protocolos amplamente suportados, APIs compatíveis entre serviços, formatos de dados abertos (JSON, CSV), e infraestrutura descrita em código que isola o que é específico de cada provedor. Camadas de abstração ajudam, mas têm custo: mais código e a limitação ao que é comum. Para contêineres, veja o curso de Containers; aqui o ponto é o efeito sobre a saída.'
          ),
          sl(
            'Estratégia de saída (executada)',
            'Uma estratégia de saída começa com um inventário das dependências e seu custo de sair, por nível de acoplamento, e termina em um plano: o que migrar primeiro, quais exportações rotineiras manter, quais testes de migração fazer e quais cláusulas contratuais negociar. O código abaixo soma custos de saída FICTÍCIOS (unidades fictícias) por dependência. Os números são inventados para o exemplo; a saída é real.',
            `# Inventário de dependências com custo de saída em unidades fictícias
dependencias = [
    ('banco de documentos com API própria', 'alto', 120),
    ('funções sob demanda (formato próprio)', 'medio', 40),
    ('fila de mensagens com API própria', 'medio', 35),
    ('armazenamento de objetos (API compatível)', 'baixo', 10),
    ('contêineres com orquestrador padrão', 'baixo', 15),
]

por_nivel = {}
for nome, nivel, custo in dependencias:
    por_nivel[nivel] = por_nivel.get(nivel, 0) + custo

total = sum(custo for _, _, custo in dependencias)
print('Custo de saída por nível de acoplamento:', por_nivel)
print('Total:', total, 'unidades fictícias')
maior = max(dependencias, key=lambda d: d[2])
print('Maior dependência:', maior[0], '=', round(100 * maior[2] / total), '% do total')

# --- Saída real (executada na máquina de autoria) ---
# Custo de saída por nível de acoplamento: {'alto': 120, 'medio': 75, 'baixo': 25}
# Total: 220 unidades fictícias
# Maior dependência: banco de documentos com API própria = 55 % do total`
          ),
          sl(
            'Quando faz sentido',
            'Multicloud costuma fazer sentido quando há uma razão clara (regulação, um serviço específico indispensável, fusão de empresas), e não "por padrão". Uma alternativa comum e mais simples é ficar em um provedor principal, projetando com padrões abertos, exportações testadas e um plano de saída (e, se necessário, cópias de segurança críticas em outro lugar). Decida pelos requisitos de disponibilidade, de custo, de conformidade e de equipe, não por moda. Ressalva: este conteúdo é conceitual; cada contrato e cada serviço têm particularidades.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a diferença entre multicloud e nuvem híbrida?', 'c', [
          'Multicloud usa só nuvem privada, e híbrida usa só nuvem pública, em um único provedor',
          'Não há diferença: ambos os termos significam usar a nuvem pública e o datacenter ao mesmo tempo',
          'Multicloud usa dois ou mais provedores públicos; híbrida combina ambientes de tipos diferentes',
          'Multicloud é a mesma coisa que ter várias contas no mesmo provedor, e híbrida é ter vários usuários'
        ], 'Multicloud é sobre provedores públicos diferentes; híbrida é sobre tipos de ambiente conectados. As outras alternativas misturam ou invertem as definições.'),
        mcq('q2', 'Qual é um custo real de complexidade do multicloud?', 'd', [
          'Redução automática do número de consoles e ferramentas, pois os provedores se unificam em um só painel',
          'Aumento garantido da disponibilidade, o que torna desnecessário qualquer projeto de resiliência',
          'Eliminação do risco de configuração errada, porque o segundo provedor revisa o primeiro',
          'Habilidades duplicadas e controles de segurança, identidade e custo cobrindo dois ambientes'
        ], 'Cada provedor tem suas ferramentas, o que multiplica a gestão. Os provedores não se unificam, a disponibilidade depende de projeto e uma configuração errada em um não é corrigida pelo outro.'),
        mcq('q3', 'Um sistema usa funções, banco e fila com interfaces exclusivas de um provedor, e o código chama diretamente essas interfaces em centenas de lugares. O que isso significa para o lock-in?', 'b', [
          'A dependência é baixa, porque quanto mais chamadas diretas, mais fácil é trocar de provedor',
          'A dependência é alta, e migrar exigiria reescrever muito código e mover dados',
          'Não há dependência, já que o provedor garante por contrato que todas as interfaces serão iguais nos outros provedores',
          'A dependência é definida pela cobrança, e existe quando o provedor cobra por cada chamada feita'
        ], 'Interfaces proprietárias espalhadas pelo código aumentam o custo da saída. Chamadas diretas não facilitam a troca, nenhum contrato iguala interfaces de outros provedores e o lock-in não depende da cobrança por chamada.'),
        fill('q4', 'Complete o termo em inglês usado para dependência de fornecedor: lock-___.', `dependência de fornecedor: lock-___`, ['in'], 'Lock-in é o termo para a dificuldade de trocar de fornecedor.'),
        mcq('q5', 'Na execução, a maior dependência (o banco com API própria) representou 55% do custo de saída fictício. Qual é a decisão mais sensata?', 'c', [
          'Ignorá-la, pois dependências de maior custo não podem ser reduzidas',
          'Trocar imediatamente as três menores, que somam 25 unidades e resolvem o problema inteiro',
          'Dar atenção especial a ela: isolar o acesso e exportar os dados regularmente',
          'Apagar o inventário, porque medir o custo de saída gera mais dependência'
        ], 'Priorizar a dependência dominante é o uso do inventário: dá para isolar e testar exportações. Ignorar não é decisão informada, as menores custam pouco e o inventário é a base do plano.'),
        mcq('q6', 'Qual prática ajuda a reduzir a dependência de um provedor sem abrir mão da nuvem?', 'a', [
          'Preferir formatos e padrões abertos e testar exportações e migrações de tempos em tempos',
          'Guardar os dados em formatos criados pelo provedor, porque são os mais bem integrados',
          'Evitar escrever qualquer documentação sobre a arquitetura, para que ninguém possa copiá-la',
          'Concentrar todo o conhecimento da nuvem em uma única pessoa que conheça os serviços exclusivos'
        ], 'Padrões abertos e testes de saída reduzem o preço da troca. Formatos fechados, ausência de documentação e conhecimento concentrado ampliam a dependência.'),
        mcq('q7', 'Uma empresa quer ir para o multicloud apenas "para garantir disponibilidade", sem mudar a arquitetura. O que é correto afirmar?', 'b', [
          'A disponibilidade passa a ser automática, pois os dois provedores têm falhas em horários diferentes',
          'Sem projeto de resiliência, ela aumenta a complexidade sem garantir disponibilidade',
          'O custo cai pela metade, porque cada provedor cobra a metade do sistema que usa',
          'A segurança melhora sozinha, pois as ferramentas de cada provedor se corrigem mutuamente'
        ], 'Disponibilidade depende de arquitetura (dados replicados, falha controlada, testes), não só do número de provedores. Não há garantia automática, redução de custo pela metade nem correção mútua de segurança.'),
        fill('q8', 'Complete: para facilitar a saída, os dados devem ser exportáveis em formatos ___.', `exportar dados em formatos ___ (como CSV e JSON)`, ['abertos', 'aberto'], 'Formatos abertos tornam possível migrar os dados sem depender do software do fornecedor.')
      ]
    },
    {
      id: 'mni-29-edge-computing-e-nuvem',
      title: 'Edge computing e nuvem',
      goal: 'Entender a computação de borda, latência, processamento local, sincronização com a nuvem e seus cuidados.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é borda',
            'Computação de borda (edge computing) é processar os dados perto de onde eles nascem, como em uma fábrica, uma loja, um veículo ou um sensor, em vez de enviar tudo a um datacenter de nuvem distante. Os motivos principais: latência (resposta em milissegundos), economia de banda (não enviar fluxos enormes de dados brutos), funcionamento mesmo sem internet e regras locais de privacidade. Atenção para não confundir com CDN: a CDN, vista antes, entrega conteúdo de forma rápida a partir de pontos próximos ao usuário; a borda aqui processa dados e decisões perto da origem.'
          ),
          sl(
            'Borda e nuvem trabalham juntas',
            'Não é borda contra nuvem. Uma divisão comum: a borda decide rápido e localmente (parar uma máquina, mostrar um alerta, filtrar e resumir dados), e a nuvem faz o que precisa de mais escala e visão global: guardar o histórico, treinar modelos, gerar relatórios, atualizar e gerenciar a frota de dispositivos. Cada decisão deve ser tomada onde faz mais sentido, considerando latência, custo, privacidade e confiabilidade.'
          ),
          sl(
            'Latência e decisão local',
            'Cada ida e volta até a nuvem leva um tempo que cresce com a distância e com a qualidade da rede, e a internet pode oscilar ou cair. Se uma decisão precisa acontecer em milissegundos (parar uma esteira quando um sensor indica perigo), depender da nuvem é arriscado: a regra crítica deve rodar localmente. A nuvem fica com o que tolera atraso. Em resumo: pergunte "o que acontece se a internet cair agora?" para cada função do sistema.'
          ),
          sl(
            'Sincronização',
            'Quando a borda perde a conexão, ela guarda os dados em um buffer (memória temporária durável) e envia quando a conexão voltar. Isso traz três pontos de atenção, já conhecidos de mensageria: ordem (os dados chegam atrasados e fora de ordem?), duplicatas (um reenvio pode repetir uma mensagem, então o recebimento deve ser idempotente) e conflitos (o mesmo registro foi alterado na borda e na nuvem: vale a última alteração, ou os dados são mesclados por regra?). Defina a regra antes, e não durante o problema.'
          ),
          sl(
            'Simulação executada',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Um sensor fictício gera 60 leituras; a borda calcula um resumo e detecta alertas localmente, e depois se simula uma queda de conexão com envio posterior. A saída abaixo é real (o gerador aleatório usa semente fixa, então repete).',
            `# Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo.
import random, statistics
random.seed(7)
leituras = [round(20 + random.random() * 2, 2) for _ in range(60)]  # 1 leitura por segundo, sensor fictício

# Borda: resume localmente e envia só o resumo; o alerta local não espera a nuvem
resumo = {'media': round(statistics.mean(leituras), 2), 'maxima': max(leituras), 'n': len(leituras)}
alertas_locais = [x for x in leituras if x > 21.9]
print('Resumo enviado à nuvem:', resumo)
print('Alertas decididos na borda (sem ida e volta):', len(alertas_locais))
print('Itens enviados: dados crus =', len(leituras), '| resumo =', len(resumo))

# Sem conexão: a borda guarda e sincroniza depois
buffer, conectado, nuvem = [], False, []

def enviar(msg):
    if conectado:
        nuvem.append(msg)
    else:
        buffer.append(msg)

enviar({'lote': 1})
enviar({'lote': 2})
print('Offline -> no buffer:', len(buffer), '| na nuvem:', len(nuvem))
conectado = True
while buffer:
    nuvem.append(buffer.pop(0))
print('Reconectou -> no buffer:', len(buffer), '| na nuvem:', len(nuvem))

# --- Saída real (executada na máquina de autoria) ---
# Resumo enviado à nuvem: {'media': 20.87, 'maxima': 21.96, 'n': 60}
# Alertas decididos na borda (sem ida e volta): 2
# Itens enviados: dados crus = 60 | resumo = 3
# Offline -> no buffer: 2 | na nuvem: 0
# Reconectou -> no buffer: 0 | na nuvem: 2`
          ),
          sl(
            'Segurança e privacidade na borda',
            'Dispositivos de borda ficam em locais fisicamente acessíveis: podem ser roubados ou adulterados. Cuidados: criptografia em disco, credenciais individuais por dispositivo (com privilégio mínimo e possibilidade de revogar um dispositivo sem afetar os outros), atualizações remotas assinadas e regulares, inventário de todos os dispositivos e monitoramento. Privacidade: processar localmente permite MINIMIZAR o que sobe à nuvem. Exemplo: uma câmera de loja pode enviar apenas a contagem de pessoas, e não o vídeo. Isso reduz risco, mas ainda exige base legal e transparência (LGPD, em visão geral, sem substituir orientação jurídica).'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual característica define a computação de borda?', 'c', [
          'Guardar todas as cópias de segurança de uma empresa em um único datacenter central',
          'Distribuir cópias de arquivos estáticos para pontos próximos aos usuários, como faz uma CDN',
          'Processar os dados perto de onde eles são gerados, em vez de enviar tudo a um datacenter distante',
          'Substituir a nuvem por servidores locais, eliminando por completo a conexão com ela'
        ], 'Borda é processamento próximo da origem dos dados. Backup central e CDN são outros conceitos, e a borda geralmente trabalha junto com a nuvem, não no lugar dela.'),
        mcq('q2', 'Uma esteira de fábrica deve parar em milissegundos quando um sensor indica perigo. Onde essa regra deve ser executada?', 'b', [
          'Na nuvem, porque nuvens têm mais capacidade de processamento e por isso respondem mais rápido',
          'Localmente, na borda, para não depender da conexão com a nuvem nem do atraso da rede',
          'Em um relatório semanal gerado na nuvem, que analisa os eventos de parada depois do ocorrido',
          'Em qualquer lugar, pois a distância e a qualidade da rede não influenciam o tempo de resposta'
        ], 'A regra crítica deve funcionar mesmo sem internet e com latência mínima, por isso fica na borda. Capacidade maior não compensa a ida e volta, relatório semanal chega tarde e a distância influencia, sim.'),
        mcq('q3', 'Na execução, a borda enviou 3 itens (resumo) em vez de 60 leituras. Qual vantagem isso ilustra?', 'd', [
          'Maior volume de dados armazenados na nuvem, o que melhora a análise futura em qualquer cenário',
          'Eliminação da necessidade de criptografia, pois o resumo não pode ser interceptado',
          'Aumento da latência dos alertas, porque eles passam a depender da resposta da nuvem',
          'Menor uso de banda e menos dados indo para a nuvem, já que o processamento foi feito localmente'
        ], 'Resumir na origem reduz banda e volume enviados. Não aumenta dados na nuvem, não dispensa criptografia e os alertas foram decididos localmente, sem esperar a nuvem.'),
        fill('q4', 'Complete: processar os dados perto de onde nascem é a computação de ___ (em inglês, edge).', `computação de ___ (edge computing)`, ['borda', 'edge'], 'A borda (edge) fica perto da origem dos dados.'),
        mcq('q5', 'Um dispositivo de borda ficou sem conexão por uma hora. O que o sistema deve fazer?', 'a', [
          'Guardar os dados em buffer e enviá-los quando a conexão voltar, com recebimento idempotente para evitar duplicatas',
          'Descartar os dados coletados durante a queda, para não sobrecarregar a nuvem depois',
          'Parar de coletar dados até a conexão voltar, já que a coleta só faz sentido se a nuvem receber em tempo real',
          'Enviar cada dado cem vezes quando a conexão voltar, para ter certeza de que algum deles chegará'
        ], 'O buffer preserva os dados e a idempotência cuida de reenvios. Descartar perde informação, parar de coletar perde o período e enviar dezenas de cópias é desperdício.'),
        mcq('q6', 'Um dispositivo de borda foi roubado de uma loja. Qual medida reduz o dano?', 'a', [
          'Credenciais individuais por dispositivo com privilégio mínimo, revogáveis, e criptografia em disco',
          'Uma credencial única compartilhada entre a frota de dispositivos, para facilitar a substituição',
          'Guardar a senha da nuvem em texto simples dentro do dispositivo, para agilizar a reconexão',
          'Manter o dispositivo sem atualizações, para evitar que mudanças deixem de funcionar'
        ], 'Credenciais individuais e revogáveis limitam o dano, e a criptografia protege os dados. Credencial compartilhada, senha em texto simples e ausência de atualizações aumentam o risco.'),
        mcq('q7', 'Uma câmera de loja precisa saber quantas pessoas passam por hora. Qual abordagem é mais favorável à privacidade?', 'c', [
          'Enviar todo o vídeo à nuvem e guardar indefinidamente, para análises que talvez sejam úteis no futuro',
          'Gravar o vídeo e disponibilizá-lo a toda a equipe da loja, que poderá contar as pessoas manualmente',
          'Contar na própria borda e enviar à nuvem apenas o número, sem o vídeo',
          'Publicar o vídeo em um endereço aberto, para que qualquer um ajude na contagem'
        ], 'Minimização: processar localmente e enviar só o necessário. As outras opções ampliam a coleta, o acesso e a exposição de imagens de pessoas.'),
        fill('q8', 'Complete o laço que envia os itens guardados depois que a conexão volta.', `while ___:
    nuvem.append(buffer.pop(0))`, ['buffer'], 'Enquanto houver itens no buffer, eles são enviados à nuvem, na ordem em que foram guardados.')
      ]
    },
    {
      id: 'mni-30-iam-papeis-politicas-e-privilegio-minimo',
      title: 'IAM: papéis, políticas e privilégio mínimo',
      goal: 'Entender identidades, papéis, políticas, negação padrão e explícita, credenciais temporárias e avaliar políticas simples em Python.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Identidades e papéis',
            'IAM (Identity and Access Management, gestão de identidade e acesso) é o serviço de nuvem que define QUEM pode fazer O QUÊ em QUAIS recursos. Identidades são as entidades que agem: usuários (pessoas), grupos de usuários e identidades de máquina, como uma aplicação ou uma função sob demanda. Papel (role) é um conjunto de permissões que pode ser assumido por quem precisar, em vez de ficar preso a uma pessoa: "papel de leitura de relatórios". Lembrete: autenticar é provar quem você é; autorizar é decidir o que você pode fazer. O IAM faz a autorização com base em políticas.'
          ),
          sl(
            'Políticas',
            'Política é um documento que declara regras de acesso. Cada regra tem: efeito (permitir ou negar), ações (o que se pode fazer, como ler ou gravar), recursos (sobre o quê) e, em alguns serviços, condições (de onde, em que horário, com MFA). Por exemplo: "permitir ler os arquivos do armazenamento de relatórios". O formato exato muda entre provedores; confira a documentação do provedor na versão em uso. O JSON abaixo é apenas uma ilustração do conceito.',
            `// Ilustrativo, não executado aqui (a sintaxe muda conforme o provedor)
{
  "regras": [
    { "efeito": "Allow", "acoes": ["arquivos:Ler", "arquivos:Listar"],
      "recursos": ["bucket-relatorios/*"] },
    { "efeito": "Deny",  "acoes": ["arquivos:*"],
      "recursos": ["bucket-relatorios/confidencial/*"] }
  ]
}`
          ),
          sl(
            'Privilégio mínimo, negação padrão e negação explícita',
            'Privilégio mínimo: conceda apenas o acesso necessário para a tarefa, pelo tempo necessário. Negação padrão: se nenhuma regra permite uma ação, ela é negada. Negação explícita: uma regra Deny vence qualquer Allow, mesmo que outra regra permita. Erros comuns: dar permissões de administrador a todos "para funcionar", usar curinga (*) em ação e recurso ao mesmo tempo, e reaproveitar o mesmo acesso amplo para tudo. Tudo isso transforma um erro pequeno ou uma conta comprometida em um grande vazamento.'
          ),
          sl(
            'Credenciais temporárias e MFA',
            'Chaves de acesso fixas e de longa duração são perigosas: se vazam, valem até alguém perceber. A alternativa é a credencial temporária: a aplicação ASSUME um papel e recebe credenciais que expiram em pouco tempo (por exemplo, uma hora), renovadas automaticamente; se vazarem, o prazo limita o estrago. Para pessoas com acesso privilegiado, exija autenticação multifator (MFA). A conta principal do proprietário da nuvem (conta raiz) deve ser usada o mínimo possível, protegida com MFA e sem chaves de acesso para o uso diário.'
          ),
          sl(
            'Avaliador de políticas em Python (executado)',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. O código percorre as regras: se alguma negação combinar com a ação e o recurso, nega; se alguma permissão combinar, permite; se nenhuma combinar, nega por padrão. O casamento com curingas usa fnmatch. A saída abaixo é real.',
            `# Avaliador de políticas didático: negação por padrão, Allow/Deny, negação explícita vence
from fnmatch import fnmatch

politicas = [
    {'efeito': 'Allow', 'acoes': ['arquivos:Ler', 'arquivos:Listar'], 'recursos': ['bucket-relatorios/*']},
    {'efeito': 'Allow', 'acoes': ['arquivos:Gravar'], 'recursos': ['bucket-relatorios/rascunhos/*']},
    {'efeito': 'Deny',  'acoes': ['arquivos:*'], 'recursos': ['bucket-relatorios/confidencial/*']},
]

def permitido(acao, recurso):
    permitiu = False
    for p in politicas:
        casa = any(fnmatch(acao, a) for a in p['acoes']) and any(fnmatch(recurso, r) for r in p['recursos'])
        if casa and p['efeito'] == 'Deny':
            return False          # negação explícita vence
        if casa and p['efeito'] == 'Allow':
            permitiu = True
    return permitiu                # sem nenhum Allow, é negado por padrão

testes = [
    ('arquivos:Ler', 'bucket-relatorios/2025/vendas.csv'),
    ('arquivos:Gravar', 'bucket-relatorios/2025/vendas.csv'),
    ('arquivos:Gravar', 'bucket-relatorios/rascunhos/ideia.txt'),
    ('arquivos:Ler', 'bucket-relatorios/confidencial/folha.csv'),
    ('arquivos:Apagar', 'bucket-relatorios/2025/vendas.csv'),
]
for acao, recurso in testes:
    print('PERMITIDO' if permitido(acao, recurso) else 'NEGADO   ', acao, recurso)

# --- Saída real (executada na máquina de autoria) ---
# PERMITIDO arquivos:Ler bucket-relatorios/2025/vendas.csv
# NEGADO    arquivos:Gravar bucket-relatorios/2025/vendas.csv
# PERMITIDO arquivos:Gravar bucket-relatorios/rascunhos/ideia.txt
# NEGADO    arquivos:Ler bucket-relatorios/confidencial/folha.csv
# NEGADO    arquivos:Apagar bucket-relatorios/2025/vendas.csv`
          ),
          sl(
            'Rotina de boa gestão',
            'Dê permissões a grupos e papéis, não a pessoas individuais. Revise acessos periodicamente e remova o que não é usado. Separe contas ou ambientes de teste e de produção. Registre quem alterou permissões (auditoria, lição adiante). Acessos são dados sobre pessoas: use identificadores internos e minimize o que se guarda. Não confie só no perímetro de rede: a identidade é a principal barreira em nuvem.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma pessoa do financeiro só precisa ler relatórios de um armazenamento. Qual configuração segue o privilégio mínimo?', 'a', [
          'Uma política com as ações de leitura e listagem, restrita a esse armazenamento do financeiro',
          'Dar o papel de administrador da conta inteira, para que ela não precise pedir permissões novas no futuro',
          'Permitir as ações em cada recurso da conta, mas combinar com a pessoa que ela só vai ler relatórios',
          'Compartilhar o usuário de outro colega que já tem acesso, para evitar criar uma nova identidade'
        ], 'Privilégio mínimo é conceder somente o necessário. Administrador total e permissão total ampliam o risco, e compartilhar usuário elimina a rastreabilidade de quem fez o quê.'),
        mcq('q2', 'Na simulação, a ação "Apagar" no arquivo de vendas foi NEGADA, embora nenhuma regra a proíba. Por quê?', 'd', [
          'Porque o arquivo de vendas está dentro da pasta confidencial, coberta por uma regra Deny',
          'Porque apagar arquivos é proibido em qualquer sistema de nuvem, por regra do provedor',
          'Porque o avaliador só permite ações de leitura quando o nome do arquivo termina em .csv',
          'Nenhuma regra de permissão cobre essa ação, e o padrão do sistema é negar'
        ], 'Negação padrão: sem Allow correspondente, a ação é negada. A regra Deny do exemplo cobre só a pasta confidencial, não há proibição geral de apagar e a extensão do arquivo não tem papel no avaliador.'),
        mcq('q3', 'Uma pessoa tem uma regra Allow para ler tudo no armazenamento e uma regra Deny para a pasta confidencial. Ela tenta ler um arquivo da pasta confidencial. Qual é o resultado?', 'd', [
          'Permitido, pois a regra Allow mais ampla prevalece sobre qualquer regra mais específica',
          'Permitido, pois o sistema escolhe a regra que aparece primeiro na lista, e Allow vem antes',
          'Indefinido: o sistema sorteia entre as regras e pode permitir ou negar a cada tentativa',
          'Negado, pois a negação explícita vence a permissão, mesmo havendo um Allow mais amplo'
        ], 'Deny explícito sempre vence Allow, como mostra a simulação com a folha.csv. O amplo não prevalece, a ordem não decide e não há sorteio.'),
        fill('q4', 'Complete com o efeito que representa a negação explícita.', `{ "efeito": "___", "acoes": ["arquivos:*"],
  "recursos": ["bucket-relatorios/confidencial/*"] }`, ['deny'], 'O efeito Deny nega a ação e vence qualquer Allow.'),
        mcq('q5', 'Qual é a vantagem das credenciais temporárias, obtidas ao assumir um papel, em comparação com chaves fixas de longa duração?', 'a', [
          'Se vazarem, expiram em pouco tempo e limitam o estrago, ao contrário de uma chave fixa',
          'Elas dispensam proteção, porque são renovadas sozinhas por qualquer pessoa que as encontre',
          'Elas dão acesso total à conta, o que simplifica a administração de permissões',
          'Elas são gravadas no código-fonte da aplicação, o que facilita a configuração inicial'
        ], 'A validade curta reduz a janela de uso indevido. Credenciais temporárias ainda devem ser protegidas, não ampliam o acesso e não devem ser gravadas no código.'),
        mcq('q6', 'Uma política concede ação "*" em recurso "*" a uma conta de aplicação que só precisa gravar em uma pasta. Qual é o problema?', 'b', [
          'Risco algum, pois o curinga indica que a regra vale para a pasta correta no momento da execução',
          'A conta tem muito mais acesso do que precisa, e um erro ou vazamento afetaria tudo',
          'A política deixa de funcionar, porque curingas não são aceitos em serviço de IAM algum',
          'O único problema é de desempenho, já que o avaliador demora mais para ler regras com asteriscos'
        ], 'Curinga em ação e recurso viola o privilégio mínimo. Ele não se restringe à pasta correta, é aceito por muitos serviços (a ilustração usa curingas em partes) e o risco é de segurança, não de desempenho.'),
        mcq('q7', 'Qual proteção é indicada para a conta de uma pessoa administradora, com acesso privilegiado?', 'd', [
          'Uma senha curta e fácil de lembrar, escrita em um bilhete colado no monitor',
          'Compartilhar a conta com a equipe, para que alguém consiga entrar quando necessário',
          'Manter chaves de acesso fixas na máquina pessoal, sem expiração, para que o acesso não se interrompa',
          'Autenticação multifator, além do uso de papéis com permissões limitadas para as tarefas do dia a dia'
        ], 'MFA e papéis restritos reduzem muito o risco de contas privilegiadas. Senha fraca anotada, conta compartilhada e chaves fixas sem expiração enfraquecem a proteção.'),
        fill('q8', 'Complete a verificação que devolve negado quando uma regra de negação combina com a ação e o recurso.', `if casa and p['efeito'] == '___':
    return False`, ['deny'], 'Em Deny a função retorna False de imediato, o que implementa a negação explícita.')
      ]
    },
    {
      id: 'mni-31-segredos-e-chaves',
      title: 'Segredos e chaves de criptografia',
      goal: 'Entender cofres de segredos, rotação, o risco de segredos em código e repositório, e a gestão de chaves como serviço.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que são segredos e como vazam',
            'Segredo é toda informação que dá acesso: senha de banco, chave de API, token, chave privada, certificado. Segredos vazam mais por descuido do que por ataque sofisticado: escritos no código, enviados a um repositório (inclusive privado), copiados em imagens de contêiner, impressos em registros (logs), colados em chat ou aparecendo em capturas de tela. Uma vez fora do lugar, qualquer pessoa com acesso àquele lugar passa a poder agir em nome do seu sistema.'
          ),
          sl(
            'Cofre de segredos',
            'O cofre de segredos é um serviço gerenciado que guarda segredos criptografados, controla quem os lê (por IAM e privilégio mínimo), registra cada acesso (auditoria), mantém versões e entrega o valor à aplicação em tempo de execução. A aplicação se identifica ao cofre pela sua identidade de máquina (papel com credencial temporária), e não com outra senha escrita no código: assim se evita o problema do "segredo para abrir o cofre". O que o cofre guarda é um valor sensível; o ideal é buscar só no momento do uso e não imprimir em logs.'
          ),
          sl(
            'Rotação e revogação',
            'Rotação é trocar o segredo periodicamente e sempre que houver suspeita de exposição. Revogação é invalidar um segredo comprometido imediatamente. A rotação periódica limita o tempo em que um segredo vazado e ignorado seria útil. Muitos cofres automatizam a troca; durante a transição, a aplicação deve conseguir usar a nova versão sem reinício manual. Uma chave por integração torna possível revogar uma sem derrubar as outras.'
          ),
          sl(
            'Nunca no código nem no repositório',
            'O sistema de versões guarda TODO o histórico: apagar o segredo em um commit novo não o remove dos antigos, e cópias já feitas continuam existindo. Por isso, se um segredo foi para o repositório, a ação certa é TROCAR (revogar) o segredo, e só depois limpar o histórico, se for o caso. Boas práticas: ler o segredo de uma variável de ambiente ou do cofre; manter arquivos locais de configuração com segredos fora do repositório (lista de ignorados); e usar varredura automática de segredos antes do envio (hook local) e na integração contínua.',
            `# Ilustrativo, não executado aqui
# ERRADO: segredo escrito no código
senha = "<SEGREDO>"

# CERTO: lido do ambiente (preenchido pelo cofre ou pela plataforma)
import os
senha = os.environ["DB_SENHA"]`
          ),
          sl(
            'Varredura de segredos em Python (executado)',
            'O programa abaixo procura, em um texto fictício, linhas que parecem atribuição de segredo (nomes com senha, password, secret, api_key ou token) e mostra o achado com o valor MASCARADO: a própria ferramenta de detecção não pode vazar o que encontrou. Os valores são claramente falsos ("FAKE-..."). A linha que lê do ambiente não é sinalizada, o que é o comportamento desejado. Padrões de texto geram falsos positivos e negativos: ferramentas reais são mais completas. A saída é real.',
            `import re

texto_ficticio = """
DB_HOST = "db.example.com"
db_password = "FAKE-senha-0000"
API_KEY: 'FAKE-chave-1111'
token = "FAKE-token-2222"
timeout = 30
senha_do_ambiente = os.environ["DB_SENHA"]
"""

padrao = re.compile(r"(?i)\\b(\\w*(?:senha|password|secret|api[_-]?key|token)\\w*)\\s*[:=]\\s*(['\\"])([^'\\"]{6,})\\2")

def mascarar(valor):
    return valor[:2] + '*' * (len(valor) - 2)

for numero, linha in enumerate(texto_ficticio.splitlines(), start=1):
    achado = padrao.search(linha)
    if achado:
        print(f'linha {numero}: possível segredo em {achado.group(1)} -> {mascarar(achado.group(3))}')

# --- Saída real (executada na máquina de autoria) ---
# linha 3: possível segredo em db_password -> FA*************
# linha 4: possível segredo em API_KEY -> FA*************
# linha 5: possível segredo em token -> FA*************`
          ),
          sl(
            'Gestão de chaves de criptografia como serviço',
            'Para criptografia em repouso, os dados são cifrados por chaves de criptografia. Um serviço de gestão de chaves (KMS, em conceito) cria e guarda chaves de forma segura, sem entregá-las em texto claro; a aplicação pede ao serviço para cifrar ou decifrar. É comum a criptografia em envelope: uma chave de dados cifra o conteúdo, e uma chave mestra, que fica no serviço, cifra a chave de dados. Você controla quem pode usar cada chave (IAM) e tem registros de uso. Em alguns serviços, a chave pode ser gerida pelo cliente. Cuidado: perder uma chave significa perder os dados cifrados por ela, então há política de retenção e cópias seguras. Separe quem administra a chave de quem a usa.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Onde a senha do banco de dados de uma aplicação em nuvem deve ficar guardada?', 'd', [
          'No código-fonte, dentro de uma constante, pois assim ela acompanha a aplicação em cada ambiente',
          'No repositório, em um arquivo de configuração versionado, desde que o repositório seja privado',
          'Em uma imagem de contêiner, para que cada implantação já traga a senha embutida',
          'Em um cofre de segredos, e a aplicação a obtém em tempo de execução'
        ], 'O cofre controla acesso, registra uso e permite rotação. Código, repositório (mesmo privado) e imagens espalham o segredo e dificultam a troca.'),
        mcq('q2', 'Um segredo foi enviado por engano a um repositório. O desenvolvedor apagou a linha e fez um novo commit. O que ainda falta?', 'b', [
          'Nada: o novo commit remove o segredo do repositório inteiro, inclusive das cópias já feitas',
          'Revogar e trocar o segredo, pois ele continua no histórico e pode ter sido copiado',
          'Esperar a próxima rotação programada, porque o risco só existe depois dessa data',
          'Renomear a variável que continha o segredo, pois quem procura segredos só procura nomes padrão'
        ], 'O histórico mantém o conteúdo, e cópias podem existir; trocar o segredo é o que o invalida. O commit não remove o passado, esperar mantém o risco e renomear não ajuda.'),
        mcq('q3', 'Na execução, a linha 6, que lê a senha de os.environ, não foi sinalizada. O que isso indica?', 'd', [
          'Que o programa falhou em detectar um segredo, e por isso deve ser descartado por completo',
          'Que toda variável de ambiente é um tipo de segredo que a ferramenta não tem permissão para ler',
          'Que linhas com a palavra senha no nome da variável são ignoradas pela ferramenta por regra',
          'Que o valor não está escrito no código, e sim fornecido pelo ambiente, que é o desejado'
        ], 'A linha só referencia a variável; o valor real não está no texto. Não é falha da ferramenta, não é permissão e a linha 2 mostra que nomes com senha são analisados.'),
        fill('q4', 'Complete: trocar o segredo periodicamente e quando houver suspeita de exposição chama-se ___.', `rotação de segredos = trocar periodicamente: ___`, ['rotação', 'rotacao', 'rotacionar'], 'A rotação limita por quanto tempo um segredo vazado e ignorado seria útil.'),
        mcq('q5', 'Qual é a vantagem de usar um serviço de gestão de chaves para a criptografia em repouso?', 'a', [
          'As chaves ficam guardadas com acesso controlado e registro de uso, sem circular em texto claro',
          'As chaves podem ser enviadas por e-mail ao time para facilitar a descriptografia em qualquer máquina',
          'Os dados deixam de precisar de controle de acesso, porque a criptografia sozinha resolve a segurança',
          'A chave pode ser perdida sem consequências, pois o provedor consegue reconstituí-la'
        ], 'O serviço centraliza e protege chaves e permite auditoria. Enviar por e-mail expõe a chave, o controle de acesso continua necessário e perder a chave pode significar perder os dados.'),
        mcq('q6', 'O que a criptografia em envelope faz?', 'c', [
          'Coloca o arquivo em um envelope de papel digital para ser enviado por correio eletrônico comum',
          'Cifra o conteúdo com a mesma senha que o usuário usa para entrar no sistema',
          'Cifra o conteúdo com uma chave de dados, e protege essa chave com uma chave mestra guardada no serviço',
          'Remove a necessidade de chave, trocando a criptografia por um apagamento seletivo de partes do arquivo'
        ], 'Em envelope há duas camadas: chave de dados e chave mestra. As demais alternativas descrevem coisas que não existem ou que não protegem como descrito.'),
        mcq('q7', 'Por que uma ferramenta de varredura de segredos mascara o valor encontrado ao exibir o resultado?', 'd', [
          'Para que o desenvolvedor não saiba que o segredo existe e não tente trocá-lo',
          'Porque valores mascarados ocupam menos espaço do que os valores originais nos registros',
          'Porque a varredura só consegue ver os dois primeiros caracteres de cada valor',
          'Para que a própria ferramenta e seus registros não se tornem uma nova fonte de vazamento'
        ], 'Imprimir o valor completo criaria outro lugar com o segredo. O mascaramento não serve para esconder o achado de quem deve agir, não economiza espaço de forma relevante e a ferramenta enxerga o valor inteiro.'),
        fill('q8', 'Complete o acesso à variável de ambiente que guarda a senha.', `import os
senha = os.___["DB_SENHA"]`, ['environ'], 'os.environ dá acesso às variáveis de ambiente, onde a plataforma ou o cofre pode injetar o segredo.')
      ]
    },
    {
      id: 'mni-32-configuracao-errada-e-postura-de-seguranca',
      title: 'Configuração errada e postura de segurança',
      goal: 'Entender causas comuns de exposição por configuração, linha de base, verificação contínua e auditar configurações com Python.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Configuração errada: a causa mais comum',
            'Em nuvem, a maior parte dos incidentes vem de configuração errada de recursos, e não de falhas sofisticadas do provedor: o cliente é responsável por configurar com segurança o que cria (responsabilidade compartilhada). Causas típicas: armazenamento de objetos aberto ao público, administração remota (como a porta 22) aberta para a internet toda, banco acessível pela internet, permissões amplas demais, ausência de MFA em administradores, criptografia desligada, backup desligado, registros (logs) desligados e senhas ou chaves padrão mantidas. Criar é rápido e fácil; por isso é fácil criar errado e esquecer.'
          ),
          sl(
            'Por que acontece',
            'Pressa ("depois eu arrumo"); testes que viram produção; alterações manuais sem revisão, que fazem o ambiente real se afastar do planejado (deriva de configuração); recursos esquecidos depois de um projeto; padrões inseguros que ninguém revisou; e erros copiados: um modelo de infraestrutura como código com falha cria dezenas de recursos com a mesma falha. Mais uma razão: ninguém tem a lista completa do que existe, e não se protege o que não se conhece (inventário).'
          ),
          sl(
            'Linha de base de segurança',
            'Linha de base (baseline) é o conjunto mínimo de configurações seguras que todo recurso deve ter: por exemplo, nada público por padrão, criptografia em repouso ligada, MFA para administradores, backup ativo, registros ligados, portas de administração só de endereços conhecidos. Ela é aplicada por modelos e infraestrutura como código, de modo que o recurso já nasce correto. Exceções são possíveis, mas registradas, justificadas e com prazo de revisão. Uma baseline clara transforma segurança de opinião em lista de verificação.'
          ),
          sl(
            'Verificação contínua',
            'Conferir uma vez por ano não basta: a configuração muda todo dia. A verificação contínua usa ferramentas que leem a configuração real, comparam com a linha de base e geram alertas (ferramentas de gestão de postura de segurança em nuvem, em conceito). Complementa-se com revisão de mudanças antes de entrarem (pull request), detecção de deriva e, para casos claros, correção automática com cautela. Cada achado deve ter gravidade, dono e prazo.'
          ),
          sl(
            'Auditor de configuração em Python (executado)',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. O programa recebe uma lista de recursos fictícios (nomes inventados, IP de documentação 203.0.113.10) e aplica regras da linha de base, classificando cada achado por gravidade. A saída abaixo é real.',
            `recursos = [
    {'nome': 'armazenamento-publico-1', 'tipo': 'objetos', 'acesso_publico': True, 'criptografado': False},
    {'nome': 'armazenamento-logs', 'tipo': 'objetos', 'acesso_publico': False, 'criptografado': True},
    {'nome': 'maquina-web-1', 'tipo': 'vm', 'portas': {22: '0.0.0.0/0', 443: '0.0.0.0/0'}},
    {'nome': 'maquina-adm-1', 'tipo': 'vm', 'portas': {22: '203.0.113.10/32'}},
    {'nome': 'banco-clientes', 'tipo': 'banco', 'acesso_publico': True, 'backup': False},
    {'nome': 'usuario-ana', 'tipo': 'usuario', 'mfa': False, 'admin': True},
]

def auditar(r):
    achados = []
    if r['tipo'] == 'objetos':
        if r['acesso_publico']:
            achados.append('ALTO: acesso público habilitado')
        if not r['criptografado']:
            achados.append('MÉDIO: sem criptografia em repouso')
    if r['tipo'] == 'vm' and r['portas'].get(22) == '0.0.0.0/0':
        achados.append('ALTO: administração remota (porta 22) aberta para a internet')
    if r['tipo'] == 'banco':
        if r['acesso_publico']:
            achados.append('ALTO: banco acessível pela internet')
        if not r['backup']:
            achados.append('MÉDIO: backup desligado')
    if r['tipo'] == 'usuario' and r['admin'] and not r['mfa']:
        achados.append('ALTO: administrador sem autenticação multifator')
    return achados

total = 0
for r in recursos:
    achados = auditar(r)
    total += len(achados)
    print(r['nome'], '->', achados if achados else 'OK')
print('Total de achados:', total)

# --- Saída real (executada na máquina de autoria) ---
# armazenamento-publico-1 -> ['ALTO: acesso público habilitado', 'MÉDIO: sem criptografia em repouso']
# armazenamento-logs -> OK
# maquina-web-1 -> ['ALTO: administração remota (porta 22) aberta para a internet']
# maquina-adm-1 -> OK
# banco-clientes -> ['ALTO: banco acessível pela internet', 'MÉDIO: backup desligado']
# usuario-ana -> ['ALTO: administrador sem autenticação multifator']
# Total de achados: 6`
          ),
          sl(
            'Corrigindo: cada achado com sua correção',
            'Armazenamento público: tornar privado e liberar só por permissão. Porta 22 aberta para o mundo: restringir à origem específica (um endereço ou rede conhecida) ou usar um acesso de administração sem porta aberta. Banco acessível pela internet: mover para rede privada. Administrador sem MFA: exigir MFA. Sem backup: ativar e testar a restauração. Priorize por gravidade, corrija, registre e verifique de novo. Reavaliar depois de corrigir é parte do ciclo.',
            `// Ilustrativo, não executado aqui
// ANTES (inseguro)
{ "nome": "maquina-web-1", "portas": { "22": "0.0.0.0/0" } }

// DEPOIS (corrigido: administração só de uma origem conhecida)
{ "nome": "maquina-web-1", "portas": { "22": "203.0.113.10/32" } }`
          )
        ]
      },
      questions: [
        mcq('q1', 'Segundo a responsabilidade compartilhada, de quem é o dever de configurar com segurança o armazenamento de objetos que a sua equipe criou?', 'd', [
          'Do provedor, que revisa automaticamente toda configuração e impede qualquer exposição indevida',
          'De ninguém, pois configuração de recursos não faz parte dos requisitos de segurança',
          'Do usuário final do aplicativo, que deve avisar se algo estiver exposto',
          'Do cliente, que criou o recurso e define suas permissões e a exposição à internet'
        ], 'O provedor protege a infraestrutura, mas as configurações dos recursos criados pelo cliente são do cliente. O provedor não corrige tudo sozinho, e configuração é, sim, requisito de segurança.'),
        mcq('q2', 'Na execução, o recurso "armazenamento-publico-1" teve dois achados. Quais foram?', 'c', [
          'Backup desligado (médio) e administrador sem MFA (alto)',
          'Porta 22 aberta para a internet (alto) e banco acessível pela internet (alto)',
          'Acesso público habilitado (alto) e ausência de criptografia em repouso (médio)',
          'Risco algum, pois o recurso foi classificado como OK pelo auditor'
        ], 'O auditor encontrou acesso público e falta de criptografia nesse recurso. Backup e MFA foram achados de outros recursos, a porta 22 pertence à máquina web e o recurso não estava OK.'),
        mcq('q3', 'Uma máquina tem a porta de administração (22) aberta para 0.0.0.0/0. Qual é a correção apropriada?', 'b', [
          'Manter a porta aberta, mas trocar o nome da máquina para dificultar a localização',
          'Restringir a porta a uma origem conhecida, como o endereço da rede de administração',
          'Abrir também todas as outras portas, para que não se saiba qual delas é a de administração',
          'Desativar o firewall da máquina, para que as regras não atrapalhem o acesso'
        ], 'Reduzir quem pode alcançar a porta é a correção. Trocar o nome não restringe acesso, abrir outras portas amplia a exposição e desativar o firewall elimina a proteção.'),
        fill('q4', 'Complete com o valor que corrige o achado de acesso público.', `{ "nome": "armazenamento-publico-1", "acesso_publico": ___ }`, ['false', 'falso'], 'Desligar o acesso público (false) é a correção do achado de alto risco.'),
        mcq('q5', 'Por que a verificação contínua é preferível a uma auditoria feita apenas uma vez por ano?', 'b', [
          'Porque a auditoria anual é proibida e só a verificação contínua é permitida pela lei',
          'Porque as configurações mudam todo dia, e erros novos poderiam ficar meses sem ser vistos',
          'Porque a verificação contínua substitui a necessidade de uma linha de base e de correções',
          'Porque o provedor cobra mais caro por auditorias que são feitas com pouca frequência'
        ], 'Ambientes mudam rapidamente, então a conferência precisa acompanhá-los. Não há proibição da auditoria anual, a verificação precisa de uma baseline como referência e a cobrança do provedor não tem relação com esse ponto.'),
        mcq('q6', 'O que é deriva de configuração?', 'd', [
          'A perda de dados que ocorre quando um backup não é restaurado dentro do prazo',
          'O aumento do atraso de resposta entre o datacenter e a nuvem durante picos de acesso',
          'A troca automática de uma chave de criptografia por outra a cada ano',
          'A diferença entre a configuração real e a planejada, por mudanças manuais'
        ], 'Deriva é o afastamento do ambiente real em relação ao desejado. As outras alternativas descrevem perda de backup, latência e rotação de chaves, que são conceitos distintos.'),
        mcq('q7', 'Uma conta de administrador foi sinalizada como "sem MFA". Qual é a correção mais adequada?', 'c', [
          'Compartilhar a senha com todos os colegas, para que haja várias pessoas conhecendo o acesso',
          'Trocar o nome da conta para não parecer uma conta de administrador',
          'Exigir autenticação multifator nessa conta e revisar se o nível de acesso é realmente necessário',
          'Ignorar, pois contas administrativas são raramente alvo de tentativas de acesso indevido'
        ], 'MFA reduz o risco de a senha sozinha dar acesso, e revisar o nível aplica o privilégio mínimo. Compartilhar a senha piora, renomear não protege e administradores são alvos valiosos.'),
        fill('q8', 'Complete a verificação do campo que indica se o banco tem backup ligado.', `if not r['___']:
    achados.append('MÉDIO: backup desligado')`, ['backup'], 'O auditor sinaliza o banco quando o campo backup está falso.')
      ]
    },
    {
      id: 'mni-59-seguranca-como-servico-e-protecao-de-borda',
      title: 'Segurança como serviço e proteção de borda',
      goal: 'Conhecer firewall de aplicações web, proteção contra negação de serviço, filtro de acesso a serviços em nuvem (CASB) e varredura gerenciada, a defesa em camadas e o que é do provedor e do cliente.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Defesa em camadas',
            'Nenhuma proteção sozinha basta. Defesa em camadas significa empilhar controles independentes, de modo que, se um falhar, o seguinte ainda protege: rede, aplicação, identidade, dados e monitoramento. Segurança como serviço é a oferta, pelo provedor ou por terceiros, de proteções prontas, sem que você opere os equipamentos. Mas vale lembrar da responsabilidade compartilhada: o provedor entrega a ferramenta e a infraestrutura dela; escolher as regras, ligá-las, revisar alertas e corrigir a aplicação continua sendo do cliente.'
          ),
          sl(
            'Firewall de aplicações web e proteção contra negação de serviço',
            'Firewall de aplicações web (WAF) fica na frente de um site ou de uma API e inspeciona as requisições com regras: caminhos esperados, tamanho do corpo, formatos e padrões suspeitos, bloqueando ou limitando o que foge delas. Ele reduz risco, mas não substitui código seguro (veja o curso OWASP). Negação de serviço distribuída (DDoS) é quando muitos dispositivos enviam tráfego ao mesmo tempo para esgotar a capacidade do serviço e derrubá-lo para os usuários legítimos. A defesa, em conceito, é absorver e filtrar o excesso na borda, com grande capacidade distribuída, somada à limitação de taxa, ao cache e à escala automática.'
          ),
          sl(
            'Filtro de acesso a serviços em nuvem e varredura gerenciada',
            'CASB (cloud access security broker) fica entre as pessoas e os serviços em nuvem, sobretudo SaaS: mostra quais serviços são usados (inclusive os de TI invisível), aplica políticas (quem pode compartilhar, baixar ou enviar o quê) e ajuda a detectar vazamento de dados. Varredura gerenciada é o serviço que examina periodicamente a infraestrutura e as configurações em busca de falhas conhecidas e de más configurações (lição de postura de segurança), gerando relatórios com prioridades. Ela detecta; corrigir é tarefa de quem opera o ambiente.'
          ),
          sl(
            'O que o provedor oferece e o que o cliente configura',
            'Resumo prático: o provedor oferece o serviço de WAF, a proteção de borda contra DDoS, os recursos do CASB e os relatórios de varredura; o cliente decide quais recursos assinar, escreve e ajusta as regras, define limites de taxa, mantém listas de bloqueio e permissão, revisa alertas e corrige a aplicação. Armadilhas comuns: ligar o WAF só em modo de observação e esquecer de ativar o bloqueio, regras muito amplas que bloqueiam usuários legítimos e alertas que ninguém lê. Conforme a documentação do provedor na versão em uso: os recursos variam.'
          ),
          sl(
            'Simulação: limitação de taxa e filtro de requisições',
            'Simulação didática em Python puro: o conceito é o mesmo, um WAF real tem muito mais regras. IPs de documentação, sem ataque real. Linha a linha: cada requisição passa por regras em ordem: IP na lista de negação, caminho fora dos prefixos esperados, corpo maior que 1000 bytes e, por fim, limite de 3 requisições por IP numa janela de 10 segundos. O dicionário historico guarda os instantes recentes de cada IP; o resultado de cada requisição é impresso com o motivo.',
            `LIMITE = 3
JANELA = 10
BLOQUEADOS = {"203.0.113.66"}
PREFIXOS = ("/api/", "/static/")
TAMANHO_MAX = 1000

pedidos = [
    (1, "198.51.100.10", "/api/itens", 200),
    (2, "198.51.100.10", "/api/itens", 200),
    (3, "203.0.113.66", "/api/itens", 100),
    (4, "198.51.100.10", "/api/itens", 200),
    (5, "198.51.100.10", "/api/itens", 200),
    (6, "198.51.100.20", "/admin/painel", 100),
    (7, "198.51.100.20", "/api/enviar", 5000),
    (12, "198.51.100.10", "/api/itens", 200),
]

historico = {}
for t, ip, caminho, tamanho in pedidos:
    if ip in BLOQUEADOS:
        motivo = "bloqueado: IP na lista de negacao"
    elif not caminho.startswith(PREFIXOS):
        motivo = "bloqueado: caminho fora do esperado"
    elif tamanho > TAMANHO_MAX:
        motivo = "bloqueado: corpo grande demais"
    else:
        recentes = [x for x in historico.get(ip, []) if t - x < JANELA]
        if len(recentes) >= LIMITE:
            motivo = "limitado: muitas requisicoes na janela"
        else:
            recentes.append(t)
            historico[ip] = recentes
            motivo = "permitido"
    print(f"t={t:>2} {ip} {caminho} -> {motivo}")

# Saída real desta execução:
# t= 1 198.51.100.10 /api/itens -> permitido
# t= 2 198.51.100.10 /api/itens -> permitido
# t= 3 203.0.113.66 /api/itens -> bloqueado: IP na lista de negacao
# t= 4 198.51.100.10 /api/itens -> permitido
# t= 5 198.51.100.10 /api/itens -> limitado: muitas requisicoes na janela
# t= 6 198.51.100.20 /admin/painel -> bloqueado: caminho fora do esperado
# t= 7 198.51.100.20 /api/enviar -> bloqueado: corpo grande demais
# t=12 198.51.100.10 /api/itens -> permitido`
          ),
          sl(
            'Lendo o resultado',
            'O IP 198.51.100.10 teve as requisições dos instantes 1, 2 e 4 permitidas; a do instante 5 foi limitada, porque já havia 3 na janela de 10 segundos; no instante 12, as dos instantes 1 e 2 já tinham saído da janela e a requisição voltou a passar. O IP 203.0.113.66 foi barrado pela lista de negação. A rota /admin/painel foi bloqueada por estar fora dos caminhos esperados e o envio de 5000 bytes foi barrado pelo tamanho. Cada regra é uma camada simples: juntas filtram muito, e nenhuma resolve sozinha.'
          ),
          sl(
            'Erros comuns',
            'Achar que o WAF dispensa corrigir a aplicação; deixar o WAF em modo de observação para sempre; regras que nunca são revisadas; não ter limite de taxa nos pontos de entrada; ignorar os resultados da varredura; permitir que serviços SaaS sejam usados sem visibilidade; e registrar nos logs dados pessoais das requisições. Lembre: registros de segurança devem ter o necessário para investigar, sem dados pessoais desnecessários. Aqui não há técnicas de ataque: o foco é a defesa.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a função de um firewall de aplicações web?', 'c', [
          'Substituir a necessidade de corrigir falhas no código da aplicação',
          'Criptografar o disco das máquinas virtuais',
          'Inspecionar as requisições à aplicação e bloquear ou limitar o que foge das regras',
          'Fazer cópias de segurança diárias do banco de dados'
        ], 'O WAF filtra requisições por regras. Ele reduz risco, mas não substitui código seguro, não cifra disco e não faz backup.'),
        mcq('q2', 'O que é uma negação de serviço distribuída?', 'b', [
          'O vazamento de uma senha por engano em um repositório',
          'Muitos dispositivos enviando tráfego ao mesmo tempo para esgotar a capacidade do serviço',
          'Uma falha de energia em um datacenter',
          'A recusa de um usuário em aceitar os termos de serviço'
        ], 'DDoS é o excesso de tráfego coordenado que sobrecarrega o serviço. Vazamento de senha, queda de energia e recusa de termos são outros eventos.'),
        mcq('q3', 'Qual problema um CASB ajuda a tratar?', 'd', [
          'O cálculo da latência entre duas regiões',
          'A escolha do tipo de instância mais barato',
          'A compressão de imagens de máquina',
          'Visibilidade e política sobre o uso de serviços em nuvem, inclusive TI invisível'
        ], 'O CASB mostra quais serviços são usados e aplica políticas de compartilhamento e envio. Latência, tipo de instância e compressão são outros temas.'),
        fill('q4', 'Complete com o termo da estratégia de empilhar vários controles independentes.', `# se um controle falhar, o seguinte ainda protege:
# defesa em ___`, ['camadas'], 'Defesa em camadas empilha controles independentes.'),
        mcq('q5', 'Na simulação, a quarta requisição do IP 198.51.100.10, no instante 5, foi limitada. Por quê?', 'a', [
          'Porque o limite de 3 já fora atingido',
          'Porque o IP estava na lista de negação',
          'Porque o caminho estava fora dos prefixos esperados',
          'Porque o corpo da requisição era grande demais'
        ], 'O limite é 3 por 10 segundos e os instantes 1, 2 e 4 já estavam na janela. As demais causas geram outras mensagens, que não aparecem para essa requisição.'),
        mcq('q6', 'Por que a requisição do instante 12 voltou a ser permitida?', 'd', [
          'Porque o limite foi desativado depois de 10 segundos',
          'Porque o IP passou para a lista de permissão',
          'Porque o tamanho do corpo passou a ser ignorado',
          'Porque só o instante 4 ainda contava'
        ], 'A janela desliza: aos 12 segundos só a requisição do instante 4 ainda conta. Não houve desativação do limite nem lista de permissão.'),
        mcq('q7', 'Uma equipe ativa o WAF só em modo de observação e acredita que a aplicação está protegida. Qual é o problema?', 'c', [
          'O provedor é o único responsável por ativar o bloqueio, então o cliente não precisa fazer nada',
          'O modo de observação já bloqueia todo o tráfego malicioso',
          'Observar não bloqueia; é preciso ativar o bloqueio',
          'O WAF só funciona com a aplicação desligada'
        ], 'Na responsabilidade compartilhada, escolher e ativar as regras é do cliente. Observação apenas registra. O WAF funciona com a aplicação no ar.'),
        fill('q8', 'Complete com o nome da lista que bloqueia endereços de origem indesejados.', `BLOQUEADOS = {"203.0.113.66"}   # lista de ___ de IPs
if ip in BLOQUEADOS:
    bloquear()`, ['negação', 'negacao', 'bloqueio'], 'A lista de negação reúne origens que devem ser barradas.')
      ]
    },
    {
      id: 'mni-33-registros-monitoramento-e-observabilidade',
      title: 'Registros, monitoramento e observabilidade',
      goal: 'Entender logs, métricas, rastros, alertas, trilhas de auditoria e a exigência de registros sem dados pessoais.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Três tipos de sinais',
            'Logs (registros): linhas de texto datadas que descrevem eventos ("login falhou", "pedido criado"). Métricas: números medidos ao longo do tempo, como requisições por segundo, taxa de erros e uso de processador. Rastros (traces): o caminho de UMA requisição por vários serviços, mostrando onde o tempo foi gasto. Monitoramento é acompanhar sinais que você já sabe que importam. Observabilidade é ter sinais suficientes para entender o que está acontecendo por dentro, inclusive diante de problemas inesperados.'
          ),
          sl(
            'Alertas',
            'Alerta é uma notificação automática quando um sinal ultrapassa um limite: por exemplo, taxa de erros acima de 5% por alguns minutos. Um bom alerta é acionável (diz o que fazer ou o que olhar) e raro o bastante para ser levado a sério. Alertas demais causam fadiga e as pessoas passam a ignorá-los. Em nuvem, o provedor gera sinais da infraestrutura, mas o cliente decide o que monitorar na sua aplicação, liga os registros e define os alertas (responsabilidade compartilhada).'
          ),
          sl(
            'Trilhas de auditoria',
            'Trilha de auditoria é o registro de QUEM fez O QUÊ, QUANDO, DE ONDE e sobre QUAL recurso, especialmente em ações sensíveis: alterar permissão, criar chave, apagar dados, acessar dado pessoal. Difere do log de depuração (voltado a achar defeitos). Para valer em uma investigação ou em uma auditoria, deve ser protegida contra alteração, guardada por um prazo definido, com acesso restrito e em local separado da aplicação. Sem trilha, não se descobre o que aconteceu depois de um incidente.'
          ),
          sl(
            'Registros sem dados pessoais',
            'Logs vazam: são copiados, enviados a ferramentas externas e lidos por muita gente. Por isso: não registre senhas, tokens, chaves, número de cartão nem documentos; evite e-mail, CPF e nomes; use um identificador interno de usuário; aplique mascaramento nas entradas que possam trazer dados pessoais; limite o prazo de retenção e o acesso. É a minimização da LGPD (em visão geral, sem substituir orientação jurídica) aplicada aos registros. Mas atenção: registrar poucos dados não deve impedir a investigação; o equilíbrio está em guardar o necessário para a finalidade.'
          ),
          sl(
            'Mascaramento e alerta em Python (executado)',
            'O código mascara e-mails e CPFs fictícios com expressões regulares (a limpeza deve ocorrer ANTES de gravar o registro), mostra um registro estruturado em JSON, sem dados pessoais, e calcula uma taxa de erro para um alerta simples. Expressões regulares não pegam todos os formatos: servem como uma camada, não como garantia. A saída abaixo é real.',
            `import json, re

def mascarar(texto):
    texto = re.sub(r'[\\w.+-]+@[\\w-]+\\.[\\w.-]+', '[EMAIL]', texto)
    texto = re.sub(r'\\b\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2}\\b', '[CPF]', texto)
    return texto

bruto = 'login falhou para usuario@example.com (CPF 000.000.000-00) no pedido-42'
print('Bruto    :', bruto)
print('Mascarado:', mascarar(bruto))

# Registro estruturado: campos fixos, identificador de correlação, sem dados pessoais
registro = {
    'nivel': 'WARN',
    'evento': 'login_falhou',
    'id_requisicao': 'req-7f3a',
    'id_usuario': 'u-1001',   # identificador interno, não e-mail nem CPF
    'origem': '198.51.100.7',
}
print(json.dumps(registro, ensure_ascii=False))

# Métrica e alerta simples: taxa de erros
respostas = [200] * 90 + [500] * 10
taxa = respostas.count(500) / len(respostas)
print('Taxa de erro:', taxa, '-> ALERTA' if taxa > 0.05 else '-> ok')

# --- Saída real (executada na máquina de autoria) ---
# Bruto    : login falhou para usuario@example.com (CPF 000.000.000-00) no pedido-42
# Mascarado: login falhou para [EMAIL] (CPF [CPF]) no pedido-42
# {"nivel": "WARN", "evento": "login_falhou", "id_requisicao": "req-7f3a", "id_usuario": "u-1001", "origem": "198.51.100.7"}
# Taxa de erro: 0.1 -> ALERTA`
          ),
          sl(
            'Boas práticas',
            'Use registros estruturados (JSON), com campos fixos, para facilitar buscas. Inclua um identificador de correlação (id_requisicao) para seguir o mesmo pedido entre serviços. Use níveis (info, aviso, erro). Mantenha os relógios sincronizados. Envie os registros para um serviço central fora da instância: com autoscaling, instâncias são descartáveis e levam seus logs consigo. Controle o volume e o custo: registrar tudo para sempre é caro e arriscado. Revise periodicamente quem tem acesso aos registros.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a diferença entre uma métrica e um log?', 'd', [
          'Métrica é o caminho de uma requisição entre serviços; log é o valor numérico do uso de memória',
          'Métrica é um registro sobre quem alterou uma permissão; log é o limite que dispara um alerta',
          'Não há diferença, pois ambos são sinônimos usados para o mesmo tipo de dado em qualquer ferramenta',
          'Métrica é um número medido ao longo do tempo; log é um registro textual de um evento'
        ], 'Métricas são séries numéricas, e logs descrevem eventos. O caminho entre serviços é o rastro, o registro de quem alterou algo é a trilha de auditoria e os dois não são sinônimos.'),
        mcq('q2', 'Uma requisição passa por cinco serviços e demora muito. Que tipo de sinal mostra em qual serviço o tempo foi gasto?', 'd', [
          'A métrica de uso de disco do primeiro serviço, que indica o gargalo do conjunto',
          'O alerta de taxa de erros, que informa automaticamente onde o tempo foi perdido',
          'A trilha de auditoria, que registra quanto tempo cada serviço levou para responder',
          'O rastro (trace), que acompanha uma requisição de ponta a ponta entre os serviços'
        ], 'O rastro descreve o caminho e os tempos de uma requisição. Uma métrica isolada não indica o gargalo, o alerta só notifica e a trilha de auditoria registra ações sensíveis, não tempos.'),
        mcq('q3', 'Na execução, o texto "usuario@example.com (CPF 000.000.000-00)" foi transformado em "[EMAIL]" e "[CPF]". Qual é a razão desse mascaramento?', 'a', [
          'Evitar dados pessoais gravados nos registros, que são muito copiados e lidos',
          'Reduzir o tamanho dos registros a zero, eliminando os custos de armazenamento',
          'Impedir que o sistema identifique falhas de login, já que dados mascarados são sempre ignorados',
          'Cumprir a obrigação legal de não gerar registro algum em sistemas de nuvem'
        ], 'Minimização: registros circulam muito, então dados pessoais não devem entrar neles. Mascarar não zera custo, o evento continua registrado e não há obrigação de não registrar.'),
        fill('q4', 'Complete: o registro de quem fez o quê, quando e de onde, em ações sensíveis, é a trilha de ___.', `trilha de ___ = quem, o quê, quando e de onde`, ['auditoria'], 'A trilha de auditoria registra ações sensíveis para investigação e conformidade.'),
        mcq('q5', 'Qual é a utilidade do identificador de correlação (como id_requisicao) em um registro?', 'c', [
          'Identificar a pessoa pelo nome completo, para facilitar contato com ela',
          'Aumentar a criptografia dos registros, tornando-os ilegíveis para outras ferramentas',
          'Seguir o mesmo pedido pelos registros de vários serviços',
          'Reduzir a taxa de erros da aplicação, porque cada registro corrige o seguinte'
        ], 'O identificador liga os registros do mesmo pedido entre serviços. Não deve identificar a pessoa pelo nome, não é criptografia e não corrige erros.'),
        mcq('q6', 'Um desenvolvedor registra o corpo completo de cada requisição de login, incluindo senhas, para depurar. Qual é o problema?', 'c', [
          'Risco algum, pois registros ficam acessíveis ao próprio desenvolvedor que os criou',
          'O problema é só o espaço em disco, que cresce rápido com requisições grandes',
          'Os registros passam a conter segredos e dados pessoais, que podem vazar com facilidade',
          'O problema é que o registro de login deixa de ser considerado uma trilha de auditoria'
        ], 'Senhas e dados pessoais em logs ampliam o dano de qualquer acesso indevido aos registros. Eles costumam ser lidos por várias pessoas, o espaço é secundário e o problema não está em classificação de trilha.'),
        mcq('q7', 'Em um ambiente com autoscaling, por que enviar os registros para um serviço central fora da instância?', 'a', [
          'Porque instâncias são descartáveis e levariam consigo os registros guardados em seu disco local',
          'Porque registros em disco local ficam mais lentos quando há mais de uma instância',
          'Porque a lei exige que todo registro seja armazenado fora de qualquer máquina que o gerou',
          'Porque as instâncias não conseguem gerar registros, e só os serviços centrais conseguem'
        ], 'Com instâncias que somem, os logs locais se perdem. A lentidão não é a razão, a lei não impõe esse local específico e as instâncias geram registros normalmente.'),
        fill('q8', 'Complete: no registro estruturado, o identificador do usuário deve ser ___, e não e-mail ou CPF.', `'id_usuario': 'u-1001',   # identificador ___, não e-mail nem CPF`, ['interno'], 'Um identificador interno liga os eventos à pessoa sem expor dados pessoais no log.')
      ]
    },
    {
      id: 'mni-61-operacao-suporte-e-gestao-de-incidentes',
      title: 'Operação, suporte e gestão de incidentes',
      goal: 'Entender, pela visão do cliente, os painéis de saúde do provedor, planos de suporte, escalonamento, gestão e comunicação de incidentes, pós-incidente sem culpa e runbooks, com uma simulação de priorização.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'A visão do cliente: saúde do provedor e do seu sistema',
            'Quando algo falha na nuvem, a primeira pergunta é de quem é o problema. Provedores publicam painéis de saúde (páginas de status e alertas de eventos de serviço) que informam falhas, degradações e manutenções programadas. Consulte o painel e assine os avisos, mas compare com os seus próprios monitores (lição de observabilidade): o painel do provedor não mostra sua configuração errada. Pela responsabilidade compartilhada, parte do problema é do provedor e parte é do cliente; saber separar acelera a resolução.'
          ),
          sl(
            'Planos de suporte e escalonamento',
            'Os provedores oferecem planos de suporte em níveis: do básico (documentação e fórum) a níveis com atendimento humano, tempos de resposta por severidade e, nos mais altos, um contato técnico dedicado. Quanto maior o nível, maior o custo; escolha pelo impacto de uma parada no seu negócio. Escalonamento é subir o problema para quem pode resolvê-lo: funcional (para uma equipe mais especialista) e hierárquico (para quem decide, quando o impacto ou o tempo passam do aceitável). Defina antes quem aciona o suporte, com que dados e em qual canal; os termos exatos estão no contrato.'
          ),
          sl(
            'Gestão de incidentes e comunicação',
            'Incidente é um evento que causa ou ameaça causar interrupção ou degradação de um serviço. O ciclo: detectar, classificar, mitigar (reduzir o dano), comunicar, resolver e aprender. A prioridade vem do impacto (quantos são afetados) e da urgência (quão rápido o dano cresce), e define o tempo máximo de resposta. Comunicação durante o incidente: mensagens regulares, claras, com o que se sabe, o que está sendo feito e quando haverá nova atualização, em canal definido, sem dados pessoais. Se há dados pessoais envolvidos, acione o encarregado e o jurídico: a obrigação de comunicar depende da situação e da lei.'
          ),
          sl(
            'Runbooks e pós-incidente sem culpa',
            'Runbook é um guia passo a passo para tratar um problema conhecido (por exemplo, o que fazer quando o banco enche o disco): reduz erro e tempo e permite que qualquer pessoa de plantão atue, e deve ser testado e atualizado. Pós-incidente sem culpa (blameless) é a revisão feita depois do incidente com foco em processos, não em culpados: linha do tempo, causas, o que funcionou, o que não funcionou e ações com dono e prazo. Culpar pessoas leva a esconder erros; aprender com o sistema melhora a operação.'
          ),
          sl(
            'Simulação: priorização de incidentes',
            'Simulação didática em Python puro: o conceito é o mesmo, ferramentas reais de gestão de incidentes são bem maiores. Linha a linha: impacto (poucos, alguns, muitos) e urgência (baixa, média, alta) viram números de 1 a 3; a prioridade é o produto deles, com P1 a partir de 9 pontos, P2 a partir de 6, P3 a partir de 3 e P4 abaixo; cada prioridade tem uma meta de resposta em minutos. O heapq ordena a fila pela meta menor primeiro, e o código imprime os incidentes na ordem de atendimento.',
            `import heapq

IMPACTO = {"muitos": 3, "alguns": 2, "poucos": 1}
URGENCIA = {"alta": 3, "media": 2, "baixa": 1}
META_RESPOSTA_MIN = {"P1": 15, "P2": 60, "P3": 240, "P4": 1440}

def prioridade(impacto, urgencia):
    pontos = IMPACTO[impacto] * URGENCIA[urgencia]
    if pontos >= 9:
        return "P1"
    if pontos >= 6:
        return "P2"
    if pontos >= 3:
        return "P3"
    return "P4"

incidentes = [
    ("INC-1", "pagina de ajuda lenta", "poucos", "baixa"),
    ("INC-2", "pagamentos fora do ar", "muitos", "alta"),
    ("INC-3", "relatorio mensal falhando", "alguns", "media"),
    ("INC-4", "login falha para um departamento", "alguns", "alta"),
]
fila = []
for i, (cod, desc, imp, urg) in enumerate(incidentes):
    p = prioridade(imp, urg)
    heapq.heappush(fila, (META_RESPOSTA_MIN[p], i, cod, desc, p))
while fila:
    meta, _, cod, desc, p = heapq.heappop(fila)
    print(f"{p} {cod} (responder em ate {meta} min): {desc}")

# Saída real desta execução:
# P1 INC-2 (responder em ate 15 min): pagamentos fora do ar
# P2 INC-4 (responder em ate 60 min): login falha para um departamento
# P3 INC-3 (responder em ate 240 min): relatorio mensal falhando
# P4 INC-1 (responder em ate 1440 min): pagina de ajuda lenta`
          ),
          sl(
            'Lendo o resultado e erros comuns',
            'O INC-2 (muitos afetados, urgência alta, 9 pontos) é P1, com resposta em 15 minutos. O INC-4 (alguns, alta, 6 pontos) é P2 e vem antes do INC-3 (alguns, média, 4 pontos, P3), embora ambos afetem alguns usuários: a urgência fez a diferença. O INC-1, página de ajuda lenta (1 ponto), é P4 e espera. Erros comuns: tratar todos os incidentes como urgentes, não ter plantão definido, comunicar com dados pessoais, não registrar a linha do tempo, procurar culpados e não manter os runbooks atualizados.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Os usuários reclamam de lentidão e o painel de saúde do provedor indica degradação em um serviço usado pela aplicação. Qual é um primeiro passo adequado?', 'b', [
          'Ignorar o painel, pois ele nunca reflete o que acontece na prática',
          'Confirmar no painel e comunicar os afetados',
          'Culpar a equipe que fez a última alteração, sem investigar',
          'Esperar sem comunicar ninguém até o provedor resolver'
        ], 'Confirmar o problema no painel (e nos monitores próprios) e comunicar os afetados é o roteiro, seguindo depois o runbook. Ignorar o painel, culpar sem apurar e silenciar são erros.'),
        mcq('q2', 'Como se define a prioridade de um incidente?', 'd', [
          'Pela ordem de chegada, sem outro critério',
          'Pelo cargo de quem abriu o chamado',
          'Pelo horário em que o incidente foi percebido',
          'Pelo impacto (quantos são afetados) combinado com a urgência (quão rápido o dano cresce)'
        ], 'Impacto e urgência definem prioridade e meta de resposta. Ordem de chegada, cargo e horário não medem o dano.'),
        mcq('q3', 'O que caracteriza um pós-incidente sem culpa?', 'c', [
          'A identificação do responsável para aplicar punição',
          'A decisão de não registrar o incidente, para não expor ninguém',
          'Revisão focada em processos, com linha do tempo, causas e ações com dono e prazo',
          'Uma reunião sem registro escrito e sem ações'
        ], 'O objetivo é aprender e melhorar o sistema. Punir, esconder ou não registrar ações não melhora a operação.'),
        fill('q4', 'Complete com o nome do guia passo a passo para tratar um problema conhecido.', `# guia passo a passo para o plantao tratar
# um problema conhecido: ___`, ['runbook'], 'O runbook documenta passos para tratar problemas conhecidos.'),
        mcq('q5', 'Na simulação, por que o INC-4 foi atendido antes do INC-3, se ambos afetam alguns usuários?', 'a', [
          'Porque a urgência alta deu 6 pontos (P2), contra 4 (P3)',
          'Porque o INC-4 foi aberto primeiro',
          'Porque o INC-3 não tinha impacto',
          'Porque a fila ignora a prioridade e ordena pelo nome'
        ], 'Impacto igual, urgência diferente: 2 x 3 = 6 contra 2 x 2 = 4. A ordem de abertura não é usada, o INC-3 tem impacto e a fila usa a meta de resposta.'),
        mcq('q6', 'Um incidente tem prioridade P1 com meta de 15 minutos. Se a equipe de plantão não conseguir resolver, o que deve ocorrer?', 'a', [
          'Escalonar para uma equipe especialista e para quem decide, seguindo o plano',
          'Reduzir a prioridade para ter mais tempo',
          'Esperar a próxima reunião semanal para decidir',
          'Esconder o incidente dos usuários'
        ], 'Escalonar funcional e hierarquicamente é o caminho previsto. Reduzir prioridade, esperar ou esconder agrava o problema.'),
        mcq('q7', 'Qual é uma boa mensagem durante um incidente?', 'd', [
          'Nunca falar nada antes de ter a causa raiz completa',
          'Enviar a lista de clientes afetados com nome e CPF para agilizar',
          'Publicar só detalhes técnicos que ninguém de fora entende',
          'Informar o que se sabe e o que se faz, sem dados pessoais'
        ], 'Comunicação regular, clara e sem dados pessoais é o objetivo. Calar, expor dados e usar linguagem inacessível prejudicam.'),
        fill('q8', 'Complete com o nome do dicionário que converte a urgência em número e, multiplicado pelo impacto, dá a pontuação de prioridade.', `pontos = IMPACTO[impacto] * ___[urgencia]`, ['urgencia', 'urgência', 'URGENCIA'], 'A pontuação é o produto de impacto e urgência.')
      ]
    },
    {
      id: 'mni-34-conformidade-e-certificacoes',
      title: 'Conformidade e certificações',
      goal: 'Entender o que são relatórios e certificações como conceito, escopo, evidências e as ressalvas necessárias.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Conformidade e segurança não são a mesma coisa',
            'Conformidade (compliance) é demonstrar que você atende requisitos externos: leis, normas, exigências contratuais ou regras do setor. Segurança é estar de fato protegido. As duas se ajudam, mas não se confundem: dá para estar em conformidade e ainda ter falhas (a norma pede o mínimo) e dá para estar bem protegido sem conseguir demonstrar nada (sem documentação). Em nuvem, o ideal é tratar conformidade como consequência de bons controles de segurança, com registros que comprovem.'
          ),
          sl(
            'Relatórios e certificações: o que são',
            'Uma certificação ou um relatório de auditoria é o resultado de uma avaliação, feita por um terceiro independente, que examina se controles de uma organização atendem a uma norma. Alguns nomes que você vai encontrar, descritos em alto nível: ISO/IEC 27001 (norma para sistemas de gestão da segurança da informação), SOC 2 (relatório sobre controles de serviços, voltado a segurança, disponibilidade e outros critérios), PCI DSS (padrão de segurança para dados de cartões de pagamento), HIPAA (lei de saúde dos Estados Unidos) e GDPR (regulamento europeu de proteção de dados). Cada uma tem requisitos próprios; o objetivo aqui é só reconhecer o que são.'
          ),
          sl(
            'Escopo: o que está coberto',
            'Toda certificação tem um ESCOPO: quais serviços, quais regiões, quais unidades e qual período foram avaliados. Um relatório que cobre um serviço não vale automaticamente para outro. Leia o escopo, a data e as exceções registradas. Mais um ponto fundamental da responsabilidade compartilhada: um provedor com uma certificação cobre a parte DELE (infraestrutura e serviços avaliados); sua aplicação só é adequada se VOCÊ configurar e operar corretamente a sua parte. Não existe "usar um provedor certificado e pronto".'
          ),
          sl(
            'Evidências',
            'Evidência é o que comprova que um controle existe e funciona: políticas aprovadas, registros de acesso e de auditoria, relatórios de varredura de configuração, lista de usuários com acesso revisada, registros de treinamento, resultados de testes de restauração, contratos. Boas evidências são datadas, vêm de fontes confiáveis e são coletadas de forma contínua, e não em correria pouco antes da auditoria. Elas também precisam respeitar a privacidade: sem dados pessoais desnecessários.'
          ),
          sl(
            'Como usar na avaliação de um fornecedor',
            'Peça os relatórios atuais (muitos são fornecidos sob acordo de confidencialidade). Verifique a validade, o escopo (o serviço que VOCÊ usa está coberto?), as exceções observadas e quais controles o relatório espera que o cliente implemente (controles complementares do usuário). Considere outras evidências além do papel. Registre quem avaliou e quando. E repita: certificações vencem, e serviços e escopos mudam.'
          ),
          sl(
            'Ressalva importante',
            'Este conteúdo é conceitual e educativo e não substitui orientação jurídica nem de auditoria. NÃO afirme que um provedor específico "é conforme" ou "é certificado" com base em lembrança ou em material de marketing: verifique o relatório vigente e a documentação oficial atual do provedor, com o escopo correto, e peça ajuda jurídica e de segurança quando necessário. Ter certificado também não dispensa o cumprimento de leis como a LGPD pela organização.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a relação entre conformidade e segurança?', 'c', [
          'São a mesma coisa, pois toda organização em conformidade está automaticamente imune a incidentes',
          'Conformidade substitui a segurança, já que as normas cobrem os riscos de qualquer sistema',
          'São diferentes: conformidade é demonstrar atendimento a requisitos, e segurança é estar de fato protegido',
          'A segurança só existe quando há um certificado, e sem ele os controles não funcionam'
        ], 'Conformidade comprova o atendimento a requisitos, que podem ser mínimos; segurança é proteção real. Estar conforme não garante imunidade, normas não cobrem todos os riscos e controles funcionam independentemente de certificado.'),
        mcq('q2', 'Um relatório de auditoria cobre o serviço de armazenamento do provedor, mas a sua empresa usa o serviço de banco de dados. O que fazer?', 'a', [
          'Conferir se o serviço de banco está no escopo de algum relatório, sem supor cobertura',
          'Considerar o banco coberto, pois um relatório de um serviço vale para qualquer serviço do mesmo provedor',
          'Dispensar a verificação, já que o escopo é um detalhe sem importância na avaliação de relatórios',
          'Descartar o provedor, porque um relatório que não cobre cada serviço é inválido'
        ], 'O escopo define o que foi avaliado, e é preciso conferir o serviço que você usa. Não vale por extensão, o escopo é fundamental e um relatório parcial é válido para o que cobre.'),
        mcq('q3', 'Uma empresa hospeda a aplicação em um provedor que tem uma certificação de segurança, mas deixou o armazenamento aberto ao público. A empresa pode dizer que a aplicação está conforme?', 'b', [
          'Sim, porque a certificação do provedor se estende automaticamente a tudo o que roda nele',
          'Não, pois o armazenamento aberto é configuração da empresa, fora da certificação',
          'Sim, porque o armazenamento aberto é permitido por qualquer norma de segurança',
          'Não, mas só porque o armazenamento aberto aumenta a conta de uso do provedor'
        ], 'Responsabilidade compartilhada: o provedor certificado não corrige a configuração do cliente. A certificação não se estende automaticamente, armazenamento aberto é uma exposição e o custo não é o ponto.'),
        fill('q4', 'Complete: o conjunto do que foi avaliado (serviços, regiões, período) em uma certificação chama-se ___.', `o que está coberto por uma certificação = ___`, ['escopo'], 'O escopo informa o que foi realmente avaliado.'),
        mcq('q5', 'Qual exemplo representa uma boa evidência de que um controle de acesso funciona?', 'd', [
          'Uma frase no site da empresa dizendo que a segurança é uma prioridade absoluta',
          'A memória de um funcionário que acredita que os acessos foram revisados no ano passado',
          'Um documento sem data nem autor, escrito de uma só vez no dia anterior à auditoria',
          'Um relatório datado de revisão de acessos, com a lista de pessoas e permissões atuais'
        ], 'Evidência deve ser verificável, datada e de fonte confiável. Declarações de marketing, memória e documentos sem origem não comprovam.'),
        mcq('q6', 'O que verificar ao receber um relatório de auditoria de um fornecedor?', 'b', [
          'A quantidade de páginas, pois relatórios longos indicam maior segurança',
          'A validade, o escopo, as exceções observadas e os controles que o cliente precisa implementar',
          'O logotipo da empresa auditora na capa, que garante a qualidade do conteúdo',
          'Nada, pois a existência do relatório já comprova que tudo está perfeito'
        ], 'Os pontos listados mostram o que o relatório realmente garante. Número de páginas, logotipo e a mera existência não indicam proteção.'),
        mcq('q7', 'Uma organização usa um provedor que, segundo a diretoria, "é certificado". Qual conclusão sobre a LGPD é adequada?', 'b', [
          'A organização fica automaticamente isenta de qualquer obrigação da LGPD',
          'Não dispensa a organização de cumprir a LGPD nos seus próprios tratamentos',
          'A LGPD deixa de se aplicar a dados pessoais guardados em provedores de nuvem',
          'A certificação substitui o contrato de tratamento de dados com o provedor'
        ], 'Certificações são evidências do provedor; as obrigações legais do controlador continuam. A LGPD continua valendo na nuvem e a certificação não substitui o contrato. Em dúvida, procure orientação jurídica.'),
        fill('q8', 'Complete: o que comprova que um controle existe e funciona chama-se ___.', `o que comprova um controle = ___`, ['evidência', 'evidencia', 'evidências', 'evidencias'], 'Evidências (registros, relatórios, políticas) comprovam que os controles existem e funcionam.')
      ]
    },
    {
      id: 'mni-35-lgpd-e-nuvem-papeis-e-transferencia',
      title: 'LGPD e nuvem: papéis e transferência',
      goal: 'Entender, em visão geral, controlador e operador, contratos, subprocessadores, transferência internacional e incidentes, com ressalva jurídica.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Conceitos básicos (visão geral)',
            'A LGPD (Lei 13.709/2018) é a lei brasileira de proteção de dados pessoais. Dado pessoal é informação relacionada a uma pessoa identificada ou identificável; titular é essa pessoa; tratamento é qualquer operação com o dado (coletar, guardar, usar, compartilhar, apagar). Princípios como finalidade (usar para um propósito claro), minimização (coletar só o necessário), segurança e transparência orientam o uso. Aviso: esta lição é uma visão geral educativa, sem detalhar artigos, prazos ou penalidades, e não substitui orientação jurídica.'
          ),
          sl(
            'Controlador e operador',
            'Controlador é quem decide as finalidades e os meios do tratamento (por exemplo, a loja que decide coletar dados de clientes). Operador é quem trata os dados em nome e conforme as instruções do controlador (por exemplo, o fornecedor de SaaS que guarda e processa esses dados). Há também o encarregado, que é o canal de comunicação com titulares e com a autoridade. Em nuvem, é comum o cliente ser controlador e o provedor, operador, mas a classificação depende do caso concreto: o provedor pode ser controlador dos dados da própria conta e da cobrança do cliente, por exemplo. Mesmo com um operador, o controlador continua responsável por escolhê-lo bem e por instruí-lo.'
          ),
          sl(
            'Contratos e termos de serviço',
            'A relação com o provedor é regida por contratos e termos de serviço, que devem tratar de: finalidade e instruções do tratamento; medidas de segurança; confidencialidade; uso de subprocessadores; localização e transferência dos dados; apoio ao atendimento de pedidos dos titulares; apoio em incidentes; auditoria; devolução e eliminação dos dados ao fim do contrato. Em muitos serviços os termos são padronizados e o cliente apenas aceita: por isso, LEIA antes de contratar e compare com as exigências da sua organização. Peça apoio jurídico quando os dados forem sensíveis ou em grande volume.'
          ),
          sl(
            'Subprocessadores',
            'Subprocessadores são terceiros que o operador contrata para ajudar a tratar os dados do cliente (por exemplo, um serviço de hospedagem ou de suporte). Isso cria uma cadeia: seus dados podem passar por empresas com as quais você não tem contrato direto. Boas práticas: exigir a lista de subprocessadores, ser avisado de mudanças com antecedência, garantir que eles assumam obrigações equivalentes de proteção e saber em que países atuam. A responsabilidade perante o cliente continua sendo do fornecedor com o qual você contratou, conforme o contrato.'
          ),
          sl(
            'Transferência internacional (visão geral)',
            'Há transferência internacional quando dados pessoais saem do Brasil, o que inclui guardá-los em um datacenter no exterior ou permitir que alguém de fora acesse os dados remotamente. A LGPD prevê hipóteses e mecanismos para que isso seja feito de forma regular. Sem detalhar a lei: saiba em qual região os dados ficam, quais países têm acesso, quais salvaguardas contratuais existem e se a escolha de uma região no Brasil é possível no serviço (conforme a documentação do provedor). Atenção: escolher uma região no país não resolve sozinho o acesso remoto de equipes no exterior. Consulte orientação jurídica e as regras da autoridade nacional vigentes.'
          ),
          sl(
            'Incidentes de segurança com dados pessoais',
            'Incidente é um evento que compromete a segurança dos dados (acesso indevido, vazamento, perda). Tenha um plano antes que aconteça: como detectar (registros e alertas), conter (revogar acessos, isolar recursos), avaliar o que foi afetado e o risco aos titulares, comunicar e registrar o que foi feito. Quem avalia a comunicação à autoridade e aos titulares é o controlador, conforme a lei e as orientações vigentes (sem prazos detalhados aqui), e o operador deve avisar o controlador, conforme o contrato. Por isso, registros úteis (sem dados pessoais em excesso), trilhas de auditoria e contatos claros são essenciais.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma loja usa um SaaS para guardar o cadastro dos seus clientes e decide para que finalidade usará esses dados. Quais são os papéis típicos?', 'd', [
          'A loja é o operador, e o fornecedor do SaaS é o controlador dos dados dos clientes da loja',
          'Ambos são controladores iguais, e ficam livres de responsabilidade sobre o tratamento',
          'O cliente da loja é o controlador, e a loja é a autoridade que fiscaliza o tratamento',
          'A loja é o controlador, pois define a finalidade, e o fornecedor do SaaS atua como operador'
        ], 'Quem decide finalidade e meios é o controlador; quem trata conforme instruções é o operador. Os papéis podem variar conforme o caso, mas esse é o arranjo típico, e o cliente da loja é o titular dos dados.'),
        mcq('q2', 'Qual é a utilidade de um contrato de tratamento de dados com o provedor de nuvem?', 'd', [
          'Isentar a organização de qualquer responsabilidade sobre os dados, que passam a ser do provedor',
          'Garantir que o provedor não sofra incidente de segurança',
          'Substituir a necessidade de a organização ter uma política de privacidade',
          'Registrar finalidades, segurança, subprocessadores, apoio em incidentes e eliminação dos dados'
        ], 'O contrato define como o operador trata e protege os dados e como apoia o controlador. Não elimina a responsabilidade da organização, não impede incidentes e não substitui políticas internas.'),
        mcq('q3', 'O que são subprocessadores, e por que importam para a privacidade?', 'a', [
          'Terceiros contratados pelo operador, que ampliam a cadeia de tratamento dos seus dados',
          'Programas que o cliente instala apenas em seu computador para processar os dados antes de enviá-los',
          'Pessoas titulares dos dados que autorizam o tratamento por meio de um formulário',
          'Cópias de segurança mantidas pelo cliente em um local diferente do datacenter do provedor'
        ], 'Subprocessadores formam uma cadeia de tratamento que o cliente deve conhecer. Não são programas do cliente, nem titulares, nem backups feitos pelo cliente.'),
        fill('q4', 'Complete: quem decide as finalidades e os meios do tratamento de dados pessoais é o ___.', `quem decide finalidade e meios = ___`, ['controlador'], 'O controlador decide as finalidades e os meios; o operador trata em seu nome.'),
        mcq('q5', 'Uma empresa escolheu uma região de nuvem no Brasil, mas a equipe do fornecedor, no exterior, acessa os dados para suporte. Como isso se relaciona com a transferência internacional?', 'd', [
          'Não há qualquer relação, porque transferência internacional só existe quando o datacenter fica fora do país',
          'O acesso remoto dispensa todas as salvaguardas, porque os dados continuam guardados no Brasil',
          'A transferência internacional é proibida pela LGPD, e o acesso deve ser bloqueado',
          'Sim, o acesso remoto do exterior também pode contar, e exige verificar contratos e salvaguardas'
        ], 'Dados podem ser acessados de fora mesmo estando guardados no país, e isso exige avaliação do caso. A localização do datacenter não é o único critério, o acesso remoto não dispensa salvaguardas e a lei prevê hipóteses para a transferência, não uma proibição absoluta. Em dúvida, busque orientação jurídica.'),
        mcq('q6', 'Ocorreu um incidente em um SaaS que afeta dados pessoais dos clientes de uma empresa. Qual é o papel esperado do fornecedor (operador)?', 'a', [
          'Avisar a empresa (controladora) e apoiar a investigação, conforme o contrato',
          'Decidir sozinho, sem informar a empresa, se algum titular será comunicado ou não',
          'Aguardar que a empresa descubra o problema pelos próprios meios',
          'Apagar os registros do incidente para que ninguém seja responsabilizado'
        ], 'O operador deve informar o controlador e cooperar conforme o contrato, pois é o controlador quem avalia as comunicações. Decidir sozinho, esperar passivamente ou apagar registros prejudica a resposta.'),
        mcq('q7', 'Uma equipe pretende guardar no SaaS todos os dados que possa coletar sobre os clientes, "caso sejam úteis um dia". Qual princípio isso contraria?', 'c', [
          'A portabilidade: os clientes deixam de poder levar os dados a outro fornecedor',
          'A disponibilidade: o SaaS deixa de funcionar quando recebe muitos dados',
          'A minimização e a finalidade: coletar e guardar só o necessário para um propósito claro',
          'A latência: o tempo de resposta do SaaS aumenta com cada novo dado guardado'
        ], 'Coletar por precaução, sem finalidade, contraria a minimização. Os outros princípios mencionados não são o ponto da situação.'),
        fill('q8', 'Complete: quem trata os dados pessoais em nome e conforme as instruções do controlador é o ___.', `quem trata em nome do controlador = ___`, ['operador'], 'O operador executa o tratamento seguindo as instruções do controlador.')
      ]
    },
    {
      id: 'mni-60-classificacao-de-dados-e-escolha-do-ambiente',
      title: 'Classificação de dados e escolha do ambiente',
      goal: 'Classificar dados (público, interno, confidencial, pessoal e sensível), definir regras por classe e decidir o que vai à nuvem pública, privada ou fica local, com ressalva jurídica e um classificador simples.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que classificar dados',
            'Nem todo dado merece a mesma proteção: tratar tudo como ultrassecreto é caro e emperra o trabalho; tratar tudo como público é perigoso. Classificar é rotular cada conjunto de dados por nível de risco, e as regras de proteção vêm do rótulo. É o ponto de partida para decidir em que ambiente o dado pode ficar, quem acessa, como é protegido e por quanto tempo é guardado. Sem classificação, as decisões viram opinião de cada equipe.'
          ),
          sl(
            'As cinco classes',
            'Uma divisão simples, que cada organização adapta: público (pode ser divulgado, como o texto do site), interno (uso da organização, mas sem grande dano se vazar, como o ramal telefônico), confidencial (vazamento causa dano ao negócio, como contratos e preços internos), pessoal (informação relacionada a uma pessoa identificada ou identificável, como nome, e-mail ou CPF; a LGPD trata desses dados) e sensível (categorias de maior risco de discriminação, como saúde, religião ou biometria, com proteção reforçada). A classe de um conjunto é a do dado mais restrito que ele contém.'
          ),
          sl(
            'Regras por classe',
            'Para cada classe, defina regras escritas: onde pode ficar (qual ambiente e qual região), quem acessa (privilégio mínimo, aprovação para classes altas), criptografia (em repouso e em trânsito, mais forte e com chaves próprias nas classes altas), registros de acesso sem dados pessoais, retenção (quanto tempo guardar) e eliminação segura. Exemplo: público, em qualquer ambiente; interno, em nuvem com controle de acesso; confidencial, com criptografia e acesso restrito; pessoal e sensível, com avaliação de região, contrato e finalidade antes de enviar.'
          ),
          sl(
            'Nuvem pública, privada ou local',
            'Com a classe em mãos, escolhe-se o ambiente: nuvem pública (recursos compartilhados, flexível e econômica), nuvem privada (exclusiva de uma organização, mais controle) ou local (on-premises, no próprio datacenter). Dados públicos e internos costumam ir bem à nuvem pública. Dados confidenciais podem ir à nuvem pública com criptografia, chaves próprias e acesso restrito, ou ficar em ambiente privado. Pessoais e sensíveis exigem análise: regiões permitidas, contrato com o provedor, papéis de controlador e operador, transferência internacional. A decisão combina classe, exigências legais e contratuais, latência e custo. Isto não substitui orientação jurídica.'
          ),
          sl(
            'Classificador simples em Python',
            'Dados totalmente fictícios, em Python puro: o conceito é o mesmo, ferramentas reais de descoberta de dados são bem mais completas. Linha a linha: classificar olha o nome dos campos e o conteúdo; campos como diagnóstico, religião ou biometria viram sensível; um padrão parecido com CPF (expressão regular) ou um arroba viram pessoal; campos de contrato viram confidencial; ramal vira interno; o resto é público. O dicionário REGRAS associa cada classe a uma orientação de ambiente.',
            `import re

def classificar(registro):
    campos = " ".join(registro.keys()).lower()
    valores = " ".join(str(v) for v in registro.values())
    if any(p in campos for p in ("diagnostico", "religiao", "biometria")):
        return "sensivel"
    if re.search(r"\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2}", valores) or "@" in valores:
        return "pessoal"
    if "contrato" in campos or "preco_interno" in campos:
        return "confidencial"
    if "ramal" in campos:
        return "interno"
    return "publico"

REGRAS = {
    "publico": "qualquer ambiente",
    "interno": "nuvem publica com controle de acesso",
    "confidencial": "nuvem publica com criptografia e acesso restrito, ou privada",
    "pessoal": "ambiente avaliado (regiao, contrato, base legal), acesso minimo",
    "sensivel": "ambiente mais restrito, avaliacao juridica antes de qualquer envio",
}

amostras = [
    {"titulo_post": "Novidades do produto"},
    {"ramal": "2201", "setor": "suporte"},
    {"contrato_cliente": "CT-0007", "valor": 12000},
    {"nome": "Pessoa Exemplo", "cpf": "000.000.000-00"},
    {"contato": "usuario@example.com"},
    {"paciente": "Pessoa Exemplo", "diagnostico": "ficticio"},
]
for a in amostras:
    c = classificar(a)
    print(f"{c:<12} -> {REGRAS[c]}")

# Saída real desta execução:
# publico      -> qualquer ambiente
# interno      -> nuvem publica com controle de acesso
# confidencial -> nuvem publica com criptografia e acesso restrito, ou privada
# pessoal      -> ambiente avaliado (regiao, contrato, base legal), acesso minimo
# pessoal      -> ambiente avaliado (regiao, contrato, base legal), acesso minimo
# sensivel     -> ambiente mais restrito, avaliacao juridica antes de qualquer envio`
          ),
          sl(
            'Lendo o resultado',
            'Cada amostra recebeu a classe e a orientação: o título de post é público; o ramal, interno; o contrato, confidencial; o registro com CPF fictício e o e-mail são pessoais; e o campo diagnóstico torna o registro sensível, com avaliação jurídica. Esse classificador é bem simples e erra: depende de nomes de campos e de padrões, pode deixar passar dado pessoal em campo de texto livre e acusar dado que não é. Ferramentas reais ajudam, mas a revisão por pessoas e a atualização dos rótulos continuam necessárias.'
          ),
          sl(
            'Erros comuns',
            'Classificar uma vez e nunca revisar; classificar só o conjunto principal e esquecer cópias, backups e logs (que herdam a classe); misturar colunas públicas e pessoais e rotular o conjunto como público; liberar dados sensíveis para análise sem finalidade nem base legal; enviar dados à nuvem sem ver a região e o contrato; e achar que anonimizar basta sem verificar se ainda é possível reidentificar. A LGPD aparece aqui só em visão geral: consulte o encarregado e o jurídico.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um cadastro contém nome e CPF fictícios de clientes. Em qual classe se enquadra?', 'a', [
          'Pessoal, pois se relaciona a uma pessoa identificada ou identificável',
          'Público, pois nome e CPF são informações que qualquer um já conhece',
          'Interno, pois só circula dentro da organização, independentemente de quem seja a pessoa',
          'Confidencial de negócio, sem relação com a lei de proteção de dados'
        ], 'Nome e CPF identificam uma pessoa e são dados pessoais. Não são públicos por serem conhecidos, e a circulação interna não elimina a proteção legal.'),
        mcq('q2', 'Qual dado é exemplo de classe sensível?', 'b', [
          'O ramal do setor de suporte',
          'Diagnóstico de saúde',
          'O texto de uma página de produto no site',
          'O preço de tabela divulgado em campanha'
        ], 'Dados de saúde estão entre as categorias de maior risco. Ramal, página de site e preço divulgado são dados de baixo risco.'),
        mcq('q3', 'Uma tabela mistura colunas públicas com uma coluna de CPF. Qual deve ser a classe do conjunto?', 'a', [
          'Pessoal, a classe do dado mais restrito',
          'Público, porque a maior parte das colunas é pública',
          'Interno, a média entre as classes',
          'Depende só do tamanho da tabela'
        ], 'O dado mais restrito define a classe. A maioria de colunas, a média e o tamanho não entram na regra.'),
        fill('q4', 'Complete com o nome do processo de rotular os dados por nível de risco.', `# rotular dados por nivel de risco
# processo de ___ de dados`, ['classificação', 'classificacao'], 'A classificação rotula os dados e orienta as regras de proteção.'),
        mcq('q5', 'No classificador, o registro {"contato": "usuario@example.com"} saiu como pessoal. Qual regra produziu isso?', 'c', [
          'O nome do campo era diagnóstico',
          'O campo continha a palavra ramal',
          'Um arroba no valor (e-mail)',
          'O registro continha a palavra contrato'
        ], 'A condição de CPF ou arroba nos valores aponta dado pessoal. Os demais gatilhos levam a sensível, interno ou confidencial.'),
        mcq('q6', 'Por que o classificador simples não basta como solução definitiva?', 'd', [
          'Porque executa em Python, que não aceita expressões regulares',
          'Porque só funciona com dados reais, nunca com fictícios',
          'Porque a LGPD proíbe qualquer classificação automática',
          'Ele depende de nomes de campos e padrões, e pode deixar passar dado pessoal em texto livre'
        ], 'Heurísticas simples têm falsos negativos e positivos e precisam de revisão. Python aceita expressões regulares, dados fictícios servem para ensino e a LGPD não proíbe classificar.'),
        mcq('q7', 'Qual abordagem é mais adequada para decidir o ambiente de um conjunto de dados confidencial de contratos?', 'b', [
          'Enviar à nuvem pública sem criptografia, por ser mais barato',
          'Combinar a classe com exigências legais e contratuais e com os controles',
          'Manter local por regra, sem analisar requisitos',
          'Deixar que todos escolham onde guardar os arquivos'
        ], 'A decisão combina classe, requisitos e controles. As alternativas são sem análise ou sem controle.'),
        fill('q8', 'Complete com o termo do princípio de dar a cada pessoa só o acesso de que precisa.', `# conceder somente o acesso necessario:
# privilegio ___`, ['mínimo', 'minimo'], 'Privilégio mínimo limita o acesso ao necessário para o trabalho.')
      ]
    },
    {
      id: 'mni-36-residencia-e-soberania-de-dados',
      title: 'Residência e soberania de dados',
      goal: 'Entender onde os dados ficam na nuvem, como escolher a região e por que cópias e backups também contam.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Onde os dados realmente ficam',
            'Dados na nuvem não ficam \'em lugar nenhum\': ficam em discos de data centers físicos, em um país e em uma região específicos (conjunto de data centers de uma área geográfica, visto no módulo anterior). Residência de dados é a localização física onde os dados são guardados e processados. Exemplo: um cadastro de clientes gravado em um banco gerenciado da região \'sul-1\' reside, fisicamente, no país onde essa região fica. Erro comum: achar que, por usar um serviço \'global\', os dados estão espalhados de modo irrelevante. Muitos serviços permitem ESCOLHER a região; outros replicam por padrão. Confira na documentação do provedor na versão em uso.'
          ),
          sl(
            'Residência x soberania',
            'Residência responde \'onde está o dado?\'. Soberania de dados responde \'qual lei e qual autoridade alcançam esse dado?\'. Um dado pode estar em um país e, ainda assim, depender de contratos com uma empresa sediada em outro, e leis de ambos os lugares podem ter alguma incidência. Por isso a pergunta completa é: onde ficam os dados, quem os opera, quem pode acessá-los e sob quais leis. Exemplo: um órgão público que exige que dados de cidadãos fiquem sob jurisdição nacional precisa olhar o local do data center E a quem pertence o operador.'
          ),
          sl(
            'Escolhendo a região: vários critérios',
            'A região não se escolhe só por preço. Critérios: (1) requisitos legais e contratuais sobre onde os dados podem ficar; (2) latência: quanto mais perto dos usuários, mais rápida a resposta; (3) custo, que varia entre regiões; (4) serviços disponíveis, pois nem toda região oferece todos os serviços; (5) resiliência, se há mais de uma zona e uma região secundária para recuperação de desastres. Exemplo: uma loja que atende só o Brasil e trata dados pessoais de clientes brasileiros costuma começar avaliando uma região no Brasil, e só muda se algum critério pesar contra. Decisão deve ser registrada e revisada.'
          ),
          sl(
            'Leis aplicáveis: visão geral',
            'A LGPD (Lei 13.709/2018) trata de dados pessoais no Brasil e disciplina a transferência internacional de dados: enviar dados pessoais para fora do país exige uma base adequada prevista na lei e cuidado com o contrato com o provedor. Outras jurisdições têm regras próprias, como o GDPR europeu, e setores regulados (saúde, finanças, setor público) podem ter exigências adicionais de localização. Papéis: o controlador decide as finalidades; o operador trata os dados em nome dele; o provedor de nuvem costuma atuar como operador. Atenção: este curso dá visão geral e NÃO substitui orientação jurídica; leis mudam e cada caso tem detalhes.'
          ),
          sl(
            'Cópias, backups e registros também são dados',
            'Escolher uma região para o banco de dados não resolve tudo se as CÓPIAS saem dela. Fontes comuns de dados fora do lugar previsto: backup automático replicado em outra região para recuperação de desastres; réplicas de leitura; registros (logs) e métricas enviados a um serviço central; cache de rede de entrega de conteúdo (CDN) nas bordas; acesso de suporte do provedor; ferramentas de análise que copiam dados para outro lugar. Exemplo: banco na região A, mas backup configurado para a região B em outro país. Regra prática: inventariar TODAS as cópias e registrar onde cada uma vive.'
          ),
          sl(
            'Controles que ajudam',
            'Boas práticas: manter um inventário dos dados e de onde estão; restringir por política as regiões permitidas (a política bloqueia criar recursos fora da lista); criptografar dados em repouso, com chaves cuja guarda e controle você entende e define; ler o contrato e os termos sobre suboperadores, acesso de suporte e localização; minimizar dados pessoais enviados a serviços fora da região; e revisar periodicamente. Criptografia não troca o requisito de localização, mas reduz o impacto de acesso indevido. Veja o simulador a seguir (simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo).',
            `REGIOES_PERMITIDAS = {"sul-1", "sul-2"}

recursos = [
    {"nome": "banco-clientes", "regiao": "sul-1"},
    {"nome": "backup-clientes", "regiao": "exterior-3"},
    {"nome": "logs-app", "regiao": "sul-2"},
]

for r in recursos:
    ok = r["regiao"] in REGIOES_PERMITIDAS
    print(r["nome"], r["regiao"], "OK" if ok else "FORA DA POLITICA")

# Saída real desta execução:
# banco-clientes sul-1 OK
# backup-clientes exterior-3 FORA DA POLITICA
# logs-app sul-2 OK`
          ),
          sl(
            'Erros comuns e mini-checklist',
            'Erros frequentes: escolher a região padrão sem avaliar; esquecer o backup em outra região; enviar logs com dados pessoais a um serviço fora do país; supor que \'criptografado\' dispensa saber onde está; não registrar a decisão. Checklist: 1) quais dados pessoais ou sensíveis tratamos? 2) que lei ou contrato limita o local? 3) em que região cada recurso e cada cópia está? 4) quem opera e quem acessa? 5) há política que impede desvio? 6) quem revisa? Lembre: a resposta jurídica final cabe a quem tem competência para isso, não ao código.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma empresa grava o banco de clientes em uma região escolhida por requisito legal, mas o backup automático está configurado para outra região, em outro país. O que há de errado?', 'a', [
          'O backup é uma cópia dos dados e também tem localização: se o requisito vale para o dado, vale para a cópia',
          'Nada, porque o requisito se refere ao banco principal e o backup é tratado como recurso de infraestrutura, fora do escopo da regra de localização',
          'Basta criptografar o backup para que a localização deixe de importar para qualquer exigência',
          'O problema é de custo, pois a região do backup não tem relação com o requisito de localização'
        ], 'Cópias e backups são dados como os demais e carregam o mesmo requisito. Dizer que backup é só infraestrutura ignora que ele contém os dados; criptografia reduz risco de acesso indevido, mas não muda onde o dado está; e a região do backup pode, sim, violar o requisito, independentemente do custo.'),
        mcq('q2', 'Qual pergunta descreve melhor a SOBERANIA de dados, diferente da residência?', 'a', [
          'Qual lei e qual autoridade conseguem alcançar esse dado, considerando também quem o opera?',
          'Em qual cidade fica o prédio do data center onde o disco está instalado fisicamente?',
          'Qual é a velocidade de acesso ao dado que os usuários mais distantes da região percebem ao abrir a aplicação?',
          'Quantas cópias de segurança existem do dado e em qual intervalo de tempo são feitas?'
        ], 'Soberania trata do alcance de leis e autoridades sobre o dado, o que envolve contratos e o operador. A localização física é residência; velocidade é latência; quantidade de cópias é estratégia de backup, assuntos diferentes.'),
        mcq('q3', 'Uma loja atende só clientes de uma cidade brasileira e escolheu uma região de outro continente porque é mais barata, sem consultar mais nada. O que a análise deveria ter considerado também?', 'b', [
          'O preço mensal, já que a região escolhida não afeta a latência, a lei aplicável nem os serviços disponíveis para o contratante',
          'Latência até os usuários, requisitos legais de dados pessoais, serviços disponíveis e plano de recuperação',
          'O nome do provedor, porque ele define sozinho qual região é adequada a cada tipo de negócio',
          'A quantidade de funcionários da loja, que determina automaticamente a região permitida'
        ], 'A escolha de região envolve latência, lei, custo, serviços e resiliência. Considerar só preço ignora todos os outros critérios; o nome do provedor e o tamanho da equipe não definem a região adequada.'),
        fill('q4', 'Complete com o termo que designa a localização física onde os dados são guardados e processados.', `# residência de ___ = onde o dado fica fisicamente
politica = "dados no pais X"`, ['dados'], 'Residência de dados é a localização física onde os dados ficam e são processados.'),
        mcq('q5', 'No simulador do slide, o recurso backup-clientes aparece como FORA DA POLITICA. Por quê?', 'c', [
          'O nome do recurso contém a palavra backup, que a política proíbe em qualquer região',
          'A política só aceita um recurso por região e já havia outro em sul-1',
          'A região dele, exterior-3, não está na lista de regiões permitidas',
          'O código considera fora da política o recurso criado depois do banco'
        ], 'A verificação compara a região do recurso com o conjunto permitido; exterior-3 não está nele. O nome do recurso, a quantidade de recursos por região e a ordem de criação não entram na regra.'),
        mcq('q6', 'Sobre a LGPD e a nuvem, qual afirmação está de acordo com a visão geral do curso?', 'b', [
          'A LGPD proíbe qualquer uso de provedor de nuvem que tenha data centers em mais de um país',
          'Enviar dados pessoais para fora do país é uma transferência internacional e exige base adequada e cuidado contratual',
          'A LGPD não se aplica a dados guardados na nuvem, só a dados em servidores da própria empresa',
          'Basta o provedor ser grande para que a transferência internacional dispense qualquer análise'
        ], 'A lei disciplina a transferência internacional e pede base adequada. Ela não proíbe nuvem multi-país, vale para dados pessoais em qualquer infraestrutura e não é afastada pelo porte do provedor. Sempre vale a ressalva: isto não substitui orientação jurídica.'),
        mcq('q7', 'O que a criptografia em repouso resolve e NÃO resolve no tema de residência?', 'd', [
          'Faz o dado passar a residir no país de quem guarda a chave, independentemente do disco',
          'Elimina a necessidade de inventário, pois dado criptografado não conta como dado pessoal',
          'Resolve a residência e a soberania ao mesmo tempo, porque, sendo ilegível para terceiros, o dado passa a poder ficar em qualquer país',
          'Reduz o impacto de acesso indevido ao disco, mas não muda o país onde o dado está nem a lei aplicável'
        ], 'Criptografar protege a confidencialidade, mas o dado continua fisicamente onde está e continua sendo dado pessoal quando identifica alguém. Chave não move o disco e não dispensa inventário nem análise legal.'),
        fill('q8', 'Complete com a palavra que dá nome à decisão de escolher em qual área geográfica de data centers o recurso será criado.', `# escolher a ___ de nuvem do recurso
recurso = {"nome": "banco-clientes", "regiao": "sul-1"}`, ['região', 'regiao'], 'A escolha da região define a localização física do recurso, com impacto em lei, latência e custo.')
      ]
    },
    {
      id: 'mni-37-finops-fundamentos-e-tags',
      title: 'FinOps: fundamentos e tags',
      goal: 'Entender visibilidade de custo, etiquetas (tags), alocação por equipe, orçamentos e alertas, com um relatório fictício agrupado por tag.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O problema: custo variável sem dono',
            'Na nuvem o custo é variável e acontece a cada recurso criado: um clique pode gerar uma cobrança contínua. Sem organização, a fatura chega como um número único e ninguém sabe quem gastou o quê. FinOps é a prática de unir finanças, engenharia e negócio para entender, atribuir e otimizar os custos de nuvem de forma contínua. O primeiro passo é VISIBILIDADE: saber quanto custa cada coisa e a quem pertence. Todos os valores neste curso são fictícios, em \'unidades de custo\'.'
          ),
          sl(
            'Tags (etiquetas)',
            'Tag é uma etiqueta no formato chave=valor colocada em um recurso, como equipe=pagamentos, ambiente=producao, projeto=loja. As tags permitem filtrar e agrupar custos: \'quanto a equipe pagamentos gastou em produção?\'. Exemplo: três máquinas virtuais iguais, cada uma com a tag equipe diferente, geram três linhas de custo separáveis. Erros comuns: cada pessoa inventar um nome diferente (Equipe, equipe, time), esquecer de etiquetar e criar tags com dados pessoais (nome de pessoa) — evite: use equipe ou centro de custo, não nomes.'
          ),
          sl(
            'Alocação, showback e chargeback',
            'Alocar custos é atribuí-los a quem os causou. Showback mostra o custo a cada equipe, sem cobrar; chargeback transfere o custo para o orçamento da equipe. Custos compartilhados (rede, observabilidade) podem ser rateados por uma regra combinada, como proporcional ao uso. Recursos sem tag viram \'não alocado\' e, se esse grupo crescer, a visibilidade se perde: por isso muitas organizações definem tags obrigatórias e usam política para exigi-las na criação.'
          ),
          sl(
            'Orçamentos e alertas',
            'Orçamento é um limite de gasto planejado para um período (por exemplo mensal) por equipe, projeto ou conta. Alerta avisa quando o gasto real, ou a previsão dele, passa de certo percentual do orçamento (por exemplo 80% e 100%). Alerta NÃO impede o gasto; só avisa: quem decide agir é uma pessoa ou uma automação. Erro comum: criar o orçamento e não definir quem recebe o alerta nem o que fazer ao receber. Destinatário e plano de ação fazem parte do controle.'
          ),
          sl(
            'Simulação: relatório de custo agrupado por tag',
            'A seguir, um relatório fictício. Cada linha é um recurso com custo do mês e tags. O código soma por equipe e separa o que está sem tag. Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real de custos é muito mais complexa. Linha a linha: gastos é uma lista de dicionários; defaultdict(float) cria um total que começa em zero para qualquer chave nova; get(\'equipe\', \'SEM-TAG\') devolve a tag ou um texto padrão se ela faltar; o loop acumula e a última parte imprime em ordem alfabética e calcula o percentual sem tag.',
            `from collections import defaultdict

gastos = [
    {"recurso": "vm-loja-1", "custo": 120.0, "tags": {"equipe": "loja", "ambiente": "producao"}},
    {"recurso": "vm-loja-2", "custo": 120.0, "tags": {"equipe": "loja", "ambiente": "teste"}},
    {"recurso": "banco-pagto", "custo": 300.0, "tags": {"equipe": "pagamentos", "ambiente": "producao"}},
    {"recurso": "disco-esquecido", "custo": 80.0, "tags": {}},
]

por_equipe = defaultdict(float)
for g in gastos:
    por_equipe[g["tags"].get("equipe", "SEM-TAG")] += g["custo"]

total = sum(por_equipe.values())
for equipe in sorted(por_equipe):
    print(f"{equipe}: {por_equipe[equipe]:.2f}")
print(f"total: {total:.2f}")
print(f"sem tag: {por_equipe['SEM-TAG'] / total:.1%}")

# Saída real desta execução:
# SEM-TAG: 80.00
# loja: 240.00
# pagamentos: 300.00
# total: 620.00
# sem tag: 12.9%`
          ),
          sl(
            'Do relatório à ação',
            'O relatório mostrou 80 unidades sem dono: o disco esquecido. Sem tag, ninguém sabe se pode apagar. Ciclo FinOps: informar (visibilidade), otimizar (desligar o que sobra, ajustar tamanhos, escolher modelos de compra: próximas lições) e operar (orçamentos, alertas, revisões regulares). Atenção à privacidade: relatórios de custo e tags não devem conter dados pessoais; use identificadores de equipe e de projeto, e restrinja quem vê o detalhamento por permissão.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma fatura mensal chega com um valor único e ninguém sabe qual equipe gastou quanto. Qual medida resolve a falta de visibilidade?', 'c', [
          'Trocar a fatura mensal por uma fatura trimestral para ter menos números para analisar',
          'Pedir que cada equipe estime quanto acredita ter gasto e somar as estimativas',
          'Padronizar tags como equipe e ambiente nos recursos e agrupar o custo por elas',
          'Remover os recursos e recriá-los quando alguém reclamar do valor'
        ], 'Tags permitem filtrar e agrupar custo por responsável. Prazo trimestral só reduz a frequência da informação, estimativas não são dados medidos e apagar recursos causa interrupção sem identificar quem gastou.'),
        mcq('q2', 'Qual é o papel de um alerta de orçamento configurado em 80%?', 'd', [
          'Impedir automaticamente qualquer novo recurso quando o gasto chega ao limite definido',
          'Reduzir o preço dos recursos já criados quando o limite percentual é atingido',
          'Garantir que o gasto do mês não passe do orçamento total',
          'Avisar que o gasto atingiu 80% do planejado, para que alguém decida o que fazer'
        ], 'Alerta apenas notifica; a ação depende de pessoas ou de automação definida à parte. Ele não bloqueia gastos, não muda preços e não garante teto.'),
        mcq('q3', 'Qual diferença descreve showback e chargeback?', 'b', [
          'Showback cobra o custo da equipe; chargeback mostra relatórios sem transferência',
          'Showback mostra o custo à equipe sem cobrar; chargeback transfere o custo para o orçamento dela',
          'Showback vale apenas para a nuvem pública, enquanto chargeback é uma prática de quem opera uma nuvem privada',
          'Showback exige tags; chargeback dispensa qualquer forma de etiquetagem dos recursos'
        ], 'Showback é informativo e chargeback efetiva a cobrança interna. A inversão da primeira alternativa errada, a divisão por tipo de nuvem e a ideia de que chargeback dispensa tags não correspondem aos conceitos.'),
        fill('q4', 'Complete com o nome que se dá à etiqueta chave=valor colocada em um recurso para permitir agrupar custos.', `recurso = {"nome": "vm-loja-1", "___": {"equipe": "loja"}}`, ['tags', 'tag'], 'Tags são etiquetas chave=valor que permitem filtrar e agrupar custos por equipe, ambiente ou projeto.'),
        mcq('q5', 'No relatório do slide, qual valor aparece como total, e o que significa a linha SEM-TAG?', 'd', [
          'Total de 540.00; SEM-TAG indica o gasto dos recursos de teste, aqui 120.00',
          'Total de 620.00; SEM-TAG indica o gasto de produção, aqui 300.00',
          'Total de 80.00; SEM-TAG indica a soma dos recursos das equipes no mês, aqui 620.00',
          'Total de 620.00; SEM-TAG indica o gasto de recursos sem a tag equipe, aqui 80.00'
        ], 'A soma é 120+120+300+80 = 620. SEM-TAG agrupa o que não tem a tag equipe: apenas o disco esquecido, 80. Teste e produção são outra tag (ambiente) e o total não é o valor do grupo sem tag.'),
        mcq('q6', 'Qual tag NÃO deve ser criada por razões de privacidade?', 'c', [
          'centro-de-custo=cc-fict-01',
          'ambiente=homologacao',
          'responsavel=nome completo de uma pessoa',
          'projeto=loja-online'
        ], 'Tags aparecem em relatórios e podem ser vistas por muitos; identificar uma pessoa nelas cria exposição de dado pessoal sem necessidade. Centro de custo, ambiente e projeto são identificadores de organização, adequados.'),
        mcq('q7', 'Muitos recursos novos aparecem sem tag e o grupo \'não alocado\' cresce a cada mês. Qual medida é mais eficaz?', 'b', [
          'Aumentar o orçamento total do mês para cobrir o grupo não alocado, sem investigar de onde vêm esses recursos',
          'Exigir tags obrigatórias via política na criação do recurso e revisar os não alocados',
          'Pedir que as equipes lembrem de etiquetar, sem verificação posterior',
          'Excluir o relatório de custos para que ninguém se preocupe com o grupo sem dono'
        ], 'Exigir por política impede o problema na origem e a revisão cuida do que sobrou. Aumentar orçamento esconde, lembrar sem verificar não escala e apagar o relatório elimina visibilidade.'),
        fill('q8', 'Complete com o termo que designa o limite de gasto planejado para um período, ao qual os alertas se referem.', `# alerta quando gasto >= 80% do ___
limite_mensal = 1000.0`, ['orçamento', 'orcamento'], 'Orçamento é o limite planejado de gasto para o período; alertas comparam o gasto real ou previsto com ele.')
      ]
    },
    {
      id: 'mni-38-modelos-de-compra-sob-demanda-reservado-e-spot',
      title: 'Modelos de compra: sob demanda, reservado e spot',
      goal: 'Comparar sob demanda, compromisso (reserva) e capacidade ociosa interruptível, e saber quando cada um compensa.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Três jeitos de comprar o mesmo recurso',
            'O mesmo tipo de máquina virtual pode ser comprado de formas diferentes, com preço por hora diferente em troca de condições diferentes. Sob demanda: paga-se pelo que usa, sem compromisso, com o preço unitário mais alto. Compromisso (também chamado reserva ou plano de economia): você se compromete a pagar por certa capacidade por um prazo (por exemplo um ou três anos) e ganha desconto. Spot (capacidade ociosa interruptível): o provedor vende capacidade que sobrou com grande desconto, mas pode retomá-la com pouco aviso. Nomes e regras exatos variam por provedor: confira a documentação na versão em uso.'
          ),
          sl(
            'Sob demanda: flexibilidade',
            'Vantagem: começa e para quando quiser, sem prever uso; ideal para experimentos, cargas novas e picos imprevisíveis. Desvantagem: o preço unitário é o mais alto. Exemplo: um teste de duas semanas de um sistema novo, cujo futuro ainda é incerto. Erro comum: manter em sob demanda, por anos, uma carga estável e previsível, pagando mais do que o necessário.'
          ),
          sl(
            'Compromisso (reserva): previsibilidade',
            'Você aceita pagar pela capacidade durante todo o prazo, USANDO OU NÃO, e em troca o preço por hora é menor. Faz sentido para carga estável e previsível: bancos de dados de produção, serviços que ficam ligados sempre. Risco: se a necessidade cair ou mudar, você continua pagando; por isso o compromisso deve cobrir a base estável e não o pico. Dica: comprometa só o que você tem certeza de que usará.'
          ),
          sl(
            'Spot: barato, mas interrompível',
            'A capacidade spot custa muito menos, porque o provedor pode retirá-la quando precisar dela de volta. Serve para trabalho tolerante a interrupção: processamento em lote, renderização, treino de modelos com pontos de salvamento (checkpoints), testes. NÃO serve para o banco de dados de produção nem para um serviço que não pode cair sem plano. Quem usa spot precisa projetar para falhar: guardar progresso, dividir o trabalho em pedaços e repetir os que foram interrompidos.'
          ),
          sl(
            'Simulação: quando cada modelo compensa',
            'Em unidades de custo fictícias: sob demanda 1.00 por hora usada; reservado 0.60 por hora para as 730 horas do mês, usando ou não; spot 0.30 por hora usada (sem contar o custo de refazer o trabalho interrompido, que a simulação não modela). Simulação didática em Python puro: o conceito é o mesmo, a tabela de preços real é muito mais complexa e varia. Linha a linha: PRECO guarda os valores por hora; a função custo recebe as horas usadas e devolve o custo mensal de cada modelo; o reservado multiplica por 730 sempre; o loop compara dois cenários.',
            `HORAS_MES = 730
PRECO = {"sob demanda": 1.00, "reservado": 0.60, "spot": 0.30}

def custo(horas_usadas):
    return {
        "sob demanda": PRECO["sob demanda"] * horas_usadas,
        "reservado": PRECO["reservado"] * HORAS_MES,
        "spot": PRECO["spot"] * horas_usadas,
    }

for nome, uso in (("carga constante", 730), ("carga ocasional", 200)):
    print(nome)
    for modelo, valor in custo(uso).items():
        print("  ", modelo, f"{valor:.2f}")
print("ponto de equilibrio reservado x sob demanda:", 0.60 * HORAS_MES / 1.00, "horas")

# Saída real desta execução:
# carga constante
#    sob demanda 730.00
#    reservado 438.00
#    spot 219.00
# carga ocasional
#    sob demanda 200.00
#    reservado 438.00
#    spot 60.00
# ponto de equilibrio reservado x sob demanda: 438.0 horas`
          ),
          sl(
            'Lendo o resultado',
            'Carga constante (730 horas): o reservado custa 438 contra 730 do sob demanda, e o spot 219. Carga ocasional (200 horas): o sob demanda custa 200, bem menos que os 438 do reservado, porque este cobra o mês inteiro. O ponto de equilíbrio entre reservado e sob demanda é 438 horas (60% do mês): acima disso, a reserva compensa; abaixo, não. O spot seria o mais barato nos dois casos, mas só se o trabalho aguenta interrupções. Escolha: base estável = reserva; variável e imprevisível = sob demanda; tolerante a interrupção = spot; e combine os três na mesma arquitetura.'
          ),
          sl(
            'Boas práticas e erros comuns',
            'Boas práticas: medir o uso antes de se comprometer; começar comprometendo uma fração da base estável; revisar o uso periodicamente; combinar modelos; automatizar a retomada em spot. Erros comuns: reservar sem medir; reservar para o pico; usar spot em serviço crítico sem plano; esquecer que reservas têm prazo e podem vencer, voltando ao preço sob demanda sem aviso suficiente. Tudo isto entra na rotina de FinOps, com visibilidade por tags (lição anterior).'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma equipe vai rodar um sistema novo por duas semanas e ainda não sabe se continuará. Qual modelo de compra é o mais adequado?', 'a', [
          'Sob demanda, porque não exige compromisso e acompanha um uso incerto',
          'Reserva de três anos, porque o desconto é maior quanto maior for o prazo contratado',
          'Spot, porque o sistema novo certamente tolera ser interrompido a qualquer instante',
          'Qualquer um, já que o custo total é idêntico nos três modelos para uso curto'
        ], 'Uso incerto e curto pede flexibilidade. Reserva longa gera pagamento sem uso se o projeto parar; spot só serve se o serviço tolera interrupção, o que não se supõe; e o custo total claramente não é idêntico.'),
        mcq('q2', 'Qual característica define a capacidade spot?', 'c', [
          'Preço fixo garantido por três anos, protegido contra qualquer mudança no uso ou na tabela do provedor',
          'Capacidade dedicada que o provedor não pode reaver do cliente',
          'Preço bem menor porque o provedor pode retomar a capacidade com pouco aviso',
          'Uso gratuito até o limite de horas definido pelo contrato anual'
        ], 'Spot é capacidade ociosa vendida com desconto e interrompível. As demais descrições correspondem a reserva (preço fixo por prazo), a garantia inexistente de exclusividade e a camadas gratuitas, que são outra coisa.'),
        mcq('q3', 'Na simulação, uma máquina é usada por 200 horas no mês. Por que o reservado custa 438 e o sob demanda 200?', 'a', [
          'O reservado cobra as 730 horas do mês a 0.60, usando ou não; o sob demanda cobra só as 200 horas a 1.00',
          'O reservado cobra 200 horas a 0.60 e soma uma taxa fixa de 318 por mês de contrato',
          'O sob demanda tem desconto automático por pouco uso, que o reservado não recebe',
          'Há um erro no código, pois o reservado não poderia custar mais que o sob demanda'
        ], '0.60 x 730 = 438 e 1.00 x 200 = 200. Reserva paga o prazo todo; não há taxa fixa separada, nem desconto escondido por pouco uso, e o resultado não é erro: o reservado só compensa acima do equilíbrio.'),
        fill('q4', 'Complete com o nome do modelo de compra em que você paga apenas pelo que usa, sem compromisso.', `modelo = "sob ___"  # pague pelo uso, sem compromisso de prazo`, ['demanda'], 'Sob demanda é o modelo de pagar pelo uso sem compromisso, com o preço unitário mais alto.'),
        mcq('q5', 'Um serviço de banco de dados de produção, estável e sempre ligado, tem uso previsível por anos. Qual combinação é mais razoável?', 'b', [
          'Spot para o banco, porque é o modelo mais barato e a produção tolera paradas curtas',
          'Compromisso cobrindo a base estável, mantendo sob demanda só para picos imprevistos',
          'Sob demanda em todo o período, porque assim não haverá chance de pagar por capacidade ociosa',
          'Não há modelo disponível, pois serviços de banco de dados não podem ser comprados por uso'
        ], 'Carga estável de produção combina com reserva na base e flexibilidade para extras. Spot arrisca interrupção do banco; só sob demanda custa mais por anos; e bancos podem, sim, ser comprados por uso ou compromisso.'),
        mcq('q6', 'Qual tipo de trabalho combina melhor com spot?', 'a', [
          'Processamento em lote que salva o progresso e pode repetir os pedaços interrompidos',
          'Atendimento de pagamentos em tempo real que não pode perder requisições',
          'Banco de dados principal de um aplicativo de saúde com atendimento ininterrupto',
          'Servidor de autenticação que os demais serviços consultam a cada acesso e que não pode ficar fora do ar'
        ], 'Spot exige tolerância a interrupção, o que lotes com checkpoints têm. Pagamentos em tempo real, banco principal e autenticação central pioram muito se desaparecem sem aviso.'),
        mcq('q7', 'Uma empresa reservou capacidade para o PICO de fim de ano durante três anos. Qual é o risco principal?', 'a', [
          'Pagar o ano inteiro por capacidade usada só em poucos dias, perdendo o equilíbrio de 60% de uso',
          'O provedor retomar a capacidade reservada sem aviso quando houver demanda de outros clientes',
          'Perder o direito de usar capacidade sob demanda em todos os períodos enquanto durar o contrato de reserva',
          'Os dados serem apagados quando o uso fica abaixo do mínimo definido'
        ], 'Reserva se paga usada ou não; para carga que existe poucos dias, o uso fica abaixo do ponto de equilíbrio e o custo supera o sob demanda. Retomada sem aviso é característica do spot; reservar não proíbe usar outros modelos nem apaga dados.'),
        fill('q8', 'Complete com a palavra que designa o compromisso de pagar por certa capacidade por um prazo em troca de desconto.', `# compromisso de uso por 1 ou 3 anos = capacidade ___
modelo = "reservado"`, ['reservada', 'reservado', 'reserva'], 'A reserva é o compromisso de prazo que dá desconto por pagar a capacidade, usada ou não.')
      ]
    },
    {
      id: 'mni-39-tco-nuvem-ou-on-premises',
      title: 'TCO: nuvem ou on-premises',
      goal: 'Calcular o custo total de propriedade comparando nuvem e infraestrutura própria, com os limites dessa comparação.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é TCO',
            'TCO (Total Cost of Ownership, custo total de propriedade) é a soma de TODOS os custos de ter e operar algo ao longo de um período, não só o preço de compra. On-premises (ou local) significa infraestrutura própria, em data center da organização. Comparar \'nuvem x on-premises\' só pelo preço do servidor é um erro clássico: o servidor é só uma parte. A comparação justa usa o mesmo período (por exemplo três anos) e o mesmo requisito (mesma carga, mesma disponibilidade).'
          ),
          sl(
            'O que entra na conta on-premises',
            'Hardware (servidores, armazenamento, rede) e sua renovação; energia, refrigeração e espaço físico; pessoal para instalar, operar e dar plantão; licenças de software; manutenção e suporte; e a ociosidade, porque o hardware costuma ser dimensionado para o pico e passa a maior parte do tempo subutilizado, mas o pagamento é integral. Exemplo: comprar para atender o pico de Natal e deixar a capacidade parada nos outros meses.'
          ),
          sl(
            'O que entra na conta na nuvem',
            'Consumo (computação, armazenamento, tráfego de saída, serviços gerenciados), que varia com o uso; pessoal (menos tarefas de hardware, mais de arquitetura, segurança e FinOps); licenças; treinamento; e custo único de migração (planejar, copiar dados, reescrever partes). Armadilhas: tráfego de saída, ambientes esquecidos ligados, serviço com cobrança por uso sem orçamento. A nuvem troca custo inicial alto (CapEx) por custo contínuo (OpEx), o que muda o fluxo de caixa.'
          ),
          sl(
            'Simulação: conta fictícia de três anos',
            'Valores fictícios, em unidades de custo, para três anos. Simulação didática em Python puro: o conceito é o mesmo, a conta real é muito mais complexa. Linha a linha: dois dicionários listam as categorias de cada opção; sum soma os valores; no segundo cenário o consumo da nuvem é multiplicado por 1.5 (uso maior que o previsto) e o pessoal sobe para refletir mais operação, mostrando como a conclusão depende das premissas.',
            `onprem = {"hardware": 300, "energia e espaco": 60, "pessoal": 150, "licencas": 30}
nuvem = {"consumo": 330, "pessoal": 90, "licencas": 30, "migracao": 60}

print("on-premises:", sum(onprem.values()))
print("nuvem (cenario base):", sum(nuvem.values()))

nuvem_alto = dict(nuvem)
nuvem_alto["consumo"] = nuvem["consumo"] * 1.5
nuvem_alto["pessoal"] = nuvem["pessoal"] * 2
print("nuvem (consumo 1.5x, pessoal 2x):", sum(nuvem_alto.values()))

# Saída real desta execução:
# on-premises: 540
# nuvem (cenario base): 510
# nuvem (consumo 1.5x, pessoal 2x): 765.0`
          ),
          sl(
            'Limites da comparação',
            'O resultado 540 x 510 parece indicar vantagem pequena da nuvem, mas no cenário de uso maior a nuvem passa de 540. Lições: (1) a conclusão depende das premissas, então mostre-as e teste variações (análise de sensibilidade); (2) alguns benefícios não entram no número: velocidade de entrega, elasticidade, redução de risco, acesso a serviços gerenciados; (3) alguns custos também não: dependência de fornecedor (lock-in), custo de saída, exigências legais; (4) valores reais mudam e dependem do contrato; use sempre as tabelas atuais da documentação do provedor. TCO apoia a decisão; não é a decisão.'
          ),
          sl(
            'Boas práticas',
            'Defina período e requisitos iguais para as duas opções; liste categorias de custo antes de pôr números; incorpore ociosidade e crescimento; inclua o custo de pessoas; some migração e saída; faça pelo menos três cenários (otimista, base, pessimista); revise depois da implantação comparando previsto e real. Erro comum: comparar o preço de uma máquina virtual com o de um servidor físico e esquecer energia, pessoal e substituição.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma empresa compara o preço de um servidor físico com a mensalidade de uma máquina virtual e conclui que o servidor é mais barato. O que faltou na análise?', 'c', [
          'Nada, pois o preço de compra de um item determina o custo total durante a sua vida útil',
          'Trocar a unidade de comparação por anos de garantia, que é o único critério usado em TCO',
          'Incluir energia, espaço, pessoal, ociosidade, renovação e demais categorias no custo total dos dois lados',
          'Considerar o consumo de internet, que é a principal diferença real entre as duas opções'
        ], 'TCO soma todos os custos no período. O preço de compra é só parte; garantia não substitui custo; e rede não é a única diferença.'),
        mcq('q2', 'O que significa o termo on-premises?', 'd', [
          'Qualquer serviço acessado por navegador, independentemente de quem o opera',
          'Servidor alugado de um provedor com contrato de um ano',
          'Rede de entrega de conteúdo distribuída pelas bordas da internet',
          'Infraestrutura mantida em local próprio da organização, sob sua operação'
        ], 'On-premises é infraestrutura local, própria. Serviço por navegador pode ser SaaS, aluguel é nuvem e CDN é outro tema.'),
        mcq('q3', 'Na simulação, por que o total da nuvem no segundo cenário (consumo 1.5x e pessoal 2x) supera o on-premises?', 'c', [
          'O código soma o custo de hardware da nuvem, que não existe no primeiro cenário',
          'A migração é multiplicada por 1.5 e passa a dominar o total',
          'Consumo vai a 495 e pessoal a 180, e a soma com licenças e migração chega a 765, acima de 540',
          'O on-premises recebe um desconto automático, que é subtraído do total no segundo cenário da simulação'
        ], '495 + 180 + 30 + 60 = 765, acima dos 540 do on-premises, por causa do consumo e do pessoal maiores. Não há hardware na coluna da nuvem, a migração não é multiplicada e não existe desconto automático no on-premises.'),
        fill('q4', 'Complete com o termo que a sigla TCO resume, usando a palavra que falta: custo total de ___.', `# TCO = custo total de ___
tco = hardware + energia + pessoal + licencas`, ['propriedade'], 'TCO é Total Cost of Ownership, custo total de propriedade.'),
        mcq('q5', 'Por que a comparação de TCO deve usar o mesmo período e os mesmos requisitos nas duas opções?', 'a', [
          'Para que as duas opções entreguem a mesma coisa e o resultado possa ser comparado de forma justa',
          'Porque o período define qual provedor será escolhido, independente do resultado da conta',
          'Porque requisitos diferentes tornam a nuvem mais cara em qualquer comparação, o que invalidaria a análise por completo',
          'Porque o TCO só aceita números inteiros e períodos de exatamente doze meses'
        ], 'Sem a mesma base, compara-se maçã com laranja. O período não escolhe provedor, requisitos diferentes não favorecem sempre um lado e TCO não impõe doze meses.'),
        mcq('q6', 'Qual alternativa descreve um benefício da nuvem que NÃO aparece diretamente na soma do TCO?', 'd', [
          'O preço por hora de uma máquina virtual, que já entra no item consumo',
          'O custo de energia do data center, que aparece no cálculo do on-premises',
          'A licença de software, que aparece nas duas colunas da conta',
          'Rapidez para criar ambientes e ajustar capacidade quando a demanda muda'
        ], 'Agilidade e elasticidade são benefícios não monetários diretos. Preço por hora, energia e licenças são custos contabilizados.'),
        mcq('q7', 'Dois cenários de TCO dão resultados opostos quando o consumo previsto muda. O que isso indica?', 'd', [
          'O cálculo está errado, porque um bom TCO deve dar o mesmo resultado em qualquer cenário, independentemente das premissas',
          'Deve-se escolher o cenário mais otimista para a nuvem e descartar o outro',
          'O TCO é inútil e a decisão deve ser tomada pela preferência da equipe',
          'A conclusão é sensível às premissas; é preciso mostrá-las e testar variações antes de decidir'
        ], 'Sensibilidade é natural em previsões; apresentar premissas e variações dá robustez. Resultado idêntico em todos os cenários seria suspeito, escolher só o otimista é viés e o TCO continua útil como apoio.'),
        fill('q8', 'Complete com o nome do custo do hardware dimensionado para o pico e parado no resto do tempo.', `# hardware comprado para o pico fica com muita ___ no resto do ano
custo_oculto = "ociosidade"`, ['ociosidade'], 'Ociosidade é a capacidade paga e parada; ela pesa no on-premises, onde o hardware é comprado para o pico.')
      ]
    },
    {
      id: 'mni-40-capacidade-e-orcamentos',
      title: 'Capacidade e orçamentos',
      goal: 'Fazer uma previsão simples de crescimento, aplicar margem, considerar picos e traduzir tudo em orçamento mensal.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Planejar capacidade na nuvem',
            'Capacidade é quanto trabalho o sistema consegue atender (requisições por segundo, usuários simultâneos, gigabytes). Planejar capacidade é estimar quanto será necessário e quando, para ter o suficiente sem pagar por sobras. Na nuvem é possível ajustar rápido, mas planejar continua importante: cotas de serviço, tempo de preparo, orçamento e compromissos de compra dependem de uma previsão. Duas falhas opostas: faltar capacidade (lentidão, indisponibilidade) e sobrar demais (desperdício).'
          ),
          sl(
            'Previsão simples de crescimento',
            'O método mais simples: partir do uso atual e aplicar uma taxa de crescimento composta. Se hoje a demanda é 100 unidades e cresce 8% ao mês, o mês seguinte é 100 x 1.08 = 108, e o seguinte 108 x 1.08. Composta significa que cada mês cresce sobre o anterior (juros sobre juros). A taxa vem de dados históricos, não de otimismo. Erros comuns: usar crescimento linear quando é composto, e projetar muito longe: quanto mais distante o prazo, maior a incerteza, então revise a previsão todo mês.'
          ),
          sl(
            'Picos e margem de segurança',
            'A demanda média não é a que derruba o sistema: é o pico. Fator de pico é a razão entre o maior uso e a média (por exemplo 1.5: o pico é 50% acima da média). Margem de segurança (por exemplo 20%) é um espaço extra para imprevistos. Capacidade planejada = demanda média x fator de pico x (1 + margem). Atenção: com autoscaling (visto antes) parte do pico pode ser atendida sob demanda, mas há limites de velocidade e de cota; por isso a base e o teto precisam ser planejados.'
          ),
          sl(
            'Do cálculo ao orçamento',
            'Orçamento mensal = capacidade planejada x custo por unidade de capacidade, somado a custos fixos (por exemplo armazenamento e rede) e a uma reserva para imprevistos. A conta deve ser refeita quando a previsão mudar. Também vale separar a parte base (candidata a compromisso, vista na lição de modelos de compra) da parte variável (sob demanda). Mostre sempre as premissas junto do número: taxa, fator de pico, margem, custo unitário.'
          ),
          sl(
            'Simulação: previsão e orçamento de seis meses',
            'Valores fictícios em unidades. Simulação didática em Python puro: o conceito é o mesmo, previsões reais usam mais dados e métodos. Linha a linha: demanda_atual, crescimento, pico e margem são as premissas; o loop calcula, para cada mês, a demanda média composta, a capacidade planejada e o custo mensal a 2.00 por unidade de capacidade; round limita as casas decimais na impressão.',
            `demanda_atual = 100.0
crescimento = 0.08   # 8% ao mes
fator_pico = 1.5
margem = 0.20
custo_unidade = 2.00

for mes in range(0, 7):
    media = demanda_atual * (1 + crescimento) ** mes
    capacidade = media * fator_pico * (1 + margem)
    custo = capacidade * custo_unidade
    print(f"mes {mes}: media={media:.1f} capacidade={capacidade:.1f} custo={custo:.1f}")

# Saída real desta execução:
# mes 0: media=100.0 capacidade=180.0 custo=360.0
# mes 1: media=108.0 capacidade=194.4 custo=388.8
# mes 2: media=116.6 capacidade=210.0 custo=419.9
# mes 3: media=126.0 capacidade=226.7 custo=453.5
# mes 4: media=136.0 capacidade=244.9 custo=489.8
# mes 5: media=146.9 capacidade=264.5 custo=529.0
# mes 6: media=158.7 capacidade=285.6 custo=571.3`
          ),
          sl(
            'Lendo o resultado e agindo',
            'No mês 0 a capacidade planejada é 100 x 1.5 x 1.2 = 180, e o custo 360. Em seis meses, a demanda quase dobra (1.08 elevado a 6 ≈ 1.59) e o custo acompanha. Ações: confirmar a taxa com dados reais, avisar finanças da tendência, pedir aumento de cotas antes de precisar, decidir o que comprometer (a base do mês 0) e o que deixar sob demanda. Revisão mensal compara previsto e real e ajusta as premissas.'
          ),
          sl(
            'Erros comuns',
            'Planejar só pela média e esquecer o pico; esquecer o crescimento; esquecer custos fixos e de tráfego; usar uma única previsão sem cenários (faça otimista, base e pessimista); nunca revisar; e comprometer capacidade por anos com base em previsão fraca. Um bom orçamento tem dono, alertas (lição de FinOps) e revisão periódica.'
          )
        ]
      },
      questions: [
        mcq('q1', 'A demanda atual é 100 unidades e cresce 8% ao mês de forma composta. Qual é, aproximadamente, a demanda no mês seguinte e no seguinte a esse?', 'b', [
          '108 e depois 116, porque o crescimento soma 8 unidades fixas a cada mês, como em uma progressão linear',
          '108 e depois 116,64, porque cada mês cresce sobre o valor do mês anterior',
          '108 e depois 108, porque o crescimento ocorre uma única vez',
          '116 e depois 132, porque a taxa é aplicada duas vezes no primeiro mês'
        ], 'Crescimento composto: 100 x 1.08 = 108 e 108 x 1.08 = 116,64. Somar 8 fixo é linear e dá 116; crescer uma vez só e dobrar a taxa não correspondem ao enunciado.'),
        mcq('q2', 'Por que dimensionar só pela demanda média é arriscado?', 'a', [
          'Porque o sistema falha nos picos, que são maiores que a média',
          'Porque a média é maior que o pico em sistemas na nuvem',
          'Porque a nuvem não permite contar usuários, só máquinas',
          'Porque a média só pode ser calculada com dados de um ano completo'
        ], 'O que derruba o serviço é o pico. A média não supera o pico, a nuvem permite medir usuários e a média pode ser calculada com períodos menores.'),
        mcq('q3', 'Com demanda média de 200, fator de pico 1.5 e margem de 20%, qual é a capacidade planejada?', 'd', [
          '300 unidades, que é a média multiplicada pelo fator de pico, sem margem',
          '240 unidades, que é a média somada à margem de 20% sem considerar o pico',
          '420 unidades, que é a média multiplicada por 1.5 e somada a mais 60 de margem fixa',
          '360 unidades, que é 200 x 1.5 = 300, acrescidos de 20% de margem'
        ], '200 x 1.5 x 1.2 = 360. Ignorar a margem dá 300, ignorar o pico dá 240 e somar uma margem fixa de 60 não segue a fórmula da lição.'),
        fill('q4', 'Complete com o nome da razão entre o maior uso e o uso médio (por exemplo 1.5).', `capacidade = media * fator_pico * (1 + margem)
# fator de ___ = maior uso dividido pelo uso medio`, ['pico'], 'O fator de pico é a razão entre o maior uso e a média, usada para dimensionar para o pior momento.'),
        mcq('q5', 'Um orçamento é entregue sem explicar taxa de crescimento, fator de pico, margem ou custo unitário. Qual é o problema?', 'a', [
          'Sem as premissas, ninguém consegue avaliar nem revisar o número quando a realidade mudar',
          'Não há problema, porque orçamentos devem ser apresentados como um valor final',
          'As premissas são confidenciais por lei e não podem ser descritas no mesmo documento do orçamento apresentado',
          'Premissas só interessam ao provedor de nuvem, não à organização contratante'
        ], 'Premissas são a parte revisável do orçamento. Orçamento só com valor final esconde riscos; não há lei geral que as proíba e elas interessam a quem decide e paga.'),
        mcq('q6', 'Qual é a vantagem de fazer cenários otimista, base e pessimista?', 'b', [
          'Garantir que o cenário base corresponderá exatamente ao que vai ocorrer no futuro com a demanda real',
          'Mostrar a faixa de resultados e preparar a organização para variações da demanda',
          'Reduzir o custo do provedor quando o cenário pessimista for descartado',
          'Eliminar a necessidade de revisar a previsão nos meses seguintes'
        ], 'Cenários expressam incerteza e permitem decisões robustas. Eles não garantem o futuro, não mudam preços e não dispensam revisão.'),
        mcq('q7', 'Uma equipe vê que a demanda real está crescendo mais rápido que os 8% previstos. O que fazer?', 'a', [
          'Atualizar a taxa com os dados reais, refazer a previsão e o orçamento e avisar as partes interessadas',
          'Manter a previsão original para não gerar confusão entre as equipes',
          'Cancelar o monitoramento, pois a previsão já foi aprovada e não deve ser alterada',
          'Comprometer imediatamente a capacidade máxima por três anos sem nova análise'
        ], 'Previsões são revisadas com dados. Manter o erro, abandonar o monitoramento ou comprometer o máximo sem análise aumentam o risco de falta ou de desperdício.'),
        fill('q8', 'Complete com o nome do espaço extra adicionado à capacidade para imprevistos (por exemplo 20%).', `capacidade = media * fator_pico * (1 + ___)
margem_seguranca = 0.20`, ['margem'], 'A margem de segurança é o percentual extra reservado para imprevistos.')
      ]
    },
    {
      id: 'mni-41-infraestrutura-como-codigo-visao',
      title: 'Infraestrutura como código: visão geral',
      goal: 'Entender declarativo x imperativo, repetibilidade, revisão, versionamento e estado desejado, com um reconciliador simples.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O problema de criar tudo clicando',
            'Criar recursos de nuvem pelo painel é rápido, mas não deixa registro, é difícil de repetir e gera diferenças entre ambientes (\'funciona em teste, mas produção é diferente\'). Infraestrutura como código (IaC, Infrastructure as Code) é descrever a infraestrutura em arquivos de texto que um programa lê e aplica. O arquivo passa a ser a fonte da verdade: quem quiser saber como o ambiente é, lê o arquivo. Segurança: nesses arquivos NUNCA se guardam segredos; use um gerenciador de segredos.'
          ),
          sl(
            'Declarativo x imperativo',
            'Imperativo descreve PASSOS: \'crie a máquina, depois crie o disco, depois ligue um ao outro\'. Declarativo descreve o RESULTADO desejado: \'quero uma máquina de tamanho médio com um disco de 50 GB\'. Uma ferramenta declarativa compara o desejado com o que existe e calcula sozinha o que criar, alterar ou remover. Vantagem do declarativo: rodar duas vezes dá o mesmo resultado (idempotência) e você não precisa saber o estado atual. Exemplo do dia a dia: pedir \'dois cafés\' (declarativo) em vez de ensinar o barista passo a passo.'
          ),
          sl(
            'Repetibilidade, revisão e versionamento',
            'Repetibilidade: o mesmo arquivo gera ambientes iguais (desenvolvimento, homologação, produção), reduzindo surpresas. Revisão: mudanças de infraestrutura passam por revisão de outra pessoa antes de valerem, como o código de um aplicativo, evitando erros e mudanças indevidas. Versionamento: o arquivo fica em um controle de versão (Git); cada mudança tem autor, data e motivo, e é possível voltar a uma versão anterior. Isto também é bom para auditoria. Evite alterar manualmente no painel recursos controlados por código: a diferença que surge se chama desvio (drift).'
          ),
          sl(
            'Estado desejado e reconciliação',
            'Estado desejado é o que o arquivo descreve; estado atual é o que realmente existe. Reconciliar é calcular a diferença e aplicá-la até que os dois coincidam. A ferramenta mostra um plano antes de agir (o que será criado, alterado, destruído), e uma pessoa revisa. Cuidado: \'destruir\' pode apagar dados; planos devem ser lidos com atenção, e dados importantes precisam de backup e de proteção contra exclusão acidental.'
          ),
          sl(
            'Simulação: um reconciliador simples',
            'Simulação didática em Python puro: o conceito é o mesmo, ferramentas reais são muito mais complexas. Linha a linha: desejado e atual são dicionários nome -> configuração; plano compara os dois e lista criações, atualizações e remoções; aplicar altera o dicionário atual; rodar de novo mostra que, quando atual = desejado, não há mudanças (idempotência).',
            `desejado = {
    "vm-web": {"tamanho": "medio", "qtd": 2},
    "fila-pedidos": {"retencao_dias": 4},
}
atual = {
    "vm-web": {"tamanho": "pequeno", "qtd": 2},
    "disco-velho": {"gb": 50},
}

def plano(desejado, atual):
    acoes = []
    for nome, cfg in desejado.items():
        if nome not in atual:
            acoes.append(("criar", nome))
        elif atual[nome] != cfg:
            acoes.append(("atualizar", nome))
    for nome in atual:
        if nome not in desejado:
            acoes.append(("remover", nome))
    return acoes

def aplicar(acoes):
    for acao, nome in acoes:
        if acao == "remover":
            del atual[nome]
        else:
            atual[nome] = dict(desejado[nome])

p1 = plano(desejado, atual)
print("1a execucao:", p1)
aplicar(p1)
print("2a execucao:", plano(desejado, atual))

# Saída real desta execução:
# 1a execucao: [('atualizar', 'vm-web'), ('criar', 'fila-pedidos'), ('remover', 'disco-velho')]
# 2a execucao: []`
          ),
          sl(
            'Ferramentas e o curso futuro',
            'Existem várias ferramentas de IaC (por exemplo Terraform, OpenTofu, Pulumi e serviços de modelos próprios de cada provedor). Aqui elas são apenas ilustrativas: sintaxe e comportamento mudam entre versões, então consulte a documentação na versão em uso; nada disso foi executado nesta máquina. Um arquivo declarativo típico (ilustrativo, não executado aqui) seria algo como: recurso \'maquina_virtual\' com nome, tamanho e rede. IaC merece um curso próprio e aparece como curso futuro do catálogo; aqui você só precisa do modelo mental.'
          ),
          sl(
            'Boas práticas',
            'Mantenha tudo em Git e use revisão; separe estado de ambiente por ambiente; proteja o arquivo de estado (pode conter informações sensíveis) com acesso restrito e criptografia; nunca coloque segredos no código; aplique mudanças por um pipeline com permissões mínimas (próxima lição); detecte desvio periodicamente; e teste primeiro em ambiente de homologação. Erros comuns: editar no painel \'só dessa vez\', aplicar sem ler o plano e guardar senha no arquivo.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a diferença entre abordagem declarativa e imperativa?', 'a', [
          'Declarativa descreve o resultado desejado; imperativa descreve os passos para chegar lá',
          'Declarativa descreve os passos de execução; imperativa descreve o resultado final',
          'Declarativa só funciona em nuvem pública; imperativa só funciona em servidores locais',
          'Declarativa exige interface gráfica; imperativa só funciona por linha de comando'
        ], 'Declarativo diz \'o que\'; imperativo diz \'como\'. A inversão proposta na segunda alternativa está trocada, e o tipo de nuvem ou de interface não define a abordagem.'),
        mcq('q2', 'O que significa dizer que uma ferramenta declarativa é idempotente?', 'c', [
          'Cada execução cria uma cópia adicional dos recursos descritos no arquivo',
          'A ferramenta apaga os recursos existentes antes de recriá-los a cada execução, para partir de um estado limpo',
          'Aplicar o mesmo arquivo duas vezes dá o mesmo resultado, sem criar duplicatas',
          'A ferramenta não precisa ser executada, pois o arquivo se aplica sozinho'
        ], 'Idempotência é produzir o mesmo estado ao repetir a aplicação. Duplicar, apagar tudo a cada rodada ou aplicar sozinho não descrevem esse conceito.'),
        mcq('q3', 'No simulador, qual é a saída da segunda execução e o que ela mostra?', 'd', [
          'Uma lista com criar e remover novamente, mostrando que a ferramenta repete as ações',
          'Uma lista com atualizar vm-web, mostrando que a máquina cresce a cada rodada',
          'Uma mensagem de erro, mostrando que o plano só pode ser executado uma vez',
          'Uma lista vazia, mostrando que o estado atual já coincide com o desejado'
        ], 'Depois de aplicar, atual = desejado, então não há ação a fazer; é a idempotência. As outras respostas descrevem comportamentos que o código não tem.'),
        fill('q4', 'Complete com o nome do estado que o arquivo de infraestrutura descreve e que a ferramenta tenta alcançar.', `# a ferramenta compara o estado atual com o estado ___
plano = diferenca(desejado, atual)`, ['desejado'], 'O estado desejado é o que o arquivo declara; a reconciliação calcula a diferença para o estado atual.'),
        mcq('q5', 'Alguém altera manualmente no painel um recurso que é controlado por código. Qual problema isso causa?', 'b', [
          'Não há problema, pois o painel atualiza o arquivo de código automaticamente em seguida',
          'Desvio (drift): o recurso real diverge do arquivo e a mudança pode ser sobrescrita ou esquecida',
          'A nuvem passa a cobrar o dobro por qualquer recurso modificado fora do código',
          'O Git apaga o histórico do arquivo para evitar conflito entre a versão do painel e a versão do repositório'
        ], 'Alterações fora do código criam diferença entre o real e o declarado. Painel não atualiza o arquivo sozinho, a cobrança dobrada não é consequência prevista e o Git não apaga histórico por isso.'),
        mcq('q6', 'Por que mudanças de infraestrutura devem passar por revisão antes de serem aplicadas?', 'a', [
          'Para que outra pessoa perceba erros e mudanças indevidas, como remover um banco por engano',
          'Porque a revisão torna o código mais curto e simples, o que reduz a cobrança feita pelo provedor de nuvem',
          'Porque sem revisão o arquivo não pode ser guardado em controle de versão',
          'Porque a revisão é exigência técnica do provedor para aceitar o arquivo'
        ], 'Revisão é um controle humano contra erros. Ela não reduz cobrança por si só, não é condição do Git e não é exigência do provedor.'),
        mcq('q7', 'Qual cuidado vale para o arquivo de infraestrutura e para o arquivo de estado?', 'c', [
          'Publicar o arquivo de estado em repositório aberto para facilitar a colaboração',
          'Guardar senhas em variáveis dentro do arquivo, contanto que o nome da variável seja difícil de adivinhar por terceiros',
          'Não pôr segredos no código e restringir o acesso ao estado, que pode conter informação sensível',
          'Remover o controle de versão para evitar que o histórico revele os recursos'
        ], 'Segredos pertencem a um gerenciador de segredos, e o estado é sensível e deve ser protegido. Tornar público, esconder senha com nome difícil ou abandonar o versionamento só piora a segurança e a rastreabilidade.'),
        fill('q8', 'Complete com a sigla em inglês de Infrastructure as Code, usada para descrever a infraestrutura em arquivos.', `# descrever a infraestrutura em arquivos de texto = ___
abordagem = "infraestrutura como codigo"`, ['iac'], 'IaC é a sigla de Infrastructure as Code, infraestrutura como código.')
      ]
    },
    {
      id: 'mni-42-ci-cd-e-entrega-continua',
      title: 'CI/CD e entrega contínua',
      goal: 'Entender integração e entrega contínuas, testes automáticos, ambientes, implantação gradual (canário e azul/verde) e reversão.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Do código ao ar, sem sustos',
            'CI/CD resume duas práticas. Integração contínua (CI): cada mudança no código é integrada ao repositório principal com frequência e verificada automaticamente (compilação e testes). Entrega contínua (CD, de Continuous Delivery): toda mudança aprovada fica pronta para ir à produção por um processo automatizado e repetível; na implantação contínua (Continuous Deployment) ela vai sem passo manual. O objetivo: entregar mudanças pequenas, frequentes e seguras. Sem isso, entregas viram eventos raros, grandes e arriscados. Veja o curso de Containers para a parte de empacotamento; aqui o foco é o papel na nuvem.'
          ),
          sl(
            'O pipeline e os testes automáticos',
            'Pipeline é a sequência automática de etapas: obter o código, compilar, rodar testes, verificar segurança (dependências vulneráveis, segredos esquecidos no código), gerar o pacote, implantar. Teste automático é um programa que confere se o sistema se comporta como esperado; se falhar, o pipeline PARA e a mudança não avança. Exemplo: ao alterar o cálculo de frete, um teste confirma que o frete de um pedido de exemplo continua correto. Erro comum: pipelines sem testes viram apenas \'esteira de entrega de erros\'. Segredos do pipeline ficam em gerenciador de segredos, nunca no repositório.'
          ),
          sl(
            'Ambientes e promoção',
            'A mudança passa por ambientes parecidos com produção: desenvolvimento, homologação (testes finais) e produção (usuários reais). Promover é mover o MESMO pacote de um ambiente ao próximo, em vez de recompilar, para garantir que o que foi testado é o que vai ao ar. Configurações e segredos mudam por ambiente, mas o pacote não. Dados de teste devem ser fictícios ou anonimizados; copiar dados pessoais reais de produção para teste cria risco e problema de conformidade.'
          ),
          sl(
            'Implantação gradual: canário e azul/verde',
            'Para reduzir risco, a nova versão não precisa substituir tudo de uma vez. Canário: a nova versão recebe uma pequena fatia do tráfego (por exemplo 5%), é observada (taxa de erro, latência) e a fatia aumenta se tudo estiver bem. Azul/verde: existem dois ambientes completos; o azul serve os usuários, o verde recebe a nova versão e, passados os testes, o tráfego é trocado de uma vez, mantendo o azul pronto para voltar. Ambos dependem de balanceador (visto antes) e de métricas confiáveis.'
          ),
          sl(
            'Reversão (rollback)',
            'Reversão é voltar para a versão anterior quando algo dá errado. Deve ser rápida, ensaiada e, se possível, automática quando a métrica passa de um limite. Cuidados: mudanças de banco de dados (esquema, dados) são mais difíceis de reverter que mudanças de código; use estratégias compatíveis nas duas versões e guarde backup. Defina critérios de sucesso ANTES: por exemplo, \'taxa de erro acima de 2% em qualquer etapa dispara reversão\'.'
          ),
          sl(
            'Simulação: implantação canário com reversão',
            'Simulação didática em Python puro: o conceito é o mesmo, a plataforma de entrega real é muito mais complexa. Linha a linha: etapas são as porcentagens de tráfego; cada versão tem uma lista de taxas de erro observadas (valores fictícios) uma por etapa; limite é 2%; o loop avança enquanto a taxa está abaixo do limite e interrompe com reversão se passar.',
            `LIMITE = 2.0  # % de erro aceito
ETAPAS = [5, 25, 100]  # % de trafego na versao nova

def canario(nome, taxas):
    for pct, erro in zip(ETAPAS, taxas):
        if erro > LIMITE:
            print(nome, f"etapa {pct}%: erro {erro}% > {LIMITE}% -> REVERTER")
            return False
        print(nome, f"etapa {pct}%: erro {erro}% -> segue")
    print(nome, "concluida")
    return True

canario("v2", [0.5, 1.0, 0.8])
canario("v3", [0.6, 4.5, 5.0])

# Saída real desta execução:
# v2 etapa 5%: erro 0.5% -> segue
# v2 etapa 25%: erro 1.0% -> segue
# v2 etapa 100%: erro 0.8% -> segue
# v2 concluida
# v3 etapa 5%: erro 0.6% -> segue
# v3 etapa 25%: erro 4.5% > 2.0% -> REVERTER`
          ),
          sl(
            'Boas práticas',
            'Mudanças pequenas e frequentes; testes automáticos confiáveis; mesmo pacote em todos os ambientes; implantação gradual para serviços críticos; observabilidade ligada ao critério de reversão; permissões mínimas para o pipeline (só pode implantar o necessário); registro de quem implantou o quê e quando, sem dados pessoais desnecessários; e feature flags (interruptores de funcionalidade) para desligar algo novo sem nova implantação. Erros comuns: pular testes \'só desta vez\', implantar sexta à tarde sem plano de reversão e deixar o pipeline com permissões de administrador.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a diferença entre integração contínua (CI) e entrega contínua (CD)?', 'a', [
          'CI integra e verifica cada mudança com frequência; CD deixa mudanças aprovadas prontas para chegar à produção por processo automatizado',
          'CI implanta cada mudança diretamente em produção sem verificação; CD lida com documentação do sistema para a equipe',
          'CI é uma prática comum em nuvem privada, enquanto CD é uma prática comum em nuvem pública e em ambientes híbridos de grande porte, conforme o contrato do provedor',
          'CI significa criar infraestrutura e CD significa criptografar dados, duas etapas independentes do ciclo de vida do software'
        ], 'CI foca em integrar e testar a mudança; CD cuida de deixá-la pronta (ou implantá-la) de forma automatizada. CI não é implantação sem verificação, não depende do tipo de nuvem e não trata de infraestrutura ou criptografia.'),
        mcq('q2', 'Um teste automático falha no meio do pipeline. O que deve acontecer?', 'a', [
          'O pipeline para e a mudança não avança até a falha ser corrigida e os testes passarem de novo',
          'O pipeline continua para os ambientes seguintes e a falha é registrada para análise depois',
          'O teste é desativado automaticamente para que a entrega não atrase o restante do cronograma',
          'A mudança vai direto à produção, porque os testes de homologação serão feitos pelos usuários'
        ], 'Parar na falha é a função do teste automático. Continuar, desativar o teste ou ir à produção sem verificação anulam o propósito do pipeline.'),
        mcq('q3', 'Qual a vantagem de promover o MESMO pacote entre ambientes em vez de recompilar em cada um?', 'c', [
          'Evita que seja necessário ter configurações diferentes entre desenvolvimento e produção',
          'Dispensa o uso de testes automáticos nos ambientes seguintes, pois o pacote já foi aprovado uma vez',
          'Garante que o que foi testado em homologação é exatamente o que vai para produção',
          'Torna possível copiar dados pessoais reais de produção para o ambiente de teste sem risco'
        ], 'O mesmo artefato elimina a variação por recompilação. Configurações continuam variando por ambiente, testes continuam úteis e dados reais em teste continuam sendo risco.'),
        fill('q4', 'Complete com o nome da estratégia em que a nova versão recebe primeiro uma pequena fatia do tráfego.', `# a nova versao recebe 5% do trafego: implantacao ___
estrategia = "canario"`, ['canário', 'canario'], 'Na implantação canário uma fatia pequena do tráfego vai à nova versão para observar problemas antes de ampliar.'),
        mcq('q5', 'Na simulação, por que a versão v3 foi revertida?', 'c', [
          'A taxa de erro da primeira etapa (0,6%) estava acima do limite de 2%',
          'O código reverte qualquer versão que não conclui a etapa de 100% em menos de um minuto',
          'A taxa de erro da etapa de 25% (4,5%) passou do limite de 2%',
          'A versão v3 tinha menos etapas que a v2 e por isso o processo foi interrompido'
        ], 'Na etapa de 25% a taxa de 4,5% supera 2, e o loop interrompe. A primeira etapa (0,6%) estava dentro do limite, não há controle de tempo no código e as duas versões usam as mesmas etapas.'),
        mcq('q6', 'Qual característica distingue a implantação azul/verde da canário?', 'a', [
          'Dois ambientes completos coexistem e o tráfego é trocado de uma vez, com o antigo pronto para voltar',
          'O tráfego é dividido gradualmente em percentuais pequenos entre versões no mesmo ambiente',
          'A nova versão substitui a antiga em cada servidor sem possibilidade de retorno rápido',
          'Os dois ambientes compartilham o mesmo banco, o que evita a necessidade de cuidado com compatibilidade'
        ], 'Azul/verde mantém dois ambientes e troca o tráfego, facilitando a volta. A divisão gradual descreve o canário, a substituição sem retorno é o contrário do objetivo e o banco compartilhado exige compatibilidade entre versões.'),
        mcq('q7', 'Por que a reversão de mudança de banco de dados costuma ser mais difícil que a de código?', 'b', [
          'Porque bancos de dados em nuvem não aceitam alterações depois da primeira versão publicada',
          'Porque os dados já foram alterados, então voltar o esquema pode perder ou corromper informações',
          'Porque código pode ser reescrito, mas dados não podem ser gravados novamente em outra estrutura',
          'Porque o provedor cobra uma taxa extra a cada reversão feita em bancos gerenciados'
        ], 'Dados mudam de estado e podem não ser recuperáveis só trocando a versão; por isso se usam mudanças compatíveis e backup. As outras respostas inventam limites que bancos de nuvem não têm.'),
        fill('q8', 'Complete com o nome da operação de voltar à versão anterior quando algo dá errado.', `if erro > LIMITE:
    ___()  # volta a versao anterior`, ['rollback', 'reversão', 'reversao'], 'Rollback ou reversão é voltar à versão anterior; deve ser rápido e ensaiado.')
      ]
    },
    {
      id: 'mni-43-ambientes-e-contas',
      title: 'Ambientes e contas',
      goal: 'Separar desenvolvimento, homologação e produção por conta, assinatura ou projeto para isolar falhas e custos.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Os três ambientes clássicos',
            'Desenvolvimento: onde a equipe constrói e experimenta, com liberdade para quebrar coisas. Homologação (também chamada teste ou staging): ambiente parecido com produção para validar a versão antes de ir ao ar. Produção: onde os usuários reais usam o sistema; tem dados reais, exige estabilidade e controle estrito. Cada ambiente tem finalidade, risco e permissões diferentes: faz pouco sentido o estagiário ter em produção a mesma liberdade que tem em desenvolvimento.'
          ),
          sl(
            'Por que separar por conta, assinatura ou projeto',
            'Provedores oferecem uma fronteira de isolamento: conta (ou assinatura, ou projeto, conforme o nome usado pelo provedor). Ela agrupa recursos, permissões, cobrança e cotas. Colocar produção e desenvolvimento na mesma conta mistura tudo: um engano em desenvolvimento pode apagar recursos de produção, e uma permissão ampla para testes vale para o ambiente real. Conta separada cria uma barreira forte, mais difícil de atravessar por engano do que apenas nomes diferentes de recursos.'
          ),
          sl(
            'Isolamento de falhas e de segurança',
            'Falha: um erro de configuração, uma cota esgotada ou um script descontrolado em desenvolvimento afeta só aquela conta. Segurança: credenciais e permissões de desenvolvimento não dão acesso à produção; se uma chave de desenvolvimento vazar, o dano é limitado ao seu escopo (raio de impacto menor). Dados: dados pessoais reais ficam só em produção; os outros ambientes usam dados fictícios ou anonimizados, o que também é minimização, princípio da LGPD. Acesso humano: poucas pessoas e com autenticação multifator podem alterar produção.'
          ),
          sl(
            'Isolamento de custos e de cotas',
            'Cada conta tem sua fatura e suas cotas. Separar permite saber quanto cada ambiente custa, definir orçamento e alerta por ambiente (FinOps, lição anterior) e impedir que um teste de carga consuma a cota da produção. Complemento: tags por equipe e projeto dentro de cada conta. Ambientes de desenvolvimento podem ser desligados fora do horário comercial para economizar; produção, não.'
          ),
          sl(
            'Padrões que funcionam',
            'Um padrão comum: uma conta por ambiente (desenvolvimento, homologação, produção), às vezes uma por equipe ou por sistema crítico, mais contas especiais para segurança (registros de auditoria centralizados) e para rede compartilhada. Criação das contas por automação (IaC), com os mesmos padrões de segurança aplicados desde o início. Regra do \'menor acesso\': pessoas e pipelines só entram nas contas de que precisam e com o menor privilégio. A próxima lição trata de como organizar muitas contas.'
          ),
          sl(
            'Erros comuns e custo de separar demais',
            'Erros: tudo na mesma conta; produção com permissões de administrador para todos; ambiente de teste com cópia de dados reais; ambientes diferentes demais, de modo que \'em teste funcionava\'; e esquecer recursos nos ambientes temporários. Contrapeso: cada conta aumenta a sobrecarga (mais para gerenciar, mais redes a conectar), então separe com critério e automatize. Em organizações pequenas, começar com produção separada das demais já traz grande ganho.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma equipe usa a mesma conta de nuvem para desenvolvimento e produção. Um script de teste apaga todos os discos com um certo prefixo e remove discos de produção por engano. Qual medida reduz esse risco?', 'b', [
          'Usar nomes de recursos mais longos nos discos de produção para diferenciá-los dos de teste',
          'Separar produção em outra conta, para que o script de teste não tenha alcance nela',
          'Pedir que as pessoas tenham mais cuidado ao rodar scripts, sem alterar a estrutura da conta',
          'Dar permissão de administrador à pessoa mais experiente da equipe nas duas contas'
        ], 'A fronteira da conta limita o alcance do erro. Nomes e cuidado humano ajudam pouco contra automação errada, e permissão ampla a uma pessoa não separa os ambientes.'),
        mcq('q2', 'Qual afirmação descreve melhor a homologação?', 'a', [
          'Ambiente parecido com produção usado para validar uma versão antes de ela chegar aos usuários',
          'Ambiente onde os dados reais dos clientes ficam guardados com os controles de segurança mais rígidos da organização',
          'Ambiente onde a equipe experimenta livremente, sem preocupação com semelhança com produção',
          'Ambiente que existe só para guardar backups e registros de auditoria'
        ], 'Homologação é a validação final em ambiente semelhante à produção. Dados reais ficam em produção, a experimentação livre é desenvolvimento e backups/auditoria são outros usos.'),
        mcq('q3', 'Uma chave de acesso do ambiente de desenvolvimento vaza. Por que é melhor que desenvolvimento seja uma conta separada da produção?', 'b', [
          'Porque chaves de contas diferentes sempre se invalidam sozinhas após um vazamento',
          'Porque o raio de impacto fica limitado àquela conta, sem acesso automático à produção',
          'Porque a produção deixa de precisar de autenticação quando existe outra conta',
          'Porque o provedor bloqueia qualquer acesso entre contas e o torna impossível por definição'
        ], 'Escopo reduzido limita o dano; as demais alternativas descrevem comportamentos que não existem: invalidação automática, dispensa de autenticação ou bloqueio absoluto (acesso entre contas pode ser configurado de propósito).'),
        fill('q4', 'Complete com o ambiente onde ficam os dados reais e os usuários reais do sistema.', `ambientes = ["desenvolvimento", "homologacao", "___"]  # o ultimo atende usuarios reais`, ['produção', 'producao'], 'Produção é o ambiente com usuários e dados reais e controles mais estritos.'),
        mcq('q5', 'Por que usar dados fictícios ou anonimizados nos ambientes de teste?', 'b', [
          'Porque os testes funcionam corretamente com nomes inventados e não com dados reais',
          'Para reduzir a exposição de dados pessoais e respeitar o princípio da minimização',
          'Porque o provedor cobra mais caro por armazenar dados reais fora da produção',
          'Porque a lei obriga que o teste use exatamente o mesmo conjunto de dados fictícios'
        ], 'Menos dado pessoal fora de produção significa menos risco e conformidade com minimização. Os demais motivos são falsos: testes funcionam com dados reais, o provedor não cobra por isso e a lei não impõe um conjunto de dados.'),
        mcq('q6', 'Qual benefício de custo traz a separação por contas?', 'a', [
          'Orçamento, alerta e cotas por ambiente, e identificação de quanto cada um custa',
          'Garantia de que o custo total da organização cai à metade ao abrir mais contas',
          'Eliminação de qualquer custo de ambientes de desenvolvimento, que passam a ser gratuitos',
          'Fatura única que mistura os ambientes para simplificar a conta mensal'
        ], 'Cada conta tem fatura e cotas próprias, trazendo visibilidade e controle. Não há redução automática à metade, desenvolvimento não é gratuito e fatura única é justamente o que se quer evitar.'),
        mcq('q7', 'Uma organização pequena, com poucos recursos, quer começar a separar ambientes. Qual primeiro passo costuma dar mais ganho?', 'c', [
          'Criar dezenas de contas por pequena funcionalidade antes de ter processos de automação',
          'Manter tudo junto até que ocorra um incidente grave que justifique a separação',
          'Separar produção das demais em uma conta própria, com acesso restrito e autenticação multifator',
          'Colocar produção e desenvolvimento em regiões diferentes dentro da mesma conta, para ganhar isolamento entre eles'
        ], 'Isolar produção entrega boa proteção com pouca sobrecarga. Dezenas de contas sem automação são inviáveis, esperar o incidente é reativo e região diferente não separa permissões nem cobrança.'),
        fill('q8', 'Complete com o nome da fronteira que agrupa recursos, permissões, cobrança e cotas (em alguns provedores chamada assinatura ou projeto).', `# um ambiente por ___ de nuvem
conta_producao = "conta-prod"`, ['conta'], 'A conta é a fronteira de isolamento de recursos, permissões, cobrança e cotas.')
      ]
    },
    {
      id: 'mni-44-governanca-multi-conta-e-guardrails',
      title: 'Governança multi-conta e guardrails',
      goal: 'Organizar muitas contas com políticas preventivas e detectivas, padrões de rede e identidade e o conceito de zona de aterrissagem.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Quando as contas se multiplicam',
            'Com várias contas, cada equipe passa a criar recursos por conta própria e surgem problemas: regras diferentes, recursos sem dono, regiões inesperadas, configurações inseguras. Governança é o conjunto de regras, papéis e controles que mantém muitas contas seguras, em conformidade e com custo sob controle, sem travar as equipes. A ideia moderna é dar autonomia com limites claros: guardrails (grades de proteção, como as de uma estrada), não portões trancados.'
          ),
          sl(
            'Organização de contas',
            'Os provedores permitem organizar contas em uma hierarquia (uma organização com grupos, por exemplo produção, desenvolvimento, segurança, sandbox). Políticas aplicadas a um grupo valem para todas as contas dentro dele. Assim, regras comuns (regiões permitidas, criptografia obrigatória) são definidas uma vez no topo, e as exceções por grupo. Cada conta tem um dono responsável. Nomes e recursos exatos variam: consulte a documentação do provedor na versão em uso.'
          ),
          sl(
            'Guardrails preventivos e detectivos',
            'Preventivo: impede a ação antes que aconteça. Exemplo: política que proíbe criar recursos fora das regiões permitidas ou desligar o registro de auditoria. Detectivo: deixa criar, mas detecta e alerta (ou corrige) depois. Exemplo: verificação periódica que acha armazenamento público ou disco sem criptografia. Preventivo é mais forte, mas pode bloquear trabalho legítimo; detectivo é mais flexível, mas o problema existe até ser achado. Na prática combinam-se: preventivo para o que é inegociável, detectivo para o resto.'
          ),
          sl(
            'Padrões de rede e identidade',
            'Rede: padrões para redes privadas (faixas de endereços sem sobreposição, para que possam se conectar), saída controlada para a internet, e segmentação. Identidade: login único centralizado, autenticação multifator, papéis com privilégio mínimo em vez de usuários locais em cada conta, e revisão periódica de acessos. Registros: auditoria centralizada em uma conta separada, protegida contra alteração e SEM dados pessoais desnecessários nos registros. Esses padrões são aplicados automaticamente na criação de cada conta.'
          ),
          sl(
            'Zona de aterrissagem (landing zone)',
            'Zona de aterrissagem é a base pronta e padronizada em que as novas contas e sistemas \'aterrissam\': estrutura de contas, políticas, rede, identidade, registros e orçamentos já configurados, normalmente criada por automação (IaC). Quem cria um sistema novo começa já dentro dos padrões. Benefícios: segurança consistente, criação rápida de contas, menos decisões repetidas. Cuidados: a zona também evolui e precisa de dono, de testes e de documentação.'
          ),
          sl(
            'Simulação: verificador de política',
            'Simulação didática em Python puro: o conceito é o mesmo, serviços de política reais são muito mais complexos e a sintaxe varia por provedor. Linha a linha: REGRAS é uma lista de funções que respondem se um recurso cumpre uma regra; verificar aplica todas e junta as violações; os recursos são fictícios; no fim imprime-se o resultado por recurso.',
            `REGIOES = {"sul-1", "sul-2"}

REGRAS = [
    ("regiao permitida", lambda r: r["regiao"] in REGIOES),
    ("criptografia ligada", lambda r: r["criptografado"]),
    ("sem acesso publico", lambda r: not r["publico"]),
    ("tem dono", lambda r: bool(r.get("dono"))),
]

def verificar(r):
    return [nome for nome, ok in REGRAS if not ok(r)]

recursos = [
    {"nome": "bucket-relatorios", "regiao": "sul-1", "criptografado": True, "publico": False, "dono": "financas"},
    {"nome": "bucket-teste", "regiao": "exterior-3", "criptografado": False, "publico": True, "dono": ""},
]
for r in recursos:
    v = verificar(r)
    print(r["nome"], "-> conforme" if not v else "-> violacoes: " + ", ".join(v))

# Saída real desta execução:
# bucket-relatorios -> conforme
# bucket-teste -> violacoes: regiao permitida, criptografia ligada, sem acesso publico, tem dono`
          ),
          sl(
            'Boas práticas e erros comuns',
            'Boas práticas: começar com poucos guardrails essenciais; explicar o porquê às equipes; ter um processo de exceção com prazo e dono; testar políticas antes de aplicar (modo só-alerta); monitorar o desvio; e manter a conta de administração da organização com autenticação forte e uso raríssimo. Erros: políticas demais que paralisam as equipes, exceções permanentes sem revisão e centralizar tanto que o time de plataforma vira gargalo.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual a diferença entre guardrail preventivo e detectivo?', 'a', [
          'Preventivo impede a ação antes de acontecer; detectivo permite, mas identifica e alerta depois',
          'Preventivo identifica e alerta depois do fato; detectivo impede a ação antes que ela ocorra',
          'Preventivo vale só para custos; detectivo vale só para segurança e identidade',
          'Preventivo e detectivo são sinônimos usados por quem administra muitas contas dentro de uma mesma organização'
        ], 'Preventivo bloqueia na origem; detectivo encontra depois. A segunda alternativa inverte os conceitos, e eles não se limitam a custo ou segurança nem são sinônimos.'),
        mcq('q2', 'Uma política bloqueia a criação de recursos fora de duas regiões aprovadas. Que tipo de controle é esse?', 'b', [
          'Detectivo, porque o recurso é criado e só depois verificado',
          'Preventivo, porque a criação nem chega a acontecer',
          'Corretivo, porque ele devolve o custo ao orçamento da equipe',
          'Informativo, porque escreve uma observação no relatório mensal'
        ], 'O bloqueio na criação é preventivo. Detectivo age depois, não se trata de devolução de custo e não é só informativo, pois impede a ação.'),
        mcq('q3', 'Por que as faixas de endereços das redes privadas de contas diferentes devem ser planejadas sem sobreposição?', 'b', [
          'Porque o provedor só cobra pelo tráfego quando os endereços se repetem entre contas',
          'Para que as redes possam ser conectadas depois sem conflito de endereços',
          'Porque endereços repetidos desativam a criptografia entre as redes conectadas',
          'Porque uma rede privada só pode ter o endereço que for diferente do endereço público'
        ], 'Redes com faixas iguais não se interligam bem; planejar evita retrabalho. As outras respostas inventam regras de cobrança, de criptografia ou de endereçamento.'),
        fill('q4', 'Complete com o nome do conceito de base padronizada que já traz estrutura de contas, políticas, rede e identidade para novos sistemas (em inglês, landing zone).', `# nova conta nasce dentro da zona de ___
base = "padroes de seguranca, rede e identidade"`, ['aterrissagem', 'aterrisagem'], 'A zona de aterrissagem é a base padronizada em que novas contas e sistemas começam já com os padrões aplicados.'),
        mcq('q5', 'Na simulação, por que bucket-teste não é conforme?', 'd', [
          'Está só fora da região permitida, e as demais regras foram cumpridas por ele',
          'Não tem nome adequado, pois o nome deveria conter a palavra relatorios',
          'Está conforme, porque o resultado impresso depende da ordem dos recursos na lista',
          'Está fora das regiões permitidas, sem criptografia, público e sem dono, violando quatro regras'
        ], 'bucket-teste tem região exterior-3, criptografado False, publico True e dono vazio; as quatro regras falham. O nome do recurso não é regra e a ordem na lista não altera o resultado.'),
        mcq('q6', 'Uma equipe precisa de uma exceção temporária a um guardrail. Qual é o tratamento mais adequado?', 'c', [
          'Remover o guardrail da organização inteira, para não precisar tratar o caso pontual',
          'Conceder a exceção permanente sem registro, para evitar burocracia futura',
          'Processo de exceção com justificativa, dono e prazo de término, revisado depois',
          'Negar as exceções, mesmo quando o uso legítimo fica inviabilizado por muito tempo'
        ], 'Exceção controlada equilibra segurança e autonomia. Remover para todos fragiliza a organização, permanente sem registro cria brechas e negar tudo trava as equipes.'),
        mcq('q7', 'Qual cuidado vale para a conta que centraliza os registros de auditoria?', 'c', [
          'Ser compartilhada com as equipes de aplicação, que podem apagar registros antigos para economizar armazenamento',
          'Guardar os registros apenas na conta de cada equipe, sem qualquer cópia central',
          'Ser separada, protegida contra alteração e registrar o necessário sem dados pessoais em excesso',
          'Registrar dados dos usuários nos textos das mensagens para facilitar buscas'
        ], 'Auditoria confiável precisa de separação e proteção; minimização vale também para registros. Apagar livremente, não centralizar e registrar dados pessoais em excesso enfraquecem a auditoria e a privacidade.'),
        fill('q8', 'Complete com o nome da proteção, por analogia às grades de uma estrada, que dá autonomia com limites (em inglês, guardrails).', `# regras de seguranca que limitam sem travar = ___ (guardrails)
tipo = "preventivo ou detectivo"`, ['guardrails', 'grades de proteção', 'grades de protecao', 'guardrail'], 'Guardrails são as grades de proteção: limites automáticos que permitem autonomia segura.')
      ]
    },
    {
      id: 'mni-45-estrategias-de-migracao-os-6rs',
      title: 'Estratégias de migração: os 6 Rs',
      goal: 'Conhecer rehost, replatform, repurchase, refactor, retire e retain e escolher uma estratégia por aplicação.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Migrar não é uma coisa só',
            'Migrar para a nuvem não significa \'copiar tudo igual\'. Cada aplicação pode seguir um caminho diferente conforme seu valor, idade, custo e restrições. Um resumo usado no mercado são os 6 Rs: rehost, replatform, repurchase, refactor, retire e retain. Os nomes e agrupamentos variam entre autores e provedores; o importante é entender as escolhas. Decidir por aplicação (não por empresa inteira) evita gastar muito onde não compensa.'
          ),
          sl(
            'Rehost e replatform',
            'Rehost (\'lift and shift\', levantar e deslocar): mover a aplicação praticamente como está, geralmente para máquinas virtuais (IaaS). Rápido e com pouca mudança; não aproveita os benefícios da nuvem e pode custar mais. Replatform (\'lift, tinker and shift\'): mover com ajustes pontuais para usar serviços gerenciados, como trocar o banco instalado por um banco gerenciado, sem reescrever a aplicação. Exemplo: o sistema fica igual, mas o banco passa a ter backup e atualização feitos pelo provedor.'
          ),
          sl(
            'Repurchase e refactor',
            'Repurchase (substituir): abandonar a aplicação e adotar um produto pronto em SaaS. Exemplo: trocar um sistema interno de recursos humanos por um serviço de RH em nuvem. Exige migrar dados, treinar pessoas e rever contratos e privacidade. Refactor (re-arquitetar): reescrever ou reorganizar a aplicação para aproveitar o modelo de nuvem (serviços gerenciados, funções sob demanda, escalabilidade). Mais caro e demorado, mas pode trazer o maior retorno para sistemas estratégicos.'
          ),
          sl(
            'Retire e retain',
            'Retire (aposentar): desligar aplicações que ninguém usa ou que não têm mais valor; muitas migrações descobrem sistemas esquecidos, o que reduz custo e superfície de ataque. Retain (manter): deixar onde está, por enquanto, quando migrar não compensa ou é impossível: sistema legado muito antigo, exigência legal de localização, hardware especial, ou uma migração recente de outro projeto. Manter é uma decisão válida e deve ser registrada e revisada, não uma omissão.'
          ),
          sl(
            'Como escolher: perguntas por aplicação',
            'Perguntas úteis: a aplicação ainda é usada? Existe produto pronto que a substitua? Há restrição legal ou técnica para sair? Precisamos mudar a arquitetura para ganhar o que queremos? Dá para trocar só um componente (banco, fila) por serviço gerenciado? Qual o prazo e o orçamento? A estratégia pode mudar com o tempo: rehost agora, refactor depois quando houver orçamento. Cuidado com dados pessoais: qualquer estratégia exige rever a localização e a segurança.'
          ),
          sl(
            'Simulação: tabela decisória',
            'Simulação didática em Python puro: o conceito é o mesmo, decisões reais envolvem mais critérios e pessoas. Linha a linha: cada aplicação fictícia tem campos de sim/não; a função escolher aplica as regras em ordem de prioridade (primeiras regras vencem); a tabela impressa mostra a estratégia sugerida, que é só ponto de partida de conversa.',
            `def escolher(a):
    if not a["usada"]:
        return "retire"
    if a["restricao"]:
        return "retain"
    if a["produto_pronto"]:
        return "repurchase"
    if a["estrategica"]:
        return "refactor"
    if a["banco_proprio"]:
        return "replatform"
    return "rehost"

apps = [
    {"nome": "agenda-antiga", "usada": False, "restricao": False, "produto_pronto": False, "estrategica": False, "banco_proprio": False},
    {"nome": "folha-rh", "usada": True, "restricao": False, "produto_pronto": True, "estrategica": False, "banco_proprio": True},
    {"nome": "loja-online", "usada": True, "restricao": False, "produto_pronto": False, "estrategica": True, "banco_proprio": True},
    {"nome": "sistema-legado", "usada": True, "restricao": True, "produto_pronto": False, "estrategica": False, "banco_proprio": False},
    {"nome": "relatorios", "usada": True, "restricao": False, "produto_pronto": False, "estrategica": False, "banco_proprio": True},
    {"nome": "intranet", "usada": True, "restricao": False, "produto_pronto": False, "estrategica": False, "banco_proprio": False},
]
for a in apps:
    print(f"{a['nome']:16} -> {escolher(a)}")

# Saída real desta execução:
# agenda-antiga    -> retire
# folha-rh         -> repurchase
# loja-online      -> refactor
# sistema-legado   -> retain
# relatorios       -> replatform
# intranet         -> rehost`
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual estratégia consiste em mover a aplicação com poucas mudanças para máquinas virtuais na nuvem?', 'b', [
          'Refactor, que reescreve a aplicação para usar serviços nativos da nuvem desde o início',
          'Rehost, também chamado lift and shift: leva a aplicação quase intacta para VMs da nuvem',
          'Retire, que desliga aplicações sem uso e libera os recursos associados a elas',
          'Repurchase, que substitui o sistema por um produto de SaaS pronto, com migração de dados'
        ], 'Rehost é o deslocamento com pouca mudança. As demais são reescrita, aposentadoria e troca por SaaS.'),
        mcq('q2', 'Uma empresa move uma aplicação sem reescrevê-la, mas troca o banco instalado por um banco gerenciado. Que estratégia é essa?', 'b', [
          'Rehost, porque o componente da aplicação não foi alterado em momento algum',
          'Replatform, ajuste pontual para usar serviço gerenciado',
          'Refactor, porque a arquitetura inteira foi redesenhada para a nuvem',
          'Retain, porque a aplicação continuou funcionando no mesmo lugar de antes'
        ], 'Replatform é a mudança pontual para serviços gerenciados. Rehost não troca componentes, refactor reescreve a arquitetura e retain não migra.'),
        mcq('q3', 'Uma auditoria descobre um sistema que ninguém acessa há dois anos. Qual estratégia faz mais sentido?', 'd', [
          'Rehost: migrar o sistema inteiro assim mesmo, para não perder dados antigos guardados nele',
          'Refactor: reescrever o sistema para a nuvem antes de decidir se ele é útil',
          'Repurchase: comprar um SaaS equivalente sem verificar se alguém precisa do sistema',
          'Retire: desligar após confirmar que não há uso, reduzindo custo e superfície de ataque'
        ], 'Aposentar o que não tem uso evita gasto e risco; as demais estratégias gastam esforço com algo que talvez nem precise existir. (Confirmar o desuso e guardar dados exigidos por lei é parte do plano.)'),
        fill('q4', 'Complete com o nome da estratégia de substituir a aplicação por um produto pronto em SaaS.', `# trocar o sistema proprio por um SaaS pronto = re___
estrategia = "repurchase"`, ['purchase'], 'Repurchase é abandonar o sistema próprio e adotar um produto pronto, geralmente em SaaS.'),
        mcq('q5', 'Na tabela da simulação, por que folha-rh recebe repurchase e não replatform?', 'b', [
          'Porque aplicações de RH precisam ser trocadas por SaaS independentemente das regras e da ordem em que foram escritas',
          'Porque a regra de produto pronto vem antes da regra de banco próprio e a aplicação tem produto pronto',
          'Porque ela tem banco próprio e o código manda reescrevê-lo quando ele existir',
          'Porque o campo usada é falso, e isso leva a repurchase em vez de retire'
        ], 'A função avalia as regras em ordem e a de produto_pronto vem antes. A regra não é específica de RH, banco próprio leva a replatform só se nenhuma anterior valer, e usada é verdadeiro.'),
        mcq('q6', 'Qual situação justifica a estratégia retain?', 'c', [
          'O sistema tem muitos usuários ativos, o que obriga a migrá-lo imediatamente para a nuvem',
          'A equipe prefere não documentar a decisão para ganhar tempo',
          'Uma exigência legal impede que o sistema saia do local atual por enquanto',
          'O sistema é novo e já usa serviços gerenciados no local atual'
        ], 'Retain é manter por razão legítima (lei, hardware, custo), registrando e revisando. Muitos usuários não impedem migração, falta de documentação não é razão e sistema novo com serviços gerenciados não é o caso.'),
        mcq('q7', 'Por que decidir a estratégia por aplicação e não uma só para toda a empresa?', 'd', [
          'Porque o provedor só aceita uma aplicação por conta no momento da migração',
          'Porque as estratégias são regras do contrato e variam por funcionário',
          'Porque rehost e refactor não podem ser usados na mesma organização',
          'Porque cada aplicação tem valor, idade, restrições e custos diferentes'
        ], 'As aplicações diferem e merecem tratamentos diferentes. Não há limite de uma por conta, estratégias não são regras contratuais por funcionário e podem coexistir.'),
        fill('q8', 'Complete com o nome da estratégia que mantém a aplicação onde está, por decisão consciente.', `# nao migrar agora por razao legitima = ___
estrategia = "manter"`, ['retain'], 'Retain é manter a aplicação onde está, como decisão registrada e revisada.')
      ]
    },
    {
      id: 'mni-46-planejando-a-migracao-inventario-e-dependencias',
      title: 'Planejando a migração: inventário e dependências',
      goal: 'Fazer inventário, mapear dependências e ordenar a migração por ondas com ordenação topológica.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Primeiro, saber o que existe',
            'Inventário é a lista do que a organização tem: aplicações, servidores, bancos, integrações, donos, criticidade, dados que tratam (inclusive pessoais), contratos e licenças. Sem inventário, migrações esquecem sistemas, descobrem integrações tarde e geram interrupções. Fontes: documentação, ferramentas de descoberta, conversas com as equipes e análise do tráfego de rede. O inventário é sempre incompleto no início: revise e melhore. Atenção: ao listar donos, use papéis ou equipes, não dados pessoais desnecessários.'
          ),
          sl(
            'Mapa de dependências',
            'Dependência é quando um sistema precisa de outro para funcionar: a loja usa a API, a API usa o banco e a fila. O mapa de dependências mostra essas ligações. Por que importa: se a API migra para a nuvem e o banco fica no data center antigo, cada consulta cruza a distância (latência) e pode haver problemas de rede e de custo de tráfego. Dependências escondidas (uma planilha que lê o banco, um relatório agendado) são a causa clássica de \'quebrou depois da migração\'.'
          ),
          sl(
            'Ondas de migração',
            'Em vez de migrar tudo de uma vez, agrupa-se em ondas: lotes de sistemas que migram juntos. A primeira onda costuma ser de baixo risco (sistemas pequenos, não críticos) para ganhar experiência e validar o processo; as seguintes ficam mais complexas. A ordem respeita as dependências: o que é base (banco, fila) tende a migrar antes ou junto de quem o usa. Cada onda tem critérios de sucesso, plano de reversão e comunicação.'
          ),
          sl(
            'Ordenação topológica',
            'Ordenar com dependências é um problema conhecido: dado um grafo em que A precisa de B, achar uma ordem em que cada item aparece depois de tudo de que depende. É a ordenação topológica. Ela só existe se NÃO houver ciclos (A precisa de B e B precisa de A); se houver ciclo, é preciso migrá-los juntos ou desfazer a dependência. A biblioteca padrão do Python tem graphlib.TopologicalSorter, que também entrega os itens prontos em grupos, os quais correspondem a ondas.'
          ),
          sl(
            'Simulação: ondas com graphlib',
            'Simulação didática em Python puro: o conceito é o mesmo, planejamento real tem muito mais variáveis. Linha a linha: deps mapeia cada sistema ao conjunto de sistemas dos quais ele depende; TopologicalSorter calcula; get_ready devolve o que já pode ser migrado; done marca como concluído e libera o próximo grupo; sorted deixa a saída estável. Ao final, um ciclo é detectado com CycleError.',
            `from graphlib import TopologicalSorter, CycleError

deps = {
    "app-web": {"api", "cache"},
    "api": {"banco", "fila"},
    "relatorios": {"banco"},
    "cache": set(),
    "banco": set(),
    "fila": set(),
}

ts = TopologicalSorter(deps)
ts.prepare()
onda = 1
while ts.is_active():
    prontos = sorted(ts.get_ready())
    print("onda", onda, ":", ", ".join(prontos))
    ts.done(*prontos)
    onda += 1

try:
    TopologicalSorter({"a": {"b"}, "b": {"a"}}).prepare()
except CycleError:
    print("ciclo detectado: migrar a e b juntos ou desfazer a dependencia")

# Saída real desta execução:
# onda 1 : banco, cache, fila
# onda 2 : api, relatorios
# onda 3 : app-web
# ciclo detectado: migrar a e b juntos ou desfazer a dependencia`
          ),
          sl(
            'Do plano à ação',
            'A saída mostra três ondas: banco, cache e fila; depois api e relatórios; por fim app-web. Na prática, a ordem também pesa por risco, janela de negócio e capacidade da equipe, e dependências podem ser migradas JUNTAS na mesma onda para evitar latência entre ambientes. Para cada item: estratégia (6 Rs), dono, dados pessoais envolvidos, plano de teste, de reversão e de comunicação. Evite o erro de planejar só no papel: faça uma migração piloto pequena para aprender antes de escalar.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Por que a falta de um inventário completo causa problemas em migrações?', 'b', [
          'Porque o provedor exige o inventário em um formato próprio para liberar as contas de nuvem',
          'Sistemas e integrações esquecidos só aparecem depois, causando interrupções e retrabalho',
          'Porque o inventário completo reduz automaticamente o custo da migração a zero',
          'Porque sem inventário os dados migrados deixam de ser criptografados em trânsito'
        ], 'O inventário evita surpresas. O provedor não exige formato próprio, o custo não zera e a criptografia não depende do inventário.'),
        mcq('q2', 'A API migrou para a nuvem, mas o banco que ela consulta continua no data center antigo. Qual é o risco mais direto?', 'b', [
          'A API deixa de funcionar, porque um banco instalado fora da nuvem não aceita conexões de redes externas',
          'Latência e custo de tráfego a cada consulta que atravessa a distância entre os ambientes',
          'O banco passa a ser criptografado automaticamente, impedindo a leitura pela API',
          'O inventário é apagado, pois o banco ficou em um local diferente da API'
        ], 'Cada consulta cruza a distância e adiciona latência e custos. Acesso externo é possível, criptografia não é automática e inventário não se apaga.'),
        mcq('q3', 'Para que serve a primeira onda de migração, geralmente de baixo risco?', 'c', [
          'Migrar os sistemas mais importantes primeiro, para que as demais ondas sejam mais rápidas',
          'Garantir que as outras ondas não precisem de plano de reversão',
          'Ganhar experiência e validar o processo antes de migrar sistemas críticos',
          'Provar que toda organização tem direito a um desconto anual do provedor'
        ], 'Uma onda inicial segura serve de aprendizado. Começar pelo mais crítico aumenta o risco, o plano de reversão vale para todas e desconto não é objetivo.'),
        fill('q4', 'Complete com o nome da ordenação que arruma itens de modo que cada um apareça depois de tudo de que depende.', `# ordenacao ___ (so existe se nao houver ciclos)
ordem = TopologicalSorter(deps)`, ['topológica', 'topologica'], 'Ordenação topológica é a ordem em que cada item vem depois de suas dependências; exige ausência de ciclos.'),
        mcq('q5', 'Na simulação, por que app-web fica na terceira onda?', 'd', [
          'Porque o código ordena as ondas pela ordem alfabética dos nomes dos sistemas',
          'Porque aplicativos web são migrados por último, independentemente das dependências',
          'Porque cache e fila foram migrados na mesma onda e ocupam a terceira posição',
          'Depende de api e cache, e api só fica pronta na segunda onda'
        ], 'app-web precisa da api, que depende de banco e fila e só entra na segunda onda. Não há regra alfabética nem regra fixa para aplicativos web, e cache e fila entram na primeira.'),
        mcq('q6', 'O que indica o erro CycleError no exemplo?', 'd', [
          'O programa de migração ficou sem memória disponível e precisa ser executado em uma máquina maior',
          'Um dos sistemas não tem dono e precisa ser aposentado antes da migração',
          'Os nomes dos sistemas estão repetidos no mapa de dependências',
          'Dois sistemas dependem um do outro, então não há ordem possível sem tratar o ciclo'
        ], 'Ciclo significa dependência mútua, que impede ordenar. O erro não tem relação com memória, dono ou nomes repetidos.'),
        mcq('q7', 'O que costuma gerar o \'quebrou depois da migração\' em sistemas auxiliares?', 'a', [
          'Dependências escondidas, como uma planilha ou relatório agendado que lê o banco',
          'O uso de balanceador de carga nas aplicações migradas',
          'A existência de mais de uma onda de migração dentro do mesmo projeto de mudança para a nuvem',
          'O fato de o inventário listar os donos por equipe e não por pessoas'
        ], 'Conexões não mapeadas falham quando o ambiente muda. Balanceador e múltiplas ondas não são a causa, e listar donos por equipe é uma boa prática de privacidade.'),
        fill('q8', 'Complete com o nome do lote de sistemas que migram juntos em cada etapa do plano.', `# cada ___ agrupa sistemas que migram juntos
onda = ["banco", "cache", "fila"]`, ['onda'], 'Onda é um lote de sistemas migrados juntos, com critérios de sucesso e plano de reversão próprios.')
      ]
    },
    {
      id: 'mni-47-migracao-de-dados-e-cutover',
      title: 'Migração de dados e cutover',
      goal: 'Entender cópia inicial e sincronização, janela de corte, validação e plano de reversão.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O desafio dos dados',
            'Mover código é relativamente simples; mover dados é difícil porque eles mudam o tempo todo e não podem se perder nem se corromper. Cutover (corte) é o momento em que o sistema novo passa a ser o oficial e o antigo deixa de ser. Uma abordagem ingênua é desligar tudo, copiar e religar, o que exige parada longa. Com grandes volumes, isso pode durar horas ou dias, inaceitável para muitos serviços. Por isso se planeja cópia em fases.'
          ),
          sl(
            'Cópia inicial e sincronização',
            'Fase 1, cópia inicial (carga completa): copia-se o volume principal enquanto o sistema antigo continua funcionando. Fase 2, sincronização incremental: repetidamente copiam-se só as mudanças ocorridas desde a última cópia (o \'delta\'). A cada rodada o delta diminui. Alguns bancos oferecem replicação contínua para isso. Transferência de dados deve ser criptografada em trânsito, e as credenciais usadas devem ter privilégio mínimo e prazo limitado, sendo revogadas ao fim.'
          ),
          sl(
            'Janela de corte e congelamento',
            'Janela de corte é o período curto combinado com o negócio em que o sistema antigo é congelado (para de aceitar escritas), roda-se a última sincronização, valida-se e o tráfego é redirecionado para o novo. Escolha horário de menor movimento e comunique antes. Quanto menor o delta no início da janela, menor a parada. Erros comuns: janela subestimada, esquecer de congelar escritas (dados novos se perdem) e esquecer de apontar sistemas dependentes para o novo local.'
          ),
          sl(
            'Validação',
            'Antes de aceitar o corte, valide: contagem de registros, soma de verificação (checksum, impressão digital calculada sobre os dados que muda se qualquer byte mudar), amostras comparadas, testes funcionais e de desempenho. Se algo não bater, NÃO se corta. Validar inclui permissões e criptografia no destino, e conferir se dados pessoais não ficaram em cópias esquecidas e sem proteção (as cópias temporárias da migração também precisam ser eliminadas depois, com registro).'
          ),
          sl(
            'Plano de reversão',
            'Reversão do corte é voltar a usar o sistema antigo se o novo falhar. Condições: o antigo ficou intacto e disponível durante um período de segurança; há critério claro de quando reverter (por exemplo, falha na validação ou taxa de erro alta); sabe-se como tratar os dados escritos no novo desde o corte (se houver). Só depois de um período de estabilidade se desliga o antigo, e então se eliminam os dados antigos de forma segura conforme a política de retenção.'
          ),
          sl(
            'Simulação: cópia, delta, congelamento e validação',
            'Simulação didática em Python puro: o conceito é o mesmo, ferramentas reais lidam com volumes e falhas muito maiores. Linha a linha: origem e destino são dicionários; copiar_diferencas copia só o que mudou e devolve quantos itens moveu; checksum calcula um resumo com hashlib; no final compara os resumos e decide cortar ou reverter. A segunda parte repete com um destino corrompido.',
            `import hashlib

origem = {i: f"valor-{i}" for i in range(1, 1001)}
destino = {}

def copiar_diferencas():
    n = 0
    for k, v in origem.items():
        if destino.get(k) != v:
            destino[k] = v
            n += 1
    return n

def checksum(d):
    h = hashlib.sha256()
    for k in sorted(d):
        h.update(f"{k}={d[k]}".encode())
    return h.hexdigest()[:12]

print("copia inicial:", copiar_diferencas())
for i in range(1001, 1051):
    origem[i] = f"valor-{i}"
print("delta 1:", copiar_diferencas())
origem[7] = "alterado"
print("delta 2:", copiar_diferencas())
# --- janela de corte: origem congelada (sem novas escritas) ---
print("delta final:", copiar_diferencas())
print("origem:", checksum(origem), "destino:", checksum(destino))
print("decisao:", "CORTAR" if checksum(origem) == checksum(destino) else "REVERTER")

destino[10] = "corrompido"
print("com destino corrompido:", "CORTAR" if checksum(origem) == checksum(destino) else "REVERTER")

# Saída real desta execução:
# copia inicial: 1000
# delta 1: 50
# delta 2: 1
# delta final: 0
# origem: ba708743d0a7 destino: ba708743d0a7
# decisao: CORTAR
# com destino corrompido: REVERTER`
          )
        ]
      },
      questions: [
        mcq('q1', 'Por que migrar dados em fases (cópia inicial e deltas) em vez de desligar tudo, copiar e religar?', 'c', [
          'Porque dados copiados em fases não precisam ser validados antes do corte para o novo sistema',
          'Porque a cópia em fases elimina a necessidade de qualquer plano de reversão durante o corte',
          'Porque reduz a parada: o grosso é copiado com o sistema no ar e só a última diferença é copiada na janela',
          'Porque o provedor cobra menos por dados que chegam em muitas pequenas remessas diárias'
        ], 'A cópia em fases diminui o tempo de parada. Validação e reversão continuam necessárias, e custo de transferência não é a razão.'),
        mcq('q2', 'O que é o delta na sincronização incremental?', 'a', [
          'O conjunto das mudanças ocorridas na origem desde a última cópia',
          'O volume total de dados que existia na origem no primeiro dia do projeto',
          'A diferença de preço entre armazenar dados na origem e no destino',
          'O tempo máximo que o sistema pode ficar fora do ar durante o corte'
        ], 'Delta é o que mudou desde a última sincronização. Volume total é a carga inicial, preço é custo e tempo máximo é a janela.'),
        mcq('q3', 'Por que é necessário congelar as escritas na origem durante a janela de corte?', 'd', [
          'Para que o sistema novo possa guardar os dados sem criptografia durante a janela',
          'Para que o checksum resulte igual, independentemente do conteúdo dos dados',
          'Para que a janela de corte possa durar o tempo que for necessário, sem precisar avisar as pessoas usuárias',
          'Para que dados novos não sejam gravados na origem depois da última sincronização e se percam'
        ], 'Sem congelar, escritas posteriores ficam só na origem. Criptografia continua, checksum depende do conteúdo e a janela deve ser curta e comunicada.'),
        fill('q4', 'Complete com o nome do resumo calculado sobre os dados que muda se qualquer byte mudar, usado na validação.', `resumo = hashlib.sha256(dados).hexdigest()  # um ___ dos dados`, ['checksum'], 'O checksum é uma impressão digital dos dados, usada para comparar origem e destino.'),
        mcq('q5', 'Na simulação, por que o valor impresso para \'delta 2\' é 1?', 'd', [
          'Porque o código só consegue copiar um item por rodada de sincronização',
          'Porque 1 é o número de rodadas de sincronização que ainda restam antes da decisão final de corte',
          'Porque o checksum da origem tinha um único caractere diferente do destino',
          'Só o item 7 mudou desde a rodada anterior e apenas ele precisa ser copiado'
        ], 'A função copia só itens diferentes; apenas o 7 foi alterado. Não há limite de um item por rodada, o 1 não conta rodadas e o checksum só é calculado depois.'),
        mcq('q6', 'Depois do corte para o sistema novo, a validação falha e a taxa de erros sobe. O que o plano de reversão prevê?', 'c', [
          'Apagar o sistema antigo imediatamente, para obrigar a equipe a corrigir o sistema novo com urgência',
          'Esperar que os usuários reportem o erro por e-mail antes de qualquer decisão',
          'Voltar ao sistema antigo, que foi mantido intacto, tratando os dados escritos no novo',
          'Copiar o destino corrompido sobre a origem para sincronizar os dois ambientes'
        ], 'A reversão depende de manter o antigo disponível por um período. Apagá-lo elimina a saída, esperar apenas relatos atrasa e sobrescrever a origem com dados corrompidos agrava o dano.'),
        mcq('q7', 'Qual cuidado de privacidade e segurança vale durante e depois da migração de dados?', 'b', [
          'Deixar cópias dos dados pessoais em locais de teste para facilitar futuras investigações',
          'Criptografar a transferência, usar credenciais temporárias de privilégio mínimo e eliminar cópias temporárias',
          'Usar uma credencial de administrador permanente para evitar bloqueios durante a cópia',
          'Dispensar a validação de permissões no destino, pois os dados já tinham controles na origem'
        ], 'Segurança continua na migração: criptografia, privilégio mínimo e eliminação. As demais práticas ampliam exposição e risco.'),
        fill('q8', 'Complete com o nome do momento em que o sistema novo passa a ser o oficial e o antigo deixa de ser (em português, corte).', `# o ___ (corte) acontece na janela combinada
cutover = True`, ['cutover', 'corte'], 'Cutover é o momento do corte em que o tráfego passa ao sistema novo.')
      ]
    },
    {
      id: 'mni-48-arquitetura-de-referencia-tres-camadas',
      title: 'Arquitetura de referência: três camadas',
      goal: 'Entender apresentação, aplicação e dados, onde entram balanceador, cache, fila e banco, e a segurança e resiliência por camada.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que separar em camadas',
            'Arquitetura em três camadas divide o sistema em partes com responsabilidades distintas: apresentação (o que o usuário vê e usa), aplicação (as regras de negócio) e dados (onde as informações ficam guardadas). Cada camada pode ser escalada, protegida e substituída de forma independente. Analogia: um restaurante com salão (apresentação), cozinha (aplicação) e despensa (dados): o cliente não entra na despensa. Esta é uma arquitetura de referência clássica; sistemas reais variam.'
          ),
          sl(
            'Camada de apresentação',
            'Inclui a interface web ou móvel e o que entrega conteúdo estático: páginas, imagens e scripts, muitas vezes em armazenamento de objetos com rede de entrega de conteúdo (CDN). Na frente de tudo costuma ficar um balanceador (visto antes), que recebe o tráfego e o distribui, e às vezes um firewall de aplicação. Ela fala com a camada de aplicação por uma API. Segurança: HTTPS obrigatório, proteção contra abuso (limite de taxa) e nenhuma regra de negócio ou segredo no código que roda no navegador do usuário.'
          ),
          sl(
            'Camada de aplicação',
            'Roda a lógica: validar pedidos, calcular preços, aplicar permissões. Normalmente em várias instâncias idênticas atrás do balanceador (máquinas virtuais, contêineres ou funções), em mais de uma zona, para tolerar falhas. Ela deve ser sem estado (stateless): não guarda a sessão do usuário em memória local, e sim em cache compartilhado ou banco, para que qualquer instância atenda qualquer requisição. Aqui entram a fila (para trabalho assíncrono, como enviar e-mail) e o cache (para respostas repetidas). Segurança: identidade com privilégio mínimo, segredos em gerenciador de segredos e validação de toda entrada.'
          ),
          sl(
            'Camada de dados',
            'Guarda o estado: banco de dados gerenciado, armazenamento de objetos, índices de busca. Fica em rede privada, sem endereço público, acessível só pela camada de aplicação. Resiliência: réplicas em outra zona, backups testados e, para recuperação de desastres, cópia em outra região (atenção à residência de dados, lição inicial desta parte). Segurança: criptografia em repouso, controle de acesso mínimo, registros de auditoria sem dados pessoais desnecessários, minimização de dados pessoais e plano de eliminação.'
          ),
          sl(
            'Onde entra cada peça e a segurança por camada',
            'Balanceador: entre usuário e aplicação. Cache: entre aplicação e dados, para aliviar o banco. Fila: entre partes da aplicação, para desacoplar e absorver picos. Banco: na camada de dados. Segurança em profundidade: cada camada em sub-rede própria, com regras de rede que só permitem o tráfego necessário (apresentação fala com aplicação; aplicação fala com dados; usuários NÃO falam com dados). Se uma camada for comprometida, as outras continuam protegidas.'
          ),
          sl(
            'Simulação: regras de acesso entre camadas',
            'Simulação didática em Python puro: o conceito é o mesmo, regras reais de rede são muito mais detalhadas. Linha a linha: PERMITIDO lista os pares (origem, destino) autorizados; acessar consulta a lista; o teste mostra que a internet fala com a apresentação, a apresentação com a aplicação, a aplicação com os dados, e o acesso direto da internet ao banco é negado.',
            `PERMITIDO = {
    ("internet", "apresentacao"),
    ("apresentacao", "aplicacao"),
    ("aplicacao", "dados"),
}

def acessar(origem, destino):
    return (origem, destino) in PERMITIDO

for o, d in [("internet", "apresentacao"), ("apresentacao", "aplicacao"),
             ("aplicacao", "dados"), ("internet", "dados"), ("apresentacao", "dados")]:
    print(f"{o} -> {d}:", "permitido" if acessar(o, d) else "NEGADO")

# Saída real desta execução:
# internet -> apresentacao: permitido
# apresentacao -> aplicacao: permitido
# aplicacao -> dados: permitido
# internet -> dados: NEGADO
# apresentacao -> dados: NEGADO`
          ),
          sl(
            'Resiliência e erros comuns',
            'Resiliência: instâncias em várias zonas, balanceador com verificação de saúde, banco com réplica, filas para absorver picos, backups testados e plano de recuperação. Erros comuns: banco com endereço público \'por praticidade\'; estado de sessão na memória de uma só instância; todas as camadas em uma única zona; esquecer o cache de gerar inconsistência (dado antigo exibido) sem prazo de validade definido; e não dimensionar a fila. Veja o curso de Computação Distribuída para o aprofundamento em consistência.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Em uma arquitetura de três camadas, qual é a responsabilidade da camada de dados?', 'd', [
          'Executar as regras de negócio e calcular preços e permissões dos usuários',
          'Exibir a interface e receber os cliques diretamente do navegador da pessoa',
          'Distribuir o tráfego recebido entre as instâncias de aplicação que estiverem saudáveis em cada zona',
          'Guardar o estado do sistema, como banco e armazenamento de objetos, em rede privada'
        ], 'Dados guarda o estado. Regras de negócio são da aplicação, interface é da apresentação e distribuição de tráfego é papel do balanceador.'),
        mcq('q2', 'Por que a camada de aplicação deve ser sem estado (stateless)?', 'a', [
          'Para que qualquer instância atenda qualquer requisição e instâncias possam ser criadas ou removidas sem perder sessões',
          'Para que a aplicação não use banco de dados em suas operações',
          'Para que as senhas dos usuários possam ser guardadas na memória de cada instância',
          'Para eliminar a necessidade de balanceador na frente das instâncias'
        ], 'Sem estado local, instâncias são intercambiáveis. A aplicação ainda usa banco, senhas não devem ficar na memória e o balanceador continua útil.'),
        mcq('q3', 'Um desenvolvedor sugere dar ao banco de dados um endereço público \'para facilitar o acesso da equipe\'. Qual a resposta mais adequada?', 'd', [
          'Aceitar, desde que o nome do banco seja difícil de adivinhar e a senha seja longa',
          'Aceitar, pois a camada de dados é protegida unicamente pela criptografia em repouso',
          'Aceitar durante o desenvolvimento e esquecer o assunto depois que o sistema entrar no ar',
          'Manter o banco em rede privada e acessá-lo por caminho controlado, como um acesso administrativo auditado'
        ], 'Exposição pública aumenta muito o risco; o acesso deve ser privado e controlado. Nome difícil, criptografia em repouso e promessa de corrigir depois não substituem isolamento de rede.'),
        fill('q4', 'Complete com o nome da peça que fica na frente da aplicação e distribui o tráfego entre as instâncias.', `# usuarios -> ___ -> instancias da aplicacao
entrada = "balanceador"`, ['balanceador', 'balanceador de carga'], 'O balanceador recebe o tráfego e o distribui entre as instâncias da aplicação.'),
        mcq('q5', 'Na simulação, por que \'internet -> dados\' é NEGADO?', 'b', [
          'Porque o código nega qualquer acesso que tenha a palavra dados no nome do destino',
          'Esse par não está na lista de acessos permitidos, e usuários não devem falar direto com os dados',
          'Porque a camada de dados está desligada na simulação e não aceita conexões',
          'Porque a internet pode acessar a camada de aplicação, e não a de apresentação'
        ], 'A função confere o par na lista; o par não existe e isso é o desenho de segurança. O código não filtra por nome e a internet acessa a apresentação, não diretamente a aplicação.'),
        mcq('q6', 'Qual é a finalidade do cache entre a aplicação e o banco?', 'd', [
          'Substituir o banco de dados como fonte oficial e permanente das informações',
          'Criptografar os dados de modo que o banco deixe de precisar de controle de acesso',
          'Impedir que a fila de tarefas receba mais mensagens do que consegue processar',
          'Guardar respostas repetidas para aliviar o banco e reduzir a latência, com prazo de validade definido'
        ], 'Cache acelera leituras repetidas. Ele não substitui o banco, não faz o papel de controle de acesso e não é o mecanismo que limita a fila.'),
        mcq('q7', 'Uma empresa coloca todas as camadas em uma única zona de disponibilidade. Qual é o risco?', 'c', [
          'O balanceador deixa de funcionar porque só opera com duas ou mais regiões',
          'A criptografia em repouso é desativada automaticamente pelo provedor',
          'Uma falha da zona derruba as três camadas ao mesmo tempo',
          'O sistema fica impedido de usar filas e caches por limitação do modelo de camadas'
        ], 'Concentrar tudo em uma zona cria ponto único de falha. As demais consequências descritas não existem.'),
        fill('q8', 'Complete com o nome da camada que guarda o estado do sistema (banco, armazenamento).', `camadas = ["apresentacao", "aplicacao", "___"]`, ['dados'], 'A camada de dados guarda o estado e deve ficar em rede privada, com acesso mínimo.')
      ]
    },
    {
      id: 'mni-49-desempenho-e-latencia',
      title: 'Desempenho e latência',
      goal: 'Distinguir latência e vazão (throughput), entender o efeito da distância e do cache e aproximar o conteúdo dos usuários.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Latência e vazão: duas medidas diferentes',
            'Latência é o tempo que leva para uma requisição ir e voltar (ou para uma operação responder), medido em milissegundos. Vazão (throughput) é a quantidade de dados ou de requisições por segundo que o sistema consegue transferir ou processar. Analogia: uma estrada. Latência é o tempo da viagem de um carro; vazão é quantos carros por hora a estrada comporta (número de faixas). Mais faixas não fazem o carro chegar mais cedo. Confundir as duas leva a soluções erradas.'
          ),
          sl(
            'O efeito da distância',
            'Sinais não viajam mais rápido que a luz nos cabos: quanto mais longe a região dos usuários, maior a latência mínima, e nenhuma otimização de software elimina isso. Uma página que faz cinco chamadas em sequência sofre o efeito multiplicado: cinco viagens de ida e volta. Por isso aproximar o serviço dos usuários (região próxima, borda) e reduzir o número de viagens (juntar chamadas, paralelizar) ajudam. Distância é uma razão legítima de escolher regiões, junto com lei, custo e resiliência.'
          ),
          sl(
            'Cache e borda',
            'Cache guarda uma cópia perto de quem usa. Conteúdo estático (imagens, scripts) pode ser entregue por uma rede de entrega de conteúdo (CDN) nas bordas, reduzindo a distância percorrida. Cache de aplicação (resultados de consultas) evita repetir trabalho. Atenção: cache pode servir dado antigo; defina validade (tempo de vida) e invalide quando o dado muda. Cuidado com privacidade: não coloque em cache compartilhado respostas com dados pessoais de uma pessoa que outra possa receber.'
          ),
          sl(
            'Quando cada medida pesa',
            'Respostas pequenas e frequentes (uma consulta curta, um formulário) são dominadas pela LATÊNCIA: o tempo é quase só viagem. Transferências grandes (vídeo, backup, arquivo de centenas de megabytes) são dominadas pela VAZÃO: o tempo é quase só volume dividido pela banda. Por isso, para um site, aproxima-se o serviço do usuário e usa-se cache; para copiar um grande volume, importa mais ter banda larga e, se necessário, transporte físico ou acordos de transferência. Medir primeiro, otimizar depois.'
          ),
          sl(
            'Simulação: pequeno x grande, perto x longe',
            'Simulação didática em Python puro: o conceito é o mesmo; são cálculos com valores fictícios, não medições. Os tempos reais variam por máquina, rede e momento: use apenas para comparar ordens de grandeza. Modelo: ida e volta (ms) = distância em km / 100; transferência (ms) = bits / banda em bits por ms. Linha a linha: rtt devolve o tempo de viagem; transferencia o tempo de envio; tempo_total soma viagens e dados; o loop compara usuário perto, longe e perto com cache.',
            `def rtt(km):
    return km / 100          # ms de ida e volta (modelo simplificado)

def transferencia(bytes_, mbps):
    bits = bytes_ * 8
    return bits / (mbps * 1000)   # ms (1 Mb/s = 1000 bits por ms)

def tempo_total(km, bytes_, mbps, viagens=1):
    return rtt(km) * viagens + transferencia(bytes_, mbps)

casos = [("perto (500 km)", 500), ("longe (8000 km)", 8000), ("borda com cache (200 km)", 200)]
print("Pagina pequena (10 KB, 5 viagens, 100 Mb/s)")
for nome, km in casos:
    print(f"  {nome}: {tempo_total(km, 10_000, 100, viagens=5):.1f} ms")
print("Arquivo grande (500 MB, 1 viagem, 100 Mb/s)")
for nome, km in casos:
    print(f"  {nome}: {tempo_total(km, 500_000_000, 100):.1f} ms")

# Saída real desta execução:
# Pagina pequena (10 KB, 5 viagens, 100 Mb/s)
#   perto (500 km): 25.8 ms
#   longe (8000 km): 400.8 ms
#   borda com cache (200 km): 10.8 ms
# Arquivo grande (500 MB, 1 viagem, 100 Mb/s)
#   perto (500 km): 40005.0 ms
#   longe (8000 km): 40080.0 ms
#   borda com cache (200 km): 40002.0 ms`
          ),
          sl(
            'Lendo o resultado',
            'Para a página pequena, a distância domina: de perto a longe o tempo cresce muitas vezes. Para o arquivo grande, os tempos ficam quase iguais, porque quase tudo é o tempo de transferir os dados (vazão); aproximar o servidor mal muda o total, e o cache de borda também não ajuda tanto, a não ser que o arquivo seja o mesmo para muitos usuários e fique guardado perto. Aumentar a banda reduziria o tempo do arquivo grande, mas não o da página pequena. Moral: diagnosticar antes de agir.'
          ),
          sl(
            'Boas práticas',
            'Meça com ferramentas de observabilidade (latência em percentis, não só a média); aproxime os usuários; use CDN e cache com validade; reduza chamadas sequenciais; compacte respostas; escale a vazão com mais instâncias e banda quando o gargalo for volume; e teste com carga realista (com dados fictícios). Erros comuns: otimizar sem medir, olhar só a média e esquecer que alguns usuários têm latência muito maior, e achar que mais máquinas diminuem a latência de uma única requisição.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual afirmação distingue corretamente latência e vazão?', 'd', [
          'Latência é a quantidade de dados por segundo; vazão é o tempo de ida e volta de uma requisição',
          'Latência e vazão são o mesmo conceito, medido com unidades diferentes',
          'Latência mede o custo mensal da contratação; vazão mede a quantidade de usuários cadastrados no sistema',
          'Latência é o tempo de uma requisição; vazão é a quantidade transferida ou processada por segundo'
        ], 'Latência é tempo; vazão é taxa. A segunda alternativa as inverte, elas não são o mesmo conceito e nenhuma é uma medida de custo ou de cadastro.'),
        mcq('q2', 'Os usuários de uma loja estão a 8000 km da região do serviço e a página faz várias chamadas em sequência. Qual medida ajuda mais?', 'c', [
          'Dobrar a banda contratada, já que a página é pequena e a velocidade depende só dela',
          'Adicionar mais instâncias, porque mais máquinas reduzem a distância percorrida pelo sinal',
          'Aproximar o serviço dos usuários (região próxima, CDN) e reduzir o número de viagens',
          'Trocar o nome da região, pois a distância é definida pelo nome e pode ser ajustada'
        ], 'A latência vem da distância e do número de viagens. Mais banda e mais instâncias atuam na vazão e na capacidade, e o nome da região não altera a distância física.'),
        mcq('q3', 'Para copiar um arquivo de 500 MB entre dois pontos, qual fator costuma dominar o tempo total?', 'a', [
          'A vazão, porque quase todo o tempo é o de transferir o volume de dados',
          'A latência de ida e volta, porque ela se multiplica pelo tamanho do arquivo',
          'O número de regiões do provedor, pois todas as regiões repetem a cópia',
          'O nome do arquivo e do protocolo, que determina a velocidade dos cabos'
        ], 'Em transferências grandes, volume/banda domina. A latência pesa pouco em uma só viagem, regiões não repetem a cópia e nome de arquivo não muda a velocidade física.'),
        fill('q4', 'Complete com o nome da medida de quantidade transferida por segundo, diferente do tempo de resposta (em inglês, throughput).', `# latencia = tempo de resposta; ___ = quantidade por segundo
medida = "vazao"`, ['vazão', 'vazao', 'throughput'], 'Vazão (throughput) é a quantidade de dados ou requisições por unidade de tempo.'),
        mcq('q5', 'Na simulação, por que a página pequena fica muito mais lenta a 8000 km do que a 500 km?', 'c', [
          'Porque a banda diminui automaticamente quando a distância passa de mil quilômetros, por limitação do provedor',
          'Porque o tamanho da página aumenta com a distância no cálculo do código',
          'Porque o tempo é dominado por cinco viagens de ida e volta, e cada uma é maior com a distância',
          'Porque o código soma um atraso fixo de um segundo para cada região atravessada'
        ], 'O código multiplica rtt (km/100) por 5 viagens: com 8000 km, 80 ms por viagem, 400 ms; com 500 km, 25 ms. A banda e o tamanho são constantes e não há atraso fixo por região.'),
        mcq('q6', 'Qual cuidado de privacidade vale para cache compartilhado de respostas?', 'd', [
          'Guardar tudo, inclusive dados pessoais, por tempo indefinido para ganhar velocidade',
          'Desativar o cache em qualquer circunstância, pois cache vaza dados',
          'Usar o mesmo cache para os usuários sem diferenciar quem pediu o quê',
          'Não guardar em cache compartilhado respostas com dados pessoais de uma pessoa que outra possa receber'
        ], 'Cache deve respeitar quem pode ver o quê e ter validade. Guardar tudo indefinidamente e misturar usuários cria vazamento; desativar tudo perde um recurso valioso que pode ser usado com cuidado.'),
        mcq('q7', 'Por que olhar só a latência média pode enganar?', 'c', [
          'Porque a média é pior que o pior caso e deve ser descartada',
          'Porque a média só pode ser calculada com requisições de um único usuário',
          'Porque uma parcela de usuários pode ter tempos muito piores que a média, o que percentis revelam',
          'Porque a latência média não muda mesmo quando o serviço fica fora do ar'
        ], 'A média esconde extremos; percentis mostram a experiência de quem sofre mais. A média não é sempre pior, pode ser calculada para muitos usuários e se altera com problemas.'),
        fill('q8', 'Complete com o nome da rede de entrega de conteúdo que guarda cópias nas bordas, perto dos usuários (sigla de três letras).', `# conteudo estatico entregue pela ___ nas bordas
entrega = "CDN"`, ['cdn'], 'A CDN é a rede de entrega de conteúdo que aproxima cópias dos usuários.')
      ]
    },
    {
      id: 'mni-50-confiabilidade-e-modelos-de-falha',
      title: 'Confiabilidade e modelos de falha',
      goal: 'Entender falhas de componente, zona, região e dependência e calcular disponibilidade de sistemas em série e em paralelo.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Tudo falha, então planeje a falha',
            'Confiabilidade é a capacidade do sistema de continuar funcionando corretamente apesar de falhas. Em sistemas grandes, falhas acontecem o tempo todo: discos quebram, redes caem, programas têm erros, pessoas erram na configuração. Projetar para a falha é aceitá-la e limitar o dano. Já vimos alta disponibilidade e recuperação de desastres; aqui o foco é o MODELO de falhas e o cálculo básico de disponibilidade.'
          ),
          sl(
            'Níveis de falha',
            'Componente: um disco, uma instância, um processo; resolvido com redundância e substituição automática. Zona de disponibilidade: um data center ou conjunto deles perde energia ou rede; resolvido com recursos em mais de uma zona. Região: evento maior, ou erro do provedor afetando uma região inteira; resolvido (quando necessário) com recuperação de desastres em outra região. Dependência: o serviço de que você depende (identidade, banco, API de terceiro) falha; resolvido com tempo limite, nova tentativa com espera, circuit breaker e funcionamento degradado. Pergunta útil: \'o que acontece se isto cair?\''
          ),
          sl(
            'Disponibilidade e componentes em série',
            'Disponibilidade é a fração do tempo em que o serviço funciona (por exemplo, 0,99 = 99%). Em série, o sistema só funciona se TODOS os componentes funcionam: a disponibilidade é o produto das disponibilidades. Três componentes de 0,99 em série dão 0,99 x 0,99 x 0,99 = 0,970299, pior que cada um. Lição: cada dependência obrigatória que você adiciona reduz a disponibilidade total. Arquiteturas com muitos serviços em cadeia precisam de componentes muito confiáveis ou de tolerância a falhas.'
          ),
          sl(
            'Componentes em paralelo',
            'Em paralelo (redundância), o sistema funciona se PELO MENOS UM componente funciona. A indisponibilidade é o produto das indisponibilidades: disponibilidade = 1 - (1 - a1) x (1 - a2) x .... Dois componentes de 0,99 em paralelo: 1 - 0,01 x 0,01 = 0,9999. A redundância melhora muito, mas só sob duas condições: as falhas devem ser INDEPENDENTES (duas instâncias na mesma zona caem juntas, então não são independentes para falha de zona) e a comutação (balanceador, verificação de saúde) precisa funcionar, e ela própria é um componente em série.'
          ),
          sl(
            'Simulação: contas de disponibilidade',
            'Simulação didática em Python puro: o conceito é o mesmo, modelos reais consideram falhas correlacionadas e tempos de recuperação. Valores fictícios. Linha a linha: serie multiplica as disponibilidades; paralelo calcula 1 menos o produto das indisponibilidades; parada_mes converte em minutos por mês de 30 dias (43200 minutos); o cenário final combina um balanceador em série com duas instâncias em paralelo e um banco.',
            `from math import prod

def serie(*a):
    return prod(a)

def paralelo(*a):
    return 1 - prod(1 - x for x in a)

def parada_mes(d):
    return (1 - d) * 30 * 24 * 60   # minutos por mes de 30 dias

print("3 em serie (0,99):", round(serie(0.99, 0.99, 0.99), 6), "->", round(parada_mes(serie(0.99, 0.99, 0.99)), 1), "min/mes")
print("2 em paralelo (0,99):", round(paralelo(0.99, 0.99), 6), "->", round(parada_mes(paralelo(0.99, 0.99)), 1), "min/mes")

web = paralelo(0.99, 0.99)          # duas instancias de aplicacao
sistema = serie(0.999, web, 0.995)  # balanceador, aplicacao, banco
print("sistema:", round(sistema, 6), "->", round(parada_mes(sistema), 1), "min/mes")

# Saída real desta execução:
# 3 em serie (0,99): 0.970299 -> 1283.1 min/mes
# 2 em paralelo (0,99): 0.9999 -> 4.3 min/mes
# sistema: 0.993906 -> 263.3 min/mes`
          ),
          sl(
            'Lendo o resultado e lembrando os limites',
            'O sistema final fica em torno de 0,994: mesmo com duas instâncias em paralelo, o banco (0,995) e o balanceador (0,999) em série limitam o total. Ponto fraco evidente: o componente em série menos confiável. As contas supõem independência e disponibilidades conhecidas; na vida real, falhas se correlacionam (mesma zona, mesma dependência, mesma versão com erro) e números de contrato (SLA) não garantem o resultado. Uma boa prática é fazer exercícios de falha (desligar uma instância de propósito em ambiente de teste) para verificar se a tolerância funciona de fato.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Três serviços obrigatórios em cadeia têm disponibilidade de 0,99 cada. Qual é a disponibilidade da cadeia?', 'b', [
          '0,99, pois a cadeia herda a disponibilidade do componente mais confiável',
          'Cerca de 0,970, o produto das três, pior que a de qualquer componente isolado',
          '0,999, porque componentes em cadeia se reforçam mutuamente e a disponibilidade do conjunto aumenta',
          '0,96, pois a soma das três indisponibilidades se subtrai de 1 em série'
        ], 'Em série multiplicam-se as disponibilidades: 0,99^3 = 0,970299. Não herda o melhor, não aumenta e a soma de indisponibilidades dá 0,97 (0,03 de indisponibilidade), não 0,96.'),
        mcq('q2', 'Duas instâncias independentes de 0,99 em paralelo, com comutação perfeita, têm disponibilidade de:', 'd', [
          '0,99, porque a redundância não altera a disponibilidade individual',
          '0,98, porque as disponibilidades se somam e depois se dividem por dois',
          '1,00, porque duas máquinas não falham ao mesmo tempo',
          '0,9999, porque o sistema só falha se as duas falharem ao mesmo tempo'
        ], '1 - 0,01 x 0,01 = 0,9999. Não fica em 0,99, a conta não é média e redundância não elimina completamente a chance de falha simultânea.'),
        mcq('q3', 'Duas instâncias foram colocadas na mesma zona de disponibilidade, atrás de um balanceador. O que pode comprometer o cálculo de paralelo?', 'c', [
          'Instâncias idênticas falham em horários diferentes, o que atrapalha a contagem',
          'O balanceador reduz a disponibilidade para zero ao receber duas instâncias',
          'Falhas não independentes: se a zona cair, as duas caem juntas',
          'O provedor não permite mais de uma instância por zona em modelos de serviço de IaaS'
        ], 'A conta de paralelo exige independência; falha de zona é causa comum. Não há restrição de uma instância por zona e o balanceador não zera a disponibilidade.'),
        fill('q4', 'Complete com a palavra que designa componentes dispostos de modo que TODOS precisam funcionar (o oposto de paralelo).', `disponibilidade = prod(componentes)  # componentes em ___`, ['série', 'serie'], 'Em série, todos os componentes precisam funcionar e a disponibilidade é o produto.'),
        mcq('q5', 'Na simulação, por que o sistema com duas instâncias em paralelo ainda tem cerca de 0,994?', 'b', [
          'Porque o código soma 0,994 a cada componente da cadeia para compensar as falhas que ocorrem em série',
          'Porque o balanceador (0,999) e o banco (0,995) em série limitam o resultado final',
          'Porque as duas instâncias foram contadas como um componente em série adicional',
          'Porque o parada_mes divide o resultado por trinta antes da impressão'
        ], 'Serie(0,999; 0,9999; 0,995) é aproximadamente 0,994, pois os componentes em série limitam. O código não soma valores fixos, as instâncias estão em paralelo e a conversão em minutos não altera a disponibilidade.'),
        mcq('q6', 'O que diferencia uma falha de dependência de uma falha de componente?', 'b', [
          'A dependência é um disco quebrado, que só se resolve trocando o equipamento físico',
          'A dependência é um serviço externo ao seu sistema de que ele precisa; trata-se com limites de tempo, novas tentativas, circuit breaker e modo degradado',
          'A falha de componente só ocorre em nuvem privada, e a de dependência só na pública',
          'As duas são idênticas e tratadas exclusivamente com mais memória em cada instância'
        ], 'Dependência é algo de que você depende, e a defesa é conter o efeito da falha. Disco quebrado é componente, o tipo de nuvem não define a falha e memória não resolve ambas.'),
        mcq('q7', 'Para quê servem exercícios de falha em ambiente de teste?', 'c', [
          'Reduzir sempre o preço por hora dos recursos da nuvem durante os testes',
          'Garantir que não ocorra qualquer falha em produção depois de feito o exercício de falha',
          'Verificar na prática se a tolerância a falhas funciona como se espera',
          'Substituir a necessidade de monitoramento e de alertas'
        ], 'Exercícios mostram se a teoria funciona. Eles não reduzem preços, não garantem ausência de falhas e não substituem observabilidade.'),
        fill('q8', 'Complete com o nome do tipo de falha em que o serviço externo de que seu sistema depende deixa de responder.', `falhas = ["componente", "zona", "regiao", "___"]  # a ultima: servico externo`, ['dependência', 'dependencia'], 'Falha de dependência é quando um serviço de que seu sistema precisa falha; trata-se com limite de tempo, repetição com espera e circuit breaker.')
      ]
    },
    {
      id: 'mni-51-sustentabilidade-e-eficiencia',
      title: 'Sustentabilidade e eficiência',
      goal: 'Entender como utilização, desligamento, escolha de regiões e arquitetura eficiente reduzem o impacto ambiental e o custo.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que sustentabilidade entra na conversa',
            'Data centers consomem energia e água e usam equipamentos que precisam ser fabricados e descartados. A nuvem pode ser mais eficiente do que muitos data centers pequenos, porque os provedores compartilham equipamento entre muitos clientes e investem em eficiência; mas isso não é automático: depende de como cada organização usa. Há também o modelo de responsabilidade compartilhada aplicado à sustentabilidade: o provedor cuida da eficiência da infraestrutura física; o cliente cuida de usar bem o que contrata. Este tema é conceitual: sem números, pois eles variam por provedor, região e época.'
          ),
          sl(
            'Utilização: não pagar (nem gastar) pelo que não é usado',
            'Recurso ligado e ocioso gasta energia e dinheiro. Utilização é a fração da capacidade realmente usada. Boas práticas: dimensionar pelo uso real (right-sizing, ajuste de tamanho), usar autoscaling para acompanhar a demanda, consolidar cargas pequenas, usar serviços gerenciados e serverless que compartilham recursos, e eliminar recursos esquecidos. Eficiência e FinOps andam juntos: reduzir desperdício reduz custo e consumo.'
          ),
          sl(
            'Desligar o que não é necessário',
            'Ambientes de desenvolvimento e teste não precisam ficar ligados à noite e nos fins de semana. Rotinas automáticas de desligamento e religamento (agendadas) evitam esquecimento. Dados antigos podem ir para armazenamento mais frio (acesso raro), com ciclo de vida que apaga o que não é mais necessário; isso conversa com a LGPD: guardar dados pessoais além do necessário contraria o princípio da minimização e da necessidade. Mas cuidado: desligar produção ou apagar dados exigidos por lei e por auditoria é erro.'
          ),
          sl(
            'Regiões e arquitetura eficiente',
            'Provedores informam, conforme a documentação na versão em uso, características de eficiência ou de energia das regiões; isso pode ser um critério ao lado de lei, latência, custo e serviços (não substitui os demais). Arquitetura eficiente: evitar trabalho repetido (cache), enviar menos dados (compactação, formatos enxutos), processar em lote em horários e regiões adequados, escolher processadores e tamanhos adequados à carga, e reduzir cópias desnecessárias. Eficiência também vale para o código: um algoritmo melhor gasta menos recursos.'
          ),
          sl(
            'Como medir e decidir',
            'Meça antes de agir: use as métricas de utilização (CPU, memória, armazenamento), os relatórios de custo e, quando existirem, as ferramentas de pegada de carbono do provedor, sabendo que são estimativas com metodologia própria. Compare antes e depois de cada mudança. Cuidado com o \'efeito rebote\': ficar mais barato e fácil pode levar a usar mais. Defina metas simples e responsáveis: por exemplo, \'desligar ambientes de teste fora do expediente\' e \'revisar recursos ociosos todo mês\'.'
          ),
          sl(
            'Erros comuns e equilíbrio',
            'Erros: acreditar que \'nuvem é verde\' por definição; reduzir demais a capacidade e ferir a confiabilidade (um sistema que falha desperdiça também); apagar dados ou desligar sem verificar dependências; ignorar o impacto de aumentos de uso; e escolher região só por sustentabilidade, sem olhar lei de dados e latência. O equilíbrio é um conjunto de critérios: segurança, confiabilidade, custo, desempenho e sustentabilidade, ponderados conforme o contexto.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual prática reduz tanto custo quanto consumo de energia em ambientes de desenvolvimento?', 'a', [
          'Desligar automaticamente os ambientes fora do horário de trabalho e religá-los quando forem necessários',
          'Manter os ambientes ligados em tempo integral para que estejam prontos',
          'Aumentar o tamanho das máquinas para que terminem as tarefas mais depressa',
          'Duplicar os ambientes em outra região para fins de comparação de custos'
        ], 'Desligar o que não está em uso economiza as duas coisas. Manter ligado, aumentar tamanhos sem necessidade e duplicar ambientes só aumentam o consumo.'),
        mcq('q2', 'O que significa dimensionar pelo uso real (right-sizing)?', 'a', [
          'Ajustar o tamanho dos recursos ao que a carga de fato precisa, nem a mais nem a menos',
          'Reduzir os recursos ao menor tamanho possível, independentemente da carga',
          'Escolher o maior tamanho disponível para evitar qualquer risco de lentidão nos momentos de pico',
          'Dimensionar os recursos por estimativas antigas sem rever os dados de uso'
        ], 'Right-sizing parte da medição para ajustar bem. Reduzir ao mínimo ou escolher o máximo ignoram a carga, e usar estimativas antigas é o contrário de medir.'),
        mcq('q3', 'Qual é a relação entre sustentabilidade e o princípio da minimização da LGPD?', 'd', [
          'São temas sem relação, pois a LGPD trata de questões ambientais',
          'A minimização obriga a manter os dados por prazo indefinido, aumentando o consumo',
          'A LGPD exige regiões com menor consumo de energia para guardar dados pessoais',
          'Guardar menos dados e por menos tempo reduz risco para as pessoas e também armazenamento e consumo'
        ], 'Reter menos dados traz benefícios de privacidade e eficiência. A LGPD não trata de meio ambiente, minimização não é guardar tudo e a lei não exige regiões por consumo de energia.'),
        fill('q4', 'Complete com o nome da fração da capacidade realmente usada (um recurso ocioso tem baixa ___).', `# recurso ligado e quase sem uso = baixa ___
metrica = "utilizacao"`, ['utilização', 'utilizacao'], 'Utilização é a fração da capacidade realmente usada; baixa utilização indica desperdício.'),
        mcq('q5', 'Uma equipe reduziu tanto a capacidade de produção que o serviço passou a falhar nos picos. Qual o problema da decisão?', 'd', [
          'Não há problema, porque menos recursos significa um sistema melhor para o ambiente',
          'O problema é só de custo, pois falhas não consomem energia nem recursos',
          'A decisão foi correta, pois os picos devem ser atendidos fora da nuvem',
          'Eficiência sem confiabilidade: reduzir sem considerar picos e margem gera falhas e retrabalho'
        ], 'Sustentabilidade é um critério entre outros e deve respeitar a confiabilidade. Falhas também desperdiçam recursos, e picos são tratados com autoscaling e margem.'),
        mcq('q6', 'Sobre ferramentas de pegada de carbono oferecidas por provedores, qual é a postura adequada?', 'b', [
          'Tratá-las como medições exatas e definitivas, sem precisar entender como foram calculadas',
          'Usá-las como estimativas, conhecendo a metodologia, e comparar antes e depois das mudanças',
          'Ignorar o indicador de impacto, pois ele não está relacionado a decisões técnicas',
          'Comparar valores entre provedores diferentes como se tivessem a mesma metodologia'
        ], 'São estimativas com metodologia própria. Tratar como exatas, ignorar ou comparar sem considerar metodologias gera conclusões erradas.'),
        mcq('q7', 'O que é o efeito rebote no contexto de eficiência?', 'b', [
          'Quando um serviço volta ao estado anterior após uma reversão automática de implantação',
          'Quando algo fica mais barato ou fácil e a organização passa a usar mais, anulando parte do ganho',
          'Quando a latência diminui porque o conteúdo foi copiado para a borda',
          'Quando dados antigos são movidos para armazenamento mais frio por uma regra de ciclo de vida automática'
        ], 'Efeito rebote é o aumento de uso causado pela redução de custo ou esforço. As demais alternativas descrevem reversão, cache de borda e ciclo de vida de dados.'),
        fill('q8', 'Complete com o nome do ajuste que acompanha a demanda criando e removendo instâncias automaticamente (visto antes no curso).', `# acompanhar a demanda automaticamente = auto___
politica = "escala"`, ['scaling', 'escalabilidade', 'escala'], 'Autoscaling ajusta a capacidade à demanda, evitando recursos ociosos.')
      ]
    },
    {
      id: 'mni-52-matriz-de-decisao-de-provedores',
      title: 'Matriz de decisão de provedores',
      goal: 'Escolher com critérios ponderados, riscos, prova de conceito e plano de saída, sem nomear provedores.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Decidir com método, não por impressão',
            'Escolher um provedor ou um serviço é uma decisão com custo e risco de longo prazo: dados, equipes e processos passam a depender dela. Uma boa decisão é transparente, repetível e revisável: critérios definidos antes de olhar as opções, pesos combinados com os envolvidos e resultados documentados. Este curso não compara nem classifica provedores; ensina o método. Os nomes e valores usados aqui são fictícios.'
          ),
          sl(
            'Critérios e pesos',
            'Critérios típicos: segurança e privacidade (controles, contratos, local dos dados), conformidade com requisitos do negócio, custo total (visto em TCO), confiabilidade e suporte, desempenho e regiões disponíveis, portabilidade e risco de dependência (lock-in), facilidade de operação e habilidades da equipe. Peso é a importância de cada critério (somando 100, por exemplo). Pesos refletem a estratégia da organização e devem ser definidos ANTES de pontuar, para não manipular o resultado. Critérios eliminatórios (requisito legal de localização, por exemplo) funcionam como filtro: quem não atende sai.'
          ),
          sl(
            'Pontuação e matriz',
            'Cada opção recebe uma nota por critério (por exemplo de 0 a 5), com justificativa baseada em evidências: documentação, contratos, teste, referências. A nota ponderada é a soma de peso x nota, normalizada. A matriz é uma ferramenta de apoio, não um juiz: a diferença pequena entre duas opções não é decisiva, e é preciso analisar a sensibilidade (o resultado muda se o peso de custo for maior?). Erros: pontuar por simpatia, inflar o peso do que a favorita faz bem e ignorar critérios difíceis de medir.'
          ),
          sl(
            'Riscos, prova de conceito e plano de saída',
            'Registre os riscos de cada opção (dependência, cobrança inesperada, mudança de termos, incidente do provedor, prazo de contrato) e como mitigá-los. Prova de conceito (PoC) é um teste pequeno e limitado no tempo, em ambiente separado e com dados fictícios, para validar as hipóteses críticas (desempenho, integração, segurança, custo estimado) antes do compromisso. Plano de saída: como e a que custo se migra para outra opção ou se leva os dados de volta: formatos abertos, cópias dos dados, contrato com cláusulas de devolução e eliminação, e documentação. Pensar na saída ANTES de entrar reduz o lock-in.'
          ),
          sl(
            'Simulação: matriz ponderada e sensibilidade',
            'Simulação didática em Python puro: o conceito é o mesmo, decisões reais envolvem mais gente e evidências. Opções A, B e C são fictícias e as notas, inventadas. Linha a linha: pesos soma 100; notas guardam as notas de 0 a 5; eliminatoria exige nota mínima 3 em residência; pontuacao soma peso x nota e divide por 5 (resultado de 0 a 100); o segundo cálculo muda os pesos (custo maior) para testar a sensibilidade.',
            `pesos = {"seguranca": 30, "custo": 20, "residencia": 20, "portabilidade": 15, "suporte": 15}
notas = {
    "A": {"seguranca": 4, "custo": 3, "residencia": 5, "portabilidade": 2, "suporte": 4},
    "B": {"seguranca": 5, "custo": 2, "residencia": 3, "portabilidade": 4, "suporte": 3},
    "C": {"seguranca": 3, "custo": 5, "residencia": 2, "portabilidade": 3, "suporte": 2},
}

def pontuacao(n, p):
    return sum(p[c] * n[c] for c in p) / 5

def avaliar(p, titulo):
    print(titulo)
    for opcao, n in notas.items():
        if n["residencia"] < 3:
            print(f"  {opcao}: eliminada (residencia {n['residencia']} < 3)")
        else:
            print(f"  {opcao}: {pontuacao(n, p):.1f}")

avaliar(pesos, "pesos base")
pesos_custo = {"seguranca": 15, "custo": 40, "residencia": 20, "portabilidade": 10, "suporte": 15}
avaliar(pesos_custo, "pesos com custo maior")

# Saída real desta execução:
# pesos base
#   A: 74.0
#   B: 71.0
#   C: eliminada (residencia 2 < 3)
# pesos com custo maior
#   A: 72.0
#   B: 60.0
#   C: eliminada (residencia 2 < 3)`
          ),
          sl(
            'Lendo o resultado',
            'Com os pesos base, A pontua 74,0 e B pontua 71,0; C é eliminada pelo critério de residência (nota 2, abaixo de 3), mesmo sendo a mais barata. Com o custo mais pesado, A continua na frente (72,0 contra 60,0), mas a distância entre as opções muda bastante. Isso mostra que o resultado depende dos pesos, e que a matriz serve para estruturar a conversa e tornar as premissas visíveis, não para dispensar julgamento. Depois: PoC com a melhor colocada (e a segunda como alternativa), revisão de riscos, contrato revisado por quem de direito (incluindo proteção de dados) e plano de saída documentado.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Por que os pesos dos critérios devem ser definidos ANTES de pontuar as opções?', 'c', [
          'Porque o provedor exige conhecer os pesos para liberar acesso à prova de conceito',
          'Porque os pesos mudam as notas de cada opção automaticamente depois de definidos',
          'Para que os pesos reflitam a estratégia e não sejam ajustados para favorecer uma opção já preferida',
          'Porque pesos podem ser definidos uma única vez e não podem ser revistos pela organização em outras decisões'
        ], 'Definir antes protege a decisão de viés. O provedor não exige isso, pesos não alteram notas e podem ser revistos em outra decisão ou etapa explícita.'),
        mcq('q2', 'Qual é a função de um critério eliminatório, como o requisito legal de localização dos dados?', 'c', [
          'Somar pontos extras às opções que o atendem, para desempatar o resultado final da matriz de decisão',
          'Substituir os demais critérios da matriz quando houver mais de uma opção',
          'Excluir opções que não o atendem, independentemente de quão bem pontuam nos demais critérios',
          'Reduzir o peso dos demais critérios proporcionalmente ao seu próprio peso'
        ], 'Eliminatório é filtro: não atender significa sair. Não é bônus de pontos, não substitui os demais critérios e não redistribui pesos.'),
        mcq('q3', 'Duas opções empatam quase (74,0 e 73,5) na matriz. Qual a postura mais sensata?', 'd', [
          'Escolher a de 74,0, porque a matriz é um juiz que não admite margem de erro',
          'Descartar a matriz, já que ela não consegue ajudar em decisões complexas',
          'Escolher sempre a opção mais barata, ignorando os demais critérios já pontuados',
          'Considerar a diferença pequena, testar a sensibilidade dos pesos e usar PoC e riscos para decidir'
        ], 'Diferença pequena não é decisiva; sensibilidade, PoC e riscos complementam. A matriz não é juiz absoluto, nem inútil, e olhar só o custo desfaz a ponderação feita.'),
        fill('q4', 'Complete com a sigla do teste pequeno e limitado que valida as hipóteses críticas antes do compromisso (prova de conceito).', `# antes de assinar: fazer uma ___ (prova de conceito)
etapa = "validar hipoteses"`, ['poc'], 'PoC é a prova de conceito: um teste limitado, com dados fictícios, que valida hipóteses antes do compromisso.'),
        mcq('q5', 'Na simulação, por que a opção C é eliminada, mesmo sendo a de melhor nota em custo?', 'd', [
          'Porque o código elimina automaticamente a opção que tiver a menor pontuação total entre as avaliadas',
          'Porque C tem nota máxima em custo, e o código desconfia de notas máximas',
          'Porque a opção C foi cadastrada depois das opções A e B no dicionário',
          'Sua nota de residência (2) é menor que o mínimo exigido (3), critério eliminatório'
        ], 'A regra eliminatória verifica residência < 3. Não há eliminação pela menor pontuação total, desconfiança de nota alta nem influência da ordem.'),
        mcq('q6', 'Por que o plano de saída deve ser pensado antes da contratação?', 'a', [
          'Porque definir formatos abertos, cópias e cláusulas de devolução reduz o custo de trocar de opção depois',
          'Porque o plano de saída é a única forma de reduzir o preço mensal da contratação',
          'Porque sem plano de saída o provedor se recusa a assinar qualquer contrato',
          'Porque o plano de saída só tem utilidade se o provedor encerrar o negócio e a organização precisar sair às pressas'
        ], 'Pensar na saída reduz dependência e custo de mudança. Não é a única redução de preço, provedor não exige o plano e ele vale para vários motivos, não só o encerramento.'),
        mcq('q7', 'Qual cuidado de segurança e privacidade vale para uma prova de conceito?', 'a', [
          'Usar ambiente separado, dados fictícios, credenciais temporárias e eliminar tudo ao final',
          'Usar dados pessoais reais de clientes, para que o resultado do teste seja o mais fiel possível',
          'Usar a conta de produção para evitar diferença entre o teste e o ambiente final',
          'Guardar as credenciais do teste no código para facilitar repetições futuras'
        ], 'PoC deve ser isolada, com dados fictícios e acesso mínimo e temporário. Dados reais, conta de produção e credenciais em código aumentam o risco sem necessidade.'),
        fill('q8', 'Complete com o nome do número que expressa a importância de cada critério na matriz (os pesos somam 100).', `pontuacao = sum(___[c] * nota[c] for c in criterios)  # importancia de cada criterio`, ['pesos', 'peso'], 'O peso expressa a importância de cada critério e multiplica a nota na soma ponderada.')
      ]
    },
  ]
};
